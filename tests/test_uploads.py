import os

from conftest import BASE_URL, BOB, doc_url, error_code, fixture_path

MB = 1024 * 1024
# Smallest valid PNG (1x1 transparent pixel).
PNG = bytes.fromhex(
    "89504e470d0a1a0a0000000d4948445200000001000000010806000000"
    "1f15c4890000000d49444154789c636000010000050001a5f645400000"
    "000049454e44ae426082"
)


def upload(session, url, name, data, mime="application/octet-stream"):
    return session.post(url, files={"file": (name, data, mime)})


def fixture(name) -> bytes:
    with open(fixture_path(name), "rb") as f:
        return f.read()


def node_types(doc) -> list:
    return [n["type"] for n in doc["content"]]


def all_marks(node) -> set:
    marks = {m["type"] for m in node.get("marks", [])}
    for child in node.get("content", []):
        marks |= all_marks(child)
    return marks


def import_new(session, name):
    r = upload(session, f"{BASE_URL}/api/documents/import", name, fixture(name))
    assert r.status_code == 201, r.text
    return r.json()["document"]


# --- New document from a file -------------------------------------------------


def test_md_import_creates_doc_with_headings_and_lists(alice):
    doc = import_new(alice, "sample.md")
    try:
        assert doc["title"] == "sample"
        content = doc["content"]
        assert content["content"][0] == {
            "type": "heading",
            "attrs": {"level": 1},
            "content": [{"type": "text", "text": "Meeting Notes"}],
        }
        types = node_types(content)
        assert "bulletList" in types and "orderedList" in types
        assert {"bold", "italic"} <= all_marks(content)
        # Links and inline code are not supported: kept as plain text only.
        text = str(content)
        assert "the docs" in text and "https://example.com" not in text
    finally:
        alice.delete(doc_url(doc["id"]))


def test_docx_import_keeps_formatting(alice):
    doc = import_new(alice, "sample.docx")
    try:
        content = doc["content"]
        levels = [n["attrs"]["level"] for n in content["content"] if n["type"] == "heading"]
        assert levels == [1, 2, 3]
        assert {"bold", "italic", "underline"} <= all_marks(content)
        assert {"orderedList", "bulletList"} <= set(node_types(content))
    finally:
        alice.delete(doc_url(doc["id"]))


def test_txt_import_splits_paragraphs_and_escapes(alice):
    doc = import_new(alice, "sample.txt")
    try:
        paragraphs = doc["content"]["content"]
        assert [p["type"] for p in paragraphs] == ["paragraph"] * 3
        texts = [c.get("text") for c in paragraphs[1]["content"] if c["type"] == "text"]
        assert "Bread <whole grain>" in texts  # stored as text, not as HTML
    finally:
        alice.delete(doc_url(doc["id"]))


def test_imported_doc_is_owned_and_listed(alice):
    doc = import_new(alice, "sample.md")
    try:
        owned = [d["id"] for d in alice.get(f"{BASE_URL}/api/documents").json()["owned"]]
        assert doc["id"] in owned
    finally:
        alice.delete(doc_url(doc["id"]))


def test_html_in_markdown_is_sanitized(alice):
    md = b"# Title\n\n<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>Hello <b onclick='x()'>bold</b>"
    r = upload(alice, f"{BASE_URL}/api/documents/import", "evil.md", md)
    assert r.status_code == 201, r.text
    doc = r.json()["document"]
    try:
        text = str(doc["content"])
        assert "alert" not in text and "onclick" not in text and "img" not in text
        assert "bold" in text
    finally:
        alice.delete(doc_url(doc["id"]))


# --- Rejected files -----------------------------------------------------------


def test_exe_is_415(alice):
    r = upload(alice, f"{BASE_URL}/api/documents/import", "bad.exe", fixture("bad.exe"))
    assert r.status_code == 415
    assert error_code(r) == "UNSUPPORTED_FILE_TYPE"


def test_renamed_binary_is_415(alice):
    # Right extension, wrong content: the server checks the bytes too.
    r = upload(alice, f"{BASE_URL}/api/documents/import", "notes.txt", fixture("bad.exe"))
    assert r.status_code == 415
    r = upload(alice, f"{BASE_URL}/api/documents/import", "report.docx", b"plain text, not a zip")
    assert r.status_code == 415


def test_file_over_5mb_is_413(alice):
    r = upload(alice, f"{BASE_URL}/api/documents/import", "big.txt", b"a" * (6 * MB))
    assert r.status_code == 413
    assert error_code(r) == "FILE_TOO_LARGE"


def test_file_just_over_5mb_is_413(alice, alice_doc):
    r = upload(alice, f"{doc_url(alice_doc['id'])}/attachments", "big.txt", b"a" * (5 * MB + 1))
    assert r.status_code == 413


def test_empty_file_is_400(alice):
    r = upload(alice, f"{BASE_URL}/api/documents/import", "empty.md", b"")
    assert r.status_code == 400
    assert error_code(r) == "EMPTY_FILE"


def test_missing_file_field_is_400(alice):
    r = alice.post(f"{BASE_URL}/api/documents/import", files={"other": ("a.txt", b"hi")})
    assert r.status_code == 400
    assert error_code(r) == "VALIDATION_ERROR"


