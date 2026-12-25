
// ==========================================
// HABITLY - WEEK 4 FINAL SCRIPT
// ==========================================


// ==========================================
// 1. INITIAL HABITS
// ==========================================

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

let currentFilter = "all";
let selectedEmoji = "📚";

let recentlyCompletedHabitId = null;


// ==========================================
// 2. DATE FUNCTIONS
// ==========================================

// Returns today's date or a previous date
// in YYYY-MM-DD format.

function getDateString(daysAgo = 0) {

    const date = new Date();

    date.setDate(date.getDate() - daysAgo);

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// ==========================================
// 3. STREAK CALCULATION
// ==========================================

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


// ==========================================
// 4. THEME SWITCHING
// ==========================================

const THEME_KEY = "habitlyTheme";

const themeToggle = document.getElementById("themeToggle");

const themeIcon = document.getElementById("themeIcon");

const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");


// Apply the selected theme.

function applyTheme(theme, savePreference = true) {

    document.documentElement.setAttribute("data-theme", theme);

    // Update theme button icon and accessibility labels.

    if (themeIcon) {
        themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
    }

    if (themeToggle) {

        const isDark = theme === "dark";

        themeToggle.setAttribute("aria-label",
            isDark ? "Switch to light mode" : "Switch to dark mode"
        );

        themeToggle.setAttribute("aria-pressed", String(isDark));

        themeToggle.title = isDark
            ? "Switch to light mode"
            : "Switch to dark mode";
    }

    // Update browser theme color if the meta tag exists.

    const themeColor = document.querySelector('meta[name="theme-color"]');

    if (themeColor) {
        themeColor.setAttribute(
            "content",
            theme === "dark" ? "#121827" : "#f4f7fb"
        );
    }

    // Save the user's preference.

    if (savePreference) {

        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch (error) {
            console.error("Unable to save theme preference:", error);
        }
    }
}


// Load saved theme or use the system preference.

function initializeTheme() {

    let savedTheme = null;

    try {
        savedTheme = localStorage.getItem(THEME_KEY);
    } catch (error) {
        console.error("Unable to read saved theme:", error);
    }

    if (savedTheme === "light" || savedTheme === "dark") {

        applyTheme(savedTheme, false);

    } else {

        const preferredTheme = systemTheme.matches ? "dark" : "light";

        applyTheme(preferredTheme, false);
    }
}


// Theme toggle button event.

if (themeToggle) {

    themeToggle.addEventListener("click", function () {

        const currentTheme =
            document.documentElement.getAttribute("data-theme");

        const newTheme = currentTheme === "dark" ? "light" : "dark";

        applyTheme(newTheme);
    });
}


// Detect system theme changes.
// Only follow them when the user has not saved a preference.

if (systemTheme.addEventListener) {

    systemTheme.addEventListener("change", function (event) {

        let savedTheme = null;

        try {
            savedTheme = localStorage.getItem(THEME_KEY);
        } catch (error) {
            console.error("Unable to read theme preference:", error);
        }

        if (!savedTheme) {

            applyTheme(event.matches ? "dark" : "light", false);
        }
    });
}


// ==========================================
// 5. ACCESSIBLE ANIMATIONS
// ==========================================

// Respect the user's reduced-motion preference.

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);


// Animate an element using the Web Animations API.

function animateElement(element, keyframes, options) {

    if (!element || reducedMotion.matches) {
        return;
    }

    if (typeof element.animate === "function") {

        element.animate(keyframes, options);
    }
}


// ==========================================
// 6. FILTER HABITS
// ==========================================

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


// Update active filter and accessibility state.

function updateFilterButtons() {

    document.querySelectorAll(".filter-btn").forEach(button => {

        const isActive = button.dataset.filter === currentFilter;

        button.classList.toggle("active", isActive);

        button.setAttribute("aria-pressed", String(isActive));
    });
}


// Filter button events.

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", function () {

        currentFilter = this.dataset.filter;

        updateFilterButtons();

        renderHabits();
    });
});


// ==========================================
// 7. SAFE HTML TEXT
// ==========================================

// Prevent habit names from being interpreted as HTML.

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


