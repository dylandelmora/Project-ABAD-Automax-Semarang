"use client";
import { useState, useEffect } from "react"; 
import Link from "next/link";
import { useRouter } from "next/navigation"; 
import { ArrowLeft, Info, AlertTriangle, X, User, Car, ClipboardList, RefreshCw, XCircle, Search } from "lucide-react"; 
import { FaPlus, FaSearch } from "react-icons/fa";

// Pastikan URL ini benar sesuai Ngrok Anda saat ini
const API_BASE_URL = "https://unrespected-toweringly-jayleen.ngrok-free.dev"; 

export default function ReservasiPage() {
  const router = useRouter();
  const [customer, setCustomer] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [platNomor, setPlatNomor] = useState(""); 
  const [nomorHp, setNomorHp] = useState("");
  const [reservasiData, setReservasiData] = useState(null); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const customerDataString = localStorage.getItem('automax_customer');
    if (customerDataString) setCustomer(JSON.parse(customerDataString));
  }, []);

  const handleCariSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setReservasiData(null);
    
    try {
      const res = await fetch(`${API_BASE_URL}/api/reservasi/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify({ platMobil: platNomor, noTlpCustomer: nomorHp }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Data tidak ditemukan");
      
      setReservasiData(data); 
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // --- FORMATTER JAM YANG PASTI MUNCUL ---
  const formatDate = (dateString, timeString) => {
     if (!dateString) return "-";
     
     const date = new Date(dateString);
     const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
     const tglIndo = date.toLocaleDateString('id-ID', options);
     
     // Logika: Jika timeString ada, tampilkan. Jika tidak, tampilkan pesan.
     let jamTampil = "(Jam Error)";
     
     if (timeString) {
        jamTampil = String(timeString).slice(0, 5) + " WIB";
     } else {
        jamTampil = ""; // Kosongkan saja kalau tidak ada jam
     }

     return `${tglIndo} ${jamTampil}`;
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Pending": return <span className="px-3 py-1 bg-orange-100 text-orange-700 text-xs font-bold rounded-full">Menunggu Konfirmasi</span>;
      case "Approved": return <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">Disetujui</span>;
      case "Cancelled": return <span className="px-3 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full">Dibatalkan</span>;
      default: return <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded-full">{status}</span>;
    }
  };

  const handleBuatReservasiClick = (e) => {
    if (customer) return; 
    e.preventDefault(); 
    setShowLoginModal(true);
  };

  return (
    <div className="min-h-screen bg-orange-50 flex flex-col font-sans">
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
        {reservasiData ? (
            <button onClick={() => setReservasiData(null)} className="p-2"><ArrowLeft size={20} /></button>
        ) : (
            <Link href="/customer/dashboard" className="p-2"><ArrowLeft size={20} /></Link>
        )}
        <h1 className="font-semibold text-lg">{reservasiData ? `Detail Reservasi` : "Reservasi"}</h1>
        <button className="p-2"><Info size={20} /></button>
      </header>

      <main className="p-6 grow space-y-6">
        {reservasiData ? (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* DEBUGGING TEXT: Hapus baris ini jika jam sudah muncul */}
                {/* <p className="text-xs text-red-500">Debug Jam: {JSON.stringify(reservasiData.jamMulai)}</p> */}

                {/* Customer */}
                <div className="bg-white rounded-xl shadow p-5 flex gap-4 items-start">
                    <div className="bg-red-50 p-2 rounded-lg"><User className="text-red-600" size={20} /></div>
                    <div>
                        <h3 className="font-bold text-gray-800">Data Customer</h3>
                        <p className="text-xs text-gray-500 mt-1">Nama Lengkap</p>
                        <p className="text-gray-800 font-medium text-sm">{reservasiData.namaCustomer}</p>
                        <p className="text-xs text-gray-500 mt-2">Nomor HP</p>
                        <p className="text-gray-800 font-medium text-sm">{reservasiData.noTlpCustomer}</p>
                    </div>
                </div>

                {/* Kendaraan */}
                <div className="bg-white rounded-xl shadow p-5 flex gap-4 items-start">
                    <div className="bg-red-50 p-2 rounded-lg"><Car className="text-red-600" size={20} /></div>
                    <div>
                        <h3 className="font-bold text-gray-800">Data Kendaraan</h3>
                        <p className="text-xs text-gray-500 mt-1">Plat Nomor</p>
                        <p className="text-gray-800 font-bold text-sm bg-gray-100 px-2 rounded w-fit">{reservasiData.platMobil}</p>
                        <p className="text-xs text-gray-500 mt-2">Mobil</p>
                        <p className="text-gray-800 font-medium text-sm">{reservasiData.merkMobil} {reservasiData.tipeMobil}</p>
                    </div>
                </div>

                {/* Detail Reservasi */}
                <div className="bg-white rounded-xl shadow p-5 flex gap-4 items-start">
                    <div className="bg-red-50 p-2 rounded-lg"><ClipboardList className="text-red-600" size={20} /></div>
                    <div className="w-full">
                        <h3 className="font-bold text-gray-800">Detail Reservasi #{reservasiData.idReservasi}</h3>
                        <div className="flex flex-wrap gap-2 mt-2 mb-3">
                            {reservasiData.layanan?.map((lay, idx) => (
                                <span key={idx} className="bg-slate-600 text-white text-[10px] px-2 py-1 rounded-full">{lay}</span>
                            ))}
                        </div>

                        <p className="text-xs text-gray-500">Waktu Booking</p>
                        <p className="text-gray-800 font-medium text-sm mb-3">
                            {/* INI KUNCINYA: KITA AMBIL 'jamMulai' (sesuai log backend Anda) */}
                            {formatDate(
                                reservasiData.tanggalReservasi, 
                                reservasiData.jamMulai || reservasiData.jam_mulai
                            )}
                        </p>

                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Status</p>
                                {getStatusBadge(reservasiData.statusReservasi)}
                            </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-3">Catatan</p>
                        <p className="text-gray-600 text-sm italic bg-gray-50 p-2 rounded mt-1 border border-gray-100">"{reservasiData.catatanTambahan || "-"}"</p>
                    </div>
                </div>
                
                <div className="space-y-3 pt-2">
                    {/* Tombol Reschedule: Arahkan ke halaman form-reschedule bawa ID */}
                    <button 
                        onClick={() => router.push(`/customer/form-reschedule?id=${reservasiData.idReservasi}`)}
                        className="w-full bg-red-600 text-white py-3 rounded-xl font-bold shadow hover:bg-red-700 flex items-center justify-center gap-2 transition-transform active:scale-95"
                    >
                        <RefreshCw size={18}/> Reschedule
                    </button>
                    
                    {/* Tombol Cancel (Opsional: Bisa ditambahkan logic cancel nanti) */}
                  <button 
                      onClick={() => router.back()} // 3. Tambahkan Event ini
                      className="w-full bg-white border border-gray-300 text-gray-700 py-3 rounded-xl font-bold shadow-sm hover:bg-gray-50 flex items-center justify-center gap-2 transition-transform active:scale-95"
                  >
                      <XCircle size={18}/> Cancel
                  </button>
                </div>
            </div>
        ) : (
            /* MENU SEARCH */
            <>
            <h2 className="text-center text-sm font-medium text-gray-600">Pilih Aksi Reservasi Anda</h2>
            <div className="bg-white rounded-xl shadow-lg p-6 text-center flex flex-col items-center space-y-4">
              <div className="bg-red-600 rounded-full w-20 h-20 flex items-center justify-center text-white shadow-md"><FaPlus size={40} /></div>
              <h3 className="font-semibold text-xl text-gray-800">Buat Reservasi Baru</h3>
                <Link href="/customer/form-reservasi" onClick={handleBuatReservasiClick} className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold shadow-md hover:bg-red-700 transition-colors text-center">Buat Reservasi</Link>
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-center space-y-4">
              <div className="bg-slate-800 rounded-full w-20 h-20 flex items-center justify-center text-white shadow-md"><FaSearch size={40} /></div>
              <h3 className="font-semibold text-xl text-gray-800">Sudah Memiliki Reservasi</h3>
              <p className="text-sm text-gray-500 -mt-2">Masukkan Data Reservasi Anda</p>
              <form onSubmit={handleCariSubmit} className="w-full space-y-4 pt-2">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Plat Nomor <span className="text-red-600">*</span></label><input type="text" value={platNomor} onChange={(e) => setPlatNomor(e.target.value.toUpperCase())} placeholder="Contoh: H 1234 BS" className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 uppercase" required /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Nomor HP <span className="text-red-600">*</span></label><input type="tel" value={nomorHp} onChange={(e) => setNomorHp(e.target.value)} placeholder="Contoh: 081234567890" className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500" required /></div>
                {error && <p className="text-red-600 text-xs text-center bg-red-50 p-2 rounded border border-red-200">{error}</p>}
                <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white py-3 rounded-lg font-semibold shadow-md hover:bg-slate-800 transition-colors disabled:bg-gray-400">{loading ? "Mencari..." : "Cari Reservasi"}</button>
              </form>
            </div>
            </>
        )}
      </main>
      
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black bg-opacity-60" onClick={() => setShowLoginModal(false)}></div>
          <div className="relative bg-white rounded-xl shadow-lg p-8 w-11/12 max-w-sm mx-auto z-10 flex flex-col items-center text-center">
            <div className="mb-5"><AlertTriangle size={56} className="text-red-600" /></div>
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Silahkan Login Untuk Reservasi!</h2>
            <Link href="/customer/login" className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold shadow-md hover:bg-red-700 transition-colors">Login</Link>
          </div>
        </div>
      )}
    </div>
  );
}