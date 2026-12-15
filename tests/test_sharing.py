from conftest import ALICE, BASE_URL, BOB, CAROL, doc_url, error_code


def me(session) -> dict:
    return session.get(f"{BASE_URL}/api/auth/me").json()["user"]


def test_sharing_grants_and_revokes_access(alice, bob, carol, alice_doc):
    """The key test: the whole access model end to end."""
    url = doc_url(alice_doc["id"])

    # Before sharing: Bob cannot see it (404, existence is hidden)
    assert bob.get(url).status_code == 404

    # Alice shares with Bob
    r = alice.post(f"{url}/shares", json={"email": BOB})
    assert r.status_code == 201, r.text
    assert r.json()["share"]["email"] == BOB

    # Bob sees it under "shared", not "owned", and can edit content
    lists = bob.get(f"{BASE_URL}/api/documents").json()
    assert alice_doc["id"] in [d["id"] for d in lists["shared"]]
    assert alice_doc["id"] not in [d["id"] for d in lists["owned"]]
    shared = next(d for d in lists["shared"] if d["id"] == alice_doc["id"])
    assert shared["owner"]["name"] == "Alice Owner"
    assert bob.get(url).json()["access"] == "editor"
    content = {"type": "doc", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "hi from bob"}]}]}
    assert bob.patch(url, json={"content": content}).status_code == 200
    assert alice.get(url).json()["document"]["content"] == content

    # Alice's dashboard shows it as shared with 1 person
    owned = next(d for d in alice.get(f"{BASE_URL}/api/documents").json()["owned"] if d["id"] == alice_doc["id"])
    assert owned["sharedCount"] == 1

    # Bob cannot rename, delete, re-share or see the share list (owner-only)
    for r in (
        bob.patch(url, json={"title": "hijacked"}),
        bob.delete(url),
        bob.post(f"{url}/shares", json={"email": CAROL}),
        bob.get(f"{url}/shares"),
        bob.delete(f"{url}/shares/{me(bob)['id']}"),
    ):
        assert r.status_code == 403, r.text
        assert error_code(r) == "FORBIDDEN"
    assert alice.get(url).json()["document"]["title"] == alice_doc["title"]

    # Carol still has no access, to anything
    assert carol.get(url).status_code == 404
    assert carol.patch(url, json={"content": content}).status_code == 404
    assert carol.delete(url).status_code == 404
    assert carol.get(f"{url}/shares").status_code == 404
    assert alice_doc["id"] not in [d["id"] for d in carol.get(f"{BASE_URL}/api/documents").json()["shared"]]

    # Alice removes Bob, and Bob loses access
    assert alice.get(f"{url}/shares").json()["shares"][0]["email"] == BOB
    assert alice.delete(f"{url}/shares/{me(bob)['id']}").status_code == 204
    assert bob.get(url).status_code == 404
    assert bob.patch(url, json={"content": content}).status_code == 404
    assert alice_doc["id"] not in [d["id"] for d in bob.get(f"{BASE_URL}/api/documents").json()["shared"]]


def test_share_with_self_is_400(alice, alice_doc):
    r = alice.post(f"{doc_url(alice_doc['id'])}/shares", json={"email": ALICE})
    assert r.status_code == 400
    assert error_code(r) == "CANNOT_SHARE_WITH_SELF"


def test_duplicate_share_is_409(alice, alice_doc):
    url = f"{doc_url(alice_doc['id'])}/shares"
    assert alice.post(url, json={"email": BOB}).status_code == 201
    r = alice.post(url, json={"email": BOB})
    assert r.status_code == 409
    assert error_code(r) == "ALREADY_SHARED"


def test_unknown_email_is_404(alice, alice_doc):
    r = alice.post(f"{doc_url(alice_doc['id'])}/shares", json={"email": "nobody@ajaia.test"})
    assert r.status_code == 404
    assert error_code(r) == "USER_NOT_FOUND"


def test_invalid_email_is_400(alice, alice_doc):
    r = alice.post(f"{doc_url(alice_doc['id'])}/shares", json={"email": "not-an-email"})
    assert r.status_code == 400
    assert error_code(r) == "VALIDATION_ERROR"


def test_email_is_case_insensitive(alice, alice_doc):
    r = alice.post(f"{doc_url(alice_doc['id'])}/shares", json={"email": "  BOB@Ajaia.TEST "})
    assert r.status_code == 201


def test_removing_a_share_that_does_not_exist_is_404(alice, carol, alice_doc):
    r = alice.delete(f"{doc_url(alice_doc['id'])}/shares/{me(carol)['id']}")
    assert r.status_code == 404


def test_deleting_a_doc_removes_shared_access(alice, bob):
    doc = alice.post(f"{BASE_URL}/api/documents", json={"title": "short-lived"}).json()["document"]
    url = doc_url(doc["id"])
    assert alice.post(f"{url}/shares", json={"email": BOB}).status_code == 201
    assert alice.delete(url).status_code == 204
    assert bob.get(url).status_code == 404
    assert doc["id"] not in [d["id"] for d in bob.get(f"{BASE_URL}/api/documents").json()["shared"]]
