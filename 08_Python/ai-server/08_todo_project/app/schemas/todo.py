from pydantic import BaseModel, Field

# 응답
class TodoResponse(BaseModel):
    id: int
    task: str
    completed: bool
    