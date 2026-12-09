const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// 1. Register Khusus Pendonor (Publik)
exports.registerDonor = async (req, res) => {
  const { nama, email, password, golongan_darah, no_hp } = req.body;
  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email sudah terdaftar.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO users (nama, email, password, role, golongan_darah, no_hp) VALUES (?, ?, ?, "pendonor", ?, ?)',
      [nama, email, hashedPassword, golongan_darah, no_hp]
    );

    res.status(201).json({ message: 'Registrasi pendonor berhasil! Silakan login.' });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// 2. Login Universal (Untuk 5 Role)
exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'Email tidak ditemukan.' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Password salah.' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, nama: user.nama, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
        golongan_darah: user.golongan_darah,
        nama_instansi: user.nama_instansi
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
  }
};

// 3. Super Admin: Tambah Akun Role Apapun (Admin UTD, Admin Lab, RS, Super Admin)
exports.createUserBySuperAdmin = async (req, res) => {
  const { nama, email, password, role, golongan_darah, nama_instansi, no_hp } = req.body;
  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Email sudah digunakan.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO users (nama, email, password, role, golongan_darah, nama_instansi, no_hp) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [nama, email, hashedPassword, role, golongan_darah || null, nama_instansi || null, no_hp || null]
    );

    res.status(201).json({ message: `Akun dengan role ${role} berhasil dibuat.` });
  } catch (error) {
    res.status(500).json({ message: 'Gagal membuat akun', error: error.message });
  }
};

// 4. Super Admin: Lihat Semua User & Ubah Role
exports.getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, nama, email, role, golongan_darah, nama_instansi, no_hp, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data pengguna', error: error.message });
  }
};

exports.updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role, nama_instansi } = req.body;
  try {
    await db.query('UPDATE users SET role = ?, nama_instansi = ? WHERE id = ?', [role, nama_instansi || null, id]);
    res.json({ message: 'Role pengguna berhasil diperbarui.' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal memperbarui role', error: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM users WHERE id = ?', [id]);
    res.json({ message: 'Pengguna berhasil dihapus.' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus pengguna', error: error.message });
  }
};