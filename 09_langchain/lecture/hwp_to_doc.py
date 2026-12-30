"""표준취업규칙 HWP -> 조문 단위 LangChain Document

읽기(read_tables) -> 조문/해설/표로 나누기(to_records) -> Document 만들기(to_documents)
"""
import re
import struct
import zlib
from typing import NamedTuple

ART = re.compile(r"(?m)^(?=제\s*\d+\s*조(?:의\s*\d+)?\s*\()")   # 셀 안에서 줄 맨 앞의 조문 제목만
RULES = ["통상근로자용", "단시간근로자용"]                         # 본문 표가 나오는 순서

# HWP 5.0 레코드 종류
PARA_TEXT, LIST_HEADER, TABLE = 67, 72, 77                     # 문단 글, 칸의 시작, 표의 시작


class Cell(NamedTuple):
    text: str = ""       # 칸에 직접 적힌 글
    tables: tuple = ()   # 본문과 따로 둘 작은 표들 (글로 바꾼 것)


def _records(data):
    """바이트 -> (종류, 깊이, 내용) 목록. 깊이로 바깥 표와 작은 표를 구분한다."""
    records, pos = [], 0
    while pos < len(data):
        head = struct.unpack_from("<I", data, pos)[0]
        pos += 4
        size = head >> 20
        if size == 0xFFF:                                      # 긴 레코드는 길이를 따로 적는다
            size = struct.unpack_from("<I", data, pos)[0]
            pos += 4
        records.append((head & 0x3FF, (head >> 10) & 0x3FF, data[pos:pos + size]))
        pos += size
    return records


def _decode(data):
    """문단 글(UTF-16)에서 제어 문자를 걷어 낸다."""
    out, i = [], 0
    while i < len(data) // 2:
        code = struct.unpack_from("<H", data, i * 2)[0]
        if code >= 32:
            out.append(data[i * 2:i * 2 + 2])
        else:
            out.append({9: " ", 10: "\n", 24: "-", 30: " ", 31: " "}.get(code, "").encode("utf-16le"))
        # 표, 탭 같은 제어 문자는 8글자 자리를 차지한다
        i += 1 if code >= 24 or code in (0, 10, 13) else 8
    return b"".join(out).decode("utf-16le")


def _cells(records, start):
    """start에 있는 표의 '자기 칸'만 {(행, 열): (Cell, 열 병합, 행 병합)}으로 모은다."""
    level, cells, addr = records[start][1], {}, None
    texts, tables, i = [], [], start + 1

    def close():
        if addr:
            col, row, col_span, row_span = addr
            cells[row, col] = Cell("\n".join(texts).strip(), tuple(tables)), col_span, row_span

    while i < len(records) and records[i][1] >= level:
        tag, depth, data = records[i]
        if tag == LIST_HEADER and depth == level:              # 새 칸: 파일에 적힌 행·열 번호를 읽는다
            close()
            addr, texts, tables = struct.unpack_from("<4H", data, 8), [], []
        elif tag == TABLE:                                     # 칸 안의 작은 표: 따로 읽고 건너뛴다
            inner, i = _cells(records, i)
            text = _render(inner)
            # [..]는 본문의 일부라 제자리에 넣고, <..>(조건·예시)와 격자표는 따로 둔다
            (texts if text.startswith("[") else tables).append(text)
            continue
        elif tag == PARA_TEXT:
            texts.append(_decode(data))
        i += 1
    close()
    return cells, i


def _render(cells):
    """작은 표를 LLM이 읽을 수 있는 글로 바꾼다."""
    if len(cells) == 1:                                        # 글상자처럼 쓴 1칸짜리 표
        return next(iter(cells.values()))[0].text

    grid = {}
    for (row, col), (cell, col_span, row_span) in cells.items():
        for r in range(row, row + row_span):
            for c in range(col, col + col_span):               # 병합된 칸은 같은 값으로 채운다
                grid[r, c] = " ".join(cell.text.split())
    n_rows, n_cols = max(r for r, _ in grid) + 1, max(c for _, c in grid) + 1

    if any(v.startswith("×") for v in grid.values()):          # 표로 그린 계산식 (위아래 칸 = 분수)
        columns = [list(dict.fromkeys(grid.get((r, c), "") for r in range(n_rows))) for c in range(n_cols)]
        return "[계산식]\n" + " ".join(c[0] if len(c) == 1 else f"({' ÷ '.join(c)})" for c in columns)

    lines = [[grid.get((r, c), "") for c in range(n_cols)] for r in range(n_rows)]
    lines.insert(1, ["---"] * n_cols)
    return "\n".join("| " + " | ".join(line) + " |" for line in lines)


