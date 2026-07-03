from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..db import execute, query

router = APIRouter(prefix="/projects", tags=["projects"])

# Project paths start on the hex ring at distance 2 from the realm base,
# which has exactly 12 tiles — so a realm can hold at most 12 projects.
# Must match PROJECT_LIMIT in client/src/types.ts.
PROJECT_LIMIT = 12


class ProjectIn(BaseModel):
    realm_id: int
    name: str
    color: str


@router.get("")
def list_projects(realm_id: int):
    return query(
        "SELECT * FROM projects WHERE realm_id = ? ORDER BY position", (realm_id,)
    )


@router.post("", status_code=201)
def create_project(body: ProjectIn):
    position = query(
        "SELECT COALESCE(MAX(position), -1) + 1 AS p FROM projects WHERE realm_id = ?",
        (body.realm_id,),
    )[0]["p"]
    if position >= PROJECT_LIMIT:
        raise HTTPException(
            status_code=400, detail=f"At most {PROJECT_LIMIT} projects per realm"
        )
    project_id = execute(
        "INSERT INTO projects (realm_id, name, color, position) VALUES (?, ?, ?, ?)",
        (body.realm_id, body.name, body.color, position),
    )
    return query("SELECT * FROM projects WHERE id = ?", (project_id,))[0]
