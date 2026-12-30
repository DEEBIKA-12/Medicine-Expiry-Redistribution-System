import sqlite3

DATABASE = "campuscare.db"

def connect_db():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection

def init_db():
    connection = connect_db()
    connection.execute("""
        CREATE TABLE IF NOT EXISTS complaints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student TEXT NOT NULL,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            description TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Pending'
        )
    """)
    connection.commit()
    connection.close()

def add_complaint(student, title, category, description):
    connection = connect_db()
    connection.execute(
        "INSERT INTO complaints (student, title, category, description) VALUES (?, ?, ?, ?)",
        (student, title, category, description)
    )
    connection.commit()
    connection.close()

def get_complaints():
    connection = connect_db()
    rows = connection.execute("SELECT * FROM complaints ORDER BY id DESC").fetchall()
    connection.close()
    return [dict(row) for row in rows]

def update_status(complaint_id, status):
    connection = connect_db()
    connection.execute("UPDATE complaints SET status = ? WHERE id = ?", (status, complaint_id))
    connection.commit()
    connection.close()

def delete_complaint(complaint_id):
    connection = connect_db()
    connection.execute("DELETE FROM complaints WHERE id = ?", (complaint_id,))
    connection.commit()
    connection.close()
