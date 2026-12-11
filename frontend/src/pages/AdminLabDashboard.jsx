import { useEffect, useState } from 'react';
import { Search, Calendar, X } from 'lucide-react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

const getAccDateValue = (item) =>
  item.created_at ||
  item.tanggal_uji ||
  item.tanggal_periksa ||
  item.tanggal_proses ||
  item.processed_at ||
  item.updated_at ||
  null;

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
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

export default function AdminLabDashboard() {
  const [activeTab, setActiveTab] = useState('antrean'); // 'antrean' | 'riwayat'
  const [approvedDonors, setApprovedDonors] = useState([]);
  const [labHistory, setLabHistory] = useState([]);
  const [stocks, setStocks] = useState([]);

  // State pencarian & filter untuk tab Riwayat Uji Saring Darah
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua'); // 'Semua' | 'Lolos' | 'Tidak_Lolos'

  const fetchData = async () => {
    try {
      const [donorRes, stockRes, historyRes] = await Promise.all([
        api.get('/utd/donor-requests'),
        api.get('/stocks'),
        api.get('/lab/history').catch(() => ({ data: [] })),
      ]);
      // Filter hanya pendonor yang sudah disetujui UTD dan siap diproses Lab
      setApprovedDonors(donorRes.data.filter((d) => d.status === 'Disetujui_UTD'));
      setStocks(stockRes.data);
      setLabHistory(historyRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleProcessLab = async (donor_request_id, hasil_uji_saring) => {
    try {
      const res = await api.post('/lab/process-blood', {
        donor_request_id,
        jumlah_kantong_valid: 1,
        hasil_uji_saring,
      });
      alert(res.data.message);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal memproses darah di Lab');
    }
  };

  const lolosCount = labHistory.filter((item) => item.hasil_uji_saring === 'Lolos').length;
  const tidakLolosCount = labHistory.filter((item) => item.hasil_uji_saring !== 'Lolos').length;

  const filteredHistory = labHistory.filter((item) => {
    const keyword = search.trim().toLowerCase();
    const matchKeyword =
      !keyword ||
      (item.nama_donor || '').toLowerCase().includes(keyword) ||
      (item.golongan_darah || '').toLowerCase().includes(keyword);
    const matchStatus =
      statusFilter === 'Semua' ||
      (statusFilter === 'Lolos' ? item.hasil_uji_saring === 'Lolos' : item.hasil_uji_saring !== 'Lolos');
    const accDate = getAccDateValue(item);
    const matchDate = !dateFilter || toLocalDateStr(accDate) === dateFilter;
    return matchKeyword && matchStatus && matchDate;
  });

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <p className="text-xs font-bold tracking-wider text-red-600 uppercase mb-1">LABORATORIUM UTD</p>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Admin Lab</h1>
        <p className="text-sm text-gray-500 mt-1 mb-8">
          Input hasil uji saring kantong darah pendonor untuk memperbarui stok darah PMI secara otomatis.
        </p>

        {/* Ringkasan Stok Darah Saat Ini */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-10">
          {stocks.map((s) => (
            <div key={s.id} className="bg-white border border-gray-200 rounded-xl p-3 text-center">
              <span className="text-sm font-bold text-red-600">{s.golongan_darah}</span>
              <p className="text-xl font-bold text-gray-900 mt-1">{s.jumlah_kantong}</p>
              <span className="text-[11px] text-gray-400">kantong</span>
            </div>
          ))}
        </div>

        {/* Navigasi Tab */}
        <div className="flex items-center gap-6 border-b border-gray-200 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('antrean')}
            className={`pb-3 text-sm font-semibold border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'antrean'
                ? 'border-red-600 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Antrean Pengolahan & Uji Saring Darah
            <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full">
              {approvedDonors.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('riwayat')}
            className={`pb-3 text-sm font-semibold border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'riwayat'
                ? 'border-red-600 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Riwayat Uji Saring Darah
            <span className="bg-gray-100 text-gray-700 text-xs px-2 py-0.5 rounded-full">
              {labHistory.length}
            </span>
          </button>
        </div>

        {/* TAB 1: ANTREAN PENGOLAHAN & UJI SARING DARAH */}
        {activeTab === 'antrean' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Antrean Pengolahan & Uji Saring Darah</h2>
                <p className="text-xs text-gray-500">
                  Daftar pendonor yang sudah disetujui Admin UTD dan menunggu pemeriksaan laboratorium.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
                {approvedDonors.length} antrean
              </span>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500">
                      <th className="py-3.5 px-6">Nama Pendonor</th>
                      <th className="py-3.5 px-6">Golongan Darah</th>
                      <th className="py-3.5 px-6">Tanggal Donor</th>
                      <th className="py-3.5 px-6">Hasil Uji Saring Lab</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {approvedDonors.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="py-8 text-center text-xs text-gray-400">
                          Tidak ada antrean darah yang perlu diproses saat ini.
                        </td>
                      </tr>
                    ) : (
                      approvedDonors.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50/50">
                          <td className="py-4 px-6">
                            <p className="font-semibold text-gray-900">{item.nama_donor}</p>
                            {item.email_donor && <p className="text-xs text-gray-400">{item.email_donor}</p>}
                          </td>
                          <td className="py-4 px-6 font-bold text-red-600">{item.golongan_darah}</td>
                          <td className="py-4 px-6 text-gray-600">{formatDateID(item.tanggal_donor)}</td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleProcessLab(item.id, 'Lolos')}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg transition"
                              >
                                Lolos Uji (+1 Stok)
                              </button>
                              <button
                                onClick={() => handleProcessLab(item.id, 'Tidak_Lolos')}
                                className="border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold px-3.5 py-1.5 rounded-lg transition"
                              >
                                Tidak Lolos
                              </button>
                            </div>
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

        {/* TAB 2: RIWAYAT UJI SARING DARAH */}
        {activeTab === 'riwayat' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Riwayat Uji Saring Darah</h2>
                <p className="text-xs text-gray-500">
                  Histori seluruh pemeriksaan laboratorium kantong darah pendonor (Lolos maupun Tidak Lolos).
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
                  {lolosCount} Lolos
                </span>
                <span className="px-3 py-1 rounded-full bg-red-50 text-red-600">
                  {tidakLolosCount} Tidak Lolos
                </span>
              </div>
            </div>

            {/* Bar Pencarian & Filter */}
            <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama pendonor atau golongan darah..."
                  className="w-full pl-10 pr-3.5 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 bg-gray-50 p-1 rounded-xl border border-gray-200">
                  {[
                    { key: 'Semua', label: 'Semua' },
                    { key: 'Lolos', label: 'Lolos' },
                    { key: 'Tidak_Lolos', label: 'Tidak Lolos' },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setStatusFilter(opt.key)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                        statusFilter === opt.key
                          ? 'bg-white text-red-600 shadow-2xs'
                          : 'text-gray-500 hover:text-gray-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    title="Filter berdasarkan tanggal di-ACC"
                    className="pl-10 pr-3.5 py-2 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-red-500"
                  />
                </div>

                {(search || dateFilter || statusFilter !== 'Semua') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setDateFilter('');
                      setStatusFilter('Semua');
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
                      <th className="py-3.5 px-6">Golongan Darah</th>
                      <th className="py-3.5 px-6">Tanggal Donor</th>
                      <th className="py-3.5 px-6">Hasil Uji Saring Lab</th>
                      <th className="py-3.5 px-6">Tanggal Di-ACC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {filteredHistory.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="py-8 text-center text-xs text-gray-400">
                          {labHistory.length === 0
                            ? 'Belum ada riwayat pemeriksaan uji saring darah.'
                            : 'Tidak ada data riwayat yang sesuai dengan pencarian Anda.'}
                        </td>
                      </tr>
                    ) : (
                      filteredHistory.map((item) => {
                        const isLolos = item.hasil_uji_saring === 'Lolos';
                        const accDate = getAccDateValue(item);
                        return (
                          <tr key={item.id} className="hover:bg-gray-50/50">
                            <td className="py-4 px-6">
                              <p className="font-semibold text-gray-900">{item.nama_donor}</p>
                              {item.email_donor && <p className="text-xs text-gray-400">{item.email_donor}</p>}
                            </td>
                            <td className="py-4 px-6 font-bold text-red-600">{item.golongan_darah}</td>
                            <td className="py-4 px-6 text-gray-700">{formatDateID(item.tanggal_donor)}</td>
                            <td className="py-4 px-6">
                              {isLolos ? (
                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                                  Lolos (+{item.jumlah_kantong_valid || 1} Kantong)
                                </span>
                              ) : (
                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600">
                                  Tidak Lolos
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-6 text-gray-700">{formatDateID(accDate)}</td>
                          </tr>
                        );
                      })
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