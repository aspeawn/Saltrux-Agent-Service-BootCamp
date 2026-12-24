from app.models.todo import Todo

# 데이터 저장, 조회
class TodoRepository:
    def __init__(self) -> None :
        self.todos: list[Todo] = [
            Todo(id=1, task="FastAPI 프로젝트 실행하기"),
            Todo(id=2, task="Todo API 목록 만들기 실습"),
        ]
        self.next_id = 1

    def find_all(self, completed: bool | None = None) -> list[Todo]:

        result = self.todos[::-1]

        if completed is not None:
            result = [todo for todo in result if todo.completed == completed]

        return result

    # 단건 조회
    def find_by_id(self, todo_id: int) -> Todo | None:
        for todo in self.todos:
            if todo.id == todo_id: # 일치하면
                return todo # todo 리턴
        return None