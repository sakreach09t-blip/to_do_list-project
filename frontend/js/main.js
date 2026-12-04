import { createTask, deleteTask, getTasks, updateTask } from './api.js';
import { createTaskElement } from './tasks.js';

const taskForm = document.querySelector('#task-form');
const taskList = document.querySelector('#task-list');
const taskSummary = document.querySelector('#task-summary');
const notice = document.querySelector('#notice');
const searchInput = document.querySelector('#task-search');
const sortSelect = document.querySelector('#task-sort');
const taskDialog = document.querySelector('#task-dialog');
const filterButtons = document.querySelectorAll('[data-filter]');
const navItems = document.querySelectorAll('.nav-item[data-filter]');

let tasks = [];
let currentFilter = 'all';
let toastTimeout;

function showNotice(message, isError = false) {
  window.clearTimeout(toastTimeout);
  notice.textContent = message;
  notice.classList.toggle('is-error', isError);
  notice.classList.add('is-visible');
  toastTimeout = window.setTimeout(() => {
    notice.classList.remove('is-visible');
  }, 3000);
}

function updateDateAndGreeting() {
  const now = new Date();
  const date = document.querySelector('#today-date');
  date.dateTime = new Date(
    now.getTime() - now.getTimezoneOffset() * 60_000
  )
    .toISOString()
    .slice(0, 10);
  date.textContent = new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(now);

  const hour = now.getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  document.querySelector('#greeting').textContent = greeting;
}

function updateOverview() {
  const completed = tasks.filter((task) => task.completed).length;
  const pending = tasks.length - completed;
  const completionRate = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  document.querySelector('#total-count').textContent = tasks.length;
  document.querySelector('#completed-count').textContent = completed;
  document.querySelector('#pending-count').textContent = pending;
  document.querySelector('#completion-rate').textContent = completionRate;
  document.querySelector('#pending-nav-count').textContent = pending;
  document
    .querySelector('.progress-track')
    .setAttribute('aria-valuenow', String(completionRate));
  document.querySelector('#completion-progress').style.width =
    `${completionRate}%`;
}

function visibleTasks() {
  let filteredTasks = tasks;

  if (currentFilter === 'active') {
    filteredTasks = filteredTasks.filter((task) => !task.completed);
  } else if (currentFilter === 'completed') {
    filteredTasks = filteredTasks.filter((task) => task.completed);
  }

  const query = searchInput.value.trim().toLocaleLowerCase();
  if (query) {
    filteredTasks = filteredTasks.filter((task) =>
      `${task.title} ${task.description || ''}`
        .toLocaleLowerCase()
        .includes(query)
    );
  }

  return [...filteredTasks].sort((first, second) => {
    if (sortSelect.value === 'title') {
      return first.title.localeCompare(second.title, undefined, {
        sensitivity: 'base',
      });
    }

    const firstCreated = new Date(first.createdAt || 0).getTime();
    const secondCreated = new Date(second.createdAt || 0).getTime();
    return sortSelect.value === 'oldest'
      ? firstCreated - secondCreated
      : secondCreated - firstCreated;
  });
}

function updateFilterButtons() {
  for (const button of filterButtons) {
    const selected = button.dataset.filter === currentFilter;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  }

  for (const item of navItems) {
    const selected = item.dataset.filter === currentFilter;
    item.classList.toggle('is-active', selected);
    if (selected) {
      item.setAttribute('aria-current', 'page');
    } else {
      item.removeAttribute('aria-current');
    }
  }

  const viewLabel =
    currentFilter === 'active'
      ? 'My tasks'
      : currentFilter === 'completed'
        ? 'Completed'
        : 'Dashboard';
  document.querySelector('#view-label').textContent = viewLabel;
  document.querySelector('#list-heading').textContent =
    currentFilter === 'active'
      ? 'In progress'
      : currentFilter === 'completed'
        ? 'Completed tasks'
        : 'Your tasks';
}

