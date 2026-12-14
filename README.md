Gestion scolaire – Collège Horizon

Application web de gestion scolaire dans le cadre du cours LOG3550.
Cette application consiste en la gestion des eleves d'une etablissement scolaire


**Membres de l'équipe :** ILMO Emmanuel, Amazan Wilby, Bernard Ismael

Fonctionnalites
Connexion (JWT) · tableau de bord · CRUD classes, élèves, matières · saisie des notes (sur 100) · relevé de notes avec moyenne pondérée


Identifiants de test
dans voir `.env.example` :
voici les donnees de connexion
email: admin@college-horizon.ht     Password: Admin2026!

Pour lancer le projet en Local

Base PostgreSQL

createdb ecole        # ou un conteneur : docker run -e POSTGRES_PASSWORD=motdepasse -e POSTGRES_DB=ecole -p 5432:5432 postgres:16-alpine

Backend (Python 3.11+)

cd backend
python -m venv .venv && source .venv/bin/activate     
venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                 

python -m app.seed                            
uvicorn app.main:app --reload --port 8000


Frontend 

cd frontend
cp .env.example .env.local       
npm install
npm run dev                       




Routes de l'API
| Méthode | Route | Rôle |
|---|---|---|
| POST | `/auth/login` | Connexion, renvoie un jeton JWT |
| GET | `/stats` | Totaux du tableau de bord |
| GET, POST | `/classes` · `/matieres` | Lister, créer |
| GET, PUT, DELETE | `/classes/{id}` · `/matieres/{id}` | Lire, modifier, supprimer |
| GET, POST | `/eleves` | Lister (filtres `classe_id`, `q`, pagination `page`/`taille`), créer |
| GET, PUT, DELETE | `/eleves/{id}` | Lire, modifier, supprimer |
| GET | `/eleves/{id}/releve` | Notes et moyenne pondérée |
| GET, POST | `/notes` | Lister (filtre `eleve_id`), créer |
| PUT, DELETE | `/notes/{id}` | Modifier, supprimer |


