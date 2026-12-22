(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var store = window.Taskify.store;
    var ui = window.Taskify.ui;
    var utils = window.Taskify.utils;
    var storage = window.Taskify.storage;
    var auth = window.Taskify.auth;

    var authScreenEl = document.getElementById('auth-screen');
    var appShellEl = document.getElementById('app-shell');
    var loginFormEl = document.getElementById('login-form');
    var registerFormEl = document.getElementById('register-form');
    var tabLoginBtn = document.getElementById('tab-login-btn');
    var tabRegisterBtn = document.getElementById('tab-register-btn');
    var authSubtitleEl = document.getElementById('auth-subtitle');
    var authSwitchLoginEl = document.getElementById('auth-switch-login');
    var authSwitchRegisterEl = document.getElementById('auth-switch-register');
    var loginErrorEl = document.getElementById('login-error');
    var registerErrorEl = document.getElementById('register-error');

    var lastFocusedBeforeModal = null;

    store.init();

    function notifyStorageFailureIfNeeded() {
      if (!store.state.lastSaveOk) {
        ui.showToast(
          'danger',
          'Penyimpanan Browser Gagal',
          'Perubahan mungkin tidak tersimpan permanen karena kapasitas LocalStorage penuh atau dibatasi.'
        );
      }
    }

    function openModalWithFocus(renderFn) {
      lastFocusedBeforeModal = document.activeElement;
      document.body.classList.add('modal-open');
      renderFn();
      window.setTimeout(function () {
        var modal = document.querySelector('#modal-root .modal-box');
        if (!modal) return;
        var focusTarget = modal.querySelector(
          'input:not([type="hidden"]), textarea, select, button.btn-primary, button.btn-danger, .modal-close-btn'
        );
        if (focusTarget) focusTarget.focus();
      }, 0);
    }

    function closeAllModals() {
      store.state.detailTaskId = null;
      store.state.editTaskId = null;
      store.state.deleteTaskId = null;
      store.state.confirmClearAll = false;
      store.state.confirmClearCompleted = false;
      store.state.editErrors = {};
      document.body.classList.remove('modal-open');
      ui.renderModals();
      if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
        try {
          lastFocusedBeforeModal.focus();
        } catch (e) {
          // Element may have been replaced after re-render
        }
      }
      lastFocusedBeforeModal = null;
    }

    function hasOpenModal() {
      return Boolean(
        store.state.detailTaskId ||
          store.state.editTaskId ||
          store.state.deleteTaskId ||
          store.state.confirmClearAll ||
          store.state.confirmClearCompleted
      );
    }

    function triggerDownload(blob, filename) {
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
    }

    function exportBackup() {
      var user = store.state.currentUser;
      var backup = {
        app: 'Taskify',
        version: 1,
        exportedAt: new Date().toISOString(),
        tasks: store.state.tasks,
      };
      var blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: 'application/json',
      });
      var username = ((user && user.username) || 'user').replace(/[^a-z0-9_-]/gi, '_');
      triggerDownload(
        blob,
        'taskify-backup-' + username + '-' + utils.getTodayDateString() + '.json'
      );
      ui.showToast(
        'success',
        'Backup JSON Diekspor',
        store.state.tasks.length + ' tugas berhasil dicadangkan.'
      );
    }

    function exportCsv() {
      if (store.state.tasks.length === 0) {
        ui.showToast('info', 'Belum Ada Data', 'Tambahkan tugas terlebih dahulu sebelum ekspor CSV.');
        return;
      }

      var user = store.state.currentUser;
      var headers = [
        'Nama Tugas',
        'Deskripsi',
        'Kategori',
        'Prioritas',
        'Deadline',
        'Status',
        'Tanggal Dibuat',
        'Tanggal Selesai',
      ];

      var rows = store.state.tasks.map(function (t) {
        return [
          utils.escapeCsvCell(t.title),
          utils.escapeCsvCell(t.description || ''),
          utils.escapeCsvCell(t.category),
          utils.escapeCsvCell(t.priority),
          utils.escapeCsvCell(t.deadline),
          utils.escapeCsvCell(t.completed ? 'Selesai' : 'Belum Selesai'),
          utils.escapeCsvCell(utils.formatCreatedAt(t.createdAt)),
          utils.escapeCsvCell(t.completedAt ? utils.formatCreatedAt(t.completedAt) : '-'),
        ].join(',');
      });

      // UTF-8 BOM agar Excel Windows membaca karakter Bahasa Indonesia dengan benar
      var csvContent = '\uFEFF' + headers.map(utils.escapeCsvCell).join(',') + '\r\n' + rows.join('\r\n');
      var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      var username = ((user && user.username) || 'user').replace(/[^a-z0-9_-]/gi, '_');
      triggerDownload(
        blob,
        'taskify-tugas-' + username + '-' + utils.getTodayDateString() + '.csv'
      );
      ui.showToast(
        'success',
        'CSV Berhasil Diunduh',
        store.state.tasks.length + ' tugas siap dibuka di Excel atau Google Sheets.'
      );
    }

    function validateBackupTask(task) {
      var constants = window.Taskify.constants;
      if (
        !task ||
        typeof task !== 'object' ||
        typeof task.id !== 'string' ||
        !/^[a-z0-9_-]{1,128}$/i.test(task.id) ||
        typeof task.title !== 'string' ||
        !task.title.trim() ||
        typeof task.description !== 'string' ||
        constants.CATEGORIES.indexOf(task.category) === -1 ||
        constants.PRIORITIES.indexOf(task.priority) === -1 ||
        !utils.isValidDateString(task.deadline) ||
        typeof task.completed !== 'boolean' ||
        typeof task.createdAt !== 'string' ||
        Number.isNaN(new Date(task.createdAt).getTime()) ||
        (task.completedAt !== null &&
          (typeof task.completedAt !== 'string' ||
            Number.isNaN(new Date(task.completedAt).getTime()))) ||
        (task.updatedAt !== undefined &&
          (typeof task.updatedAt !== 'string' ||
            Number.isNaN(new Date(task.updatedAt).getTime())))
      ) {
        return false;
      }

      return true;
    }

    function importBackup(file) {
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        ui.showToast('danger', 'Backup Terlalu Besar', 'Ukuran file maksimal 5 MB.');
        return;
      }

      var reader = new FileReader();
      reader.onload = function () {
        try {
          var backup = JSON.parse(reader.result);
          if (
            !backup ||
            backup.app !== 'Taskify' ||
            backup.version !== 1 ||
            !Array.isArray(backup.tasks) ||
            backup.tasks.length > 10000
          ) {
            throw new Error('Format backup tidak dikenali atau tidak didukung.');
          }

          var imported = [];
          var importIds = Object.create(null);
          backup.tasks.forEach(function (task) {
            if (!validateBackupTask(task) || importIds[task.id]) {
              throw new Error('Backup berisi data tugas yang tidak valid.');
            }
            importIds[task.id] = true;
            var cleanTask = {
              id: task.id,
              title: task.title.trim(),
              description: task.description.trim(),
              priority: task.priority,
              category: task.category,
              deadline: task.deadline,
              completed: task.completed,
              createdAt: task.createdAt,
              completedAt: task.completedAt,
            };
            if (task.updatedAt) cleanTask.updatedAt = task.updatedAt;
            imported.push(cleanTask);
          });

          var existingIds = Object.create(null);
          store.state.tasks.forEach(function (task) {
            existingIds[task.id] = true;
          });
          var additions = imported.filter(function (task) {
            return !existingIds[task.id];
          });
          var mergedTasks = store.state.tasks.concat(additions);

          if (!storage.saveTasks(mergedTasks, store.state.currentUser.userId)) {
            throw new Error('Data tidak dapat disimpan ke penyimpanan browser.');
          }

          store.state.tasks = mergedTasks;
          ui.renderAll();
          ui.showToast(
            'success',
            'Backup Berhasil Diimpor',
            additions.length +
              ' tugas ditambahkan; ' +
              (imported.length - additions.length) +
              ' tugas duplikat dilewati.'
          );
        } catch (error) {
          console.error('Gagal mengimpor backup Taskify:', error);
          ui.showToast(
            'danger',
            'Backup Tidak Dapat Diimpor',
            error instanceof SyntaxError
              ? 'File bukan JSON yang valid.'
              : error.message
          );
        }
      };
      reader.onerror = function () {
        ui.showToast('danger', 'File Tidak Dapat Dibaca', 'Periksa file backup lalu coba lagi.');
      };
      reader.readAsText(file);
    }

    function applyThemeClass() {
      if (store.state.theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      storage.saveTheme(store.state.theme);
      ui.syncAuthThemeButton();
    }

    function resetPasswordVisibility() {
      ['login-password', 'reg-password', 'reg-confirm-password'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.type = 'password';
      });
      ui.syncPasswordToggleIcons();
    }

    function showAuthMode(mode) {
      if (loginErrorEl) loginErrorEl.textContent = '';
      if (registerErrorEl) registerErrorEl.textContent = '';
      resetPasswordVisibility();

      if (mode === 'register') {
        loginFormEl.classList.add('hidden');
        registerFormEl.classList.remove('hidden');
        authSwitchLoginEl.classList.add('hidden');
        authSwitchRegisterEl.classList.remove('hidden');
        tabLoginBtn.classList.remove('active');
        tabLoginBtn.setAttribute('aria-selected', 'false');
        tabRegisterBtn.classList.add('active');
        tabRegisterBtn.setAttribute('aria-selected', 'true');
        authSubtitleEl.textContent = 'Buat akun baru untuk mulai mengelola tugas Anda';
        var nameInput = document.getElementById('reg-name');
        if (nameInput) nameInput.focus();
      } else {
        registerFormEl.classList.add('hidden');
        loginFormEl.classList.remove('hidden');
        authSwitchRegisterEl.classList.add('hidden');
        authSwitchLoginEl.classList.remove('hidden');
        tabRegisterBtn.classList.remove('active');
        tabRegisterBtn.setAttribute('aria-selected', 'false');
        tabLoginBtn.classList.add('active');
        tabLoginBtn.setAttribute('aria-selected', 'true');
        authSubtitleEl.textContent = 'Masuk ke akun Anda untuk mengelola tugas secara teratur';
        var userInput = document.getElementById('login-username');
        if (userInput) userInput.focus();
      }
    }

    function syncAuthView() {
      if (store.state.currentUser) {
        authScreenEl.classList.add('hidden');
        appShellEl.classList.remove('hidden');
        ui.renderAll();
      } else {
        appShellEl.classList.add('hidden');
        authScreenEl.classList.remove('hidden');
        document.body.classList.remove('modal-open');
        loginFormEl.reset();
        registerFormEl.reset();
        showAuthMode('login');
      }
    }

    function focusAddTaskTitle() {
      var input = document.getElementById('task-title-input');
      if (input) {
        input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(function () {
          input.focus();
        }, 120);
      }
    }

    function clearInlineError(inputEl, errorStore, fieldKey) {
      if (!errorStore || !errorStore[fieldKey]) return;
      delete errorStore[fieldKey];
      inputEl.classList.remove('has-error');
      var errMsg = inputEl.parentNode.querySelector('.field-error');
      if (errMsg) errMsg.remove();
    }

    applyThemeClass();
    ui.syncPasswordToggleIcons();
    syncAuthView();

    // Switch between Login and Register forms (tabs & bottom links)
    tabLoginBtn.addEventListener('click', function () {
      showAuthMode('login');
    });
    tabRegisterBtn.addEventListener('click', function () {
      showAuthMode('register');
    });
    document.getElementById('show-register-btn').addEventListener('click', function () {
      showAuthMode('register');
    });
    document.getElementById('show-login-btn').addEventListener('click', function () {
      showAuthMode('login');
    });

    // Clear auth error message on input
    loginFormEl.addEventListener('input', function () {
      if (loginErrorEl.textContent) loginErrorEl.textContent = '';
    });
    registerFormEl.addEventListener('input', function () {
      if (registerErrorEl.textContent) registerErrorEl.textContent = '';
    });

    // Login submission
    loginFormEl.addEventListener('submit', function (e) {
      e.preventDefault();
      var username = document.getElementById('login-username').value;
      var password = document.getElementById('login-password').value;

      var result = auth.login({ username: username, password: password });
      if (!result.ok) {
        loginErrorEl.textContent = result.error;
        return;
      }

      store.setUser(result.session);
      syncAuthView();
      ui.showToast(
        'success',
        'Berhasil Masuk',
        'Selamat datang kembali, ' + result.session.name + '!'
      );
    });

    // Register submission
    registerFormEl.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('reg-name').value;
      var username = document.getElementById('reg-username').value;
      var password = document.getElementById('reg-password').value;
      var confirmPassword = document.getElementById('reg-confirm-password').value;

      var result = auth.register({
        name: name,
        username: username,
        password: password,
        confirmPassword: confirmPassword,
      });
      if (!result.ok) {
        registerErrorEl.textContent = result.error;
        return;
      }

      store.setUser(result.session);
      syncAuthView();
      ui.showToast(
        'success',
        'Akun Berhasil Dibuat',
        'Selamat datang di Taskify, ' + result.session.name + '!'
      );
    });

    // Global delegated click handling
    document.addEventListener('click', function (e) {
      var actionTarget = e.target.closest('[data-action]');
      if (!actionTarget) {
        if (e.target.id === 'sidebar-backdrop') {
          store.state.sidebarOpen = false;
          ui.renderSidebar();
          ui.renderHeader();
        }
        return;
      }

      var action = actionTarget.getAttribute('data-action');
      var id = actionTarget.getAttribute('data-id');

      switch (action) {
        case 'toggle-password': {
          var targetId = actionTarget.getAttribute('data-target');
          var inputEl = targetId ? document.getElementById(targetId) : null;
          if (inputEl) {
            inputEl.type = inputEl.type === 'password' ? 'text' : 'password';
            ui.syncPasswordToggleIcons();
          }
          break;
        }

        case 'export-backup':
          exportBackup();
          break;

        case 'export-csv':
          exportCsv();
          break;

        case 'import-backup': {
          var backupInput = document.getElementById('backup-file-input');
          if (backupInput) backupInput.click();
          break;
        }

        case 'logout':
          auth.logout();
          store.setUser(null);
          closeAllModals();
          syncAuthView();
          ui.showToast(
            'info',
            'Berhasil Keluar',
            'Sesi Anda telah berakhir. Silakan masuk kembali.'
          );
          break;

        case 'open-sidebar':
          store.state.sidebarOpen = true;
          ui.renderSidebar();
          ui.renderHeader();
          break;

        case 'close-sidebar':
          store.state.sidebarOpen = false;
          ui.renderSidebar();
          ui.renderHeader();
          break;

        case 'filter-status': {
          var nextStatus = actionTarget.getAttribute('data-status') || 'all';
          store.state.statusFilter =
            actionTarget.classList.contains('alert-pill') &&
            store.state.statusFilter === nextStatus
              ? 'all'
              : nextStatus;
          store.state.sidebarOpen = false;
          ui.renderSidebar();
          ui.renderHeader();
          ui.renderSearchBar();
          ui.renderTaskList();
          if (actionTarget.classList.contains('alert-pill')) {
            var listSection = document.getElementById('search-bar-section');
            if (listSection) {
              listSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }
          break;
        }

        case 'filter-category': {
          var clickedCat = actionTarget.getAttribute('data-category');
          store.state.categoryFilter =
            store.state.categoryFilter === clickedCat ? 'all' : clickedCat;
          store.state.sidebarOpen = false;
          ui.renderSidebar();
          ui.renderAnalytics();
          ui.renderSearchBar();
          ui.renderTaskList();
          break;
        }

        case 'reset-category':
          store.state.categoryFilter = 'all';
          ui.renderSidebar();
          ui.renderAnalytics();
          ui.renderSearchBar();
          ui.renderTaskList();
          break;

        case 'remove-filter-chip': {
          var chipType = actionTarget.getAttribute('data-filter');
          if (chipType === 'search') store.state.searchQuery = '';
          if (chipType === 'category') store.state.categoryFilter = 'all';
          if (chipType === 'priority') store.state.priorityFilter = 'all';
          if (chipType === 'status') store.state.statusFilter = 'all';
          ui.renderSidebar();
          ui.renderAnalytics();
          ui.renderSearchBar();
          ui.renderTaskList();
          break;
        }

        case 'toggle-theme':
          store.state.theme = store.state.theme === 'dark' ? 'light' : 'dark';
          applyThemeClass();
          if (store.state.currentUser) {
            ui.renderSidebar();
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
          store.savePrefs();
          ui.renderHeader();
          ui.renderAnalytics();
          break;

        case 'reset-filters':
          store.resetFilters();
          ui.renderSidebar();
          ui.renderAnalytics();
          ui.renderSearchBar();
          ui.renderTaskList();
          break;

        case 'set-deadline-preset': {
          var offset = Number(actionTarget.getAttribute('data-offset'));
          var dlInput = document.getElementById('task-deadline-input');
          if (dlInput && !Number.isNaN(offset)) {
            dlInput.value = utils.getOffsetDateString(offset);
            clearInlineError(dlInput, store.state.formErrors, 'deadline');
            document.querySelectorAll('.deadline-preset-btn').forEach(function (btn) {
              btn.classList.toggle('active', btn === actionTarget);
            });
          }
          break;
        }

        case 'focus-new-task':
          focusAddTaskTitle();
          break;

        case 'load-samples': {
          var count = store.loadSampleTasks();
          store.resetFilters();
          ui.renderAll();
          notifyStorageFailureIfNeeded();
          ui.showToast(
            'success',
            'Contoh Tugas Dimuat',
            count + ' tugas contoh ditambahkan untuk mencoba analitik, pengingat, dan filter.'
          );
          break;
        }

        case 'toggle-task': {
          var toggled = store.toggleTask(id);
          ui.renderSidebar();
          ui.renderHeader();
          ui.renderAnalytics();
          ui.renderTaskList();
          ui.updateSearchSummaryOnly();
          notifyStorageFailureIfNeeded();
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
          openModalWithFocus(ui.renderModals);
          break;

        case 'edit-task':
          store.state.editErrors = {};
          store.state.editTaskId = id;
          openModalWithFocus(ui.renderModals);
          break;

        case 'delete-task':
          store.state.deleteTaskId = id;
          openModalWithFocus(ui.renderModals);
          break;

        case 'detail-delete':
          store.state.detailTaskId = null;
          store.state.deleteTaskId = id;
          ui.renderModals();
          break;

        case 'detail-toggle': {
          var toggledFromModal = store.toggleTask(id);
          closeAllModals();
          ui.renderSidebar();
          ui.renderHeader();
          ui.renderAnalytics();
          ui.renderTaskList();
          ui.updateSearchSummaryOnly();
          notifyStorageFailureIfNeeded();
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
          closeAllModals();
          ui.renderSidebar();
          ui.renderHeader();
          ui.renderAnalytics();
          ui.renderTaskList();
          ui.updateSearchSummaryOnly();
          notifyStorageFailureIfNeeded();
          if (deleted) {
            ui.showToast(
              'danger',
              'Tugas Dihapus',
              '"' + deleted.title + '" telah dihapus.',
              {
                label: 'Urungkan',
                action: 'undo-delete',
                onClick: function () {
                  var restored = store.restoreLastDeletedTask();
                  if (restored) {
                    ui.renderSidebar();
                    ui.renderHeader();
                    ui.renderAnalytics();
                    ui.renderTaskList();
                    ui.updateSearchSummaryOnly();
                    ui.showToast(
                      'success',
                      'Tugas Dipulihkan',
                      '"' + restored.title + '" berhasil dikembalikan.'
                    );
                  }
                },
              }
            );
          }
          break;
        }

        case 'request-clear-completed':
          store.state.confirmClearCompleted = true;
          store.state.sidebarOpen = false;
          ui.renderSidebar();
          openModalWithFocus(ui.renderModals);
          break;

        case 'confirm-clear-completed': {
          var removedCount = store.clearCompletedTasks();
          closeAllModals();
          ui.renderAll();
          notifyStorageFailureIfNeeded();
          ui.showToast(
            'info',
            'Tugas Selesai Dibersihkan',
            removedCount + ' tugas selesai telah dihapus dari daftar.'
          );
          break;
        }

        case 'request-clear-all':
          store.state.confirmClearAll = true;
          store.state.sidebarOpen = false;
          ui.renderSidebar();
          openModalWithFocus(ui.renderModals);
          break;

        case 'confirm-clear-all':
          store.clearAllTasks();
          store.resetFilters();
          closeAllModals();
          ui.renderAll();
          notifyStorageFailureIfNeeded();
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
          closeAllModals();
          break;
      }
    });

    // Import backup file input (delegated from sidebar)
    document.getElementById('sidebar').addEventListener('change', function (e) {
      if (e.target.id !== 'backup-file-input') return;
      importBackup(e.target.files && e.target.files[0]);
      e.target.value = '';
    });

    // Toggle Description button in Add Task Form
    document.getElementById('task-form-section').addEventListener('click', function (e) {
      if (e.target.closest('#toggle-desc-btn')) {
        store.state.showFormDescription = !store.state.showFormDescription;
        ui.renderTaskForm();
        if (store.state.showFormDescription) {
          var descEl = document.getElementById('task-description-input');
          if (descEl) descEl.focus();
        }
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
        var firstErr = document.querySelector('#add-task-form .has-error');
        if (firstErr) firstErr.focus();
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
      notifyStorageFailureIfNeeded();

      var hiddenByFilter =
        store.hasActiveFilters() && !store.matchesCurrentFilters(created);

      if (hiddenByFilter) {
        ui.showToast(
          'warning',
          'Tugas Ditambahkan (Tersembunyi Filter)',
          '"' + created.title + '" tersimpan, namun tersembunyi oleh filter aktif Anda.',
          {
            label: 'Tampilkan Semua',
            action: 'reset-filters-toast',
            onClick: function () {
              store.resetFilters();
              ui.renderSidebar();
              ui.renderAnalytics();
              ui.renderSearchBar();
              ui.renderTaskList();
            },
          }
        );
      } else {
        ui.showToast(
          'success',
          'Tugas Ditambahkan',
          '"' + created.title + '" berhasil masuk ke daftar tugas.'
        );
      }
    });

    // Clear inline validation error when editing Add Form fields (input & change)
    function handleAddFormFieldChange(e) {
      var targetId = e.target.id;
      if (targetId === 'task-deadline-input') {
        var val = e.target.value;
        document.querySelectorAll('.deadline-preset-btn').forEach(function (btn) {
          var off = Number(btn.getAttribute('data-offset'));
          btn.classList.toggle('active', val === utils.getOffsetDateString(off));
        });
      }

      var errKey =
        targetId === 'task-title-input'
          ? 'title'
          : targetId === 'task-category-select'
            ? 'category'
            : targetId === 'task-deadline-input'
              ? 'deadline'
              : null;

      if (errKey) {
        clearInlineError(e.target, store.state.formErrors, errKey);
      }
    }

    document.getElementById('task-form-section').addEventListener('input', handleAddFormFieldChange);
    document.getElementById('task-form-section').addEventListener('change', handleAddFormFieldChange);

    // Search Bar Input (without replacing input element so focus stays intact)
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
          ui.renderAnalytics();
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

    // Modal root listeners (Edit Task Form validation clearing & submit)
    var modalRootEl = document.getElementById('modal-root');

    function handleEditFormFieldChange(e) {
      var targetId = e.target.id;
      var errKey =
        targetId === 'edit-task-title'
          ? 'title'
          : targetId === 'edit-task-category'
            ? 'category'
            : targetId === 'edit-task-deadline'
              ? 'deadline'
              : null;

      if (errKey) {
        clearInlineError(e.target, store.state.editErrors, errKey);
      }
    }

    modalRootEl.addEventListener('input', handleEditFormFieldChange);
    modalRootEl.addEventListener('change', handleEditFormFieldChange);

    modalRootEl.addEventListener('submit', function (e) {
      if (e.target.id !== 'edit-task-form') return;
      e.preventDefault();

      var title = document.getElementById('edit-task-title').value;
      var description = document.getElementById('edit-task-desc').value;
      var priority = document.getElementById('edit-task-priority').value;
      var category = document.getElementById('edit-task-category').value;
      var deadline = document.getElementById('edit-task-deadline').value;
      var completedEl = document.getElementById('edit-task-completed');
      var completed = completedEl ? completedEl.checked : undefined;

      var errors = {};
      if (!title.trim()) errors.title = 'Nama tugas tidak boleh kosong.';
      if (!category) errors.category = 'Kategori wajib dipilih.';
      if (!utils.isValidDateString(deadline)) {
        errors.deadline = 'Deadline harus berupa tanggal yang valid.';
      }

      if (Object.keys(errors).length > 0) {
        store.state.editErrors = errors;
        ui.renderModals();
        var firstErr = document.querySelector('#edit-task-form .has-error');
        if (firstErr) firstErr.focus();
        return;
      }

      var taskId = store.state.editTaskId;
      store.updateTask(taskId, {
        title: title,
        description: description,
        priority: priority,
        category: category,
        deadline: deadline,
        completed: completed,
      });

      closeAllModals();
      ui.renderSidebar();
      ui.renderHeader();
      ui.renderAnalytics();
      ui.renderTaskList();
      ui.updateSearchSummaryOnly();
      notifyStorageFailureIfNeeded();

      ui.showToast(
        'success',
        'Tugas Diperbarui',
        '"' + title.trim() + '" berhasil disimpan.'
      );
    });

    // Global keyboard shortcuts (Escape, Ctrl+K, /, N)
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (hasOpenModal()) {
          closeAllModals();
          return;
        }
        if (store.state.sidebarOpen) {
          store.state.sidebarOpen = false;
          ui.renderSidebar();
          ui.renderHeader();
          return;
        }
        return;
      }

      if (!store.state.currentUser || hasOpenModal()) return;

      // Ctrl+K / Cmd+K -> Focus Search
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        var searchEl = document.getElementById('search-input');
        if (searchEl) {
          searchEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          searchEl.focus();
          searchEl.select();
        }
        return;
      }

      // Skip single-key shortcuts while typing inside form fields
      var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      var isEditable =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        (e.target && e.target.isContentEditable);
      if (isEditable || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        var sInput = document.getElementById('search-input');
        if (sInput) {
          sInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
          sInput.focus();
        }
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        focusAddTaskTitle();
      }
    });
  });
})();
