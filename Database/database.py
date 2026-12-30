import sqlite3

def connect_db():
    return sqlite3.connect("campuscare.db")


def create_table():
    con = connect_db()
    cur = con.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS complaints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student TEXT,
            title TEXT,
            category TEXT,
            description TEXT,
            status TEXT DEFAULT 'Pending'
        )
    """)

    con.commit()
    con.close()


def add_complaint(student, title, category, description):
    con = connect_db()
    cur = con.cursor()

    cur.execute("""
        INSERT INTO complaints
        (student, title, category, description)
        VALUES (?, ?, ?, ?)
    """, (student, title, category, description))

    con.commit()
    con.close()


def get_complaints():
    con = connect_db()
    cur = con.cursor()

    cur.execute("SELECT * FROM complaints")
    data = cur.fetchall()

    con.close()
    return data


def update_status(complaint_id, status):
    con = connect_db()
    cur = con.cursor()

    cur.execute(
        "UPDATE complaints SET status=? WHERE id=?",
        (status, complaint_id)
    )

    con.commit()
    con.close()


def delete_complaint(complaint_id):
    con = connect_db()
    cur = con.cursor()

    cur.execute(
        "DELETE FROM complaints WHERE id=?",
        (complaint_id,)
    )

    con.commit()
    con.close()