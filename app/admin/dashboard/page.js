"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Home, Wrench, Calendar, Globe, LogOut, User, Eye, Clock, CheckCircle, Users } from "lucide-react";

// --- KONFIGURASI PIN OWNER (HARDCODED) ---
const OWNER_PIN = "123456"; // Ganti angka ini sesuai keinginan Anda

export default function StaffDashboard() {
  const router = useRouter();
  const [ownerCode, setOwnerCode] = useState("");
  
  // State Data Staff
  const [staff, setStaff] = useState(null); 

  // State Data Dashboard
  const [reservasiData, setReservasiData] = useState([]);
  const [servisData, setServisData] = useState([]);
  const [stats, setStats] = useState({ totalPending: 0, totalProses: 0, totalSelesai: 0, totalCustomer: 0 });
  const [loading, setLoading] = useState(true);

  // --- EFFECT: CEK LOGIN & FETCH DATA ---
  useEffect(() => {
    // 1. Ambil Data Staff dari LocalStorage
    const staffDataString = localStorage.getItem('automax_staff_user');
    const token = localStorage.getItem('automax_staff_token');

    if (!staffDataString || !token) {
        // router.push('/admin/login'); // Uncomment jika login sudah aktif
        // return;
    }

    // 2. Simpan data staff ke state (agar nama di sidebar muncul)
    if (staffDataString) {
        setStaff(JSON.parse(staffDataString));
    }

    // 3. Fetch Data Dashboard dari Backend
    fetchDataDashboard();
  }, []);

  async function fetchDataDashboard() {
    try {
      const res = await fetch('http://localhost:4000/api/admin/dashboard');
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      
      const data = await res.json();
      
      // --- MAPPING DATA AGAR SESUAI UI ---
      const formattedReservasi = (data.reservasi || []).map(item => ({
         id: item.id,
         plat: item.plat,
         date: item.tglMulai,
         time: item.jamMulai,
         status: item.status
      }));

      const formattedServis = (data.servis || []).map(item => ({
         id: item.id,
         plat: item.plat,
         tglMasuk: item.tglMasuk,
         estimasiKeluar: item.estimasiKeluar,
         layanan: item.layanan,
         status: item.status
      }));

      setStats(data.stats);
      setReservasiData(formattedReservasi);
      setServisData(formattedServis);

    } catch (err) {
      console.error("Gagal ambil data dashboard:", err);
    } finally {
      setLoading(false);
    }
  }

  // --- LOGIC LOGIN OWNER ---
  const handleOwnerLogin = () => {
    if (ownerCode === OWNER_PIN) {
        // Redirect ke halaman khusus Owner
        // Pastikan Anda sudah membuat folder/halaman: /app/owner/dashboard/page.js
        router.push('/owner/dashboard'); 
    } else {
        alert("PIN Owner Salah! Silakan coba lagi.");
        setOwnerCode(""); // Reset input jika salah
    }
  };

  const handleLogout = () => {
      localStorage.removeItem('automax_staff_token');
      localStorage.removeItem('automax_staff_user');
      router.push('/admin/login');
  };

  const getStatusColor = (status) => {
    const s = status?.toLowerCase() || "";
    if (s.includes("menunggu") || s.includes("pending")) return "bg-orange-100 text-orange-700 border-orange-200";
    if (s.includes("selesai")) return "bg-green-100 text-green-700 border-green-200";
    if (s.includes("batal")) return "bg-red-100 text-red-700 border-red-200";
    if (s.includes("proses")) return "bg-blue-100 text-blue-700 border-blue-200";
    if (s.includes("reschedule")) return "bg-purple-100 text-purple-700 border-purple-200";
    return "bg-gray-100 text-gray-700 border-gray-200";
  };

  // Mock staff jika null (untuk preview)
  const displayStaff = staff || { namaStaff: "Admin Staff", posisiStaff: "Service Advisor" };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-800 text-sm">
      
      {/* --- SIDEBAR --- */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-full left-0 top-0 z-10 shadow-sm">
        
        {/* LOGO AREA */}
        <div className="p-4 border-b border-gray-100 flex justify-center">
            <img 
              src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729378/Logo_Automax-removebg-preview_1_bnf9gq.png"
              alt="Automax Logo"
              width={120} height={50}
              className="object-contain"
            />
        </div>

        {/* NAVIGATION AREA */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          <NavItem href="/admin/dashboard" icon={<Home size={18} />} label="Beranda" active />
          <NavItem href="/admin/servis" icon={<Wrench size={18} />} label="Servis" />
          <NavItem href="/admin/reservasi" icon={<Calendar size={18} />} label="Reservasi" />
        </nav>

        {/* --- AKSES OWNER SECTION (UPDATED) --- */}
        <div className="px-3 mb-4">
          <div className="bg-gray-100 p-3 rounded shadow-inner">
            <div className="flex items-center gap-2 mb-2 text-[10px] font-bold text-gray-600 uppercase">
              <span>🔒</span> Akses Owner
            </div>
            <div className="flex gap-1">
              <input 
                type="password" 
                placeholder="PIN"
                className="w-full text-xs p-1.5 rounded border border-gray-300 focus:outline-red-600"
                value={ownerCode}
                onChange={(e) => setOwnerCode(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') handleOwnerLogin();
                }}
              />
              <button 
                onClick={handleOwnerLogin}
                className="bg-gray-600 hover:bg-gray-700 text-white text-[10px] px-2 rounded"
              >
                OK
              </button>
            </div>
          </div>
        </div>

        {/* PROFILE STAFF DINAMIS */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-red-100 text-red-600 rounded-full flex items-center justify-center font-bold text-lg border border-red-200">
               {displayStaff.namaStaff?.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <h3 className="font-bold text-sm truncate text-gray-900">{displayStaff.namaStaff}</h3>
              <p className="text-xs text-gray-500 truncate">{displayStaff.posisiStaff}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full bg-white border border-gray-300 text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all">
            <LogOut size={14} /> KELUAR
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT (TIDAK BERUBAH) --- */}
      <main className="flex-1 ml-64 p-8">
        
        {/* STATS CARDS */}
        <div className="grid grid-cols-4 gap-6 mb-8">
            <StatCard title="Reservasi Pending" value={stats.totalPending} icon={<Calendar size={24}/>} color="text-orange-600" bg="bg-orange-50" />
            <StatCard title="Servis Diproses" value={stats.totalProses} icon={<Wrench size={24}/>} color="text-blue-600" bg="bg-blue-50" />
            <StatCard title="Servis Selesai" value={stats.totalSelesai} icon={<CheckCircle size={24}/>} color="text-green-600" bg="bg-green-50" />
            <StatCard title="Total Customer" value={stats.totalCustomer} icon={<Users size={24}/>} color="text-purple-600" bg="bg-purple-50" />
        </div>

        {/* GRID TABEL */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* 1. TABEL RESERVASI */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                        <Clock className="text-red-600" size={20}/> Reservasi Terbaru
                    </h2>
                    <a href="/admin/reservasi" className="text-xs font-semibold text-red-600 hover:underline">Lihat Semua</a>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-xs text-gray-400 uppercase border-b border-gray-100">
                                <th className="pb-3 font-semibold">ID & Plat</th>
                                <th className="pb-3 font-semibold">Jadwal</th>
                                <th className="pb-3 font-semibold text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {reservasiData.length === 0 ? (
                                <tr><td colSpan={3} className="py-4 text-center text-gray-400 italic">Belum ada reservasi baru</td></tr>
                            ) : (
                                reservasiData.map((item, idx) => (
                                    <tr key={idx} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                                            <td className="py-3 align-top">
                                                <div className="font-bold text-gray-800">{item.plat}</div>
                                                <div className="text-xs text-gray-500 font-mono">{item.id}</div>
                                            </td>
                                            <td className="py-3 text-gray-600 align-top">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-gray-800">{item.date}</span>
                                                    <span className="text-xs text-red-600 font-medium">{item.time}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 text-right align-top">
                                                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${getStatusColor(item.status)}`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 2. TABEL SERVIS */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                        <Wrench className="text-blue-600" size={20}/> Servis Aktif
                    </h2>
                    <a href="/admin/servis" className="text-xs font-semibold text-blue-600 hover:underline">Lihat Semua</a>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-xs text-gray-400 uppercase border-b border-gray-100">
                                <th className="pb-3 font-semibold w-1/4">Info Mobil</th>
                                <th className="pb-3 font-semibold w-1/3">Layanan</th>
                                <th className="pb-3 font-semibold w-1/4">Waktu</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {servisData.length === 0 ? (
                                <tr><td colSpan={3} className="py-4 text-center text-gray-400 italic">Belum ada servis aktif</td></tr>
                            ) : (
                                servisData.map((item, idx) => (
                                    <tr key={idx} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                                            <td className="py-3 align-top">
                                                <div className="font-bold text-gray-800">{item.plat}</div>
                                                <div className="text-xs text-gray-500 font-mono mb-1">{item.id}</div>
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusColor(item.status)}`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                            
                                            <td className="py-3 align-top">
                                                <div className="flex flex-col gap-1">
                                                    {item.layanan.length > 0 ? (
                                                        item.layanan.map((lay, i) => (
                                                            <span key={i} className="text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded border border-gray-200 w-fit">
                                                                {lay}
                                                            </span>
                                                        ))
                                                    ) : (
                                                        <span className="text-xs text-gray-400 italic">-</span>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="py-3 align-top">
                                                <div className="text-xs text-gray-500 mb-0.5">Masuk:</div>
                                                <div className="text-gray-800 font-medium text-xs mb-2">{item.tglMasuk}</div>
                                                
                                                <div className="text-xs text-gray-500 mb-0.5">Estimasi Keluar:</div>
                                                <div className="text-blue-600 font-bold text-xs">{item.estimasiKeluar}</div>
                                            </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
      </main>
    </div>
  );
}

// --- NAV ITEM HELPER ---
function NavItem({ href, icon, label, active = false }) {
  return (
    <a 
      href={href} 
      className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-sm font-medium ${
        active 
          ? "bg-red-50 text-red-700" 
          : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
      }`}
    >
      <span className={active ? "text-red-600" : "text-gray-400"}>{icon}</span>
      {label}
    </a>
  );
}

function StatCard({ title, value, icon, color, bg }) {
    return (
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${bg} ${color}`}>
                {icon}
            </div>
            <div>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">{title}</p>
                <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
            </div>
        </div>
    )
}