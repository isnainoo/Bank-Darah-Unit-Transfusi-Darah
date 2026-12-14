import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, User } from 'lucide-react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { getRoleConfig, getRoleDisplayLabel } from '../utils/roleConfig';

export default function LandingPage() {
  const { user } = useAuth();
  const roleConfig = user ? getRoleConfig(user.role) : null;
  const roleLabel = getRoleDisplayLabel(user);
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchStocks = async () => {
    try {
      const res = await api.get('/stocks');
      setStocks(res.data);
    } catch (err) {
      console.error('Gagal memuat stok dari MySQL:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStocks();
    // Sinkronisasi otomatis dengan database setiap 10 detik
    const interval = setInterval(fetchStocks, 10000);
    return () => clearInterval(interval);
  }, []);

  const lowStocks = stocks.filter((s) => s.jumlah_kantong < 5).map((s) => s.golongan_darah);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#FAFAFA]">
      <div>
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-xs font-bold tracking-wider text-red-600 uppercase mb-2">
            LAYANAN STOK & DONOR DARAH
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight mb-4">
            Setetes darah, sejuta harapan.
          </h1>
          <p className="text-gray-600 max-w-xl text-base leading-relaxed mb-8">
            Pantau ketersediaan darah secara langsung dari database UTD PMI dan ambil bagian dalam menyelamatkan nyawa.
          </p>

          {/* Tombol Akses Cepat User Khusus Saat Sudah Login */}
          {user && roleConfig && (
            <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 shadow-2xs">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-gray-900">
                      Selamat datang kembali, {user.nama}
                    </p>
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${roleConfig.badgeClass}`}
                    >
                      {roleLabel}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Lanjutkan aktivitas Anda langsung dari halaman {roleConfig.dashboardTitle}.
                  </p>
                </div>
              </div>

              <Link
                to={roleConfig.route}
                className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-xs shadow-red-600/20 transition shrink-0"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Buka {roleConfig.dashboardTitle}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {/* Alert Banner Stok Menipis */}
          {!loading && lowStocks.length > 0 && (
            <div className="bg-red-50/80 border border-red-200 rounded-xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 mb-12">
              <div className="flex items-center gap-3">
                <span className="bg-red-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded">
                  PENTING
                </span>
                <span className="text-sm font-semibold text-red-800">
                  Stok Darah Menipis: Golongan {lowStocks.join(', ')}
                </span>
              </div>
              <span className="text-xs font-medium text-red-600">
                Donasi Anda sangat dibutuhkan.
              </span>
            </div>
          )}

          {/* Grid Ketersediaan Stok Darah */}
          <div id="stok-darah" className="mb-10">
            <div className="flex flex-wrap items-end justify-between mb-6 gap-2">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Ketersediaan stok darah</h2>
                <p className="text-sm text-gray-500 mt-1">Data real-time langsung dari laboratorium & gudang UTD PMI.</p>
              </div>
              <span className="text-xs text-gray-500">8 golongan darah • Satuan kantong</span>
            </div>

            {loading ? (
              <div className="text-center py-12 text-sm text-gray-500">Memuat data stok darah dari database...</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {stocks.map((item) => {
                  const isMenipis = item.jumlah_kantong < 5;
                  return (
                    <div
                      key={item.id}
                      className={`bg-white rounded-2xl p-5 border transition ${
                        isMenipis ? 'border-red-200 shadow-xs' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span className={`text-2xl font-bold ${isMenipis ? 'text-red-600' : 'text-gray-900'}`}>
                          {item.golongan_darah}
                        </span>
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            isMenipis ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {isMenipis ? 'Menipis' : 'Aman'}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1.5 mb-4">
                        <span className="text-3xl font-bold text-gray-900">{item.jumlah_kantong}</span>
                        <span className="text-xs text-gray-500">kantong</span>
                      </div>
                      <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
                        <p className={`text-xs ${isMenipis ? 'text-red-600 font-medium' : 'text-gray-400'}`}>
                          {isMenipis ? 'Bantu penuhi kebutuhan darah' : 'Stok tersedia'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs mt-5">
              <span className="text-emerald-700 font-semibold">Aman: ≥ 5 kantong</span>
              <span className="text-red-600 font-semibold">Menipis: &lt; 5 kantong</span>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            {user && roleConfig ? (
              <>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    Akses cepat ke {roleConfig.dashboardTitle}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Anda masuk sebagai <span className="font-semibold text-gray-700">{user.nama}</span> ({roleLabel}). Kelola layanan Anda sekarang.
                  </p>
                </div>
                <Link
                  to={roleConfig.route}
                  className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-5 py-3 rounded-xl transition shrink-0"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Buka {roleConfig.dashboardTitle}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            ) : (
              <>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Jadilah alasan seseorang kembali tersenyum.</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Daftarkan diri Anda sebagai donor. Satu langkah kecil, dampak yang besar.
                  </p>
                </div>
                <Link
                  to="/login?mode=register"
                  className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-5 py-3 rounded-xl transition shrink-0"
                >
                  Daftar Jadi Donor
                </Link>
              </>
            )}
          </div>
        </main>
      </div>

      <footer className="border-t border-gray-200 bg-white py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap justify-between text-xs text-gray-500">
          <span className="font-semibold text-gray-700">Bank Darah UTD</span>
          <span>Bersama menjaga harapan, bersama menyelamatkan kehidupan.</span>
        </div>
      </footer>
    </div>
  );
}