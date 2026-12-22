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

  var PRIORITY_STRIP_CLASS = {
    Tinggi: 'prio-tinggi',
    Sedang: 'prio-sedang',
    Rendah: 'prio-rendah',
  };

  function getPasswordStrength(pw) {
    if (!pw) return { level: 0, label: 'Belum diisi', cls: '' };
    var score = 0;
    if (pw.length >= 6) score += 1;
    if (pw.length >= 8 && (/[A-Z]/.test(pw) || /[0-9]/.test(pw))) score += 1;
    if (pw.length >= 10 && /[^A-Za-z0-9]/.test(pw)) score += 1;

    if (score <= 1) return { level: 1, label: 'Lemah', cls: 'weak' };
    if (score === 2) return { level: 2, label: 'Sedang', cls: 'medium' };
    return { level: 3, label: 'Kuat', cls: 'strong' };
  }

  function renderAuthView() {
    var icon = window.Taskify.icon;
    var utils = window.Taskify.utils;
    var state = window.Taskify.store.state;

    var authEl = document.getElementById('auth-view');
    var appShellEl = document.getElementById('app-shell');

    if (state.currentUser) {
      authEl.classList.add('hidden');
      authEl.innerHTML = '';
      appShellEl.classList.remove('hidden');
      return;
    }

    appShellEl.classList.add('hidden');
    authEl.classList.remove('hidden');

    // Preserve inputs when toggling eye icon or showing validation error
    var curLoginEmail = document.getElementById('login-email');
    var curLoginPass = document.getElementById('login-password');
    var curLoginRem = document.getElementById('login-remember');

    var curRegName = document.getElementById('reg-name');
    var curRegEmail = document.getElementById('reg-email');
    var curRegPass = document.getElementById('reg-password');
    var curRegConfirm = document.getElementById('reg-confirm');

    var loginEmailVal = curLoginEmail ? curLoginEmail.value : '';
    var loginPassVal = curLoginPass ? curLoginPass.value : '';
    var loginRemVal = curLoginRem ? curLoginRem.checked : true;

    var regNameVal = curRegName ? curRegName.value : '';
    var regEmailVal = curRegEmail ? curRegEmail.value : '';
    var regPassVal = curRegPass ? curRegPass.value : '';
    var regConfirmVal = curRegConfirm ? curRegConfirm.value : '';

    var alertHtml = '';
    if (state.authError) {
      alertHtml =
        '<div class="auth-alert error" role="alert">' +
        icon('alertCircle', 16) +
        '<span>' +
        utils.escapeHtml(state.authError) +
        '</span></div>';
    } else if (state.authSuccess) {
      alertHtml =
        '<div class="auth-alert success" role="status">' +
        icon('checkCircle', 16) +
        '<span>' +
        utils.escapeHtml(state.authSuccess) +
        '</span></div>';
    }

    var formHtml = '';
    if (state.authTab === 'login') {
      formHtml =
        '<h1 class="auth-heading">Selamat Datang Kembali</h1>' +
        '<p class="auth-subheading">Masuk ke ruang kerja Taskify Anda untuk melanjutkan progres hari ini.</p>' +
        alertHtml +
        '<form id="login-form" class="auth-form" novalidate>' +
        '<div class="field-group">' +
        '<label class="field-label" for="login-email">Alamat Email</label>' +
        '<div class="input-icon-wrap">' +
        '<span class="input-leading-icon">' +
        icon('mail', 16) +
        '</span>' +
        '<input id="login-email" type="email" class="input-control input-with-icon" value="' +
        utils.escapeHtml(loginEmailVal) +
        '" placeholder="nama@email.com" autocomplete="email" />' +
        '</div>' +
        '</div>' +
        '<div class="field-group">' +
        '<label class="field-label" for="login-password">Kata Sandi</label>' +
        '<div class="input-icon-wrap">' +
        '<span class="input-leading-icon">' +
        icon('lock', 16) +
        '</span>' +
        '<input id="login-password" type="' +
        (state.showLoginPassword ? 'text' : 'password') +
        '" class="input-control input-with-icon input-with-toggle" value="' +
        utils.escapeHtml(loginPassVal) +
        '" placeholder="Masukkan kata sandi..." autocomplete="current-password" />' +
        '<button type="button" class="password-toggle-btn" data-action="toggle-login-pw" aria-label="Tampilkan atau sembunyikan kata sandi">' +
        icon(state.showLoginPassword ? 'eyeOff' : 'eye', 16) +
        '</button>' +
        '</div>' +
        '</div>' +
        '<div class="auth-options-row">' +
        '<label class="remember-label">' +
        '<input id="login-remember" type="checkbox"' +
        (loginRemVal ? ' checked' : '') +
        ' />' +
        '<span>Ingat sesi login saya</span>' +
        '</label>' +
        '<button type="button" class="nav-reset-link" data-action="switch-auth-tab" data-tab="register">Belum punya akun?</button>' +
        '</div>' +
        '<button type="submit" class="btn-primary auth-submit-btn">' +
        icon('logIn', 16) +
        '<span>Masuk ke Dashboard</span>' +
        '</button>' +
        '</form>' +
        '<div class="auth-divider">atau coba langsung</div>' +
        '<button type="button" class="btn-secondary auth-demo-btn" data-action="login-demo">' +
        icon('zap', 15) +
        '<span>Masuk Cepat dengan Akun Demo</span>' +
        icon('arrowRight', 14) +
        '</button>';
    } else {
      var pwStrength = getPasswordStrength(regPassVal);
      formHtml =
        '<h1 class="auth-heading">Buat Akun Taskify</h1>' +
        '<p class="auth-subheading">Daftar gratis untuk menyimpan tugas Anda secara terpisah dan aman di browser.</p>' +
        alertHtml +
        '<form id="register-form" class="auth-form" novalidate>' +
        '<div class="field-group">' +
        '<label class="field-label" for="reg-name">Nama Lengkap</label>' +
        '<div class="input-icon-wrap">' +
        '<span class="input-leading-icon">' +
        icon('user', 16) +
        '</span>' +
        '<input id="reg-name" type="text" class="input-control input-with-icon" value="' +
        utils.escapeHtml(regNameVal) +
        '" placeholder="Contoh: Raka Pratama" autocomplete="name" />' +
        '</div>' +
        '</div>' +
        '<div class="field-group">' +
        '<label class="field-label" for="reg-email">Alamat Email</label>' +
        '<div class="input-icon-wrap">' +
        '<span class="input-leading-icon">' +
        icon('mail', 16) +
        '</span>' +
        '<input id="reg-email" type="email" class="input-control input-with-icon" value="' +
        utils.escapeHtml(regEmailVal) +
        '" placeholder="nama@email.com" autocomplete="email" />' +
        '</div>' +
        '</div>' +
        '<div class="field-group">' +
        '<label class="field-label" for="reg-password">Kata Sandi</label>' +
        '<div class="input-icon-wrap">' +
        '<span class="input-leading-icon">' +
        icon('lock', 16) +
        '</span>' +
        '<input id="reg-password" type="' +
        (state.showRegPassword ? 'text' : 'password') +
        '" class="input-control input-with-icon input-with-toggle" value="' +
        utils.escapeHtml(regPassVal) +
        '" placeholder="Minimal 6 karakter" autocomplete="new-password" />' +
        '<button type="button" class="password-toggle-btn" data-action="toggle-reg-pw" aria-label="Tampilkan kata sandi">' +
        icon(state.showRegPassword ? 'eyeOff' : 'eye', 16) +
        '</button>' +
        '</div>' +
        '<div class="password-strength-row" id="pw-strength-row">' +
        '<div class="strength-bars">' +
        '<span class="strength-bar' +
        (pwStrength.level >= 1 ? ' ' + pwStrength.cls : '') +
        '"></span>' +
        '<span class="strength-bar' +
        (pwStrength.level >= 2 ? ' ' + pwStrength.cls : '') +
        '"></span>' +
        '<span class="strength-bar' +
        (pwStrength.level >= 3 ? ' ' + pwStrength.cls : '') +
        '"></span>' +
        '</div>' +
        '<span class="strength-label">' +
        pwStrength.label +
        '</span>' +
        '</div>' +
        '</div>' +
        '<div class="field-group">' +
        '<label class="field-label" for="reg-confirm">Konfirmasi Kata Sandi</label>' +
        '<div class="input-icon-wrap">' +
        '<span class="input-leading-icon">' +
        icon('shieldCheck', 16) +
        '</span>' +
        '<input id="reg-confirm" type="' +
        (state.showRegConfirm ? 'text' : 'password') +
        '" class="input-control input-with-icon input-with-toggle" value="' +
        utils.escapeHtml(regConfirmVal) +
        '" placeholder="Ulangi kata sandi..." autocomplete="new-password" />' +
        '<button type="button" class="password-toggle-btn" data-action="toggle-reg-confirm" aria-label="Tampilkan konfirmasi kata sandi">' +
        icon(state.showRegConfirm ? 'eyeOff' : 'eye', 16) +
        '</button>' +
        '</div>' +
        '</div>' +
        '<button type="submit" class="btn-primary auth-submit-btn">' +
        icon('userPlus', 16) +
        '<span>Daftar & Masuk Sekarang</span>' +
        '</button>' +
        '</form>';
    }

    authEl.innerHTML =
      '<div class="auth-shell">' +
      '<div class="auth-showcase">' +
      '<div>' +
      '<div class="auth-brand-row">' +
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
      '</div>' +
      '<div style="margin-top:28px">' +
      '<h2 class="auth-hero-title">Atur Tugas Harian Lebih <span>Fokus, Rapi & Terukur</span></h2>' +
      '<p class="auth-hero-desc">Dashboard produktivitas modern dengan pengingat tenggat waktu otomatis, grafik progres mingguan, dan filter multi-kriteria.</p>' +
      '</div>' +
      '<div class="auth-features">' +
      '<div class="auth-feature-item">' +
      '<div class="auth-feature-icon">' +
      icon('barChart', 17) +
      '</div>' +
      '<div>' +
      '<p class="auth-feature-title">Analitik Produktivitas Mingguan</p>' +
      '<p class="auth-feature-sub">Pantau rasio penyelesaian dan aktivitas 7 hari terakhir.</p>' +
      '</div>' +
      '</div>' +
      '<div class="auth-feature-item">' +
      '<div class="auth-feature-icon amber">' +
      icon('alertTriangle', 17) +
      '</div>' +
      '<div>' +
      '<p class="auth-feature-title">Pengingat Tenggat Cerdas</p>' +
      '<p class="auth-feature-sub">Indikator otomatis untuk tugas jatuh tempo dan terlambat.</p>' +
      '</div>' +
      '</div>' +
      '<div class="auth-feature-item">' +
      '<div class="auth-feature-icon green">' +
      icon('shieldCheck', 17) +
      '</div>' +
      '<div>' +
      '<p class="auth-feature-title">Data Tersimpan Aman Per Akun</p>' +
      '<p class="auth-feature-sub">Setiap akun memiliki ruang tugas terpisah di LocalStorage.</p>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div class="auth-preview-card">' +
      '<div class="auth-preview-top">' +
      '<span>Target Produktivitas Hari Ini</span>' +
      '<span class="auth-preview-badge">Sinkronisasi Aktif</span>' +
      '</div>' +
      '<div class="auth-preview-bar"><div class="auth-preview-bar-fill"></div></div>' +
      '</div>' +
      '</div>' +
      '<div class="auth-form-panel">' +
      '<div class="auth-top-bar">' +
      '<div class="auth-tabs" role="tablist">' +
      '<button type="button" role="tab" class="auth-tab' +
      (state.authTab === 'login' ? ' active' : '') +
      '" data-action="switch-auth-tab" data-tab="login">Masuk</button>' +
      '<button type="button" role="tab" class="auth-tab' +
      (state.authTab === 'register' ? ' active' : '') +
      '" data-action="switch-auth-tab" data-tab="register">Daftar</button>' +
      '</div>' +
      '<button type="button" class="auth-theme-mini" data-action="toggle-theme" aria-label="Ganti tema tampilan" title="Ganti Dark/Light Mode">' +
      icon(state.theme === 'dark' ? 'sun' : 'moon', 17) +
      '</button>' +
      '</div>' +
      formHtml +
      '</div>' +
      '</div>';
  }

  function updatePasswordStrengthUI(pw) {
    var row = document.getElementById('pw-strength-row');
    if (!row) return;
    var s = getPasswordStrength(pw);
    row.innerHTML =
      '<div class="strength-bars">' +
      '<span class="strength-bar' +
      (s.level >= 1 ? ' ' + s.cls : '') +
      '"></span>' +
      '<span class="strength-bar' +
      (s.level >= 2 ? ' ' + s.cls : '') +
      '"></span>' +
      '<span class="strength-bar' +
      (s.level >= 3 ? ' ' + s.cls : '') +
      '"></span>' +
      '</div>' +
      '<span class="strength-label">' +
      s.label +
      '</span>';
  }

  function renderSidebar() {
    var icon = window.Taskify.icon;
    var utils = window.Taskify.utils;
    var store = window.Taskify.store;
    var constants = window.Taskify.constants;
    var state = store.state;
    if (!state.currentUser) return;

    var stats = store.getStats();
    var sidebarEl = document.getElementById('sidebar');
    var backdropEl = document.getElementById('sidebar-backdrop');

    if (state.sidebarOpen) {
      sidebarEl.classList.add('open');
      backdropEl.classList.add('open');
    } else {
      sidebarEl.classList.remove('open');
      backdropEl.classList.remove('open');
    }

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
            : stats.completed;
      var activeClass = state.statusFilter === item.id ? ' active-dark' : '';
      return (
        '<button type="button" class="nav-item' +
        activeClass +
        '" data-action="filter-status" data-status="' +
        item.id +
        '">' +
        '<span class="nav-item-left">' +
        icon(STATUS_ICONS[item.id], 16) +
        '<span>' +
        item.label +
        '</span>' +
        '</span>' +
        '<span class="nav-count">' +
        count +
        '</span>' +
        '</button>'
      );
    }).join('');

    var categoryHtml = constants.CATEGORIES.map(function (cat) {
      var count = stats.categoryCounts[cat] || 0;
      var activeClass = state.categoryFilter === cat ? ' active-primary' : '';
      return (
        '<button type="button" class="nav-item' +
        activeClass +
        '" data-action="filter-category" data-category="' +
        cat +
        '">' +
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

    var initials = utils.getInitials(state.currentUser.name);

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
      '<div class="sidebar-user-card">' +
      '<div class="sidebar-user-info">' +
      '<div class="user-avatar">' +
      utils.escapeHtml(initials) +
      '<span class="user-online-dot" title="Sesi aktif"></span>' +
      '</div>' +
      '<div class="user-text">' +
      '<p class="user-name">' +
      utils.escapeHtml(state.currentUser.name) +
      '</p>' +
      '<p class="user-email">' +
      utils.escapeHtml(state.currentUser.email) +
      '</p>' +
      '</div>' +
      '</div>' +
      '<button type="button" class="logout-icon-btn" data-action="logout" title="Keluar dari akun" aria-label="Keluar dari akun">' +
      icon('logOut', 15) +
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
      '" aria-label="Progres tugas selesai ' +
      stats.percentage +
      '%">' +
      '<defs>' +
      '<linearGradient id="taskifyGrad" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#7895F8" />' +
      '<stop offset="100%" stop-color="#42D6A4" />' +
      '</linearGradient>' +
      '</defs>' +
      '<circle cx="' +
      size / 2 +
      '" cy="' +
      size / 2 +
      '" r="' +
      radius +
      '" fill="none" stroke="#CFD9F5" stroke-width="' +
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
      '<nav class="nav-list">' +
      statusHtml +
      '</nav>' +
      '</div>' +
      '<div>' +
      '<div class="nav-section-header"><p class="nav-section-title">Kategori</p>' +
      resetCategoryBtn +
      '</div>' +
      '<nav class="nav-list">' +
      categoryHtml +
      '</nav>' +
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
      '<button type="button" class="clear-all-btn" data-action="request-clear-all"' +
      (stats.total === 0 ? ' disabled' : '') +
      '>' +
      icon('trash', 14) +
      '<span>Hapus Semua Data</span>' +
      '</button>' +
      '</div>';
  }

  function renderHeader() {
    var icon = window.Taskify.icon;
    var utils = window.Taskify.utils;
    var store = window.Taskify.store;
    var state = store.state;
    if (!state.currentUser) return;

    var stats = store.getStats();
    var now = new Date();
    var greeting = utils.getIndonesianGreeting(now, state.currentUser.name);
    var formattedDate = utils.formatIndonesianDate(now);

    var overduePill =
      stats.overdueCount > 0
        ? '<span class="alert-pill danger">' +
          icon('alertCircle', 14) +
          ' ' +
          stats.overdueCount +
          ' Terlambat</span>'
        : '';

    var dueSoonPill =
      stats.dueSoonCount > 0
        ? '<span class="alert-pill warning">' +
          icon('alertTriangle', 14) +
          ' ' +
          stats.dueSoonCount +
          ' Segera Jatuh Tempo</span>'
        : '';

    var analyticsActiveClass = state.showAnalytics ? ' active' : '';
    var analyticsBtnContent = state.showAnalytics
      ? icon('listChecks', 16) + '<span>Sembunyikan Analitik</span>'
      : icon('barChart', 16) + '<span>Lihat Analitik</span>';

    document.getElementById('dashboard-header').innerHTML =
      '<div class="header-inner">' +
      '<div class="header-left">' +
      '<button type="button" class="hamburger-btn" data-action="open-sidebar" aria-label="Buka menu navigasi">' +
      icon('menu', 20) +
      '</button>' +
      '<div>' +
      '<div class="header-badges">' +
      '<span class="date-pill">' +
      icon('calendar', 14) +
      ' ' +
      formattedDate +
      '</span>' +
      overduePill +
      dueSoonPill +
      '</div>' +
      '<h1 class="header-greeting">' +
      utils.escapeHtml(greeting) +
      '</h1>' +
      '</div>' +
      '</div>' +
      '<div class="header-right">' +
      '<div class="header-progress-box">' +
      '<div class="header-progress-meta">' +
      '<span class="label">Progres Penyelesaian</span>' +
      '<span class="value">' +
      stats.completed +
      '/' +
      stats.total +
      ' (' +
      stats.percentage +
      '%)</span>' +
      '</div>' +
      '<div class="progress-track">' +
      '<div class="progress-fill" style="width: ' +
      stats.percentage +
      '%"></div>' +
      '</div>' +
      '</div>' +
      '<button type="button" class="analytics-toggle-btn' +
      analyticsActiveClass +
      '" data-action="toggle-analytics">' +
      analyticsBtnContent +
      '</button>' +
      '</div>' +
      '</div>';
  }

  function renderAnalytics() {
    var icon = window.Taskify.icon;
    var utils = window.Taskify.utils;
    var store = window.Taskify.store;
    var state = store.state;
    if (!state.currentUser) return;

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
        sub: 'Semua catatan aktif',
        iconName: 'listTodo',
        iconTone: 'primary',
      },
      {
        label: 'Tugas Selesai',
        value: stats.completed,
        sub: 'Berhasil dituntaskan',
        iconName: 'checkCircle',
        iconTone: 'success',
      },
      {
        label: 'Belum Selesai',
        value: stats.pending,
        sub:
          stats.overdueCount > 0
            ? stats.overdueCount + ' melewati tenggat'
            : 'Menunggu dikerjakan',
        iconName: 'clock',
        iconTone: 'warning',
      },
      {
        label: 'Produktivitas',
        value: stats.percentage + '%',
        sub:
          stats.percentage >= 75
            ? 'Performa sangat baik'
            : stats.total === 0
              ? 'Mulai tambah tugas'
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
    var maxPeak = weeklyData.reduce(function (m, d) {
      return Math.max(m, d.created, d.completed);
    }, 0);
    var maxDaily = Math.max(maxPeak, 3);

    var barsHtml = weeklyData
      .map(function (day) {
        var createdPct = Math.round((day.created / maxDaily) * 100);
        var completedPct = Math.round((day.completed / maxDaily) * 100);
        var createdH = day.created === 0 ? 4 : Math.max(createdPct, 10);
        var completedH = day.completed === 0 ? 4 : Math.max(completedPct, 10);
        var createdOp = day.created === 0 ? 0.25 : 1;
        var completedOp = day.completed === 0 ? 0.25 : 1;

        return (
          '<div class="weekly-day-col">' +
          '<div class="weekly-tooltip">' +
          day.fullDate +
          ': ' +
          day.created +
          ' dibuat, ' +
          day.completed +
          ' selesai</div>' +
          '<div class="weekly-bars-pair">' +
          '<div class="weekly-bar created" style="height:' +
          createdH +
          '%;opacity:' +
          createdOp +
          '" title="Dibuat: ' +
          day.created +
          '"></div>' +
          '<div class="weekly-bar completed" style="height:' +
          completedH +
          '%;opacity:' +
          completedOp +
          '" title="Selesai: ' +
          day.completed +
          '"></div>' +
          '</div>' +
          '<span class="weekly-day-label' +
          (day.isToday ? ' today' : '') +
          '">' +
          day.label +
          '</span>' +
          '</div>'
        );
      })
      .join('');

    sectionEl.innerHTML =
      '<div class="kpi-grid">' +
      kpiHtml +
      '</div>' +
      '<div class="card weekly-chart-card">' +
      '<div class="weekly-chart-header">' +
      '<div class="weekly-title-wrap">' +
      '<div class="kpi-icon primary">' +
      icon('barChart', 17) +
      '</div>' +
      '<div>' +
      '<h2 class="weekly-title">Grafik Aktivitas Tugas Mingguan</h2>' +
      '<p class="weekly-subtitle">Perbandingan tugas dibuat dan diselesaikan dalam 7 hari terakhir</p>' +
      '</div>' +
      '</div>' +
      '<div class="weekly-legend">' +
      '<span class="legend-item"><span class="legend-dot created"></span>Dibuat</span>' +
      '<span class="legend-item"><span class="legend-dot completed"></span>Selesai</span>' +
      '</div>' +
      '</div>' +
      '<div class="weekly-bars-grid">' +
      barsHtml +
      '</div>' +
      '</div>';
  }

  function renderTaskForm() {
    var icon = window.Taskify.icon;
    var constants = window.Taskify.constants;
    var utils = window.Taskify.utils;
    var state = window.Taskify.store.state;
    if (!state.currentUser) return;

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

    var errs = state.formErrors || {};

    document.getElementById('task-form-section').innerHTML =
      '<div class="form-header">' +
      '<div>' +
      '<h2 class="section-title">Tambah Tugas Baru</h2>' +
      '<p class="section-subtitle">Catat rencana kerja, prioritas, dan target tenggat waktu Anda.</p>' +
      '</div>' +
      '<button type="button" class="desc-toggle-btn" id="toggle-desc-btn">' +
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
      '" placeholder="Contoh: Menyelesaikan laporan proyek PBO..." />' +
      (errs.title ? '<p class="field-error">' + errs.title + '</p>' : '') +
      '</div>' +
      '<div class="field-group">' +
      '<label class="field-label" for="task-priority-select">' +
      icon('flag', 13) +
      'Prioritas</label>' +
      '<select id="task-priority-select" class="input-control">' +
      prioOpts +
      '</select>' +
      '</div>' +
      '<div class="field-group">' +
      '<label class="field-label" for="task-category-select">' +
      icon('tag', 13) +
      'Kategori <span class="required-star">*</span></label>' +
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
      'Deadline <span class="required-star">*</span></label>' +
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
      '<textarea id="task-description-input" rows="2" class="input-control" placeholder="Tambahkan catatan, langkah kerja, atau detail penting lainnya...">' +
      utils.escapeHtml(valDesc) +
      '</textarea>' +
      '</div>' +
      '<div class="form-actions">' +
      '<button type="submit" class="btn-primary">' +
      icon('plus', 16) +
      '<span>Tambah Tugas</span>' +
      '</button>' +
      '</div>' +
      '</form>';
  }

  function renderSearchBar() {
    var icon = window.Taskify.icon;
    var constants = window.Taskify.constants;
    var utils = window.Taskify.utils;
    var store = window.Taskify.store;
    var state = store.state;
    if (!state.currentUser) return;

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
      '" placeholder="Cari tugas berdasarkan nama atau deskripsi..." aria-label="Cari tugas" />' +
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
      '</div>';
  }

  function updateSearchSummaryOnly() {
    var icon = window.Taskify.icon;
    var store = window.Taskify.store;
    var state = store.state;
    var filtered = store.getFilteredTasks();
    var summaryEl = document.getElementById('search-summary-row');
    if (!summaryEl) return;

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

  function renderTaskList() {
    var icon = window.Taskify.icon;
    var utils = window.Taskify.utils;
    var store = window.Taskify.store;
    var state = store.state;
    if (!state.currentUser) return;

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
          : 'Tambahkan tugas pertama Anda menggunakan formulir di atas. Semua tugas tersimpan otomatis di akun Anda.') +
        '</p>' +
        (isFilteredEmpty
          ? '<button type="button" class="btn-primary" style="margin-top:18px" data-action="reset-filters">' +
            icon('rotateCcw', 14) +
            '<span>Reset Semua Filter</span></button>'
          : '') +
        '</div>';
      return;
    }

    listEl.innerHTML = tasks
      .map(function (task) {
        var dlStatus = utils.getDeadlineStatus(task.deadline, task.completed);
        var stripCls = PRIORITY_STRIP_CLASS[task.priority] || 'prio-sedang';
        var cardClasses = ['card', 'task-card', stripCls];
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
          '<button type="button" class="task-checkbox' +
          (task.completed ? ' checked' : '') +
          '" data-action="toggle-task" data-id="' +
          task.id +
          '" aria-label="' +
          (task.completed
            ? 'Tandai sebagai belum selesai'
            : 'Tandai sebagai selesai') +
          '">' +
          icon('check', 14, 3) +
          '</button>' +
          '<div class="task-body">' +
          '<button type="button" class="task-title-btn" data-action="view-task" data-id="' +
          task.id +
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
          task.id +
          '">' +
          icon('eye', 14) +
          '<span>Detail</span></button>' +
          '<button type="button" class="action-btn" data-action="edit-task" data-id="' +
          task.id +
          '">' +
          icon('edit', 14) +
          '<span>Edit</span></button>' +
          '<button type="button" class="action-btn delete" data-action="delete-task" data-id="' +
          task.id +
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

    if (!state.currentUser) {
      root.innerHTML = '';
      return;
    }

    // 1. Task Detail Modal
    if (state.detailTaskId) {
      var detailTask = store.findTask(state.detailTaskId);
      if (!detailTask) {
        state.detailTaskId = null;
        root.innerHTML = '';
        return;
      }

      var dlStatus = utils.getDeadlineStatus(detailTask.deadline, detailTask.completed);
      var catBadge = CATEGORY_BADGE_CLASS[detailTask.category] || 'badge-cat-kerja';
      var prioBadge = PRIORITY_BADGE_CLASS[detailTask.priority] || 'badge-prio-sedang';

      root.innerHTML =
        '<div class="modal-overlay" data-action="close-modal">' +
        '<div class="modal-box" role="dialog" aria-modal="true">' +
        '<div class="modal-head">' +
        '<div>' +
        '<span class="badge ' +
        (detailTask.completed ? 'badge-cat-pribadi' : 'badge-cat-kerja') +
        '">' +
        icon('checkCircle', 12) +
        ' ' +
        (detailTask.completed ? 'Tugas Selesai' : 'Belum Selesai') +
        '</span>' +
        '<h2 class="modal-title" style="margin-top:10px' +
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
        '</div>' +
        '<div class="modal-footer">' +
        '<button type="button" class="btn-secondary" data-action="detail-toggle" data-id="' +
        detailTask.id +
        '">' +
        icon('checkCircle', 15) +
        '<span>' +
        (detailTask.completed ? 'Tandai Belum Selesai' : 'Tandai Selesai') +
        '</span></button>' +
        '<button type="button" class="btn-primary" data-action="detail-edit" data-id="' +
        detailTask.id +
        '">' +
        icon('edit', 15) +
        '<span>Edit Tugas</span></button>' +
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

      var eTitle = curTitleEl ? curTitleEl.value : editTask.title;
      var eDesc = curDescEl ? curDescEl.value : editTask.description || '';
      var ePrio = curPrioEl ? curPrioEl.value : editTask.priority;
      var eCat = curCatEl ? curCatEl.value : editTask.category;
      var eDl = curDlEl ? curDlEl.value : editTask.deadline;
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
        '<div class="modal-box" role="dialog" aria-modal="true">' +
        '<div class="modal-head">' +
        '<div>' +
        '<h2 class="modal-title">Edit Tugas</h2>' +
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
        '" />' +
        (eErrs.title ? '<p class="field-error">' + eErrs.title + '</p>' : '') +
        '</div>' +
        '<div class="field-group">' +
        '<label class="field-label" for="edit-task-desc">Deskripsi (Opsional)</label>' +
        '<textarea id="edit-task-desc" rows="3" class="input-control" placeholder="Tambahkan detail atau catatan tugas...">' +
        utils.escapeHtml(eDesc) +
        '</textarea>' +
        '</div>' +
        '<div class="edit-form-row">' +
        '<div class="field-group">' +
        '<label class="field-label" for="edit-task-priority">' +
        icon('flag', 13) +
        'Prioritas</label>' +
        '<select id="edit-task-priority" class="input-control">' +
        ePrioOpts +
        '</select>' +
        '</div>' +
        '<div class="field-group">' +
        '<label class="field-label" for="edit-task-category">' +
        icon('tag', 13) +
        'Kategori <span class="required-star">*</span></label>' +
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
        'Deadline <span class="required-star">*</span></label>' +
        '<input id="edit-task-deadline" type="date" class="input-control' +
        (eErrs.deadline ? ' has-error' : '') +
        '" value="' +
        utils.escapeHtml(eDl) +
        '" />' +
        (eErrs.deadline ? '<p class="field-error">' + eErrs.deadline + '</p>' : '') +
        '</div>' +
        '</div>' +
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
        '<div class="modal-box sm" role="alertdialog" aria-modal="true">' +
        '<div class="modal-head">' +
        '<div class="confirm-header-row">' +
        '<div class="confirm-icon-box">' +
        icon('alertTriangle', 20) +
        '</div>' +
        '<div>' +
        '<h2 class="modal-title" style="font-size:16px">Hapus Tugas?</h2>' +
        '<p class="confirm-message">Apakah Anda yakin ingin menghapus tugas "' +
        utils.escapeHtml(delTask.title) +
        '"? Tindakan ini tidak dapat dibatalkan.</p>' +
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

    // 4. Clear All Data Confirmation
    if (state.confirmClearAll) {
      root.innerHTML =
        '<div class="modal-overlay" data-action="close-modal">' +
        '<div class="modal-box sm" role="alertdialog" aria-modal="true">' +
        '<div class="modal-head">' +
        '<div class="confirm-header-row">' +
        '<div class="confirm-icon-box">' +
        icon('alertTriangle', 20) +
        '</div>' +
        '<div>' +
        '<h2 class="modal-title" style="font-size:16px">Hapus Seluruh Data Tugas?</h2>' +
        '<p class="confirm-message">Semua tugas milik akun ini yang tersimpan di LocalStorage akan dihapus permanen.</p>' +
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

  function showToast(type, title, message) {
    var icon = window.Taskify.icon;
    var utils = window.Taskify.utils;
    var toastRoot = document.getElementById('toast-root');
    if (!toastRoot) return;

    var iconName =
      type === 'success' ? 'checkCircle' : type === 'danger' ? 'alertCircle' : 'info';

    var toastEl = document.createElement('div');
    toastEl.className = 'toast-item ' + (type || 'info');
    toastEl.setAttribute('role', 'status');
    toastEl.innerHTML =
      '<span class="toast-icon">' +
      icon(iconName, 18) +
      '</span>' +
      '<div class="toast-body">' +
      '<p class="toast-title">' +
      utils.escapeHtml(title) +
      '</p>' +
      (message ? '<p class="toast-msg">' + utils.escapeHtml(message) + '</p>' : '') +
      '</div>' +
      '<button type="button" class="toast-close" aria-label="Tutup notifikasi">' +
      icon('x', 15) +
      '</button>';

    while (toastRoot.children.length >= 4) {
      toastRoot.removeChild(toastRoot.firstChild);
    }

    var timer = setTimeout(function () {
      if (toastEl.parentNode) toastEl.parentNode.removeChild(toastEl);
    }, 3200);

    toastEl.querySelector('.toast-close').addEventListener('click', function () {
      clearTimeout(timer);
      if (toastEl.parentNode) toastEl.parentNode.removeChild(toastEl);
    });

    toastRoot.appendChild(toastEl);
  }

  function renderAll() {
    renderAuthView();
    if (!window.Taskify.store.state.currentUser) {
      renderModals();
      return;
    }
    renderSidebar();
    renderHeader();
    renderAnalytics();
    renderTaskForm();
    renderSearchBar();
    renderTaskList();
    renderModals();
  }

  window.Taskify.ui = {
    renderAuthView: renderAuthView,
    updatePasswordStrengthUI: updatePasswordStrengthUI,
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
