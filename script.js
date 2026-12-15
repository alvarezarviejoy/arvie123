
 // @ts-nocheck

/* TASKTRACK - ALL FUNCTIONS */

let tasks = JSON.parse(localStorage.getItem("tasktrack_tasks") || "[]");
let currentFilter = "all";
let pendingAction = null;

const STORAGE_KEY = "tasktrack_tasks";

/* SAVE */
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/* SAFE TEXT */
function escapeHTML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* CONFIRMATION */
const modal = document.getElementById("confirmModal");
const confirmMessage = document.getElementById("confirmMessage");
const okBtn = document.getElementById("okBtn");
const cancelBtn = document.getElementById("cancelBtn");

function askConfirmation(message, action) {
  if (!modal || !confirmMessage) {
    if (confirm(message)) action();
    return;
  }

  confirmMessage.textContent = message;
  pendingAction = action;
  modal.classList.add("show");
}

function closeModal() {
  if (modal) modal.classList.remove("show");
  pendingAction = null;
}

if (okBtn) {
  okBtn.addEventListener("click", function () {
    const action = pendingAction;
    closeModal();
    if (action) action();
  });
}

if (cancelBtn) {
  cancelBtn.addEventListener("click", closeModal);
}

if (modal) {
  modal.addEventListener("click", function (event) {
    if (event.target === modal) closeModal();
  });
}

/* SHOW / HIDE PASSWORD */
const loginForm = document.getElementById("loginForm");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");

if (togglePassword && passwordInput) {
  togglePassword.addEventListener("click", function () {
    if (passwordInput.type === "password") {
      passwordInput.type = "text";
      togglePassword.textContent = "Hide";
    } else {
      passwordInput.type = "password";
      togglePassword.textContent = "Show";
    }
  });
}

/* LOGIN */
if (loginForm) {
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const usernameInput = document.getElementById("username");

    if (!usernameInput || !passwordInput) return;

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (username === "" || password === "") {
      alert("Please enter your username and password.");
      return;
    }

    askConfirmation("Do you want to log in?", function () {
      sessionStorage.setItem("tasktrack_user", username);
      window.location.href = "project.html";
    });
  });
}

/* DASHBOARD */
const taskList = document.getElementById("taskList");
const deletedList = document.getElementById("deletedList");
const taskForm = document.getElementById("taskForm");

if (taskList) {
  const username = sessionStorage.getItem("tasktrack_user");

  if (!username) {
    window.location.href = "index.html";
  } else {
    const welcomeUser = document.getElementById("welcomeUser");
    if (welcomeUser) {
      welcomeUser.textContent = "Welcome, " + username + "! 💗";
    }
  }

  renderTasks();
}

/* ADD TASK */
if (taskForm) {
  taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const taskInput = document.getElementById("taskInput");
    const taskDate = document.getElementById("taskDate");

    if (!taskInput || !taskDate) return;

    const title = taskInput.value.trim();
    const date = taskDate.value;

    if (title === "") {
      alert("Please enter a task.");
      return;
    }

    askConfirmation("Add this task to your list?", function () {
      tasks.unshift({
        id: Date.now(),
        title: title,
        date: date,
        completed: false,
        deleted: false
      });

      saveTasks();
      renderTasks();
      taskForm.reset();
    });
  });
}

/* FILTER */
document.querySelectorAll(".filter-btn").forEach(function (button) {
  button.addEventListener("click", function () {
    currentFilter = button.dataset.filter || "all";

    document.querySelectorAll(".filter-btn").forEach(function (btn) {
      btn.classList.remove("active");
    });

    button.classList.add("active");
    renderTasks();
  });
});

