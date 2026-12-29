(function () {
  'use strict';

  window.Taskify = window.Taskify || {};

  var CATEGORIES = ['Kerja', 'Pribadi', 'Belajar', 'Belanja'];
  var PRIORITIES = ['Rendah', 'Sedang', 'Tinggi'];
  var PRIORITY_WEIGHT = { Tinggi: 3, Sedang: 2, Rendah: 1 };

  var STATUS_FILTERS = [
    { id: 'all', label: 'Semua Tugas' },
    { id: 'pending', label: 'Belum Selesai' },
    { id: 'overdue', label: 'Terlambat' },
    { id: 'due-soon', label: 'Segera Jatuh Tempo' },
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
    currentUser: null,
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
    confirmClearCompleted: false,
    formErrors: {},
    editErrors: {},
    lastDeletedTask: null,
    lastDeletedIndex: -1,
    lastSaveOk: true,
  };

  function getActiveUserId() {
    return state.currentUser ? state.currentUser.userId : null;
  }

  function persistTasks() {
    var ok = window.Taskify.storage.saveTasks(state.tasks, getActiveUserId());
    state.lastSaveOk = ok;
    return ok;
  }

  function init() {
    var storage = window.Taskify.storage;
    var prefs = storage.loadPrefs();
    state.theme = storage.loadTheme();
    state.showAnalytics = prefs.showAnalytics;
    state.currentUser = window.Taskify.auth ? window.Taskify.auth.getSession() : null;
    state.tasks = state.currentUser
      ? storage.loadTasks(state.currentUser.userId)
      : [];
  }

  function setUser(session) {
    state.currentUser = session || null;
    state.detailTaskId = null;
    state.editTaskId = null;
    state.deleteTaskId = null;
    state.confirmClearAll = false;
    state.confirmClearCompleted = false;
    state.sidebarOpen = false;
    state.formErrors = {};
    state.editErrors = {};
    state.lastDeletedTask = null;
    state.lastDeletedIndex = -1;
    resetFilters();
    state.tasks = state.currentUser
      ? window.Taskify.storage.loadTasks(state.currentUser.userId)
      : [];
  }

  function getStats() {
    var utils = window.Taskify.utils;
    var total = state.tasks.length;
    var completed = 0;
    var overdueCount = 0;
    var dueSoonCount = 0;
    var highPriorityPending = 0;
    var categoryCounts = {};
    var categoryCompleted = {};

    CATEGORIES.forEach(function (c) {
      categoryCounts[c] = 0;
      categoryCompleted[c] = 0;
    });

    state.tasks.forEach(function (task) {
      if (categoryCounts[task.category] !== undefined) {
        categoryCounts[task.category] += 1;
        if (task.completed) {
          categoryCompleted[task.category] += 1;
        }
      }

      if (task.completed) {
        completed += 1;
      } else {
        if (task.priority === 'Tinggi') {
          highPriorityPending += 1;
        }
        var dl = utils.getDeadlineStatus(task.deadline, false);
        if (dl.state === 'overdue') overdueCount += 1;
        if (dl.state === 'soon') dueSoonCount += 1;
      }
    });

    var pending = total - completed;
    var percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    return {
      total: total,
      completed: completed,
      pending: pending,
      percentage: percentage,
      overdueCount: overdueCount,
      dueSoonCount: dueSoonCount,
      highPriorityPending: highPriorityPending,
      categoryCounts: categoryCounts,
      categoryCompleted: categoryCompleted,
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

  function matchesCurrentFilters(task) {
    var query = state.searchQuery.trim().toLowerCase();
    if (query) {
      var inTitle = task.title.toLowerCase().indexOf(query) !== -1;
      var inDesc = (task.description || '').toLowerCase().indexOf(query) !== -1;
      if (!inTitle && !inDesc) return false;
    }

    if (state.statusFilter === 'completed' && !task.completed) return false;
    if (state.statusFilter === 'pending' && task.completed) return false;
    if (state.statusFilter === 'overdue') {
      if (task.completed) return false;
      if (window.Taskify.utils.getDeadlineStatus(task.deadline, false).state !== 'overdue') {
        return false;
      }
    }
    if (state.statusFilter === 'due-soon') {
      if (task.completed) return false;
      if (window.Taskify.utils.getDeadlineStatus(task.deadline, false).state !== 'soon') {
        return false;
      }
    }

    if (state.categoryFilter !== 'all' && task.category !== state.categoryFilter) return false;
    if (state.priorityFilter !== 'all' && task.priority !== state.priorityFilter) return false;

    return true;
  }

  function getFilteredTasks() {
    var parseLocalDate = window.Taskify.utils.parseLocalDate;
    var filtered = state.tasks.filter(matchesCurrentFilters);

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
    persistTasks();
    return task;
  }

  function updateTask(id, updates) {
    var updated = null;
    state.tasks = state.tasks.map(function (t) {
      if (t.id !== id) return t;
      var nextCompleted =
        typeof updates.completed === 'boolean' ? updates.completed : t.completed;
      var nextCompletedAt = t.completedAt;
      if (nextCompleted && !t.completed) {
        nextCompletedAt = new Date().toISOString();
      } else if (!nextCompleted) {
        nextCompletedAt = null;
      }

      updated = Object.assign({}, t, {
        title: updates.title.trim(),
        description: (updates.description || '').trim(),
        priority: updates.priority,
        category: updates.category,
        deadline: updates.deadline,
        completed: nextCompleted,
        completedAt: nextCompletedAt,
        updatedAt: new Date().toISOString(),
      });
      return updated;
    });
    persistTasks();
    return updated;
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
    persistTasks();
    return toggled;
  }

  function deleteTask(id) {
    var index = state.tasks.findIndex(function (t) {
      return t.id === id;
    });
    if (index === -1) return null;
    var target = state.tasks[index];
    state.lastDeletedTask = Object.assign({}, target);
    state.lastDeletedIndex = index;
    state.tasks.splice(index, 1);
    persistTasks();
    return target;
  }

  function restoreLastDeletedTask() {
    if (!state.lastDeletedTask) return null;
    var exists = state.tasks.some(function (t) {
      return t.id === state.lastDeletedTask.id;
    });
    var restored = state.lastDeletedTask;
    if (!exists) {
      var targetIdx =
        state.lastDeletedIndex >= 0 && state.lastDeletedIndex <= state.tasks.length
          ? state.lastDeletedIndex
          : 0;
      state.tasks.splice(targetIdx, 0, restored);
      persistTasks();
    }
    state.lastDeletedTask = null;
    state.lastDeletedIndex = -1;
    return restored;
  }

  function clearCompletedTasks() {
    var removedCount = 0;
    state.tasks = state.tasks.filter(function (t) {
      if (t.completed) {
        removedCount += 1;
        return false;
      }
      return true;
    });
    persistTasks();
    return removedCount;
  }

  function clearAllTasks() {
    state.tasks = [];
    state.lastDeletedTask = null;
    state.lastDeletedIndex = -1;
    var ok = window.Taskify.storage.clearTasks(getActiveUserId());
    state.lastSaveOk = ok;
    return ok;
  }

  function loadSampleTasks() {
    var utils = window.Taskify.utils;
    var now = new Date();

    function isoDaysAgo(days) {
      var d = new Date(now);
      d.setDate(d.getDate() - days);
      return d.toISOString();
    }

    var samples = [
      {
        id: generateId(),
        title: 'Finalisasi diagram UML & dokumentasi PBO',
        description:
          'Lengkapi class diagram, sequence diagram, serta jelaskan penerapan enkapsulasi dan modularisasi di laporan akhir.',
        priority: 'Tinggi',
        category: 'Belajar',
        deadline: utils.getOffsetDateString(-1, now),
        completed: false,
        createdAt: isoDaysAgo(4),
        completedAt: null,
      },
      {
        id: generateId(),
        title: 'Presentasi progres sprint bersama tim',
        description:
          'Siapkan ringkasan fitur login lokal, analitik mingguan, dan demo ekspor/impor backup JSON.',
        priority: 'Tinggi',
        category: 'Kerja',
        deadline: utils.getOffsetDateString(0, now),
        completed: false,
        createdAt: isoDaysAgo(2),
        completedAt: null,
      },
      {
        id: generateId(),
        title: 'Belanja kebutuhan mingguan & alat tulis',
        description: 'Beli buku catatan grid, pulpen gel hitam, kopi bubuk, dan buah segar.',
        priority: 'Rendah',
        category: 'Belanja',
        deadline: utils.getOffsetDateString(2, now),
        completed: false,
        createdAt: isoDaysAgo(1),
        completedAt: null,
      },
      {
        id: generateId(),
        title: 'Latihan olahraga ringan 30 menit',
        description: 'Jogging santai sore hari atau peregangan di rumah untuk menjaga fokus belajar.',
        priority: 'Sedang',
        category: 'Pribadi',
        deadline: utils.getOffsetDateString(4, now),
        completed: false,
        createdAt: isoDaysAgo(0),
        completedAt: null,
      },
      {
        id: generateId(),
        title: 'Review materi desain UI responsif & aksesibilitas',
        description: 'Pastikan kontras warna dark/light mode memenuhi standar dan navigasi keyboard berjalan lancar.',
        priority: 'Sedang',
        category: 'Belajar',
        deadline: utils.getOffsetDateString(-2, now),
        completed: true,
        createdAt: isoDaysAgo(5),
        completedAt: isoDaysAgo(1),
      },
      {
        id: generateId(),
        title: 'Rapikan struktur folder & cadangkan kode proyek',
        description: 'Simpan backup proyek ke arsip lokal dan perbarui panduan instalasi di README.',
        priority: 'Sedang',
        category: 'Kerja',
        deadline: utils.getOffsetDateString(0, now),
        completed: true,
        createdAt: isoDaysAgo(3),
        completedAt: isoDaysAgo(0),
      },
    ];

    state.tasks = samples.concat(state.tasks);
    persistTasks();
    return samples.length;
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

  function savePrefs() {
    window.Taskify.storage.savePrefs({
      showAnalytics: state.showAnalytics,
    });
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
    setUser: setUser,
    getStats: getStats,
    hasActiveFilters: hasActiveFilters,
    matchesCurrentFilters: matchesCurrentFilters,
    getFilteredTasks: getFilteredTasks,
    addTask: addTask,
    updateTask: updateTask,
    toggleTask: toggleTask,
    deleteTask: deleteTask,
    restoreLastDeletedTask: restoreLastDeletedTask,
    clearCompletedTasks: clearCompletedTasks,
    clearAllTasks: clearAllTasks,
    loadSampleTasks: loadSampleTasks,
    findTask: findTask,
    resetFilters: resetFilters,
    savePrefs: savePrefs,
  };
})();
