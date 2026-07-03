from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .db import init_db
from .routes import items, oneoffs, projects, realms

init_db()

app = FastAPI(title="Hexagoals API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(realms.router)
app.include_router(projects.router)
app.include_router(items.router)
app.include_router(oneoffs.router)
