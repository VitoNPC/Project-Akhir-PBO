(function () {
  'use strict';

  window.Taskify = window.Taskify || {};

  var CATEGORY_ICONS = {
    Kerja: 'briefcase',
    Pribadi: 'user',
    Belajar: 'bookOpen',
    Belanja: 'shoppingBag',
  };

  var STATUS_ICONS = {
    all: 'listTodo',
    pending: 'circle',
    overdue: 'alertCircle',
    'due-soon': 'alertTriangle',
    completed: 'checkCircle',
  };

  var CATEGORY_BADGE_CLASS = {
    Kerja: 'badge-cat-kerja',
    Pribadi: 'badge-cat-pribadi',
    Belajar: 'badge-cat-belajar',
    Belanja: 'badge-cat-belanja',
  };

  var CATEGORY_DOT_COLOR = {
    Kerja: '#7895F8',
    Pribadi: '#42D6A4',
    Belajar: '#F5B942',
    Belanja: '#F07891',
  };

  var PRIORITY_BADGE_CLASS = {
    Tinggi: 'badge-prio-tinggi',
    Sedang: 'badge-prio-sedang',
    Rendah: 'badge-prio-rendah',
  };

  var STATUS_LABEL_MAP = {
    all: 'Semua Tugas',
    pending: 'Belum Selesai',
    overdue: 'Terlambat',
    'due-soon': 'Segera Jatuh Tempo',
    completed: 'Selesai',
  };

  function syncAuthThemeButton() {
    var btn = document.getElementById('auth-theme-btn');
    if (!btn) return;
    var icon = window.Taskify.icon;
    var isDark = window.Taskify.store.state.theme === 'dark';
    btn.innerHTML =
      icon(isDark ? 'sun' : 'moon', 16) +
      '<span>' +
      (isDark ? 'Light' : 'Dark') +
      '</span>';
    btn.setAttribute(
      'aria-label',
      isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'
    );
  }

  function syncPasswordToggleIcons() {
    var icon = window.Taskify.icon;
    var btns = document.querySelectorAll('.password-toggle-btn');
    btns.forEach(function (btn) {
      var targetId = btn.getAttribute('data-target');
      var input = targetId ? document.getElementById(targetId) : null;
      var showing = input && input.type === 'text';
      btn.innerHTML = icon(showing ? 'eyeOff' : 'eye', 16);
      btn.setAttribute('aria-pressed', showing ? 'true' : 'false');
      btn.setAttribute(
        'aria-label',
        showing ? 'Sembunyikan password' : 'Tampilkan password'
      );
    });
  }

  function renderSidebar() {
    var icon = window.Taskify.icon;
    var store = window.Taskify.store;
    var constants = window.Taskify.constants;
    var state = store.state;
    var stats = store.getStats();

    var sidebarEl = document.getElementById('sidebar');
    var backdropEl = document.getElementById('sidebar-backdrop');
    var prevScrollEl = sidebarEl.querySelector('.sidebar-scroll');
    var savedScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;

    if (state.sidebarOpen) {
      sidebarEl.classList.add('open');
      backdropEl.classList.add('open');
      backdropEl.setAttribute('aria-hidden', 'false');
    } else {
      sidebarEl.classList.remove('open');
      backdropEl.classList.remove('open');
      backdropEl.setAttribute('aria-hidden', 'true');
    }

    // Circular progress SVG math
    var size = 122;
    var strokeWidth = 10;
    var radius = (size - strokeWidth) / 2;
    var circumference = 2 * Math.PI * radius;
    var dashOffset = circumference - (stats.percentage / 100) * circumference;

    var statusHtml = constants.STATUS_FILTERS.map(function (item) {
      var count =
        item.id === 'all'
          ? stats.total
          : item.id === 'pending'
            ? stats.pending
            : item.id === 'overdue'
              ? stats.overdueCount
              : item.id === 'due-soon'
                ? stats.dueSoonCount
                : stats.completed;

      var isActive = state.statusFilter === item.id;
      var activeClass = isActive ? ' active-dark' : '';
      var countTone =
        !isActive && item.id === 'overdue' && count > 0
          ? ' danger'
          : !isActive && item.id === 'due-soon' && count > 0
            ? ' warning'
            : '';

      return (
        '<button type="button" class="nav-item' +
        activeClass +
        '" data-action="filter-status" data-status="' +
        item.id +
        '"' +
        (isActive ? ' aria-current="true"' : '') +
        '>' +
        '<span class="nav-item-left">' +
        icon(STATUS_ICONS[item.id], 16) +
        '<span>' +
        item.label +
        '</span>' +
        '</span>' +
        '<span class="nav-count' +
        countTone +
        '">' +
        count +
        '</span>' +
        '</button>'
      );
    }).join('');

    var categoryHtml = constants.CATEGORIES.map(function (cat) {
      var count = stats.categoryCounts[cat] || 0;
      var isActive = state.categoryFilter === cat;
      var activeClass = isActive ? ' active-primary' : '';
      return (
        '<button type="button" class="nav-item' +
        activeClass +
        '" data-action="filter-category" data-category="' +
        cat +
        '"' +
        (isActive ? ' aria-current="true"' : '') +
        '>' +
        '<span class="nav-item-left">' +
        icon(CATEGORY_ICONS[cat], 16) +
        '<span>' +
        cat +
        '</span>' +
        '</span>' +
        '<span class="nav-count">' +
        count +
        '</span>' +
        '</button>'
      );
    }).join('');

    var resetCategoryBtn =
      state.categoryFilter !== 'all'
        ? '<button type="button" class="nav-reset-link" data-action="reset-category">Semua</button>'
        : '';

    sidebarEl.innerHTML =
      '<div class="sidebar-brand">' +
      '<div class="brand-left">' +
      '<div class="brand-logo">' +
      icon('sparkles', 20) +
      '</div>' +
      '<div>' +
      '<div class="brand-title-row">' +
      '<span class="brand-name">Taskify</span>' +
      '<span class="badge-pro">PRO</span>' +
      '</div>' +
      '<p class="brand-subtitle">Smart Task Workspace</p>' +
      '</div>' +
      '</div>' +
      '<button type="button" class="sidebar-close-btn" data-action="close-sidebar" aria-label="Tutup menu sidebar">' +
      icon('x', 20) +
      '</button>' +
      '</div>' +
      '<div class="sidebar-scroll">' +
      '<div class="sidebar-progress-card">' +
      '<div class="sidebar-progress-head">' +
      '<span class="sidebar-progress-label">Ringkasan Progres</span>' +
      '<span class="sidebar-progress-pill">' +
      stats.total +
      ' Tugas</span>' +
      '</div>' +
      '<div class="circular-chart-wrap">' +
      '<div class="circular-chart">' +
      '<svg width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 ' +
      size +
      ' ' +
      size +
      '" role="img" aria-label="Progres tugas selesai ' +
      stats.percentage +
      '%">' +
      '<defs>' +
      '<linearGradient id="taskifyGrad" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#7895F8" />' +
      '<stop offset="100%" stop-color="#42D6A4" />' +
      '</linearGradient>' +
      '</defs>' +
      '<circle class="circular-chart-track" cx="' +
      size / 2 +
      '" cy="' +
      size / 2 +
      '" r="' +
      radius +
      '" fill="none" stroke-width="' +
      strokeWidth +
      '"></circle>' +
      '<circle class="circular-chart-arc" cx="' +
      size / 2 +
      '" cy="' +
      size / 2 +
      '" r="' +
      radius +
      '" fill="none" stroke="url(#taskifyGrad)" stroke-width="' +
      strokeWidth +
      '" stroke-linecap="round" stroke-dasharray="' +
      circumference +
      '" stroke-dashoffset="' +
      dashOffset +
      '"></circle>' +
      '</svg>' +
      '<div class="circular-chart-center">' +
      '<span class="circular-chart-percent">' +
      stats.percentage +
      '%</span>' +
      '<span class="circular-chart-sub">' +
      stats.completed +
      '/' +
      stats.total +
      ' selesai</span>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="sidebar-stats-grid">' +
      '<div><p class="stat-mini-val">' +
      stats.total +
      '</p><p class="stat-mini-lbl">Total</p></div>' +
      '<div><p class="stat-mini-val success">' +
      stats.completed +
      '</p><p class="stat-mini-lbl">Selesai</p></div>' +
      '<div><p class="stat-mini-val warning">' +
      stats.pending +
      '</p><p class="stat-mini-lbl">Aktif</p></div>' +
      '</div>' +
      '</div>' +
      '<div>' +
      '<div class="nav-section-header"><p class="nav-section-title">Menu Tugas</p></div>' +
      '<nav class="nav-list" aria-label="Filter status tugas">' +
      statusHtml +
      '</nav>' +
      '</div>' +
      '<div>' +
      '<div class="nav-section-header"><p class="nav-section-title">Kategori</p>' +
      resetCategoryBtn +
      '</div>' +
      '<nav class="nav-list" aria-label="Filter kategori tugas">' +
      categoryHtml +
      '</nav>' +
      '</div>' +
      '<div class="sidebar-shortcuts-hint">' +
      '<div class="shortcut-row"><kbd>Ctrl+K</kbd><span>Cari tugas</span></div>' +
      '<div class="shortcut-row"><kbd>N</kbd><span>Tugas baru</span></div>' +
      '</div>' +
      '</div>' +
      '<div class="sidebar-footer">' +
      '<button type="button" class="theme-switch-btn" data-action="toggle-theme">' +
      '<span class="theme-switch-left">' +
      (state.theme === 'dark' ? icon('moon', 16) : icon('sun', 16)) +
      '<span>' +
      (state.theme === 'dark' ? 'Dark Mode' : 'Light Mode') +
      '</span>' +
      '</span>' +
      '<span class="theme-pill">Ganti</span>' +
      '</button>' +
      '<div class="backup-actions">' +
      '<button type="button" class="backup-btn" data-action="export-backup" title="Cadangkan tugas ke file JSON">' +
      icon('download', 14) +
      '<span>Ekspor JSON</span>' +
      '</button>' +
      '<button type="button" class="backup-btn" data-action="import-backup" title="Pulihkan tugas dari file JSON">' +
      icon('upload', 14) +
      '<span>Impor JSON</span>' +
      '</button>' +
      '<input id="backup-file-input" class="hidden" type="file" accept=".json,application/json" aria-label="Pilih file backup Taskify" />' +
      '</div>' +
      '<button type="button" class="backup-btn full-width" data-action="export-csv"' +
      (stats.total === 0 ? ' disabled' : '') +
      ' title="Unduh tabel tugas dalam format CSV (Excel)">' +
      icon('fileSpreadsheet', 14) +
      '<span>Ekspor CSV (Excel)</span>' +
      '</button>' +
      '<div class="danger-actions">' +
      '<button type="button" class="clear-completed-btn" data-action="request-clear-completed"' +
      (stats.completed === 0 ? ' disabled' : '') +
      ' title="Hapus hanya tugas yang sudah selesai">' +
      icon('checkCheck', 14) +
      '<span>Hapus Selesai</span>' +
      '</button>' +
      '<button type="button" class="clear-all-btn" data-action="request-clear-all"' +
      (stats.total === 0 ? ' disabled' : '') +
      ' title="Hapus seluruh tugas akun ini">' +
      icon('trash', 14) +
      '<span>Hapus Semua</span>' +
      '</button>' +
      '</div>' +
      '</div>';

    var nextScrollEl = sidebarEl.querySelector('.sidebar-scroll');
    if (nextScrollEl) {
      nextScrollEl.scrollTop = savedScrollTop;
    }
  }

  function renderHeader() {
    var icon = window.Taskify.icon;
    var utils = window.Taskify.utils;
    var store = window.Taskify.store;
    var state = store.state;
    var stats = store.getStats();
    var user = state.currentUser;

    var now = new Date();
    var greeting = utils.getIndonesianGreeting(now, user ? user.name : '');
    var formattedDate = utils.formatIndonesianDate(now);

    var overduePill =
      stats.overdueCount > 0
        ? '<button type="button" class="alert-pill danger clickable" data-action="filter-status" data-status="overdue" title="Klik untuk melihat tugas terlambat">' +
          icon('alertCircle', 13) +
          ' <span>' +
          stats.overdueCount +
          ' Terlambat</span></button>'
        : '';

    var dueSoonPill =
      stats.dueSoonCount > 0
        ? '<button type="button" class="alert-pill warning clickable" data-action="filter-status" data-status="due-soon" title="Klik untuk melihat tugas yang segera jatuh tempo">' +
          icon('alertTriangle', 13) +
          ' <span>' +
          stats.dueSoonCount +
          ' Segera Jatuh Tempo</span></button>'
        : '';

    var analyticsActiveClass = state.showAnalytics ? ' active' : '';
    var analyticsBtnContent = state.showAnalytics
      ? icon('listChecks', 15) + '<span>Tutup Analitik</span>'
      : icon('barChart', 15) + '<span>Analitik</span>';

    var userChipHtml = user
      ? '<div class="header-user-chip">' +
        '<span class="user-avatar-initials" aria-hidden="true">' +
        utils.escapeHtml(utils.getInitials(user.name)) +
        '</span>' +
        '<div class="header-user-meta">' +
        '<span class="header-user-name">' +
        utils.escapeHtml(user.name) +
        '</span>' +
        '<span class="header-user-handle">@' +
        utils.escapeHtml(user.username) +
        '</span>' +
        '</div>' +
        '<button type="button" class="btn-logout-chip" data-action="logout" title="Keluar dari akun" aria-label="Keluar dari akun">' +
        icon('logOut', 14) +
        '<span>Keluar</span>' +
        '</button>' +
        '</div>'
      : '';

    document.getElementById('dashboard-header').innerHTML =
      '<div class="header-top-row">' +
      '<div class="header-left">' +
      '<button type="button" class="hamburger-btn" data-action="open-sidebar" aria-label="Buka menu navigasi" aria-expanded="' +
      (state.sidebarOpen ? 'true' : 'false') +
      '">' +
      icon('menu', 20) +
      '</button>' +
      '<div class="header-title-block">' +
      '<div class="header-badges">' +
      '<span class="date-pill">' +
      icon('calendar', 13) +
      ' <span>' +
      formattedDate +
      '</span></span>' +
      overduePill +
      dueSoonPill +
      '</div>' +
      '<h1 class="header-greeting">' +
      utils.escapeHtml(greeting) +
      '</h1>' +
      '</div>' +
      '</div>' +
      userChipHtml +
      '</div>' +
      '<div class="header-bottom-row">' +
      '<div class="header-progress-box">' +
      '<div class="header-progress-meta">' +
      '<span class="label">Progres Penyelesaian Keseluruhan</span>' +
      '<span class="value">' +
      stats.completed +
      '/' +
      stats.total +
      ' tugas (' +
      stats.percentage +
      '%)</span>' +
      '</div>' +
      '<div class="progress-track" role="progressbar" aria-valuenow="' +
      stats.percentage +
      '" aria-valuemin="0" aria-valuemax="100" aria-label="Persentase tugas selesai">' +
      '<div class="progress-fill" style="width: ' +
      stats.percentage +
      '%"></div>' +
      '</div>' +
      '</div>' +
      '<button type="button" class="analytics-toggle-btn' +
      analyticsActiveClass +
      '" data-action="toggle-analytics" aria-pressed="' +
      (state.showAnalytics ? 'true' : 'false') +
      '">' +
      analyticsBtnContent +
      '</button>' +
      '</div>';
  }

  function renderAnalytics() {
    var icon = window.Taskify.icon;
    var utils = window.Taskify.utils;
    var constants = window.Taskify.constants;
    var store = window.Taskify.store;
    var state = store.state;
    var stats = store.getStats();
    var sectionEl = document.getElementById('analytics-section');

    if (!state.showAnalytics) {
      sectionEl.classList.add('hidden');
      sectionEl.innerHTML = '';
      return;
    }

    sectionEl.classList.remove('hidden');

    var kpis = [
      {
        label: 'Total Tugas',
        value: stats.total,
        sub:
          stats.highPriorityPending > 0
            ? stats.highPriorityPending + ' prioritas tinggi aktif'
            : 'Semua catatan tugas Anda',
        iconName: 'listTodo',
        iconTone: 'primary',
      },
      {
        label: 'Tugas Selesai',
        value: stats.completed,
        sub: stats.total > 0 ? stats.percentage + '% dari seluruh tugas' : 'Belum ada yang selesai',
        iconName: 'checkCircle',
        iconTone: 'success',
      },
      {
        label: 'Belum Selesai',
        value: stats.pending,
        sub:
          stats.overdueCount > 0
            ? stats.overdueCount + ' melewati tenggat'
            : stats.dueSoonCount > 0
              ? stats.dueSoonCount + ' segera jatuh tempo'
              : 'Semua tenggat aman',
        iconName: 'clock',
        iconTone: stats.overdueCount > 0 ? 'danger' : 'warning',
      },
      {
        label: 'Produktivitas',
        value: stats.percentage + '%',
        sub:
          stats.total === 0
            ? 'Mulai tambah tugas baru'
            : stats.percentage === 100
              ? 'Semua tugas tuntas!'
              : stats.percentage >= 75
                ? 'Performa sangat baik'
                : 'Terus tingkatkan progres',
        iconName: 'trendingUp',
        iconTone: 'success',
      },
    ];

    var kpiHtml = kpis
      .map(function (c) {
        return (
          '<div class="card kpi-card">' +
          '<div class="kpi-top">' +
          '<span class="kpi-label">' +
          c.label +
          '</span>' +
          '<span class="kpi-icon ' +
          c.iconTone +
          '">' +
          icon(c.iconName, 17) +
          '</span>' +
          '</div>' +
          '<p class="kpi-value">' +
          c.value +
          '</p>' +
          '<p class="kpi-sub">' +
          c.sub +
          '</p>' +
          '</div>'
        );
      })
      .join('');

    var weeklyData = utils.getWeeklyActivity(state.tasks);
    var weeklyCreatedSum = 0;
    var weeklyCompletedSum = 0;
    var maxPeak = 0;

    weeklyData.forEach(function (d) {
      weeklyCreatedSum += d.created;
      weeklyCompletedSum += d.completed;
      if (d.created > maxPeak) maxPeak = d.created;
      if (d.completed > maxPeak) maxPeak = d.completed;
    });

    var maxDaily = Math.max(maxPeak, 3);

    var barsHtml = weeklyData
      .map(function (day, idx) {
        var createdPct = Math.round((day.created / maxDaily) * 100);
        var completedPct = Math.round((day.completed / maxDaily) * 100);
        var createdH = day.created === 0 ? 4 : Math.max(createdPct, 12);
        var completedH = day.completed === 0 ? 4 : Math.max(completedPct, 12);
        var createdOp = day.created === 0 ? 0.22 : 1;
        var completedOp = day.completed === 0 ? 0.22 : 1;
        var edgeCls =
          idx === 0 ? ' align-left' : idx === weeklyData.length - 1 ? ' align-right' : '';

        return (
          '<div class="weekly-day-col' +
          edgeCls +
          '" tabindex="0" aria-label="' +
          utils.escapeHtml(
            day.fullDate + ': ' + day.created + ' dibuat, ' + day.completed + ' selesai'
          ) +
          '">' +
          '<div class="weekly-tooltip">' +
          '<strong>' +
          utils.escapeHtml(day.fullDate) +
          '</strong><br/>' +
          day.created +
          ' dibuat · ' +
          day.completed +
          ' selesai' +
          '</div>' +
          '<div class="weekly-bars-pair">' +
          '<div class="weekly-bar-slot">' +
          (day.created > 0
            ? '<span class="weekly-bar-val">' + day.created + '</span>'
            : '') +
          '<div class="weekly-bar created" style="height:' +
          createdH +
          '%;opacity:' +
          createdOp +
          '"></div>' +
          '</div>' +
          '<div class="weekly-bar-slot">' +
          (day.completed > 0
            ? '<span class="weekly-bar-val">' + day.completed + '</span>'
            : '') +
          '<div class="weekly-bar completed" style="height:' +
          completedH +
          '%;opacity:' +
          completedOp +
          '"></div>' +
          '</div>' +
          '</div>' +
          '<span class="weekly-day-label' +
          (day.isToday ? ' today' : '') +
          '">' +
          utils.escapeHtml(day.label) +
          '</span>' +
          '</div>'
        );
      })
      .join('');

    var categoryBreakdownHtml = constants.CATEGORIES.map(function (cat) {
      var totalCat = stats.categoryCounts[cat] || 0;
      var doneCat = stats.categoryCompleted[cat] || 0;
      var pct = totalCat === 0 ? 0 : Math.round((doneCat / totalCat) * 100);
      var dotColor = CATEGORY_DOT_COLOR[cat] || '#7895F8';
      var isSelected = state.categoryFilter === cat;

      return (
        '<button type="button" class="cat-breakdown-item' +
        (isSelected ? ' active' : '') +
        '" data-action="filter-category" data-category="' +
        cat +
        '" title="Filter kategori ' +
        cat +
        '">' +
        '<div class="cat-breakdown-top">' +
        '<span class="cat-breakdown-name">' +
        '<span class="badge-dot" style="background:' +
        dotColor +
        '"></span>' +
        '<span>' +
        cat +
        '</span>' +
        '</span>' +
        '<span class="cat-breakdown-count">' +
        doneCat +
        '/' +
        totalCat +
        ' (' +
        pct +
        '%)</span>' +
        '</div>' +
        '<div class="cat-breakdown-track">' +
        '<div class="cat-breakdown-fill" style="width:' +
        pct +
        '%;background:' +
        dotColor +
        '"></div>' +
        '</div>' +
        '</button>'
      );
    }).join('');

    sectionEl.innerHTML =
      '<div class="kpi-grid">' +
      kpiHtml +
      '</div>' +
      '<div class="analytics-panels-grid">' +
      '<div class="card weekly-chart-card">' +
      '<div class="weekly-chart-header">' +
      '<div class="weekly-title-wrap">' +
      '<div class="kpi-icon primary">' +
      icon('barChart', 17) +
      '</div>' +
      '<div>' +
      '<h2 class="weekly-title">Aktivitas 7 Hari Terakhir</h2>' +
      '<p class="weekly-subtitle">Total: <strong>' +
      weeklyCreatedSum +
      '</strong> dibuat · <strong>' +
      weeklyCompletedSum +
      '</strong> selesai</p>' +
      '</div>' +
      '</div>' +
      '<div class="weekly-legend">' +
      '<span class="legend-item"><span class="legend-dot created"></span>Dibuat</span>' +
      '<span class="legend-item"><span class="legend-dot completed"></span>Selesai</span>' +
      '</div>' +
      '</div>' +
      '<div class="weekly-chart-stage">' +
      '<div class="weekly-gridlines" aria-hidden="true">' +
      '<span></span><span></span><span></span>' +
      '</div>' +
      '<div class="weekly-bars-grid">' +
      barsHtml +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="card category-chart-card">' +
      '<div class="weekly-title-wrap" style="margin-bottom:14px">' +
      '<div class="kpi-icon success">' +
      icon('layers', 17) +
      '</div>' +
      '<div>' +
      '<h2 class="weekly-title">Progres per Kategori</h2>' +
      '<p class="weekly-subtitle">Klik kategori untuk menyaring tugas</p>' +
      '</div>' +
      '</div>' +
      '<div class="cat-breakdown-list">' +
      categoryBreakdownHtml +
      '</div>' +
      '</div>' +
      '</div>';
  }

  function renderTaskForm() {
    var icon = window.Taskify.icon;
    var constants = window.Taskify.constants;
    var utils = window.Taskify.utils;
    var state = window.Taskify.store.state;

    // Preserve any existing input values if re-rendered for error messages
    var existingTitle = document.getElementById('task-title-input');
    var existingPriority = document.getElementById('task-priority-select');
    var existingCategory = document.getElementById('task-category-select');
    var existingDeadline = document.getElementById('task-deadline-input');
    var existingDesc = document.getElementById('task-description-input');

    var valTitle = existingTitle ? existingTitle.value : '';
    var valPriority = existingPriority ? existingPriority.value : 'Sedang';
    var valCategory = existingCategory ? existingCategory.value : '';
    var valDeadline = existingDeadline ? existingDeadline.value : utils.getTodayDateString();
    var valDesc = existingDesc ? existingDesc.value : '';

    var prioOpts = constants.PRIORITIES.map(function (p) {
      return (
        '<option value="' +
        p +
        '"' +
        (valPriority === p ? ' selected' : '') +
        '>' +
        p +
        '</option>'
      );
    }).join('');

    var catOpts =
      '<option value="">Pilih kategori...</option>' +
      constants.CATEGORIES.map(function (c) {
        return (
          '<option value="' +
          c +
          '"' +
          (valCategory === c ? ' selected' : '') +
          '>' +
          c +
          '</option>'
        );
      }).join('');

    var presets = [
      { label: 'Hari ini', offset: 0 },
      { label: 'Besok', offset: 1 },
      { label: '+3 hari', offset: 3 },
      { label: '+7 hari', offset: 7 },
    ];

    var presetBtns = presets
      .map(function (p) {
        var targetDate = utils.getOffsetDateString(p.offset);
        var active = valDeadline === targetDate ? ' active' : '';
        return (
          '<button type="button" class="deadline-preset-btn' +
          active +
          '" data-action="set-deadline-preset" data-offset="' +
          p.offset +
          '">' +
          p.label +
          '</button>'
        );
      })
      .join('');

    var errs = state.formErrors || {};

    document.getElementById('task-form-section').innerHTML =
      '<div class="form-header">' +
      '<div>' +
      '<h2 class="section-title">Tambah Tugas Baru</h2>' +
      '<p class="section-subtitle">Catat rencana kerja, prioritas, dan target tenggat waktu Anda.</p>' +
      '</div>' +
      '<button type="button" class="desc-toggle-btn" id="toggle-desc-btn" aria-expanded="' +
      (state.showFormDescription ? 'true' : 'false') +
      '">' +
      icon('fileText', 14) +
      '<span>' +
      (state.showFormDescription ? 'Tutup Deskripsi' : 'Tambah Deskripsi') +
      '</span>' +
      icon(state.showFormDescription ? 'chevronUp' : 'chevronDown', 14) +
      '</button>' +
      '</div>' +
      '<form id="add-task-form" novalidate>' +
      '<div class="task-form-grid">' +
      '<div class="field-group">' +
      '<label class="field-label" for="task-title-input">Nama Tugas <span class="required-star">*</span></label>' +
      '<input id="task-title-input" type="text" class="input-control' +
      (errs.title ? ' has-error' : '') +
      '" value="' +
      utils.escapeHtml(valTitle) +
      '" placeholder="Contoh: Menyelesaikan laporan proyek PBO..." maxlength="150" />' +
      (errs.title ? '<p class="field-error">' + errs.title + '</p>' : '') +
      '</div>' +
      '<div class="field-group">' +
      '<label class="field-label" for="task-priority-select">' +
      icon('flag', 13) +
      '<span>Prioritas</span></label>' +
      '<select id="task-priority-select" class="input-control">' +
      prioOpts +
      '</select>' +
      '</div>' +
      '<div class="field-group">' +
      '<label class="field-label" for="task-category-select">' +
      icon('tag', 13) +
      '<span>Kategori <span class="required-star">*</span></span></label>' +
      '<select id="task-category-select" class="input-control' +
      (errs.category ? ' has-error' : '') +
      '">' +
      catOpts +
      '</select>' +
      (errs.category ? '<p class="field-error">' + errs.category + '</p>' : '') +
      '</div>' +
      '<div class="field-group">' +
      '<label class="field-label" for="task-deadline-input">' +
      icon('calendar', 13) +
      '<span>Deadline <span class="required-star">*</span></span></label>' +
      '<input id="task-deadline-input" type="date" class="input-control' +
      (errs.deadline ? ' has-error' : '') +
      '" value="' +
      utils.escapeHtml(valDeadline) +
      '" />' +
      (errs.deadline ? '<p class="field-error">' + errs.deadline + '</p>' : '') +
      '</div>' +
      '</div>' +
      '<div class="desc-field-wrap' +
      (state.showFormDescription ? '' : ' hidden') +
      '" id="form-desc-wrap">' +
      '<label class="field-label" for="task-description-input">Deskripsi Tugas (Opsional)</label>' +
      '<textarea id="task-description-input" rows="2" class="input-control" maxlength="1000" placeholder="Tambahkan catatan, langkah kerja, atau detail penting lainnya...">' +
      utils.escapeHtml(valDesc) +
      '</textarea>' +
      '</div>' +
      '<div class="form-bottom-row">' +
      '<div class="deadline-presets">' +
      '<span class="preset-label">Tenggat cepat:</span>' +
      presetBtns +
      '</div>' +
      '<button type="submit" class="btn-primary">' +
      icon('plus', 16) +
      '<span>Tambah Tugas</span>' +
      '</button>' +
      '</div>' +
      '</form>';
  }

  function buildActiveFilterChipsHtml() {
    var icon = window.Taskify.icon;
    var utils = window.Taskify.utils;
    var state = window.Taskify.store.state;
    var chips = [];

    if (state.searchQuery.trim()) {
      chips.push(
        '<button type="button" class="filter-chip" data-action="remove-filter-chip" data-filter="search">' +
          '<span>Cari: "' +
          utils.escapeHtml(state.searchQuery.trim()) +
          '"</span>' +
          icon('x', 12) +
          '</button>'
      );
    }
    if (state.categoryFilter !== 'all') {
      chips.push(
        '<button type="button" class="filter-chip" data-action="remove-filter-chip" data-filter="category">' +
          '<span>Kategori: ' +
          utils.escapeHtml(state.categoryFilter) +
          '</span>' +
          icon('x', 12) +
          '</button>'
      );
    }
    if (state.priorityFilter !== 'all') {
      chips.push(
        '<button type="button" class="filter-chip" data-action="remove-filter-chip" data-filter="priority">' +
          '<span>Prioritas: ' +
          utils.escapeHtml(state.priorityFilter) +
          '</span>' +
          icon('x', 12) +
          '</button>'
      );
    }
    if (state.statusFilter !== 'all') {
      chips.push(
        '<button type="button" class="filter-chip" data-action="remove-filter-chip" data-filter="status">' +
          '<span>Status: ' +
          utils.escapeHtml(STATUS_LABEL_MAP[state.statusFilter] || state.statusFilter) +
          '</span>' +
          icon('x', 12) +
          '</button>'
      );
    }

    if (chips.length === 0) return '';
    return '<div class="active-chips-row">' + chips.join('') + '</div>';
  }

  function renderSearchBar() {
    var icon = window.Taskify.icon;
    var constants = window.Taskify.constants;
    var utils = window.Taskify.utils;
    var store = window.Taskify.store;
    var state = store.state;
    var filtered = store.getFilteredTasks();

    var catOpts =
      '<option value="all">Semua Kategori</option>' +
      constants.CATEGORIES.map(function (c) {
        return (
          '<option value="' +
          c +
          '"' +
          (state.categoryFilter === c ? ' selected' : '') +
          '>' +
          c +
          '</option>'
        );
      }).join('');

    var prioOpts =
      '<option value="all">Semua Prioritas</option>' +
      constants.PRIORITIES.map(function (p) {
        return (
          '<option value="' +
          p +
          '"' +
          (state.priorityFilter === p ? ' selected' : '') +
          '>Prioritas: ' +
          p +
          '</option>'
        );
      }).join('');

    var statusOpts = constants.STATUS_FILTERS.map(function (s) {
      return (
        '<option value="' +
        s.id +
        '"' +
        (state.statusFilter === s.id ? ' selected' : '') +
        '>' +
        s.label +
        '</option>'
      );
    }).join('');

    var sortOpts = constants.SORT_OPTIONS.map(function (o) {
      return (
        '<option value="' +
        o.id +
        '"' +
        (state.sortBy === o.id ? ' selected' : '') +
        '>' +
        o.label +
        '</option>'
      );
    }).join('');

    var clearSearchBtn = state.searchQuery
      ? '<button type="button" class="search-clear-btn" id="clear-search-btn" aria-label="Hapus pencarian">' +
        icon('x', 14) +
        '</button>'
      : '';

    var resetBtn = store.hasActiveFilters()
      ? '<button type="button" class="reset-filter-btn" data-action="reset-filters">' +
        icon('rotateCcw', 13) +
        '<span>Reset Filter</span></button>'
      : '';

    document.getElementById('search-bar-section').innerHTML =
      '<div class="search-row">' +
      '<div class="search-input-wrap">' +
      '<span class="search-icon">' +
      icon('search', 16) +
      '</span>' +
      '<input id="search-input" type="text" class="input-control search-input" value="' +
      utils.escapeHtml(state.searchQuery) +
      '" placeholder="Cari tugas berdasarkan nama atau deskripsi... (Ctrl+K)" aria-label="Cari tugas" />' +
      clearSearchBtn +
      '</div>' +
      '<div class="filter-controls">' +
      '<select id="filter-category" class="input-control filter-select" aria-label="Filter kategori">' +
      catOpts +
      '</select>' +
      '<select id="filter-priority" class="input-control filter-select" aria-label="Filter prioritas">' +
      prioOpts +
      '</select>' +
      '<select id="filter-status" class="input-control filter-select" aria-label="Filter status">' +
      statusOpts +
      '</select>' +
      '<div class="sort-wrap">' +
      '<span class="sort-icon">' +
      icon('arrowUpDown', 14) +
      '</span>' +
      '<select id="sort-select" class="input-control filter-select sort-select" aria-label="Urutkan tugas">' +
      sortOpts +
      '</select>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="search-summary-row" id="search-summary-row">' +
      '<div class="search-summary-left">' +
      icon('sliders', 14) +
      '<span>Menampilkan <strong>' +
      filtered.length +
      '</strong> dari <strong>' +
      state.tasks.length +
      '</strong> tugas</span>' +
      '</div>' +
      resetBtn +
      '</div>' +
      '<div id="active-chips-container">' +
      buildActiveFilterChipsHtml() +
      '</div>';
  }

  function updateSearchSummaryOnly() {
    var icon = window.Taskify.icon;
    var store = window.Taskify.store;
    var state = store.state;
    var filtered = store.getFilteredTasks();
    var summaryEl = document.getElementById('search-summary-row');
    var chipsEl = document.getElementById('active-chips-container');

    if (summaryEl) {
      var resetBtn = store.hasActiveFilters()
        ? '<button type="button" class="reset-filter-btn" data-action="reset-filters">' +
          icon('rotateCcw', 13) +
          '<span>Reset Filter</span></button>'
        : '';

      summaryEl.innerHTML =
        '<div class="search-summary-left">' +
        icon('sliders', 14) +
        '<span>Menampilkan <strong>' +
        filtered.length +
        '</strong> dari <strong>' +
        state.tasks.length +
        '</strong> tugas</span>' +
        '</div>' +
        resetBtn;
    }

    if (chipsEl) {
      chipsEl.innerHTML = buildActiveFilterChipsHtml();
    }
  }

  function renderTaskList() {
    var icon = window.Taskify.icon;
    var utils = window.Taskify.utils;
    var store = window.Taskify.store;
    var state = store.state;
    var tasks = store.getFilteredTasks();
    var listEl = document.getElementById('task-list-section');

    if (tasks.length === 0) {
      var isFilteredEmpty = state.tasks.length > 0 && store.hasActiveFilters();
      listEl.innerHTML =
        '<div class="empty-state">' +
        '<div class="empty-icon">' +
        icon(isFilteredEmpty ? 'searchX' : 'clipboard', 28) +
        '</div>' +
        '<h3 class="empty-title">' +
        (isFilteredEmpty
          ? 'Tidak ada tugas yang sesuai filter'
          : 'Belum ada tugas saat ini') +
        '</h3>' +
        '<p class="empty-text">' +
        (isFilteredEmpty
          ? 'Coba ubah kata kunci pencarian, kategori, prioritas, atau status filter untuk melihat tugas lainnya.'
          : 'Tambahkan tugas pertama Anda melalui formulir di atas, atau muat contoh tugas untuk mencoba seluruh fitur dashboard.') +
        '</p>' +
        '<div class="empty-actions">' +
        (isFilteredEmpty
          ? '<button type="button" class="btn-primary" data-action="reset-filters">' +
            icon('rotateCcw', 14) +
            '<span>Reset Semua Filter</span></button>'
          : '<button type="button" class="btn-primary" data-action="focus-new-task">' +
            icon('plus', 15) +
            '<span>Buat Tugas Pertama</span></button>' +
            '<button type="button" class="btn-secondary" data-action="load-samples">' +
            icon('wand', 15) +
            '<span>Muat Contoh Tugas</span></button>') +
        '</div>' +
        '</div>';
      return;
    }

    listEl.innerHTML = tasks
      .map(function (task) {
        var safeId = utils.escapeHtml(task.id);
        var dlStatus = utils.getDeadlineStatus(task.deadline, task.completed);
        var cardClasses = ['card', 'task-card'];
        if (dlStatus.state === 'overdue') cardClasses.push('is-overdue');
        if (dlStatus.state === 'soon') cardClasses.push('is-soon');
        if (task.completed) cardClasses.push('is-completed');

        var catBadgeCls = CATEGORY_BADGE_CLASS[task.category] || 'badge-cat-kerja';
        var catDot = CATEGORY_DOT_COLOR[task.category] || '#7895F8';
        var prioBadgeCls = PRIORITY_BADGE_CLASS[task.priority] || 'badge-prio-sedang';

        var reminderBadge = '';
        if (dlStatus.state === 'overdue') {
          reminderBadge =
            '<span class="badge badge-overdue">' +
            icon('alertCircle', 12) +
            ' ' +
            utils.escapeHtml(dlStatus.label) +
            '</span>';
        } else if (dlStatus.state === 'soon') {
          reminderBadge =
            '<span class="badge badge-soon">' +
            icon('alertTriangle', 12) +
            ' ' +
            utils.escapeHtml(dlStatus.label) +
            '</span>';
        } else if (task.completed) {
          reminderBadge =
            '<span class="badge badge-done">' +
            icon('checkCircle', 12) +
            ' Selesai</span>';
        }

        var descPreview = task.description
          ? '<p class="task-desc-preview">' + utils.escapeHtml(task.description) + '</p>'
          : '';

        return (
          '<article class="' +
          cardClasses.join(' ') +
          '">' +
          '<div class="task-card-inner">' +
          '<div class="task-card-main">' +
          '<button type="button" role="checkbox" aria-checked="' +
          (task.completed ? 'true' : 'false') +
          '" class="task-checkbox' +
          (task.completed ? ' checked' : '') +
          '" data-action="toggle-task" data-id="' +
          safeId +
          '" aria-label="' +
          utils.escapeHtml(
            (task.completed ? 'Tandai belum selesai: ' : 'Tandai selesai: ') + task.title
          ) +
          '">' +
          icon('check', 14, 3) +
          '</button>' +
          '<div class="task-body">' +
          '<button type="button" class="task-title-btn" data-action="view-task" data-id="' +
          safeId +
          '">' +
          '<h3 class="task-title' +
          (task.completed ? ' done' : '') +
          '">' +
          utils.escapeHtml(task.title) +
          '</h3>' +
          '</button>' +
          descPreview +
          '<div class="task-badges">' +
          '<span class="badge ' +
          catBadgeCls +
          '"><span class="badge-dot" style="background:' +
          catDot +
          '"></span>' +
          utils.escapeHtml(task.category) +
          '</span>' +
          '<span class="badge ' +
          prioBadgeCls +
          '">Prioritas ' +
          utils.escapeHtml(task.priority) +
          '</span>' +
          '<span class="badge badge-deadline">' +
          icon('calendar', 12) +
          ' ' +
          utils.formatShortDeadline(task.deadline) +
          '</span>' +
          reminderBadge +
          '</div>' +
          '</div>' +
          '</div>' +
          '<div class="task-actions">' +
          '<button type="button" class="action-btn" data-action="view-task" data-id="' +
          safeId +
          '" aria-label="Lihat detail ' +
          utils.escapeHtml(task.title) +
          '">' +
          icon('eye', 14) +
          '<span>Detail</span></button>' +
          '<button type="button" class="action-btn" data-action="edit-task" data-id="' +
          safeId +
          '" aria-label="Edit ' +
          utils.escapeHtml(task.title) +
          '">' +
          icon('edit', 14) +
          '<span>Edit</span></button>' +
          '<button type="button" class="action-btn delete" data-action="delete-task" data-id="' +
          safeId +
          '" aria-label="Hapus ' +
          utils.escapeHtml(task.title) +
          '">' +
          icon('trash', 14) +
          '<span>Hapus</span></button>' +
          '</div>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  function renderModals() {
    var icon = window.Taskify.icon;
    var utils = window.Taskify.utils;
    var constants = window.Taskify.constants;
    var store = window.Taskify.store;
    var state = store.state;
    var root = document.getElementById('modal-root');

    // 1. Task Detail Modal
    if (state.detailTaskId) {
      var detailTask = store.findTask(state.detailTaskId);
      if (!detailTask) {
        state.detailTaskId = null;
        root.innerHTML = '';
        return;
      }

      var safeDetailId = utils.escapeHtml(detailTask.id);
      var dlStatus = utils.getDeadlineStatus(detailTask.deadline, detailTask.completed);
      var catBadge = CATEGORY_BADGE_CLASS[detailTask.category] || 'badge-cat-kerja';
      var prioBadge = PRIORITY_BADGE_CLASS[detailTask.priority] || 'badge-prio-sedang';

      var extraMeta = '';
      if (detailTask.completed && detailTask.completedAt) {
        extraMeta +=
          '<div class="detail-meta-item">' +
          '<div class="detail-meta-label">' +
          icon('checkCircle', 13) +
          '<span>Diselesaikan</span></div>' +
          '<p class="detail-meta-value" style="font-size:12.5px">' +
          utils.formatCreatedAt(detailTask.completedAt) +
          '</p>' +
          '</div>';
      }
      if (detailTask.updatedAt) {
        extraMeta +=
          '<div class="detail-meta-item">' +
          '<div class="detail-meta-label">' +
          icon('edit', 13) +
          '<span>Terakhir Diperbarui</span></div>' +
          '<p class="detail-meta-value" style="font-size:12.5px">' +
          utils.formatCreatedAt(detailTask.updatedAt) +
          '</p>' +
          '</div>';
      }

      root.innerHTML =
        '<div class="modal-overlay" data-action="close-modal">' +
        '<div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-detail-title">' +
        '<div class="modal-head">' +
        '<div>' +
        '<span class="badge ' +
        (detailTask.completed ? 'badge-cat-pribadi' : 'badge-cat-kerja') +
        '">' +
        icon(detailTask.completed ? 'checkCircle' : 'clock', 12) +
        ' ' +
        (detailTask.completed ? 'Tugas Selesai' : 'Belum Selesai') +
        '</span>' +
        '<h2 id="modal-detail-title" class="modal-title" style="margin-top:10px' +
        (detailTask.completed ? ';text-decoration:line-through;opacity:0.75' : '') +
        '">' +
        utils.escapeHtml(detailTask.title) +
        '</h2>' +
        '</div>' +
        '<button type="button" class="modal-close-btn" data-action="close-modal" aria-label="Tutup detail">' +
        icon('x', 18) +
        '</button>' +
        '</div>' +
        '<div class="detail-desc-box">' +
        '<div class="detail-desc-head">' +
        icon('fileText', 14) +
        '<span>Deskripsi Tugas</span></div>' +
        '<p class="detail-desc-text">' +
        (detailTask.description
          ? utils.escapeHtml(detailTask.description)
          : '<span style="font-style:italic;color:var(--text-secondary)">Tidak ada deskripsi tambahan untuk tugas ini.</span>') +
        '</p>' +
        '</div>' +
        '<div class="detail-meta-grid">' +
        '<div class="detail-meta-item">' +
        '<div class="detail-meta-label">' +
        icon('tag', 13) +
        '<span>Kategori</span></div>' +
        '<div style="margin-top:8px"><span class="badge ' +
        catBadge +
        '">' +
        utils.escapeHtml(detailTask.category) +
        '</span></div>' +
        '</div>' +
        '<div class="detail-meta-item">' +
        '<div class="detail-meta-label">' +
        icon('flag', 13) +
        '<span>Prioritas</span></div>' +
        '<div style="margin-top:8px"><span class="badge ' +
        prioBadge +
        '">' +
        utils.escapeHtml(detailTask.priority) +
        '</span></div>' +
        '</div>' +
        '<div class="detail-meta-item">' +
        '<div class="detail-meta-label">' +
        icon('calendar', 13) +
        '<span>Deadline</span></div>' +
        '<p class="detail-meta-value">' +
        utils.formatShortDeadline(detailTask.deadline) +
        '</p>' +
        '<p style="margin:3px 0 0;font-size:12px;font-weight:500;color:' +
        (dlStatus.state === 'overdue'
          ? 'var(--danger-ink)'
          : dlStatus.state === 'soon'
            ? 'var(--warning-ink)'
            : 'var(--text-secondary)') +
        '">' +
        utils.escapeHtml(dlStatus.label) +
        '</p>' +
        '</div>' +
        '<div class="detail-meta-item">' +
        '<div class="detail-meta-label">' +
        icon('clock', 13) +
        '<span>Tanggal Dibuat</span></div>' +
        '<p class="detail-meta-value" style="font-size:12.5px">' +
        utils.formatCreatedAt(detailTask.createdAt) +
        '</p>' +
        '</div>' +
        extraMeta +
        '</div>' +
        '<div class="modal-footer space-between">' +
        '<button type="button" class="btn-danger-ghost" data-action="detail-delete" data-id="' +
        safeDetailId +
        '">' +
        icon('trash', 15) +
        '<span>Hapus</span></button>' +
        '<div class="modal-footer-right">' +
        '<button type="button" class="btn-secondary" data-action="detail-toggle" data-id="' +
        safeDetailId +
        '">' +
        icon('checkCircle', 15) +
        '<span>' +
        (detailTask.completed ? 'Tandai Aktif' : 'Tandai Selesai') +
        '</span></button>' +
        '<button type="button" class="btn-primary" data-action="detail-edit" data-id="' +
        safeDetailId +
        '">' +
        icon('edit', 15) +
        '<span>Edit Tugas</span></button>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>';
      return;
    }

    // 2. Task Edit Modal
    if (state.editTaskId) {
      var editTask = store.findTask(state.editTaskId);
      if (!editTask) {
        state.editTaskId = null;
        root.innerHTML = '';
        return;
      }

      var curTitleEl = document.getElementById('edit-task-title');
      var curDescEl = document.getElementById('edit-task-desc');
      var curPrioEl = document.getElementById('edit-task-priority');
      var curCatEl = document.getElementById('edit-task-category');
      var curDlEl = document.getElementById('edit-task-deadline');
      var curDoneEl = document.getElementById('edit-task-completed');

      var eTitle = curTitleEl ? curTitleEl.value : editTask.title;
      var eDesc = curDescEl ? curDescEl.value : editTask.description || '';
      var ePrio = curPrioEl ? curPrioEl.value : editTask.priority;
      var eCat = curCatEl ? curCatEl.value : editTask.category;
      var eDl = curDlEl ? curDlEl.value : editTask.deadline;
      var eDone = curDoneEl ? curDoneEl.checked : Boolean(editTask.completed);
      var eErrs = state.editErrors || {};

      var ePrioOpts = constants.PRIORITIES.map(function (p) {
        return (
          '<option value="' +
          p +
          '"' +
          (ePrio === p ? ' selected' : '') +
          '>' +
          p +
          '</option>'
        );
      }).join('');

      var eCatOpts =
        '<option value="">Pilih kategori...</option>' +
        constants.CATEGORIES.map(function (c) {
          return (
            '<option value="' +
            c +
            '"' +
            (eCat === c ? ' selected' : '') +
            '>' +
            c +
            '</option>'
          );
        }).join('');

      root.innerHTML =
        '<div class="modal-overlay" data-action="close-modal">' +
        '<div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-edit-title">' +
        '<div class="modal-head">' +
        '<div>' +
        '<h2 id="modal-edit-title" class="modal-title">Edit Tugas</h2>' +
        '<p class="section-subtitle">Perbarui informasi tugas tanpa membuat duplikat.</p>' +
        '</div>' +
        '<button type="button" class="modal-close-btn" data-action="close-modal" aria-label="Tutup modal edit">' +
        icon('x', 18) +
        '</button>' +
        '</div>' +
        '<form id="edit-task-form" class="edit-form-stack" novalidate>' +
        '<div class="field-group">' +
        '<label class="field-label" for="edit-task-title">Nama Tugas <span class="required-star">*</span></label>' +
        '<input id="edit-task-title" type="text" class="input-control' +
        (eErrs.title ? ' has-error' : '') +
        '" value="' +
        utils.escapeHtml(eTitle) +
        '" maxlength="150" />' +
        (eErrs.title ? '<p class="field-error">' + eErrs.title + '</p>' : '') +
        '</div>' +
        '<div class="field-group">' +
        '<label class="field-label" for="edit-task-desc">Deskripsi (Opsional)</label>' +
        '<textarea id="edit-task-desc" rows="3" class="input-control" maxlength="1000" placeholder="Tambahkan detail atau catatan tugas...">' +
        utils.escapeHtml(eDesc) +
        '</textarea>' +
        '</div>' +
        '<div class="edit-form-row">' +
        '<div class="field-group">' +
        '<label class="field-label" for="edit-task-priority">' +
        icon('flag', 13) +
        '<span>Prioritas</span></label>' +
        '<select id="edit-task-priority" class="input-control">' +
        ePrioOpts +
        '</select>' +
        '</div>' +
        '<div class="field-group">' +
        '<label class="field-label" for="edit-task-category">' +
        icon('tag', 13) +
        '<span>Kategori <span class="required-star">*</span></span></label>' +
        '<select id="edit-task-category" class="input-control' +
        (eErrs.category ? ' has-error' : '') +
        '">' +
        eCatOpts +
        '</select>' +
        (eErrs.category ? '<p class="field-error">' + eErrs.category + '</p>' : '') +
        '</div>' +
        '<div class="field-group">' +
        '<label class="field-label" for="edit-task-deadline">' +
        icon('calendar', 13) +
        '<span>Deadline <span class="required-star">*</span></span></label>' +
        '<input id="edit-task-deadline" type="date" class="input-control' +
        (eErrs.deadline ? ' has-error' : '') +
        '" value="' +
        utils.escapeHtml(eDl) +
        '" />' +
        (eErrs.deadline ? '<p class="field-error">' + eErrs.deadline + '</p>' : '') +
        '</div>' +
        '</div>' +
        '<label class="edit-complete-toggle">' +
        '<input id="edit-task-completed" type="checkbox"' +
        (eDone ? ' checked' : '') +
        ' />' +
        '<span>Tandai tugas ini sebagai selesai</span>' +
        '</label>' +
        '<div class="modal-footer">' +
        '<button type="button" class="btn-secondary" data-action="close-modal">Batal</button>' +
        '<button type="submit" class="btn-primary">' +
        icon('save', 15) +
        '<span>Simpan Perubahan</span></button>' +
        '</div>' +
        '</form>' +
        '</div>' +
        '</div>';
      return;
    }

    // 3. Delete Single Task Confirmation
    if (state.deleteTaskId) {
      var delTask = store.findTask(state.deleteTaskId);
      if (!delTask) {
        state.deleteTaskId = null;
        root.innerHTML = '';
        return;
      }

      root.innerHTML =
        '<div class="modal-overlay" data-action="close-modal">' +
        '<div class="modal-box sm" role="alertdialog" aria-modal="true" aria-labelledby="modal-del-title">' +
        '<div class="modal-head">' +
        '<div class="confirm-header-row">' +
        '<div class="confirm-icon-box">' +
        icon('alertTriangle', 20) +
        '</div>' +
        '<div>' +
        '<h2 id="modal-del-title" class="modal-title" style="font-size:16px">Hapus Tugas?</h2>' +
        '<p class="confirm-message">Apakah Anda yakin ingin menghapus tugas "' +
        utils.escapeHtml(delTask.title) +
        '"? Anda tetap dapat membatalkannya lewat tombol <strong>Urungkan</strong>.</p>' +
        '</div>' +
        '</div>' +
        '<button type="button" class="modal-close-btn" data-action="close-modal" aria-label="Tutup">' +
        icon('x', 16) +
        '</button>' +
        '</div>' +
        '<div class="modal-footer">' +
        '<button type="button" class="btn-secondary" data-action="close-modal">Batal</button>' +
        '<button type="button" class="btn-danger" data-action="confirm-delete-task">Ya, Hapus Tugas</button>' +
        '</div>' +
        '</div>' +
        '</div>';
      return;
    }

    // 4. Clear Completed Confirmation
    if (state.confirmClearCompleted) {
      var doneCount = store.getStats().completed;
      root.innerHTML =
        '<div class="modal-overlay" data-action="close-modal">' +
        '<div class="modal-box sm" role="alertdialog" aria-modal="true" aria-labelledby="modal-clear-done-title">' +
        '<div class="modal-head">' +
        '<div class="confirm-header-row">' +
        '<div class="confirm-icon-box warning">' +
        icon('checkCheck', 20) +
        '</div>' +
        '<div>' +
        '<h2 id="modal-clear-done-title" class="modal-title" style="font-size:16px">Hapus Tugas Selesai?</h2>' +
        '<p class="confirm-message">Sebanyak <strong>' +
        doneCount +
        '</strong> tugas yang telah selesai akan dihapus dari daftar. Tugas aktif tidak akan terpengaruh.</p>' +
        '</div>' +
        '</div>' +
        '<button type="button" class="modal-close-btn" data-action="close-modal" aria-label="Tutup">' +
        icon('x', 16) +
        '</button>' +
        '</div>' +
        '<div class="modal-footer">' +
        '<button type="button" class="btn-secondary" data-action="close-modal">Batal</button>' +
        '<button type="button" class="btn-danger" data-action="confirm-clear-completed">Hapus ' +
        doneCount +
        ' Tugas Selesai</button>' +
        '</div>' +
        '</div>' +
        '</div>';
      return;
    }

    // 5. Clear All Data Confirmation
    if (state.confirmClearAll) {
      root.innerHTML =
        '<div class="modal-overlay" data-action="close-modal">' +
        '<div class="modal-box sm" role="alertdialog" aria-modal="true" aria-labelledby="modal-clear-all-title">' +
        '<div class="modal-head">' +
        '<div class="confirm-header-row">' +
        '<div class="confirm-icon-box">' +
        icon('alertTriangle', 20) +
        '</div>' +
        '<div>' +
        '<h2 id="modal-clear-all-title" class="modal-title" style="font-size:16px">Hapus Seluruh Data Tugas?</h2>' +
        '<p class="confirm-message">Semua tugas milik akun ini yang tersimpan di browser (LocalStorage) akan dihapus permanen. Disarankan untuk mengekspor backup JSON terlebih dahulu.</p>' +
        '</div>' +
        '</div>' +
        '<button type="button" class="modal-close-btn" data-action="close-modal" aria-label="Tutup">' +
        icon('x', 16) +
        '</button>' +
        '</div>' +
        '<div class="modal-footer">' +
        '<button type="button" class="btn-secondary" data-action="close-modal">Batal</button>' +
        '<button type="button" class="btn-danger" data-action="confirm-clear-all">Hapus Semua Data</button>' +
        '</div>' +
        '</div>' +
        '</div>';
      return;
    }

    root.innerHTML = '';
  }

  function showToast(type, title, message, actionOption) {
    var icon = window.Taskify.icon;
    var utils = window.Taskify.utils;
    var toastRoot = document.getElementById('toast-root');
    if (!toastRoot) return;

    var iconName =
      type === 'success'
        ? 'checkCircle'
        : type === 'danger'
          ? 'alertCircle'
          : type === 'warning'
            ? 'alertTriangle'
            : 'info';

    var toastEl = document.createElement('div');
    toastEl.className = 'toast-item ' + (type || 'info');
    toastEl.setAttribute('role', type === 'danger' ? 'alert' : 'status');

    var actionBtnHtml =
      actionOption && actionOption.label && actionOption.action
        ? '<button type="button" class="toast-action-btn" data-toast-action="' +
          utils.escapeHtml(actionOption.action) +
          '">' +
          utils.escapeHtml(actionOption.label) +
          '</button>'
        : '';

    toastEl.innerHTML =
      '<span class="toast-icon">' +
      icon(iconName, 18) +
      '</span>' +
      '<div class="toast-body">' +
      '<p class="toast-title">' +
      utils.escapeHtml(title) +
      '</p>' +
      (message ? '<p class="toast-msg">' + utils.escapeHtml(message) + '</p>' : '') +
      actionBtnHtml +
      '</div>' +
      '<button type="button" class="toast-close" aria-label="Tutup notifikasi">' +
      icon('x', 15) +
      '</button>';

    // Limit max visible toasts to 4
    while (toastRoot.children.length >= 4) {
      toastRoot.removeChild(toastRoot.firstChild);
    }

    var closed = false;
    var duration = actionOption && actionOption.duration ? actionOption.duration : actionOption ? 5200 : 3400;

    function dismissToast() {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      toastEl.classList.add('leaving');
      window.setTimeout(function () {
        if (toastEl.parentNode) toastEl.parentNode.removeChild(toastEl);
      }, 220);
    }

    var timer = window.setTimeout(dismissToast, duration);

    toastEl.querySelector('.toast-close').addEventListener('click', dismissToast);

    var actBtn = toastEl.querySelector('[data-toast-action]');
    if (actBtn && actionOption && typeof actionOption.onClick === 'function') {
      actBtn.addEventListener('click', function () {
        actionOption.onClick();
        dismissToast();
      });
    }

    toastRoot.appendChild(toastEl);
  }

  function renderAll() {
    syncAuthThemeButton();
    renderSidebar();
    renderHeader();
    renderAnalytics();
    renderTaskForm();
    renderSearchBar();
    renderTaskList();
    renderModals();
  }

  window.Taskify.ui = {
    syncAuthThemeButton: syncAuthThemeButton,
    syncPasswordToggleIcons: syncPasswordToggleIcons,
    renderSidebar: renderSidebar,
    renderHeader: renderHeader,
    renderAnalytics: renderAnalytics,
    renderTaskForm: renderTaskForm,
    renderSearchBar: renderSearchBar,
    updateSearchSummaryOnly: updateSearchSummaryOnly,
    renderTaskList: renderTaskList,
    renderModals: renderModals,
    showToast: showToast,
    renderAll: renderAll,
  };
})();
