
const Store = (() => {
  let state = {
    theme: localStorage.getItem("theme") || "dark",
    tasks: JSON.parse(localStorage.getItem("tasks") || "[]"),
    selectedIndex: null
  };

  const listeners = [];

  function setState(newState) {
    state = { ...state, ...newState };
    localStorage.setItem("tasks", JSON.stringify(state.tasks));
    listeners.forEach(fn => fn(state));
  }

  function subscribe(fn) {
    listeners.push(fn);
    fn(state);
  }

  return { setState, subscribe };
})();

let currentState = {};


function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}


function TaskInput() {
  const card = document.createElement("div");
  card.className = "card";

  card.innerHTML = `
    <h3>➕ Add Task</h3>
    <input type="text" placeholder="What are you working on?" />
    <button class="btn primary">Add Task</button>
  `;

  const input = card.querySelector("input");
  const button = card.querySelector("button");

  function addTask() {
    const value = input.value.trim();
    if (!value) return;

    Store.setState({
      tasks: [...currentState.tasks, { text: value, done: false }],
      selectedIndex: null
    });

    input.value = "";
    showToast("Task added ✨");
  }

  button.onclick = addTask;
  input.addEventListener("keydown", e => {
    if (e.key === "Enter") addTask();
  });

  return card;
}


function ProgressBar(state) {
  const total = state.tasks.length;
  const done = state.tasks.filter(t => t.done).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  const card = document.createElement("div");
  card.className = "card";

  card.innerHTML = `
    <h3>📊 Progress</h3>
    <div class="progress-track">
      <div class="progress-fill" style="width:${percent}%"></div>
    </div>
    <p><strong>${percent}%</strong> completed</p>
  `;

  return card;
}


function TaskList(state) {
  const card = document.createElement("div");
  card.className = "card";

  card.innerHTML = `<h3>📋 Tasks (${state.tasks.length})</h3>`;
  const ul = document.createElement("ul");

  if (state.tasks.length === 0) {
    ul.innerHTML = `<p style="opacity:0.6">No tasks yet. Add one 👆</p>`;
  }

  state.tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.className = "task";
    if (task.done) li.classList.add("done");
    if (state.selectedIndex === index) li.classList.add("selected");

    li.innerHTML = `
      <span>${task.text}</span>
      <div class="task-actions">
        <button class="icon-btn done-btn">✔</button>
        <button class="icon-btn delete-btn">🗑</button>
      </div>
    `;


    li.addEventListener("click", () => {
      Store.setState({ selectedIndex: index });
    });

    // MARK DONE
    li.querySelector(".done-btn").onclick = e => {
      e.stopPropagation();
      const updated = [...state.tasks];
      updated[index].done = !updated[index].done;
      Store.setState({ tasks: updated });
      showToast(updated[index].done ? "Task completed 🎉" : "Task reopened 🔄");
    };

    // DELETE
    li.querySelector(".delete-btn").onclick = e => {
      e.stopPropagation();
      li.classList.add("removing");
      setTimeout(() => {
        Store.setState({
          tasks: state.tasks.filter((_, i) => i !== index),
          selectedIndex: null
        });
        showToast("Task removed 🗑");
      }, 300);
    };

    ul.appendChild(li);
  });

  card.appendChild(ul);
  return card;
}


document.addEventListener("keydown", e => {
  if (e.key === "Delete" && currentState.selectedIndex !== null) {
    const index = currentState.selectedIndex;
    const updated = currentState.tasks.filter((_, i) => i !== index);
    Store.setState({ tasks: updated, selectedIndex: null });
    showToast("Task deleted ⌫");
  }
});


const app = document.getElementById("app");

function render(state) {
  currentState = state;
  app.innerHTML = "";
  app.appendChild(TaskInput());
  app.appendChild(ProgressBar(state));
  app.appendChild(TaskList(state));
}


function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
}

document.getElementById("themeToggle").onclick = () => {
  const next = currentState.theme === "dark" ? "light" : "dark";
  Store.setState({ theme: next });
  showToast("Theme switched 🌗");
};


Store.subscribe(state => {
  applyTheme(state.theme);
  render(state);
});
