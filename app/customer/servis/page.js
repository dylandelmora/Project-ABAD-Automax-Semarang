"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Info, AlertTriangle, Car, ClipboardList, CheckCircle, ChevronDown, Clock } from "lucide-react";

// --- KONFIGURASI API ---
// Pastikan URL ini sesuai dengan terminal Ngrok Anda yang aktif
const API_BASE_URL = "https://unrespected-toweringly-jayleen.ngrok-free.dev"; 

export default function ServisPage() {
  const router = useRouter();
  
  // State User & Data
  const [customer, setCustomer] = useState(null);
  const [mobilList, setMobilList] = useState([]);
  
  // State Data Servis (Raw dari API & Filtered untuk UI)
  const [allServisData, setAllServisData] = useState([]);
  const [riwayatServis, setRiwayatServis] = useState([]);
  
  // State UI Interaksi
  const [selectedPlat, setSelectedPlat] = useState("");
  const [loading, setLoading] = useState(true);

  // --- 1. Cek Login & Load Data Awal ---
  useEffect(() => {
    const customerDataString = localStorage.getItem('automax_customer');
    
    if (customerDataString) {
      const cust = JSON.parse(customerDataString);
      setCustomer(cust);
      
      // Panggil Data Mobil & Data Servis Sekaligus
      fetchMobil(cust.idCustomer);
      fetchServis(cust.idCustomer);
    }
    setLoading(false);
  }, []);

  // --- 2. Fetch Mobil (Dropdown) ---
  const fetchMobil = async (idCustomer) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/customers/mobil/${idCustomer}`, {
        headers: { 'ngrok-skip-browser-warning': 'true' }
      });
      if (!res.ok) throw new Error("Gagal ambil mobil");
      
      const data = await res.json();
      setMobilList(data);
      
      // Otomatis pilih mobil pertama jika ada
      if (data.length > 0) {
        setSelectedPlat(data[0].platMobil);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- 3. Fetch Riwayat Servis (REAL API) ---
  const fetchServis = async (idCustomer) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/servis/history/${idCustomer}`, {
        headers: { 'ngrok-skip-browser-warning': 'true' }
      });
      
      if (!res.ok) throw new Error("Gagal ambil history servis");
      
      const data = await res.json();
      setAllServisData(data); // Simpan data mentah
    } catch (err) {
      console.error(err);
    }
  };

  // --- 4. Filter Data Servis saat Dropdown Berubah ---
  useEffect(() => {
    if (selectedPlat && allServisData.length > 0) {
      // Filter data berdasarkan plat yang dipilih di dropdown
      const hasilFilter = allServisData.filter(
        item => item.platMobil === selectedPlat
      );
      setRiwayatServis(hasilFilter);
    } else {
        setRiwayatServis([]);
    }
  }, [selectedPlat, allServisData]);

  // --- HELPER: Format Tanggal Cantik ---
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
  };

  // --- TAMPILAN LOADING ---
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">Memuat...</div>;
  }

  // --- TAMPILAN BELUM LOGIN ---
  if (!customer) {
    return (
      <div className="min-h-screen bg-gray-100 font-sans flex flex-col">
        <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
          <Link href="/customer/dashboard" className="p-2"><ArrowLeft size={20} /></Link>
          <h1 className="font-semibold text-lg">Servis</h1>
          <button className="p-2"><Info size={20} /></button>
        </header>
        <main className="flex-grow flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-xl p-8 text-center">
            <div className="mx-auto bg-red-600 w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-red-200 shadow-lg">
              <AlertTriangle size={40} className="text-white stroke-[2.5]" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-8 leading-relaxed">Silahkan Login Untuk Akses<br />Menu Servis!</h2>
            <Link href="/customer/login" className="block w-full bg-red-600 text-white font-bold py-3.5 rounded-xl shadow-lg hover:bg-red-700 transition-transform active:scale-95">Login</Link>
          </div>
        </main>
      </div>
    );
  }

  // --- TAMPILAN UTAMA (SUDAH LOGIN) ---
  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-10">
      
      {/* Header */}
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
        <Link href="/customer/dashboard" className="p-2"><ArrowLeft size={20} /></Link>
        <h1 className="font-semibold text-lg">Servis</h1>
        <button className="p-2"><Info size={20} /></button>
      </header>

      <main className="p-5 space-y-5">
        
        {/* 1. Dropdown Pilih Mobil */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-2 mb-4 text-gray-900 font-bold text-lg">
                <Car className="text-red-600" size={24} />
                <h2>Pilih Mobil <span className="text-red-600">*</span></h2>
            </div>
            
            <div className="relative">
                <select 
                    value={selectedPlat}
                    onChange={(e) => setSelectedPlat(e.target.value)}
                    className="w-full p-3.5 pr-10 border border-gray-300 rounded-xl bg-white text-gray-700 font-medium appearance-none focus:ring-2 focus:ring-red-100 focus:border-red-500 outline-none transition-all"
                >
                    {mobilList.length === 0 ? (
                        <option disabled>Tidak ada data mobil</option>
                    ) : (
                        mobilList.map((mobil) => (
                            <option key={mobil.platMobil} value={mobil.platMobil}>
                                {mobil.namaMobil} - {mobil.platMobil}
                            </option>
                        ))
                    )}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
            </div>
        </section>

        {/* 2. List Data Servis */}
        <div className="space-y-4">
            {riwayatServis.length === 0 ? (
                // State Kosong
                <div className="text-center py-10 bg-white rounded-2xl border border-gray-100 shadow-sm">
                    <p className="text-gray-400">Belum ada riwayat servis untuk mobil ini.</p>
                </div>
            ) : (
                // State Ada Data
                riwayatServis.map((item, index) => (
                    <div 
                        key={index} 
                        // LINK KE HALAMAN DETAIL (FOLDER: detail-servis/[id])
                        onClick={() => router.push(`/customer/detail-servis/${item.idServis}`)}
                        className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 animate-in fade-in slide-in-from-bottom-3 duration-500 cursor-pointer hover:shadow-md hover:border-red-200 transition-all active:scale-95 relative"
                    >
                        {/* Ikon Panah Kecil (Indikator bisa diklik) */}
                        <div className="absolute top-5 right-5 text-gray-300">
                            <ChevronDown className="-rotate-90" size={20} />
                        </div>

                        {/* Header Card */}
                        <div className="flex items-center gap-3 mb-6">
                            <div className="bg-green-100 w-10 h-10 rounded-lg flex items-center justify-center">
                                <ClipboardList className="text-green-600" size={20} />
                            </div>
                            <h3 className="font-bold text-gray-900 text-lg">Data Servis</h3>
                        </div>

                        {/* Content Details (DATA DARI DB) */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-500 text-sm">Nomor Servis</span>
                                <span className="text-gray-900 font-bold">{item.idServis}</span>
                            </div>
                            
                            <div className="flex justify-between items-center">
                                <span className="text-gray-500 text-sm">Tanggal Masuk</span>
                                <span className="text-gray-900 font-bold">{formatDate(item.tanggalMasuk)}</span>
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-gray-500 text-sm">Mekanik</span>
                                <span className="text-gray-900 font-bold">{item.namaMekanik}</span>
                            </div>

                            <div className="flex justify-between items-center pt-2">
                                <span className="text-gray-500 text-sm">Status Servis</span>
                                {item.statusServis === "Selesai" ? (
                                    <span className="px-4 py-1.5 bg-green-100 text-green-700 text-sm font-bold rounded-full flex items-center gap-1">
                                        <CheckCircle size={14} /> Selesai
                                    </span>
                                ) : (
                                    <span className="px-4 py-1.5 bg-yellow-100 text-yellow-700 text-sm font-bold rounded-full flex items-center gap-1">
                                        <Clock size={14} /> {item.statusServis}
                                    </span>
                                )}
                            </div>
                        </div>

                    </div>
                ))
            )}
        </div>

      </main>
    </div>
  );
}