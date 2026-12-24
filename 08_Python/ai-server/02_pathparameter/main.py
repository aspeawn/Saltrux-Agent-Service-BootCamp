from enum import StrEnum
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
async def root():
    return {"message": "안녕하세요"}

# 경로매개변수
# URL의 일부로 /item/1
# 파이썬 표준타입을 이용해서 경로매개변수의 타입을 검증 해준다.
@app.get("/items/{item_id}")
async def read_item(item_id: int):  # 타입힌트 적용
    # 소스코드 연결
    return {"item_id": item_id}

# 
class Teacher(StrEnum):
    bear = "곰"
    gorilla = "고릴라"


# fastAPI 사용할 때 주의점
# api의 경로동작은 순차적으로 진행되기때문에 중복되는 url을 작성할 경우
# 작은범위의 경로를 상단에 작성하는 것이 좋음


@app.get("/items/teacher/{teachers_type}")
async def read_item(teachers_type: Teacher):  # 타입힌트 적용
    if teachers_type is Teacher.bear:
        return {"message" : "곰 강사입니다."}
    else :
        return {"message" : "고릴라 강사입니다."}