from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..db import execute, query

router = APIRouter(prefix="/items", tags=["items"])


class ItemIn(BaseModel):
    list_id: int
    text: str


class ItemPatch(BaseModel):
    done: bool


@router.get("")
def list_items(list_id: int):
    return query(
        "SELECT * FROM items WHERE list_id = ? ORDER BY position", (list_id,)
    )


@router.post("", status_code=201)
def create_item(body: ItemIn):
    position = query(
        "SELECT COUNT(*) AS n FROM items WHERE list_id = ?", (body.list_id,)
    )[0]["n"]
    item_id = execute(
        "INSERT INTO items (list_id, text, position) VALUES (?, ?, ?)",
        (body.list_id, body.text, position),
    )
    return query("SELECT * FROM items WHERE id = ?", (item_id,))[0]


@router.patch("/{item_id}")
def patch_item(item_id: int, body: ItemPatch):
    rows = query("SELECT * FROM items WHERE id = ?", (item_id,))
    if not rows:
        raise HTTPException(status_code=404, detail="Item not found")
    execute("UPDATE items SET done = ? WHERE id = ?", (int(body.done), item_id))
    return query("SELECT * FROM items WHERE id = ?", (item_id,))[0]