function renderTasks() {
  updateOverview();
  const filteredTasks = visibleTasks();
  const remaining = tasks.filter((task) => !task.completed).length;
  taskSummary.textContent =
    `${filteredTasks.length} shown · ${remaining} ` +
    `${remaining === 1 ? 'task' : 'tasks'} in progress`;
  taskList.replaceChildren();

  if (filteredTasks.length === 0) {
    const emptyState = document.createElement('li');
    emptyState.className = 'empty-state';
    const title = document.createElement('strong');
    const description = document.createElement('p');

    let iconName = 'check_circle_outline';
    if (searchInput.value.trim()) {
      iconName = 'search_off';
      title.textContent = 'No matching tasks';
      description.textContent = 'Try a different search or status filter.';
    } else if (tasks.length === 0) {
      title.textContent = 'A clear space to begin';
      description.textContent =
        'Add a task when something needs your attention.';
    } else {
      title.textContent = 'All caught up';
      description.textContent = 'There are no tasks in this view right now.';
    }

    const iconWrapper = document.createElement('span');
    iconWrapper.className = 'empty-state-icon';
    const materialIcon = document.createElement('span');
    materialIcon.className = 'material-icons';
    materialIcon.setAttribute('aria-hidden', 'true');
    materialIcon.textContent = iconName;
    iconWrapper.append(materialIcon);
    emptyState.append(iconWrapper, title, description);
    taskList.append(emptyState);
    return;
  }

  for (const task of filteredTasks) {
    taskList.append(
      createTaskElement(task, {
        onToggle: handleToggle,
        onEdit: handleEdit,
        onDelete: handleDelete,
      })
    );
  }
}

async function handleToggle(task, completed) {
  try {
    const updatedTask = await updateTask(task._id, { completed });
    tasks = tasks.map((item) =>
      item._id === updatedTask._id ? updatedTask : item
    );
    showNotice(completed ? 'Task completed.' : 'Task moved back to in progress.');
  } catch (error) {
    showNotice(error.message, true);
  }

  renderTasks();
}

async function handleEdit(task, changes) {
  try {
    const updatedTask = await updateTask(task._id, changes);
    tasks = tasks.map((item) =>
      item._id === updatedTask._id ? updatedTask : item
    );
    showNotice('Your changes have been saved.');
    renderTasks();
    return true;
  } catch (error) {
    showNotice(error.message, true);
    return false;
  }
}

async function handleDelete(task) {
  if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
    return;
  }

  try {
    await deleteTask(task._id);
    tasks = tasks.filter((item) => item._id !== task._id);
    showNotice('Task deleted.');
    renderTasks();
  } catch (error) {
    showNotice(error.message, true);
  }
}

function openTaskDialog() {
  taskDialog.showModal();
  taskForm.elements.title.focus();
}

function closeTaskDialog() {
  taskDialog.close();
}

document
  .querySelectorAll('#open-task-dialog, [data-open-task-dialog]')
  .forEach((button) => button.addEventListener('click', openTaskDialog));
document.querySelector('#dashboard-link').addEventListener('click', () => {
  currentFilter = 'all';
  updateFilterButtons();
  renderTasks();
});
document
  .querySelector('#close-task-dialog')
  .addEventListener('click', closeTaskDialog);
document
  .querySelector('#cancel-task-dialog')
  .addEventListener('click', closeTaskDialog);

taskDialog.addEventListener('click', (event) => {
  if (event.target === taskDialog) {
    closeTaskDialog();
  }
});
taskDialog.addEventListener('close', () => taskForm.reset());

taskForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submitButton = taskForm.querySelector('button[type="submit"]');
  const formData = new FormData(taskForm);
  const newTask = {
    title: formData.get('title').trim(),
    description: formData.get('description').trim(),
  };

  if (!newTask.title) {
    showNotice('Add a task name before saving.', true);
    taskForm.elements.title.focus();
    return;
  }

  submitButton.disabled = true;
  try {
    const task = await createTask(newTask);
    tasks.unshift(task);
    taskForm.reset();
    searchInput.value = '';
    currentFilter = 'all';
    updateFilterButtons();
    renderTasks();
    closeTaskDialog();
    showNotice('Your new task is ready.');
  } catch (error) {
    showNotice(error.message, true);
  } finally {
    submitButton.disabled = false;
  }
});

for (const button of filterButtons) {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    updateFilterButtons();
    renderTasks();
  });
}

searchInput.addEventListener('input', renderTasks);
sortSelect.addEventListener('change', renderTasks);

document.addEventListener('keydown', (event) => {
  if (
    event.key === '/' &&
    document.activeElement !== searchInput &&
    !taskDialog.open &&
    !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
  ) {
    event.preventDefault();
    searchInput.focus();
  }
});

async function loadTasks() {
  taskList.setAttribute('aria-busy', 'true');
  updateDateAndGreeting();
  updateFilterButtons();
  try {
    tasks = await getTasks();
    updateFilterButtons();
    renderTasks();
  } catch (error) {
    taskSummary.textContent = 'Tasks could not be loaded.';
    const errorState = document.createElement('li');
    errorState.className = 'empty-state is-error';
    const title = document.createElement('strong');
    title.textContent = 'Could not load your tasks';
    const description = document.createElement('p');
    description.textContent = error.message;
    errorState.append(title, description);
    taskList.replaceChildren(errorState);
  } finally {
    taskList.setAttribute('aria-busy', 'false');
  }
}

loadTasks();
