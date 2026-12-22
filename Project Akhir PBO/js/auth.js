(function () {
  const USERS_KEY = "taskify_users";
  const SESSION_KEY = "taskify_session";

  const authScreen = document.getElementById("auth-screen");
  const appShell = document.getElementById("app-shell");
  const authForm = document.getElementById("auth-form");
  const authSubtitle = document.getElementById("auth-subtitle");
  const nameGroup = document.getElementById("name-group");
  const nameInput = document.getElementById("auth-name");
  const emailInput = document.getElementById("auth-email");
  const passwordInput = document.getElementById("auth-password");
  const authError = document.getElementById("auth-error");
  const authSubmitBtn = document.getElementById("auth-submit-btn");
  const authSwitchText = document.getElementById("auth-switch-text");
  const authToggleBtn = document.getElementById("auth-toggle-btn");
  const welcomeUser = document.getElementById("welcome-user");
  const logoutBtn = document.getElementById("logout-btn");

  let isRegisterMode = false;

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  }

  function showApp(user) {
    authScreen.style.display = "none";
    appShell.style.display = "";
    if (welcomeUser) {
      welcomeUser.textContent = `Halo, ${user.name} (${user.email})`;
    }
  }

  function showAuth() {
    appShell.style.display = "none";
    authScreen.style.display = "flex";
    authForm.reset();
    authError.textContent = "";
  }

  function updateMode() {
    authError.textContent = "";
    if (isRegisterMode) {
      authSubtitle.textContent = "Buat akun baru untuk mulai menggunakan Taskify";
      nameGroup.style.display = "flex";
      nameInput.required = true;
      authSubmitBtn.textContent = "Daftar";
      authSwitchText.textContent = "Sudah punya akun?";
      authToggleBtn.textContent = "Masuk di sini";
    } else {
      authSubtitle.textContent = "Masuk untuk mengelola tugas harianmu";
      nameGroup.style.display = "none";
      nameInput.required = false;
      authSubmitBtn.textContent = "Masuk";
      authSwitchText.textContent = "Belum punya akun?";
      authToggleBtn.textContent = "Daftar sekarang";
    }
  }

  authToggleBtn.addEventListener("click", () => {
    isRegisterMode = !isRegisterMode;
    updateMode();
  });

  authForm.addEventListener("submit", (e) => {
    e.preventDefault();
    authError.textContent = "";

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const users = getUsers();

    if (isRegisterMode) {
      const name = nameInput.value.trim();
      if (!name) {
        authError.textContent = "Nama lengkap wajib diisi.";
        return;
      }
      if (users.some((u) => u.email === email)) {
        authError.textContent = "Email sudah terdaftar. Silakan masuk.";
        return;
      }

      const newUser = { name, email, password };
      users.push(newUser);
      saveUsers(users);
      localStorage.setItem(SESSION_KEY, JSON.stringify({ name, email }));
      showApp(newUser);
    } else {
      const user = users.find((u) => u.email === email && u.password === password);
      if (!user) {
        authError.textContent = "Email atau password salah.";
        return;
      }

      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ name: user.name, email: user.email })
      );
      showApp(user);
    }
  });

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem(SESSION_KEY);
      showAuth();
    });
  }

  // Cek sesi saat halaman dibuka
  const activeSession = getSession();
  if (activeSession) {
    showApp(activeSession);
  } else {
    showAuth();
  }
})();
