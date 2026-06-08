const STORAGE_KEY = "today-tasks-v1";
const createId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

const dateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const seedTasks = [
  { id: createId(), title: "今日の予定を確認する", date: dateKey(), priority: "medium", completed: false },
  { id: createId(), title: "大切なことをひとつ進める", date: dateKey(), priority: "high", completed: false }
];

let tasks = loadTasks();
let currentView = "today";

const els = {
  todayLabel: document.querySelector("#today-label"),
  progressText: document.querySelector("#progress-text"),
  progressPercent: document.querySelector("#progress-percent"),
  progressBar: document.querySelector("#progress-bar"),
  tabs: document.querySelectorAll(".tab"),
  listTitle: document.querySelector("#list-title"),
  taskCount: document.querySelector("#task-count"),
  taskList: document.querySelector("#task-list"),
  emptyState: document.querySelector("#empty-state"),
  emptyTitle: document.querySelector("#empty-title"),
  emptyCopy: document.querySelector("#empty-copy"),
  dialog: document.querySelector("#task-dialog"),
  form: document.querySelector("#task-form"),
  dialogTitle: document.querySelector("#dialog-title"),
  id: document.querySelector("#task-id"),
  title: document.querySelector("#task-title"),
  date: document.querySelector("#task-date"),
  deleteButton: document.querySelector("#delete-task"),
  template: document.querySelector("#task-template")
};

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : seedTasks;
  } catch {
    return seedTasks;
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  const today = dateKey();
  const tomorrow = dateKey(new Date(Date.now() + 86400000));
  if (value === today) return "今日";
  if (value === tomorrow) return "明日";
  return new Intl.DateTimeFormat("ja-JP", { month: "numeric", day: "numeric", weekday: "short" }).format(date);
}

function visibleTasks() {
  const today = dateKey();
  if (currentView === "today") return tasks.filter(task => task.date <= today && !task.completed);
  if (currentView === "upcoming") return tasks.filter(task => task.date > today && !task.completed);
  return tasks.filter(task => task.completed);
}

function render() {
  const todayTasks = tasks.filter(task => task.date <= dateKey());
  const completedToday = todayTasks.filter(task => task.completed).length;
  const percent = todayTasks.length ? Math.round((completedToday / todayTasks.length) * 100) : 0;
  els.progressText.textContent = `${completedToday} / ${todayTasks.length} 完了`;
  els.progressPercent.textContent = `${percent}%`;
  els.progressBar.style.width = `${percent}%`;

  const list = visibleTasks().sort((a, b) => {
    if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return ["high", "medium", "low"].indexOf(a.priority) - ["high", "medium", "low"].indexOf(b.priority);
  });

  const viewText = {
    today: ["今日やること", "今日はゆったりです", "右上の＋から、最初のタスクを追加しましょう。"],
    upcoming: ["これからの予定", "先の予定はありません", "タスクを追加して、予定をすっきり整理しましょう。"],
    completed: ["完了したタスク", "完了したタスクはありません", "終わったタスクがここに並びます。"]
  }[currentView];

  els.listTitle.textContent = viewText[0];
  els.emptyTitle.textContent = viewText[1];
  els.emptyCopy.textContent = viewText[2];
  els.taskCount.textContent = `${list.length}件`;
  els.taskList.replaceChildren();
  els.emptyState.hidden = list.length > 0;

  list.forEach(task => {
    const card = els.template.content.firstElementChild.cloneNode(true);
    card.dataset.id = task.id;
    card.classList.toggle("completed", task.completed);
    card.querySelector(".task-title").textContent = task.title;
    card.querySelector(".task-meta").textContent = `${formatDate(task.date)} ・ ${priorityName(task.priority)}優先`;
    card.querySelector(".priority-dot").classList.add(`priority-${task.priority}`);
    card.querySelector(".check-button").ariaLabel = task.completed ? "未完了に戻す" : "完了にする";
    card.querySelector(".check-button").addEventListener("click", () => toggleTask(task.id));
    card.querySelector(".task-main").addEventListener("click", () => openDialog(task));
    els.taskList.append(card);
  });
}

function priorityName(priority) {
  return { high: "高", medium: "中", low: "低" }[priority];
}

function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks();
  render();
}

function openDialog(task = null) {
  els.form.reset();
  els.id.value = task?.id ?? "";
  els.title.value = task?.title ?? "";
  els.date.value = task?.date ?? dateKey();
  const priority = task?.priority ?? "medium";
  document.querySelector(`input[name="priority"][value="${priority}"]`).checked = true;
  els.dialogTitle.textContent = task ? "タスクを編集" : "新しいタスク";
  els.deleteButton.hidden = !task;
  els.dialog.showModal();
  setTimeout(() => els.title.focus(), 50);
}

function closeDialog() {
  els.dialog.close();
}

function deleteTask() {
  const id = els.id.value;
  if (!id) return;
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  closeDialog();
  render();
}

els.form.addEventListener("submit", event => {
  event.preventDefault();
  const id = els.id.value;
  const task = {
    id: id || createId(),
    title: els.title.value.trim(),
    date: els.date.value,
    priority: new FormData(els.form).get("priority"),
    completed: id ? tasks.find(item => item.id === id)?.completed ?? false : false
  };
  if (!task.title || !task.date) return;
  tasks = id ? tasks.map(item => item.id === id ? task : item) : [...tasks, task];
  saveTasks();
  closeDialog();
  render();
});

els.tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    currentView = tab.dataset.view;
    els.tabs.forEach(item => item.classList.toggle("active", item === tab));
    render();
  });
});

document.querySelector("#open-add").addEventListener("click", () => openDialog());
document.querySelector("#fab-add").addEventListener("click", () => openDialog());
document.querySelector("#close-dialog").addEventListener("click", closeDialog);
els.deleteButton.addEventListener("click", deleteTask);
els.dialog.addEventListener("click", event => {
  if (event.target === els.dialog) closeDialog();
});

els.todayLabel.textContent = new Intl.DateTimeFormat("ja-JP", {
  month: "long",
  day: "numeric",
  weekday: "long"
}).format(new Date());

render();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js"));
}
