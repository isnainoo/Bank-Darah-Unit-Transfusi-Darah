/**
 * Konfigurasi terpusat untuk pemetaan role pengguna ke rute dashboard,
 * label tampilan, dan gaya badge di seluruh frontend.
 */
export const ROLE_CONFIG = {
  pendonor: {
    route: '/donor',
    label: 'Pendonor',
    dashboardTitle: 'Ruang Donor',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
  },
  admin_utd: {
    route: '/admin-utd',
    label: 'Admin UTD',
    dashboardTitle: 'Dashboard Admin UTD',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  admin_lab: {
    route: '/admin-lab',
    label: 'Admin Lab',
    dashboardTitle: 'Dashboard Admin Lab',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  rumah_sakit: {
    route: '/hospital',
    label: 'Mitra RS',
    dashboardTitle: 'Dashboard Mitra RS',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  super_admin: {
    route: '/super-admin',
    label: 'Super Admin',
    dashboardTitle: 'Dashboard Super Admin',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
  },
};

const DEFAULT_ROLE_CONFIG = {
  route: '/',
  label: 'Pengguna',
  dashboardTitle: 'Halaman Utama',
  badgeClass: 'bg-gray-100 text-gray-700 border-gray-200',
};

/**
 * Mengambil metadata konfigurasi untuk role tertentu.
 */
export const getRoleConfig = (role) =>
  ROLE_CONFIG[role] || { ...DEFAULT_ROLE_CONFIG, label: role || DEFAULT_ROLE_CONFIG.label };

/**
 * Mengambil path rute dashboard sesuai role pengguna.
 */
export const getRoleRoute = (role) => getRoleConfig(role).route;

/**
 * Mengambil label role yang ramah dibaca (menyertakan nama instansi untuk Mitra RS).
 */
export const getRoleDisplayLabel = (user) => {
  if (!user) return '';
  if (user.role === 'rumah_sakit' && user.nama_instansi) {
    return `Mitra: ${user.nama_instansi}`;
  }
  return getRoleConfig(user.role).label;
};
