import { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function HospitalDashboard() {
  const [stocks, setStocks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    golongan_darah: 'O+',
    jumlah_kantong: '',
    tanggal_pengambilan: '',
    keterangan_pasien: '',
  });

  const loadData = async () => {
    try {
      const [stockRes, reqRes] = await Promise.all([
        api.get('/stocks'),
        api.get('/hospital/history'),
      ]);
      setStocks(stockRes.data);
      setRequests(reqRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/hospital/request', form);
      alert(res.data.message);
      setForm({ golongan_darah: 'O+', jumlah_kantong: '', tanggal_pengambilan: '', keterangan_pasien: '' });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengajukan permintaan darah');
    }
  };

  const filteredRequests = requests.filter((r) => {
    const matchStatus = filterStatus === 'Semua' || r.status === filterStatus;
    const matchSearch =
      r.kode_request.toLowerCase().includes(search.toLowerCase()) ||
      r.golongan_darah.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const activeCount = requests.filter((r) => r.status === 'Diproses' || r.status === 'Siap Diambil').length;
  const doneCount = requests.filter((r) => r.status === 'Selesai').length;

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard mitra rumah sakit</h1>
        <p className="text-sm text-gray-500 mt-1 mb-8">
          Ajukan kebutuhan darah dan pantau proses pengambilan di UTD PMI.
        </p>

        {/* 3 Metrik Atas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <p className="text-xs font-medium text-gray-500">Total Pengajuan ke PMI</p>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-bold text-gray-900">{requests.length}</span>
              <span className="text-xs text-gray-500">Permintaan</span>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <p className="text-xs font-medium text-gray-500">Proses / Siap Diambil</p>
            <div className="flex items-center gap-2.5 mt-2">
              <span className="text-3xl font-bold text-gray-900">{activeCount}</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">Aktif</span>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <p className="text-xs font-medium text-gray-500">Sudah Diambil</p>
            <div className="flex items-center gap-2.5 mt-2">
              <span className="text-3xl font-bold text-gray-900">{doneCount}</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">Selesai</span>
            </div>
          </div>
        </div>

        {/* Grid Cek Ketersediaan Stok PMI */}
        <h2 className="text-lg font-bold text-gray-900">Cek Ketersediaan Stok Darah di PMI</h2>
        <p className="text-xs text-gray-500 mb-4">Stok kantong darah tersedia di UTD PMI saat ini</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {stocks.map((s) => {
            const isMenipis = s.jumlah_kantong < 5;
            return (
              <div
                key={s.id}
                className={`bg-white rounded-2xl p-4 border flex items-center justify-between ${
                  isMenipis ? 'border-red-200' : 'border-gray-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center font-bold text-red-600">
                    {s.golongan_darah}
                  </div>
                  <div>
                    <p className="text-xl font-bold text-gray-900 leading-none">{s.jumlah_kantong}</p>
                    <span className="text-[11px] text-gray-400">kantong</span>
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                    isMenipis ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {isMenipis ? 'Menipis' : 'Aman'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Layout 2 Kolom Bawah: Form Pengajuan & Tabel Riwayat */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kolom Kiri (4 kolom): Form Pengajuan */}
          <div className="lg:col-span-4 bg-white border border-gray-200 rounded-2xl p-6 h-fit">
            <h3 className="text-lg font-bold text-gray-900">Ajukan Pengambilan Darah ke PMI</h3>
            <p className="text-xs text-gray-500 mt-1 mb-5">Isi kebutuhan darah untuk pengambilan di PMI.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Golongan Darah & Rhesus</label>
                <select
                  value={form.golongan_darah}
                  onChange={(e) => setForm({ ...form, golongan_darah: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm bg-white"
                >
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Jumlah Kantong</label>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="Masukkan jumlah kantong"
                  value={form.jumlah_kantong}
                  onChange={(e) => setForm({ ...form, jumlah_kantong: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Tanggal Pengambilan</label>
                <input
                  type="date"
                  required
                  value={form.tanggal_pengambilan}
                  onChange={(e) => setForm({ ...form, tanggal_pengambilan: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Pasien / Keterangan</label>
                <input
                  type="text"
                  required
                  placeholder="Masukkan nama pasien atau keterangan"
                  value={form.keterangan_pasien}
                  onChange={(e) => setForm({ ...form, keterangan_pasien: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl text-sm transition"
              >
                Ajukan ke PMI
              </button>
            </form>
          </div>

          {/* Kolom Kanan (8 kolom): Riwayat Permintaan */}
          <div className="lg:col-span-8 bg-white border border-gray-200 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-gray-900">Riwayat Permintaan Darah dari PMI</h3>
            <p className="text-xs text-gray-500 mt-1 mb-5">Pantau konfirmasi PMI hingga darah siap diambil.</p>

            {/* Search & Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <input
                type="text"
                placeholder="Cari ID permintaan atau gol. darah..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="px-3.5 py-2 border border-gray-200 rounded-xl text-xs w-full sm:w-64"
              />
              <div className="flex flex-wrap gap-1.5">
                {['Semua', 'Diproses', 'Siap Diambil', 'Selesai', 'Ditolak'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setFilterStatus(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                      filterStatus === st
                        ? 'bg-red-50 text-red-600 font-semibold'
                        : 'text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-semibold text-gray-400">
                    <th className="py-3 px-3">ID</th>
                    <th className="py-3 px-3">Tanggal</th>
                    <th className="py-3 px-3">Gol. Darah</th>
                    <th className="py-3 px-3">Jumlah</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Keterangan PMI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {filteredRequests.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3.5 px-3 font-bold text-gray-900">{item.kode_request}</td>
                      <td className="py-3.5 px-3 text-gray-600">
                        {new Date(item.tanggal_pengambilan).toLocaleDateString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-3 font-bold text-gray-900">{item.golongan_darah}</td>
                      <td className="py-3.5 px-3 text-gray-700">{item.jumlah_kantong} Kantong</td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-semibold ${
                            item.status === 'Siap Diambil'
                              ? 'bg-blue-50 text-blue-600'
                              : item.status === 'Selesai'
                              ? 'bg-emerald-50 text-emerald-700'
                              : item.status === 'Ditolak'
                              ? 'bg-red-50 text-red-600'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-gray-500">{item.keterangan_pmi}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}