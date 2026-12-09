import { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function AdminUtdDashboard() {
  const [activeTab, setActiveTab] = useState('donor'); // 'donor' | 'rs'
  const [stocks, setStocks] = useState([]);
  const [donorRequests, setDonorRequests] = useState([]);
  const [hospitalRequests, setHospitalRequests] = useState([]);
  const [processingId, setProcessingId] = useState(null);

  const loadData = async () => {
    try {
      const [stockRes, donorRes, hospRes] = await Promise.all([
        api.get('/stocks'),
        api.get('/utd/donor-requests'),
        api.get('/utd/hospital-requests'),
      ]);
      setStocks(stockRes.data);
      setDonorRequests(donorRes.data);
      setHospitalRequests(hospRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleVerifyDonor = async (id, status) => {
    const catatan =
      status === 'Disetujui_UTD'
        ? 'Jadwal donor disetujui. Silakan datang sesuai jadwal yang dikirim ke Gmail.'
        : prompt('Masukkan alasan penolakan:') || 'Tidak memenuhi syarat.';

    setProcessingId(id);
    try {
      const res = await api.put(`/utd/donor-requests/${id}`, {
        status,
        catatan_petugas: catatan,
      });
      alert(res.data.message);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memproses pengajuan');
    } finally {
      setProcessingId(null);
    }
  };

  const handleHospitalAction = async (id, status) => {
    const keterangan =
      status === 'Siap Diambil'
        ? 'Ambil di loket UTD PMI'
        : status === 'Selesai'
        ? 'Darah telah diserahkan ke RS'
        : prompt('Alasan penolakan:') || 'Stok tidak mencukupi';

    try {
      const res = await api.put(`/utd/hospital-requests/${id}`, {
        status,
        keterangan_pmi: keterangan,
      });
      alert(res.data.message);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memperbarui permintaan RS');
    }
  };

  const totalKantong = stocks.reduce((acc, s) => acc + s.jumlah_kantong, 0);
  const pendingDonors = donorRequests.filter((d) => d.status === 'Menunggu');

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <p className="text-xs font-bold tracking-wider text-red-600 uppercase mb-1">UNIT TRANSFUSI DARAH</p>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard admin</h1>
        <p className="text-sm text-gray-500 mt-1 mb-8">
          Kelola pengajuan donor dan distribusi darah dalam satu tempat.
        </p>

        {/* 3 Kartu Metrik Atas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <p className="text-xs font-medium text-gray-500">Total Kantong Darah</p>
            <div className="flex items-baseline gap-2 my-2">
              <span className="text-3xl font-bold text-gray-900">{totalKantong}</span>
              <span className="text-xs text-gray-500">kantong</span>
            </div>
            <p className="text-xs text-gray-400">Tersedia dari 8 golongan darah</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <p className="text-xs font-medium text-gray-500">Pengajuan Donor Menunggu</p>
            <div className="flex items-baseline gap-2 my-2">
              <span className="text-3xl font-bold text-red-600">{pendingDonors.length}</span>
              <span className="text-xs text-gray-500">pengajuan</span>
            </div>
            <p className="text-xs text-gray-400">Perlu verifikasi petugas</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <p className="text-xs font-medium text-gray-500">Permintaan Darah Keluar</p>
            <div className="flex items-baseline gap-2 my-2">
              <span className="text-3xl font-bold text-gray-900">{hospitalRequests.length}</span>
              <span className="text-xs text-gray-500">permintaan</span>
            </div>
            <p className="text-xs text-gray-400">Total pengajuan mitra rumah sakit</p>
          </div>
        </div>

        {/* Navigasi Tab */}
        <div className="flex items-center gap-6 border-b border-gray-200 mb-6">
          <button
            onClick={() => setActiveTab('donor')}
            className={`pb-3 text-sm font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'donor'
                ? 'border-red-600 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Verifikasi Donor Masuk
            <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full">
              {pendingDonors.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('rs')}
            className={`pb-3 text-sm font-semibold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'rs'
                ? 'border-red-600 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Permintaan Darah RS
            <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full">
              {hospitalRequests.filter((h) => h.status === 'Diproses').length}
            </span>
          </button>
        </div>

        {/* TAB 1: VERIFIKASI DONOR MASUK */}
        {activeTab === 'donor' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Pengajuan donor masuk</h2>
                <p className="text-xs text-gray-500">
                  Klik "Setujui" untuk mengonfirmasi jadwal & mengirim email syarat donor otomatis via Gmail.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
                {pendingDonors.length} menunggu verifikasi
              </span>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500">
                    <th className="py-3.5 px-6">Nama Donor</th>
                    <th className="py-3.5 px-6">Golongan Darah</th>
                    <th className="py-3.5 px-6">Tanggal Donor</th>
                    <th className="py-3.5 px-6">Berat / Riwayat</th>
                    <th className="py-3.5 px-6">Tindakan / Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {donorRequests.map((item) => (
                    <tr key={item.id}>
                      <td className="py-4 px-6">
                        <p className="font-semibold text-gray-900">{item.nama_donor}</p>
                        <p className="text-xs text-gray-400">{item.email_donor}</p>
                      </td>
                      <td className="py-4 px-6 font-bold text-gray-900">{item.golongan_darah}</td>
                      <td className="py-4 px-6 text-gray-700">
                        {new Date(item.tanggal_donor).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-4 px-6 text-xs text-gray-500">
                        {item.berat_badan} kg • {item.riwayat_penyakit}
                      </td>
                      <td className="py-4 px-6">
                        {item.status === 'Menunggu' ? (
                          <div className="flex items-center gap-2">
                            <button
                              disabled={processingId === item.id}
                              onClick={() => handleVerifyDonor(item.id, 'Disetujui_UTD')}
                              className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg transition disabled:opacity-50"
                            >
                              {processingId === item.id ? 'Mengirim Gmail...' : 'Setujui'}
                            </button>
                            <button
                              disabled={processingId === item.id}
                              onClick={() => handleVerifyDonor(item.id, 'Ditolak')}
                              className="border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold px-3.5 py-1.5 rounded-lg transition"
                            >
                              Tolak
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-semibold text-gray-600">{item.status}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: PERMINTAAN DARAH RUMAH SAKIT */}
        {activeTab === 'rs' && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-1">Riwayat & Permintaan Darah Mitra RS</h2>
            <p className="text-xs text-gray-500 mb-4">
              Menyetujui permintaan ("Siap Diambil") akan otomatis mengurangi stok kantong darah di PMI.
            </p>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500">
                    <th className="py-3.5 px-6">ID & Tanggal</th>
                    <th className="py-3.5 px-6">Rumah Sakit</th>
                    <th className="py-3.5 px-6">Gol. Darah & Jumlah</th>
                    <th className="py-3.5 px-6">Keterangan</th>
                    <th className="py-3.5 px-6">Status / Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {hospitalRequests.map((req) => (
                    <tr key={req.id}>
                      <td className="py-4 px-6">
                        <p className="font-bold text-gray-900">{req.kode_request}</p>
                        <p className="text-xs text-gray-400">
                          Ambil: {new Date(req.tanggal_pengambilan).toLocaleDateString('id-ID')}
                        </p>
                      </td>
                      <td className="py-4 px-6 font-medium text-gray-900">{req.nama_rs || req.pic_rs}</td>
                      <td className="py-4 px-6">
                        <span className="font-bold text-red-600">{req.golongan_darah}</span> • {req.jumlah_kantong} Kantong
                      </td>
                      <td className="py-4 px-6 text-xs text-gray-500">{req.keterangan_pasien}</td>
                      <td className="py-4 px-6">
                        {req.status === 'Diproses' ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleHospitalAction(req.id, 'Siap Diambil')}
                              className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
                            >
                              Setujui & Siapkan
                            </button>
                            <button
                              onClick={() => handleHospitalAction(req.id, 'Ditolak')}
                              className="border border-gray-300 text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-lg"
                            >
                              Tolak
                            </button>
                          </div>
                        ) : req.status === 'Siap Diambil' ? (
                          <button
                            onClick={() => handleHospitalAction(req.id, 'Selesai')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
                          >
                            Tandai Sudah Diambil
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-gray-600">{req.status}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}