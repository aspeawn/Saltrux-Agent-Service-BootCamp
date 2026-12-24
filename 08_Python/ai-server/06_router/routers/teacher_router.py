from fastapi import APIRouter
from pydantic import BaseModel
from routers import student_router, teacher_router


# 모듈안에서 사용되는 공통 API를 작성가능
teacher = APIRouter(
    prefix="/api/teachers",
    tags=["teacher"]
)

@teacher.get("/")
async def get_student():
    return{"message" : "선생입니다!"}
