"use client";
import { useState, useEffect } from "react"; 
import Link from "next/link";
import { useRouter } from "next/navigation"; 
import { ArrowLeft, Info, AlertTriangle, X } from "lucide-react"; 
import { FaPlus, FaSearch } from "react-icons/fa";

export default function ReservasiPage() {
  const router = useRouter();

  const [customer, setCustomer] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const [platNomor, setPlatNomor] = useState(""); 
  const [nomorHp, setNomorHp] = useState("");
  
useEffect(() => {
    const customerDataString = localStorage.getItem('automax_customer');
    if (customerDataString) {
      setCustomer(JSON.parse(customerDataString));
    }
  }, []);

  // Handler untuk form cari (bisa Anda kembangkan nanti)
 const handleCariSubmit = (e) => {
    e.preventDefault();
    alert(`Mencari reservasi untuk plat: ${platNomor} & HP: ${nomorHp}`);
  };

const handleBuatReservasiClick = (e) => {
    if (customer) {
      // Jika SUDAH login, biarkan link berjalan (tidak melakukan apa-apa)
      return; 
    } else {
      // Jika BELUM login, cegah link pindah halaman
      e.preventDefault(); 
      // Tampilkan modal
      setShowLoginModal(true);
    }
  };

  return (
    // Kontainer utama
    <div className="min-h-screen bg-orange-50 flex flex-col font-sans">
      
      {/* Header Gelap */}
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
        <Link href="/customer/dashboard" className="p-2">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-semibold text-lg">Reservasi</h1>
        <button className="p-2">
          <Info size={20} />
        </button>
      </header>

      {/* Konten Utama */}
      <main className="p-6 grow space-y-6">
        
        <h2 className="text-center text-sm font-medium text-gray-600">
          Pilih Aksi Reservasi Anda
        </h2>

        {/* Card 1: Buat Reservasi Baru */}
        <div className="bg-white rounded-xl shadow-lg p-6 text-center flex flex-col items-center space-y-4">
          <div className="bg-red-600 rounded-full w-20 h-20 flex items-center justify-center text-white shadow-md">
            <FaPlus size={40} />
          </div>
          <h3 className="font-semibold text-xl text-gray-800">
            Buat Reservasi Baru
          </h3>
            <Link
            href="/customer/form-reservasi" 
            onClick={handleBuatReservasiClick} 
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold shadow-md hover:bg-red-700 transition-colors"
          >
            Buat Reservasi
          </Link>
        </div>

        {/* Card 2: Cari Reservasi */}
        <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-center space-y-4">
          <div className="bg-slate-800 rounded-full w-20 h-20 flex items-center justify-center text-white shadow-md">
            <FaSearch size={40} />
          </div>
          <h3 className="font-semibold text-xl text-gray-800">
            Sudah Memiliki Reservasi
          </h3>
          <p className="text-sm text-gray-500 -mt-2">
            Masukkan Data Reservasi Anda
          </p>

          <form onSubmit={handleCariSubmit} className="w-full space-y-4 pt-2">
            <div>
              <label
                htmlFor="platNomor"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Plat Nomor <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                id="platNomor"
                value={platNomor}
                onChange={(e) => setPlatNomor(e.target.value)}
                placeholder="Contoh: H 1234 BS"
                className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                required
              />
            </div>

            

            <div>
              <label
                htmlFor="nomorHp"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Nomor HP <span className="text-red-600">*</span>
              </label>
              <input
                type="tel"
                id="nomorHp"
                value={nomorHp}
                onChange={(e) => setNomorHp(e.target.value)}
                placeholder="Contoh: +621234567890"
                className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 text-white py-3 rounded-lg font-semibold shadow-md hover:bg-slate-800 transition-colors"
            >
              Cari Reservasi
            </button>
          </form>
        </div>

        {/* Tombol Batal */}
        <Link
          href="/customer/dashboard"
          className="w-full text-center block bg-red-100 text-red-600 py-3 rounded-lg font-semibold hover:bg-red-200 transition-colors"
        >
          Batal
        </Link>

        {/* Link Bantuan */}
        <p className="text-center text-sm text-gray-600">
          Butuh Bantuan?{" "}
          <Link
            href="/customer/hubungi-kami"
            className="font-semibold text-red-600 hover:underline"
          >
            Hubungi Kami
          </Link>
        </p>
      </main>
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* 1. Overlay Background */}
          <div 
            className="absolute inset-0 bg-black bg-opacity-60" 
            onClick={() => setShowLoginModal(false)} // Tutup modal saat overlay diklik
          ></div>
          
          {/* 2. Modal Content (Sesuai Gambar) */}
          <div className="relative bg-white rounded-xl shadow-lg p-8 w-11/12 max-w-sm mx-auto z-10 flex flex-col items-center text-center">
            
            {/* Ikon Warning */}
            <div className="mb-5">
              <AlertTriangle size={56} className="text-red-600" />
            </div>
            
            {/* Teks */}
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              Silahkan Login Untuk Reservasi!
            </h2>

            {/* Tombol Login */}
            <Link
              href="/customer/login" // Arahkan ke halaman login
              className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold shadow-md hover:bg-red-700 transition-colors"
            >
              Login
            </Link>
          </div>
        </div>
      )}

    </div>
  );
}