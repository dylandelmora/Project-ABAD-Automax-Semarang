"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Info, Plus } from "lucide-react";

export default function AddMobilPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Ambil id_customer dari URL (yang dikirim dari halaman Sign Up)
  const idCustomer = searchParams.get('id_customer');

  const [formData, setFormData] = useState({
    platMobil: "",
    namaMobil: "",
    merkMobil: "",
    tipeMobil: "",
    tipeMesin: "",
    tahunProduksi: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  // Fungsi untuk "Save"
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!idCustomer) {
      setError("ID Customer tidak ditemukan. Mohon ulangi proses sign up.");
      setLoading(false);
      return;
    }

    try {
      // Ganti URL ngrok Anda di sini
      const res = await fetch('https://unrespected-toweringly-jayleen.ngrok-free.dev/api/customers/add-mobil', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          idCustomer: idCustomer // Kirim ID Customer ke backend
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Terjadi kesalahan');
      }

      
      alert('Data mobil berhasil disimpan! Silakan login.');
      router.push('/customer/login');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  
  const handleAddMore = async () => {
    if (!idCustomer) {
      setError("ID Customer tidak ditemukan. Mohon ulangi proses sign up.");
      return;
    }
    
    try {
      // Ganti URL ngrok Anda di sini
      const res = await fetch('https://unrespected-toweringly-jayleen.ngrok-free.dev/api/customers/add-mobil', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, idCustomer }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      // Jika berhasil, kosongkan form untuk input berikutnya
      alert('Mobil berhasil ditambahkan. Silakan tambah lagi.');
      setFormData({
        platMobil: "",
        namaMobil: "",
        merkMobil: "",
        tipeMobil: "",
        tipeMesin: "",
        tahunProduksi: "",
      });

    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 flex flex-col font-sans">
      
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
        <Link href="/customer/dashboard" className="p-2">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-semibold text-lg">Add Data Mobil</h1>
        <button className="p-2">
          <Info size={20} />
        </button>
      </header>

      {/* Gunakan <form> untuk tombol "Save" (utama) */}
      <form onSubmit={handleSubmit} className="flex flex-col flex-grow">
        <main className="p-6 space-y-4 flex-grow">
          {/* Plat Mobil */}
          <div>
            <label htmlFor="platMobil" className="block text-sm font-medium text-gray-700 mb-1">
              Plat Mobil
            </label>F
            <input
              type="text" id="platMobil" value={formData.platMobil} onChange={handleChange}
              placeholder="Contoh: H 1234 BS"
              className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>

          {/* Nama Mobil */}
          <div>
            <label htmlFor="namaMobil" className="block text-sm font-medium text-gray-700 mb-1">
              Nama Mobil
            </label>
            <input
              type="text" id="namaMobil" value={formData.namaMobil} onChange={handleChange}
              placeholder="Contoh: Innova Reborn"
              className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>

          {/* Merk Mobil */}
          <div>
            <label htmlFor="merkMobil" className="block text-sm font-medium text-gray-700 mb-1">
              Merk Mobil
            </label>
            <input
              type="text" id="merkMobil" value={formData.merkMobil} onChange={handleChange}
              placeholder="Contoh: Toyota"
              className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
              required
            />
          </div>

          {/* Tipe Mobil */}
          <div>
            <label htmlFor="tipeMobil" className="block text-sm font-medium text-gray-700 mb-1">
              Tipe Mobil
            </label>
            <input
              type="text" id="tipeMobil" value={formData.tipeMobil} onChange={handleChange}
              placeholder="Contoh: 2.4 G"
              className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
            />
          </div>

          {/* Tipe Mesin */}
          <div>
            <label htmlFor="tipeMesin" className="block text-sm font-medium text-gray-700 mb-1">
              Tipe Mesin
            </label>
            <input
              type="text" id="tipeMesin" value={formData.tipeMesin} onChange={handleChange}
              placeholder="Contoh: 2GD-FTV"
              className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
            />
          </div>

          {/* Tahun Produksi */}
          <div>
            <label htmlFor="tahunProduksi" className="block text-sm font-medium text-gray-700 mb-1">
              Tahun Produksi
            </label>
            <input
              type="number" id="tahunProduksi" value={formData.tahunProduksi} onChange={handleChange}
              placeholder="Contoh: 2019"
              className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
            />
          </div>
        </main>

        {/* Footer dengan tombol-tombol */}
        <footer className="p-6 pt-0 space-y-3">
          {error && <p className="text-red-600 text-sm text-center mb-2">{error}</p>}
          
          {/* Tombol Add More (Sekunder) */}
          <button
            type="button" 
            onClick={handleAddMore}
            className="w-full bg-white text-gray-800 py-3 rounded-lg font-semibold shadow-md border border-gray-300 hover:bg-gray-100 transition-colors"
          >
            Add More Data Mobil
          </button>

          {/* Tombol Save (Primer) */}
          <button
            type="submit" // Ini akan menjalankan handleSubmit
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold shadow-lg hover:bg-red-700 transition-colors disabled:bg-gray-400"
            disabled={loading}
          >
            {loading ? 'Menyimpan...' : 'Save'}
          </button>
        </footer>
      </form>
    </div>
  );
}