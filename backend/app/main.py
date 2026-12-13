import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select

from . import auth, models
from .database import Base, SessionLocal, engine
from .routers import auth as r_auth, classes, eleves, matieres, notes, stats


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    email, mdp = os.getenv("ADMIN_EMAIL"), os.getenv("ADMIN_PASSWORD")
    with SessionLocal() as db:
        if email and mdp and db.scalar(select(models.Utilisateur)) is None:
            db.add(models.Utilisateur(email=email.lower(), mot_de_passe_hache=auth.hasher(mdp)))
            db.commit()
    yield


app = FastAPI(title="Gestion scolaire – Collège Horizon", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("FRONTEND_URL", "http://localhost:3000").split(",")],
    allow_methods=["*"],
    allow_headers=["*"],
)
for module in (r_auth, stats, classes, eleves, matieres, notes):
    app.include_router(module.router)
