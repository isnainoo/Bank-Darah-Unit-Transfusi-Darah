import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function DonorDashboard() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    tanggal_donor: '',
    golongan_darah: user?.golongan_darah || 'A+',
    berat_badan: '',
    riwayat_penyakit: '',
  });
  const [loading, setLoading] = useState(false);

  const fetchHistory = () => {
    api.get('/donor/history').then((res) => setHistory(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/donor/request', form);
      setShowModal(false);
      setForm({ ...form, tanggal_donor: '', berat_badan: '', riwayat_penyakit: '' });
      fetchHistory();
      alert('Formulir pendaftaran donor berhasil dikirim ke Admin UTD!');
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengajukan donor');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'Selesai_Lab') return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">Selesai</span>;
    if (status === 'Disetujui_UTD') return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">Disetujui (Cek Gmail)</span>;
    if (status === 'Ditolak') return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600">Ditolak</span>;
    return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">Menunggu</span>;
  };

  const selesaiCount = history.filter((h) => h.status === 'Selesai_Lab').length;

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col justify-between">
      <div>
        <Navbar />
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <p className="text-xs font-bold tracking-wider text-red-600 uppercase mb-1">RUANG DONOR</p>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard donor</h1>
          <p className="text-sm text-gray-500 mt-1 mb-8">
            Selamat datang kembali, <span className="font-semibold text-gray-700">{user?.nama}</span>. Terima kasih telah menjadi bagian dari harapan hidup sesama.
          </p>

          {/* Card Profil Golongan Darah & CTA */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-10">
            <div className="flex items-center gap-5">
              <div className="w-24 h-24 rounded-2xl bg-red-50 flex flex-col items-center justify-center shrink-0">
                <span className="text-3xl font-bold text-red-600">{user?.golongan_darah || 'A+'}</span>
                <span className="text-[11px] font-medium text-red-600 mt-1">Golongan darah Anda</span>
              </div>
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 mb-2">
                  Layak Donor
                </span>
                <h2 className="text-xl font-bold text-gray-900">Siap berbagi kebaikan lagi?</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Ajukan jadwal donor Anda dan lanjutkan kontribusi baik ini.
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right shrink-0">
              <button
                onClick={() => setShowModal(true)}
                className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
              >
                Ajukan Jadwal Donor
              </button>
              <p className="text-[11px] text-gray-400 mt-1.5">Pilih jadwal yang sesuai untuk Anda</p>
            </div>
          </div>

          {/* Tabel Riwayat Donor */}
          <div>
            <div className="flex items-end justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Riwayat donor saya</h3>
                <p className="text-xs text-gray-500 mt-0.5">Lihat perkembangan pengajuan dan perjalanan donor Anda.</p>
              </div>
              <span className="text-xs text-gray-500">
                {history.length} pengajuan • {selesaiCount} donor selesai
              </span>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500">
                      <th className="py-3.5 px-6">Tanggal Donor</th>
                      <th className="py-3.5 px-6">Golongan Darah</th>
                      <th className="py-3.5 px-6">Status</th>
                      <th className="py-3.5 px-6">Catatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {history.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="py-8 text-center text-gray-400 text-xs">
                          Belum ada riwayat pengajuan donor. Klik "Ajukan Jadwal Donor" untuk memulai.
                        </td>
                      </tr>
                    ) : (
                      history.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50/50">
                          <td className="py-4 px-6 font-medium text-gray-900">
                            {new Date(item.tanggal_donor).toLocaleDateString('id-ID', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </td>
                          <td className="py-4 px-6 font-bold text-gray-900">{item.golongan_darah}</td>
                          <td className="py-4 px-6">{getStatusBadge(item.status)}</td>
                          <td className="py-4 px-6 text-gray-500 text-xs">
                            {item.catatan_petugas || 'Pengajuan jadwal menunggu konfirmasi petugas.'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Modal Form Pengajuan Donor */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900">Formulir Pendaftaran Donor Darah</h3>
            <p className="text-xs text-gray-500 mt-1 mb-5">
              Setelah disetujui Admin UTD, jadwal & syarat donor akan otomatis dikirim ke Gmail Anda.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Tanggal Rencana Donor</label>
                <input
                  type="date"
                  required
                  value={form.tanggal_donor}
                  onChange={(e) => setForm({ ...form, tanggal_donor: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Golongan Darah</label>
                  <select
                    value={form.golongan_darah}
                    onChange={(e) => setForm({ ...form, golongan_darah: e.target.value })}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm bg-white"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Berat Badan (kg)</label>
                  <input
                    type="number"
                    min="45"
                    required
                    placeholder="Min. 45 kg"
                    value={form.berat_badan}
                    onChange={(e) => setForm({ ...form, berat_badan: e.target.value })}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Riwayat Penyakit / Obat (Opsional)</label>
                <textarea
                  rows="2"
                  placeholder="Kosongkan jika sehat / tidak mengonsumsi obat"
                  value={form.riwayat_penyakit}
                  onChange={(e) => setForm({ ...form, riwayat_penyakit: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 text-xs font-semibold bg-red-600 hover:bg-red-700 text-white rounded-xl"
                >
                  {loading ? 'Mengirim...' : 'Kirim Pengajuan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}