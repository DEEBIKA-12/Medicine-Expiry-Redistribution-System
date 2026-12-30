from flask import Flask, render_template, request, jsonify
from database import init_db, add_complaint, get_complaints, update_status, delete_complaint

app = Flask(__name__)
init_db()

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/complaints", methods=["GET"])
def complaints():
    return jsonify(get_complaints())

@app.route("/api/complaints", methods=["POST"])
def create_complaint():
    data = request.get_json()
    title = data.get("title", "").strip()
    category = data.get("category", "").strip()
    description = data.get("description", "").strip()
    student = data.get("student", "").strip()

    if not title or not category or not description or not student:
        return jsonify({"error": "Please fill in all fields"}), 400

    add_complaint(student, title, category, description)
    return jsonify({"message": "Complaint submitted successfully"}), 201

@app.route("/api/complaints/<int:complaint_id>", methods=["PUT"])
def change_status(complaint_id):
    data = request.get_json()
    status = data.get("status", "")
    if status not in ["Pending", "In Progress", "Resolved"]:
        return jsonify({"error": "Invalid status"}), 400
    update_status(complaint_id, status)
    return jsonify({"message": "Status updated"})

@app.route("/api/complaints/<int:complaint_id>", methods=["DELETE"])
def remove_complaint(complaint_id):
    delete_complaint(complaint_id)
    return jsonify({"message": "Complaint deleted"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
