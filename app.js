/**
 * AuraTask // Core Application Logic
 * Pure Object-Oriented Vanilla JavaScript
 */

// ==========================================================================
// 1. DATA MODELS
// ==========================================================================

class Task {
  constructor(title, priority = 'medium', category = 'Personal', dueDate = '') {
    this.id = 'task_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    this.title = title.trim();
    this.completed = false;
    this.priority = priority; // 'low' | 'medium' | 'high'
    this.category = category; // 'Personal' | 'Work' | 'Health' | 'Study' | 'Finance'
    this.dueDate = dueDate;   // YYYY-MM-DD format
    this.createdAt = new Date().toISOString();
  }
}

// ==========================================================================
// 2. STATE MANAGER (BUSINESS LOGIC)
// ==========================================================================

class TaskManager {
  constructor() {
    this.tasks = this.loadTasks();
  }

  loadTasks() {
    const saved = localStorage.getItem('auratask_tasks');
    return saved ? JSON.parse(saved) : [];
  }

  saveTasks() {
    localStorage.setItem('auratask_tasks', JSON.stringify(this.tasks));
  }

  addTask(title, priority, category, dueDate) {
    if (!title || !title.trim()) return null;
    const newTask = new Task(title, priority, category, dueDate);
    this.tasks.push(newTask);
    this.saveTasks();
    return newTask;
  }