// ==========================================
// 8. CREATE HABIT CARDS
// ==========================================

function createHabitCard(habit) {

    const today = getDateString(0);

    const isCompleted = habit.completedDates.includes(today);

    const streak = calculateStreak(habit.completedDates);

    const safeName = escapeHTML(habit.name);

    const safeEmoji = escapeHTML(habit.emoji);

    const streakAnimation =
        recentlyCompletedHabitId !== null &&
        String(recentlyCompletedHabitId) === String(habit.id)
            ? "streak-bump"
            : "";

    return `

        <div class="habit-card">

            <h3>${safeEmoji} ${safeName}</h3>

            <p class="habit-streak ${streakAnimation}">
                🔥 ${streak} Day Streak
            </p>

            <button
                type="button"
                data-action="toggle"
                data-id="${escapeHTML(habit.id)}"
                class="complete-btn ${isCompleted ? "completed" : ""}"
                aria-label="${isCompleted ? "Mark" : "Complete"} ${safeName}"
                aria-pressed="${isCompleted}"
            >
                ${isCompleted ? "Completed ✓" : "Complete"}
            </button>

            <button
                type="button"
                data-action="delete"
                data-id="${escapeHTML(habit.id)}"
                class="delete-btn"
                aria-label="Delete ${safeName}"
            >
                Delete
            </button>

        </div>

    `;
}


// ==========================================
// 9. RENDER HABITS
// ==========================================

function renderHabits() {

    const container = document.getElementById("habitsContainer");

    if (!container) return;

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

        container.innerHTML = filteredHabits
            .map(createHabitCard)
            .join("");

    }

    // Update statistics and chart.

    updateInsights();

    // Reset the recently completed habit marker.

    recentlyCompletedHabitId = null;
}


// ==========================================
// 10. EMOJI SELECTION
// ==========================================

document.querySelectorAll(".emoji-option").forEach(button => {

    button.addEventListener("click", function () {

        selectedEmoji = this.dataset.emoji;

        document.querySelectorAll(".emoji-option").forEach(btn => {

            btn.classList.remove("selected");

            btn.setAttribute("aria-pressed", "false");
        });

        this.classList.add("selected");

        this.setAttribute("aria-pressed", "true");
    });
});


// ==========================================
// 11. WEEKLY PROGRESS CHART
// ==========================================

function renderWeeklyChart() {

    const chart = document.getElementById("weeklyChart");

    if (!chart) return;

    chart.innerHTML = "";

    if (habits.length === 0) {

        chart.innerHTML = "<p>No habit data available yet.</p>";

        return;
    }

    // Display the last seven days.

    for (let i = 6; i >= 0; i--) {

        const date = getDateString(i);

        // Count completed habits for this date.

        const completedCount = habits.filter(habit =>
            habit.completedDates.includes(date)
        ).length;

        // Calculate completion percentage.

        const percentage = Math.round(
            (completedCount / habits.length) * 100
        );

        // Get day name.

        const dayName = new Date(date + "T12:00:00")
            .toLocaleDateString("en-US", {
                weekday: "short"
            });

        const isToday = i === 0;

        // Create chart bars.

        chart.innerHTML += `

            <div class="chart-day ${isToday ? "today" : ""}">

                <span class="chart-percentage">
                    ${percentage}%
                </span>

                <div class="chart-bar-container">

                    <div
                        class="chart-bar"
                        style="height: 0%;"
                        data-height="${percentage}"
                        role="img"
                        aria-label="${dayName}: ${percentage}% completion"
                    >
                    </div>

                </div>

                <span>${dayName}</span>

            </div>

        `;
    }

    // Animate chart bars after they are rendered.

    requestAnimationFrame(() => {

        chart.querySelectorAll(".chart-bar").forEach(bar => {

            const targetHeight = bar.dataset.height;

            bar.style.height = `${targetHeight}%`;
        });

    });
}


// ==========================================
// 12. UPDATE SUMMARY STATISTICS
// ==========================================

