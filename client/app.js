const API = "/api/v1";

const state = {
  token: localStorage.getItem("hotel_token"),
  user: null,
  rooms: [],
  reservations: [],
  dashboard: null,
  view: "dashboard"
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function money(value) {
  return new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 }).format(value || 0);
}

function formData(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  data.extras = new FormData(form).getAll("extras");
  return data;
}

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
      ...(options.headers || {})
    }
  });

  if (response.status === 204) return null;
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(body.message || "Error de API");
  }

  return body;
}

function showAuthMessage(message = "") {
  $("#authMessage").textContent = message;
}

function showAppMessage(message = "") {
  $("#appMessage").textContent = message;
}

function setAuthTab(name) {
  $$("[data-auth-tab]").forEach((button) => button.classList.toggle("active", button.dataset.authTab === name));
  $("#loginForm").classList.toggle("hidden", name !== "login");
  $("#registerForm").classList.toggle("hidden", name !== "register");
  $("#resetForm").classList.toggle("hidden", name !== "reset");
  showAuthMessage("");
}

function setView(name) {
  state.view = name;
  const titles = {
    dashboard: "Panel",
    rooms: "Habitaciones",
    reservations: "Reservas",
    availability: "Disponibilidad"
  };

  $$("[data-view]").forEach((button) => button.classList.toggle("active", button.dataset.view === name));
  $$(".view").forEach((view) => view.classList.add("hidden"));
  $(`#${name}View`).classList.remove("hidden");
  $("#viewTitle").textContent = titles[name];
  showAppMessage("");
}

function renderAuth() {
  $("#authView").classList.toggle("hidden", Boolean(state.token));
  $("#appView").classList.toggle("hidden", !state.token);
}

async function boot() {
  renderAuth();
  bindEvents();

  if (state.token) {
    try {
      const { user } = await request("/auth/me");
      state.user = user;
      $("#welcome").textContent = `${user.name} - ${user.role}`;
      await loadAll();
    } catch {
      logout();
    }
  }
}

function bindEvents() {
  $$("[data-auth-tab]").forEach((button) => button.addEventListener("click", () => setAuthTab(button.dataset.authTab)));
  $$("[data-view]").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
  $("#refreshBtn").addEventListener("click", loadAll);
  $("#logoutBtn").addEventListener("click", logout);
  $("#clearRoom").addEventListener("click", () => $("#roomForm").reset());
  $("#clearReservation").addEventListener("click", () => {
    $("#reservationForm").reset();
    $("#reservationForm [name=id]").value = "";
  });

  $("#loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const result = await request("/auth/login", { method: "POST", body: JSON.stringify(formData(event.target)) });
      await completeLogin(result);
    } catch (error) {
      showAuthMessage(error.message);
    }
  });

  $("#registerForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const result = await request("/auth/register", { method: "POST", body: JSON.stringify(formData(event.target)) });
      await completeLogin(result);
    } catch (error) {
      showAuthMessage(error.message);
    }
  });

  $("#requestReset").addEventListener("click", async () => {
    try {
      const email = $("#resetForm [name=email]").value;
      const result = await request("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) });
      $("#resetToken").textContent = result.developmentToken ? `Token desarrollo: ${result.developmentToken}` : "Si existe, se genero token.";
    } catch (error) {
      showAuthMessage(error.message);
    }
  });

  $("#resetForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      await request("/auth/reset-password", { method: "POST", body: JSON.stringify(formData(event.target)) });
      setAuthTab("login");
      showAuthMessage("Password actualizada. Inicia sesion.");
    } catch (error) {
      showAuthMessage(error.message);
    }
  });

  $("#roomForm").addEventListener("submit", saveRoom);
  $("#reservationForm").addEventListener("submit", saveReservation);
  $("#availabilityForm").addEventListener("submit", searchAvailability);
}

async function completeLogin(result) {
  state.token = result.token;
  state.user = result.user;
  localStorage.setItem("hotel_token", result.token);
  $("#welcome").textContent = `${result.user.name} - ${result.user.role}`;
  renderAuth();
  await loadAll();
}

function logout() {
  state.token = null;
  state.user = null;
  localStorage.removeItem("hotel_token");
  renderAuth();
}

async function loadAll() {
  if (!state.token) return;
  try {
    const [dashboard, rooms, reservations] = await Promise.all([
      request("/reports/dashboard"),
      request("/rooms"),
      request("/reservations")
    ]);
    state.dashboard = dashboard;
    state.rooms = rooms;
    state.reservations = reservations;
    renderDashboard();
    renderRoomSelect();
    renderRooms();
    renderReservations();
  } catch (error) {
    showAppMessage(error.message);
  }
}

function renderDashboard() {
  const dashboard = state.dashboard || {};
  $("#metricRooms").textContent = dashboard.totalRooms || 0;
  $("#metricOccupied").textContent = dashboard.occupiedRooms || 0;
  $("#metricAvailable").textContent = dashboard.availableRooms || 0;
  $("#metricRevenue").textContent = money(dashboard.monthlyRevenue || 0);

  $("#occupancyGrid").innerHTML = (dashboard.rooms || [])
    .map((room) => {
      const occupied = room.occupiedToday;
      const operational = room.status === "available" && room.cleaningStatus === "clean";
      const badge = occupied ? "Ocupada" : operational ? "Disponible" : "No operativa";
      const tone = occupied ? "warn" : operational ? "ok" : "bad";
      return `
        <article class="room-card">
          <h3>Habitacion ${room.number}</h3>
          <p>${room.type}</p>
          <span class="badge ${tone}">${badge}</span>
          <span class="badge ${room.cleaningStatus === "clean" ? "ok" : "warn"}">${room.cleaningStatus}</span>
        </article>
      `;
    })
    .join("");
}

