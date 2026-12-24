from fastapi import APIRouter, status
from app.dependencies import TodoServiceDep
from app.schemas.todo import TodoResponse

# Controller
router = APIRouter(prefix="/todo", tags=["todos"])

# 전체 조회 - 조건 : completed: bool | None = None
# Todo를 전달 -> TodoResponse로 변경 되어 응답됨
@router.get("", response_model=list[TodoResponse])
async def find_all_todos(service: TodoServiceDep, completed: bool | None = None):
    return service.get_todos(completed)


# Todo 단건 조회
@router.get("/todos/{todo_id}", response_model=TodoResponse)
async def get_todo(service: TodoServiceDep, todo_id: int):
    return service.get_todo(todo_id)