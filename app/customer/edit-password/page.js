'use client';

import { useState, useEffect } from 'react'; // Tambahkan useEffect
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Info, Eye, EyeOff } from 'lucide-react';

// Komponen reusable untuk input password
const PasswordInput = ({ id, label, value, onChange, showPassword, onToggleShow }) => (
  <div className="mb-4">
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
      {label}
    </label>
    <div className="relative">
      <input
        id={id}
        type={showPassword ? 'text' : 'password'}
        placeholder="••••••••"
        value={value}
        onChange={onChange}
        className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
      />
      <button
        type="button"
        onClick={onToggleShow}
        className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-500"
        aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
      >
        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  </div>
);


export default function EditPasswordPage() {
  const router = useRouter();
  
  // State untuk data customer dari localStorage
  const [customer, setCustomer] = useState(null); 

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // --- Ambil data customer saat halaman dimuat ---
  useEffect(() => {
    const customerDataString = localStorage.getItem('automax_customer');
    if (!customerDataString) {
      router.push('/login'); // Jika tidak ada, tendang ke login
      return;
    }
    setCustomer(JSON.parse(customerDataString));
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!customer) {
      setError("Data customer tidak ditemukan. Silakan login ulang.");
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Password baru dan konfirmasi tidak cocok.');
      setLoading(false);
      return;
    }

    // --- INI BAGIAN LOGIKA API BARU ---
    try {
      const res = await fetch(`https://unrespected-toweringly-jayleen.ngrok-free.dev/api/customers/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true' // Header Ngrok
        },
        body: JSON.stringify({
          idCustomer: customer.idCustomer, // Kirim ID customer
          oldPassword: oldPassword,         // Kirim password lama
          newPassword: newPassword,         // Kirim password baru
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Menangkap pesan error dari backend (misal: "Password lama salah")
        throw new Error(data.message || 'Gagal mengubah password');
      }

      // Jika berhasil
      alert('Password berhasil diperbarui!');
      router.push('/customer/edit-profil'); // Kembali ke halaman edit profil

    } catch (err) {
      setError(err.message); // Tampilkan error di UI
    } finally {
      setLoading(false);
    }
    // --- AKHIR LOGIKA API BARU ---
  };

  // Tampilkan loading jika data customer belum siap
  if (!customer) {
    return <div className="min-h-screen bg-orange-50 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-orange-50 font-sans">
      
      {/* Header */}
      <header className="bg-slate-900 text-white p-4 grid grid-cols-3 items-center shadow-md sticky top-0 z-10">
        <Link href="/customer/edit-profil" className="p-2 justify-self-start">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-semibold text-lg text-center">Ubah Password</h1>
        <button className="p-2 justify-self-end">
          <Info size={20} />
        </button>
      </header>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        
        {/* Konten Utama */}
        <main className="p-6">
          <section className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Ubah Password
            </h2>
            <p className="text-sm text-gray-600 mb-5 -mt-2">
              Masukkan password lama dan password baru Anda.
            </p>
            
            <div className="space-y-4">
              <PasswordInput
                id="old-password"
                label="Password Lama"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                showPassword={showOld}
                onToggleShow={() => setShowOld(!showOld)}
              />
              <PasswordInput
                id="new-password"
                label="Password Baru"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                showPassword={showNew}
                onToggleShow={() => setShowNew(!showNew)}
              />
              <PasswordInput
                id="confirm-password"
                label="Konfirmasi Password Baru"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                showPassword={showConfirm}
                onToggleShow={() => setShowConfirm(!showConfirm)}
              />
            </div>
          </section>
        </main>

        {/* Footer Tombol Aksi */}
        <footer className="p-6 pt-0 space-y-3 sticky bottom-0 bg-orange-50 border-t border-gray-200">
          {error && <p className="text-red-600 text-sm text-center mb-2">{error}</p>}
          
          <Link
            href="/customer/edit-profil"
            className="w-full text-center block bg-white text-gray-700 py-3 rounded-lg font-semibold shadow-md border border-gray-300 hover:bg-gray-100 transition-colors"
          >
            Batalkan
          </Link>

          <button
            type="submit"
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold shadow-lg hover:bg-red-700 transition-colors disabled:bg-gray-400"
            disabled={loading}
          >
            {loading ? 'Menyimpan...' : 'Simpan Password'}
          </button>
        </footer>
        
      </form>
    </div>
  );
}