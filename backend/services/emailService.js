const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // 16 digit App Password Gmail
  },
});

const sendDonorApprovalEmail = async ({ toEmail, namaPendonor, golonganDarah, tanggalDonor, catatanPetugas }) => {
  const formattedDate = new Date(tanggalDonor).toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const mailOptions = {
    from: `"Bank Darah PMI (UTD)" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Konfirmasi Jadwal & Syarat Donor Darah - UTD PMI',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden;">
        <div style="background-color: #dc2626; color: white; padding: 20px; text-align: center;">
          <h2 style="margin: 0;">Bank Darah PMI (UTD)</h2>
          <p style="margin: 5px 0 0; font-size: 14px;">Setetes darah Anda, harapan baru bagi sesama</p>
        </div>
        
        <div style="padding: 24px; color: #1f2937; line-height: 1.6;">
          <p>Halo <strong>${namaPendonor}</strong>,</p>
          <p>Pengajuan jadwal donor darah Anda telah <strong>DISETUJUI</strong> oleh Admin Unit Transfusi Darah (UTD) PMI. Berikut adalah rincian jadwal Anda:</p>
          
          <table style="width: 100%; background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 12px; margin: 16px 0;">
            <tr>
              <td style="padding: 4px 8px;"><strong>Tanggal Donor:</strong></td>
              <td style="padding: 4px 8px;">${formattedDate}</td>
            </tr>
            <tr>
              <td style="padding: 4px 8px;"><strong>Golongan Darah:</strong></td>
              <td style="padding: 4px 8px;">${golonganDarah}</td>
            </tr>
            <tr>
              <td style="padding: 4px 8px;"><strong>Lokasi:</strong></td>
              <td style="padding: 4px 8px;">Unit Transfusi Darah (UTD) PMI Pusat</td>
            </tr>
            <tr>
              <td style="padding: 4px 8px;"><strong>Jam Pelayanan:</strong></td>
              <td style="padding: 4px 8px;">08.00 – 15.00 WIB</td>
            </tr>
            ${catatanPetugas ? `
            <tr>
              <td style="padding: 4px 8px;"><strong>Catatan Petugas:</strong></td>
              <td style="padding: 4px 8px;">${catatanPetugas}</td>
            </tr>` : ''}
          </table>

          <h3 style="color: #dc2626; margin-top: 20px;">Syarat Wajib Sebelum Donor Darah:</h3>
          <ul style="padding-left: 20px;">
            <li>Tidur nyenyak minimal <strong>5 jam</strong> sebelum waktu donor.</li>
            <li>Sudah makan dan minum air putih yang cukup (tidak dalam keadaan perut kosong).</li>
            <li>Berat badan minimal <strong>45 kg</strong> dengan kadar Hemoglobin (HB) <strong>12,5 – 17,0 g/dL</strong>.</li>
            <li>Tidak sedang mengonsumsi obat-obatan (seperti antibiotik/aspirin) dalam 3 hari terakhir.</li>
            <li>Membawa kartu identitas asli (<strong>KTP / SIM</strong>) saat datang ke lokasi.</li>
          </ul>

          <p style="margin-top: 24px; font-size: 13px; color: #6b7280;">
            Terima kasih atas kepedulian dan kontribusi Anda untuk menyelamatkan nyawa sesama.
          </p>
        </div>
      </div>
    `,
  };

  return await transporter.sendMail(mailOptions);
};

module.exports = { sendDonorApprovalEmail };