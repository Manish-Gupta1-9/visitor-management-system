const STORAGE_TOKEN_KEY = "vms_jwt_token";
const STORAGE_BASE_KEY = "vms_api_base";

const apiBaseInput = document.getElementById("apiBaseInput");
const serverBadge = document.getElementById("serverBadge");
const authBadge = document.getElementById("authBadge");
const logoutBtn = document.getElementById("logoutBtn");
const apiConsole = document.getElementById("apiConsole");
const lastRequestMeta = document.getElementById("lastRequestMeta");
const profileOutput = document.getElementById("profileOutput");

let cachedVisitors = [];

function getBaseUrl() {
  const raw = apiBaseInput.value.trim().replace(/\/+$/, "");
  return raw || window.location.origin;
}

function getToken() {
  return localStorage.getItem(STORAGE_TOKEN_KEY) || "";
}

function setToken(token) {
  if (token) {
    localStorage.setItem(STORAGE_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
  }
  updateAuthUI();
}

function updateAuthUI() {
  const token = getToken();
  if (token) {
    authBadge.textContent = "Authenticated (JWT Saved)";
    authBadge.className = "pill pill-ok";
    logoutBtn.classList.remove("hidden");
  } else {
    authBadge.textContent = "Not Logged In";
    authBadge.className = "pill pill-warn";
    logoutBtn.classList.add("hidden");
    profileOutput.textContent = "Not logged in yet. Register or Login to get a JWT token.";
  }
}

function logApiResult(method, path, status, data) {
  lastRequestMeta.textContent = `${method} ${path}  ->  HTTP ${status}`;
  apiConsole.textContent = JSON.stringify(data, null, 2);
}

async function apiRequest(method, path, body = null, useAuth = true) {
  const url = `${getBaseUrl()}${path}`;
  const headers = {};
  if (body !== null) {
    headers["Content-Type"] = "application/json";
  }
  if (useAuth && getToken()) {
    headers["Authorization"] = `Bearer ${getToken()}`;
  }

  try {
    const res = await fetch(url, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
    });

    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    logApiResult(method, path, res.status, data);
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    const errData = { success: false, message: err.message };
    logApiResult(method, path, "NETWORK_ERR", errData);
    return { ok: false, status: 0, data: errData };
  }
}

// Tabs switching
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

// Server /check
async function checkServer() {
  serverBadge.textContent = "Checking...";
  serverBadge.className = "pill pill-muted";
  const res = await apiRequest("GET", "/check", null, false);
  if (res.ok && res.data.success) {
    serverBadge.textContent = "Server Online";
    serverBadge.className = "pill pill-ok";
  } else {
    serverBadge.textContent = "Server Unreachable";
    serverBadge.className = "pill pill-err";
  }
}

// Auth handlers
document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const res = await apiRequest(
    "POST",
    "/api/auth/register",
    {
      name: fd.get("name"),
      email: fd.get("email"),
      password: fd.get("password"),
    },
    false
  );
  if (res.ok && res.data.token) {
    setToken(res.data.token);
    profileOutput.textContent = JSON.stringify(res.data.user || res.data, null, 2);
    e.target.reset();
    await loadAllData();
  }
});

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const res = await apiRequest(
    "POST",
    "/api/auth/login",
    {
      email: fd.get("email"),
      password: fd.get("password"),
    },
    false
  );
  if (res.ok && res.data.token) {
    setToken(res.data.token);
    profileOutput.textContent = JSON.stringify(res.data.user || res.data, null, 2);
    await loadAllData();
  }
});

document.getElementById("profileBtn").addEventListener("click", async () => {
  const res = await apiRequest("GET", "/api/auth/profile");
  if (res.ok) {
    profileOutput.textContent = JSON.stringify(res.data.user || res.data, null, 2);
  }
});

logoutBtn.addEventListener("click", () => {
  setToken("");
  cachedVisitors = [];
  renderVisitors([]);
  renderVisits([], []);
});

