const API_BASE = '/api';

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  let data;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }

  if (!res.ok) {
    const msg = data && (data.error || JSON.stringify(data));
    throw new Error(msg || `Error HTTP ${res.status}`);
  }

  return data;
}

// --- Auth y control de panel ---

const loginCard = document.getElementById('login-card');
const panelCard = document.getElementById('panel-card');
const currentUserSpan = document.getElementById('current-user');

async function showPanel(username) {
  loginCard.style.display = 'none';
  panelCard.style.display = 'block';
  currentUserSpan.textContent = `Usuario: ${username}`;
  // Auto-load vehicles and maintenances when panel is shown
  try {
    await loadVehicles();
  } catch (e) {
    console.warn('Auto-load vehicles failed:', e.message);
  }
  try {
    await loadMaintenances();
  } catch (e) {
    console.warn('Auto-load maintenances failed:', e.message);
  }
}

function showLogin() {
  loginCard.style.display = 'block';
  panelCard.style.display = 'none';
  currentUserSpan.textContent = '';
}

// Registro desde pantalla de login
document.getElementById('btn-login-register').addEventListener('click', async () => {
  const username = document.getElementById('login-reg-username').value;
  const password = document.getElementById('login-reg-password').value;
  const role = document.getElementById('login-reg-role').value;
  const msg = document.getElementById('auth-message');
  msg.textContent = '';

  try {
    const res = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, role }),
    });
    msg.textContent = `Usuario creado con ID ${res.id}. Ahora puedes iniciar sesión.`;
  } catch (err) {
    msg.textContent = `Error registro: ${err.message}`;
  }
});

document.getElementById('btn-login').addEventListener('click', async () => {
  const username = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;
  const msg = document.getElementById('auth-message');
  msg.textContent = '';

  try {
    await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    msg.textContent = 'Login OK';
    showPanel(username);
  } catch (err) {
    msg.textContent = `Error login: ${err.message}`;
  }
});

document.getElementById('btn-logout').addEventListener('click', async () => {
  const msg = document.getElementById('auth-message');
  msg.textContent = '';

  try {
    await apiFetch('/auth/logout', { method: 'POST' });
    msg.textContent = 'Logout OK';
    showLogin();
  } catch (err) {
    msg.textContent = `Error logout: ${err.message}`;
  }
});

// --- Vehículos ---

async function loadVehicles() {
  const tbody = document.getElementById('vehicles-table');
  const msg = document.getElementById('vehicles-message');
  tbody.innerHTML = '';
  msg.textContent = '';

  try {
    // Try authenticated endpoint first
    let vehicles;
    try {
      vehicles = await apiFetch('/vehicles');
    } catch (e) {
      // if auth failed or network error, fallback to public listing
      console.warn('Authenticated /vehicles failed, falling back to /vehicles/public', e.message);
      const res = await fetch(`${API_BASE}/vehicles/public`);
      if (!res.ok) throw new Error('Fallback list failed');
      vehicles = await res.json();
    }
    vehicles.forEach((v) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${v.id}</td><td>${v.plate}</td><td>${v.type}</td><td>${v.status}</td>`;
      tbody.appendChild(tr);
    });
  } catch (err) {
    msg.textContent = `Error cargando vehículos: ${err.message}`;
  }
}

document.getElementById('btn-load-vehicles').addEventListener('click', loadVehicles);

document.getElementById('btn-add-vehicle').addEventListener('click', async () => {
  const plate = document.getElementById('veh-plate').value;
  const type = document.getElementById('veh-type').value;
  const brand = document.getElementById('veh-brand').value;
  const model = document.getElementById('veh-model').value;
  const year = document.getElementById('veh-year').value;
  const status = document.getElementById('veh-status').value;
  const msg = document.getElementById('vehicles-message');
  msg.textContent = '';

  try {
    await apiFetch('/vehicles', {
      method: 'POST',
      body: JSON.stringify({ plate, type, brand, model, year: year ? Number(year) : undefined, status }),
    });
    msg.textContent = 'Vehículo agregado';
    await loadVehicles();
  } catch (err) {
    msg.textContent = `Error creando vehículo: ${err.message}`;
  }
});

// --- Mantenciones ---

async function loadMaintenances() {
  const tbody = document.getElementById('mnt-table');
  const msg = document.getElementById('mnt-message');
  tbody.innerHTML = '';
  msg.textContent = '';

  try {
    const records = await apiFetch('/maintenance');
    records.forEach((r) => {
      const tr = document.createElement('tr');
      const plate = r.vehicle_plate || `#${r.vehicle_id} (no encontrado)`;
      const status = r.vehicle_status || 'unknown';
      tr.innerHTML = `<td>${r.id}</td><td>${plate}</td><td>${r.maintenance_date}</td><td>${r.cost}</td><td>${r.description || ''}</td>`;
      if (status === 'maintenance') tr.style.background = 'linear-gradient(90deg, rgba(14,165,164,0.04), transparent)';
      tbody.appendChild(tr);
    });
  } catch (err) {
    msg.textContent = `Error cargando mantenciones: ${err.message}`;
  }
}

document.getElementById('btn-load-mnt').addEventListener('click', loadMaintenances);

document.getElementById('btn-add-mnt').addEventListener('click', async () => {
  const vehicle_id = Number(document.getElementById('mnt-vehicle-id').value);
  const maintenance_date = document.getElementById('mnt-date').value;
  const costVal = document.getElementById('mnt-cost').value;
  const cost = costVal ? Number(costVal) : undefined;
  const performed_by = document.getElementById('mnt-by').value;
  const description = document.getElementById('mnt-desc').value;
  const msg = document.getElementById('mnt-message');
  msg.textContent = '';

  try {
    await apiFetch('/maintenance', {
      method: 'POST',
      body: JSON.stringify({ vehicle_id, maintenance_date, cost, performed_by, description }),
    });
    msg.textContent = 'Mantención agregada';
    await loadMaintenances();
  } catch (err) {
    msg.textContent = `Error creando mantención: ${err.message}`;
  }
});
