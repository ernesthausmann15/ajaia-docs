from conftest import ALICE, BASE_URL, PASSWORD, error_code, login


def test_login_ok_sets_cookie_and_me_returns_user():
    s = login(ALICE)
    assert "session" in s.cookies
    r = s.get(f"{BASE_URL}/api/auth/me")
    assert r.status_code == 200
    user = r.json()["user"]
    assert user["email"] == ALICE
    assert "passwordHash" not in user


def test_session_cookie_is_http_only(anon):
    r = anon.post(f"{BASE_URL}/api/auth/login", json={"email": ALICE, "password": PASSWORD})
    assert r.status_code == 200
    cookie = r.headers["set-cookie"].lower()
    assert "httponly" in cookie
    assert "samesite=lax" in cookie


def test_wrong_password_is_401_with_generic_message(anon):
    r = anon.post(f"{BASE_URL}/api/auth/login", json={"email": ALICE, "password": "wrong"})
    assert r.status_code == 401
    assert error_code(r) == "INVALID_CREDENTIALS"
    assert r.json()["error"]["message"] == "Invalid email or password"


def test_unknown_email_gets_the_same_message(anon):
    r = anon.post(f"{BASE_URL}/api/auth/login", json={"email": "nobody@ajaia.test", "password": PASSWORD})
    assert r.status_code == 401
    assert r.json()["error"]["message"] == "Invalid email or password"


def test_login_validates_input(anon):
    r = anon.post(f"{BASE_URL}/api/auth/login", json={"email": "not-an-email", "password": ""})
    assert r.status_code == 400
    assert error_code(r) == "VALIDATION_ERROR"


def test_login_rejects_non_json_body(anon):
    r = anon.post(f"{BASE_URL}/api/auth/login", data="{oops", headers={"Content-Type": "application/json"})
    assert r.status_code == 400
    assert error_code(r) == "VALIDATION_ERROR"


def test_no_cookie_is_401(anon):
    r = anon.get(f"{BASE_URL}/api/documents")
    assert r.status_code == 401
    assert error_code(r) == "UNAUTHENTICATED"


def test_changed_cookie_is_treated_as_logged_out(anon):
    s = login(ALICE)
    token = s.cookies.get("session")
    user_id, signature = token.rsplit(".", 1)
    # Same user id, forged signature
    anon.cookies.set("session", f"{user_id}.{'A' * len(signature)}")
    assert anon.get(f"{BASE_URL}/api/auth/me").status_code == 401
    # Someone else's id with Alice's signature
    anon.cookies.set("session", f"00000000-0000-4000-8000-000000000000.{signature}")
    assert anon.get(f"{BASE_URL}/api/auth/me").status_code == 401


def test_logout_clears_the_session():
    s = login(ALICE)
    assert s.post(f"{BASE_URL}/api/auth/logout").status_code == 204
    assert s.get(f"{BASE_URL}/api/auth/me").status_code == 401


def test_users_list_has_no_secrets(alice):
    r = alice.get(f"{BASE_URL}/api/users")
    assert r.status_code == 200
    users = r.json()["users"]
    assert {u["email"] for u in users} >= {"alice@ajaia.test", "bob@ajaia.test", "carol@ajaia.test"}
    assert all(set(u) == {"id", "name", "email"} for u in users)


def test_health_needs_no_auth(anon):
    r = anon.get(f"{BASE_URL}/api/health")
    assert r.status_code == 200
    assert r.json() == {"ok": True, "db": "up"}


def test_login_email_is_case_insensitive(anon):
    r = anon.post(f"{BASE_URL}/api/auth/login", json={"email": " Alice@AJAIA.test ", "password": PASSWORD})
    assert r.status_code == 200


def test_login_page_next_param_cannot_redirect_off_site():
    """An already logged-in user visiting /login?next=... is redirected, but only within the app."""
    s = login(ALICE)
    for evil in ("//evil.example", "/\\evil.example", "https://evil.example"):
        r = s.get(f"{BASE_URL}/login", params={"next": evil}, allow_redirects=False)
        assert r.status_code in (303, 307, 308), r.status_code
        location = r.headers["location"]
        assert "evil.example" not in location, location
    r = s.get(f"{BASE_URL}/login", params={"next": "/docs/abc?x=1"}, allow_redirects=False)
    assert r.headers["location"].endswith("/docs/abc?x=1")