function updateInsights() {

    const today = getDateString(0);

    // DONE TODAY

    const doneToday = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;

    const doneTodayElement = document.getElementById("doneToday");

    if (doneTodayElement) {

        doneTodayElement.textContent =
            `${doneToday}/${habits.length}`;
    }


    // BEST STREAK

    let bestStreak = 0;

    habits.forEach(habit => {

        const streak = calculateStreak(habit.completedDates);

        if (streak > bestStreak) {

            bestStreak = streak;
        }
    });

    const bestStreakElement = document.getElementById("bestStreak");

    if (bestStreakElement) {

        bestStreakElement.textContent =
            `${bestStreak} Days`;
    }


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

    const thisWeekElement = document.getElementById("thisWeek");

    if (thisWeekElement) {

        thisWeekElement.textContent =
            `${weeklyPercentage}%`;
    }


    // UPDATE WEEKLY CHART

    renderWeeklyChart();
}


// ==========================================
// 13. ADD NEW HABIT
// ==========================================

const habitForm = document.getElementById("habitForm");

const habitInput = document.getElementById("habitInput");

const formMessage = document.getElementById("formMessage");


if (habitForm && habitInput) {

    habitForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const name = habitInput.value.trim();

        // Validate empty input.

        if (name === "") {

            if (formMessage) {
                formMessage.textContent = "Please enter a habit name.";
            }

            habitInput.focus();

            return;
        }

        // Validate maximum length.

        if (name.length > 50) {

            if (formMessage) {
                formMessage.textContent =
                    "Habit name cannot exceed 50 characters.";
            }

            return;
        }

        // Prevent duplicate habits.

        const duplicate = habits.some(habit =>
            habit.name.toLowerCase() === name.toLowerCase()
        );

        if (duplicate) {

            if (formMessage) {
                formMessage.textContent =
                    "This habit already exists!";
            }

            habitInput.focus();

            return;
        }

        // Create new habit.

        const newHabit = {

            id: Date.now(),

            name: name,

            emoji: selectedEmoji,

            completedDates: []
        };

        habits.push(newHabit);

        saveHabits();

        // Show all habits after adding a new one.

        currentFilter = "all";

        updateFilterButtons();

        renderHabits();

        // Clear form.

        habitInput.value = "";

        if (formMessage) {
            formMessage.textContent = "Habit added successfully!";
        }

        habitInput.focus();

    });
}


// ==========================================
// 14. DELETE AND COMPLETE HABITS
// ==========================================

const habitsContainer = document.getElementById("habitsContainer");


if (habitsContainer) {

    habitsContainer.addEventListener("click", function (event) {

        const button = event.target.closest("button");

        if (!button) return;

        const id = button.dataset.id;

        const action = button.dataset.action;

        const habit = habits.find(
            habit => String(habit.id) === String(id)
        );

        if (!habit) return;


        // DELETE HABIT

        if (action === "delete") {

            const confirmDelete = confirm(
                "Are you sure you want to delete this habit?"
            );

            if (confirmDelete) {

                habits = habits.filter(
                    habit => String(habit.id) !== String(id)
                );

                saveHabits();

                renderHabits();
            }
        }


        // COMPLETE OR UNCOMPLETE HABIT

        if (action === "toggle") {

            const today = getDateString(0);

            const isCompleted =
                habit.completedDates.includes(today);

            if (isCompleted) {

                // Remove today's completion.

                habit.completedDates = habit.completedDates.filter(
                    date => date !== today
                );

            } else {

                // Add today's completion.

                habit.completedDates.push(today);

                // Remember which habit was completed
                // so its streak can be animated.

                recentlyCompletedHabitId = habit.id;
            }

            saveHabits();

            renderHabits();

            // Animate the completion button and streak.

            if (!isCompleted) {

                const card = Array.from(
                    habitsContainer.querySelectorAll(".habit-card")
                ).find(card => {

                    const completeButton =
                        card.querySelector('[data-action="toggle"]');

                    return completeButton &&
                        String(completeButton.dataset.id) === String(id);
                });

                if (card) {

                    const completeButton =
                        card.querySelector(".complete-btn");

                    const streakElement =
                        card.querySelector(".habit-streak");

                    animateElement(
                        completeButton,
                        [
                            { transform: "scale(1)" },
                            { transform: "scale(1.12)" },
                            { transform: "scale(1)" }
                        ],
                        {
                            duration: 350,
                            easing: "ease-out"
                        }
                    );

                    animateElement(
                        streakElement,
                        [
                            { transform: "scale(1)" },
                            { transform: "scale(1.2)" },
                            { transform: "scale(1)" }
                        ],
                        {
                            duration: 450,
                            easing: "ease-out"
                        }
                    );
                }
            }
        }

    });
}


