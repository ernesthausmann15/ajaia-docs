---
tags: [engineering, testing]
---
# Testing Strategy

Back to [[00 Home]] · Decision: [[ADR-005 Pytest Black-Box API Tests]] · Contract: [[API Contract]]

## Approach
Pytest calls the running app over HTTP. The most important test is **sharing access control**, because it is the most business-critical logic and the easiest to get wrong.

## Setup
`requirements.txt`
```
pytest
requests
```

`tests/conftest.py`
```python
import os, uuid, pytest, requests

BASE_URL = os.getenv("BASE_URL", "http://localhost:3000")
PASSWORD = os.getenv("DEMO_PASSWORD", "demo1234")

def login(email: str) -> requests.Session:
    s = requests.Session()
    r = s.post(f"{BASE_URL}/api/auth/login", json={"email": email, "password": PASSWORD})
    assert r.status_code == 200, r.text
    return s

@pytest.fixture
def alice(): return login("alice@ajaia.test")
@pytest.fixture
def bob():   return login("bob@ajaia.test")
@pytest.fixture
def carol(): return login("carol@ajaia.test")
@pytest.fixture
def anon():  return requests.Session()

@pytest.fixture
def alice_doc(alice):
    r = alice.post(f"{BASE_URL}/api/documents", json={"title": f"test-{uuid.uuid4().hex[:8]}"})
    assert r.status_code == 201
    doc = r.json()["document"]
    yield doc
    alice.delete(f"{BASE_URL}/api/documents/{doc['id']}")   # clean up
```

## The key test: `tests/test_sharing.py`
```python
from conftest import BASE_URL

def test_sharing_grants_and_revokes_access(alice, bob, carol, alice_doc):
    url = f"{BASE_URL}/api/documents/{alice_doc['id']}"

    # Before sharing: Bob cannot see it (404, existence is hidden)
    assert bob.get(url).status_code == 404

    # Alice shares with Bob
    r = alice.post(f"{url}/shares", json={"email": "bob@ajaia.test"})
    assert r.status_code == 201

    # Bob sees it under "shared", not "owned", and can edit content
    lists = bob.get(f"{BASE_URL}/api/documents").json()
    assert alice_doc["id"] in [d["id"] for d in lists["shared"]]
    assert alice_doc["id"] not in [d["id"] for d in lists["owned"]]
    content = {"type": "doc", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "hi from bob"}]}]}
    assert bob.patch(url, json={"content": content}).status_code == 200

    # Bob cannot rename, delete or re-share (owner-only)
    assert bob.patch(url, json={"title": "hijacked"}).status_code == 403
    assert bob.delete(url).status_code == 403
    assert bob.post(f"{url}/shares", json={"email": "carol@ajaia.test"}).status_code == 403

    # Carol still has no access
    assert carol.get(url).status_code == 404

    # Alice removes Bob, and Bob loses access
    bob_id = bob.get(f"{BASE_URL}/api/auth/me").json()["user"]["id"]
    assert alice.delete(f"{url}/shares/{bob_id}").status_code == 204
    assert bob.get(url).status_code == 404
```

## Full test list
| File | Covers |
|---|---|
| `test_auth.py` | login ok; wrong password 401; no cookie → 401 on `/api/documents`; changed cookie → 401 |
| `test_documents.py` | create → get; rename; content **with bold + heading** saved and returned unchanged (persistence); empty title → 400; stale `baseUpdatedAt` → 409 |
| `test_sharing.py` | test above; share with self → 400; duplicate → 409; unknown email → 404 |
| `test_uploads.py` | `.md` import creates doc with a heading node; `.docx` import works; `.exe` → 415; file over 5 MB → 413; attach + download gives back the same bytes |

## How to run
```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
npm run dev            # in another terminal, with the DB seeded
pytest -v
BASE_URL=https://<your-app>.onrender.com pytest -v -k sharing   # smoke test the live app
```

## CI (optional, `.github/workflows/ci.yml`)
Postgres service container → `npm ci` → `prisma migrate deploy` → seed → `npm run build && npm start &` → wait for `/api/health` → `pytest`.

Record test results in [[Verification Log]].
