
from flask import Flask, request, jsonify
import sys
import os

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

sys.path.insert(0, os.path.join(ROOT_DIR, "Database"))

from database import (
    create_table,
    add_complaint,
    get_complaints,
    update_status,
    delete_complaint
)

app = Flask(
    __name__,
    static_folder=os.path.join(ROOT_DIR, "Frontend"),
    static_url_path="/static"
)

create_table()


@app.route("/")
def home():
    return app.send_static_file("index.html")


@app.route("/api/complaints", methods=["GET"])
def view_complaints():
    data = get_complaints()
    return jsonify(data)


@app.route("/api/complaints", methods=["POST"])
def add_new_complaint():
    data = request.json

    add_complaint(
        data["student"],
        data["title"],
        data["category"],
        data["description"]
    )

    return jsonify({"message": "Complaint added successfully"})


@app.route("/api/complaints/<int:id>", methods=["PUT"])
def change_status(id):
    data = request.json
    update_status(id, data["status"])

    return jsonify({"message": "Status updated successfully"})


@app.route("/api/complaints/<int:id>", methods=["DELETE"])
def remove_complaint(id):
    delete_complaint(id)

    return jsonify({"message": "Complaint deleted successfully"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
