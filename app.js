/**
 * ResQ-Track: Search and Rescue Coordination Platform
 * Vanilla JavaScript implementation for Semester 1 Computer Science Project
 * 
 * Features:
 * - LocalStorage data persistence
 * - Real-time clock & metric calculations
 * - Multi-tab dashboard navigation
 * - Incident creation & status tracking
 * - Zone management & Team assignment
 * - Field findings & evidence logger
 * - Resource requests & dispatch tracking
 */

// ============================================================================
// 1. DEFAULT MOCK DATA (Loaded on first visit)
// ============================================================================

const initialData = {
  incidents: [
    {
      id: "INC-101",
      title: "Operation Timber Ridge - Missing Hiker Duo",
      type: "Lost Hiker",
      priority: "Critical",
      location: "Northern Ridge Trail, Sector 4",
      lead: "Cmdr. Sarah Jenkins",
      desc: "Two college hikers reported missing after sudden blizzard. Last cell ping recorded at Beacon Peak 14:20 hrs.",
      status: "Active",
      createdAt: "Today, 08:30"
    },
    {
      id: "INC-102",
      title: "River Valley Flash Flood Search",
      type: "Flood Evacuation",
      priority: "High",
      location: "East Pine River Bank",
      lead: "Lt. Marco Vance",
      desc: "Vehicle caught in flash flood. Driver safely evacuated; searching downstream for passenger.",
      status: "Active",
      createdAt: "Today, 10:15"
    }
  ],
  zones: [
    {
      id: "Z-1",
      code: "Zone-Alpha (Summit Trail)",
      incidentId: "INC-101",
      terrain: "Steep Ridge",
      team: "Delta Mountain Rescue",
      status: "In Progress",
      notes: "High wind exposure, rocky terrain. Rope assistance active."
    },
    {
      id: "Z-2",
      code: "Zone-Bravo (Pine Basin)",
      incidentId: "INC-101",
      terrain: "Dense Forest",
      team: "Bravo K-9 Search Unit",
      status: "Clue Found",
      notes: "Scent picked up near dry creek bed."
    },
    {
      id: "Z-3",
      code: "Zone-Charlie (Lookout Point)",
      incidentId: "INC-101",
      terrain: "Open Meadow",
      team: "Charlie Drone Wing",
      status: "Cleared",
      notes: "Thermal aerial scan 100% complete. Area clear."
    },
    {
      id: "Z-4",
      code: "Zone-Delta (River Bend)",
      incidentId: "INC-102",
      terrain: "River Basin",
      team: "Echo River Boat Unit",
      status: "In Progress",
      notes: "Water search down 2km radius."
    }
  ],
  findings: [
    {
      id: "F-1",
      incidentId: "INC-101",
      zone: "Zone-Bravo (Pine Basin)",
      team: "Bravo K-9 Search Unit",
      type: "Important",
      desc: "Recovered a blue thermal water bottle matching description of missing student.",
      time: "11:42 AM"
    },
    {
      id: "F-2",
      incidentId: "INC-101",
      zone: "Zone-Alpha (Summit Trail)",
      team: "Delta Mountain Rescue",
      type: "Critical",
      desc: "Fresh boot prints size 9 heading northwest towards shelter cave.",
      time: "12:15 PM"
    },
    {
      id: "F-3",
      incidentId: "INC-102",
      zone: "Zone-Delta (River Bend)",
      team: "Echo River Boat Unit",
      type: "Info",
      desc: "Vehicle debris found near sandbar; no personal belongings present.",
      time: "01:05 PM"
    }
  ],
  resources: [
    {
      id: "RES-1",
      item: "Air Ambulance / Medevac Chopper",
      urgency: "Immediate",
      zone: "Zone-Alpha Summit",
      reason: "Prepare for high-altitude hypothermia extraction.",
      status: "Dispatched",
      time: "12:30 PM"
    },
    {
      id: "RES-2",
      item: "Thermal Imaging Drone Team",
      urgency: "High",
      zone: "Zone-Bravo North",
      reason: "Nightfall approaching; need thermal sweeps over canopy.",
      status: "Pending",
      time: "01:20 PM"
    }
  ]
};

// ============================================================================
// 2. STATE MANAGEMENT (LocalStorage Helpers)
// ============================================================================

