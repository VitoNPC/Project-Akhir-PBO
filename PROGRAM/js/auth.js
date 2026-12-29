(function () {
  'use strict';

  window.Taskify = window.Taskify || {};

  var USERS_KEY = 'taskify_users_v1';
  var SESSION_KEY = 'taskify_session_v1';

  function generateUserId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'user-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  }

  function generateSalt() {
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      var bytes = new Uint8Array(12);
      window.crypto.getRandomValues(bytes);
      var out = '';
      for (var i = 0; i < bytes.length; i += 1) {
        out += bytes[i].toString(16).padStart(2, '0');
      }
      return out;
    }
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  // Hash sinkron sederhana untuk autentikasi demo lokal (LocalStorage tanpa backend)
  function hashPassword(password, salt) {
    var input = salt + ':' + password + ':taskify';
    var h1 = 0xdeadbeef ^ input.length;
    var h2 = 0x41c6ce57 ^ input.length;
    for (var i = 0; i < input.length; i += 1) {
      var ch = input.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }

  function loadUsers() {
    try {
      var raw = window.localStorage.getItem(USERS_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Gagal membaca data pengguna dari LocalStorage:', error);
      return [];
    }
  }

  function saveUsers(users) {
    try {
      window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
      return true;
    } catch (error) {
      console.error('Gagal menyimpan data pengguna ke LocalStorage:', error);
      return false;
    }
  }

  function getSession() {
    try {
      var raw = window.localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.userId !== 'string' || typeof parsed.username !== 'string') {
        return null;
      }

      // Pastikan akun dari sesi masih terdaftar di penyimpanan lokal
      var users = loadUsers();
      var exists = users.some(function (u) {
        return u && u.id === parsed.userId;
      });
      if (!exists) {
        clearSession();
        return null;
      }

      return parsed;
    } catch (error) {
      return null;
    }
  }

  function saveSession(user) {
    var session = {
      userId: user.id,
      name: user.name,
      username: user.username,
      loginAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch (error) {
      console.error('Gagal menyimpan sesi login:', error);
    }
    return session;
  }

  function clearSession() {
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch (error) {
      console.error('Gagal menghapus sesi login:', error);
    }
  }

  function register(payload) {
    var name = (payload.name || '').trim();
    var username = (payload.username || '').trim();
    var password = payload.password || '';
    var confirmPassword = payload.confirmPassword || '';

    if (!name) {
      return { ok: false, error: 'Nama lengkap wajib diisi.' };
    }
    if (name.length > 60) {
      return { ok: false, error: 'Nama lengkap maksimal 60 karakter.' };
    }
    if (username.length < 3) {
      return { ok: false, error: 'Username minimal 3 karakter.' };
    }
    if (username.length > 32) {
      return { ok: false, error: 'Username maksimal 32 karakter.' };
    }
    if (/\s/.test(username)) {
      return { ok: false, error: 'Username tidak boleh mengandung spasi.' };
    }
    if (!/^[a-zA-Z0-9._-]+$/.test(username)) {
      return {
        ok: false,
        error: 'Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.',
      };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Password minimal 6 karakter.' };
    }
    if (password !== confirmPassword) {
      return { ok: false, error: 'Konfirmasi password tidak cocok.' };
    }

    var users = loadUsers();
    var lower = username.toLowerCase();
    var exists = users.some(function (u) {
      return u && u.username && u.username.toLowerCase() === lower;
    });

    if (exists) {
      return { ok: false, error: 'Username sudah terdaftar. Gunakan username lain.' };
    }

    var salt = generateSalt();
    var newUser = {
      id: generateUserId(),
      name: name,
      username: username,
      salt: salt,
      passwordHash: hashPassword(password, salt),
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    if (!saveUsers(users)) {
      return { ok: false, error: 'Gagal menyimpan akun ke penyimpanan browser.' };
    }

    var session = saveSession(newUser);
    return { ok: true, session: session };
  }

  function login(payload) {
    var username = (payload.username || '').trim();
    var password = payload.password || '';

    if (!username || !password) {
      return { ok: false, error: 'Username dan password wajib diisi.' };
    }

    var users = loadUsers();
    var lower = username.toLowerCase();
    var found = users.find(function (u) {
      return u && u.username && u.username.toLowerCase() === lower;
    });

    if (!found) {
      return { ok: false, error: 'Username tidak ditemukan. Silakan daftar terlebih dahulu.' };
    }

    var expectedHash = hashPassword(password, found.salt || '');
    if (expectedHash !== found.passwordHash) {
      return { ok: false, error: 'Password yang Anda masukkan salah.' };
    }

    var session = saveSession(found);
    return { ok: true, session: session };
  }

  function logout() {
    clearSession();
  }

  function isAuthenticated() {
    return getSession() !== null;
  }

  window.Taskify.auth = {
    getSession: getSession,
    register: register,
    login: login,
    logout: logout,
    isAuthenticated: isAuthenticated,
  };
})();
