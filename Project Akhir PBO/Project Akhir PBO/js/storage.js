(function () {
  'use strict';

  window.Taskify = window.Taskify || {};

  var TASKS_PREFIX = 'taskify_tasks_v1_';
  var LEGACY_TASKS_KEY = 'taskify_tasks_v1';
  var THEME_KEY = 'taskify_theme_v1';
  var USERS_KEY = 'taskify_users_v1';
  var SESSION_KEY = 'taskify_session_v1';

  function getTasksKey(userId) {
    return userId ? TASKS_PREFIX + userId : LEGACY_TASKS_KEY;
  }

  window.Taskify.storage = {
    loadTasks: function (userId) {
      try {
        var raw = window.localStorage.getItem(getTasksKey(userId));
        if (!raw) return [];
        var parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(function (item) {
          return (
            item &&
            typeof item === 'object' &&
            typeof item.id === 'string' &&
            typeof item.title === 'string'
          );
        });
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

    loadUsers: function () {
      try {
        var raw = window.localStorage.getItem(USERS_KEY);
        if (!raw) return [];
        var parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    },

    saveUsers: function (users) {
      try {
        window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
        return true;
      } catch (error) {
        console.error('Gagal menyimpan data pengguna:', error);
        return false;
      }
    },

    loadSession: function () {
      try {
        var rawLocal = window.localStorage.getItem(SESSION_KEY);
        if (rawLocal) return JSON.parse(rawLocal);
        var rawSession = window.sessionStorage.getItem(SESSION_KEY);
        if (rawSession) return JSON.parse(rawSession);
        return null;
      } catch (e) {
        return null;
      }
    },

    saveSession: function (sessionData, remember) {
      try {
        window.localStorage.removeItem(SESSION_KEY);
        window.sessionStorage.removeItem(SESSION_KEY);
        var serialized = JSON.stringify(sessionData);
        if (remember) {
          window.localStorage.setItem(SESSION_KEY, serialized);
        } else {
          window.sessionStorage.setItem(SESSION_KEY, serialized);
        }
      } catch (error) {
        console.error('Gagal menyimpan sesi login:', error);
      }
    },

    clearSession: function () {
      try {
        window.localStorage.removeItem(SESSION_KEY);
        window.sessionStorage.removeItem(SESSION_KEY);
      } catch (error) {
        console.error('Gagal menghapus sesi login:', error);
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
      } catch (error) {
        console.error('Gagal menyimpan preferensi tema:', error);
      }
    },
  };
})();