def test_broken_docx_is_422(alice):
    r = upload(alice, f"{BASE_URL}/api/documents/import", "broken.docx", fixture("broken.docx"))
    assert r.status_code == 422
    assert error_code(r) == "IMPORT_FAILED"


def test_import_needs_login(anon):
    r = upload(anon, f"{BASE_URL}/api/documents/import", "sample.md", fixture("sample.md"))
    assert r.status_code == 401


# --- Import into an existing document ------------------------------------------


def test_import_into_existing_doc_returns_sanitized_html(alice, alice_doc):
    r = upload(alice, f"{doc_url(alice_doc['id'])}/import", "sample.docx", fixture("sample.docx"))
    assert r.status_code == 200, r.text
    html = r.json()["html"]
    assert html.startswith("<h1>Project Brief</h1>")
    assert "<u>underlined</u>" in html and "<strong>bold</strong>" in html
    # Import only returns HTML; the stored document is unchanged until the editor saves.
    stored = alice.get(doc_url(alice_doc["id"])).json()["document"]["content"]
    assert stored == {"type": "doc", "content": [{"type": "paragraph"}]}


def test_import_into_doc_without_access_is_404(carol, alice_doc):
    r = upload(carol, f"{doc_url(alice_doc['id'])}/import", "sample.md", fixture("sample.md"))
    assert r.status_code == 404


# --- Attachments ----------------------------------------------------------------


def test_attach_and_download_gives_back_the_same_bytes(alice, alice_doc):
    url = f"{doc_url(alice_doc['id'])}/attachments"
    r = upload(alice, url, "pixel.png", PNG, "image/png")
    assert r.status_code == 201, r.text
    att = r.json()["attachment"]
    assert att["filename"] == "pixel.png" and att["sizeBytes"] == len(PNG)
    assert att["uploadedBy"]["name"] == "Alice Owner"

    listed = alice.get(url).json()["attachments"]
    assert [a["id"] for a in listed] == [att["id"]]
    assert "data" not in listed[0]  # list never includes file bytes

    dl = alice.get(f"{BASE_URL}/api/attachments/{att['id']}")
    assert dl.status_code == 200
    assert dl.content == PNG
    assert dl.headers["content-type"] == "image/png"
    assert dl.headers["content-disposition"].startswith("attachment;")
    assert dl.headers["x-content-type-options"] == "nosniff"


def test_attach_pdf_and_docx(alice, alice_doc):
    url = f"{doc_url(alice_doc['id'])}/attachments"
    for name in ("sample.pdf", "sample.docx"):
        r = upload(alice, url, name, fixture(name))
        assert r.status_code == 201, r.text
        dl = alice.get(f"{BASE_URL}/api/attachments/{r.json()['attachment']['id']}")
        assert dl.content == fixture(name)


def test_attachment_rejects_disallowed_type(alice, alice_doc):
    r = upload(alice, f"{doc_url(alice_doc['id'])}/attachments", "bad.exe", fixture("bad.exe"))
    assert r.status_code == 415


def test_attachment_access_follows_the_document(alice, bob, carol, alice_doc):
    url = f"{doc_url(alice_doc['id'])}/attachments"
    att = upload(alice, url, "pixel.png", PNG).json()["attachment"]
    att_url = f"{BASE_URL}/api/attachments/{att['id']}"

    # No access to the document -> the attachment is hidden too
    assert carol.get(att_url).status_code == 404
    assert carol.get(url).status_code == 404
    assert carol.delete(att_url).status_code == 404
    assert upload(carol, url, "x.png", PNG).status_code == 404

    # Shared user can list, download and add attachments
    assert alice.post(f"{doc_url(alice_doc['id'])}/shares", json={"email": BOB}).status_code == 201
    assert bob.get(att_url).content == PNG
    bobs = upload(bob, url, "bob.png", PNG).json()["attachment"]

    # ...but can only delete their own uploads
    assert bob.delete(att_url).status_code == 403
    assert bob.delete(f"{BASE_URL}/api/attachments/{bobs['id']}").status_code == 204

    # The owner can delete any attachment
    bobs2 = upload(bob, url, "bob2.png", PNG).json()["attachment"]
    assert alice.delete(f"{BASE_URL}/api/attachments/{bobs2['id']}").status_code == 204
    assert alice.delete(att_url).status_code == 204
    assert alice.get(url).json()["attachments"] == []


def test_attachments_are_deleted_with_the_document(alice):
    doc = alice.post(f"{BASE_URL}/api/documents", json={"title": "with attachment"}).json()["document"]
    att = upload(alice, f"{doc_url(doc['id'])}/attachments", "pixel.png", PNG).json()["attachment"]
    assert alice.delete(doc_url(doc["id"])).status_code == 204
    assert alice.get(f"{BASE_URL}/api/attachments/{att['id']}").status_code == 404


def test_filename_with_path_is_cleaned(alice, alice_doc):
    r = upload(alice, f"{doc_url(alice_doc['id'])}/attachments", "../../etc/notes.txt", b"hello")
    if r.status_code == 403 and r.headers.get("content-type", "").startswith("text/html"):
        # In production, Render's edge firewall (Cloudflare) blocks path-traversal
        # file names before they reach the app. That is also a safe outcome.
        return
    assert r.status_code == 201, r.text
    assert r.json()["attachment"]["filename"] == "notes.txt"
