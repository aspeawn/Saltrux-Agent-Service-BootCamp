from app.repositories.todo_repository import TodoRepository
from app.models.todo import Todo
from app.core.exception import TodoNotFoundError

# 비즈니스 로직을 담당 
class TodoService:
    # 의존성 주입
    def __init__(self, repository: TodoRepository):
        self.repository = repository

    # 응답이 list[Todo]
    def get_todos(self, completed: bool | None = None) -> list[Todo]:
        
        return self.repository.find_all(completed)

    # 단건 조회
    def get_todo(self, todo_id: int) -> Todo:
        todo = self.repository.find_by_id(todo_id)

        # 없으면 에러 발생
        if todo is None:
            raise TodoNotFoundError(todo_id)

        return todo