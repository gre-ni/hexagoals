from fastapi import APIRouter
from pydantic import BaseModel

from ..db import execute, query

router = APIRouter(prefix="/projects", tags=["projects"])


class ProjectIn(BaseModel):
    realm_id: int
    name: str


@router.get("")
def list_projects(realm_id: int):
    return query(
        "SELECT * FROM projects WHERE realm_id = ? ORDER BY position", (realm_id,)
    )


@router.post("", status_code=201)
def create_project(body: ProjectIn):
    position = query(
        "SELECT COUNT(*) AS n FROM projects WHERE realm_id = ?", (body.realm_id,)
    )[0]["n"]
    project_id = execute(
        "INSERT INTO projects (realm_id, name, position) VALUES (?, ?, ?)",
        (body.realm_id, body.name, position),
    )
    return query("SELECT * FROM projects WHERE id = ?", (project_id,))[0]
