"""
VulnBank - Exploiting and Securing a Vulnerable Banking Web Application
=======================================================================

Every page exists in two modes:
    /vuln/...    -> deliberately vulnerable version (for demonstration)
    /secure/...  -> fixed, hardened version

Vulnerabilities covered:
    1. SQL Injection           -> /<mode>/login
    2. Cross-Site Scripting    -> /<mode>/search (reflected) + transaction memo (stored)
    3. IDOR                    -> /<mode>/statement?account_id=N
    4. CSRF                    -> /<mode>/transfer

WARNING: Run ONLY on your own machine (127.0.0.1). Never deploy the vulnerable
mode to a public server.
"""

import math
import os
import secrets
import sqlite3
from functools import wraps

from flask import (Flask, abort, flash, g, redirect, render_template, request,
                   session, url_for)
from werkzeug.security import check_password_hash, generate_password_hash

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "bank.db")
MODES = ("vuln", "secure")

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", secrets.token_hex(32))


# --------------------------------------------------------------------------- #
# Database
# --------------------------------------------------------------------------- #
SEED_USERS = [
    # username, password, full name, starting balance
    ("ahmad", "ahmad123", "Ahmad Al-Khatib", 5000.00),
    ("sara", "sara123", "Sara Haddad", 3200.00),
    ("admin", "S3cure!Admin2026", "Bank Administrator", 100000.00),
]


def init_db():
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)
    db = sqlite3.connect(DB_PATH)
    db.executescript(
        """
        CREATE TABLE users (
            id             INTEGER PRIMARY KEY,
            username       TEXT UNIQUE NOT NULL,
            password_plain TEXT NOT NULL,   -- used ONLY by the vulnerable mode
            password_hash  TEXT NOT NULL,   -- used by the secure mode
            full_name      TEXT NOT NULL
        );
        CREATE TABLE accounts (
            id      INTEGER PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id),
            iban    TEXT NOT NULL,
            balance REAL NOT NULL
        );
        CREATE TABLE transactions (
            id           INTEGER PRIMARY KEY,
            from_account INTEGER,
            to_account   INTEGER,
            amount       REAL NOT NULL,
            memo         TEXT,
            created_at   TEXT DEFAULT CURRENT_TIMESTAMP
        );
        """
    )
    for i, (username, password, name, balance) in enumerate(SEED_USERS, start=1):
        db.execute(
            "INSERT INTO users VALUES (?, ?, ?, ?, ?)",
            (i, username, password, generate_password_hash(password), name),
        )
        db.execute(
            "INSERT INTO accounts VALUES (?, ?, ?, ?)",
            (i, i, f"JO{i:02d}VBNK{1000 + i:014d}", balance),
        )
    db.executemany(
        "INSERT INTO transactions (from_account, to_account, amount, memo) VALUES (?, ?, ?, ?)",
        [
            (1, 2, 150.00, "Rent share"),
            (2, 1, 40.00, "Dinner"),
            (3, 1, 1000.00, "Salary - November"),
            (1, 3, 25.50, "Card fee"),
            (3, 2, 2500.00, "Confidential bonus"),
        ],
    )
    db.commit()
    db.close()


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(_exc):
    db = g.pop("db", None)
    if db is not None:
        db.close()


# --------------------------------------------------------------------------- #
# Helpers
# --------------------------------------------------------------------------- #
def check_mode(mode):
    if mode not in MODES:
        abort(404)


def login_required(view):
    @wraps(view)
    def wrapped(mode, *args, **kwargs):
        check_mode(mode)
        if "user_id" not in session:
            return redirect(url_for("login", mode=mode))
        return view(mode, *args, **kwargs)

    return wrapped


def current_user():
    return get_db().execute(
        "SELECT * FROM users WHERE id = ?", (session["user_id"],)
    ).fetchone()


def own_account():
    return get_db().execute(
        "SELECT * FROM accounts WHERE user_id = ?", (session["user_id"],)
    ).fetchone()


def account_transactions(account_id, limit=50):
    return get_db().execute(
        """SELECT * FROM transactions
           WHERE from_account = ? OR to_account = ?
           ORDER BY id DESC LIMIT ?""",
        (account_id, account_id, limit),
    ).fetchall()


def csrf_token():
    """Per-session anti-CSRF token (secure mode)."""
    if "csrf_token" not in session:
        session["csrf_token"] = secrets.token_hex(32)
    return session["csrf_token"]


def valid_csrf(submitted):
    expected = session.get("csrf_token")
    return bool(expected) and secrets.compare_digest(submitted or "", expected)


app.jinja_env.globals["csrf_token"] = csrf_token


@app.context_processor
def inject_mode():
    mode = (request.view_args or {}).get("mode")
    return {"mode": mode if mode in MODES else None}


@app.after_request
def security_headers(response):
    # Secure mode only: defence-in-depth headers.
    if request.path.startswith("/secure/"):
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; script-src 'self'; style-src 'self'; "
            "object-src 'none'; frame-ancestors 'none'; base-uri 'self'"
        )
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "same-origin"
    return response


# --------------------------------------------------------------------------- #
# Routes
# --------------------------------------------------------------------------- #
@app.route("/")
def index():
    return render_template("index.html")


@app.route("/reset", methods=["POST"])
def reset():
    init_db()
    session.clear()
    flash("Database reset to its original state.", "info")
    return redirect(url_for("index"))