function loadData() {
  const saved = localStorage.getItem("resq_track_data");
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      console.error("Could not parse saved data, resetting to defaults", e);
    }
  }
  saveData(initialData);
  return initialData;
}

function saveData(data) {
  localStorage.setItem("resq_track_data", JSON.stringify(data));
}

let appData = loadData();

// ============================================================================
// 3. TAB NAVIGATION SYSTEM
// ============================================================================

function switchTab(tabId) {
  // Update nav buttons
  const tabButtons = document.querySelectorAll(".tab-btn");
  tabButtons.forEach(btn => {
    if (btn.getAttribute("data-tab") === tabId) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  // Update tab content panes
  const tabPanes = document.querySelectorAll(".tab-content");
  tabPanes.forEach(pane => {
    if (pane.id === `tab-${tabId}`) {
      pane.classList.add("active");
    } else {
      pane.classList.remove("active");
    }
  });

  // Re-render data for current view
  renderAll();
}

// Hook up click listeners on tab buttons
document.querySelectorAll(".tab-btn").forEach(button => {
  button.addEventListener("click", () => {
    const target = button.getAttribute("data-tab");
    switchTab(target);
  });
});

// ============================================================================
// 4. CLOCK DISPLAY
// ============================================================================

function updateClock() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const clockEl = document.getElementById("current-time");
  if (clockEl) {
    clockEl.textContent = `UTC+5:30 | ${timeStr}`;
  }
}
setInterval(updateClock, 1000);
updateClock();

// ============================================================================
// 5. RENDER FUNCTIONS
// ============================================================================

function renderDashboard() {
  // 1. Metric Counts
  const activeIncidents = appData.incidents.filter(i => i.status === "Active").length;
  document.getElementById("stat-incidents-count").textContent = activeIncidents;

  // Active teams deployed (unique teams not marked 'Unassigned')
  const activeTeams = new Set(
    appData.zones
      .filter(z => z.team && z.team !== "Unassigned")
      .map(z => z.team)
  );
  document.getElementById("stat-teams-count").textContent = activeTeams.size;

  // Search progress percentage (% of zones cleared)
  const totalZones = appData.zones.length;
  const clearedZones = appData.zones.filter(z => z.status === "Cleared").length;
  const progressPct = totalZones > 0 ? Math.round((clearedZones / totalZones) * 100) : 0;
  document.getElementById("stat-zones-progress").textContent = `${progressPct}% (${clearedZones}/${totalZones})`;

  // Pending Resource Requests
  const pendingRes = appData.resources.filter(r => r.status === "Pending").length;
  document.getElementById("stat-resources-count").textContent = pendingRes;

  // 2. Dashboard Incidents Table
  const incTableBody = document.getElementById("dashboard-incidents-table");
  incTableBody.innerHTML = "";
  if (appData.incidents.length === 0) {
    incTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:#64748b;">No active incidents registered.</td></tr>`;
  } else {
    appData.incidents.forEach(inc => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${inc.title}</strong><br><small style="color:#64748b;">ID: ${inc.id} &bull; ${inc.type}</small></td>
        <td>${inc.location}</td>
        <td><span class="badge ${getPriorityBadgeClass(inc.priority)}">${inc.priority}</span></td>
        <td><span class="badge ${inc.status === 'Active' ? 'badge-danger' : 'badge-success'}">${inc.status}</span></td>
      `;
      incTableBody.appendChild(tr);
    });
  }

  // 3. Mini Zones Preview Grid
  const miniGrid = document.getElementById("dashboard-zones-preview");
  miniGrid.innerHTML = "";
  if (appData.zones.length === 0) {
    miniGrid.innerHTML = `<p style="color:#64748b;font-size:0.85rem;">No zones defined yet.</p>`;
  } else {
    appData.zones.forEach(zone => {
      const card = document.createElement("div");
      card.className = "zone-mini-card";
      card.innerHTML = `
        <div class="zone-mini-code">${zone.code}</div>
        <div style="font-size:0.75rem; color:#64748b; margin-bottom:4px;">${zone.team}</div>
        <div><span class="badge ${getStatusBadgeClass(zone.status)}">${zone.status}</span></div>
      `;
      miniGrid.appendChild(card);
    });
  }

  // 4. Recent Findings Ticker
  const ticker = document.getElementById("dashboard-findings-ticker");
  ticker.innerHTML = "";
  const recentFindings = [...appData.findings].reverse().slice(0, 3);
  if (recentFindings.length === 0) {
    ticker.innerHTML = `<p style="color:#64748b;font-size:0.85rem;">No field clues recorded yet.</p>`;
  } else {
    recentFindings.forEach(f => {
      const item = document.createElement("div");
      item.className = `finding-item sig-${f.type}`;
      item.innerHTML = `
        <div class="finding-item-header">
          <strong>${f.zone}</strong>
          <span class="badge ${getFindingBadgeClass(f.type)}">${f.type}</span>
        </div>
        <div class="finding-item-text">${f.desc}</div>
        <div class="finding-item-meta">
          <span>👥 Reported by: ${f.team}</span>
          <span>⏰ Time: ${f.time}</span>
        </div>
      `;
      ticker.appendChild(item);
    });
  }
}

function renderIncidents() {
  const container = document.getElementById("incidents-list");
  const countBadge = document.getElementById("incidents-badge");
  countBadge.textContent = `${appData.incidents.length} Incident(s)`;
  container.innerHTML = "";

  // Also update Incident Select Dropdowns in Zone & Finding forms
  const zoneIncSelect = document.getElementById("zone-incident");
  const findIncSelect = document.getElementById("finding-incident");
  zoneIncSelect.innerHTML = "";
  findIncSelect.innerHTML = "";

  appData.incidents.forEach(inc => {
    // Populate dropdowns
    const opt1 = document.createElement("option");
    opt1.value = inc.id;
    opt1.textContent = `${inc.id} - ${inc.title}`;
    zoneIncSelect.appendChild(opt1);

    const opt2 = document.createElement("option");
    opt2.value = inc.id;
    opt2.textContent = `${inc.id} - ${inc.title}`;
    findIncSelect.appendChild(opt2);

    // Build incident card
    const card = document.createElement("div");
    card.className = `incident-card priority-${inc.priority}`;
    card.innerHTML = `
      <div class="incident-card-top">
        <div class="incident-card-title">${inc.title}</div>
        <div>
          <span class="badge ${getPriorityBadgeClass(inc.priority)}">${inc.priority}</span>
          <span class="badge ${inc.status === 'Active' ? 'badge-danger' : 'badge-success'}">${inc.status}</span>
        </div>
      </div>
      <div class="incident-card-meta">
        <span>📍 <strong>Sector:</strong> ${inc.location}</span>
        <span>🏷️ <strong>Type:</strong> ${inc.type}</span>
        <span>🎖️ <strong>Lead:</strong> ${inc.lead || 'Command Center'}</span>
      </div>
      <div class="incident-card-desc">${inc.desc}</div>
      <div class="incident-card-footer">
        <span>Logged: ${inc.createdAt}</span>
        <button class="btn btn-sm ${inc.status === 'Active' ? 'btn-secondary' : 'btn-primary'}" onclick="toggleIncidentStatus('${inc.id}')">
          ${inc.status === 'Active' ? 'Mark Resolved' : 'Reactivate'}
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}

function renderZones() {
  const container = document.getElementById("zones-grid");
  container.innerHTML = "";

  if (appData.zones.length === 0) {
    container.innerHTML = `<p style="color:#64748b;">No search zones added yet.</p>`;
    return;
  }

  appData.zones.forEach(zone => {
    // Find parent incident name
    const parentInc = appData.incidents.find(i => i.id === zone.incidentId);
    const incName = parentInc ? parentInc.title : "General SAR Mission";

    const card = document.createElement("div");
    card.className = "zone-card";
    card.innerHTML = `
      <div>
        <div class="zone-header">
          <span class="zone-title">${zone.code}</span>
          <span class="badge ${getStatusBadgeClass(zone.status)}">${zone.status}</span>
        </div>
        <div class="zone-body">
          <p><strong>Incident:</strong> ${incName}</p>
          <p><strong>Terrain:</strong> 🌲 ${zone.terrain}</p>
          <p><strong>Assigned Team:</strong> 👥 ${zone.team}</p>
          <p style="margin-top:6px; font-style:italic; color:#64748b;">"${zone.notes || 'No special hazards noted.'}"</p>
        </div>
      </div>
      <div class="zone-status-bar">
        <span style="font-size:0.75rem; color:#64748b;">Change status:</span>
        <button class="btn btn-sm btn-secondary" onclick="cycleZoneStatus('${zone.id}')">
          Cycle Status 🔄
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}

function renderFindings() {
  const container = document.getElementById("findings-full-list");
  container.innerHTML = "";

  if (appData.findings.length === 0) {
    container.innerHTML = `<p style="color:#64748b;">No clues or findings have been logged yet.</p>`;
    return;
  }

  // Reverse so newest appears on top
  [...appData.findings].reverse().forEach(f => {
    const item = document.createElement("div");
    item.className = `finding-item sig-${f.type}`;
    item.innerHTML = `
      <div class="finding-item-header">
        <div>
          <strong style="font-size:0.95rem;">${f.zone}</strong>
          <span style="font-size:0.8rem; color:#64748b; margin-left:8px;">(${f.incidentId})</span>
        </div>
        <span class="badge ${getFindingBadgeClass(f.type)}">${f.type}</span>
      </div>
      <div class="finding-item-text">${f.desc}</div>
      <div class="finding-item-meta">
        <span>👥 Reporting Unit: <strong>${f.team}</strong></span>
        <span>⏰ Timestamp: <strong>${f.time}</strong></span>
      </div>
    `;
    container.appendChild(item);
  });
}

function renderResources() {
  const tableBody = document.getElementById("resources-table-body");
  tableBody.innerHTML = "";

  if (appData.resources.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#64748b;">No resource requests currently active.</td></tr>`;
    return;
  }

  appData.resources.forEach(res => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <strong>${res.item}</strong><br>
        <small style="color:#64748b;">${res.reason}</small>
      </td>
      <td><span class="badge ${getUrgencyBadgeClass(res.urgency)}">${res.urgency}</span></td>
      <td>${res.zone}</td>
      <td><span class="badge ${getResourceStatusBadgeClass(res.status)}">${res.status}</span></td>
      <td>
        <button class="btn btn-sm btn-secondary" onclick="advanceResourceStatus('${res.id}')">
          ${getNextResourceAction(res.status)}
        </button>
      </td>
    `;
    tableBody.appendChild(tr);
  });
}

function renderAll() {
  renderDashboard();
  renderIncidents();
  renderZones();
  renderFindings();
  renderResources();
}

// ============================================================================
// 6. HELPER STYLING & STATUS UTILITIES
// ============================================================================

function getPriorityBadgeClass(priority) {
  switch (priority) {
    case "Critical": return "badge-danger";
    case "High": return "badge-warning";
    case "Medium": return "badge-info";
    default: return "badge-outline";
  }
}

function getStatusBadgeClass(status) {
  switch (status) {
    case "Cleared": return "badge-success";
    case "Clue Found": return "badge-warning";
    case "In Progress": return "badge-primary";
    default: return "badge-outline";
  }
}

function getFindingBadgeClass(type) {
  switch (type) {
    case "Critical": return "badge-danger";
    case "Important": return "badge-warning";
    default: return "badge-info";
  }
}

function getUrgencyBadgeClass(urgency) {
  switch (urgency) {
    case "Immediate": return "badge-danger";
    case "High": return "badge-warning";
    default: return "badge-outline";
  }
}

function getResourceStatusBadgeClass(status) {
  switch (status) {
    case "Delivered": return "badge-success";
    case "Dispatched": return "badge-info";
    default: return "badge-warning";
  }
}

function getNextResourceAction(status) {
  if (status === "Pending") return "Dispatch 🚁";
  if (status === "Dispatched") return "Mark Arrived ✅";
  return "Reset 🔄";
}

// ============================================================================
// 7. INTERACTIVE ACTION HANDLERS
// ============================================================================

// Toggle incident between Active and Resolved
window.toggleIncidentStatus = function(incId) {
  const inc = appData.incidents.find(i => i.id === incId);
  if (inc) {
    inc.status = inc.status === "Active" ? "Resolved" : "Active";
    saveData(appData);
    renderAll();
  }
};

// Cycle zone status: Pending -> In Progress -> Clue Found -> Cleared
window.cycleZoneStatus = function(zoneId) {
  const zone = appData.zones.find(z => z.id === zoneId);
  if (zone) {
    const cycle = ["Pending", "In Progress", "Clue Found", "Cleared"];
    const nextIdx = (cycle.indexOf(zone.status) + 1) % cycle.length;
    zone.status = cycle[nextIdx];
    saveData(appData);
    renderAll();
  }
};

// Advance resource request status: Pending -> Dispatched -> Delivered
window.advanceResourceStatus = function(resId) {
  const res = appData.resources.find(r => r.id === resId);
  if (res) {
    if (res.status === "Pending") res.status = "Dispatched";
    else if (res.status === "Dispatched") res.status = "Delivered";
    else res.status = "Pending";
    saveData(appData);
    renderAll();
  }
};

// ============================================================================
// 8. FORM SUBMISSION EVENT LISTENERS
// ============================================================================

// 1. New Incident Form
document.getElementById("incident-form").addEventListener("submit", function(e) {
  e.preventDefault();
  const title = document.getElementById("inc-title").value.trim();
  const type = document.getElementById("inc-type").value;
  const priority = document.getElementById("inc-priority").value;
  const location = document.getElementById("inc-location").value.trim();
  const lead = document.getElementById("inc-lead").value.trim() || "Field Command";
  const desc = document.getElementById("inc-desc").value.trim();

  const newIncident = {
    id: `INC-${Math.floor(100 + Math.random() * 900)}`,
    title,
    type,
    priority,
    location,
    lead,
    desc: desc || "Initial search operation dispatched.",
    status: "Active",
    createdAt: "Just now"
  };

  appData.incidents.unshift(newIncident);
  saveData(appData);
  this.reset();
  renderAll();
  alert(`Incident "${title}" registered successfully!`);
});

// 2. Add / Update Zone Form
document.getElementById("zone-form").addEventListener("submit", function(e) {
  e.preventDefault();
  const code = document.getElementById("zone-code").value.trim();
  const terrain = document.getElementById("zone-terrain").value;
  const incidentId = document.getElementById("zone-incident").value;
  const team = document.getElementById("zone-team").value;
  const status = document.getElementById("zone-status").value;
  const notes = document.getElementById("zone-notes").value.trim();

  const newZone = {
    id: `Z-${Date.now()}`,
    code,
    terrain,
    incidentId,
    team,
    status,
    notes: notes || "No specific obstacles."
  };

  appData.zones.push(newZone);
  saveData(appData);
  this.reset();
  renderAll();
  alert(`Zone "${code}" assigned to ${team}!`);
});

// 3. Log Finding Form
document.getElementById("finding-form").addEventListener("submit", function(e) {
  e.preventDefault();
  const incidentId = document.getElementById("finding-incident").value;
  const zone = document.getElementById("finding-zone").value.trim();
  const team = document.getElementById("finding-team").value.trim();
  const type = document.getElementById("finding-type").value;
  const desc = document.getElementById("finding-description").value.trim();

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const newFinding = {
    id: `F-${Date.now()}`,
    incidentId,
    zone,
    team,
    type,
    desc,
    time: timeStr
  };

  appData.findings.push(newFinding);

  // If critical, also mark zone as Clue Found if matching
  const matchingZone = appData.zones.find(z => z.code.toLowerCase().includes(zone.toLowerCase()));
  if (matchingZone && matchingZone.status !== "Cleared") {
    matchingZone.status = "Clue Found";
  }

  saveData(appData);
  this.reset();
  renderAll();
  alert(`Field clue successfully logged by ${team}!`);
});

// 4. Resource Request Form
document.getElementById("resource-form").addEventListener("submit", function(e) {
  e.preventDefault();
  const item = document.getElementById("res-item").value;
  const urgency = document.getElementById("res-urgency").value;
  const zone = document.getElementById("res-zone").value.trim();
  const reason = document.getElementById("res-reason").value.trim();

  const now = new Date();
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const newRequest = {
    id: `RES-${Date.now()}`,
    item,
    urgency,
    zone,
    reason,
    status: "Pending",
    time: timeStr
  };

  appData.resources.push(newRequest);
  saveData(appData);
  this.reset();
  renderAll();
  alert(`Resource request for ${item} dispatched to command logistics!`);
});

// ============================================================================
// 9. INITIAL LOAD
// ============================================================================

window.addEventListener("DOMContentLoaded", () => {
  renderAll();
});