function renderRoomSelect() {
  const options = state.rooms
    .map((room) => `<option value="${room.id}">${room.number} - ${room.type} (${money(room.basePrice)})</option>`)
    .join("");
  $("#reservationForm [name=roomId]").innerHTML = `<option value="">Seleccione</option>${options}`;
}

function renderRooms() {
  $("#roomsTable").innerHTML = `
    <table>
      <thead><tr><th>Nro.</th><th>Tipo</th><th>Cap.</th><th>Precio</th><th>Estado</th><th></th></tr></thead>
      <tbody>
        ${state.rooms
          .map(
            (room) => `
              <tr>
                <td>${room.number}</td>
                <td>${room.type}</td>
                <td>${room.capacity}</td>
                <td>${money(room.basePrice)}</td>
                <td>${room.status} / ${room.cleaningStatus}</td>
                <td>
                  <button class="ghost" data-edit-room="${room.id}">Editar</button>
                  <button class="ghost" data-delete-room="${room.id}">Eliminar</button>
                </td>
              </tr>
            `
          )
          .join("")}
      </tbody>
    </table>
  `;

  $$("[data-edit-room]").forEach((button) => button.addEventListener("click", () => editRoom(button.dataset.editRoom)));
  $$("[data-delete-room]").forEach((button) => button.addEventListener("click", () => deleteRoom(button.dataset.deleteRoom)));
}

function renderReservations() {
  $("#reservationsTable").innerHTML = `
    <table>
      <thead><tr><th>Huesped</th><th>Habitacion</th><th>Fechas</th><th>Total</th><th>Estado</th><th></th></tr></thead>
      <tbody>
        ${state.reservations
          .map(
            (reservation) => `
              <tr>
                <td>${reservation.guestName}<br><small>${reservation.guestEmail}</small></td>
                <td>${reservation.room ? reservation.room.number : reservation.roomId}</td>
                <td>${reservation.checkIn} al ${reservation.checkOut}</td>
                <td>${money(reservation.totalPrice)}</td>
                <td>${reservation.status}</td>
                <td>
                  <button class="ghost" data-edit-reservation="${reservation.id}">Editar</button>
                  <button class="ghost" data-delete-reservation="${reservation.id}">Eliminar</button>
                </td>
              </tr>
            `
          )
          .join("")}
      </tbody>
    </table>
  `;

  $$("[data-edit-reservation]").forEach((button) => button.addEventListener("click", () => editReservation(button.dataset.editReservation)));
  $$("[data-delete-reservation]").forEach((button) =>
    button.addEventListener("click", () => deleteReservation(button.dataset.deleteReservation))
  );
}

async function saveRoom(event) {
  event.preventDefault();
  const data = formData(event.target);
  const id = data.id;
  delete data.id;

  try {
    await request(id ? `/rooms/${id}` : "/rooms", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(data)
    });
    event.target.reset();
    await loadAll();
  } catch (error) {
    showAppMessage(error.message);
  }
}

function editRoom(id) {
  const room = state.rooms.find((item) => String(item.id) === String(id));
  if (!room) return;
  const form = $("#roomForm");
  Object.entries(room).forEach(([key, value]) => {
    const input = form.elements[key];
    if (input) input.value = value;
  });
  setView("rooms");
}

async function deleteRoom(id) {
  try {
    await request(`/rooms/${id}`, { method: "DELETE" });
    await loadAll();
  } catch (error) {
    showAppMessage(error.message);
  }
}

async function saveReservation(event) {
  event.preventDefault();
  const data = formData(event.target);
  const id = data.id;
  delete data.id;

  try {
    await request(id ? `/reservations/${id}` : "/reservations", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(data)
    });
    event.target.reset();
    await loadAll();
  } catch (error) {
    showAppMessage(error.message);
  }
}

function editReservation(id) {
  const reservation = state.reservations.find((item) => String(item.id) === String(id));
  if (!reservation) return;
  const form = $("#reservationForm");
  Object.entries(reservation).forEach(([key, value]) => {
    const input = form.elements[key];
    if (input && key !== "extrasJson") input.value = value || "";
  });
  const extras = JSON.parse(reservation.extrasJson || "[]");
  $$("input[name=extras]").forEach((checkbox) => {
    checkbox.checked = extras.includes(checkbox.value);
  });
  setView("reservations");
}

async function deleteReservation(id) {
  try {
    await request(`/reservations/${id}`, { method: "DELETE" });
    await loadAll();
  } catch (error) {
    showAppMessage(error.message);
  }
}

async function searchAvailability(event) {
  event.preventDefault();
  const params = new URLSearchParams(formData(event.target));

  try {
    const rooms = await request(`/availability?${params.toString()}`);
    $("#availabilityResults").innerHTML = rooms
      .map(
        (room) => `
          <article class="room-card">
            <h3>Habitacion ${room.number}</h3>
            <p>${room.type} - capacidad ${room.capacity}</p>
            <strong>${money(room.basePrice)} por noche</strong>
            <span class="badge ok">Disponible</span>
          </article>
        `
      )
      .join("");
  } catch (error) {
    showAppMessage(error.message);
  }
}

boot();
