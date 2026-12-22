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

  function generateId(prefix) {
    var p = prefix || 'task';
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return p + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  }

  /**
   * Lightweight deterministic hash (safe over file:// without crypto.subtle).
   */
  function hashPassword(raw) {
    var str = 'taskify_salt_2026:' + String(raw);
    var h1 = 0x811c9dc5;
    var h2 = 0x9e3779b9;
    for (var i = 0; i < str.length; i += 1) {
      var c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= c + i;
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return (h1 >>> 0).toString(16) + '-' + (h2 >>> 0).toString(16);
  }

  var state = {
    currentUser: null,
    authTab: 'login', // 'login' | 'register'
    authError: '',
    authSuccess: '',
    showLoginPassword: false,
    showRegPassword: false,
    showRegConfirm: false,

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

  function getActiveUserId() {
    return state.currentUser ? state.currentUser.id : null;
  }

  function init() {
    var storage = window.Taskify.storage;
    state.theme = storage.loadTheme();

    var session = storage.loadSession();
    if (session && session.userId) {
      var users = storage.loadUsers();
      var found = users.find(function (u) {
        return u.id === session.userId;
      });
      if (found) {
        state.currentUser = {
          id: found.id,
          name: found.name,
          email: found.email,
        };
        state.tasks = storage.loadTasks(found.id);
        return;
      }
      storage.clearSession();
    }

    state.currentUser = null;
    state.tasks = [];
  }

  function registerUser(payload) {
    var storage = window.Taskify.storage;
    var utils = window.Taskify.utils;

    var name = (payload.name || '').trim();
    var email = (payload.email || '').trim().toLowerCase();
    var password = payload.password || '';
    var confirmPassword = payload.confirmPassword || '';

    if (name.length < 2) {
      return { ok: false, error: 'Nama lengkap minimal 2 karakter.' };
    }
    if (!utils.isValidEmail(email)) {
      return { ok: false, error: 'Format email tidak valid.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Kata sandi minimal 6 karakter.' };
    }
    if (password !== confirmPassword) {
      return { ok: false, error: 'Konfirmasi kata sandi tidak cocok.' };
    }

    var users = storage.loadUsers();
    var exists = users.some(function (u) {
      return u.email.toLowerCase() === email;
    });
    if (exists) {
      return {
        ok: false,
        error: 'Email sudah terdaftar. Silakan masuk menggunakan akun tersebut.',
      };
    }

    var newUser = {
      id: generateId('usr'),
      name: name,
      email: email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    storage.saveUsers(users);

    state.currentUser = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
    };
    state.tasks = storage.loadTasks(newUser.id);
    storage.saveSession({ userId: newUser.id }, true);
    resetFilters();

    return { ok: true, user: state.currentUser };
  }

  function loginUser(payload) {
    var storage = window.Taskify.storage;
    var utils = window.Taskify.utils;

    var email = (payload.email || '').trim().toLowerCase();
    var password = payload.password || '';
    var remember = Boolean(payload.remember);

    if (!utils.isValidEmail(email)) {
      return { ok: false, error: 'Masukkan alamat email yang valid.' };
    }
    if (!password) {
      return { ok: false, error: 'Kata sandi tidak boleh kosong.' };
    }

    var users = storage.loadUsers();
    var user = users.find(function (u) {
      return u.email.toLowerCase() === email;
    });

    if (!user || user.passwordHash !== hashPassword(password)) {
      return { ok: false, error: 'Email atau kata sandi salah.' };
    }

    state.currentUser = {
      id: user.id,
      name: user.name,
      email: user.email,
    };
    state.tasks = storage.loadTasks(user.id);
    storage.saveSession({ userId: user.id }, remember);
    resetFilters();

    return { ok: true, user: state.currentUser };
  }

  function loginDemoUser() {
    var storage = window.Taskify.storage;
    var demoEmail = 'demo@taskify.id';
    var users = storage.loadUsers();
    var demoUser = users.find(function (u) {
      return u.email === demoEmail;
    });

    if (!demoUser) {
      demoUser = {
        id: 'usr-demo-taskify',
        name: 'Pengguna Demo',
        email: demoEmail,
        passwordHash: hashPassword('demo123'),
        createdAt: new Date().toISOString(),
      };
      users.push(demoUser);
      storage.saveUsers(users);
    }

    state.currentUser = {
      id: demoUser.id,
      name: demoUser.name,
      email: demoUser.email,
    };
    state.tasks = storage.loadTasks(demoUser.id);
    storage.saveSession({ userId: demoUser.id }, true);
    resetFilters();

    return { ok: true, user: state.currentUser };
  }

  function logoutUser() {
    window.Taskify.storage.clearSession();
    state.currentUser = null;
    state.tasks = [];
    state.detailTaskId = null;
    state.editTaskId = null;
    state.deleteTaskId = null;
    state.confirmClearAll = false;
    state.sidebarOpen = false;
    state.authTab = 'login';
    state.authError = '';
    state.authSuccess = 'Anda telah keluar dari sesi akun.';
    resetFilters();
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
      id: generateId('task'),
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
    window.Taskify.storage.saveTasks(state.tasks, getActiveUserId());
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
    window.Taskify.storage.saveTasks(state.tasks, getActiveUserId());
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
    window.Taskify.storage.saveTasks(state.tasks, getActiveUserId());
    return toggled;
  }

  function deleteTask(id) {
    var target = findTask(id);
    state.tasks = state.tasks.filter(function (t) {
      return t.id !== id;
    });
    window.Taskify.storage.saveTasks(state.tasks, getActiveUserId());
    return target;
  }

  function clearAllTasks() {
    state.tasks = [];
    window.Taskify.storage.clearTasks(getActiveUserId());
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

  window.Taskify.auth = {
    register: registerUser,
    login: loginUser,
    loginDemo: loginDemoUser,
    logout: logoutUser,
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
