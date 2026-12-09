# 🩸 Sistem Informasi Bank Darah PMI (UTD)

Aplikasi manajemen donor darah, ketersediaan stok laboratorium, serta distribusi darah ke mitra rumah sakit berbasis **Node.js (Express)**, **React.js (Vite + Tailwind CSS)**, dan **MySQL**, dilengkapi dengan fitur **notifikasi Gmail otomatis**.

---

## ✨ Fitur Utama & Pembagian Role

Sistem ini memiliki **5 Role** dengan hak akses dan alur kerja yang saling terintegrasi:

1. **Publik (Tanpa Login)**
   - Memantau ketersediaan 8 golongan darah (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`) secara *real-time* beserta indikator status (**Aman** ≥ 5 kantong, **Menipis** < 5 kantong).
2. **Pendonor (`pendonor`)**
   - Registrasi mandiri dan login ke portal donor.
   - Mengajukan jadwal donor darah beserta data kesehatan dasar ke Admin UTD.
   - Memantau status pengajuan dan riwayat donor.
3. **Admin UTD (`admin_utd`)**
   - Memverifikasi pengajuan donor yang masuk.
   - **Otomatisasi Gmail:** Saat menekan tombol **Setujui**, sistem otomatis mengirimkan email ke Gmail pendonor berisi detail jadwal, lokasi UTD, dan syarat medis sebelum donor.
   - Mengelola permintaan kantong darah dari Mitra Rumah Sakit (stok darah otomatis berkurang saat status disetujui menjadi *Siap Diambil*).
4. **Admin Lab (`admin_lab`)**
   - Memproses kantong darah dari pendonor yang telah disetujui UTD.
   - Menginput hasil uji saring darah; jika dinyatakan **Lolos**, stok kantong darah di database otomatis bertambah.
5. **Mitra Rumah Sakit (`rumah_sakit`)**
   - Mengecek ketersediaan stok darah di UTD PMI secara langsung.
   - Mengajukan permintaan pengambilan darah untuk kebutuhan pasien dan memantau statusnya (*Diproses*, *Siap Diambil*, *Selesai*, atau *Ditolak*).
6. **Super Admin (`super_admin`)**
   - Mengelola seluruh akun pengguna (membuat akun Admin UTD, Admin Lab, dan Mitra RS, mengubah role, serta menghapus akun).

---

## 🛠️ Teknologi yang Digunakan

- **Frontend:** React.js (Vite), Tailwind CSS, React Router DOM, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, MySQL2, JSON Web Token (JWT), Bcrypt.js, Nodemailer
- **Database:** MySQL

---

## 🚀 Cara Menjalankan Proyek (Lokal)

### 1. Clone Repositori
```bash
git clone [https://github.com/username-kamu/bank-darah-pmi.git](https://github.com/username-kamu/bank-darah-pmi.git)
cd bank-darah-pmi