// Visitors handlers
const visitorForm = document.getElementById("visitorForm");
const visitorFormTitle = document.getElementById("visitorFormTitle");
const visitorSubmitBtn = document.getElementById("visitorSubmitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

function resetVisitorForm() {
  visitorForm.reset();
  visitorForm.visitorId.value = "";
  visitorFormTitle.textContent = "Add New Visitor";
  visitorSubmitBtn.textContent = "Add Visitor";
  cancelEditBtn.classList.add("hidden");
}

cancelEditBtn.addEventListener("click", resetVisitorForm);

visitorForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(visitorForm);
  const id = fd.get("visitorId");
  const payload = {
    name: fd.get("name"),
    phone: fd.get("phone"),
    email: fd.get("email"),
    address: fd.get("address"),
  };

  const res = id
    ? await apiRequest("PUT", `/api/visitors/${id}`, payload)
    : await apiRequest("POST", "/api/visitors", payload);

  if (res.ok) {
    resetVisitorForm();
    await loadVisitors();
  }
});

async function loadVisitors(search = "") {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  const res = await apiRequest("GET", `/api/visitors${query}`);
  if (res.ok) {
    cachedVisitors = res.data.data || [];
    renderVisitors(cachedVisitors);
  }
}

function renderVisitors(list) {
  const container = document.getElementById("visitorsList");
  const countEl = document.getElementById("visitorCount");
  const selectEl = document.getElementById("visitVisitorSelect");

  countEl.textContent = list.length;

  // Populate Visit Check-In dropdown
  const prevValue = selectEl.value;
  selectEl.innerHTML = '<option value="">-- Select a visitor --</option>';
  list.forEach((v) => {
    const opt = document.createElement("option");
    opt.value = v._id;
    opt.textContent = `${v.name} (${v.phone})`;
    selectEl.appendChild(opt);
  });
  if (prevValue) selectEl.value = prevValue;

  if (!list.length) {
    container.innerHTML = '<p class="empty-msg">No visitors found.</p>';
    return;
  }

  container.innerHTML = "";
  list.forEach((v) => {
    const card = document.createElement("div");
    card.className = "item-card";
    card.innerHTML = `
      <div>
        <div class="item-title">${escapeHtml(v.name)}</div>
        <div class="item-sub">${escapeHtml(v.phone)} • ${escapeHtml(v.email)}</div>
        <div class="item-sub">${escapeHtml(v.address)} • ID: <code>${escapeHtml(v._id)}</code></div>
      </div>
      <div class="item-actions">
        <button class="btn btn-secondary btn-sm" data-action="view">View</button>
        <button class="btn btn-primary btn-sm" data-action="edit">Edit</button>
        <button class="btn btn-danger btn-sm" data-action="delete">Delete</button>
      </div>
    `;

    card.querySelector('[data-action="view"]').addEventListener("click", () => {
      apiRequest("GET", `/api/visitors/${v._id}`);
    });

    card.querySelector('[data-action="edit"]').addEventListener("click", () => {
      visitorForm.visitorId.value = v._id;
      visitorForm.name.value = v.name;
      visitorForm.phone.value = v.phone;
      visitorForm.email.value = v.email;
      visitorForm.address.value = v.address;
      visitorFormTitle.textContent = "Edit Visitor";
      visitorSubmitBtn.textContent = "Update Visitor";
      cancelEditBtn.classList.remove("hidden");
      visitorForm.scrollIntoView({ behavior: "smooth" });
    });

    card.querySelector('[data-action="delete"]').addEventListener("click", async () => {
      const res = await apiRequest("DELETE", `/api/visitors/${v._id}`);
      if (res.ok) await loadVisitors();
    });

    container.appendChild(card);
  });
}

document.getElementById("visitorSearchBtn").addEventListener("click", () => {
  const q = document.getElementById("visitorSearchInput").value.trim();
  loadVisitors(q);
});

