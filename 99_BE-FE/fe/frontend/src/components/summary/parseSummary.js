// 요약 문자열을 줄 단위 항목으로 나눈다.
// 서버는 보통 "핵심 주제: …\n주요 내용: …\n핵심 키워드: a, b, c" 를 준다.
// 줄마다 "소제목: 설명" 이면 나눠 주고, 아니면 소제목 없이 그대로 둔다.
// 키워드 줄은 쉼표로 나눠 keywords 로 준다.
export default function parseSummary(text) {
  if (!text) return []
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^([^:：]{1,20})[:：]\s*(.+)$/)
      if (!m) return { label: null, text: line, keywords: null }
      const label = m[1].trim()
      const body = m[2].trim()
      const keywords = /키워드/.test(label)
        ? body
            .split(/[,，、]/)
            .map((k) => k.trim())
            .filter(Boolean)
        : null
      return { label, text: body, keywords }
    })
}
