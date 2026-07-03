from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..db import execute, query

router = APIRouter(prefix="/realms", tags=["realms"])


class RealmIn(BaseModel):
    name: str


@router.get("")
def list_realms():
    return query("SELECT * FROM realms ORDER BY id")


@router.post("", status_code=201)
def create_realm(body: RealmIn):
    realm_id = execute("INSERT INTO realms (name) VALUES (?)", (body.name,))
    return query("SELECT * FROM realms WHERE id = ?", (realm_id,))[0]


@router.get("/{realm_id}/full")
def realm_full(realm_id: int):
    realm_rows = query("SELECT * FROM realms WHERE id = ?", (realm_id,))
    if not realm_rows:
        raise HTTPException(status_code=404, detail="Realm not found")
    realm = realm_rows[0]
    projects = query(
        "SELECT * FROM projects WHERE realm_id = ? ORDER BY position", (realm_id,)
    )
    for project in projects:
        project["lists"] = query(
            "SELECT * FROM lists WHERE project_id = ? ORDER BY position",
            (project["id"],),
        )
        for lst in project["lists"]:
            lst["items"] = query(
                "SELECT * FROM items WHERE list_id = ? ORDER BY position",
                (lst["id"],),
            )
    realm["projects"] = projects
    return realm
