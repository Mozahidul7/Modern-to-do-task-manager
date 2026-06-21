// State
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';
let editingTaskId = null;

// DOM Elements
const taskForm = document.getElementById('add-task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const searchInput = document.getElementById('search-input');
const filterBtns = document.querySelectorAll('.filter-btn');
const emptyState = document.getElementById('empty-state');
const currentDate = document.getElementById('current-date');

// Stats Elements
const totalTasksEl = document.getElementById('total-tasks');
const completedTasksEl = document.getElementById('completed-tasks');
const pendingTasksEl = document.getElementById('pending-tasks');

// Modal Elements
const editModal = document.getElementById('edit-modal');
const editInput = document.getElementById('edit-input');
const saveEditBtn = document.getElementById('save-edit');
const cancelEditBtn = document.getElementById('cancel-edit');

// Initialize
const init = () => {
    // Set current date
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    currentDate.textContent = new Date().toLocaleDateString('en-US', options);
    
    renderTasks();
};

// Save to Local Storage
const saveTasks = () => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    updateStats();
};

// Update Statistics
const updateStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    totalTasksEl.textContent = total;
    completedTasksEl.textContent = completed;
    pendingTasksEl.textContent = pending;
};

// Render Tasks
const renderTasks = (searchQuery = '') => {
    taskList.innerHTML = '';
    
    // Filter by tab
    let filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true;
    });

    // Filter by search
    if (searchQuery) {
        filteredTasks = filteredTasks.filter(task => 
            task.text.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }

    // Empty state logic
    if (filteredTasks.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.setAttribute('data-id', task.id);
            
            li.innerHTML = `
                <div class="task-content">
                    <div class="checkbox" aria-label="Toggle completion">
                        <i class="fas fa-check"></i>
                    </div>
                    <span class="task-text">${escapeHTML(task.text)}</span>
                </div>
                <div class="task-actions">
                    <button class="action-btn edit-btn" aria-label="Edit task">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button class="action-btn delete-btn" aria-label="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            
            taskList.appendChild(li);
        });
    }
    
    updateStats();
};

// Add Task
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    
    if (text) {
        const newTask = {
            id: Date.now().toString(),
            text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.unshift(newTask);
        saveTasks();
        
        taskInput.value = '';
        renderTasks(searchInput.value);
    }
});

// Event Delegation for Checkbox, Edit, Delete
taskList.addEventListener('click', (e) => {
    const taskItem = e.target.closest('.task-item');
    if (!taskItem) return;
    
    const id = taskItem.getAttribute('data-id');
    
    // Toggle Completion
    if (e.target.closest('.checkbox')) {
        tasks = tasks.map(task => 
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveTasks();
        renderTasks(searchInput.value);
    }
    
    // Delete Task
    if (e.target.closest('.delete-btn')) {
        taskItem.style.animation = 'slideIn 0.3s ease reverse forwards';
        setTimeout(() => {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            renderTasks(searchInput.value);
        }, 300);
    }
    
    // Edit Task (Open Modal)
    if (e.target.closest('.edit-btn')) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            editingTaskId = id;
            editInput.value = task.text;
            editModal.classList.remove('hidden');
            editInput.focus();
        }
    }
});

// Modal Actions (Save & Cancel)
const closeModal = () => {
    editModal.classList.add('hidden');
    editingTaskId = null;
    editInput.value = '';
};

cancelEditBtn.addEventListener('click', closeModal);

saveEditBtn.addEventListener('click', () => {
    const newText = editInput.value.trim();
    if (newText && editingTaskId) {
        tasks = tasks.map(task => 
            task.id === editingTaskId ? { ...task, text: newText } : task
        );
        saveTasks();
        renderTasks(searchInput.value);
        closeModal();
    }
});

editInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        saveEditBtn.click();
    }
});

// Search Tasks
searchInput.addEventListener('input', (e) => {
    renderTasks(e.target.value);
});

// Filter Tasks
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all
        filterBtns.forEach(b => b.classList.remove('active'));
        // Add active to clicked
        btn.classList.add('active');
        
        currentFilter = btn.getAttribute('data-filter');
        renderTasks(searchInput.value);
    });
});

// Utility to prevent XSS
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

// Boot up
init();
