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
//function to make habit card for each habit
function createHabitCard(habit) {

    const today = new Date().toLocaleDateString('en-CA');

    const isCompleted = habit.completedDates.includes(today);

    return `
        <div class="habit-card">

            <h3>${habit.emoji} ${habit.name}</h3>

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
function updateSummary() {

    const today = new Date().toLocaleDateString('en-CA');

    const total = habits.length;

    const completed = habits.filter(
        habit => habit.completedDates.includes(today)
    ).length;

    document.getElementById("doneToday").textContent =
        `${completed}/${total}`;

}
//function to display the habit cards
function renderHabits() {

    const container = document.getElementById("habitsContainer");

    if (habits.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                <h3>No habits yet! 🌱</h3>
                <p>Start building better habits today.</p>
            </div>
        `;

    } else {

        container.innerHTML = habits.map(createHabitCard).join("");

    }

    updateSummary();

}
//calling the render function
renderHabits();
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
loadHabits();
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
fetchDailyQuote();

renderHabits();


