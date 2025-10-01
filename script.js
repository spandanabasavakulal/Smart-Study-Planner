const taskForm = document.getElementById('task-form');
const tasksContainer = document.getElementById('tasks-container');
const timelineList = document.getElementById('timeline-list');
const toggleBtn = document.getElementById('toggle-theme');

const searchBox = document.getElementById('search-box');
const filterBox = document.getElementById('filter-box');

// ----- Pre-loaded sample tasks -----
let tasks = [
  { title: "Read AI Chapter 1", description: "Introduction to AI concepts", dueDate: "2025-10-05", priority: "High", completed: false },
  { title: "Practice Python Loops", description: "Solve 5 coding problems", dueDate: "2025-09-29", priority: "Normal", completed: true },
  { title: "Submit Mini Project", description: "Finalize and submit study planner project", dueDate: "2025-09-30", priority: "Low", completed: false }
];



// Save them in localStorage so progress and timeline work
localStorage.setItem('tasks', JSON.stringify(tasks));

// ----- Functions -----
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function updateProgress() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  document.getElementById('progress-fill').style.width = percent + '%';
  document.getElementById('progress-text').innerText =
    `${completed}/${total} tasks completed (${percent}%)`;
}

function renderTasks() {
  tasksContainer.innerHTML = '';
  timelineList.innerHTML = '';

  if (tasks.length === 0) {
    tasksContainer.innerHTML = '<p>No tasks added yet.</p>';
    timelineList.innerHTML = '<li>No upcoming tasks.</li>';
    updateProgress();
    return;
  }

  tasks.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const now = new Date();

  tasks
    .filter(task => {
      const searchText = searchBox.value.toLowerCase();
      const matchesSearch =
        task.title.toLowerCase().includes(searchText) ||
        (task.description && task.description.toLowerCase().includes(searchText));

      const filterValue = filterBox.value;
      let matchesFilter = true;
      if (filterValue === "completed") matchesFilter = task.completed;
      else if (filterValue === "pending") matchesFilter = !task.completed;
      else if (["High", "Normal", "Low"].includes(filterValue))
        matchesFilter = task.priority === filterValue;

      return matchesSearch && matchesFilter;
    })
    .forEach((task, index) => {
      const taskEl = document.createElement('div');
      taskEl.className = 'task';

      const taskDetails = document.createElement('div');
      taskDetails.className = 'task-details';

      const taskTitle = document.createElement('div');
      taskTitle.className = 'task-title';
      taskTitle.innerHTML = `${task.title} 
        <span class="priority-${task.priority.toLowerCase()}">(${task.priority} Priority)</span>`;

      const taskDesc = document.createElement('div');
      taskDesc.textContent = task.description || '';

      const taskDate = document.createElement('div');
      taskDate.className = 'task-date';
      const dueDate = new Date(task.dueDate);
      let overdueClass = dueDate < now ? 'overdue' : '';
      taskDate.innerHTML = `<strong>Due:</strong> <span class="${overdueClass}">${dueDate.toDateString()}</span>`;

      taskDetails.appendChild(taskTitle);
      if (task.description) taskDetails.appendChild(taskDesc);
      taskDetails.appendChild(taskDate);

      const completeBtn = document.createElement('button');
      completeBtn.className = 'complete-btn';
      completeBtn.innerHTML = task.completed
        ? '<i class="fa-solid fa-rotate-left"></i> Undo'
        : '<i class="fa-solid fa-check"></i> Done';
      completeBtn.onclick = () => { task.completed = !task.completed; saveTasks(); renderTasks(); };

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i> Delete';
      deleteBtn.onclick = () => {
        if (confirm('Delete this task?')) { tasks.splice(index, 1); saveTasks(); renderTasks(); }
      };

      taskEl.appendChild(taskDetails);
      taskEl.appendChild(completeBtn);
      taskEl.appendChild(deleteBtn);
      tasksContainer.appendChild(taskEl);

      const li = document.createElement('li');
      li.classList.add(`priority-${task.priority.toLowerCase()}`);
      li.innerHTML = `${dueDate.toDateString()} - ${task.title} (${task.priority}) ${task.completed ? '✅' : ''}`;
      if (dueDate < now) li.classList.add('overdue');
      timelineList.appendChild(li);

      if (dueDate.toDateString() === now.toDateString() && !task.completed) {
        alert(`Reminder: Task "${task.title}" is due today!`);
      }
    });

  updateProgress();
}

// ----- Event Listeners -----
taskForm.addEventListener('submit', e => {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const description = document.getElementById('desc').value.trim();
  const dueDate = document.getElementById('due-date').value;
  const priority = document.getElementById('priority').value;
  if (!title || !dueDate) { alert('Please fill in required fields.'); return; }
  tasks.push({ title, description, dueDate, priority, completed: false });
  saveTasks(); renderTasks(); taskForm.reset();
});

// Theme Toggle
toggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  if (document.body.classList.contains('dark')) {
    toggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    localStorage.setItem('theme', 'dark');
  } else {
    toggleBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
    localStorage.setItem('theme', 'light');
  }
});

// Load saved theme
if (localStorage.getItem('theme') === 'dark') {
  document.body.classList.add('dark');
  toggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
}

searchBox.addEventListener('input', renderTasks);
filterBox.addEventListener('change', renderTasks);

// ----- Initial render -----
renderTasks();
