from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from ..db import execute, query

router = APIRouter(prefix="/items", tags=["items"])

# One level of nesting only, capped so subitem branches can't crowd the map.
# Must match SUBITEM_LIMIT in client/src/types.ts.
SUBITEM_LIMIT = 10


class ItemIn(BaseModel):
    project_id: int
    text: str
    parent_id: int | None = None


class ItemPatch(BaseModel):
    done: bool | None = None
    text: str | None = None
    project_id: int | None = None


@router.get("")
def list_items(project_id: int):
    return query(
        "SELECT * FROM items WHERE project_id = ? ORDER BY position", (project_id,)
    )


@router.post("", status_code=201)
def create_item(body: ItemIn):
    if body.parent_id is not None:
        parents = query("SELECT * FROM items WHERE id = ?", (body.parent_id,))
        if not parents:
            raise HTTPException(status_code=404, detail="Parent item not found")
        parent = parents[0]
        if parent["project_id"] != body.project_id:
            raise HTTPException(status_code=400, detail="Parent belongs to another project")
        if parent["parent_id"] is not None:
            raise HTTPException(status_code=400, detail="Subitems cannot have subitems")
        sub_count = query(
            "SELECT COUNT(*) AS n FROM items WHERE parent_id = ?", (body.parent_id,)
        )[0]["n"]
        if sub_count >= SUBITEM_LIMIT:
            raise HTTPException(
                status_code=400, detail=f"At most {SUBITEM_LIMIT} subitems per item"
            )
    position = query(
        "SELECT COALESCE(MAX(position), -1) + 1 AS p FROM items"
        " WHERE project_id = ? AND parent_id IS ?",
        (body.project_id, body.parent_id),
    )[0]["p"]
    item_id = execute(
        "INSERT INTO items (project_id, parent_id, text, position) VALUES (?, ?, ?, ?)",
        (body.project_id, body.parent_id, body.text, position),
    )
    return query("SELECT * FROM items WHERE id = ?", (item_id,))[0]


@router.patch("/{item_id}")
def patch_item(item_id: int, body: ItemPatch):
    rows = query("SELECT * FROM items WHERE id = ?", (item_id,))
    if not rows:
        raise HTTPException(status_code=404, detail="Item not found")
    item = rows[0]
    if body.text is not None:
        execute("UPDATE items SET text = ? WHERE id = ?", (body.text, item_id))
    if body.project_id is not None and body.project_id != item["project_id"]:
        if item["parent_id"] is not None:
            raise HTTPException(
                status_code=400, detail="Subitems move with their parent item"
            )
        if not query("SELECT id FROM projects WHERE id = ?", (body.project_id,)):
            raise HTTPException(status_code=404, detail="Target project not found")
        position = query(
            "SELECT COALESCE(MAX(position), -1) + 1 AS p FROM items"
            " WHERE project_id = ? AND parent_id IS NULL",
            (body.project_id,),
        )[0]["p"]
        execute(
            "UPDATE items SET project_id = ?, position = ? WHERE id = ?",
            (body.project_id, position, item_id),
        )
        # subitems follow their parent
        execute(
            "UPDATE items SET project_id = ? WHERE parent_id = ?",
            (body.project_id, item_id),
        )
    if body.done is not None:
        execute("UPDATE items SET done = ? WHERE id = ?", (int(body.done), item_id))
        # subitems inherit the parent's new state
        execute(
            "UPDATE items SET done = ? WHERE parent_id = ?", (int(body.done), item_id)
        )
    return query("SELECT * FROM items WHERE id = ?", (item_id,))[0]


@router.delete("/{item_id}", status_code=204)
def delete_item(item_id: int):
    if not query("SELECT id FROM items WHERE id = ?", (item_id,)):
        raise HTTPException(status_code=404, detail="Item not found")
    execute("DELETE FROM items WHERE parent_id = ?", (item_id,))
    execute("DELETE FROM items WHERE id = ?", (item_id,))
