const API_KEY = "YOUR_CALENDARIFIC_API_KEY";  // ← replace with your API key
const API_BASE = "https://calendarific.com/api/v2/holidays";

window.onload = () => {
  const monthSelect = document.getElementById("month");
  const yearSelect = document.getElementById("year");
  const countrySelect = document.getElementById("country");

  for (let m = 0; m < 12; m++) {
    const opt = document.createElement("option");
    opt.value = m;
    opt.text = new Date(0, m).toLocaleString("default", { month: "long" });
    monthSelect.appendChild(opt);
  }

  const currentYear = new Date().getFullYear();
  for (let y = currentYear - 5; y <= currentYear + 5; y++) {
    const opt = document.createElement("option");
    opt.value = y;
    opt.text = y;
    yearSelect.appendChild(opt);
  }

  monthSelect.value = new Date().getMonth();
  yearSelect.value = currentYear;

  generateCalendar();
};

async function fetchHolidays(year, countryCode) {
  const url = `${API_BASE}?api_key=${API_KEY}&country=${countryCode}&year=${year}`;
  try {
    const resp = await fetch(url);
    const j = await resp.json();
    if (j && j.response && j.response.holidays) {
      return j.response.holidays;  // array of holiday objects
    } else {
      console.error("Invalid API response", j);
      return [];
    }
  } catch (err) {
    console.error("Error fetching holidays:", err);
    return [];
  }
}

async function generateCalendar() {
  const month = parseInt(document.getElementById("month").value);
  const year = parseInt(document.getElementById("year").value);
  const country = document.getElementById("country").value;
  const calendar = document.getElementById("calendar");
  calendar.innerHTML = "";

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  daysOfWeek.forEach(day => {
    const cell = document.createElement("div");
    cell.className = "day";
    cell.style.fontWeight = "bold";
    cell.innerText = day;
    calendar.appendChild(cell);
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Add blank slots for days before start
  for (let i = 0; i < firstDay; i++) {
    calendar.appendChild(document.createElement("div"));
  }

  // Fetch holidays
  const holidays = await fetchHolidays(year, country);
  // Map holiday date string (YYYY-MM-DD) → holiday name
  const holidayMap = {};
  holidays.forEach(h => {
    holidayMap[h.date] = h.name;
  });

  for (let date = 1; date <= daysInMonth; date++) {
    const fullDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
    const cell = document.createElement("div");
    cell.className = "day";
    cell.innerText = date;

    if (holidayMap[fullDate]) {
      cell.classList.add("holiday");
      const span = document.createElement("span");
      span.className = "holiday-name";
      span.innerText = holidayMap[fullDate];
      cell.appendChild(span);
    }

    calendar.appendChild(cell);
  }
}
