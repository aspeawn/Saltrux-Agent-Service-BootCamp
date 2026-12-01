// design/montage.tokens.json -> src/tokens.css
// 실행: npm run tokens
//
// - light/dark 값을 가진 토큰(색, 그림자)은 light 를 :root, dark 를 [data-theme="dark"] 에 둔다.
// - 테마가 없는 토큰(spacing, radius 등)은 :root 에 둔다.
// - typography 는 .title1 같은 클래스로 만든다. (.title1-medium / .title1-bold 로 굵기 변경)
// - platform 토큰은 CSS 선언 묶음이라 .platform-<이름> 클래스로 만든다.

import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.join(root, 'design', 'montage.tokens.json')
const OUT = path.join(root, 'src', 'tokens.css')

const tokens = JSON.parse(await readFile(SRC, 'utf8'))

// camelCase / 점 / 기타 문자를 CSS 변수용 kebab-case 로
const kebab = (s) =>
  String(s)
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/\./g, '-')
    .replace(/[^a-zA-Z0-9-]/g, '-')
    .toLowerCase()

const varName = (parts) => '--' + parts.map(kebab).join('-')

const light = [] // :root
const dark = [] // [data-theme="dark"]

const isThemed = (o) => o && typeof o === 'object' && 'light' in o && 'dark' in o

// 트리를 돌며 light/dark 를 가진 잎을 찾는다.
function walkThemed(node, parts) {
  for (const [key, val] of Object.entries(node)) {
    if (!val || typeof val !== 'object') continue
    const p = [...parts, key]
    if (isThemed(val)) {
      const name = varName(p)
      light.push(`  ${name}: ${val.light};`)
      if (val.dark !== val.light) dark.push(`  ${name}: ${val.dark};`)
    } else {
      walkThemed(val, p)
    }
  }
}

// { key: { value } } 형태 그룹
function addValueGroup(group, prefix, rename = (k) => k) {
  if (!group) return
  light.push('', `  /* ${prefix} */`)
  for (const [key, val] of Object.entries(group)) {
    if (val && typeof val === 'object' && 'value' in val) {
      light.push(`  ${varName([prefix, rename(key)])}: ${val.value};`)
    }
  }
}

// ---- color ----
light.push('  /* color: semantic */')
dark.push('  /* color: semantic */')
walkThemed(tokens.color?.semantic ?? {}, ['color'])
light.push('', '  /* color: atomic */')
dark.push('', '  /* color: atomic */')
walkThemed(tokens.color?.atomic ?? {}, ['color', 'atomic'])

// ---- shadow ----
light.push('', '  /* shadow */')
dark.push('', '  /* shadow */')
walkThemed(tokens.shadow ?? {}, ['shadow'])

// ---- font ----
const family = tokens.font?.family
if (family) {
  const q = (f) => (/\s/.test(f) ? `"${f}"` : f)
  light.push('', '  /* font */')
  if (family.stack) light.push(`  --font-family: ${family.stack.map(q).join(', ')};`)
  if (family.stackJa) light.push(`  --font-family-ja: ${family.stackJa.map(q).join(', ')};`)
}

// ---- 테마 없는 값들 ----
addValueGroup(tokens.radius, 'radius', (k) => k.replace(/^px-/, '').replace(/^percent-(\d+)$/, '$1pct'))
addValueGroup(tokens.spacing, 'spacing')
addValueGroup(tokens.dimension, 'dimension')
addValueGroup(tokens.primitive, 'primitive')
addValueGroup(tokens.opacity, 'opacity')
addValueGroup(tokens.breakpoint, 'breakpoint')
addValueGroup(tokens.zIndex, 'z-index')

// ---- typography ----
const typeVars = []
const typeClasses = []
for (const [key, t] of Object.entries(tokens.typography ?? {})) {
  const n = kebab(key)
  const w = t.weight ?? {}
  typeVars.push(
    `  --${n}-font-size: ${t.fontSize};`,
    `  --${n}-line-height: ${t.lineHeight};`,
    `  --${n}-letter-spacing: ${t.letterSpacing};`,
    ...Object.entries(w).map(([wk, wv]) => `  --${n}-weight-${kebab(wk)}: ${wv};`),
  )
  typeClasses.push(
    `.${n} {`,
    `  font-size: var(--${n}-font-size);`,
    `  line-height: var(--${n}-line-height);`,
    `  letter-spacing: var(--${n}-letter-spacing);`,
    `  font-weight: ${w.regular != null ? `var(--${n}-weight-regular)` : 'normal'};`,
    `}`,
  )
  for (const wk of Object.keys(w)) {
    if (wk === 'regular') continue
    typeClasses.push(`.${n}-${kebab(wk)} { font-weight: var(--${n}-weight-${kebab(wk)}); }`)
  }
  typeClasses.push('')
}
if (typeVars.length) light.push('', '  /* typography */', ...typeVars)

// ---- platform (CSS 선언 묶음) ----
const platformCss = []
for (const [key, val] of Object.entries(tokens.platform ?? {})) {
  if (!isThemed(val)) continue
  const cls = `.platform-${kebab(key)}`
  platformCss.push(`${cls} { ${val.light} }`)
  if (val.dark !== val.light) platformCss.push(`[data-theme="dark"] ${cls} { ${val.dark} }`)
}

const css = [
  '/* 자동 생성 파일입니다. 직접 수정하지 말고 design/montage.tokens.json 을 고친 뒤 `npm run tokens` 를 실행하세요. */',
  '',
  ':root {',
  '  color-scheme: light;',
  ...light,
  '}',
  '',
  '[data-theme="dark"] {',
  '  color-scheme: dark;',
  ...dark,
  '}',
  '',
  '/* typography */',
  ...typeClasses,
  ...(platformCss.length ? ['/* platform */', ...platformCss, ''] : []),
].join('\n')

await writeFile(OUT, css, 'utf8')
console.log(`tokens.css 생성: ${path.relative(root, OUT)} (light ${light.length}줄, dark ${dark.length}줄)`)
