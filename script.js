document.addEventListener('DOMContentLoaded', () => {
    const todoInput = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');
    const itemsLeft = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    // Modal elements
    const editModal = document.getElementById('edit-modal');
    const editInput = document.getElementById('edit-input');
    const saveEditBtn = document.getElementById('save-edit');
    const cancelEditBtn = document.getElementById('cancel-edit');

    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';
    let editingId = null;

    // Functions
    const saveToLocalStorage = () => {
        localStorage.setItem('todos', JSON.stringify(todos));
    };

    const updateStats = () => {
        const leftCount = todos.filter(t => !t.completed).length;
        itemsLeft.textContent = `${leftCount} item${leftCount !== 1 ? 's' : ''} left`;
    };

    const render = () => {
        todoList.innerHTML = '';
        
        const filteredTodos = todos.filter(todo => {
            if (currentFilter === 'active') return !todo.completed;
            if (currentFilter === 'completed') return todo.completed;
            return true;
        });

        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.innerHTML = `
                <div class="checkbox" onclick="toggleTodo(${todo.id})">
                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </div>
                <span class="task-text" onclick="toggleTodo(${todo.id})">${todo.text}</span>
                <div class="actions">
                    <button class="action-btn edit-btn" onclick="openEditModal(${todo.id})" aria-label="Edit">
                        <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button class="action-btn delete-btn" onclick="deleteTodo(${todo.id})" aria-label="Delete">
                        <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                </div>
            `;
            todoList.appendChild(li);
        });

        updateStats();
    };

    const addTodo = () => {
        const text = todoInput.value.trim();
        if (text) {
            const newTodo = {
                id: Date.now(),
                text,
                completed: false
            };
            todos.push(newTodo);
            todoInput.value = '';
            saveToLocalStorage();
            render();
        }
    };

    window.toggleTodo = (id) => {
        todos = todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
        saveToLocalStorage();
        render();
    };

    window.deleteTodo = (id) => {
        todos = todos.filter(t => t.id !== id);
        saveToLocalStorage();
        render();
    };

    window.openEditModal = (id) => {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            editingId = id;
            editInput.value = todo.text;
            editModal.classList.add('active');
            editInput.focus();
        }
    };

    const closeEditModal = () => {
        editModal.classList.remove('active');
        editingId = null;
    };

    const saveEdit = () => {
        const text = editInput.value.trim();
        if (text && editingId) {
            todos = todos.map(t => t.id === editingId ? { ...t, text } : t);
            saveToLocalStorage();
            render();
            closeEditModal();
        }
    };

    // Event Listeners
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    clearCompletedBtn.addEventListener('click', () => {
        todos = todos.filter(t => !t.completed);
        saveToLocalStorage();
        render();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            render();
        });
    });

    saveEditBtn.addEventListener('click', saveEdit);
    cancelEditBtn.addEventListener('click', closeEditModal);
    editInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') saveEdit();
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target === editModal) closeEditModal();
    });

    // Initial render
    render();
});
