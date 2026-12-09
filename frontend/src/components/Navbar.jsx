import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Droplet } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabels = {
    pendonor: 'Ruang Donor',
    admin_utd: 'Admin UTD',
    admin_lab: 'Admin Lab',
    rumah_sakit: user?.nama_instansi ? `Mitra: ${user.nama_instansi}` : 'Mitra RS',
    super_admin: 'Super Admin',
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo Kiri */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white">
            <Droplet className="w-5 h-5 fill-current" />
          </div>
          <span className="text-lg font-bold tracking-tight text-gray-900">
            DarahMU <span className="font-normal text-red-600">UTD</span>
          </span>
        </Link>

        {/* Menu Kanan */}
        {!user ? (
          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link to="/" className="text-red-600 font-semibold">Halaman Utama</Link>
            <a href="#stok-darah" className="text-gray-600 hover:text-gray-900 hidden sm:inline">Stok Darah</a>
            <Link
              to="/login"
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition"
            >
              Login / Daftar
            </Link>
          </nav>
        ) : (
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-md bg-gray-100 text-gray-700 text-xs font-semibold border border-gray-200">
              {roleLabels[user.role]}
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-1.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              Keluar
            </button>
          </div>
        )}
      </div>
    </header>
  );
}