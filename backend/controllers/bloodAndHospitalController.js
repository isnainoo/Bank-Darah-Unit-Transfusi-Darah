const db = require('../config/db');

// 1. Publik / Semua Role: Cek Ketersediaan 8 Golongan Darah
exports.getBloodStocks = async (req, res) => {
  try {
    const [stocks] = await db.query('SELECT * FROM blood_stocks ORDER BY id ASC');
    res.json(stocks);
  } catch (error) {
    res.status(500).json({ message: 'Gagal memuat stok darah', error: error.message });
  }
};

// 2. Mitra RS: Ajukan Pengambilan Darah ke PMI
exports.createHospitalRequest = async (req, res) => {
  const { golongan_darah, jumlah_kantong, tanggal_pengambilan, keterangan_pasien } = req.body;
  const hospital_id = req.user.id;

  try {
    // Buat kode unik otomatis seperti #REQ-025
    const [countRows] = await db.query('SELECT COUNT(*) AS total FROM hospital_requests');
    const nextNum = String(countRows[0].total + 1).padStart(3, '0');
    const kode_request = `#REQ-${nextNum}`;

    await db.query(
      'INSERT INTO hospital_requests (kode_request, hospital_id, golongan_darah, jumlah_kantong, tanggal_pengambilan, keterangan_pasien, keterangan_pmi) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [kode_request, hospital_id, golongan_darah, jumlah_kantong, tanggal_pengambilan, keterangan_pasien, 'Menunggu konfirmasi PMI']
    );

    res.status(201).json({ message: `Permintaan darah ${kode_request} berhasil diajukan ke PMI.` });
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengajukan permintaan darah', error: error.message });
  }
};

// 3. Mitra RS: Lihat Riwayat Permintaan RS Sendiri
exports.getMyHospitalRequests = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM hospital_requests WHERE hospital_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Gagal memuat riwayat permintaan RS', error: error.message });
  }
};

// 4. Admin UTD: Lihat Semua Permintaan Masuk dari RS
exports.getAllHospitalRequests = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT hr.*, u.nama_instansi AS nama_rs, u.nama AS pic_rs 
      FROM hospital_requests hr
      JOIN users u ON hr.hospital_id = u.id
      ORDER BY hr.created_at DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Gagal memuat daftar permintaan RS', error: error.message });
  }
};

// 5. Admin UTD: Proses Permintaan RS & Kurangi Stok Otomatis
exports.updateHospitalRequestStatus = async (req, res) => {
  const { id } = req.params;
  const { status, keterangan_pmi } = req.body; // 'Siap Diambil', 'Selesai', atau 'Ditolak'

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [reqRows] = await conn.query('SELECT * FROM hospital_requests WHERE id = ?', [id]);
    if (reqRows.length === 0) throw new Error('Permintaan RS tidak ditemukan.');

    const hospReq = reqRows[0];

    // Jika disetujui (Siap Diambil) dari status sebelumnya 'Diproses', kurangi stok darah
    if (status === 'Siap Diambil' && hospReq.status === 'Diproses') {
      const [stockRows] = await conn.query(
        'SELECT jumlah_kantong FROM blood_stocks WHERE golongan_darah = ?',
        [hospReq.golongan_darah]
      );

      if (stockRows[0].jumlah_kantong < hospReq.jumlah_kantong) {
        throw new Error(`Stok darah ${hospReq.golongan_darah} tidak mencukupi (Tersisa ${stockRows[0].jumlah_kantong} kantong).`);
      }

      await conn.query(
        'UPDATE blood_stocks SET jumlah_kantong = jumlah_kantong - ? WHERE golongan_darah = ?',
        [hospReq.jumlah_kantong, hospReq.golongan_darah]
      );
    }

    await conn.query(
      'UPDATE hospital_requests SET status = ?, keterangan_pmi = ? WHERE id = ?',
      [status, keterangan_pmi || '', id]
    );

    await conn.commit();
    res.json({ message: `Status permintaan ${hospReq.kode_request} berhasil diperbarui menjadi ${status}.` });
  } catch (error) {
    await conn.rollback();
    res.status(400).json({ message: error.message });
  } finally {
    conn.release();
  }
};