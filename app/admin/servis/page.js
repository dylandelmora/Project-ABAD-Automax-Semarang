"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
// Import icon baru: Eye, Edit3 (Pen), ReceiptText (Struk)
import { Home, Wrench, Calendar, Globe, LogOut, Search, Plus, ArrowLeft, Eye, Edit3, ReceiptText } from "lucide-react";

export default function ServicePage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // STATE FILTER
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua Status");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // FETCH DATA
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchServices();
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, startDate, endDate]);

  async function fetchServices() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (statusFilter !== "Semua Status") params.append("status", statusFilter);
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);

      // FIX: Menggunakan backtick (`)
      const res = await fetch(`http://localhost:4000/api/services?${params.toString()}`);
      if (!res.ok) throw new Error("Gagal fetch data");
      
      const data = await res.json();
      setServices(data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }

  // Helper Warna Status
  const getStatusBadge = (status) => {
    const s = status?.toLowerCase() || "";
    if (s.includes("dikerjakan")) return "bg-blue-100 text-blue-700 border-blue-200";
    if (s.includes("selesai")) return "bg-green-100 text-green-700 border-green-200";
    return "bg-gray-100 text-gray-600";
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-800 text-sm">
      
      {/* --- SIDEBAR --- */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-full z-10">
        <div className="p-4 border-b border-gray-100 flex justify-center">
            <Image 
              src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729378/Logo_Automax-removebg-preview_1_bnf9gq.png"
              alt="Automax" width={120} height={50} className="object-contain" unoptimized
            />
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1">
          <NavItem href="/admin/dashboard" icon={<Home size={18} />} label="Beranda" />
          <NavItem href="/admin/servis" icon={<Wrench size={18} />} label="Servis" active />
          <NavItem href="/admin/reservasi" icon={<Calendar size={18} />} label="Reservasi" />
        </nav>
        <div className="p-4 border-t border-gray-100 text-center">
          <button className="bg-red-700 hover:bg-red-800 text-white px-4 py-2 rounded w-full text-xs font-bold flex items-center justify-center gap-2">
            LOGOUT <LogOut size={14} />
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 ml-64 p-6">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Kelola Data Servis</h1>
            <p className="text-gray-500 text-xs mt-1">Kelola dan pantau semua data servis kendaraan.</p>
          </div>
          <div className="flex gap-3">
             <Link href="/admin/addService" className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-xs font-bold flex items-center gap-2 shadow-sm transition-colors">
                <Plus size={16} /> Tambah Data Servis
             </Link>
             <Link href="/admin/dashboard" className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-md text-xs font-medium flex items-center gap-2 transition-colors">
                <ArrowLeft size={16} /> Kembali ke Beranda
             </Link>
          </div>
        </div>

        {/* FILTER BAR */}
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <label className="block text-xs font-bold text-gray-500 mb-1">Pencarian</label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Cari nama atau plat nomor..." 
                  className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-xs focus:outline-none focus:border-red-500 transition-colors"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Status</label>
              <select 
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-xs focus:outline-none focus:border-red-500 cursor-pointer"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option>Semua Status</option>
                <option>Dikerjakan</option>
                <option>Selesai</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Tanggal Mulai</label>
              <input type="date" className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-xs focus:outline-none focus:border-red-500 text-gray-500" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
             <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Tanggal Akhir</label>
              <input type="date" className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-xs focus:outline-none focus:border-red-500 text-gray-500" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
        </div>

        {/* TABEL DATA */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
             <div className="p-10 text-center text-gray-500 flex flex-col items-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mb-2"></div>
                <p>Memuat data...</p>
             </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">ID Servis</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">ID Reservasi</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">Plat Nomor</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">Layanan</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">Tgl Masuk</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">Tgl Selesai</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">Status</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {services.length === 0 ? (
                    <tr><td colSpan="8" className="p-10 text-center text-gray-400 text-xs italic">Tidak ada data servis yang cocok dengan filter.</td></tr>
                  ) : (
                    services.map((item, idx) => (
                      <tr key={idx} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 font-semibold text-gray-700">{item.id}</td>
                        <td className="py-3 px-4 text-gray-500">{item.idReservasi}</td>
                        <td className="py-3 px-4 font-bold text-gray-800">{item.plat}</td>
                        <td className="py-3 px-4 text-gray-600 max-w-xs truncate" title={item.layanan}>{item.layanan}</td>
                        <td className="py-3 px-4 text-gray-500 text-xs w-24">{item.tglMasuk}</td>
                        <td className="py-3 px-4 text-gray-500 text-xs w-24">{item.tglSelesai}</td>
                        <td className="py-3 px-4">
                          {/* FIX: Menggunakan backtick (`) */}
                          <span className={`px-2.5 py-1 rounded border text-[10px] font-bold uppercase ${getStatusBadge(item.status)}`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            
                            {/* 1. LIHAT DETAIL (Placeholder Link) */}
                            {/* FIX: Menggunakan backtick (`) */}
                            <Link 
                              href={`/admin/servis/view/${item.id}`} // <--- Link ke halaman view
                              className="p-1.5 text-gray-500 hover:bg-gray-100 rounded border border-transparent hover:border-gray-300 transition-all block" 
                              title="Lihat Detail Lengkap"
                            >
                              <Eye size={14} />
                            </Link>

                            {/* 2. UPDATE SERVIS (Edit Data Teknis) */}
                            {/* Nanti arahkan ke: /admin/servis/edit/[id] */}
                            <Link 
                              href={`/admin/servis/edit/${item.id}`} // <--- Pastikan URL ini benar
                              className="p-1.5 text-orange-500 hover:bg-orange-50 ..."
                              title="Update Data Servis"
                            >
                              <Edit3 size={14} />
                            </Link>

                            {/* 3. UPDATE BILLING (Pembayaran) - SUDAH AKTIF */}
                            {/* FIX: Menggunakan backtick (`) */}
                            <Link 
                              href={`/admin/servis/billing/${item.id}`} 
                              className="p-1.5 text-green-600 hover:bg-green-50 rounded border border-transparent hover:border-green-300 transition-all" 
                              title="Update Billing / Pembayaran"
                            >
                              <ReceiptText size={14} />
                            </Link>

                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// --- COMPONENTS HELPERS ---
function NavItem({ href, icon, label, active = false }) {
  return (
    <Link 
      href={href} 
      // FIX: Menggunakan backtick (`)
      className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-sm font-medium ${
        active 
          ? "bg-red-50 text-red-700" 
          : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
      }`}
    >
      <span className={active ? "text-red-600" : "text-gray-400"}>{icon}</span>
      {label}
    </Link>
  );
}