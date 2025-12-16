"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  LogOut, Settings, FileText, Search, Plus, Edit3, Trash2, Wrench 
} from "lucide-react";

export default function OwnerDashboard() {
  const router = useRouter();
  
  // --- STATE ---
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterKategori, setFilterKategori] = useState("Semua Kategori");

  // --- FETCH DATA ---
  useEffect(() => {
    fetchServices();
  }, [searchTerm]); 

  async function fetchServices() {
    try {
      const params = new URLSearchParams();
      if(searchTerm) params.append("search", searchTerm);

      // Ganti URL ini dengan URL backend Anda yang sebenarnya
      const res = await fetch(`http://localhost:4000/api/owner/services?${params.toString()}`);
      const data = await res.json();
      
      if (data.success) {
        // Mapping Data DB (snake_case/indo) ke Format UI
        const formattedData = data.data.map(item => ({
            id: item.idLayanan,              // Dari DB: idLayanan
            nama: item.namaLayanan,          // Dari DB: namaLayanan
            deskripsi: item.deskripsiLayanan,// Dari DB: deskripsiLayanan
            biaya: item.perkiraanHarga,      // Dari DB: perkiraanHarga
            waktu: item.estimasiWaktu,       // Dari DB: estimasiWaktu (angka menit)
            status: item.status_dummy || 'Aktif' // Default Aktif jika kolom belum ada
        }));
        setServices(formattedData);
      }
    } catch (error) {
      console.error("Gagal ambil data services:", error);
    } finally {
      setLoading(false);
    }
  }

  // --- HANDLERS ---
  const handleLogoutOwner = () => {
    router.push('/admin/dashboard');
  };

  const handleDelete = async (id) => {
    if(!confirm("Yakin ingin menghapus layanan ini?")) return;
    try {
        const res = await fetch(`http://localhost:4000/api/owner/services/${id}`, { method: 'DELETE' });
        if(res.ok) fetchServices(); 
    } catch (err) {
        alert("Gagal menghapus");
    }
  };

  // Helper: Format Rupiah
  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(number);
  };

  // Helper: Format Waktu (Menit ke Jam/Menit)
  // Karena di DB Anda formatnya angka (misal: 30, 60, 90)
  const formatWaktu = (menit) => {
      if (!menit) return "-";
      if (menit >= 60) {
          const jam = Math.floor(menit / 60);
          const sisaMenit = menit % 60;
          return sisaMenit > 0 ? `${jam} jam ${sisaMenit} menit` : `${jam} jam`;
      }
      return `${menit} menit`;
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-800">
      
      {/* --- SIDEBAR --- */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-full left-0 top-0 z-10">
        <div className="p-6 border-b border-gray-100 flex justify-center">
            <img 
              src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729378/Logo_Automax-removebg-preview_1_bnf9gq.png"
              alt="Automax Logo"
              width={140}
              className="object-contain"
            />
        </div>

        <nav className="flex-1 py-6 px-4 space-y-2">
          <NavItem active icon={<Wrench size={20} />} label="Data Layanan" />
          <NavItem href= "/owner/sparepart" icon={<Settings size={20} />} label="Data Sparepart" />
          <NavItem href="/owner/laporan" icon={<FileText size={20} />} label="Generate Laporan" />
        </nav>

        <div className="p-6 border-t border-gray-100">
            <button 
                onClick={handleLogoutOwner}
                className="flex items-center gap-3 text-red-600 font-medium hover:bg-red-50 p-2 rounded w-full transition-colors"
            >
                <LogOut size={20} />
                <div className="text-left leading-tight">
                    <span className="block text-sm">Keluar dari Mode</span>
                    <span className="block text-sm font-bold">Owner</span>
                </div>
            </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 ml-64 p-8">
        
        <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Kelola Data Master Bengkel</h1>
            <p className="text-gray-500 text-sm">Manajemen layanan dan pengaturan bengkel AutoMax Semarang</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            
            <div className="p-6 border-b border-gray-100 flex justify-between items-start">
                <div>
                    <h2 className="text-lg font-bold text-gray-800">Data Layanan (Service Master)</h2>
                    <p className="text-sm text-gray-500">Kelola semua layanan yang tersedia di bengkel</p>
                </div>
                <div className="flex gap-3"> 
                    <button 
                        onClick={() => router.push('/owner/tambah-layanan')}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition shadow-sm"
                    >
                        <Plus size={16} /> Tambah Layanan Baru
                    </button>
                </div>
            </div>

            <div className="p-6 bg-gray-50/50 border-b border-gray-100 grid grid-cols-12 gap-4">
                <div className="col-span-6 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Cari layanan (ID atau Nama)..." 
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="col-span-3">

                </div>
                {/* Filter Status Dihapus sementara karena kolom status belum ada di DB */}
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase tracking-wider border-b border-gray-200">
                            <th className="px-6 py-4">ID</th>
                            <th className="px-6 py-4 w-1/3">Nama Layanan</th>
                            <th className="px-6 py-4">Estimasi Waktu</th>
                            <th className="px-6 py-4">Estimasi Biaya</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {loading ? (
                            <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-500">Memuat data...</td></tr>
                        ) : services.length === 0 ? (
                            <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-500">Data tidak ditemukan</td></tr>
                        ) : (
                            services.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 font-mono text-gray-900 font-medium">{item.id}</td>
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-gray-900">{item.nama}</div>
                                        <div className="text-gray-500 text-xs mt-0.5 truncate max-w-xs">{item.deskripsi}</div>
                                    </td>
                                    {/* Gunakan Helper formatWaktu di sini */}
                                    <td className="px-6 py-4 text-gray-700">{formatWaktu(item.waktu)}</td>
                                    <td className="px-6 py-4 text-gray-700 font-medium">{formatRupiah(item.biaya)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                            item.status === 'Aktif' 
                                            ? 'bg-green-100 text-green-700' 
                                            : 'bg-red-100 text-red-700'
                                        }`}>
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button 
                                                // GANTI BAGIAN INI:
                                                onClick={() => router.push(`/owner/edit-layanan/${item.id}`)} 
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition"
                                            >
                                                <Edit3 size={16} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(item.id)}
                                                className="p-1.5 text-red-600 hover:bg-red-50 rounded transition"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            
            <div className="p-4 border-t border-gray-200 flex items-center justify-between bg-gray-50 text-sm text-gray-500">
                <div>Menampilkan {services.length} layanan</div>
            </div>

        </div>
      </main>
    </div>
  );
}

// --- NAV ITEM HELPER (FIXED) ---
// 1. Tambahkan 'href' di sini (default ke # jika kosong)
function NavItem({ active, icon, label, href = "#" }) {
    return (
        // 2. Gunakan variable 'href' di tag <a>, JANGAN pakai "#" lagi
        <a 
            href={href} 
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium text-sm ${
                active 
                ? "bg-red-600 text-white shadow-md shadow-red-200" 
                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            }`}
        >
            {icon}
            {label}
        </a>
    );
}