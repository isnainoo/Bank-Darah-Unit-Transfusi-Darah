import { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function SuperAdminDashboard() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    nama: '',
    email: '',
    password: '',
    role: 'admin_utd',
    nama_instansi: '',
    no_hp: '',
  });

  const fetchUsers = () => {
    api.get('/superadmin/users').then((res) => setUsers(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/superadmin/users', form);
      alert(res.data.message);
      setForm({ nama: '', email: '', password: '', role: 'admin_utd', nama_instansi: '', no_hp: '' });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menambah pengguna');
    }
  };

  const handleRoleChange = async (id, newRole) => {
    try {
      await api.put(`/superadmin/users/${id}`, { role: newRole });
      fetchUsers();
    } catch (err) {
      alert('Gagal mengubah role');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus akun ini?')) return;
    try {
      await api.delete(`/superadmin/users/${id}`);
      fetchUsers();
    } catch (err) {
      alert('Gagal menghapus akun');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <p className="text-xs font-bold tracking-wider text-red-600 uppercase mb-1">ADMINISTRATOR SISTEM</p>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Super Admin</h1>
        <p className="text-sm text-gray-500 mt-1 mb-8">
          Kelola akun dan hak akses seluruh role (Pendonor, Admin UTD, Admin Lab, Mitra Rumah Sakit, dan Super Admin).
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form Tambah Akun Role Baru */}
          <div className="lg:col-span-4 bg-white border border-gray-200 rounded-2xl p-6 h-fit">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Tambah Akun Staf / Mitra RS</h2>
            <form onSubmit={handleCreateUser} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Role Pengguna</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm bg-white"
                >
                  <option value="admin_utd">Admin UTD</option>
                  <option value="admin_lab">Admin Lab</option>
                  <option value="rumah_sakit">Mitra Rumah Sakit</option>
                  <option value="pendonor">Pendonor</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>

              {form.role === 'rumah_sakit' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Rumah Sakit</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: RS Kasih Ibu"
                    value={form.nama_instansi}
                    onChange={(e) => setForm({ ...form, nama_instansi: e.target.value })}
                    className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nama Lengkap / PIC</label>
                <input
                  type="text"
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Email Login</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Password Awal</label>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl text-sm transition"
              >
                Buat Akun
              </button>
            </form>
          </div>

          {/* Tabel Manajemen Seluruh User */}
          <div className="lg:col-span-8 bg-white border border-gray-200 rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900">Daftar Semua Pengguna ({users.length})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500">
                    <th className="py-3 px-5">Nama / Instansi</th>
                    <th className="py-3 px-5">Email</th>
                    <th className="py-3 px-5">Ubah Role</th>
                    <th className="py-3 px-5">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3.5 px-5">
                        <p className="font-bold text-gray-900">{u.nama}</p>
                        {u.nama_instansi && <span className="text-red-600 font-medium">{u.nama_instansi}</span>}
                      </td>
                      <td className="py-3.5 px-5 text-gray-600">{u.email}</td>
                      <td className="py-3.5 px-5">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="border border-gray-300 rounded-lg px-2 py-1 bg-white font-medium"
                        >
                          <option value="pendonor">pendonor</option>
                          <option value="admin_utd">admin_utd</option>
                          <option value="admin_lab">admin_lab</option>
                          <option value="rumah_sakit">rumah_sakit</option>
                          <option value="super_admin">super_admin</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-5">
                        <button
                          onClick={() => handleDelete(u.id)}
                          className="text-red-600 hover:underline font-semibold"
                        >
                          Hapus
                        </button>
                      </td>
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