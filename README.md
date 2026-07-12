# Hexagoals

[Vibecoding experiment :)]

Todo lists as a boardgame-style map. The realm has a 7-hex **base** at the
centre; each **project** is one coloured path of tiles leaving the base in its
own direction, opening with a dashed **project setup** tile (future home of
the project's motivation text) before the first task. Each **todo item** is
one tile. Items can have up to 10 **subitems** (drawn in a lighter shade of
the project colour): 1–2 cluster next to the parent tile, 3 or more run as a
parallel lane one hex beside the project path. Ticking an item — in the panel or by clicking its tile — turns
the tile grey (conquered); ticking/unticking a parent item cascades to all of
its subitems.

Map controls: drag to pan, scroll or the +/− buttons (bottom right) to zoom,
hover a tile to see its `[project] task`. Clicking an empty hex **adjacent to
claimed tiles** creates a **one-off task** pinned to exactly that tile — a
special category with its own colour and panel section (the only tiles whose
coordinates are stored). One-offs exist to fill the gaps paths leave behind,
claiming the map bit by bit: territory only grows from its edges, so clicks on
hexes with no claimed neighbour do nothing.

Task interactions: the panel checkbox and the tile click are quick shortcuts
that can only mark a task **done** — undoing is deliberate, via the task menu
(click the task's text) which also offers rename, move to another project
(subitems move with their parent), and delete. An "×" for quick delete appears
when hovering a task row; deleting a parent deletes its subitems.

Limitations by design: **max 12 projects per realm** — paths start on the hex
ring at distance 2 from the base, which has exactly 12 tiles, and that ring is
reserved (nothing but path starts may occupy it, so every future project keeps
a free slot). Consecutive projects are spread around the ring so they never
bunch up on one side. Max 10 subitems per item, one level deep.

## Run

Server (FastAPI + SQLite, port 8000):

```sh
cd server
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt   # first time
.venv/bin/uvicorn app.main:app --port 8000
```

Client (Vite + React + TS + Tailwind, port 5173):

```sh
cd client
npm install        # first time
npm run dev
```

Open http://localhost:5173. Data lives in `server/hexagoals.db` — delete the
file to reset everything.

## Where things live

```
client/src/
  visuals/           ← every visual decision; nothing else hardcodes a colour
    theme.ts           colors, strokes, sizes + `ui` Tailwind class strings
    tiles/             tile variant registry — a skin = one draw function,
                       added next to base.ts and registered in index.ts
  map/
    grid.ts            pure axial hex math (pointy-top)
    projection.ts      hex ↔ pixel + HEX_SIZE, ISO_SQUASH, GRID_ROTATION
    layout.ts          todo data → tile coordinates (procedural, deterministic)
    HexCanvas.tsx      the canvas: backdrop, tiles, camera (pan/zoom), hit-testing
  panel/             left UI panel (projects / items / subitems CRUD)
  screens/           NewRealmScreen → RealmScreen
  api/client.ts      fetch wrappers for the server API
server/app/
  db.py              the only module that talks SQL (SQLite now, Postgres later)
  routes/            realms, projects, items
```

Tile positions are never stored: `layout.ts` derives them procedurally and
deterministically from item order, greedily against an occupancy set (that's
what makes subitem clusters adapt to the space around them). Toggling a tile
is toggling `item.done` — one source of truth. Project colours are stored in
the DB but assigned from `PROJECT_PALETTE` in `visuals/theme.ts` at creation.
