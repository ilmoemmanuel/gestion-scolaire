import datetime as dt
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class In(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)


class Out(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class LoginIn(In):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ClasseIn(In):
    nom: str = Field(min_length=1, max_length=100, examples=["7e année A"])
    annee_scolaire: str = Field(min_length=4, max_length=20, examples=["2026-2027"])


class ClasseOut(Out):
    id: int
    nom: str
    annee_scolaire: str


class MatiereIn(In):
    nom: str = Field(min_length=1, max_length=100, examples=["Mathématiques"])
    coefficient: float = Field(gt=0, le=100, examples=[3])


class MatiereOut(Out):
    id: int
    nom: str
    coefficient: float


class EleveIn(In):
    matricule: str = Field(min_length=1, max_length=50)
    nom: str = Field(min_length=1, max_length=100)
    prenom: str = Field(min_length=1, max_length=100)
    date_naissance: dt.date
    sexe: Literal["M", "F"]
    classe_id: int


class EleveOut(Out):
    id: int
    matricule: str
    nom: str
    prenom: str
    date_naissance: dt.date
    sexe: str
    classe_id: int
    classe_nom: str | None = None


class ElevePage(BaseModel):
    items: list[EleveOut]
    total: int
    page: int
    taille: int


class NoteIn(In):
    eleve_id: int
    matiere_id: int
    valeur: float = Field(ge=0, le=100)
    date: dt.date | None = None


class NoteUpdate(In):
    valeur: float = Field(ge=0, le=100)
    date: dt.date | None = None


class NoteOut(Out):
    id: int
    eleve_id: int
    matiere_id: int
    valeur: float
    date: dt.date
    matiere_nom: str
    matiere_coefficient: float


class ReleveLigne(BaseModel):
    note_id: int
    matiere_id: int
    matiere: str
    coefficient: float
    valeur: float
    date: dt.date


class Releve(BaseModel):
    eleve: EleveOut
    lignes: list[ReleveLigne]
    total_coefficients: float
    moyenne: float | None  # moyenne pondérée sur 100, None s'il n'y a aucune note


class Stats(BaseModel):
    eleves: int
    classes: int
    matieres: int
