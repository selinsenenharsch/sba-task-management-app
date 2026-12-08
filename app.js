// 1. Load saved tasks from localStorage 
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Helper to save tasks to localStorage
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// 2. Grab HTML elements
const taskForm = document.getElementById('task-form');
const taskName = document.getElementById('task-name');
const taskCategory = document.getElementById('task-category');
const taskDeadline = document.getElementById('task-deadline');
const taskStatus = document.getElementById('task-status');

const filterStatus = document.getElementById('filter-status');
const filterCategory = document.getElementById('filter-category');
const feedbackMsg = document.getElementById('feedback-msg');
const taskList = document.getElementById('task-list');

// 3. Automatically mark past-due tasks as "Overdue"
function checkOverdueTasks() {
  const today = new Date().toISOString().split('T')[0];
  let updated = false;

  tasks.forEach((task) => {
    if (task.status !== 'Completed' && task.deadline < today) {
      task.status = 'Overdue';
      updated = true;
    }
  });

  if (updated) saveTasks();
}

// 4. Display tasks on the page (applying any active filters)
function renderTasks(keepFeedback = false) {
  checkOverdueTasks();
  taskList.innerHTML = '';

  const selectedStatus = filterStatus.value;
  const selectedCategory = filterCategory.value;

  const filteredTasks = tasks.filter((task) => {
    const matchStatus = selectedStatus === 'All' || task.status === selectedStatus;
    const matchCategory = selectedCategory === 'All' || task.category === selectedCategory;
    return matchStatus && matchCategory;
  });

  if (filteredTasks.length === 0) {
    if (!keepFeedback) feedbackMsg.textContent = 'No tasks to display.';
    return;
  }

  filteredTasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = 'task-item';

    if (task.status === 'Overdue') {
      li.classList.add('is-overdue');
    }

    // Show task info
    const info = document.createElement('span');
    info.textContent = `${task.name} | ${task.category} | Due: ${task.deadline} | `;

    // Dropdown to update status
    const statusSelect = document.createElement('select');
    ['In Progress', 'Completed', 'Overdue'].forEach((status) => {
      const option = document.createElement('option');
      option.value = status;
      option.textContent = status;
      if (task.status === status) option.selected = true;
      statusSelect.appendChild(option);
    });

    // Update task object & localStorage when dropdown changes
    statusSelect.addEventListener('change', () => {
      task.status = statusSelect.value;
      saveTasks();
      feedbackMsg.textContent = `Updated "${task.name}" to ${task.status}.`;
      renderTasks(true);
    });

    li.append(info, statusSelect);
    taskList.appendChild(li);
  });
}

// 5. Add a new task when the form is submitted
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const newTask = {
    name: taskName.value.trim(),
    category: taskCategory.value,
    deadline: taskDeadline.value,
    status: taskStatus.value
  };

  tasks.push(newTask);
  saveTasks();
  taskForm.reset();
  feedbackMsg.textContent = `Added "${newTask.name}"!`;
  renderTasks(true);
});

// 6. Re-render list when filter dropdowns change
filterStatus.addEventListener('change', () => renderTasks(false));
filterCategory.addEventListener('change', () => renderTasks(false));

// Show initial tasks on page load
renderTasks();