// ==========================================
// 15. SAVE HABITS TO LOCAL STORAGE
// ==========================================

function saveHabits() {

    try {

        localStorage.setItem(
            "habitlyHabits",
            JSON.stringify(habits)
        );

    } catch (error) {

        console.error("Unable to save habits:", error);

    }
}


// ==========================================
// 16. LOAD HABITS FROM LOCAL STORAGE
// ==========================================

function loadHabits() {

    try {

        const savedHabits = localStorage.getItem("habitlyHabits");

        if (savedHabits !== null) {

            const parsedHabits = JSON.parse(savedHabits);

            if (Array.isArray(parsedHabits)) {

                // Validate saved data before using it.

                habits = parsedHabits
                    .filter(habit =>
                        habit &&
                        typeof habit.name === "string" &&
                        Array.isArray(habit.completedDates)
                    )
                    .map(habit => ({

                        id: habit.id ?? Date.now() + Math.random(),

                        name: habit.name.trim(),

                        emoji: typeof habit.emoji === "string"
                            ? habit.emoji
                            : "🌱",

                        // Remove invalid and duplicate dates.

                        completedDates: [
                            ...new Set(
                                habit.completedDates.filter(date =>
                                    typeof date === "string" &&
                                    /^\d{4}-\d{2}-\d{2}$/.test(date)
                                )
                            )
                        ]

                    }))
                    .filter(habit => habit.name.length > 0);

            }
        }

    } catch (error) {

        console.error("Unable to load habits:", error);

    }
}


// ==========================================
// 17. DAILY MOTIVATIONAL QUOTE
// ==========================================

async function fetchDailyQuote() {

    const quoteText = document.getElementById("quoteText");

    const quoteAuthor = document.getElementById("quoteAuthor");

    if (!quoteText || !quoteAuthor) return;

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

        if (!data.quote || !data.author) {

            throw new Error("Invalid quote response");
        }

        quoteText.textContent = `"${data.quote}"`;

        quoteAuthor.textContent = `— ${data.author}`;

    } catch (error) {

        console.error("Quote API error:", error);

        // Use a fallback quote if the API is unavailable.

        const randomQuote = fallbackQuotes[
            Math.floor(Math.random() * fallbackQuotes.length)
        ];

        quoteText.textContent = `"${randomQuote.quote}"`;

        quoteAuthor.textContent = `— ${randomQuote.author}`;

    }
}


// ==========================================
// DISPLAY CURRENT DATE
// ==========================================

function updateCurrentDate() {

    const dateElement = document.getElementById("currentDate");

    if (!dateElement) return;

    const today = new Date();

    dateElement.textContent = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// ==========================================
// 18. INITIALIZE APPLICATION
// ==========================================

function initializeApp() {
 updateCurrentDate();

    initializeTheme();

    loadHabits();

    updateFilterButtons();
    // Set the saved or system theme first.

    initializeTheme();

    // Load saved habits.

    loadHabits();

    // Set the initial filter state.

    updateFilterButtons();

    // Set initial emoji accessibility state.

    document.querySelectorAll(".emoji-option").forEach(button => {

        const isSelected = button.dataset.emoji === selectedEmoji;

        button.classList.toggle("selected", isSelected);

        button.setAttribute("aria-pressed", String(isSelected));
    });

    // Display habits and statistics.

    renderHabits();

    // Fetch daily motivational quote.

    fetchDailyQuote();

}


// Start the application after the HTML is ready.

if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", initializeApp);

} else {

    initializeApp();

}


// ==========================================
// END OF HABITLY WEEK 4 SCRIPT
// ==========================================
