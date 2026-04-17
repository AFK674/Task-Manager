let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let filter = "all";

// 🤖 AI PRIORITY
function getAIPriority(text, category) {
  text = text.toLowerCase();

  if (text.includes("exam") || category === "study") return "high";
  if (text.includes("project") || category === "work") return "medium";
  return "low";
}

// ⚠️ CHECK CONFLICT
function hasConflict(date, start, end) {
  if (!date || !start || !end) return false;

  return tasks.some(t => 
    t.date === date &&
    t.start && t.end &&
    (start < t.end && end > t.start)
  );
}

// ✅ ADD THIS NEW FUNCTION HERE
function suggestNewTime(date, currentIndex, suggestedSlots) {
  let usedSlots = tasks
    .filter((t, i) => i !== currentIndex && t.date === date && t.start && t.end)
    .map(t => ({ start: t.start, end: t.end }));

  let hour = 8;

  while (hour < 22) {
    let start = hour.toString().padStart(2, "0") + ":00";
    let end = (hour + 1).toString().padStart(2, "0") + ":00";

    let clashWithTasks = usedSlots.some(t => start < t.end && end > t.start);
    let clashWithSuggestions = suggestedSlots.some(t => start < t.end && end > t.start);

    if (!clashWithTasks && !clashWithSuggestions) {
      suggestedSlots.push({ start, end }); // ✅ NOW STORES GLOBALLY
      return `${start} - ${end}`;
    }

    hour++;
  }

  return "No free slots available";
}

// ADD TASK
function addTask() {
  let textInput = document.getElementById("taskInput");
  let dateInput = document.getElementById("dateInput");
  let startInput = document.getElementById("startTime");
  let endInput = document.getElementById("endTime");
  let categoryInput = document.getElementById("categoryInput");

  let text = textInput.value;
  let date = dateInput.value;
  let start = startInput.value;
  let end = endInput.value;
  let category = categoryInput.value;

  if (!text.trim()) return;

  let priority = getAIPriority(text, category);
  let conflict = false;
if (date && start && end) {
  conflict = hasConflict(date, start, end);
}

  tasks.push({
    text, date, start, end, category,
    priority,
    conflict,
    done: false
  });

  // CLEAR INPUTS
  textInput.value = "";
  dateInput.value = "";
  startInput.value = "";
  endInput.value = "";

  save();
}

// FILTER
function setFilter(f) {
  filter = f;
  render();
}

// CLEAR DONE
function clearDone() {
  tasks = tasks.filter(t => !t.done);
  save();
}

// DELETE
function deleteTask(i) {
  tasks.splice(i, 1);
  save();
}

// TOGGLE DONE
function toggleDone(i) {
  tasks[i].done = !tasks[i].done;
  save();
}

// RENDER
function render() {
  let list = document.getElementById("taskList");
  list.innerHTML = "";

  let suggestedSlots = [];

  let highCount = tasks.filter(t => t.priority === "high").length;

  if (highCount > 3) {
    alert("⚠️ Too many high priority tasks! Consider rescheduling.");
  }

  let filtered = tasks.filter(t => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  filtered.forEach((task, i) => {

    let suggestion = "";
    if (task.priority === "high") suggestion = "⚡ Do first!";
    else if (task.priority === "medium") suggestion = "👍 Plan soon";
    else suggestion = "😌 Later";

    let li = document.createElement("li");

    li.innerHTML = `
      <b>${task.text}</b><br>
      📅 ${task.date}<br>
      ⏰ ${task.start} → ${task.end}<br>
      📂 ${task.category}<br>
      <span class="${task.priority}">${task.priority}</span><br>
      <i>${suggestion}</i><br>
      ${task.conflict ? `<div class='warning'>
⚠ Conflict detected<br>
🤖 Try: ${suggestNewTime(task.date, i, suggestedSlots)}
</div>` : ""}

      <br>
      <button onclick="toggleDone(${i})">✔</button>
      <button onclick="deleteTask(${i})">❌</button>
    `;

    list.appendChild(li);
  });
}

// SAVE
function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  render();
}

render();