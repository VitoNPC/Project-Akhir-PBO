(function () {
  'use strict';

  window.Taskify = window.Taskify || {};

  function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeCsvCell(value) {
    var str = value === null || value === undefined ? '' : String(value);
    // Hindari CSV formula injection di Excel/Sheets
    if (/^[=+\-@\t\r]/.test(str)) {
      str = "'" + str;
    }
    return '"' + str.replace(/"/g, '""') + '"';
  }

  function getFirstName(fullName) {
    if (!fullName || typeof fullName !== 'string') return '';
    var parts = fullName.trim().split(/\s+/);
    return parts[0] || '';
  }

  function getInitials(fullName) {
    if (!fullName || typeof fullName !== 'string') return 'U';
    var parts = fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  function getIndonesianGreeting(date, name) {
    var d = date || new Date();
    var hour = d.getHours();
    var salutation =
      hour >= 4 && hour < 11
        ? 'Selamat pagi'
        : hour >= 11 && hour < 15
          ? 'Selamat siang'
          : hour >= 15 && hour < 18
            ? 'Selamat sore'
            : 'Selamat malam';

    var firstName = getFirstName(name);
    if (firstName) {
      return salutation + ', ' + firstName;
    }
    return salutation + ', ini tugas Anda';
  }

  function formatIndonesianDate(date) {
    var d = date || new Date();
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  }

  function parseLocalDate(dateString) {
    if (!dateString || typeof dateString !== 'string') return null;
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString.trim());
    if (!match) return null;

    var year = Number(match[1]);
    var month = Number(match[2]);
    var day = Number(match[3]);
    var parsed = new Date(year, month - 1, day);

    if (
      parsed.getFullYear() !== year ||
      parsed.getMonth() !== month - 1 ||
      parsed.getDate() !== day
    ) {
      return null;
    }

    return parsed;
  }

  function isValidDateString(dateString) {
    return parseLocalDate(dateString) !== null;
  }

  function getTodayDateString(date) {
    var d = date || new Date();
    var year = d.getFullYear();
    var month = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function getOffsetDateString(offsetDays, baseDate) {
    var base = baseDate ? new Date(baseDate) : new Date();
    var d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    d.setDate(d.getDate() + offsetDays);
    return getTodayDateString(d);
  }

  function formatShortDeadline(dateString) {
    var parsed = parseLocalDate(dateString);
    if (!parsed) return '-';
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  }

  function formatCreatedAt(isoString) {
    if (!isoString) return '-';
    var parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) return '-';
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(parsed);
  }

  function getDeadlineStatus(deadlineString, completed) {
    if (completed) {
      return { state: 'completed', label: 'Selesai', diffDays: 0 };
    }

    var deadlineDate = parseLocalDate(deadlineString);
    if (!deadlineDate) {
      return { state: 'normal', label: 'Tanpa tenggat', diffDays: Infinity };
    }

    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var msPerDay = 1000 * 60 * 60 * 24;
    var diffDays = Math.round((deadlineDate.getTime() - today.getTime()) / msPerDay);

    if (diffDays < 0) {
      var daysLate = Math.abs(diffDays);
      return {
        state: 'overdue',
        label: daysLate === 1 ? 'Terlambat 1 hari' : 'Terlambat ' + daysLate + ' hari',
        diffDays: diffDays,
      };
    }

    if (diffDays === 0) {
      return { state: 'soon', label: 'Jatuh tempo hari ini', diffDays: 0 };
    }

    if (diffDays <= 2) {
      return {
        state: 'soon',
        label: diffDays === 1 ? 'Besok jatuh tempo' : diffDays + ' hari lagi',
        diffDays: diffDays,
      };
    }

    return { state: 'normal', label: diffDays + ' hari lagi', diffDays: diffDays };
  }

  function getWeeklyActivity(tasks) {
    var today = new Date();
    var baseToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    var dayFormatter = new Intl.DateTimeFormat('id-ID', { weekday: 'short' });
    var dateFormatter = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
    });

    var days = [];
    var dayMap = {};

    for (var offset = 6; offset >= 0; offset -= 1) {
      var dayDate = new Date(baseToday);
      dayDate.setDate(baseToday.getDate() - offset);
      var key = getTodayDateString(dayDate);

      var bucket = {
        key: key,
        label: dayFormatter.format(dayDate),
        fullDate: dateFormatter.format(dayDate),
        created: 0,
        completed: 0,
        isToday: offset === 0,
      };
      days.push(bucket);
      dayMap[key] = bucket;
    }

    tasks.forEach(function (task) {
      if (task.createdAt) {
        var createdDate = new Date(task.createdAt);
        if (!Number.isNaN(createdDate.getTime())) {
          var createdKey = getTodayDateString(createdDate);
          if (dayMap[createdKey]) dayMap[createdKey].created += 1;
        }
      }

      if (task.completed && task.completedAt) {
        var completedDate = new Date(task.completedAt);
        if (!Number.isNaN(completedDate.getTime())) {
          var completedKey = getTodayDateString(completedDate);
          if (dayMap[completedKey]) dayMap[completedKey].completed += 1;
        }
      }
    });

    return days;
  }

  window.Taskify.utils = {
    escapeHtml: escapeHtml,
    escapeCsvCell: escapeCsvCell,
    getFirstName: getFirstName,
    getInitials: getInitials,
    getIndonesianGreeting: getIndonesianGreeting,
    formatIndonesianDate: formatIndonesianDate,
    parseLocalDate: parseLocalDate,
    isValidDateString: isValidDateString,
    getTodayDateString: getTodayDateString,
    getOffsetDateString: getOffsetDateString,
    formatShortDeadline: formatShortDeadline,
    formatCreatedAt: formatCreatedAt,
    getDeadlineStatus: getDeadlineStatus,
    getWeeklyActivity: getWeeklyActivity,
  };
})();
