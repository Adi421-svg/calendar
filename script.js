const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const today = new Date();
let viewDate = new Date(2026, 11, 1);

const sampleEvents = {
  "2026-12-02": [{ title: "Team sync", color: "blue" }],
  "2026-12-04": [{ title: "Dentist", color: "green" }],
  "2026-12-08": [{ title: "Design review", color: "blue" }],
  "2026-12-11": [{ title: "Dinner with Maya", color: "coral" }],
  "2026-12-15": [{ title: "Project deadline", color: "coral" }],
  "2026-12-18": [{ title: "Yoga class", color: "green" }],
  "2026-12-22": [{ title: "Quarterly planning", color: "blue" }],
  "2026-12-24": [{ title: "Holiday lunch", color: "coral" }],
  "2026-12-27": [{ title: "Airport", color: "green" }],
  "2026-12-31": [{ title: "New Year's Eve", color: "coral" }]
};

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function renderCalendar() {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  document.getElementById("monthTitle").textContent = `${monthNames[month]} ${year}`;

  const grid = document.getElementById("calendarGrid");
  grid.innerHTML = "";

  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());

  for (let i = 0; i < 42; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const key = dateKey(date);
    const cell = document.createElement("div");
    cell.className = "day-cell";
    if (date.getMonth() !== month) cell.classList.add("muted");
    if (dateKey(date) === dateKey(today)) cell.classList.add("today");

    const number = document.createElement("span");
    number.className = "day-number";
    number.textContent = date.getDate();
    cell.appendChild(number);

    const events = document.createElement("div");
    events.className = "events";
    (sampleEvents[key] || []).forEach((event) => {
      const pill = document.createElement("div");
      pill.className = `event-pill ${event.color}`;
      pill.textContent = event.title;
      pill.title = event.title;
      events.appendChild(pill);
    });
    cell.appendChild(events);
    grid.appendChild(cell);
  }

  renderMiniCalendar();
}

function renderMiniCalendar() {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  document.getElementById("miniTitle").textContent = `${monthNames[month]} ${year}`;

  const grid = document.getElementById("miniGrid");
  grid.innerHTML = "";
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());

  for (let i = 0; i < 42; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "mini-day";
    button.textContent = date.getDate();
    if (date.getMonth() !== month) button.classList.add("muted");
    if (dateKey(date) === dateKey(today)) button.classList.add("selected");
    button.addEventListener("click", () => {
      if (date.getMonth() !== month) {
        viewDate = new Date(date.getFullYear(), date.getMonth(), 1);
      }
      renderCalendar();
    });
    grid.appendChild(button);
  }
}

document.getElementById("prevMonth").addEventListener("click", () => {
  viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
  renderCalendar();
});

document.getElementById("nextMonth").addEventListener("click", () => {
  viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
  renderCalendar();
});

document.getElementById("miniPrev").addEventListener("click", () => {
  viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
  renderCalendar();
});

document.getElementById("miniNext").addEventListener("click", () => {
  viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
  renderCalendar();
});

document.getElementById("todayButton").addEventListener("click", () => {
  viewDate = new Date(today.getFullYear(), today.getMonth(), 1);
  renderCalendar();
});

const dialog = document.getElementById("eventDialog");
document.getElementById("createEvent").addEventListener("click", () => {
  const dateInput = document.getElementById("eventDate");
  dateInput.value = dateKey(today);
  dialog.showModal();
});

document.getElementById("eventForm").addEventListener("submit", (event) => {
  const submitter = event.submitter;
  if (!submitter || submitter.value === "cancel") return;

  event.preventDefault();
  const name = document.getElementById("eventName").value.trim();
  const date = document.getElementById("eventDate").value;
  const color = document.getElementById("eventCalendar").value;
  if (!name || !date) return;

  if (!sampleEvents[date]) sampleEvents[date] = [];
  sampleEvents[date].push({ title: name, color });
  const [year, month] = date.split("-").map(Number);
  viewDate = new Date(year, month - 1, 1);
  dialog.close();
  event.target.reset();
  renderCalendar();
});

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((nav) => nav.classList.remove("active"));
    item.classList.add("active");
  });
});

renderCalendar();
