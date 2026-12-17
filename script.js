let habits = [
    {
        id: 1,
        name: "Reading",
        emoji: "📚",
        completedDates: []
    },
    {
        id: 2,
        name: "Exercise",
        emoji: "🏃",
        completedDates: []
    },
    {
        id: 3,
        name: "Drink Water",
        emoji: "💧",
        completedDates: []
    }
];

// GET DATE STRING
function getDateString(daysAgo = 0) {

    const d = new Date();

    d.setDate(d.getDate() - daysAgo);

    return d.toLocaleDateString('en-CA');

}

// CALCULATE CURRENT STREAK
function calculateStreak(completedDates) {

    if (!completedDates || completedDates.length === 0) {
        return 0;
    }

    let streak = 0;

    const today = getDateString(0);

    // If today is not completed,
    // start checking from yesterday.

    let daysAgo = completedDates.includes(today) ? 0 : 1;

    while (completedDates.includes(getDateString(daysAgo))) {

        streak++;

        daysAgo++;

    }

    return streak;

}

// CURRENT SELECTED FILTER
let currentFilter = "all";

// FILTER HABITS
function getFilteredHabits() {

    const today = getDateString(0);

    if (currentFilter === "done") {

        return habits.filter(habit =>
            habit.completedDates.includes(today)
        );

    }

    if (currentFilter === "pending") {

        return habits.filter(habit =>
            !habit.completedDates.includes(today)
        );

    }

    return habits;

}
// FILTER BUTTON EVENTS

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", function() {

        currentFilter = this.dataset.filter;

        // Remove active class from all buttons

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        // Activate selected button

        this.classList.add("active");

        renderHabits();

    });

});

//function to make habit card for each habit
function createHabitCard(habit) {
const today = getDateString(0);
    
    const isCompleted = habit.completedDates.includes(today);

    return `
        <div class="habit-card">

            <h3>${habit.emoji} ${habit.name}</h3>
             <p class="habit-streak">
            🔥 ${calculateStreak(habit.completedDates)} Day Streak
        </p>

            <button
                data-action="toggle"
                data-id="${habit.id}"
                class="${isCompleted ? 'completed' : ''}"
            >
                ${isCompleted ? 'Completed ✓' : 'Complete'}
            </button>

            <button data-action="delete" data-id="${habit.id}">
                Delete
            </button>

        </div>
    `;
}


//function to display the habit cards
// RENDER HABITS
function renderHabits() {

    const container = document.getElementById("habitsContainer");

    // Get habits according to the selected filter
    const filteredHabits = getFilteredHabits();

    if (filteredHabits.length === 0) {

        if (habits.length === 0) {

            container.innerHTML = `
                <div class="empty-state">
                    <h3>No habits yet! 🌱</h3>
                    <p>Start building better habits today.</p>
                </div>
            `;

        } else {

            container.innerHTML = `
                <div class="empty-state">
                    <h3>No matching habits! 🌱</h3>
                    <p>Try selecting another filter.</p>
                </div>
            `;

        }

    } else {

        container.innerHTML = filteredHabits.map(createHabitCard).join("");

    }

   

    updateInsights();

}
let selectedEmoji = "📚";

const habitForm = document.getElementById("habitForm");

const habitInput = document.getElementById("habitInput");

const formMessage = document.getElementById("formMessage");


// Emoji selection

document.querySelectorAll(".emoji-option").forEach(button => {

    button.addEventListener("click", function() {

        selectedEmoji = this.dataset.emoji;

        document.querySelectorAll(".emoji-option").forEach(btn => {
            btn.classList.remove("selected");
        });

        this.classList.add("selected");

    });

});

// GENERATE WEEKLY CHART
function renderWeeklyChart() {

    const chart = document.getElementById("weeklyChart");

    chart.innerHTML = "";

    if (habits.length === 0) {

        chart.innerHTML = "<p>No habit data available yet.</p>";

        return;

    }

    // Get the last 7 days

    for (let i = 6; i >= 0; i--) {

        const date = getDateString(i);

        // Count completed habits on this date

        const completedCount = habits.filter(habit =>
            habit.completedDates.includes(date)
        ).length;

        // Calculate percentage

        const percentage = Math.round(
            (completedCount / habits.length) * 100
        );

        // Get day name

        const dayName = new Date(date + "T12:00:00")
            .toLocaleDateString("en-US", {
                weekday: "short"
            });

        // Check if this is today

        const isToday = i === 0;

        // Create chart bar

        chart.innerHTML += `

            <div class="chart-day ${isToday ? "today" : ""}">

                <span class="chart-percentage">
                    ${percentage}%
                </span>

                <div class="chart-bar-container">

                    <div class="chart-bar"
                         style="height: ${percentage}%;">
                    </div>

                </div>

                <span>${dayName}</span>

            </div>

        `;

    }

}

