const form = document.getElementById("complaintForm");
const message = document.getElementById("message");

async function loadComplaints() {
  const response = await fetch("/api/complaints");
  const complaints = await response.json();

  document.getElementById("total").textContent = complaints.length;
  document.getElementById("pending").textContent =
    complaints.filter(c => c.status === "Pending").length;
  document.getElementById("resolved").textContent =
    complaints.filter(c => c.status === "Resolved").length;

  const list = document.getElementById("complaintList");
  list.innerHTML = "";

  if (complaints.length === 0) {
    list.textContent = "No complaints submitted yet.";
    return;
  }

  complaints.forEach(c => {
    const card = document.createElement("div");
    card.className = "complaint";

    const heading = document.createElement("h3");
    heading.textContent = `#${c.id} - ${c.title}`;
    const details = document.createElement("p");
    details.textContent = c.description;
    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = `By ${c.student} | ${c.category} | Status: ${c.status}`;

    const actions = document.createElement("div");
    actions.className = "actions";
    const select = document.createElement("select");
    ["Pending", "In Progress", "Resolved"].forEach(status => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      if (status === c.status) option.selected = true;
      select.appendChild(option);
    });
    select.addEventListener("change", () => changeStatus(c.id, select.value));

    const del = document.createElement("button");
    del.textContent = "Delete";
    del.className = "delete";
    del.addEventListener("click", () => removeComplaint(c.id));

    actions.append(select, del);
    card.append(heading, details, meta, actions);
    list.appendChild(card);
  });
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const data = {
    student: document.getElementById("student").value,
    title: document.getElementById("title").value,
    category: document.getElementById("category").value,
    description: document.getElementById("description").value
  };
  const response = await fetch("/api/complaints", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  const result = await response.json();
  message.textContent = result.message || result.error;
  if (response.ok) {
    form.reset();
    loadComplaints();
  }
});

async function changeStatus(id, status) {
  await fetch(`/api/complaints/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });
  loadComplaints();
}

async function removeComplaint(id) {
  if (!confirm("Delete this complaint?")) return;
  await fetch(`/api/complaints/${id}`, { method: "DELETE" });
  loadComplaints();
}

loadComplaints();
