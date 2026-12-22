# Taskify — Smart Task Management Dashboard

Taskify adalah aplikasi manajemen tugas modern berbasis **HTML5 + CSS3 + Vanilla JavaScript** dengan sistem **Login & Registrasi per akun**, desain Dark/Light Mode glassmorphism, sidebar biru muda, analitik produktivitas mingguan, pengingat tenggat waktu, dan penyimpanan permanen di **LocalStorage** — **tanpa memerlukan Node.js**.

## Struktur Folder Project

```text
├── index.html
├── README.md
├── css/
│   └── styles.css
└── js/
    ├── icons.js
    ├── storage.js
    ├── dateUtils.js
    ├── state.js
    ├── render.js
    └── app.js
```

## Fitur Utama

- **Autentikasi Login & Daftar Akun**: Registrasi akun baru, login dengan validasi & opsi *Ingat sesi login*, indikator kekuatan password, toggle lihat/sembunyikan kata sandi, tombol **Masuk Cepat dengan Akun Demo**, serta isolasi data tugas per pengguna di LocalStorage.
- **Dashboard Analitik & Sidebar PRO**: Kartu profil pengguna dengan tombol keluar (Logout), circular progress chart animasi, 4 KPI produktivitas, dan grafik aktivitas mingguan 7 hari terakhir.
- **Manajemen Tugas Lengkap**: Tambah tugas (dengan deskripsi opsional), edit tanpa duplikasi, detail modal, toggle selesai (*strikethrough*), konfirmasi hapus, pencarian + filter multi-kriteria + sorting, serta pengingat tenggat waktu (*Terlambat* / *Segera Jatuh Tempo*).

## Cara Menjalankan Website

1. Buka folder project (`c:\Users\Lenovo\Downloads\Project Akhir PBO`) di File Explorer.
2. **Klik dua kali** file `index.html` untuk membukanya langsung di Chrome atau Edge.
3. *(Opsional)* Jika memakai VS Code dengan ekstensi **Live Server**, klik kanan `index.html` → **Open with Live Server**.