  toggleTaskComplete(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      this.saveTasks();
      return task;
    }
    return null;
  }

  editTask(id, updatedFields) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      if (updatedFields.title !== undefined) task.title = updatedFields.title.trim();
      if (updatedFields.priority !== undefined) task.priority = updatedFields.priority;
      if (updatedFields.category !== undefined) task.category = updatedFields.category;
      if (updatedFields.dueDate !== undefined) task.dueDate = updatedFields.dueDate;
      this.saveTasks();
      return task;
    }
    return null;
  }

  deleteTask(id) {
    const initialLength = this.tasks.length;
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.saveTasks();
    return this.tasks.length < initialLength;
  }

  clearCompleted() {
    const activeTasks = this.tasks.filter(t => !t.completed);
    const clearedCount = this.tasks.length - activeTasks.length;
    this.tasks = activeTasks;
    this.saveTasks();
    return clearedCount;
  }

  getStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(t => t.completed).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percentage };
  }

  getFilteredTasks(filter = 'all', searchQuery = '', sortBy = 'created-desc') {
    let result = [...this.tasks];

    // 1. Filter by Completion State
    if (filter === 'active') {
      result = result.filter(t => !t.completed);
    } else if (filter === 'completed') {
      result = result.filter(t => t.completed);
    }

    // 2. Filter by Search Query (title, category, priority)
    if (searchQuery && searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(t => 
        t.title.toLowerCase().includes(q) || 
        t.category.toLowerCase().includes(q) ||
        t.priority.toLowerCase().includes(q)
      );
    }

    // 3. Sort Tasks
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    
    result.sort((a, b) => {
      switch (sortBy) {
        case 'created-asc':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'priority-desc':
          return priorityWeight[b.priority] - priorityWeight[a.priority];
        case 'priority-asc':
          return priorityWeight[a.priority] - priorityWeight[b.priority];
        case 'due-asc':
          if (!a.dueDate) return 1; // Put tasks without due date at the end
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        case 'created-desc':
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    return result;
  }
}

// ==========================================================================
// 3. UI CONTROLLER
// ==========================================================================

class UIController {
  constructor(taskManager) {
    this.tm = taskManager;
    this.activeFilter = 'all';
    this.editingTaskId = null;
    
    // Quotes database for premium styling
    this.quotes = [
      { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
      { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
      { text: "It is not that we have a short time to live, but that we waste a lot of it.", author: "Seneca" },
      { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
      { text: "Amateurs sit and wait for inspiration, the rest of us just get up and go to work.", author: "Stephen King" },
      { text: "Your mind is for having ideas, not holding them.", author: "David Allen" }
    ];

    this.initDOM();
    this.loadTheme();
    this.bindEvents();
    this.renderGreetingAndDate();
    this.renderQuote();
    this.render();
  }

  initDOM() {
    this.dom = {
      greeting: document.getElementById('greeting-text'),
      dateDisplay: document.getElementById('date-display'),
      progressBarCircle: document.getElementById('progress-bar-circle'),
      progressPercentage: document.getElementById('progress-percentage'),
      statsTotal: document.getElementById('stats-total'),
      statsCompleted: document.getElementById('stats-completed'),
      quoteText: document.getElementById('quote-text'),
      quoteAuthor: document.getElementById('quote-author'),
      searchInput: document.getElementById('search-input'),
      sortSelect: document.getElementById('sort-select'),
      taskForm: document.getElementById('task-form'),
      taskTitle: document.getElementById('task-title'),
      taskCategory: document.getElementById('task-category'),
      taskPriority: document.getElementById('task-priority'),
      taskDueDate: document.getElementById('task-due-date'),
      filterChips: document.querySelectorAll('.chip'),
      countAll: document.getElementById('count-all'),
      countActive: document.getElementById('count-active'),
      countCompleted: document.getElementById('count-completed'),
      btnClearCompleted: document.getElementById('btn-clear-completed'),
      todayFocusList: document.getElementById('today-focus-list'),
      generalTasksList: document.getElementById('general-tasks-list'),
      countFocus: document.getElementById('count-focus'),
      countGeneral: document.getElementById('count-general'),
      toastContainer: document.getElementById('toast-container'),
      themeBubbles: document.querySelectorAll('.theme-bubble')
    };
  }

  bindEvents() {
    // Add task
    this.dom.taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleAddTask();
    });

    // Event delegation on task lists (Check & Delete)
    this.dom.todayFocusList.addEventListener('click', (e) => this.handleTaskAction(e));
    this.dom.generalTasksList.addEventListener('click', (e) => this.handleTaskAction(e));

    // Search and Sort inputs
    this.dom.searchInput.addEventListener('input', () => this.render());
    this.dom.sortSelect.addEventListener('change', () => this.render());

    // Filter Chips
    this.dom.filterChips.forEach(chip => {
      chip.addEventListener('click', () => {
        this.dom.filterChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.activeFilter = chip.dataset.filter;
        this.render();
      });
    });

    // Clear completed
    this.dom.btnClearCompleted.addEventListener('click', () => {
      const cleared = this.tm.clearCompleted();
      if (cleared > 0) {
        this.showToast(`Cleared ${cleared} completed task(s)`, 'success');
        this.render();
      }
    });

    // Theme Selector bubbles
    this.dom.themeBubbles.forEach(bubble => {
      bubble.addEventListener('click', () => {
        const theme = bubble.dataset.theme;
        this.applyTheme(theme);
        this.showToast(`Theme changed to ${bubble.title}`, 'info');
      });
    });
  }

  loadTheme() {
    const savedTheme = localStorage.getItem('auratask_theme') || 'violet';
    this.applyTheme(savedTheme);
  }

  applyTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('auratask_theme', theme);
    
    if (this.dom.themeBubbles) {
      this.dom.themeBubbles.forEach(bubble => {
        if (bubble.dataset.theme === theme) {
          bubble.classList.add('active');
        } else {
          bubble.classList.remove('active');
        }
      });
    }
  }

  renderGreetingAndDate() {
    const now = new Date();
    const hours = now.getHours();
    let greeting = "Hello, Explorer";
    
    if (hours < 12) greeting = "Good morning, Achiever";
    else if (hours < 18) greeting = "Good afternoon, Builder";
    else greeting = "Good evening, Reviewer";

    this.dom.greeting.textContent = greeting;

    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    this.dom.dateDisplay.textContent = now.toLocaleDateString('en-US', options);
  }

  renderQuote() {
    const randomIndex = Math.floor(Math.random() * this.quotes.length);
    const quote = this.quotes[randomIndex];
    this.dom.quoteText.textContent = `"${quote.text}"`;
    this.dom.quoteAuthor.textContent = `— ${quote.author}`;
  }

  handleAddTask() {
    const title = this.dom.taskTitle.value;
    const category = this.dom.taskCategory.value;
    const priority = this.dom.taskPriority.value;
    const dueDate = this.dom.taskDueDate.value;

    const added = this.tm.addTask(title, priority, category, dueDate);
    if (added) {
      this.showToast("Task added successfully!", "success");
      this.dom.taskForm.reset();
      this.render();
    }
  }

  handleTaskAction(e) {
    const target = e.target;
    
    // Find parent task card ID
    const card = target.closest('.task-card');
    if (!card) return;
    const taskId = card.dataset.id;

    // Toggle Complete
    if (target.closest('.checkbox-container')) {
      const updated = this.tm.toggleTaskComplete(taskId);
      if (updated) {
        this.showToast(
          updated.completed ? "Task marked completed!" : "Task marked active", 
          "info"
        );
        this.render();
      }
    }

    // Toggle Edit Mode
    if (target.closest('.edit-btn')) {
      this.editingTaskId = taskId;
      this.render();
      return;
    }

    // Cancel Edit Mode
    if (target.closest('.cancel-edit-btn')) {
      this.editingTaskId = null;
      this.render();
      return;
    }

    // Save Edit Form
    if (target.closest('.save-edit-btn')) {
      const editTitle = card.querySelector('.task-edit-input').value;
      const editCategory = card.querySelector('.task-edit-category').value;
      const editPriority = card.querySelector('.task-edit-priority').value;
      const editDueDate = card.querySelector('.task-edit-date').value;

      if (!editTitle || !editTitle.trim()) {
        this.showToast("Task title cannot be empty", "error");
        return;
      }

      const updated = this.tm.editTask(taskId, {
        title: editTitle,
        category: editCategory,
        priority: editPriority,
        dueDate: editDueDate
      });

      if (updated) {
        this.showToast("Task updated successfully!", "success");
        this.editingTaskId = null;
        this.render();
      }
      return;
    }

    // Delete Task
    if (target.closest('.delete-btn')) {
      // Add animate out class first
      card.style.transform = 'scale(0.9) translateY(-10px)';
      card.style.opacity = '0';
      
      setTimeout(() => {
        const deleted = this.tm.deleteTask(taskId);
        if (deleted) {
          this.showToast("Task deleted", "error");
          this.render();
        }
      }, 250);
    }
  }

  // Toast System
  showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconName = 'check-circle';
    if (type === 'error') iconName = 'alert-triangle';
    if (type === 'info') iconName = 'info';

    toast.innerHTML = `
      <i data-lucide="${iconName}"></i>
      <div class="toast-content">${message}</div>
      <button class="toast-close" aria-label="Close Toast">
        <i data-lucide="x"></i>
      </button>
    `;

    this.dom.toastContainer.appendChild(toast);
    
    // Initialize icons in toast
    lucide.createIcons();

    // Trigger visual slide-in
    setTimeout(() => toast.classList.add('show'), 50);

    // Auto dismiss after 3 seconds
    const dismissTimer = setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3000);

    // Manual close on click
    toast.querySelector('.toast-close').addEventListener('click', () => {
      clearTimeout(dismissTimer);
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    });
  }

  // Format the due date display nicely (e.g. "Today", "Tomorrow", "Overdue", etc.)
  formatDueDate(dateString, isCompleted) {
    if (!dateString) return "";
    
    const today = new Date();
    today.setHours(0,0,0,0);
    
    const parts = dateString.split('-');
    const dueDate = new Date(parts[0], parts[1] - 1, parts[2]);
    dueDate.setHours(0,0,0,0);
    
    const timeDiff = dueDate.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    // Display names
    let display = "";
    let isOverdue = false;

    if (daysDiff === 0) {
      display = "Today";
    } else if (daysDiff === 1) {
      display = "Tomorrow";
    } else if (daysDiff === -1) {
      display = "Yesterday";
      isOverdue = !isCompleted;
    } else if (daysDiff < -1) {
      display = `${Math.abs(daysDiff)} days ago`;
      isOverdue = !isCompleted;
    } else {
      const options = { month: 'short', day: 'numeric' };
      display = dueDate.toLocaleDateString('en-US', options);
    }

    return { text: display, overdue: isOverdue };
  }

  // Updates counts & radial progress metrics
  updateStats() {
    const stats = this.tm.getStats();
    
    // Numerical stats
    this.dom.statsTotal.textContent = stats.total;
    this.dom.statsCompleted.textContent = stats.completed;
    this.dom.progressPercentage.textContent = `${stats.percentage}%`;

    // Radial ring computation
    // Circumference = 2 * PI * r = 2 * 3.14159 * 50 = 314.16
    const circumference = 314.16;
    const offset = circumference - (stats.percentage / 100) * circumference;
    this.dom.progressBarCircle.style.strokeDashoffset = offset;

    // Filter Chips count badges
    const totalCount = this.tm.tasks.length;
    const activeCount = this.tm.tasks.filter(t => !t.completed).length;
    const completedCount = totalCount - activeCount;

    this.dom.countAll.textContent = totalCount;
    this.dom.countActive.textContent = activeCount;
    this.dom.countCompleted.textContent = completedCount;

    // Clear completed button state
    this.dom.btnClearCompleted.disabled = completedCount === 0;
  }

  // Create Task Card Element
  createTaskCardHTML(task) {
    if (task.id === this.editingTaskId) {
      return `
        <div class="task-card" data-id="${task.id}">
          <form class="task-edit-form" onsubmit="return false;">
            <input type="text" class="task-edit-input" value="${task.title.replace(/"/g, '&quot;')}" required placeholder="Task title">
            <div class="task-edit-grid">
              <select class="task-edit-category">
                <option value="Personal" ${task.category === 'Personal' ? 'selected' : ''}>Personal</option>
                <option value="Work" ${task.category === 'Work' ? 'selected' : ''}>Work</option>
                <option value="Health" ${task.category === 'Health' ? 'selected' : ''}>Health</option>
                <option value="Study" ${task.category === 'Study' ? 'selected' : ''}>Study</option>
                <option value="Finance" ${task.category === 'Finance' ? 'selected' : ''}>Finance</option>
              </select>
              <select class="task-edit-priority">
                <option value="low" ${task.priority === 'low' ? 'selected' : ''}>Low Priority</option>
                <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>Medium Priority</option>
                <option value="high" ${task.priority === 'high' ? 'selected' : ''}>High Priority</option>
              </select>
              <input type="date" class="task-edit-date" value="${task.dueDate || ''}">
            </div>
            <div class="task-edit-buttons">
              <button class="btn btn-secondary cancel-edit-btn" type="button">Cancel</button>
              <button class="btn btn-primary save-edit-btn" type="button">Save</button>
            </div>
          </form>
        </div>
      `;
    }

    const formattedDate = this.formatDueDate(task.dueDate, task.completed);
    const dateClass = formattedDate.overdue ? 'overdue' : '';
    const dateIcon = formattedDate.overdue ? 'alert-circle' : 'calendar';
    
    const categoryClass = `badge-cat-${task.category.toLowerCase()}`;
    const priorityClass = `badge-prio-${task.priority.toLowerCase()}`;
    
    return `
      <div class="task-card ${task.completed ? 'completed' : ''}" data-id="${task.id}">
        <div class="task-card-main">
          <label class="checkbox-container" aria-label="Toggle Complete">
            <input type="checkbox" ${task.completed ? 'checked' : ''}>
            <span class="checkmark"></span>
          </label>
          
          <div class="task-content">
            <h4 class="task-card-title">${task.title}</h4>
          </div>
          
          <div class="task-actions">
            ${!task.completed ? `
              <button class="action-btn edit-btn" aria-label="Edit Task">
                <i data-lucide="edit-3"></i>
              </button>
            ` : ''}
            <button class="action-btn delete-btn" aria-label="Delete Task">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </div>
        
        <div class="task-meta-row">
          <div class="task-badges">
            <span class="badge ${priorityClass}">
              <i data-lucide="flag" style="width: 10px; height: 10px;"></i>
              <span>${task.priority}</span>
            </span>
            <span class="badge ${categoryClass}">
              <span>${task.category}</span>
            </span>
          </div>
          
          ${task.dueDate ? `
            <div class="task-due-badge ${dateClass}">
              <i data-lucide="${dateIcon}"></i>
              <span>${formattedDate.text}</span>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  }

  // Core render method
  render() {
    const searchQuery = this.dom.searchInput.value;
    const sortBy = this.dom.sortSelect.value;
    
    // Get list of tasks matching main criteria
    const filteredTasks = this.tm.getFilteredTasks(this.activeFilter, searchQuery, sortBy);

    // Determine "Today's Focus" vs "Scheduled / General" list
    // Business logic: Today's Focus contains active tasks due today, OR active high-priority tasks
    const todayStr = new Date().toISOString().split('T')[0];
    
    const focusTasks = [];
    const generalTasks = [];

    filteredTasks.forEach(task => {
      if (!task.completed && (task.dueDate === todayStr || task.priority === 'high')) {
        focusTasks.push(task);
      } else {
        generalTasks.push(task);
      }
    });

    // Update Board counters
    this.dom.countFocus.textContent = focusTasks.length;
    this.dom.countGeneral.textContent = generalTasks.length;

    // Render Today's Focus List
    if (focusTasks.length === 0) {
      this.dom.todayFocusList.innerHTML = `
        <div class="empty-state">
          <i data-lucide="check-circle-2"></i>
          <p>No focus tasks for today. Add high priority or today's tasks!</p>
        </div>
      `;
    } else {
      this.dom.todayFocusList.innerHTML = focusTasks.map(t => this.createTaskCardHTML(t)).join('');
    }

    // Render General Scheduled List
    if (generalTasks.length === 0) {
      this.dom.generalTasksList.innerHTML = `
        <div class="empty-state">
          <i data-lucide="calendar-days"></i>
          <p>No other scheduled tasks. Keep up the good work!</p>
        </div>
      `;
    } else {
      this.dom.generalTasksList.innerHTML = generalTasks.map(t => this.createTaskCardHTML(t)).join('');
    }

    // Process Lucide Icons
    lucide.createIcons();

    // Update global statistics
    this.updateStats();
  }
}

// ==========================================================================
// 4. APP BOOTSTRAP
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const manager = new TaskManager();
  new UIController(manager);
});