// Visits handlers
document.getElementById("checkInForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const res = await apiRequest("POST", "/api/visits/checkin", {
    visitorId: fd.get("visitorId"),
    personToMeet: fd.get("personToMeet"),
    purpose: fd.get("purpose"),
  });
  if (res.ok) {
    e.target.reset();
    await loadVisits();
  }
});

async function loadVisits() {
  const [activeRes, allRes] = await Promise.all([
    apiRequest("GET", "/api/visits/active"),
    apiRequest("GET", "/api/visits"),
  ]);
  const activeList = activeRes.ok ? activeRes.data.data || [] : [];
  const allList = allRes.ok ? allRes.data.data || [] : [];
  renderVisits(activeList, allList);
}

function renderVisits(activeList, allList) {
  document.getElementById("activeVisitCount").textContent = activeList.length;
  document.getElementById("allVisitCount").textContent = allList.length;

  const activeContainer = document.getElementById("activeVisitsList");
  const allContainer = document.getElementById("allVisitsList");

  if (!activeList.length) {
    activeContainer.innerHTML = '<p class="empty-msg">No visitors currently checked in.</p>';
  } else {
    activeContainer.innerHTML = "";
    activeList.forEach((visit) => {
      const vName = visit.visitorId?.name || visit.visitorId || "Visitor";
      const card = document.createElement("div");
      card.className = "item-card";
      card.innerHTML = `
        <div>
          <div class="item-title">${escapeHtml(vName)} → ${escapeHtml(visit.personToMeet)}</div>
          <div class="item-sub">Purpose: ${escapeHtml(visit.purpose)}</div>
          <div class="item-sub">Entry: ${formatDate(visit.entryTime)}</div>
        </div>
        <div class="item-actions">
          <button class="btn btn-success btn-sm">Check Out</button>
        </div>
      `;
      card.querySelector("button").addEventListener("click", async () => {
        const res = await apiRequest("PUT", `/api/visits/checkout/${visit._id}`);
        if (res.ok) await loadVisits();
      });
      activeContainer.appendChild(card);
    });
  }

  if (!allList.length) {
    allContainer.innerHTML = '<p class="empty-msg">No visit history found.</p>';
  } else {
    allContainer.innerHTML = "";
    allList.forEach((visit) => {
      const vName = visit.visitorId?.name || visit.visitorId || "Visitor";
      const statusPill = visit.exitTime
        ? '<span class="pill pill-muted">Checked Out</span>'
        : '<span class="pill pill-ok">Active</span>';
      const card = document.createElement("div");
      card.className = "item-card";
      card.innerHTML = `
        <div>
          <div class="item-title">${escapeHtml(vName)} → ${escapeHtml(visit.personToMeet)}</div>
          <div class="item-sub">Purpose: ${escapeHtml(visit.purpose)}</div>
          <div class="item-sub">In: ${formatDate(visit.entryTime)} | Out: ${visit.exitTime ? formatDate(visit.exitTime) : "—"}</div>
        </div>
        <div>${statusPill}</div>
      `;
      allContainer.appendChild(card);
    });
  }
}

async function loadAllData() {
  if (!getToken()) return;
  await loadVisitors();
  await loadVisits();
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

// Init
apiBaseInput.value = localStorage.getItem(STORAGE_BASE_KEY) || window.location.origin;
apiBaseInput.addEventListener("change", () => {
  localStorage.setItem(STORAGE_BASE_KEY, apiBaseInput.value.trim());
});

document.getElementById("checkServerBtn").addEventListener("click", checkServer);
document.getElementById("refreshAllBtn").addEventListener("click", async () => {
  await checkServer();
  await loadAllData();
});
document.getElementById("clearLogBtn").addEventListener("click", () => {
  lastRequestMeta.textContent = "Cleared";
  apiConsole.textContent = "{}";
});

updateAuthUI();
checkServer();
if (getToken()) {
  loadAllData();
}
