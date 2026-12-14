import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Droplet,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleConfig, getRoleDisplayLabel } from '../utils/roleConfig';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const roleConfig = user ? getRoleConfig(user.role) : null;
  const roleLabel = getRoleDisplayLabel(user);
  const userInitial = user?.nama?.trim()?.charAt(0)?.toUpperCase() || 'U';
  const stockHref = location.pathname === '/' ? '#stok-darah' : '/#stok-darah';

  const closeMenus = () => {
    setMenuOpen(false);
    setDropdownOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    setDropdownOpen(false);
    logout();
    navigate('/login');
  };

  const navLinkClass = (isActive) =>
    `px-3.5 py-2 rounded-xl text-sm font-medium transition ${
      isActive
        ? 'bg-red-50 text-red-600 font-semibold'
        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80'
    }`;

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-gray-200/80 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo + Navigasi Utama Desktop */}
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-red-600 group-hover:bg-red-700 flex items-center justify-center text-white shadow-xs shadow-red-600/20 transition">
              <Droplet className="w-5 h-5 fill-current" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-gray-900">
                DarahMU
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-red-50 text-red-600 text-[11px] font-bold tracking-wide">
                UTD PMI
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link to="/" className={navLinkClass(location.pathname === '/')}>
              Beranda
            </Link>
            <a
              href={stockHref}
              className="px-3.5 py-2 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100/80 transition"
            >
              Stok Darah
            </a>
            {user && roleConfig && (
              <Link
                to={roleConfig.route}
                className={`${navLinkClass(location.pathname === roleConfig.route)} inline-flex items-center gap-1.5`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
            )}
          </nav>
        </div>

        {/* Area Akun Kanan (Desktop) */}
        <div className="hidden md:flex items-center gap-2.5">
          {!user ? (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-700 hover:text-gray-900 hover:bg-gray-100 transition"
              >
                Masuk
              </Link>
              <Link
                to="/login?mode=register"
                className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-xs shadow-red-600/20 transition"
              >
                <LogIn className="w-4 h-4" />
                Daftar Donor
              </Link>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition"
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
              >
                <div className="w-7 h-7 rounded-lg bg-red-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {userInitial}
                </div>
                <div className="text-left leading-tight">
                  <p className="text-xs font-semibold text-gray-900 max-w-32 truncate">
                    {user.nama}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${roleConfig.badgeClass}`}
                >
                  {roleLabel}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-gray-400 transition-transform ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-2xl shadow-lg py-2 z-50"
                >
                  <div className="px-4 py-2.5 border-b border-gray-100">
                    <p className="text-sm font-bold text-gray-900 truncate">{user.nama}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    <Link
                      to={roleConfig.route}
                      role="menuitem"
                      onClick={closeMenus}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-800 hover:bg-red-50 hover:text-red-600 transition"
                    >
                      <LayoutDashboard className="w-4 h-4 text-red-600" />
                      <span>Buka {roleConfig.dashboardTitle}</span>
                    </Link>
                    <Link
                      to="/"
                      role="menuitem"
                      onClick={closeMenus}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition"
                    >
                      <Droplet className="w-4 h-4 text-gray-400" />
                      <span>Beranda & Stok Darah</span>
                    </Link>
                  </div>

                  <div className="border-t border-gray-100 mt-1 pt-1.5 px-1.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Tombol Menu Mobile */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition"
          aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Panel Menu Mobile */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-4 space-y-3">
          <div className="flex flex-col gap-1">
            <Link to="/" onClick={closeMenus} className={navLinkClass(location.pathname === '/')}>
              Beranda
            </Link>
            <a
              href={stockHref}
              onClick={closeMenus}
              className="px-3.5 py-2 rounded-xl text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100/80 transition"
            >
              Stok Darah
            </a>
            {user && roleConfig && (
              <Link
                to={roleConfig.route}
                onClick={closeMenus}
                className={`${navLinkClass(location.pathname === roleConfig.route)} inline-flex items-center gap-2`}
              >
                <LayoutDashboard className="w-4 h-4" />
                {roleConfig.dashboardTitle}
              </Link>
            )}
          </div>

          <div className="pt-3 border-t border-gray-100">
            {!user ? (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={closeMenus}
                  className="text-center px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
                >
                  Masuk
                </Link>
                <Link
                  to="/login?mode=register"
                  onClick={closeMenus}
                  className="text-center px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition"
                >
                  Daftar Donor
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 bg-gray-50 border border-gray-200 rounded-xl p-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-red-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {userInitial}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900 truncate">{user.nama}</p>
                      <p className="text-[11px] text-gray-500 truncate">{user.email}</p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold shrink-0 ${roleConfig.badgeClass}`}
                  >
                    {roleLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 bg-red-50/60 text-sm font-semibold text-red-600 hover:bg-red-50 transition"
                >
                  <LogOut className="w-4 h-4" />
                  Keluar
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
