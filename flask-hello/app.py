from datetime import datetime, timezone
from pathlib import Path
import sqlite3
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

DB_PATH = Path(__file__).resolve().parent / "searches.db"


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS searches (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                city TEXT NOT NULL,
                searched_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


init_db()


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/about")
def about():
    return "This is my about page."


@app.post("/api/search")
def log_search():
    payload = request.get_json(silent=True) or {}
    city = (payload.get("city") or "").strip()
    if not city:
        return jsonify({"error": "City is required."}), 400

    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    with get_db() as conn:
        cursor = conn.execute(
            "INSERT INTO searches (city, searched_at) VALUES (?, ?)",
            (city, now),
        )
        conn.commit()
        new_id = cursor.lastrowid

    return jsonify({"id": new_id, "city": city, "searched_at": now}), 201


@app.get("/history")
def history():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, city, searched_at FROM searches ORDER BY id DESC LIMIT 20"
        ).fetchall()

    return jsonify([dict(row) for row in rows])


if __name__ == "__main__":
    app.run(debug=True)