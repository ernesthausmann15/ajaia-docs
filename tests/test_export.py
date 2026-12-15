"""Stretch: export to Markdown."""

from conftest import BASE_URL, doc_url, error_code, fixture_path


def export(session, doc_id, fmt="md"):
    return session.get(f"{doc_url(doc_id)}/export", params={"format": fmt} if fmt else None)


def test_markdown_round_trip_keeps_headings_and_lists(alice):
    """Import fixtures/sample.md -> export -> headings and lists are still there."""
    with open(fixture_path("sample.md"), "rb") as f:
        r = alice.post(f"{BASE_URL}/api/documents/import", files={"file": ("sample.md", f)})
    assert r.status_code == 201, r.text
    doc = r.json()["document"]
    try:
        r = export(alice, doc["id"])
        assert r.status_code == 200
        assert r.headers["content-type"].startswith("text/markdown")
        assert r.headers["content-disposition"].startswith('attachment; filename="sample.md"')
        md = r.text
        for line in ("# Meeting Notes", "## Decisions", "- Ship the editor first", "1. Write the tests", "**weekly sync**", "*italics*"):
            assert line in md, f"missing {line!r} in:\n{md}"
    finally:
        alice.delete(doc_url(doc["id"]))


def test_underline_survives_export_and_reimport(alice, alice_doc):
    content = {
        "type": "doc",
        "content": [{"type": "paragraph", "content": [{"type": "text", "text": "under", "marks": [{"type": "underline"}]}]}],
    }
    assert alice.patch(doc_url(alice_doc["id"]), json={"content": content}).status_code == 200
    md = export(alice, alice_doc["id"]).text
    assert "<u>under</u>" in md
    r = alice.post(f"{BASE_URL}/api/documents/import", files={"file": ("again.md", md.encode())})
    doc = r.json()["document"]
    try:
        assert doc["content"]["content"][0]["content"][0]["marks"] == [{"type": "underline"}]
    finally:
        alice.delete(doc_url(doc["id"]))


def test_shared_user_can_export(alice, bob, alice_doc):
    assert alice.post(f"{doc_url(alice_doc['id'])}/shares", json={"email": "bob@ajaia.test"}).status_code == 201
    assert export(bob, alice_doc["id"]).status_code == 200


def test_export_without_access_is_404(carol, alice_doc):
    r = export(carol, alice_doc["id"])
    assert r.status_code == 404
    assert error_code(r) == "NOT_FOUND"


def test_unknown_format_is_400(alice, alice_doc):
    r = export(alice, alice_doc["id"], fmt="pdf")
    assert r.status_code == 400
    assert error_code(r) == "VALIDATION_ERROR"


def test_format_defaults_to_markdown(alice, alice_doc):
    assert export(alice, alice_doc["id"], fmt=None).status_code == 200
