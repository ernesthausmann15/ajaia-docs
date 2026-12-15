import uuid

from conftest import BASE_URL, doc_url, error_code

RICH = {
    "type": "doc",
    "content": [
        {"type": "heading", "attrs": {"level": 1}, "content": [{"type": "text", "text": "Plan"}]},
        {
            "type": "paragraph",
            "content": [
                {"type": "text", "text": "bold ", "marks": [{"type": "bold"}]},
                {"type": "text", "text": "italic ", "marks": [{"type": "italic"}]},
                {"type": "text", "text": "underline", "marks": [{"type": "underline"}]},
            ],
        },
        {
            "type": "bulletList",
            "content": [{"type": "listItem", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "one"}]}]}],
        },
        {
            "type": "orderedList",
            "attrs": {"start": 1},
            "content": [{"type": "listItem", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "first"}]}]}],
        },
    ],
}


def strip_defaults(node):
    """Compare structure, ignoring attrs the editor fills in with defaults."""
    if isinstance(node, dict):
        out = {k: strip_defaults(v) for k, v in node.items() if k != "attrs"}
        if node.get("type") == "heading":
            out["level"] = node["attrs"]["level"]
        return out
    if isinstance(node, list):
        return [strip_defaults(n) for n in node]
    return node


def test_create_defaults_to_untitled_and_empty(alice):
    r = alice.post(f"{BASE_URL}/api/documents")
    assert r.status_code == 201, r.text
    doc = r.json()["document"]
    try:
        assert doc["title"] == "Untitled document"
        assert doc["content"] == {"type": "doc", "content": [{"type": "paragraph"}]}
        assert doc["owner"]["email"] == "alice@ajaia.test"
    finally:
        alice.delete(doc_url(doc["id"]))


def test_create_then_get(alice, alice_doc):
    r = alice.get(doc_url(alice_doc["id"]))
    assert r.status_code == 200
    body = r.json()
    assert body["document"]["title"] == alice_doc["title"]
    assert body["access"] == "owner"


def test_new_doc_is_listed_as_owned(alice, alice_doc):
    lists = alice.get(f"{BASE_URL}/api/documents").json()
    owned = {d["id"]: d for d in lists["owned"]}
    assert alice_doc["id"] in owned
    assert owned[alice_doc["id"]]["owner"]["name"] == "Alice Owner"
    assert owned[alice_doc["id"]]["sharedCount"] == 0
    assert alice_doc["id"] not in [d["id"] for d in lists["shared"]]


def test_rename_trims_and_persists(alice, alice_doc):
    r = alice.patch(doc_url(alice_doc["id"]), json={"title": "  Q1 Plan  "})
    assert r.status_code == 200, r.text
    assert r.json()["document"]["title"] == "Q1 Plan"
    lists = alice.get(f"{BASE_URL}/api/documents").json()
    assert {"id": alice_doc["id"], "title": "Q1 Plan"}.items() <= next(
        d for d in lists["owned"] if d["id"] == alice_doc["id"]
    ).items()


def test_rich_content_round_trips_unchanged(alice, alice_doc):
    """Persistence: bold, italic, underline, heading and both lists come back exactly."""
    url = doc_url(alice_doc["id"])
    assert alice.patch(url, json={"content": RICH}).status_code == 200
    saved = alice.get(url).json()["document"]["content"]
    assert strip_defaults(saved) == strip_defaults(RICH)


def test_empty_title_is_400(alice, alice_doc):
    r = alice.patch(doc_url(alice_doc["id"]), json={"title": "   "})
    assert r.status_code == 400
    assert error_code(r) == "VALIDATION_ERROR"


def test_too_long_title_is_400(alice, alice_doc):
    r = alice.patch(doc_url(alice_doc["id"]), json={"title": "x" * 201})
    assert r.status_code == 400


def test_empty_patch_is_400(alice, alice_doc):
    r = alice.patch(doc_url(alice_doc["id"]), json={})
    assert r.status_code == 400


def test_unsupported_content_is_400(alice, alice_doc):
    bad = {"type": "doc", "content": [{"type": "image", "attrs": {"src": "x"}}]}
    r = alice.patch(doc_url(alice_doc["id"]), json={"content": bad})
    assert r.status_code == 400
    assert error_code(r) == "VALIDATION_ERROR"


def test_doc_without_blocks_is_400(alice, alice_doc):
    r = alice.patch(doc_url(alice_doc["id"]), json={"content": {"type": "doc", "content": []}})
    assert r.status_code == 400


def test_structurally_invalid_content_is_400(alice, alice_doc):
    # Known node types, but a list directly inside a heading is not allowed by the editor schema.
    bad = {"type": "doc", "content": [{"type": "heading", "attrs": {"level": 1}, "content": [{"type": "bulletList"}]}]}
    r = alice.patch(doc_url(alice_doc["id"]), json={"content": bad})
    assert r.status_code == 400


def test_stale_base_updated_at_is_409(alice, alice_doc):
    url = doc_url(alice_doc["id"])
    base = alice.get(url).json()["document"]["updatedAt"]
    content = {"type": "doc", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "first save"}]}]}

    r1 = alice.patch(url, json={"content": content, "baseUpdatedAt": base})
    assert r1.status_code == 200
    # A second writer still holding the old base must not overwrite the first save.
    other = {"type": "doc", "content": [{"type": "paragraph", "content": [{"type": "text", "text": "stale"}]}]}
    r2 = alice.patch(url, json={"content": other, "baseUpdatedAt": base})
    assert r2.status_code == 409
    assert error_code(r2) == "CONFLICT"
    assert alice.get(url).json()["document"]["content"] == content

    # With the fresh base, saving works again.
    r3 = alice.patch(url, json={"content": content, "baseUpdatedAt": r1.json()["document"]["updatedAt"]})
    assert r3.status_code == 200


def test_delete_then_gone(alice):
    doc = alice.post(f"{BASE_URL}/api/documents", json={"title": "to delete"}).json()["document"]
    assert alice.delete(doc_url(doc["id"])).status_code == 204
    assert alice.get(doc_url(doc["id"])).status_code == 404


def test_unknown_and_malformed_ids_are_404(alice):
    assert alice.get(doc_url(str(uuid.uuid4()))).status_code == 404
    r = alice.get(doc_url("not-a-uuid"))
    assert r.status_code == 404
    assert error_code(r) == "NOT_FOUND"
