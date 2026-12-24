from enum import StrEnum
from fastapi import FastAPI, Request
from pydantic import BaseModel
from routers import student_router, teacher_router

app = FastAPI()
# Router
# - API 핸들러의 모듈화
# - 재사용성이 높아진다.
# - 네임스페이스 고나리
# - 미들웨어 추가 가능

# routers - api endpoint
# models - DataBase를 사용한다면, 데이터 형식
# service - 비즈니스 로직
# schema - Pydantic 모델들 (검증이나 직렬화)

app.include_router(student_router.student)
app.include_router(teacher_router.teacher)

@app.get("/")
async def root():
    return {"message": "안녕하세요"}