// UPDATE SUMMARY STATISTICS
function updateInsights() {

    const today = getDateString(0);

    // DONE TODAY

    const doneToday = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;

    document.getElementById("doneToday").textContent =
        `${doneToday}/${habits.length}`;


    // BEST STREAK

    let bestStreak = 0;

    habits.forEach(habit => {

        const streak = calculateStreak(habit.completedDates);

        if (streak > bestStreak) {

            bestStreak = streak;

        }

    });

    document.getElementById("bestStreak").textContent =
        `${bestStreak} Days`;


    // THIS WEEK

    let totalCompletions = 0;

    for (let i = 0; i < 7; i++) {

        const date = getDateString(i);

        habits.forEach(habit => {

            if (habit.completedDates.includes(date)) {

                totalCompletions++;

            }

        });

    }

    let weeklyPercentage = 0;

    if (habits.length > 0) {

        weeklyPercentage = Math.round(
            (totalCompletions / (habits.length * 7)) * 100
        );

    }

    document.getElementById("thisWeek").textContent =
        `${weeklyPercentage}%`;


    // UPDATE WEEKLY CHART

    renderWeeklyChart();

}

// Add habit

habitForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = habitInput.value.trim();

    if (name === "") {

        formMessage.textContent = "Please enter a habit name.";

        return;

    }

    const duplicate = habits.some(
        habit => habit.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {

        formMessage.textContent = "This habit already exists!";

        return;

    }

    const newHabit = {

        id: Date.now(),

        name: name,

        emoji: selectedEmoji,

        completedDates: []

    };

   habits.push(newHabit);

saveHabits();

renderHabits();
    habitInput.value = "";

    formMessage.textContent = "";

});
document.getElementById("habitsContainer").addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);


    // DELETE HABIT

    if (button.dataset.action === "delete") {

        const confirmDelete = confirm("Are you sure you want to delete this habit?");

        if (confirmDelete) {

          habits = habits.filter(habit => habit.id !== id);

saveHabits();

renderHabits();
        }

    }


    // COMPLETE HABIT

    if (button.dataset.action === "toggle") {

        const today = new Date().toLocaleDateString('en-CA');

        const habit = habits.find(habit => habit.id === id);

        if (habit.completedDates.includes(today)) {

            habit.completedDates = habit.completedDates.filter(
                date => date !== today
            );

        } else {

            habit.completedDates.push(today);

        }
        saveHabits();

        renderHabits();

    }

});
// Function to save habits in Local Storage

function saveHabits() {

    try {

        localStorage.setItem("habitlyHabits", JSON.stringify(habits));

    } catch (error) {

        console.error("Unable to save habits:", error);

    }

}
// Function to load habits from Local Storage

function loadHabits() {

    try {

        const savedHabits = localStorage.getItem("habitlyHabits");

        if (savedHabits !== null) {

            const parsedHabits = JSON.parse(savedHabits);

            if (Array.isArray(parsedHabits)) {

                habits = parsedHabits;

            }

        }

    } catch (error) {

        console.error("Unable to load habits:", error);

    }

}

async function fetchDailyQuote() {

    const quoteText = document.getElementById("quoteText");

    const quoteAuthor = document.getElementById("quoteAuthor");

    quoteText.textContent = "Loading...";

    const fallbackQuotes = [

        {
            quote: "Small steps every day lead to big results.",
            author: "Unknown"
        },

        {
            quote: "Success is the sum of small efforts repeated daily.",
            author: "Robert Collier"
        },

        {
            quote: "Great things are done by a series of small things brought together.",
            author: "Vincent van Gogh"
        }

    ];

    try {

        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch quote");
        }

        const data = await response.json();

        quoteText.textContent = `"${data.quote}"`;

        quoteAuthor.textContent = `— ${data.author}`;

    } catch (error) {

        console.error("Quote API error:", error);

        const randomQuote = fallbackQuotes[
            Math.floor(Math.random() * fallbackQuotes.length)
        ];

        quoteText.textContent = `"${randomQuote.quote}"`;

        quoteAuthor.textContent = `— ${randomQuote.author}`;

    }

}
// INITIALIZE APPLICATION

loadHabits();

fetchDailyQuote();

renderHabits();

