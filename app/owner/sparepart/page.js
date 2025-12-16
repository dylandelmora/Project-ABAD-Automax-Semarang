"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  LogOut, Settings, FileText, Search, Plus, Edit3, Trash2, Wrench, Filter 
} from "lucide-react";

export default function SparepartPage() {
  const router = useRouter();
  
  // --- STATE ---
  const [spareparts, setSpareparts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTipe, setFilterTipe] = useState("Semua Tipe");

  // --- FETCH DATA ---
  useEffect(() => {
    fetchSpareparts();
  }, [searchTerm, filterTipe]); 

  async function fetchSpareparts() {
    try {
      const params = new URLSearchParams();
      if(searchTerm) params.append("search", searchTerm);
      if(filterTipe !== "Semua Tipe") params.append("tipe", filterTipe);

      const res = await fetch(`http://localhost:4000/api/owner/spareparts?${params.toString()}`);
      const data = await res.json();
      
      if (data.success) {
        setSpareparts(data.data);
      }
    } catch (error) {
      console.error("Gagal ambil data sparepart:", error);
    } finally {
      setLoading(false);
    }
  }

  // --- HANDLERS ---
  const handleDelete = async (id) => {
    if(!confirm("Yakin ingin menghapus sparepart ini?")) return;
    try {
        const res = await fetch(`http://localhost:4000/api/owner/spareparts/${id}`, { method: 'DELETE' });
        if(res.ok) fetchSpareparts(); 
    } catch (err) {
        alert("Gagal menghapus");
    }
  };

  const handleLogoutOwner = () => router.push('/admin/dashboard');

  // Helper Format Rupiah
  const formatRupiah = (number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(number);
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-800">
      
      {/* --- SIDEBAR (Reused) --- */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-full left-0 top-0 z-10">
        <div className="p-6 border-b border-gray-100 flex justify-center">
            <img 
              src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729378/Logo_Automax-removebg-preview_1_bnf9gq.png"
              alt="Automax Logo" width={140} className="object-contain"
            />
        </div>
        <nav className="flex-1 py-6 px-4 space-y-2">
          {/* Navigasi ke Layanan */}
          <NavItem href="/owner/dashboard" icon={<Wrench size={20} />} label="Data Layanan" />
          {/* Navigasi Aktif Sekarang */}
          <NavItem active icon={<Settings size={20} />} label="Data Sparepart" />
          <NavItem href="/owner/laporan" icon={<FileText size={20} />} label="Generate Laporan" />
        </nav>
        <div className="p-6 border-t border-gray-100">
            <button onClick={handleLogoutOwner} className="flex items-center gap-3 text-red-600 font-medium hover:bg-red-50 p-2 rounded w-full transition-colors">
                <LogOut size={20} />
                <div className="text-left leading-tight"><span className="block text-sm">Keluar dari Mode</span><span className="block text-sm font-bold">Owner</span></div>
            </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 ml-64 p-8">
        
        <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Kelola Data Master Bengkel</h1>
            <p className="text-gray-500 text-sm">Manajemen data sparepart dan pengaturan bengkel Automax Semarang</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            
            {/* Header Card */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-start">
                <div>
                    <h2 className="text-lg font-bold text-gray-800">Data Sparepart (Sparepart Master)</h2>
                    <p className="text-sm text-gray-500">Kelola semua data sparepart bengkel</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={() => router.push('/owner/tambah-sparepart')}
                        
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition shadow-sm"
                    >
                        <Plus size={16} /> Tambah Sparepart Baru
                    </button>
                </div>
            </div>

            {/* Filter Area */}
            <div className="p-6 bg-gray-50/50 border-b border-gray-100 grid grid-cols-12 gap-4">
                {/* Search */}
                <div className="col-span-6 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Cari sparepart..." 
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                
                {/* Filter Tipe */}
                <div className="col-span-3">
                    <select 
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white"
                        value={filterTipe}
                        onChange={(e) => setFilterTipe(e.target.value)}
                    >
                        <option>Semua Tipe</option>
                        <option>Oli</option>
                        <option>Filter</option>
                        <option>Brake</option>
                        <option>Suspensi</option>
                        <option>Electrical</option>
                        <option>Aksesoris</option>
                        {/* Tambahkan tipe lain sesuai database */}
                    </select>
                </div>

                 {/* Filter Status (Visual Only karena DB blm ada status) */}
                 <div className="col-span-3">
                    <select className="w-full px-4 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white">
                        <option>Semua Status</option>
                        <option>Aktif</option>
                        <option>Nonaktif</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase border-b border-gray-200">
                            <th className="px-6 py-4">ID Sparepart</th>
                            <th className="px-6 py-4">Nama Sparepart</th>
                            <th className="px-6 py-4">Merek</th>
                            <th className="px-6 py-4">Tipe</th>
                            <th className="px-6 py-4">Harga</th>
                            <th className="px-6 py-4 text-center">Stok</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {loading ? (
                            <tr><td colSpan="8" className="p-6 text-center text-gray-500">Memuat data...</td></tr>
                        ) : spareparts.length === 0 ? (
                            <tr><td colSpan="8" className="p-6 text-center text-gray-500">Data tidak ditemukan</td></tr>
                        ) : (
                            spareparts.map((item) => (
                                <tr key={item.idSparepart} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 font-mono font-medium text-gray-600">{item.idSparepart}</td>
                                    
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-gray-900">{item.namaSparepart}</div>
                                        <div className="text-gray-400 text-xs truncate max-w-[150px]">{item.deskripsiSparepart}</div>
                                    </td>
                                    
                                    <td className="px-6 py-4 text-gray-600">{item.merkSparepart}</td>
                                    
                                    <td className="px-6 py-4">
                                        <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs border border-gray-200">
                                            {item.tipeSparepart}
                                        </span>
                                    </td>
                                    
                                    <td className="px-6 py-4 font-medium text-gray-800">{formatRupiah(item.hargaSparepart)}</td>
                                    
                                    <td className="px-6 py-4 text-center">
                                        <span className={`font-bold ${item.stokSparepart < 10 ? "text-red-600" : "text-gray-700"}`}>
                                            {item.stokSparepart}
                                        </span>
                                    </td>
                                    
                                    {/* Kolom Status (Logika: Stok > 0 = Aktif) */}
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 w-fit ${
                                            item.stokSparepart > 0 
                                            ? 'bg-green-100 text-green-700' 
                                            : 'bg-red-100 text-red-700'
                                        }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${item.stokSparepart > 0 ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                            {item.stokSparepart > 0 ? 'Aktif' : 'Habis'}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button 
                                                // Pastikan onClick-nya seperti ini:
                                                onClick={() => router.push(`/owner/edit-sparepart/${item.idSparepart}`)} 
                                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition"
                                            >
                                                <Edit3 size={16} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(item.idSparepart)} 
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
            
            {/* Pagination Footer (Static Visual) */}
            <div className="p-4 border-t border-gray-200 flex items-center justify-between bg-gray-50 text-sm text-gray-500">
                <div>
                    Menampilkan <span className="font-bold text-gray-900">1</span> sampai <span className="font-bold text-gray-900">{spareparts.length}</span> dari total <span className="font-bold text-gray-900">{spareparts.length}</span> data sparepart
                </div>
                <div className="flex gap-1">
                     <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-white text-gray-400">&lt;</button>
                     <button className="w-8 h-8 flex items-center justify-center rounded bg-red-600 text-white font-bold shadow-sm">1</button>
                     <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-white hover:text-red-600 text-gray-600">2</button>
                     <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-white hover:text-red-600 text-gray-600">3</button>
                     <span className="w-8 h-8 flex items-center justify-center text-gray-400">...</span>
                     <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-white hover:text-red-600 text-gray-600">5</button>
                     <button className="w-8 h-8 flex items-center justify-center rounded hover:bg-white hover:text-red-600 text-gray-600">&gt;</button>
                </div>
            </div>

        </div>
      </main>
    </div>
  );
}

// --- SUB COMPONENT NAV ITEM (Supaya bisa navigasi antar page owner) ---
function NavItem({ active, icon, label, href = "#" }) {
    return (
        <a href={href} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium text-sm ${
            active 
            ? "bg-red-600 text-white shadow-md shadow-red-200" 
            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        }`}>
            {icon}
            {label}
        </a>
    )
}