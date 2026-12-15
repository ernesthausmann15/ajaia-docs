"""Black-box API tests (ADR-005). They talk to a running app over HTTP and never
import app code. Point them at any deployment with BASE_URL."""

import os
import uuid

import pytest
import requests

BASE_URL = os.getenv("BASE_URL", "http://localhost:3000").rstrip("/")
PASSWORD = os.getenv("DEMO_PASSWORD", "demo1234")
FIXTURES = os.path.join(os.path.dirname(__file__), "fixtures")

ALICE = "alice@ajaia.test"
BOB = "bob@ajaia.test"
CAROL = "carol@ajaia.test"


def login(email: str) -> requests.Session:
    s = requests.Session()
    r = s.post(f"{BASE_URL}/api/auth/login", json={"email": email, "password": PASSWORD})
    assert r.status_code == 200, r.text
    return s


def doc_url(doc_id: str) -> str:
    return f"{BASE_URL}/api/documents/{doc_id}"


def error_code(r: requests.Response) -> str:
    """Every error uses the same shape: { error: { code, message } }."""
    body = r.json()
    assert set(body["error"]) >= {"code", "message"}, body
    return body["error"]["code"]


@pytest.fixture
def alice() -> requests.Session:
    return login(ALICE)


@pytest.fixture
def bob() -> requests.Session:
    return login(BOB)


@pytest.fixture
def carol() -> requests.Session:
    return login(CAROL)


@pytest.fixture
def anon() -> requests.Session:
    return requests.Session()


@pytest.fixture
def alice_doc(alice):
    """A fresh document owned by Alice, deleted after the test."""
    r = alice.post(f"{BASE_URL}/api/documents", json={"title": f"test-{uuid.uuid4().hex[:8]}"})
    assert r.status_code == 201, r.text
    doc = r.json()["document"]
    yield doc
    alice.delete(doc_url(doc["id"]))


def fixture_path(name: str) -> str:
    return os.path.join(FIXTURES, name)
