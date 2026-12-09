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

    return `
        <div class="habit-card">

            <h3>${habit.emoji} ${habit.name}</h3>

            <button>Complete</button>

            <button>Delete</button>

        </div>
    `;
}
//function to display the habit cards
function renderHabits() {

    const container = document.getElementById("habitsContainer");

    container.innerHTML = habits.map(createHabitCard).join("");

}
//calling the render function
renderHabits();
