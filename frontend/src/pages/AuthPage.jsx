import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Droplet } from 'lucide-react';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const [isRegister, setIsRegister] = useState(searchParams.get('mode') === 'register');
  const [form, setForm] = useState({
    nama: '',
    email: '',
    password: '',
    golongan_darah: 'A+',
    no_hp: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const redirectByRole = (role) => {
    const routes = {
      pendonor: '/donor',
      admin_utd: '/admin-utd',
      admin_lab: '/admin-lab',
      rumah_sakit: '/hospital',
      super_admin: '/super-admin',
    };
    navigate(routes[role] || '/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isRegister) {
        await api.post('/auth/register', form);
        setSuccess('Pendaftaran berhasil! Silakan masuk menggunakan akun Anda.');
        setIsRegister(false);
      } else {
        const res = await api.post('/auth/login', {
          email: form.email,
          password: form.password,
        });
        login(res.data.user, res.data.token);
        redirectByRole(res.data.user.role);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Terjadi kesalahan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col justify-center items-center px-4">
      <Link to="/" className="flex items-center gap-2 mb-6">
        <div className="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center text-white">
          <Droplet className="w-5 h-5 fill-current" />
        </div>
        <span className="text-xl font-bold text-gray-900">
          Bank Darah <span className="font-normal text-red-600">UTD</span>
        </span>
      </Link>

      <div className="w-full max-w-md bg-white border border-gray-200 rounded-2xl p-8 shadow-xs">
        <h2 className="text-2xl font-bold text-gray-900">
          {isRegister ? 'Daftar Akun Pendonor' : 'Masuk ke Portal UTD'}
        </h2>
        <p className="text-sm text-gray-500 mt-1 mb-6">
          {isRegister
            ? 'Lengkapi data diri Anda untuk mulai menjadwalkan donor darah.'
            : 'Gunakan akun Pendonor, Admin UTD, Admin Lab, Mitra RS, atau Super Admin.'}
        </p>

        {error && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-xs font-medium">{error}</div>}
        {success && <div className="mb-4 p-3 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-red-500"
                  placeholder="Contoh: Andi Pratama"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Golongan Darah</label>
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
                  <label className="block text-xs font-semibold text-gray-700 mb-1">No. WhatsApp / HP</label>
                  <input
                    type="text"
                    required
                    value={form.no_hp}
                    onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm"
                    placeholder="0812xxxx"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Alamat Email (Gmail aktif)</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-red-500"
              placeholder="nama@gmail.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-red-500"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
          >
            {loading ? 'Memproses...' : isRegister ? 'Daftar Sekarang' : 'Masuk'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-gray-500">
          {isRegister ? 'Sudah memiliki akun?' : 'Belum punya akun pendonor?'}{' '}
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="text-red-600 font-semibold hover:underline"
          >
            {isRegister ? 'Masuk di sini' : 'Daftar Jadi Donor'}
          </button>
        </div>
      </div>
    </div>
  );
}