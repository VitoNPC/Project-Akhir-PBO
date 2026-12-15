(function () {
  'use strict';

  window.Taskify = window.Taskify || {};

  var TASKS_KEY = 'taskify_tasks_v1';
  var THEME_KEY = 'taskify_theme_v1';

  window.Taskify.storage = {
    loadTasks: function () {
      try {
        var raw = window.localStorage.getItem(TASKS_KEY);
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

    saveTasks: function (tasks) {
      try {
        window.localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
        return true;
      } catch (error) {
        console.error('Gagal menyimpan data tugas ke LocalStorage:', error);
        return false;
      }
    },

    clearTasks: function () {
      try {
        window.localStorage.removeItem(TASKS_KEY);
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
      } catch (error) {
        console.error('Gagal menyimpan preferensi tema:', error);
      }
    },
  };
})();
