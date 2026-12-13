const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const today = new Date();
let viewDate = new Date(2026, 11, 1);
const visitsStorageKey = "calen-web-visits";
let webVisits = JSON.parse(localStorage.getItem(visitsStorageKey) || "[]");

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

function renderWebVisits() {
  const list = document.getElementById("visitsList");
  const empty = document.getElementById("visitsEmpty");
  list.replaceChildren();

  const sortedVisits = [...webVisits].sort((a, b) =>
    `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
  );
  empty.hidden = sortedVisits.length > 0;

  sortedVisits.forEach((visit) => {
    const visitDate = new Date(`${visit.date}T12:00:00`);
    const time = new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit"
    }).format(new Date(`${visit.date}T${visit.time}`));

    const card = document.createElement("article");
    card.className = "visit-card";

    const dateBadge = document.createElement("div");
    dateBadge.className = "visit-date";
    const month = document.createElement("span");
    month.textContent = new Intl.DateTimeFormat(undefined, { month: "short" }).format(visitDate);
    const day = document.createElement("span");
    day.textContent = visitDate.getDate();
    dateBadge.append(month, day);

    const details = document.createElement("div");
    details.className = "visit-details";
    const title = document.createElement("h3");
    title.textContent = visit.title;
    const meta = document.createElement("div");
    meta.className = "visit-meta";
    const dateTime = document.createElement("span");
    dateTime.textContent = `${new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric"
    }).format(visitDate)} · ${time}`;
    const guest = document.createElement("span");
    guest.textContent = `Guest: ${visit.guest}`;
    meta.append(dateTime, guest);
    details.append(title, meta);

    const actions = document.createElement("div");
    actions.className = "visit-actions";
    const join = document.createElement("a");
    join.className = "join-button";
    join.href = visit.link;
    join.target = "_blank";
    join.rel = "noopener noreferrer";
    join.textContent = "Join visit";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "delete-visit";
    remove.setAttribute("aria-label", `Delete ${visit.title}`);
    remove.textContent = "×";
    remove.addEventListener("click", () => {
      webVisits = webVisits.filter((item) => item.id !== visit.id);
      localStorage.setItem(visitsStorageKey, JSON.stringify(webVisits));
      renderWebVisits();
    });
    actions.append(join, remove);

    card.append(dateBadge, details, actions);
    list.appendChild(card);
  });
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

    const isVisitsPage = item.dataset.view === "visits";
    document.getElementById("calendarPage").hidden = isVisitsPage;
    document.getElementById("visitsPage").hidden = !isVisitsPage;
    document.getElementById("todayButton").hidden = isVisitsPage;
    document.getElementById("monthNavigation").hidden = isVisitsPage;

    if (isVisitsPage) {
      document.getElementById("monthTitle").textContent = "Web visits";
      renderWebVisits();
    } else {
      renderCalendar();
    }
  });
});

const visitDialog = document.getElementById("visitDialog");
const visitForm = document.getElementById("visitForm");
const visitDateInput = document.getElementById("visitDate");
const visitLinkInput = document.getElementById("visitLink");

function openVisitDialog() {
  const nextDay = new Date(today);
  nextDay.setDate(today.getDate() + 1);
  visitDateInput.min = dateKey(today);
  visitDateInput.value = dateKey(nextDay);
  document.getElementById("visitTime").value = "10:00";
  visitDialog.showModal();
}

document.getElementById("scheduleVisit").addEventListener("click", openVisitDialog);
document.getElementById("scheduleFirstVisit").addEventListener("click", openVisitDialog);

visitForm.addEventListener("submit", (event) => {
  const submitter = event.submitter;
  if (!submitter || submitter.value === "cancel") return;

  event.preventDefault();
  if (!visitLinkInput.value.startsWith("https://")) {
    visitLinkInput.setCustomValidity("Enter a secure meeting link beginning with https://.");
    visitLinkInput.reportValidity();
    return;
  }
  visitLinkInput.setCustomValidity("");

  webVisits.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    title: document.getElementById("visitName").value.trim(),
    date: visitDateInput.value,
    time: document.getElementById("visitTime").value,
    guest: document.getElementById("visitGuest").value.trim(),
    link: visitLinkInput.value.trim()
  });
  localStorage.setItem(visitsStorageKey, JSON.stringify(webVisits));
  visitDialog.close();
  visitForm.reset();
  renderWebVisits();
});

renderCalendar();
