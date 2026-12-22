(function () {
  'use strict';

  window.Taskify = window.Taskify || {};

  var TASKS_KEY = 'taskify_tasks_v1';
  var THEME_KEY = 'taskify_theme_v1';
  var PREFS_KEY = 'taskify_prefs_v1';

  function getTasksKey(userId) {
    return userId ? TASKS_KEY + '_' + userId : TASKS_KEY;
  }

  function sanitizeLoadedTask(item) {
    if (!item || typeof item !== 'object') return null;
    if (typeof item.id !== 'string' || !item.id.trim()) return null;
    if (typeof item.title !== 'string' || !item.title.trim()) return null;

    var validCategories = ['Kerja', 'Pribadi', 'Belajar', 'Belanja'];
    var validPriorities = ['Rendah', 'Sedang', 'Tinggi'];

    var clean = {
      id: item.id,
      title: item.title,
      description: typeof item.description === 'string' ? item.description : '',
      category:
        validCategories.indexOf(item.category) !== -1 ? item.category : 'Pribadi',
      priority:
        validPriorities.indexOf(item.priority) !== -1 ? item.priority : 'Sedang',
      deadline: typeof item.deadline === 'string' ? item.deadline : '',
      completed: Boolean(item.completed),
      createdAt:
        typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
      completedAt: typeof item.completedAt === 'string' ? item.completedAt : null,
    };

    if (typeof item.updatedAt === 'string') {
      clean.updatedAt = item.updatedAt;
    }

    return clean;
  }

  window.Taskify.storage = {
    loadTasks: function (userId) {
      try {
        var raw = window.localStorage.getItem(getTasksKey(userId));
        if (!raw) return [];
        var parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.map(sanitizeLoadedTask).filter(Boolean);
      } catch (error) {
        console.error('Gagal membaca data tugas dari LocalStorage:', error);
        return [];
      }
    },

    saveTasks: function (tasks, userId) {
      try {
        window.localStorage.setItem(getTasksKey(userId), JSON.stringify(tasks));
        return true;
      } catch (error) {
        console.error('Gagal menyimpan data tugas ke LocalStorage:', error);
        return false;
      }
    },

    clearTasks: function (userId) {
      try {
        window.localStorage.removeItem(getTasksKey(userId));
        return true;
      } catch (error) {
        console.error('Gagal menghapus data tugas dari LocalStorage:', error);
        return false;
      }
    },

    loadTheme: function () {
      try {
        var saved = window.localStorage.getItem(THEME_KEY);
        return saved === 'light' || saved === 'dark' ? saved : 'dark';
      } catch (e) {
        return 'dark';
      }
    },

    saveTheme: function (theme) {
      try {
        window.localStorage.setItem(THEME_KEY, theme);
        return true;
      } catch (error) {
        console.error('Gagal menyimpan preferensi tema:', error);
        return false;
      }
    },

    loadPrefs: function () {
      try {
        var raw = window.localStorage.getItem(PREFS_KEY);
        if (!raw) return { showAnalytics: true };
        var parsed = JSON.parse(raw);
        return {
          showAnalytics:
            parsed && typeof parsed.showAnalytics === 'boolean'
              ? parsed.showAnalytics
              : true,
        };
      } catch (error) {
        return { showAnalytics: true };
      }
    },

    savePrefs: function (prefs) {
      try {
        window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs || {}));
        return true;
      } catch (error) {
        console.error('Gagal menyimpan preferensi tampilan:', error);
        return false;
      }
    },
  };
})();
