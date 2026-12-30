(() => {
  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = "meditrackDemoInventory";
  const REQUEST_KEY = "meditrackDemoRequests";
  const user = JSON.parse(localStorage.getItem("meditrackDemoUser") || "null");
  if (!user) { window.location.href = "login.html"; return; }

  const today = new Date(); today.setHours(0,0,0,0);
  const dateISO = (days) => { const d = new Date(today); d.setDate(d.getDate()+days); return d.toISOString().slice(0,10); };
  const seed = [
    {id:"m1",name:"Paracetamol 500 mg",batch:"PCM-2401",quantity:120,expiry:dateISO(18),location:"Shelf A-02",notes:"Keep in original packaging"},
    {id:"m2",name:"Vitamin C 500 mg",batch:"VTC-1182",quantity:75,expiry:dateISO(42),location:"Shelf B-01",notes:""},
    {id:"m3",name:"Cetirizine 10 mg",batch:"CTZ-9031",quantity:30,expiry:dateISO(-8),location:"Quarantine shelf",notes:"Expired sample batch"},
    {id:"m4",name:"ORS Sachets",batch:"ORS-7710",quantity:200,expiry:dateISO(155),location:"Shelf C-04",notes:""},
    {id:"m5",name:"Amoxicillin 250 mg",batch:"AMX-6630",quantity:48,expiry:dateISO(76),location:"Shelf A-05",notes:"Sample inventory record"},
    {id:"m6",name:"Antacid Tablets",batch:"ANT-5019",quantity:90,expiry:dateISO(12),location:"Shelf B-03",notes:""}
  ];
  let inventory = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || seed;
  let requests = JSON.parse(localStorage.getItem(REQUEST_KEY) || "[]");
  let toastTimer;
  const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(inventory));
  const saveRequests = () => localStorage.setItem(REQUEST_KEY, JSON.stringify(requests));
  const escapeHTML = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const daysLeft = (date) => { const d = new Date(date+"T00:00:00"); return Math.ceil((d-today)/86400000); };
  const statusOf = (item) => { const n=daysLeft(item.expiry); return n<0?"expired":n<=30?"soon":"safe"; };
  const statusLabel = (s) => s==="expired"?"Expired":s==="soon"?"Expiring soon":"Not near expiry";
  const badge = (s) => `<span class="status-badge badge-${s}">${statusLabel(s)}</span>`;
  const formatDate = (date) => new Date(date+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
  const sorted = () => [...inventory].sort((a,b)=>daysLeft(a.expiry)-daysLeft(b.expiry));
  const notify = (msg) => { const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600); };
  const count = (s) => inventory.filter(x=>statusOf(x)===s).length;
  const showView = (name) => {
    document.querySelectorAll(".view").forEach(v=>v.classList.remove("active-view"));
    const target=$("view-"+name); if(target) target.classList.add("active-view");
    document.querySelectorAll(".nav-link[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
    $("breadcrumbView").textContent=({dashboard:"Overview",inventory:"Medicine inventory",alerts:"Expiry alerts",redistribution:"Redistribution",reports:"Reports"})[name]||"Overview";
    $("sidebar").classList.remove("open");
    renderAll();
  };
  const openMedicineModal = (item=null) => {
    $("medicineForm").reset(); $("medicineMessage").textContent="";
    $("modalTitle").textContent=item?"Edit medicine batch":"Add medicine batch";
    $("medicineId").value=item?.id||"";
    if(item){$("medicineName").value=item.name;$("batchId").value=item.batch;$("quantity").value=item.quantity;$("expiryDate").value=item.expiry;$("location").value=item.location||"";$("notes").value=item.notes||"";}
    $("medicineModal").classList.remove("hidden");
  };
  const closeModal = (id) => $(id).classList.add("hidden");

  function renderDashboard(){
    $("statTotal").textContent=inventory.length;
    $("statSoon").textContent=count("soon");
    $("statExpired").textContent=count("expired");
    $("statEligible").textContent=inventory.filter(x=>statusOf(x)!=="expired"&&x.quantity>0).length;
    $("navInventoryCount").textContent=inventory.length;
    $("navAlertCount").textContent=count("soon")+count("expired");
    $("topAlertDot").style.display=(count("soon")+count("expired"))?"block":"none";
    const rows=sorted().filter(x=>statusOf(x)!=="safe").slice(0,5);
    $("dashboardAlerts").innerHTML=rows.map(x=>`<tr><td><div class="medicine-cell"><strong>${escapeHTML(x.name)}</strong><small>Batch ${escapeHTML(x.batch)}</small></div></td><td>${x.quantity}</td><td>${formatDate(x.expiry)}</td><td>${badge(statusOf(x))}</td></tr>`).join("");
    $("dashboardEmpty").classList.toggle("hidden",rows.length>0);
    const total=Math.max(inventory.length,1);
    $("statusBars").innerHTML=[["Not near expiry","safe","#24b99f"],["Expiring soon","soon","#f2ae5e"],["Expired","expired","#eb7885"]].map(([label,key,color])=>`<div class="bar-row"><span>${label}</span><div class="bar-track"><div class="bar-fill" style="width:${count(key)/total*100}%;background:${color}"></div></div><strong>${count(key)}</strong></div>`).join("");
  }
  function renderInventory(){
    const q=$("inventorySearch").value.toLowerCase(), filter=$("inventoryFilter").value;
    const rows=sorted().filter(x=>(x.name.toLowerCase().includes(q)||x.batch.toLowerCase().includes(q))&&(filter==="all"||statusOf(x)===filter));
    $("inventoryTable").innerHTML=rows.map(x=>`<tr><td><div class="medicine-cell"><strong>${escapeHTML(x.name)}</strong><small>${escapeHTML(x.location||"Location not set")}</small></div></td><td>${escapeHTML(x.batch)}</td><td>${x.quantity}</td><td>${formatDate(x.expiry)}</td><td>${badge(statusOf(x))}</td><td><button class="action-btn" data-edit="${x.id}">Edit</button><button class="action-btn delete" data-delete="${x.id}">Delete</button></td></tr>`).join("");
    $("inventoryEmpty").classList.toggle("hidden",rows.length>0);
  }
  function renderAlerts(){
    const rows=sorted().filter(x=>statusOf(x)!=="safe");
    $("alertSummary").innerHTML=[["Expired batches",count("expired"),"badge-expired"],["Expiring within 30 days",count("soon"),"badge-soon"],["Total alerts",rows.length,"badge-review"]].map(a=>`<div class="alert-tile"><strong>${a[1]}</strong><span>${a[0]}</span></div>`).join("");
    $("alertsTable").innerHTML=rows.map(x=>{const d=daysLeft(x.expiry);return `<tr><td><div class="medicine-cell"><strong>${escapeHTML(x.name)}</strong><small>Batch ${escapeHTML(x.batch)}</small></div></td><td>${x.quantity}</td><td>${formatDate(x.expiry)}</td><td>${d<0?`${Math.abs(d)} days overdue`:d+" days"}</td><td>${badge(statusOf(x))}</td></tr>`}).join("");
    $("alertsEmpty").classList.toggle("hidden",rows.length>0);
  }
  function renderRedistribution(){
    // Candidates are only non-expired stock with positive quantity; professional review is mandatory.
    const rows=sorted().filter(x=>statusOf(x)!=="expired"&&x.quantity>0);
    $("redistributionTable").innerHTML=rows.map(x=>`<tr><td><div class="medicine-cell"><strong>${escapeHTML(x.name)}</strong><small>Batch ${escapeHTML(x.batch)}</small></div></td><td>${x.quantity}</td><td>${formatDate(x.expiry)}</td><td><span class="status-badge badge-review">Needs professional review</span></td><td><button class="action-btn" data-request="${x.id}">Request review</button></td></tr>`).join("");
    $("redistributionEmpty").classList.toggle("hidden",rows.length>0);
    $("requestsTable").innerHTML=requests.map(r=>`<tr><td>${escapeHTML(r.id)}</td><td>${escapeHTML(r.name)}</td><td>${r.quantity}</td><td>${escapeHTML(r.destination)}</td><td><span class="status-badge badge-review">Pending review</span></td></tr>`).join("");
    $("requestsEmpty").classList.toggle("hidden",requests.length>0);
  }
  function renderReports(){
    const totalQty=inventory.reduce((sum,x)=>sum+Number(x.quantity),0);
    $("reportCards").innerHTML=[["Medicine batches",inventory.length],["Total units recorded",totalQty],["Expiring soon",count("soon")],["Expired batches",count("expired")]].map(x=>`<div class="report-tile"><span>${x[0]}</span><strong>${x[1]}</strong></div>`).join("");
    $("reportTable").innerHTML=sorted().map(x=>`<tr><td>${escapeHTML(x.name)}</td><td>${escapeHTML(x.batch)}</td><td>${x.quantity}</td><td>${formatDate(x.expiry)}</td><td>${badge(statusOf(x))}</td></tr>`).join("");
  }
  function renderAll(){renderDashboard();renderInventory();renderAlerts();renderRedistribution();renderReports();}
  function exportCSV(){
    const lines=[["Medicine","Batch ID","Quantity","Expiry Date","Location","Status","Notes"],...inventory.map(x=>[x.name,x.batch,x.quantity,x.expiry,x.location,statusLabel(statusOf(x)),x.notes])];
    const csv=lines.map(row=>row.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\r\n");
    const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download="meditrack-inventory-report.csv";a.click();URL.revokeObjectURL(url);notify("Inventory CSV exported.");
  }

  $("sidebarUser").textContent=user.name||user.email;
  $("welcomeName").textContent=(user.name||"there").split(" ")[0];
  $("todayLabel").textContent=new Date().toLocaleDateString("en-IN",{weekday:"short",day:"2-digit",month:"short",year:"numeric"});
  document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
  document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{showView(b.dataset.go);if(b.dataset.add==="true")openMedicineModal();}));
  $("addMedicineBtn").addEventListener("click",()=>openMedicineModal());
  $("inventorySearch").addEventListener("input",renderInventory);
  $("inventoryFilter").addEventListener("change",renderInventory);
  $("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
  $("topAlertBtn").addEventListener("click",()=>showView("alerts"));
  $("logoutBtn").addEventListener("click",()=>{localStorage.removeItem("meditrackDemoUser");window.location.href="login.html";});
  $("exportCsvBtn").addEventListener("click",exportCSV);
  document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>closeModal(b.dataset.close)));
  document.querySelectorAll(".modal-backdrop").forEach(m=>m.addEventListener("click",e=>{if(e.target===m)closeModal(m.id);}));
  $("medicineForm").addEventListener("submit",e=>{
    e.preventDefault();
    const id=$("medicineId").value;
    const item={id:id||"m"+Date.now(),name:$("medicineName").value.trim(),batch:$("batchId").value.trim(),quantity:Number($("quantity").value),expiry:$("expiryDate").value,location:$("location").value.trim(),notes:$("notes").value.trim()};
    if(!item.name||!item.batch||!item.expiry||!Number.isInteger(item.quantity)||item.quantity<1){$("medicineMessage").textContent="Please enter valid medicine, batch, quantity and expiry details.";return;}
    const duplicate=inventory.some(x=>x.batch.toLowerCase()===item.batch.toLowerCase()&&x.id!==id);
    if(duplicate){$("medicineMessage").textContent="That batch ID already exists. Please use a unique batch ID.";return;}
    if(id)inventory=inventory.map(x=>x.id===id?item:x);else inventory.push(item);
    save();closeModal("medicineModal");renderAll();notify(id?"Medicine batch updated.":"Medicine batch added.");
  });
  $("inventoryTable").addEventListener("click",e=>{
    const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");
    if(edit){const item=inventory.find(x=>x.id===edit.dataset.edit);if(item)openMedicineModal(item);}
    if(del){const item=inventory.find(x=>x.id===del.dataset.delete);if(item&&confirm(`Delete ${item.name} (Batch ${item.batch})?`)){inventory=inventory.filter(x=>x.id!==item.id);save();renderAll();notify("Medicine batch deleted.");}}
  });
  $("redistributionTable").addEventListener("click",e=>{
    const btn=e.target.closest("[data-request]");if(!btn)return;
    const item=inventory.find(x=>x.id===btn.dataset.request);if(!item||statusOf(item)==="expired"){notify("Expired stock cannot be submitted for review.");return;}
    $("requestForm").reset();$("requestMedicineId").value=item.id;$("requestQuantity").max=item.quantity;$("requestQuantity").value=item.quantity;$("requestModal").classList.remove("hidden");
  });
  $("requestForm").addEventListener("submit",e=>{
    e.preventDefault();const item=inventory.find(x=>x.id===$("requestMedicineId").value),qty=Number($("requestQuantity").value);
    if(!item||statusOf(item)==="expired"||qty<1||qty>item.quantity){notify("Please check the batch and quantity.");return;}
    requests.unshift({id:"REV-"+Date.now().toString().slice(-6),name:item.name,quantity:qty,destination:$("destination").value.trim(),notes:$("requestNotes").value.trim()});
    saveRequests();closeModal("requestModal");renderRedistribution();notify("Review request submitted. No transfer was approved.");
  });
  renderAll();
})();