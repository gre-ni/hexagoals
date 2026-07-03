from fastapi import APIRouter
from pydantic import BaseModel

from ..db import execute, query

router = APIRouter(prefix="/lists", tags=["lists"])


class ListIn(BaseModel):
    project_id: int
    name: str


@router.get("")
def list_lists(project_id: int):
    return query(
        "SELECT * FROM lists WHERE project_id = ? ORDER BY position", (project_id,)
    )


@router.post("", status_code=201)
def create_list(body: ListIn):
    position = query(
        "SELECT COUNT(*) AS n FROM lists WHERE project_id = ?", (body.project_id,)
    )[0]["n"]
    list_id = execute(
        "INSERT INTO lists (project_id, name, position) VALUES (?, ?, ?)",
        (body.project_id, body.name, position),
    )
    return query("SELECT * FROM lists WHERE id = ?", (list_id,))[0]
