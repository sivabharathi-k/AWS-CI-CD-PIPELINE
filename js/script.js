/**
 * ================================================================
 *  TASKIFY — script.js
 *  Vanilla JS ES6 To-Do List
 *
 *  Functions:
 *   - init()
 *   - addTask()
 *   - deleteTask()
 *   - toggleComplete()
 *   - createTaskElement()
 *   - clearInput()
 *   - showError()
 *   - hideError()
 *   - updateStats()
 *   - updateEmptyState()
 *   - updateFooter()
 *   - applyFilter()
 *   - clearCompleted()
 *   - animateStat()
 * ================================================================
 */

'use strict';

/* ================================================================
   1. STATE
   tasks: Array<{ id: string, text: string, done: boolean }>
   currentFilter: 'all' | 'active' | 'done'
================================================================ */
let tasks = [];
let currentFilter = 'all';


/* ================================================================
   2. DOM REFERENCES
================================================================ */
const taskInput    = document.getElementById('task-input');
const addBtn       = document.getElementById('add-btn');
const taskList     = document.getElementById('task-list');
const emptyState   = document.getElementById('empty-state');
const errorMsg     = document.getElementById('error-msg');
const appFooter    = document.getElementById('app-footer');
const footerInfo   = document.getElementById('footer-info');
const clearDoneBtn = document.getElementById('clear-done-btn');
const statTotal    = document.getElementById('stat-total');
const statActive   = document.getElementById('stat-active');
const statDone     = document.getElementById('stat-done');
const filterTabs   = document.querySelectorAll('.filter-tab');


/* ================================================================
   3. ICON SVG HELPERS
   Inline SVGs keep the app self-contained without extra HTTP
   requests for icons. Each returns an SVG string.
================================================================ */

/**
 * Returns the SVG markup for a check / un-check circle icon.
 * @param {boolean} done - Whether the task is completed.
 * @returns {string} SVG markup string.
 */
