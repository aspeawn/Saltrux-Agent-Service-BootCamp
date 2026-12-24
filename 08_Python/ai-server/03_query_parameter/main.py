from enum import StrEnum
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
async def root():
    return {"message": "안녕하세요"}

# 쿼리파라미터 : url 뒤에 key=value 쌍으로 돌아가는 파라미터
# 쿼리파라미터 : 키워드로 찾아서 넣어주기 때문에 순서는 상관 없음
@app.get("/teachers/")
async def print_teacher_num(num : int, name : str = "default"):
    return {"num": num, "name": name}

# 패스파라미터와 쿼리파라미터 같이 쓸 수 있음
@app.get("/teachers/{teacher_id}")
async def print_teacher(teacher_id : int, name : str | None = None):

    # name이 있으면 포함해서 response
    if name:
        return {"teacher_id": teacher_id, "name": name}

    # 없으면 제외하고 response
    return {"teacher_id": teacher_id}

