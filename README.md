# Taskify — Smart Task Management Dashboard (HTML5 + CSS3 + Vanilla JS)

Taskify adalah aplikasi manajemen tugas modern dengan desain SaaS premium, autentikasi multi-akun lokal, sidebar progres, Dark/Light Mode tanpa kedip (*anti-FOUC*), analitik mingguan & per kategori, pengingat tenggat waktu, backup JSON/CSV, dan penyimpanan permanen di **LocalStorage** — **tanpa memerlukan Node.js atau proses build**.

## Fitur Utama

- **Autentikasi Lokal (Login / Register)**
  - Tampilan masuk/daftar dengan *tab switcher*, ikon tampil/sembunyi password, dan tombol ganti tema langsung di layar login.
  - Setiap akun memiliki ruang data tugas terpisah di `LocalStorage`.
  - Validasi sesi otomatis (jika data akun terhapus, sesi kedaluwarsa dibersihkan dengan aman).
  - *Catatan:* Autentikasi ini ditujukan untuk penggunaan demo lokal di browser (tanpa backend).
- **Dashboard & Analitik Produktivitas**
  - Header terintegrasi dengan sapaan personal, badge tanggal, profil pengguna, serta tombol filter cepat untuk tugas **Terlambat** & **Segera Jatuh Tempo**.
  - 4 kartu KPI (`Total Tugas`, `Tugas Selesai`, `Belum Selesai`, `Produktivitas`).
  - **Grafik Aktivitas 7 Hari Terakhir** dengan garis bantu, label angka, total mingguan, serta tooltip ramah keyboard & anti-terpotong.
  - **Progres per Kategori** interaktif (klik kategori untuk langsung menyaring daftar tugas).
  - Preferensi tampil/sembunyi panel analitik tersimpan otomatis.
- **Manajemen Tugas Lengkap**
  - Tambah tugas dengan **preset tenggat cepat** (`Hari ini`, `Besok`, `+3 hari`, `+7 hari`) dan deskripsi opsional.
  - Edit tugas lengkap termasuk toggle status selesai langsung dari modal edit.
  - Modal detail menampilkan deskripsi, metadata, tanggal dibuat, terakhir diperbarui, dan waktu selesai.
  - Hapus tugas dengan konfirmasi **dan tombol Urungkan (Undo)** di notifikasi toast.
  - Aksi massal **Hapus Selesai** dan **Hapus Semua** dengan dialog konfirmasi.
  - Tombol **Muat Contoh Tugas** pada akun kosong untuk mencoba seluruh fitur dashboard dengan cepat.
- **Pencarian, Filter Pintar & Pengurutan**
  - Filter status (`Semua`, `Belum Selesai`, `Terlambat`, `Segera Jatuh Tempo`, `Selesai`), kategori, prioritas, serta 6 opsi pengurutan.
  - *Active filter chips* yang bisa dihapus satu per satu.
  - Peringatan otomatis bila tugas baru yang ditambahkan tersembunyi oleh filter aktif.
- **Cadangan & Ekspor Data**
  - **Ekspor JSON** & **Impor JSON** (kompatibel `version: 1`, validasi ketat, melewati ID duplikat, batas ukuran 5 MB).
  - **Ekspor CSV (Excel)** dengan UTF-8 BOM dan proteksi *CSV formula injection*.
- **Aksesibilitas & Tampilan**
  - Dukungan penuh Dark/Light Mode (termasuk `color-scheme` untuk date picker & scrollbar).
  - Manajemen fokus modal, label ARIA lengkap, serta dukungan `prefers-reduced-motion`.
  - Responsif untuk desktop, tablet, dan ponsel.

## Shortcut Keyboard

| Shortcut | Fungsi |
| :--- | :--- |
| `Ctrl+K` / `Cmd+K` atau `/` | Fokus ke kolom pencarian tugas |
| `N` | Fokus ke input nama tugas baru |
| `Esc` | Menutup modal atau sidebar mobile |

## Struktur Folder Project

```text
├── index.html
├── README.md
├── css/
│   └── styles.css
└── js/
    ├── icons.js
    ├── storage.js
    ├── auth.js
    ├── dateUtils.js
    ├── state.js
    ├── render.js
    └── app.js
```

## Cara Menjalankan Website

1. **Langsung di Browser (Paling Cepat)**
   - Buka folder project `Project Akhir PBO` di File Explorer.
   - **Klik dua kali** file `index.html` untuk membukanya langsung di Google Chrome / Microsoft Edge / Firefox.
2. **Atau lewat VS Code Live Server**
   - Klik kanan `index.html` di VS Code → pilih **Open with Live Server**.
