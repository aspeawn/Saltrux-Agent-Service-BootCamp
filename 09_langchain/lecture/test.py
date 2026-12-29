from langchain_core.documents import Document
from pathlib import Path # 파일경로에서 파일명을 꺼내는 도구 
from pypdf import PdfReader # PDF를 읽는 객체


# 데이터 로드
def load_pdf(path:str) -> list[Document]:

    reader = PdfReader(path)
    
    return [
        Document(
            page_content=page.
            metadata={"source": Path(path).name, "page": i}
        )
        for i, page in enumerate(reader.pages, start=1)
    ]

pages = load_pdf("../data")


# 데이터 쪼개기

# 데이터 임베딩

# 데이터를 벡터 스토어에 저장

# Retrieval 검색