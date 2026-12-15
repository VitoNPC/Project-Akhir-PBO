(function () {
  'use strict';

  window.Taskify = window.Taskify || {};

  var CATEGORIES = ['Kerja', 'Pribadi', 'Belajar', 'Belanja'];
  var PRIORITIES = ['Rendah', 'Sedang', 'Tinggi'];
  var PRIORITY_WEIGHT = { Tinggi: 3, Sedang: 2, Rendah: 1 };

  var STATUS_FILTERS = [
    { id: 'all', label: 'Semua Tugas' },
    { id: 'pending', label: 'Belum Selesai' },
    { id: 'completed', label: 'Selesai' },
  ];

  var SORT_OPTIONS = [
    { id: 'deadline-asc', label: 'Deadline (Terdekat)' },
    { id: 'deadline-desc', label: 'Deadline (Terjauh)' },
    { id: 'priority-desc', label: 'Prioritas (Tinggi → Rendah)' },
    { id: 'priority-asc', label: 'Prioritas (Rendah → Tinggi)' },
    { id: 'created-desc', label: 'Dibuat (Terbaru)' },
    { id: 'created-asc', label: 'Dibuat (Terlama)' },
  ];

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'task-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  }

  var state = {
    tasks: [],
    theme: 'dark',
    searchQuery: '',
    statusFilter: 'all',
    categoryFilter: 'all',
    priorityFilter: 'all',
    sortBy: 'deadline-asc',
    showAnalytics: true,
    showFormDescription: false,
    sidebarOpen: false,
    detailTaskId: null,
    editTaskId: null,
    deleteTaskId: null,
    confirmClearAll: false,
    formErrors: {},
    editErrors: {},
  };

  function init() {
    state.tasks = window.Taskify.storage.loadTasks();
    state.theme = window.Taskify.storage.loadTheme();
  }

  function getStats() {
    var total = state.tasks.length;
    var completed = state.tasks.filter(function (t) {
      return t.completed;
    }).length;
    var pending = total - completed;
    var percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    var overdueCount = 0;
    var dueSoonCount = 0;
    var categoryCounts = {};
    CATEGORIES.forEach(function (c) {
      categoryCounts[c] = 0;
    });

    state.tasks.forEach(function (task) {
      if (categoryCounts[task.category] !== undefined) {
        categoryCounts[task.category] += 1;
      }
      if (!task.completed) {
        var dl = window.Taskify.utils.getDeadlineStatus(task.deadline, false);
        if (dl.state === 'overdue') overdueCount += 1;
        if (dl.state === 'soon') dueSoonCount += 1;
      }
    });

    return {
      total: total,
      completed: completed,
      pending: pending,
      percentage: percentage,
      overdueCount: overdueCount,
      dueSoonCount: dueSoonCount,
      categoryCounts: categoryCounts,
    };
  }

  function hasActiveFilters() {
    return (
      state.searchQuery.trim() !== '' ||
      state.statusFilter !== 'all' ||
      state.categoryFilter !== 'all' ||
      state.priorityFilter !== 'all'
    );
  }

  function getFilteredTasks() {
    var parseLocalDate = window.Taskify.utils.parseLocalDate;
    var query = state.searchQuery.trim().toLowerCase();

    var filtered = state.tasks.filter(function (task) {
      if (query) {
        var inTitle = task.title.toLowerCase().indexOf(query) !== -1;
        var inDesc = (task.description || '').toLowerCase().indexOf(query) !== -1;
        if (!inTitle && !inDesc) return false;
      }

      if (state.statusFilter === 'completed' && !task.completed) return false;
      if (state.statusFilter === 'pending' && task.completed) return false;
      if (state.categoryFilter !== 'all' && task.category !== state.categoryFilter) return false;
      if (state.priorityFilter !== 'all' && task.priority !== state.priorityFilter) return false;

      return true;
    });

    return filtered.slice().sort(function (a, b) {
      var dA, dB, pDiff;
      switch (state.sortBy) {
        case 'deadline-asc':
          dA = parseLocalDate(a.deadline) ? parseLocalDate(a.deadline).getTime() : Number.MAX_SAFE_INTEGER;
          dB = parseLocalDate(b.deadline) ? parseLocalDate(b.deadline).getTime() : Number.MAX_SAFE_INTEGER;
          if (dA !== dB) return dA - dB;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

        case 'deadline-desc':
          dA = parseLocalDate(a.deadline) ? parseLocalDate(a.deadline).getTime() : 0;
          dB = parseLocalDate(b.deadline) ? parseLocalDate(b.deadline).getTime() : 0;
          if (dA !== dB) return dB - dA;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

        case 'priority-desc':
          pDiff = (PRIORITY_WEIGHT[b.priority] || 0) - (PRIORITY_WEIGHT[a.priority] || 0);
          if (pDiff !== 0) return pDiff;
          dA = parseLocalDate(a.deadline) ? parseLocalDate(a.deadline).getTime() : Number.MAX_SAFE_INTEGER;
          dB = parseLocalDate(b.deadline) ? parseLocalDate(b.deadline).getTime() : Number.MAX_SAFE_INTEGER;
          return dA - dB;

        case 'priority-asc':
          pDiff = (PRIORITY_WEIGHT[a.priority] || 0) - (PRIORITY_WEIGHT[b.priority] || 0);
          if (pDiff !== 0) return pDiff;
          dA = parseLocalDate(a.deadline) ? parseLocalDate(a.deadline).getTime() : Number.MAX_SAFE_INTEGER;
          dB = parseLocalDate(b.deadline) ? parseLocalDate(b.deadline).getTime() : Number.MAX_SAFE_INTEGER;
          return dA - dB;

        case 'created-asc':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();

        case 'created-desc':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }

  function addTask(payload) {
    var task = {
      id: generateId(),
      title: payload.title.trim(),
      description: (payload.description || '').trim(),
      priority: payload.priority,
      category: payload.category,
      deadline: payload.deadline,
      completed: false,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    state.tasks.unshift(task);
    window.Taskify.storage.saveTasks(state.tasks);
    return task;
  }

  function updateTask(id, updates) {
    state.tasks = state.tasks.map(function (t) {
      if (t.id !== id) return t;
      return Object.assign({}, t, {
        title: updates.title.trim(),
        description: (updates.description || '').trim(),
        priority: updates.priority,
        category: updates.category,
        deadline: updates.deadline,
        updatedAt: new Date().toISOString(),
      });
    });
    window.Taskify.storage.saveTasks(state.tasks);
  }

  function toggleTask(id) {
    var toggled = null;
    state.tasks = state.tasks.map(function (t) {
      if (t.id !== id) return t;
      var nextDone = !t.completed;
      toggled = Object.assign({}, t, {
        completed: nextDone,
        completedAt: nextDone ? new Date().toISOString() : null,
      });
      return toggled;
    });
    window.Taskify.storage.saveTasks(state.tasks);
    return toggled;
  }

  function deleteTask(id) {
    var target = findTask(id);
    state.tasks = state.tasks.filter(function (t) {
      return t.id !== id;
    });
    window.Taskify.storage.saveTasks(state.tasks);
    return target;
  }

  function clearAllTasks() {
    state.tasks = [];
    window.Taskify.storage.clearTasks();
  }

  function findTask(id) {
    return (
      state.tasks.find(function (t) {
        return t.id === id;
      }) || null
    );
  }

  function resetFilters() {
    state.searchQuery = '';
    state.statusFilter = 'all';
    state.categoryFilter = 'all';
    state.priorityFilter = 'all';
    state.sortBy = 'deadline-asc';
  }

  window.Taskify.constants = {
    CATEGORIES: CATEGORIES,
    PRIORITIES: PRIORITIES,
    STATUS_FILTERS: STATUS_FILTERS,
    SORT_OPTIONS: SORT_OPTIONS,
  };

  window.Taskify.store = {
    state: state,
    init: init,
    getStats: getStats,
    hasActiveFilters: hasActiveFilters,
    getFilteredTasks: getFilteredTasks,
    addTask: addTask,
    updateTask: updateTask,
    toggleTask: toggleTask,
    deleteTask: deleteTask,
    clearAllTasks: clearAllTasks,
    findTask: findTask,
    resetFilters: resetFilters,
  };
})();
