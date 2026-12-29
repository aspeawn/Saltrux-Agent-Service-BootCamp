"""
문서분할, 임베딩, 벡터스토어를 만드는 로직을 작성해놓는 모듈
"""
import json
from pathlib import Path
from langchain_core.documents import Document
from langchain_chroma import Chroma
from langchain_text_splitters import MarkdownHeaderTextSplitter

# ohgi_data.py의 파일 위치 - 프로젝트 루트 
REPO = Path(__file__).resolve().parent.parent

# 규정집 데이터가 위치한 경로
DATA = REPO / "data"

# Chroma 벡터 데이터베이스 파일이 영구 저장될 경로
CHROMA_DIR = REPO / "chroma_db"

# 임베딩 및 유사도검색에 쓰일 임베딩모델
EMBEDDING_MODEL = "text-embedding-3-large"


# 메뉴 목록 읽어오는 함수
def load_menus() -> list[dict]:
    with open(DATA/"menus.json", encoding="utf-8") as f:
        return json.load(f)

# Document Loader  & Splitter 함수 
def load_articles() -> list[Document]:
    pass
    # 1. ## 장제목(chapter)과 ### 조 제목(article)을 기준으로 텍스트를 분할하는 분할기 생성
    splitter = MarkdownHeaderTextSplitter(
        headers_to_split_on=[("##", "chapter"), ("###", "article")]
    )
    # 2. 1에서 만든 분할기를 이용해 마크다운 규정집을 읽어서 분할된 Document 목록 생성
    text = (DATA / "ohgi_regulations.md").read_text(encoding="utf-8")
    chunks = splitter.split_text(text)

    # 3. 머릿말(첫페이지 제목)을 제외하고 35개 조문의 Document List 구성
    articles = []
    for c in chunks:
        if "article" not in c.metadata:   # 머리말에는 조 제목이 없다
            continue

        title = c.metadata["article"]     # "제13조 (환불 처리 기간)"
        articles.append(
            Document(
                page_content=f"{title}\n{c.page_content}",
                metadata={
                    "source": "ohgi_regulations.md",
                    "chapter": c.metadata["chapter"],
                    "article": title,
                    "article_no": title.split(" ")[0],   # "제13조"
                },
            )
        )

    return articles   # 이 줄이 없으면 다시 None이 반환된다
    # -> 임베딩할때 조문 제목이 함께 반영되도록 page_content 앞에 조문 제목을 붙여주세요
    # 메타데이터 
    # source : "ohgi_regulations.md", 
    # chapter : 제3장 취소와 환불
    # article : 예시 제13조 (환불 처리 기간)
    # article_no : 예시 -> 제13조

from langchain_openai import OpenAIEmbeddings

# VectorStore 반환하는 함수
def get_vectorstore() -> Chroma:
    vectorstore = Chroma(
        collection_name="ohgi_regulations",
        embedding_function=OpenAIEmbeddings(model=EMBEDDING_MODEL),
        persist_directory=str(CHROMA_DIR)
    )

    # 임베딩해서 문서를 넣을텐데,
    # 문서 ID를 기준으로 저장된 데이터가 있으면 저장하지 않게하기
    if not vectorstore.get(limit=1)["ids"]:
        
        # articles 읽어오기
        articles = load_articles()

        # article_no를 고유한 id값으로 해서 articles를 임베딩하고 영구 저장한다.
        vectorstore.add_documents(articles, ids=[a.metadata["article_no"] for a in articles])

    # 벡터스토어 생성
    return vectorstore

from dotenv import load_dotenv

load_dotenv()

test_vectorstore = get_vectorstore()

print(test_vectorstore.get(ids=["제13조"]))