# ---- 1. SQL Injection ----------------------------------------------------- #
@app.route("/<mode>/login", methods=["GET", "POST"])
def login(mode):
    check_mode(mode)
    error = None
    executed_query = None

    if request.method == "POST":
        username = request.form.get("username", "")
        password = request.form.get("password", "")
        db = get_db()
        user = None

        if mode == "vuln":
            # VULNERABLE: user input is concatenated directly into SQL,
            # and raw database errors are shown to the user.
            executed_query = (
                "SELECT * FROM users WHERE username = '" + username +
                "' AND password_plain = '" + password + "'"
            )
            try:
                user = db.execute(executed_query).fetchone()
            except sqlite3.Error as exc:
                error = f"Database error: {exc}"
        else:
            # SECURE: parameterised query (input is sent as data, never as SQL)
            # and a generic error message.
            row = db.execute(
                "SELECT * FROM users WHERE username = ?", (username,)
            ).fetchone()
            if row and check_password_hash(row["password_hash"], password):
                user = row

        if user:
            session.clear()  # prevents session fixation
            session["user_id"] = user["id"]
            return redirect(url_for("dashboard", mode=mode))
        error = error or "Invalid username or password."

    return render_template("login.html", error=error, executed_query=executed_query)


@app.route("/<mode>/logout")
def logout(mode):
    check_mode(mode)
    session.clear()
    return redirect(url_for("index"))


@app.route("/<mode>/dashboard")
@login_required
def dashboard(mode):
    account = own_account()
    return render_template(
        "dashboard.html",
        user=current_user(),
        account=account,
        txs=account_transactions(account["id"], limit=6),
    )


# ---- 3. IDOR -------------------------------------------------------------- #
@app.route("/<mode>/statement")
@login_required
def statement(mode):
    own = own_account()
    account_id = request.args.get("account_id", own["id"], type=int)

    if mode == "secure" and account_id != own["id"]:
        # SECURE: the server checks the account belongs to the logged-in user.
        abort(403)
    # VULNERABLE (vuln mode): any account_id is accepted without an ownership check.

    account = get_db().execute(
        """SELECT a.*, u.full_name, u.username FROM accounts a
           JOIN users u ON u.id = a.user_id WHERE a.id = ?""",
        (account_id,),
    ).fetchone()
    if account is None:
        abort(404)
    return render_template(
        "statement.html", account=account, txs=account_transactions(account_id)
    )


# ---- 4. CSRF -------------------------------------------------------------- #
def do_transfer(db, own, to_raw, amount_raw, memo):
    """Validates and performs a transfer. Same logic in both modes,
    so the only difference between them is the CSRF protection."""
    try:
        amount = round(float(amount_raw), 2)
        to_id = int(to_raw)
    except (TypeError, ValueError):
        return None, "Invalid input."
    if not math.isfinite(amount) or amount <= 0:
        return None, "Amount must be a positive number."
    if to_id == own["id"]:
        return None, "You cannot transfer to your own account."
    if db.execute("SELECT id FROM accounts WHERE id = ?", (to_id,)).fetchone() is None:
        return None, "Recipient account does not exist."
    with db:
        cur = db.execute(
            "UPDATE accounts SET balance = balance - ? WHERE id = ? AND balance >= ?",
            (amount, own["id"], amount),
        )
        if cur.rowcount != 1:
            return None, "Insufficient funds."
        db.execute("UPDATE accounts SET balance = balance + ? WHERE id = ?", (amount, to_id))
        db.execute(
            "INSERT INTO transactions (from_account, to_account, amount, memo) VALUES (?, ?, ?, ?)",
            (own["id"], to_id, amount, (memo or "")[:140]),
        )
    return f"Transferred {amount:,.2f} JOD to account #{to_id}.", None


@app.route("/<mode>/transfer", methods=["GET", "POST"])
@login_required
def transfer(mode):
    db = get_db()
    own = own_account()
    message = error = None

    if mode == "vuln":
        # VULNERABLE: accepts GET as well as POST and has no CSRF token,
        # so any website can make the victim's browser send a transfer.
        data = request.values
        if "to" in data and "amount" in data:
            message, error = do_transfer(db, own, data["to"], data["amount"], data.get("memo"))

    elif request.method == "POST":
        # SECURE: POST only + a secret per-session CSRF token that an
        # attacker's website cannot read or guess.
        if not valid_csrf(request.form.get("csrf_token")):
            abort(400, description="Invalid or missing CSRF token.")
        f = request.form
        message, error = do_transfer(db, own, f.get("to"), f.get("amount"), f.get("memo"))

    return render_template("transfer.html", account=own_account(), message=message, error=error)


# ---- 2. XSS (reflected) --------------------------------------------------- #
@app.route("/<mode>/search")
@login_required
def search(mode):
    q = request.args.get("q", "")
    own = own_account()
    results = get_db().execute(
        """SELECT * FROM transactions
           WHERE (from_account = ? OR to_account = ?) AND memo LIKE ?
           ORDER BY id DESC""",
        (own["id"], own["id"], f"%{q}%"),
    ).fetchall() if q else []
    return render_template("search.html", q=q, results=results)


@app.errorhandler(403)
def forbidden(e):
    return render_template("error.html", code=403, message="You are not allowed to view this account."), 403


@app.errorhandler(400)
def bad_request(e):
    return render_template("error.html", code=400, message=e.description), 400


@app.errorhandler(404)
def not_found(e):
    return render_template("error.html", code=404, message="Page or account not found."), 404


if __name__ == "__main__":
    if not os.path.exists(DB_PATH):
        init_db()
    # Bound to localhost only, on purpose.
    app.run(host="127.0.0.1", port=5000, debug=False)