/* DISPLAY TASKS */
function renderTasks() {
  if (!taskList) return;

  const activeTasks = tasks.filter(function (task) {
    return !task.deleted;
  });

  const deletedTasks = tasks.filter(function (task) {
    return task.deleted;
  });

  const filteredTasks = activeTasks.filter(function (task) {
    if (currentFilter === "completed") return task.completed;
    if (currentFilter === "pending") return !task.completed;
    return true;
  });

  taskList.innerHTML = filteredTasks.map(function (task) {
    return `
      <li class="task-item ${task.completed ? "done" : ""}">
        <input type="checkbox"
          class="task-check"
          data-id="${task.id}"
          ${task.completed ? "checked" : ""}>

        <div class="task-info">
          <div class="task-title">${escapeHTML(task.title)}</div>
          <div class="task-date">
            ${task.date ? "Due: " + escapeHTML(task.date) : "No deadline"}
            · ${task.completed ? "Completed" : "Pending"}
          </div>
        </div>

        <div class="task-actions">
          <button class="action-btn edit-btn"
            data-action="edit" data-id="${task.id}">Edit</button>

          <button class="action-btn delete-btn"
            data-action="delete" data-id="${task.id}">Delete</button>
        </div>
      </li>
    `;
  }).join("");

  const emptyMessage = document.getElementById("emptyMessage");

  if (emptyMessage) {
    emptyMessage.style.display = filteredTasks.length === 0 ? "block" : "none";
  }

  /* RECENTLY DELETED */
  if (deletedList) {
    deletedList.innerHTML = deletedTasks.map(function (task) {
      return `
        <li class="task-item">
          <div class="task-info">
            <div class="task-title">${escapeHTML(task.title)}</div>
            <div class="task-date">
              ${task.date ? "Due: " + escapeHTML(task.date) : "No deadline"}
            </div>
          </div>

          <div class="task-actions">
            <button class="action-btn restore-btn"
              data-action="restore" data-id="${task.id}">Restore</button>

            <button class="action-btn permanent-btn"
              data-action="permanent" data-id="${task.id}">Delete Forever</button>
          </div>
        </li>
      `;
    }).join("");
  }

  const deletedEmpty = document.getElementById("deletedEmpty");

  if (deletedEmpty) {
    deletedEmpty.style.display = deletedTasks.length === 0 ? "block" : "none";
  }

  /* STATISTICS */
  const total = activeTasks.length;

  const completed = activeTasks.filter(function (task) {
    return task.completed;
  }).length;

  const pending = total - completed;

  const totalEl = document.getElementById("totalTasks");
  const completedEl = document.getElementById("completedTasks");
  const pendingEl = document.getElementById("pendingTasks");

  if (totalEl) totalEl.textContent = total;
  if (completedEl) completedEl.textContent = completed;
  if (pendingEl) pendingEl.textContent = pending;
}

/* COMPLETE TASK */
if (taskList) {
  taskList.addEventListener("change", function (event) {
    const target = event.target;

    if (!target || !target.classList.contains("task-check")) return;

    const id = Number(target.dataset.id);

    const task = tasks.find(function (item) {
      return item.id === id;
    });

    if (!task) return;

    const newStatus = target.checked;
    renderTasks();

    askConfirmation(
      newStatus ? "Mark this task as completed?" : "Mark this task as pending?",
      function () {
        task.completed = newStatus;
        saveTasks();
        renderTasks();
      }
    );
  });
}

/* EDIT TASK */
function editTask(id) {
  const task = tasks.find(function (item) {
    return item.id === id;
  });

  if (!task) return;

  const newTitle = prompt("Edit task name:", task.title);
  if (newTitle === null) return;

  const cleanTitle = newTitle.trim();

  if (cleanTitle === "") {
    alert("Task name cannot be empty.");
    return;
  }

  const newDate = prompt("Edit deadline (YYYY-MM-DD):", task.date);
  if (newDate === null) return;

  askConfirmation("Save your changes?", function () {
    task.title = cleanTitle;
    task.date = newDate.trim();
    saveTasks();
    renderTasks();
  });
}

/* DELETE TO RECENTLY DELETED */
function moveToRecentlyDeleted(id) {
  const task = tasks.find(function (item) {
    return item.id === id;
  });

  if (!task) return;

  askConfirmation("Move this task to Recently Deleted?", function () {
    task.deleted = true;
    saveTasks();
    renderTasks();
  });
}

/* RESTORE */
function restoreTask(id) {
  const task = tasks.find(function (item) {
    return item.id === id;
  });

  if (!task) return;

  askConfirmation("Restore this task?", function () {
    task.deleted = false;
    saveTasks();
    renderTasks();
  });
}

/* DELETE FOREVER */
function permanentlyDeleteTask(id) {
  askConfirmation("Delete this task permanently?", function () {
    tasks = tasks.filter(function (item) {
      return item.id !== id;
    });

    saveTasks();
    renderTasks();
  });
}

/* BUTTONS */
document.addEventListener("click", function (event) {
  const target = event.target;
  if (!target || !target.closest) return;

  const button = target.closest("[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "edit") {
    editTask(id);
  }

  if (action === "delete") {
    moveToRecentlyDeleted(id);
  }

  if (action === "restore") {
    restoreTask(id);
  }

  if (action === "permanent") {
    permanentlyDeleteTask(id);
  }
});

/* LOG OUT */
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
  logoutBtn.addEventListener("click", function () {
    askConfirmation("Are you sure you want to log out?", function () {
      sessionStorage.removeItem("tasktrack_user");
      window.location.href = "index.html";
    });
  });
}