function getCheckIcon(done) {
  if (done) {
    // Filled green check
    return `
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"
           width="24" height="24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="hsl(155,65%,45%)" opacity="0.2"/>
        <circle cx="12" cy="12" r="11" stroke="hsl(155,65%,45%)" stroke-width="1.5"/>
        <path d="M8 12.5l2.5 2.5 5.5-6"
              stroke="hsl(155,65%,45%)" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
  }
  // Empty circle (un-done)
  return `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"
         width="24" height="24" aria-hidden="true">
      <circle cx="12" cy="12" r="11"
              stroke="currentColor" stroke-width="1.5" opacity="0.5"/>
    </svg>`;
}

/**
 * Returns the SVG markup for a delete (trash) icon.
 * @returns {string} SVG markup string.
 */
function getTrashIcon() {
  return `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"
         width="18" height="18" aria-hidden="true">
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"
            stroke="currentColor" stroke-width="1.7"
            stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M10 11v5M14 11v5"
            stroke="currentColor" stroke-width="1.7"
            stroke-linecap="round"/>
    </svg>`;
}


/* ================================================================
   4. CORE TASK FUNCTIONS
================================================================ */

/**
 * Generates a unique ID for each task using timestamp + random.
 * @returns {string} Unique task ID.
 */
function generateId() {
  return `task-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

/**
 * Creates and returns a task list item element (<li>) for the given task.
 * @param {{ id: string, text: string, done: boolean }} task
 * @returns {HTMLLIElement}
 */
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task-item${task.done ? ' task-item--done' : ''}`;
  li.dataset.id = task.id;
  li.setAttribute('role', 'listitem');

  // ---- Complete toggle button ----
  const completeBtn = document.createElement('button');
  completeBtn.className = `btn--complete${task.done ? ' is-done' : ''}`;
  completeBtn.setAttribute('aria-label', task.done ? 'Mark as incomplete' : 'Mark as complete');
  completeBtn.setAttribute('aria-pressed', String(task.done));
  completeBtn.innerHTML = getCheckIcon(task.done);
  completeBtn.addEventListener('click', () => toggleComplete(task.id));

  // ---- Task text ----
  const span = document.createElement('span');
  span.className = 'task-text';
  span.textContent = task.text;

  // ---- Delete button ----
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn btn--danger';
  deleteBtn.setAttribute('aria-label', `Delete task: ${task.text}`);
  deleteBtn.innerHTML = getTrashIcon();
  deleteBtn.addEventListener('click', () => deleteTask(task.id));

  // ---- Actions wrapper ----
  const actions = document.createElement('div');
  actions.className = 'task-actions';
  actions.append(deleteBtn);

  li.append(completeBtn, span, actions);
  return li;
}

/**
 * Reads the input, validates it, creates a new task object,
 * appends it to state and DOM, then refreshes the UI.
 */
function addTask() {
  const rawText = taskInput.value;
  const trimmed = rawText.trim();

  // Validation — reject empty or whitespace-only
  if (!trimmed) {
    showError('Please enter a task before adding.');
    taskInput.focus();
    return;
  }

  hideError();

  // Build task object
  const newTask = {
    id:   generateId(),
    text: trimmed,
    done: false,
  };

  // Update state
  tasks.push(newTask);

  // Render new item to DOM
  const li = createTaskElement(newTask);

  // If the current filter is 'done', hide the new (active) task immediately
  if (currentFilter === 'done') {
    li.style.display = 'none';
  }

  taskList.appendChild(li);

  // Clear input
  clearInput();

  // Update counters and UI state
  updateStats();
  updateEmptyState();
  updateFooter();
}

/**
 * Animates removal, then removes the task with the given id
 * from state and DOM.
 * @param {string} id - Task ID to delete.
 */
function deleteTask(id) {
  const li = taskList.querySelector(`[data-id="${id}"]`);

  if (li) {
    li.classList.add('task-item--removing');
    // Wait for CSS exit animation to finish before DOM removal
    li.addEventListener('animationend', () => {
      li.remove();
      tasks = tasks.filter(t => t.id !== id);
      updateStats();
      updateEmptyState();
      updateFooter();
    }, { once: true });
  }
}

/**
 * Toggles the done state of a task identified by id.
 * Updates the task object, then re-renders the DOM element in-place.
 * @param {string} id - Task ID to toggle.
 */
function toggleComplete(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  task.done = !task.done;

  const li = taskList.querySelector(`[data-id="${id}"]`);
  if (!li) return;

  // Update class
  li.classList.toggle('task-item--done', task.done);

  // Update complete button
  const completeBtn = li.querySelector('.btn--complete');
  completeBtn.classList.toggle('is-done', task.done);
  completeBtn.setAttribute('aria-pressed', String(task.done));
  completeBtn.setAttribute('aria-label', task.done ? 'Mark as incomplete' : 'Mark as complete');
  completeBtn.innerHTML = getCheckIcon(task.done);

  // Apply current filter visibility
  applyFilterToItem(li, task);

  updateStats();
  updateEmptyState();
  updateFooter();
}


/* ================================================================
   5. INPUT HELPERS
================================================================ */

/**
 * Clears the task input field and focuses it for next entry.
 */
function clearInput() {
  taskInput.value = '';
  taskInput.focus();
}

/**
 * Shows an inline error message.
 * @param {string} message - Error text to display.
 */
function showError(message) {
  errorMsg.textContent = message;
  errorMsg.hidden = false;
  // Re-trigger shake animation by forcing reflow
  errorMsg.style.animation = 'none';
  void errorMsg.offsetHeight; // reflow
  errorMsg.style.animation = '';
}

/**
 * Hides the error message element.
 */
function hideError() {
  errorMsg.textContent = '';
  errorMsg.hidden = true;
}


/* ================================================================
   6. UI STATE HELPERS
================================================================ */

/**
 * Animates a stat counter element with a "bump" effect.
 * @param {HTMLElement} el - The element to animate.
 */
function animateStat(el) {
  el.classList.remove('bump');
  void el.offsetHeight; // reflow
  el.classList.add('bump');
}

/**
 * Recalculates task counts and updates the stats bar.
 */
function updateStats() {
  const total  = tasks.length;
  const done   = tasks.filter(t => t.done).length;
  const active = total - done;

  const prevTotal  = parseInt(statTotal.textContent,  10);
  const prevActive = parseInt(statActive.textContent, 10);
  const prevDone   = parseInt(statDone.textContent,   10);

  statTotal.textContent  = total;
  statActive.textContent = active;
  statDone.textContent   = done;

  if (total  !== prevTotal)  animateStat(statTotal);
  if (active !== prevActive) animateStat(statActive);
  if (done   !== prevDone)   animateStat(statDone);
}

/**
 * Shows or hides the empty-state illustration based on
 * whether any tasks match the current filter.
 */
function updateEmptyState() {
  const visibleItems = taskList.querySelectorAll('.task-item:not([style*="display: none"])');
  const hasVisible   = visibleItems.length > 0;

  emptyState.setAttribute('aria-hidden', String(hasVisible));

  // Also account for items that are not hidden via display:none
  // (all items when filter=all and tasks is empty)
  if (tasks.length === 0) {
    emptyState.setAttribute('aria-hidden', 'false');
  }
}

/**
 * Shows or hides the footer, and updates the "N items left" label.
 */
function updateFooter() {
  const active    = tasks.filter(t => !t.done).length;
  const doneCount = tasks.filter(t => t.done).length;

  if (tasks.length === 0) {
    appFooter.hidden = true;
    return;
  }

  appFooter.hidden = false;
  footerInfo.textContent = `${active} item${active !== 1 ? 's' : ''} left`;
  clearDoneBtn.disabled  = doneCount === 0;
  clearDoneBtn.style.opacity = doneCount === 0 ? '0.4' : '1';
}

/**
 * Applies the current filter visibility rule to a single task <li>.
 * @param {HTMLLIElement} li
 * @param {{ done: boolean }} task
 */
function applyFilterToItem(li, task) {
  let visible = true;
  if (currentFilter === 'active' &&  task.done) visible = false;
  if (currentFilter === 'done'   && !task.done) visible = false;
  li.style.display = visible ? '' : 'none';
}

/**
 * Applies the current filter to all task list items.
 */
function applyFilter() {
  const items = taskList.querySelectorAll('.task-item');
  items.forEach(li => {
    const id   = li.dataset.id;
    const task = tasks.find(t => t.id === id);
    if (task) applyFilterToItem(li, task);
  });
  updateEmptyState();
}

/**
 * Removes all completed tasks from state and DOM.
 */
function clearCompleted() {
  const doneTasks = tasks.filter(t => t.done);
  doneTasks.forEach(task => deleteTask(task.id));
}


/* ================================================================
   7. EVENT LISTENERS
================================================================ */

// Add button click
addBtn.addEventListener('click', addTask);

// Enter key in input triggers add
taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    addTask();
  }
});

// Hide error as soon as user starts typing
taskInput.addEventListener('input', () => {
  if (taskInput.value.trim()) hideError();
});

// Filter tab clicks
filterTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    // Update active tab styling and aria
    filterTabs.forEach(t => {
      t.classList.remove('filter-tab--active');
      t.setAttribute('aria-selected', 'false');
    });
    tab.classList.add('filter-tab--active');
    tab.setAttribute('aria-selected', 'true');

    // Update state and re-apply filter
    currentFilter = tab.dataset.filter;
    applyFilter();
  });
});

// Clear completed button
clearDoneBtn.addEventListener('click', clearCompleted);


/* ================================================================
   8. INITIALIZATION
================================================================ */

/**
 * Bootstraps the application when the DOM is ready.
 * Sets initial UI state and focuses the input.
 */
function init() {
  updateStats();
  updateEmptyState();
  updateFooter();
  taskInput.focus();
}

// Kick-off once DOM is fully parsed
document.addEventListener('DOMContentLoaded', init);
