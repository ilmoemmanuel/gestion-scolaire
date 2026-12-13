import os
import pathlib

import pytest

os.environ.update(DATABASE_URL="sqlite:///./test.db", SECRET_KEY="cle-de-test", ADMIN_EMAIL="admin@test.ht", ADMIN_PASSWORD="Motdepasse123")
pathlib.Path("test.db").unlink(missing_ok=True)

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture(scope="session")
def h(client):
    r = client.post("/auth/login", json={"email": "admin@test.ht", "password": "Motdepasse123"})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}
