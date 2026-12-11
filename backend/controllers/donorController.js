const db = require('../config/db');
const { sendDonorApprovalEmail } = require('../services/emailService');

// 1. Pendonor: Ajukan Jadwal Donor
exports.createDonorRequest = async (req, res) => {
  const { tanggal_donor, golongan_darah, berat_badan, riwayat_penyakit } = req.body;
  const donor_id = req.user.id;

  try {
    await db.query(
      'INSERT INTO donor_requests (donor_id, tanggal_donor, golongan_darah, berat_badan, riwayat_penyakit) VALUES (?, ?, ?, ?, ?)',
      [donor_id, tanggal_donor, golongan_darah, berat_badan, riwayat_penyakit || 'Tidak ada']
    );
    res.status(201).json({ message: 'Pengajuan jadwal donor berhasil dikirim ke Admin UTD.' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengajukan jadwal donor', error: error.message });
  }
};

// 2. Pendonor: Lihat Riwayat Donor Sendiri
exports.getMyDonorHistory = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM donor_requests WHERE donor_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil riwayat donor', error: error.message });
  }
};

// 3. Admin UTD: Lihat Semua Pengajuan Donor Masuk
exports.getAllDonorRequests = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT dr.*, u.nama AS nama_donor, u.email AS email_donor, u.no_hp 
      FROM donor_requests dr
      JOIN users u ON dr.donor_id = u.id
      ORDER BY dr.created_at DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Gagal memuat pengajuan donor', error: error.message });
  }
};

// 3b. Admin UTD: Lihat Daftar Semua Pendonor beserta Riwayat Terakhir Donor
exports.getAllDonorsForUTD = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        u.id,
        u.nama,
        u.email,
        u.no_hp,
        u.golongan_darah,
        u.created_at,
        (
          SELECT dr.tanggal_donor
          FROM donor_requests dr
          WHERE dr.donor_id = u.id
            AND dr.status IN ('Selesai_Lab', 'Disetujui_UTD')
          ORDER BY dr.tanggal_donor DESC, dr.id DESC
          LIMIT 1
        ) AS terakhir_donor,
        (
          SELECT dr.status
          FROM donor_requests dr
          WHERE dr.donor_id = u.id
            AND dr.status IN ('Selesai_Lab', 'Disetujui_UTD')
          ORDER BY dr.tanggal_donor DESC, dr.id DESC
          LIMIT 1
        ) AS status_terakhir_donor,
        (
          SELECT COUNT(*)
          FROM donor_requests dr
          WHERE dr.donor_id = u.id
            AND dr.status = 'Selesai_Lab'
        ) AS total_donor_selesai
      FROM users u
      WHERE u.role = 'pendonor'
      ORDER BY u.nama ASC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Gagal memuat daftar pendonor', error: error.message });
  }
};

// 4. Admin UTD: Setujui / Tolak Pengajuan + Kirim Gmail Otomatis
exports.verifyDonorByUTD = async (req, res) => {
  const { id } = req.params;
  const { status, catatan_petugas } = req.body; // status: 'Disetujui_UTD' atau 'Ditolak'

  try {
    // Ambil data pendonor untuk kebutuhan email
    const [rows] = await db.query(`
      SELECT dr.*, u.nama AS nama_donor, u.email AS email_donor 
      FROM donor_requests dr
      JOIN users u ON dr.donor_id = u.id
      WHERE dr.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Data pengajuan tidak ditemukan.' });
    }

    const requestData = rows[0];

    await db.query(
      'UPDATE donor_requests SET status = ?, catatan_petugas = ? WHERE id = ?',
      [status, catatan_petugas || null, id]
    );

    // Jika disetujui Admin UTD, otomatis kirim Gmail berisi jadwal & syarat donor
    if (status === 'Disetujui_UTD') {
      await sendDonorApprovalEmail({
        toEmail: requestData.email_donor,
        namaPendonor: requestData.nama_donor,
        golonganDarah: requestData.golongan_darah,
        tanggalDonor: requestData.tanggal_donor,
        catatanPetugas: catatan_petugas
      });
    }

    res.json({ 
      message: status === 'Disetujui_UTD' 
        ? 'Pengajuan disetujui & email jadwal otomatis terkirim ke pendonor!' 
        : 'Pengajuan donor ditolak.' 
    });
  } catch (error) {
    res.status(500).json({ message: 'Gagal memverifikasi pengajuan', error: error.message });
  }
};

// 5. Admin Lab: Proses Darah & Tambah Stok Otomatis
exports.processBloodByLab = async (req, res) => {
  const { donor_request_id, jumlah_kantong_valid, hasil_uji_saring } = req.body;
  const admin_lab_id = req.user.id;

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [reqRows] = await conn.query('SELECT * FROM donor_requests WHERE id = ?', [donor_request_id]);
    if (reqRows.length === 0) {
      throw new Error('Data pengajuan donor tidak ditemukan.');
    }

    const donorReq = reqRows[0];
    if (donorReq.status !== 'Disetujui_UTD') {
      throw new Error('Hanya pengajuan yang sudah disetujui UTD yang dapat diproses Lab.');
    }

    // Simpan log pemeriksaan Lab
    await conn.query(
      'INSERT INTO lab_records (donor_request_id, admin_lab_id, golongan_darah, jumlah_kantong_valid, hasil_uji_saring) VALUES (?, ?, ?, ?, ?)',
      [donor_request_id, admin_lab_id, donorReq.golongan_darah, jumlah_kantong_valid || 1, hasil_uji_saring]
    );

    // Update status pengajuan donor
    const finalStatus = hasil_uji_saring === 'Lolos' ? 'Selesai_Lab' : 'Ditolak';
    const catatanLab = hasil_uji_saring === 'Lolos' 
      ? 'Donor berhasil dan darah lolos uji saring Lab.' 
      : 'Darah tidak lolos uji saring laboratorium.';

    await conn.query(
      'UPDATE donor_requests SET status = ?, catatan_petugas = ? WHERE id = ?',
      [finalStatus, catatanLab, donor_request_id]
    );

    if (hasil_uji_saring === 'Lolos') {
      await conn.query(
        'UPDATE blood_stocks SET jumlah_kantong = jumlah_kantong + ? WHERE golongan_darah = ?',
        [Number(jumlah_kantong_valid) || 1, donorReq.golongan_darah]
      );
    }

    await conn.commit();
    res.json({ message: 'Proses laboratorium selesai dan stok darah berhasil diperbarui!' });
  } catch (error) {
    await conn.rollback();
    res.status(400).json({ message: error.message });
  } finally {
    conn.release();
  }
};

// 6. Admin Lab: Lihat Riwayat Uji Saring Darah
exports.getLabHistory = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        lr.*,
        dr.tanggal_donor,
        u.nama AS nama_donor,
        u.email AS email_donor,
        petugas.nama AS nama_petugas_lab
      FROM lab_records lr
      JOIN donor_requests dr ON lr.donor_request_id = dr.id
      JOIN users u ON dr.donor_id = u.id
      LEFT JOIN users petugas ON lr.admin_lab_id = petugas.id
      ORDER BY lr.id DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Gagal memuat riwayat uji saring lab', error: error.message });
  }
};