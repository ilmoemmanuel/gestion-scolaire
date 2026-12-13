def test_login_incorrect(client):
    assert client.post("/auth/login", json={"email": "admin@test.ht", "password": "faux"}).status_code == 401


def test_routes_protegees(client):
    for chemin in ("/stats", "/classes", "/eleves", "/matieres", "/notes"):
        assert client.get(chemin).status_code == 401


def test_flux_complet(client, h):
    c = client.post("/classes", json={"nom": "7e année A", "annee_scolaire": "2026-2027"}, headers=h)
    assert c.status_code == 201
    assert client.post("/classes", json={"nom": "7e année A", "annee_scolaire": "2026-2027"}, headers=h).status_code == 400
    maths = client.post("/matieres", json={"nom": "Mathématiques", "coefficient": 3}, headers=h).json()
    fr = client.post("/matieres", json={"nom": "Français", "coefficient": 2}, headers=h).json()
    assert client.post("/matieres", json={"nom": "Zéro", "coefficient": 0}, headers=h).status_code == 422

    corps = {"matricule": "M1", "nom": "Joseph", "prenom": "Marie", "date_naissance": "2012-05-01", "sexe": "F", "classe_id": c.json()["id"]}
    e = client.post("/eleves", json=corps, headers=h)
    assert e.status_code == 201 and e.json()["classe_nom"] == "7e année A"
    assert client.post("/eleves", json=corps, headers=h).status_code == 400  # matricule unique
    eid = e.json()["id"]

    assert client.post("/notes", json={"eleve_id": eid, "matiere_id": maths["id"], "valeur": 150}, headers=h).status_code == 422
    n1 = client.post("/notes", json={"eleve_id": eid, "matiere_id": maths["id"], "valeur": 80}, headers=h)
    assert n1.status_code == 201
    assert client.post("/notes", json={"eleve_id": eid, "matiere_id": maths["id"], "valeur": 70}, headers=h).status_code == 400
    client.post("/notes", json={"eleve_id": eid, "matiere_id": fr["id"], "valeur": 60}, headers=h)

    r = client.get(f"/eleves/{eid}/releve", headers=h).json()
    assert r["moyenne"] == 72.0  # (80*3 + 60*2) / 5
    assert len(r["lignes"]) == 2

    assert client.get("/stats", headers=h).json() == {"eleves": 1, "classes": 1, "matieres": 2}
    assert client.get("/eleves", params={"q": "jos"}, headers=h).json()["total"] == 1
    assert client.delete(f"/classes/{c.json()['id']}", headers=h).status_code == 400  # contient un élève
    assert client.delete(f"/matieres/{maths['id']}", headers=h).status_code == 400  # a des notes

    assert client.put(f"/notes/{n1.json()['id']}", json={"valeur": 90}, headers=h).json()["valeur"] == 90
    assert client.delete(f"/notes/{n1.json()['id']}", headers=h).status_code == 204
    assert client.get("/classes/9999", headers=h).status_code == 404
    assert client.delete(f"/eleves/{eid}", headers=h).status_code == 204