def read_tables(path):
    """HWP 본문의 바깥 표들을 2차원 Cell 목록으로 읽는다."""
    import olefile

    result = []
    with olefile.OleFileIO(path) as hwp:
        flags = struct.unpack_from("<I", hwp.openstream("FileHeader").read(), 36)[0]
        if flags & 0b110:
            raise ValueError("암호가 걸렸거나 배포용으로 저장된 HWP는 읽을 수 없습니다.")
        n = 0
        while hwp.exists(f"BodyText/Section{n}"):
            data = hwp.openstream(f"BodyText/Section{n}").read()
            records = _records(zlib.decompress(data, -15) if flags & 1 else data)
            i = 0
            while i < len(records):
                if records[i][0] != TABLE:
                    i += 1
                    continue
                cells, i = _cells(records, i)
                n_rows, n_cols = max(r for r, _ in cells) + 1, max(c for _, c in cells) + 1
                result.append([[cells.get((r, c), (Cell(),))[0] for c in range(n_cols)] for r in range(n_rows)])
            n += 1
    return result


def _note(rule, chapter, section):
    return {"rule": rule, "chapter": chapter, "section": section, "article": "", "kind": "안내", "table": ""}


def to_records(tables):
    """tables: 2차원 Cell 목록의 리스트 -> (메타데이터, 글) 레코드"""
    bodies = [t for t in tables if len(t) > 100 and len(t[0]) == 2]
    for rule, rows in zip(RULES, bodies):
        chapter = section = ""
        for left_cell, right_cell in rows[2:]:
            left, right = left_cell.text, right_cell.text
            if re.match(r"제\s*\d+\s*장", left):
                chapter, section = re.sub(r"\s+", " ", left), ""
                if right:
                    yield _note(rule, chapter, section), right
                continue
            if re.match(r"제\s*\d+\s*절", left):
                section = re.sub(r"\s+", " ", left)
                if right:
                    yield _note(rule, chapter, section), right
                continue
            if re.match(r"부\s*칙", left):
                chapter, section = "부칙", ""
                left = re.sub(r"^부\s*칙\s*", "", left)
            for art in filter(None, (a.strip() for a in ART.split(left))):
                title = re.match(r"제\s*\d+\s*조(?:의\s*\d+)?\s*\([^)]*\)", art)
                meta = {"rule": rule, "chapter": chapter, "section": section,
                        "article": title.group() if title else "", "table": ""}
                yield {**meta, "kind": "조문"}, art
                if right:
                    yield {**meta, "kind": "해설"}, right
            # 작은 표는 부모 조문의 이름표를 달아 따로 내보낸다 (본문과 다른 조건의 대체 조문이 있다)
            for side, cell in (("조문", left_cell), ("해설", right_cell)):
                for text in cell.tables:
                    label = re.match(r"<(.+?)>", text)
                    yield {**meta, "kind": "표", "table": f"{side} - {label.group(1) if label else '표'}"}, text


def to_documents(records, chunk_size=1000, chunk_overlap=150):
    """긴 조문만 다시 나누고, 모든 청크 앞에 소속(규칙 > 장 > 절 > 조)을 붙인다."""
    from langchain_core.documents import Document
    from langchain_text_splitters import RecursiveCharacterTextSplitter

    splitter = RecursiveCharacterTextSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap)
    docs = []
    for meta, text in records:
        path = [meta[k] for k in ("rule", "chapter", "section", "article") if meta[k]]
        kind = f"{meta['kind']}: {meta['table']}" if meta["table"] else meta["kind"]
        header = f"[{' > '.join(path)}] ({kind})"
        parts = [text] if meta["table"] else splitter.split_text(text)   # 표는 중간에서 자르지 않는다
        docs += [Document(page_content=f"{header}\n{part}", metadata=meta) for part in parts]
    return docs


def load(path):
    return to_documents(to_records(read_tables(path)))


if __name__ == "__main__":
    import sys

    docs = load(sys.argv[1])
    print(len(docs), "documents")
    for d in docs[:3]:
        print(d.metadata, d.page_content[:120], sep="\n", end="\n\n")
