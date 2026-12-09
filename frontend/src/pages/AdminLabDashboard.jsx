import { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function AdminLabDashboard() {
  const [approvedDonors, setApprovedDonors] = useState([]);
  const [stocks, setStocks] = useState([]);

  const fetchData = async () => {
    try {
      const [donorRes, stockRes] = await Promise.all([
        api.get('/utd/donor-requests'),
        api.get('/stocks'),
      ]);
      // Filter hanya pendonor yang sudah disetujui UTD dan siap diproses Lab
      setApprovedDonors(donorRes.data.filter((d) => d.status === 'Disetujui_UTD'));
      setStocks(stockRes.data);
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

        {/* Daftar Kantong Darah Menunggu Uji Saring */}
        <h2 className="text-lg font-bold text-gray-900 mb-3">Antrean Pengolahan & Uji Saring Darah</h2>
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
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
                  <tr key={item.id}>
                    <td className="py-4 px-6 font-semibold text-gray-900">{item.nama_donor}</td>
                    <td className="py-4 px-6 font-bold text-red-600">{item.golongan_darah}</td>
                    <td className="py-4 px-6 text-gray-600">
                      {new Date(item.tanggal_donor).toLocaleDateString('id-ID')}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleProcessLab(item.id, 'Lolos')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg"
                        >
                          Lolos Uji (+1 Stok)
                        </button>
                        <button
                          onClick={() => handleProcessLab(item.id, 'Tidak_Lolos')}
                          className="border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold px-3.5 py-1.5 rounded-lg"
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
      </main>
    </div>
  );
}