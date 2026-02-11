const calendar = document.getElementById("calendar");//connect the JavaScript to the HTML elements
const monthYear = document.getElementById("monthYear");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const holidayList = document.getElementById("holidayList");

let currentDate = new Date();

const apiKey = "sAS6F8w7uCETjpqePDmLi9T1sG6jifKq"; 
const country = "IN"; // India

let holidays = {};//Stores the fetched holiday data.

async function fetchHolidays(year) {
    const url = `https://calendarific.com/api/v2/holidays?&api_key=${apiKey}&country=${country}&year=${year}`;
    const res = await fetch(url);
    const responseData = await res.json();

    if (responseData.meta.code !== 200) {
        console.error("Calendarific API error:", responseData.meta.error_detail);
        holidays = {};
        return;
    }

    const data = responseData.response.holidays;
    holidays = {};

    data.forEach(h => {
        const date = h.date.iso; // YYYY-MM-DD
        holidays[date] = h.name;
    });

    console.log("Fetched holidays from Calendarific:", holidays);
}

async function renderCalendar(date) {
    const year = date.getFullYear();
    const month = date.getMonth();

    await fetchHolidays(year);

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = firstDay.getDay();

    monthYear.textContent = date.toLocaleString("default", {
        month: "long",
        year: "numeric",
    });

    calendar.innerHTML = "";
    holidayList.innerHTML = "";

    
    for (let i = 0; i < startDay; i++) {
        const empty = document.createElement("div");
        empty.classList.add("empty");
        calendar.appendChild(empty);
    }

    const monthHolidays = [];

    for (let day = 1; day <= lastDay.getDate(); day++) {
        const cell = document.createElement("div");
        cell.classList.add("day");

        const fullDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        if (holidays[fullDate]) {
            cell.classList.add("holiday");
            cell.title = holidays[fullDate];
            monthHolidays.push({ date: fullDate, name: holidays[fullDate] });
        }

        cell.textContent = day;
        calendar.appendChild(cell);
    }

    if (monthHolidays.length > 0) {
        monthHolidays.forEach(holiday => {
            const listItem = document.createElement("li");
            const formattedDate = new Date(holiday.date).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
            });
            listItem.innerHTML = `<span>${formattedDate}</span> — ${holiday.name}`;
            holidayList.appendChild(listItem);
        });
    } else {
        const noHoliday = document.createElement("li");
        noHoliday.textContent = "No holidays this month 🎈";
        holidayList.appendChild(noHoliday);
    }
}

prevBtn.addEventListener("click", async () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    await renderCalendar(currentDate);
});

nextBtn.addEventListener("click", async () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    await renderCalendar(currentDate);
});

(async function init() {
    await renderCalendar(currentDate);
})();