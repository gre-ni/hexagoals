from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..db import execute, query

router = APIRouter(prefix="/oneoffs", tags=["oneoffs"])


class OneoffIn(BaseModel):
    realm_id: int
    q: int
    r: int
    text: str


class OneoffPatch(BaseModel):
    done: bool | None = None
    text: str | None = None


@router.get("")
def list_oneoffs(realm_id: int):
    return query("SELECT * FROM oneoffs WHERE realm_id = ? ORDER BY id", (realm_id,))


@router.post("", status_code=201)
def create_oneoff(body: OneoffIn):
    taken = query(
        "SELECT id FROM oneoffs WHERE realm_id = ? AND q = ? AND r = ?",
        (body.realm_id, body.q, body.r),
    )
    if taken:
        raise HTTPException(status_code=400, detail="A one-off already sits on that tile")
    oneoff_id = execute(
        "INSERT INTO oneoffs (realm_id, q, r, text) VALUES (?, ?, ?, ?)",
        (body.realm_id, body.q, body.r, body.text),
    )
    return query("SELECT * FROM oneoffs WHERE id = ?", (oneoff_id,))[0]


@router.patch("/{oneoff_id}")
def patch_oneoff(oneoff_id: int, body: OneoffPatch):
    if not query("SELECT id FROM oneoffs WHERE id = ?", (oneoff_id,)):
        raise HTTPException(status_code=404, detail="One-off not found")
    if body.text is not None:
        execute("UPDATE oneoffs SET text = ? WHERE id = ?", (body.text, oneoff_id))
    if body.done is not None:
        execute("UPDATE oneoffs SET done = ? WHERE id = ?", (int(body.done), oneoff_id))
    return query("SELECT * FROM oneoffs WHERE id = ?", (oneoff_id,))[0]


@router.delete("/{oneoff_id}", status_code=204)
def delete_oneoff(oneoff_id: int):
    if not query("SELECT id FROM oneoffs WHERE id = ?", (oneoff_id,)):
        raise HTTPException(status_code=404, detail="One-off not found")
    execute("DELETE FROM oneoffs WHERE id = ?", (oneoff_id,))
