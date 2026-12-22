(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var store = window.Taskify.store;
    var auth = window.Taskify.auth;
    var ui = window.Taskify.ui;
    var utils = window.Taskify.utils;
    var storage = window.Taskify.storage;

    store.init();

    function applyThemeClass() {
      if (store.state.theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      storage.saveTheme(store.state.theme);
    }

    applyThemeClass();
    ui.renderAll();

    // Global delegated click handling
    document.addEventListener('click', function (e) {
      var actionTarget = e.target.closest('[data-action]');
      if (!actionTarget) {
        if (e.target.id === 'sidebar-backdrop') {
          store.state.sidebarOpen = false;
          ui.renderSidebar();
        }
        return;
      }

      var action = actionTarget.getAttribute('data-action');
      var id = actionTarget.getAttribute('data-id');

      switch (action) {
        // ---- Authentication Actions ----
        case 'switch-auth-tab':
          store.state.authTab = actionTarget.getAttribute('data-tab') || 'login';
          store.state.authError = '';
          store.state.authSuccess = '';
          ui.renderAuthView();
          break;

        case 'toggle-login-pw':
          store.state.showLoginPassword = !store.state.showLoginPassword;
          ui.renderAuthView();
          break;

        case 'toggle-reg-pw':
          store.state.showRegPassword = !store.state.showRegPassword;
          ui.renderAuthView();
          break;

        case 'toggle-reg-confirm':
          store.state.showRegConfirm = !store.state.showRegConfirm;
          ui.renderAuthView();
          break;

        case 'login-demo': {
          var demoRes = auth.loginDemo();
          if (demoRes.ok) {
            store.state.authError = '';
            store.state.authSuccess = '';
            ui.renderAll();
            ui.showToast(
              'success',
              'Berhasil Masuk!',
              'Selamat datang, ' + demoRes.user.name + '.'
            );
          }
          break;
        }

        case 'logout':
          auth.logout();
          ui.renderAll();
          ui.showToast(
            'info',
            'Berhasil Keluar',
            'Sesi akun Anda telah ditutup dengan aman.'
          );
          break;

        // ---- Sidebar & Theme Actions ----
        case 'open-sidebar':
          store.state.sidebarOpen = true;
          ui.renderSidebar();
          break;

        case 'close-sidebar':
          store.state.sidebarOpen = false;
          ui.renderSidebar();
          break;

        case 'filter-status':
          store.state.statusFilter = actionTarget.getAttribute('data-status') || 'all';
          store.state.sidebarOpen = false;
          ui.renderSidebar();
          ui.renderSearchBar();
          ui.renderTaskList();
          break;

        case 'filter-category': {
          var clickedCat = actionTarget.getAttribute('data-category');
          store.state.categoryFilter =
            store.state.categoryFilter === clickedCat ? 'all' : clickedCat;
          store.state.sidebarOpen = false;
          ui.renderSidebar();
          ui.renderSearchBar();
          ui.renderTaskList();
          break;
        }

        case 'reset-category':
          store.state.categoryFilter = 'all';
          ui.renderSidebar();
          ui.renderSearchBar();
          ui.renderTaskList();
          break;

        case 'toggle-theme':
          store.state.theme = store.state.theme === 'dark' ? 'light' : 'dark';
          applyThemeClass();
          if (store.state.currentUser) {
            ui.renderSidebar();
          } else {
            ui.renderAuthView();
          }
          ui.showToast(
            'info',
            store.state.theme === 'dark'
              ? 'Dark Mode Diaktifkan'
              : 'Light Mode Diaktifkan',
            'Preferensi tampilan Anda telah disimpan.'
          );
          break;

        case 'toggle-analytics':
          store.state.showAnalytics = !store.state.showAnalytics;
          ui.renderHeader();
          ui.renderAnalytics();
          break;

        case 'reset-filters':
          store.resetFilters();
          ui.renderSidebar();
          ui.renderSearchBar();
          ui.renderTaskList();
          break;

        // ---- Task CRUD Actions ----
        case 'toggle-task': {
          var toggled = store.toggleTask(id);
          ui.renderSidebar();
          ui.renderHeader();
          ui.renderAnalytics();
          ui.renderTaskList();
          ui.updateSearchSummaryOnly();
          if (toggled) {
            ui.showToast(
              'success',
              toggled.completed ? 'Tugas Selesai!' : 'Tugas Dikembalikan',
              toggled.completed
                ? '"' + toggled.title + '" telah ditandai selesai.'
                : '"' + toggled.title + '" ditandai belum selesai.'
            );
          }
          break;
        }

        case 'view-task':
          store.state.detailTaskId = id;
          ui.renderModals();
          break;

        case 'edit-task':
          store.state.editErrors = {};
          store.state.editTaskId = id;
          ui.renderModals();
          break;

        case 'delete-task':
          store.state.deleteTaskId = id;
          ui.renderModals();
          break;

        case 'detail-toggle': {
          var toggledFromModal = store.toggleTask(id);
          store.state.detailTaskId = null;
          ui.renderSidebar();
          ui.renderHeader();
          ui.renderAnalytics();
          ui.renderTaskList();
          ui.updateSearchSummaryOnly();
          ui.renderModals();
          if (toggledFromModal) {
            ui.showToast(
              'success',
              toggledFromModal.completed ? 'Tugas Selesai!' : 'Tugas Dikembalikan',
              toggledFromModal.completed
                ? '"' + toggledFromModal.title + '" telah ditandai selesai.'
                : '"' + toggledFromModal.title + '" ditandai belum selesai.'
            );
          }
          break;
        }

        case 'detail-edit':
          store.state.detailTaskId = null;
          store.state.editErrors = {};
          store.state.editTaskId = id;
          ui.renderModals();
          break;

        case 'confirm-delete-task': {
          var deleted = store.deleteTask(store.state.deleteTaskId);
          store.state.deleteTaskId = null;
          ui.renderSidebar();
          ui.renderHeader();
          ui.renderAnalytics();
          ui.renderTaskList();
          ui.updateSearchSummaryOnly();
          ui.renderModals();
          if (deleted) {
            ui.showToast(
              'danger',
              'Tugas Dihapus',
              '"' + deleted.title + '" telah dihapus permanen.'
            );
          }
          break;
        }

        case 'request-clear-all':
          store.state.confirmClearAll = true;
          store.state.sidebarOpen = false;
          ui.renderSidebar();
          ui.renderModals();
          break;

        case 'confirm-clear-all':
          store.clearAllTasks();
          store.state.confirmClearAll = false;
          store.resetFilters();
          ui.renderAll();
          ui.showToast(
            'danger',
            'Semua Data Dihapus',
            'Seluruh daftar tugas pada akun ini telah dibersihkan.'
          );
          break;

        case 'close-modal':
          if (
            actionTarget.classList.contains('modal-overlay') &&
            e.target !== actionTarget
          ) {
            return;
          }
          store.state.detailTaskId = null;
          store.state.editTaskId = null;
          store.state.deleteTaskId = null;
          store.state.confirmClearAll = false;
          store.state.editErrors = {};
          ui.renderModals();
          break;
      }
    });

    // Auth View Form Submissions & Live Password Strength
    var authSection = document.getElementById('auth-view');

    authSection.addEventListener('submit', function (e) {
      if (e.target.id === 'login-form') {
        e.preventDefault();
        var email = document.getElementById('login-email').value;
        var password = document.getElementById('login-password').value;
        var remember = document.getElementById('login-remember').checked;

        var res = auth.login({
          email: email,
          password: password,
          remember: remember,
        });

        if (!res.ok) {
          store.state.authError = res.error;
          store.state.authSuccess = '';
          ui.renderAuthView();
          return;
        }

        store.state.authError = '';
        store.state.authSuccess = '';
        ui.renderAll();
        ui.showToast(
          'success',
          'Berhasil Masuk!',
          'Selamat datang kembali, ' + res.user.name + '.'
        );
      } else if (e.target.id === 'register-form') {
        e.preventDefault();
        var regName = document.getElementById('reg-name').value;
        var regEmail = document.getElementById('reg-email').value;
        var regPass = document.getElementById('reg-password').value;
        var regConfirm = document.getElementById('reg-confirm').value;

        var regRes = auth.register({
          name: regName,
          email: regEmail,
          password: regPass,
          confirmPassword: regConfirm,
        });

        if (!regRes.ok) {
          store.state.authError = regRes.error;
          store.state.authSuccess = '';
          ui.renderAuthView();
          return;
        }

        store.state.authError = '';
        store.state.authSuccess = '';
        ui.renderAll();
        ui.showToast(
          'success',
          'Akun Berhasil Dibuat!',
          'Selamat datang di Taskify, ' + regRes.user.name + '.'
        );
      }
    });

    authSection.addEventListener('input', function (e) {
      if (e.target.id === 'reg-password') {
        ui.updatePasswordStrengthUI(e.target.value);
      }
    });

    // Toggle Description button in Add Task Form
    document.getElementById('task-form-section').addEventListener('click', function (e) {
      if (e.target.closest('#toggle-desc-btn')) {
        store.state.showFormDescription = !store.state.showFormDescription;
        ui.renderTaskForm();
      }
    });

    // Add Task Form Submission
    document.getElementById('task-form-section').addEventListener('submit', function (e) {
      if (e.target.id !== 'add-task-form') return;
      e.preventDefault();

      var title = document.getElementById('task-title-input').value;
      var priority = document.getElementById('task-priority-select').value;
      var category = document.getElementById('task-category-select').value;
      var deadline = document.getElementById('task-deadline-input').value;
      var descEl = document.getElementById('task-description-input');
      var description = descEl ? descEl.value : '';

      var errors = {};
      if (!title.trim()) errors.title = 'Nama tugas tidak boleh kosong.';
      if (!category) errors.category = 'Kategori wajib dipilih.';
      if (!utils.isValidDateString(deadline)) {
        errors.deadline = 'Deadline harus berupa tanggal yang valid.';
      }

      if (Object.keys(errors).length > 0) {
        store.state.formErrors = errors;
        ui.renderTaskForm();
        return;
      }

      var created = store.addTask({
        title: title,
        description: description,
        priority: priority,
        category: category,
        deadline: deadline,
      });

      store.state.formErrors = {};
      store.state.showFormDescription = false;

      document.getElementById('task-title-input').value = '';
      document.getElementById('task-priority-select').value = 'Sedang';
      document.getElementById('task-category-select').value = '';
      document.getElementById('task-deadline-input').value = utils.getTodayDateString();
      if (descEl) descEl.value = '';

      ui.renderSidebar();
      ui.renderHeader();
      ui.renderAnalytics();
      ui.renderTaskForm();
      ui.renderTaskList();
      ui.updateSearchSummaryOnly();

      ui.showToast(
        'success',
        'Tugas Ditambahkan',
        '"' + created.title + '" berhasil masuk ke daftar tugas.'
      );
    });

    // Clear inline validation error when editing Add Form fields
    document.getElementById('task-form-section').addEventListener('input', function (e) {
      var targetId = e.target.id;
      var errKey =
        targetId === 'task-title-input'
          ? 'title'
          : targetId === 'task-category-select'
            ? 'category'
            : targetId === 'task-deadline-input'
              ? 'deadline'
              : null;

      if (errKey && store.state.formErrors[errKey]) {
        delete store.state.formErrors[errKey];
        e.target.classList.remove('has-error');
        var errMsg = e.target.parentNode.querySelector('.field-error');
        if (errMsg) errMsg.remove();
      }
    });

    // Search Bar Input (keeps input focus intact)
    var searchSection = document.getElementById('search-bar-section');

    searchSection.addEventListener('input', function (e) {
      if (e.target.id === 'search-input') {
        store.state.searchQuery = e.target.value;
        ui.renderTaskList();
        ui.updateSearchSummaryOnly();

        var wrap = e.target.parentNode;
        var clearBtn = document.getElementById('clear-search-btn');
        if (store.state.searchQuery && !clearBtn) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.id = 'clear-search-btn';
          btn.className = 'search-clear-btn';
          btn.setAttribute('aria-label', 'Hapus pencarian');
          btn.innerHTML = window.Taskify.icon('x', 14);
          wrap.appendChild(btn);
        } else if (!store.state.searchQuery && clearBtn) {
          clearBtn.remove();
        }
      }
    });

    searchSection.addEventListener('click', function (e) {
      if (e.target.closest('#clear-search-btn')) {
        store.state.searchQuery = '';
        ui.renderSearchBar();
        ui.renderTaskList();
        var input = document.getElementById('search-input');
        if (input) input.focus();
      }
    });

    searchSection.addEventListener('change', function (e) {
      switch (e.target.id) {
        case 'filter-category':
          store.state.categoryFilter = e.target.value;
          ui.renderSidebar();
          ui.renderTaskList();
          ui.updateSearchSummaryOnly();
          break;
        case 'filter-priority':
          store.state.priorityFilter = e.target.value;
          ui.renderTaskList();
          ui.updateSearchSummaryOnly();
          break;
        case 'filter-status':
          store.state.statusFilter = e.target.value;
          ui.renderSidebar();
          ui.renderTaskList();
          ui.updateSearchSummaryOnly();
          break;
        case 'sort-select':
          store.state.sortBy = e.target.value;
          ui.renderTaskList();
          break;
      }
    });

    // Edit Task Modal Form Submission
    document.getElementById('modal-root').addEventListener('submit', function (e) {
      if (e.target.id !== 'edit-task-form') return;
      e.preventDefault();

      var title = document.getElementById('edit-task-title').value;
      var description = document.getElementById('edit-task-desc').value;
      var priority = document.getElementById('edit-task-priority').value;
      var category = document.getElementById('edit-task-category').value;
      var deadline = document.getElementById('edit-task-deadline').value;

      var errors = {};
      if (!title.trim()) errors.title = 'Nama tugas tidak boleh kosong.';
      if (!category) errors.category = 'Kategori wajib dipilih.';
      if (!utils.isValidDateString(deadline)) {
        errors.deadline = 'Deadline harus berupa tanggal yang valid.';
      }

      if (Object.keys(errors).length > 0) {
        store.state.editErrors = errors;
        ui.renderModals();
        return;
      }

      var taskId = store.state.editTaskId;
      store.updateTask(taskId, {
        title: title,
        description: description,
        priority: priority,
        category: category,
        deadline: deadline,
      });

      store.state.editTaskId = null;
      store.state.editErrors = {};

      ui.renderSidebar();
      ui.renderHeader();
      ui.renderAnalytics();
      ui.renderTaskList();
      ui.updateSearchSummaryOnly();
      ui.renderModals();

      ui.showToast(
        'success',
        'Tugas Diperbarui',
        '"' + title.trim() + '" berhasil disimpan.'
      );
    });

    // Close modals or sidebar on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (
        store.state.detailTaskId ||
        store.state.editTaskId ||
        store.state.deleteTaskId ||
        store.state.confirmClearAll
      ) {
        store.state.detailTaskId = null;
        store.state.editTaskId = null;
        store.state.deleteTaskId = null;
        store.state.confirmClearAll = false;
        store.state.editErrors = {};
        ui.renderModals();
        return;
      }
      if (store.state.sidebarOpen) {
        store.state.sidebarOpen = false;
        ui.renderSidebar();
      }
    });
  });
})();
