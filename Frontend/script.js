
const form = document.getElementById("complaintForm");
const complaintList = document.getElementById("complaintList");

// Load all complaints
async function loadComplaints() {
    try {
        const response = await fetch("/api/complaints");
        const complaints = await response.json();

        document.getElementById("total").textContent =
            complaints.length;

        document.getElementById("pending").textContent =
            complaints.filter(c => c[5] === "Pending").length;

        document.getElementById("resolved").textContent =
            complaints.filter(c => c[5] === "Resolved").length;

        complaintList.innerHTML = "";

        if (complaints.length === 0) {
            complaintList.textContent = "No complaints submitted yet.";
            return;
        }

        complaints.forEach(c => {
            const div = document.createElement("div");
            div.className = "complaint";

            div.innerHTML = `
                <h3>${escapeHTML(c[2])}</h3>
                <p><b>Complaint ID:</b> ${c[0]}</p>
                <p><b>Student:</b> ${escapeHTML(c[1])}</p>
                <p><b>Category:</b> ${escapeHTML(c[3])}</p>
                <p><b>Description:</b> ${escapeHTML(c[4])}</p>
                <p class="status">Status: ${escapeHTML(c[5])}</p>
                <button class="update-btn">Mark as Resolved</button>
                <button class="delete-btn">Delete</button>
            `;

            div.querySelector(".update-btn").addEventListener("click", () => {
                changeStatus(c[0]);
            });

            div.querySelector(".delete-btn").addEventListener("click", () => {
                removeComplaint(c[0]);
            });

            complaintList.appendChild(div);
        });

    } catch (error) {
        complaintList.textContent = "Unable to load complaints. Please try again.";
        console.error(error);
    }
}

// Escape user-entered text before displaying it
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Submit a new complaint
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const complaint = {
        student: document.getElementById("student").value,
        title: document.getElementById("title").value,
        category: document.getElementById("category").value,
        description: document.getElementById("description").value
    };

    try {
        const response = await fetch("/api/complaints", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(complaint)
        });

        if (!response.ok) {
            throw new Error("Submission failed");
        }

        alert("Complaint submitted successfully!");
        form.reset();
        loadComplaints();

    } catch (error) {
        alert("Unable to submit complaint.");
        console.error(error);
    }
});

// Update complaint status
async function changeStatus(id) {
    try {
        const response = await fetch(`/api/complaints/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status: "Resolved"
            })
        });

        if (!response.ok) {
            throw new Error("Update failed");
        }

        loadComplaints();

    } catch (error) {
        alert("Unable to update status.");
        console.error(error);
    }
}

// Delete a complaint
async function removeComplaint(id) {
    if (!confirm("Are you sure you want to delete this complaint?")) {
        return;
    }

    try {
        const response = await fetch(`/api/complaints/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Delete failed");
        }

        loadComplaints();

    } catch (error) {
        alert("Unable to delete complaint.");
        console.error(error);
    }
}

// Load complaints when the page opens
loadComplaints();
