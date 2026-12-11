import { useEffect, useState } from 'react';
import { Search, Calendar, X } from 'lucide-react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const toLocalDateStr = (dateVal) => {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return '';
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDateID = (dateVal) => {
  if (!dateVal) return '-';
  return new Date(dateVal).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

export default function AdminUtdDashboard() {
  const [activeTab, setActiveTab] = useState('donor'); // 'donor' | 'rs' | 'pendonor' | 'keluar'
  const [stocks, setStocks] = useState([]);
  const [donorRequests, setDonorRequests] = useState([]);
  const [hospitalRequests, setHospitalRequests] = useState([]);
  const [donors, setDonors] = useState([]);
  const [processingId, setProcessingId] = useState(null);

  // State pencarian & filter untuk tab Daftar Pendonor
  const [donorSearch, setDonorSearch] = useState('');
  const [donorDateFilter, setDonorDateFilter] = useState('');

  // State pencarian & filter untuk tab Darah Keluar
  const [outSearch, setOutSearch] = useState('');
  const [outDateFilter, setOutDateFilter] = useState('');

  const loadData = async () => {
    try {
      const [stockRes, donorReqRes, hospRes, donorsRes] = await Promise.all([
        api.get('/stocks'),
        api.get('/utd/donor-requests'),
        api.get('/utd/hospital-requests'),
        api.get('/utd/donors').catch(() => ({ data: [] })),
      ]);
      setStocks(stockRes.data);
      setDonorRequests(donorReqRes.data);
      setHospitalRequests(hospRes.data);
      setDonors(donorsRes.data);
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

  // Filter daftar pendonor berdasarkan nama & tanggal terakhir donor
  const filteredDonors = donors.filter((item) => {
    const matchName = (item.nama || '').toLowerCase().includes(donorSearch.trim().toLowerCase());
    const matchDate = !donorDateFilter || toLocalDateStr(item.terakhir_donor) === donorDateFilter;
    return matchName && matchDate;
  });

  // Riwayat darah keluar yang sudah berhasil diambil pihak RS (status === 'Selesai')
  const completedOutRequests = hospitalRequests.filter((h) => h.status === 'Selesai');
  const totalKantongKeluar = completedOutRequests.reduce((acc, h) => acc + Number(h.jumlah_kantong || 0), 0);

  const filteredOutRequests = completedOutRequests.filter((req) => {
    const keyword = outSearch.trim().toLowerCase();
    const matchKeyword =
      !keyword ||
      (req.nama_rs || '').toLowerCase().includes(keyword) ||
      (req.pic_rs || '').toLowerCase().includes(keyword) ||
      (req.kode_request || '').toLowerCase().includes(keyword) ||
      (req.keterangan_pasien || '').toLowerCase().includes(keyword);
    const matchDate = !outDateFilter || toLocalDateStr(req.tanggal_pengambilan) === outDateFilter;
    return matchKeyword && matchDate;
  });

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
        <div className="flex items-center gap-6 border-b border-gray-200 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('donor')}
            className={`pb-3 text-sm font-semibold border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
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
            className={`pb-3 text-sm font-semibold border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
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

          <button
            onClick={() => setActiveTab('pendonor')}
            className={`pb-3 text-sm font-semibold border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'pendonor'
                ? 'border-red-600 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Daftar Pendonor
            <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full">
              {donors.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('keluar')}
            className={`pb-3 text-sm font-semibold border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'keluar'
                ? 'border-red-600 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Darah Keluar
            <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full">
              {completedOutRequests.length}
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

        {/* TAB 3: DAFTAR PENDONOR */}
        {activeTab === 'pendonor' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Daftar pendonor</h2>
                <p className="text-xs text-gray-500">
                  Cari nama pendonor atau filter berdasarkan tanggal riwayat terakhir donor.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold w-fit">
                {filteredDonors.length} dari {donors.length} pendonor
              </span>
            </div>

            {/* Bar Pencarian Nama & Filter Tanggal */}
            <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={donorSearch}
                  onChange={(e) => setDonorSearch(e.target.value)}
                  placeholder="Ketik nama pendonor untuk mencari..."
                  className="w-full pl-10 pr-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={donorDateFilter}
                    onChange={(e) => setDonorDateFilter(e.target.value)}
                    title="Filter berdasarkan tanggal terakhir donor"
                    className="pl-10 pr-3.5 py-2 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-red-500"
                  />
                </div>

                {(donorSearch || donorDateFilter) && (
                  <button
                    type="button"
                    onClick={() => {
                      setDonorSearch('');
                      setDonorDateFilter('');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-gray-600 hover:text-red-600 hover:bg-red-50 border border-gray-200 rounded-xl transition"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500">
                      <th className="py-3.5 px-6">Nama Pendonor</th>
                      <th className="py-3.5 px-6">Email</th>
                      <th className="py-3.5 px-6">Nomor HP</th>
                      <th className="py-3.5 px-6">Riwayat Terakhir Donor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {filteredDonors.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="py-8 text-center text-xs text-gray-400">
                          {donors.length === 0
                            ? 'Belum ada akun pendonor yang terdaftar.'
                            : 'Tidak ada pendonor yang sesuai dengan pencarian Anda.'}
                        </td>
                      </tr>
                    ) : (
                      filteredDonors.map((donor) => (
                        <tr key={donor.id} className="hover:bg-gray-50/50">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-2.5">
                              <span className="font-semibold text-gray-900">{donor.nama}</span>
                              {donor.golongan_darah && (
                                <span className="px-2 py-0.5 rounded-md bg-red-50 text-red-600 text-xs font-bold">
                                  {donor.golongan_darah}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-6 text-gray-600">{donor.email}</td>
                          <td className="py-4 px-6 text-gray-700">{donor.no_hp || '-'}</td>
                          <td className="py-4 px-6">
                            {donor.terakhir_donor ? (
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-900">
                                  {formatDateID(donor.terakhir_donor)}
                                </span>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                    donor.status_terakhir_donor === 'Selesai_Lab'
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-blue-50 text-blue-700'
                                  }`}
                                >
                                  {donor.status_terakhir_donor === 'Selesai_Lab' ? 'Selesai' : 'Disetujui'}
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400 italic">Belum pernah donor</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DARAH KELUAR */}
        {activeTab === 'keluar' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Riwayat darah keluar</h2>
                <p className="text-xs text-gray-500">
                  Daftar riwayat kantong darah yang sudah berhasil diambil oleh pihak Rumah Sakit.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold w-fit">
                {completedOutRequests.length} transaksi • {totalKantongKeluar} kantong keluar
              </span>
            </div>

            {/* Bar Pencarian RS & Filter Tanggal Pengambilan */}
            <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={outSearch}
                  onChange={(e) => setOutSearch(e.target.value)}
                  placeholder="Cari nama rumah sakit, kode permintaan, atau keterangan..."
                  className="w-full pl-10 pr-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={outDateFilter}
                    onChange={(e) => setOutDateFilter(e.target.value)}
                    title="Filter berdasarkan tanggal pengambilan"
                    className="pl-10 pr-3.5 py-2 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-red-500"
                  />
                </div>

                {(outSearch || outDateFilter) && (
                  <button
                    type="button"
                    onClick={() => {
                      setOutSearch('');
                      setOutDateFilter('');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-gray-600 hover:text-red-600 hover:bg-red-50 border border-gray-200 rounded-xl transition"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500">
                      <th className="py-3.5 px-6">ID Permintaan</th>
                      <th className="py-3.5 px-6">Tujuan Rumah Sakit</th>
                      <th className="py-3.5 px-6">Gol. Darah & Jumlah</th>
                      <th className="py-3.5 px-6">Tanggal Pengambilan</th>
                      <th className="py-3.5 px-6">Keterangan Pasien</th>
                      <th className="py-3.5 px-6">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {filteredOutRequests.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="py-8 text-center text-xs text-gray-400">
                          {completedOutRequests.length === 0
                            ? 'Belum ada riwayat darah keluar yang sudah diambil oleh pihak Rumah Sakit.'
                            : 'Tidak ada data darah keluar yang sesuai dengan filter pencarian.'}
                        </td>
                      </tr>
                    ) : (
                      filteredOutRequests.map((req) => (
                        <tr key={req.id} className="hover:bg-gray-50/50">
                          <td className="py-4 px-6 font-bold text-gray-900">{req.kode_request}</td>
                          <td className="py-4 px-6">
                            <p className="font-semibold text-gray-900">{req.nama_rs || req.pic_rs}</p>
                            {req.nama_rs && req.pic_rs && (
                              <p className="text-xs text-gray-400">PIC: {req.pic_rs}</p>
                            )}
                          </td>
                          <td className="py-4 px-6">
                            <span className="font-bold text-red-600">{req.golongan_darah}</span> •{' '}
                            <span className="font-medium text-gray-800">{req.jumlah_kantong} Kantong</span>
                          </td>
                          <td className="py-4 px-6 text-gray-700">{formatDateID(req.tanggal_pengambilan)}</td>
                          <td className="py-4 px-6 text-xs text-gray-500">{req.keterangan_pasien || '-'}</td>
                          <td className="py-4 px-6">
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                              Sudah Diambil
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}