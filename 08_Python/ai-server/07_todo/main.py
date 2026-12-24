from fastapi import FastAPI, HTTPException, status
from schemas import Todo, TodoUpdate
from itertools import count


app = FastAPI()

@app.get("/")
async def root():
    return {"message": "안녕하세요"}

# 1..2..3..으로 호출할 때마다 순서대로 반환해줌.    Todo의 id값
id_generator = count(1)

# 데이터 베이스 대신에 메모리에 Todo를 저장
todos: list[Todo] = [
    Todo(id=next(id_generator), task="FastAPI 프로젝트 실행하기"),
    Todo(id=next(id_generator), task="Todo API 목록 만들기 실습"),
]

def get_todo_or_404(todo_id: int) -> Todo:
    for todo in todos:
        if todo.id == todo_id: # 일치하면
            return todo # todo 리턴

    raise HTTPException(status_code=404, detail="해당하는 Todo가 없습니다.")

# Todo 단건 조회
@app.get("/todos/{todo_id}")
async def get_todo(todo_id: int):
    
    todo = get_todo_or_404(todo_id)
    
    return todo

# Todo 목록 조회 -> 딕셔너리 형태 (Pydantic을) 리스트 형태로 묶어주면 됨
@app.get("/todos")
async def get_todos() -> list[Todo]:
    return todos

# Todo 등록

@app.patch("/todos/{todo_id}")
async def update_todo(todo_id: int, request: TodoUpdate):
    todo = get_todo_or_404(todo_id)

    if request.task is not None:
        todo.task = request.task

    if request.completed is not None:
        todo.completed = request.completed

    return todo

# Todo 삭제
@app.delete("/todos/{todo_id}")
async def delete_todo(todo_id: int):
    todo = get_todo_or_404(todo_id)
    todos.remove(todo)
    return {"message": f"{todo_id}번 Todo가 삭제되었습니다."}
