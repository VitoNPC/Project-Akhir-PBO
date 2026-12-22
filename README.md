<!doctype html>
<html lang="id" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Taskify — Smart Task Management Dashboard</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@500;600;700&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="css/styles.css" />
  </head>
  <body>
    <div class="app-shell">
      <!-- Mobile/Tablet Sidebar Backdrop -->
      <div id="sidebar-backdrop" class="sidebar-backdrop" aria-hidden="true"></div>

      <!-- Left Light-Blue Sidebar -->
      <aside id="sidebar" class="sidebar" aria-label="Navigasi Sidebar Taskify"></aside>

      <!-- Main Dashboard Content -->
      <main class="main-content">
        <div class="dashboard-container">
          <!-- Header Dashboard -->
          <header id="dashboard-header" class="card header-card"></header>

          <!-- Dashboard Analytics & Weekly Chart -->
          <section
            id="analytics-section"
            class="analytics-section"
            aria-label="Dashboard Analitik Produktivitas"
          ></section>

          <!-- Form Tambah Tugas -->
          <section
            id="task-form-section"
            class="card form-card"
            aria-label="Form Tambah Tugas Baru"
          ></section>

          <!-- Search, Filter, and Sorting Bar -->
          <section
            id="search-bar-section"
            class="card search-card"
            aria-label="Pencarian, Filter, dan Pengurutan Tugas"
          ></section>

          <!-- Task List -->
          <section id="task-list-section" class="task-list-section" aria-label="Daftar Tugas"></section>
        </div>
      </main>
    </div>

    <!-- Modal Container (Detail, Edit, Confirm) -->
    <div id="modal-root"></div>

    <!-- Toast Notifications Container -->
    <div id="toast-root" class="toast-container" aria-live="polite"></div>

    <!-- Scripts loaded in order (classic defer for file:// compatibility without CORS errors) -->
    <script defer src="js/icons.js"></script>
    <script defer src="js/storage.js"></script>
    <script defer src="js/dateUtils.js"></script>
    <script defer src="js/state.js"></script>
    <script defer src="js/render.js"></script>
    <script defer src="js/app.js"></script>
  </body>
</html>
