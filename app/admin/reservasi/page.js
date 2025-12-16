"use client";

import React, { useState, useEffect } from "react";
import { 
  Home, Wrench, Calendar, Globe, LogOut, Search, Plus, ArrowLeft, 
  Eye, User, Phone, Car, UserPlus, X
} from "lucide-react";

export default function ReservationPage() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- STATE FILTER ---
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua Status");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // --- STATE WALK-IN (BARU) ---
  const [isWalkInModalOpen, setIsWalkInModalOpen] = useState(false);
  const [walkInForm, setWalkInForm] = useState({
      namaCustomer: "",
      noHp: "",
      platMobil: "",
      keluhan: ""
  });

  // --- FETCH DATA ---
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReservations();
    }, 500); 
    return () => clearTimeout(timer);
  }, [search, statusFilter, startDate, endDate]);

  async function fetchReservations() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (statusFilter !== "Semua Status") params.append("status", statusFilter);
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);

      // Tambahkan "/admin" di tengah
      const res = await fetch(`http://localhost:4000/api/admin/reservasi?${params.toString()}`);
      
      // LOG ERROR DARI BACKEND
      if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          console.error("Backend Error Details:", errorData);
          throw new Error(errorData.error || `Gagal mengambil data (${res.status})`);
      }
      
      const data = await res.json();
      setReservations(data);
    } catch (error) {
      console.error("Error Fetching Reservations:", error);
      // Optional: alert(error.message); 
    } finally {
      setLoading(false);
    }
  }

  // --- HANDLER WALK-IN ---
  const handleWalkInSubmit = async (e) => {
      e.preventDefault();
      try {
          const res = await fetch('http://localhost:4000/api/admin/reservasi/walk-in', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(walkInForm)
          });
          const result = await res.json();

          if (result.success) {
              alert("✅ Berhasil! Customer Walk-in masuk antrian.");
              setIsWalkInModalOpen(false);
              setWalkInForm({ namaCustomer: "", noHp: "", platMobil: "", keluhan: "" }); // Reset
              fetchReservations(); // Refresh tabel
          } else {
              alert("⚠️ Gagal: " + result.message);
          }
      } catch (err) {
          console.error(err);
          alert("Terjadi kesalahan koneksi server");
      }
  };

  const getStatusBadge = (status) => {
    const s = status?.toLowerCase() || "";
    if (s === 'approved') return "bg-blue-100 text-blue-700 border-blue-200"; 
    if (s === 'proses' || s === 'diproses') return "bg-yellow-100 text-yellow-800 border-yellow-200"; 
    if (s === 'selesai') return "bg-green-100 text-green-700 border-green-200"; 
    if (s === 'batal' || s === 'dibatalkan') return "bg-red-100 text-red-700 border-red-200"; 
    if (s.includes('waiting')) return "bg-gray-100 text-gray-600 border-gray-200"; 
    return "bg-gray-50 text-gray-500 border-gray-200";
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-800 text-sm">
      
      {/* --- SIDEBAR --- */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-full z-10">
        <div className="p-4 border-b border-gray-100 flex justify-center">
            <img 
              src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729378/Logo_Automax-removebg-preview_1_bnf9gq.png"
              alt="Automax" width={120} height={50} className="object-contain"
            />
        </div>
        <nav className="flex-1 py-4 px-3 space-y-1">
          <NavItem href="/admin/dashboard" icon={<Home size={18} />} label="Beranda" />
          <NavItem href="/admin/servis" icon={<Wrench size={18} />} label="Servis" />
          <NavItem href="/admin/reservasi" icon={<Calendar size={18} />} label="Reservasi" active />
        </nav>
        <div className="p-4 border-t border-gray-100 text-center">
          <button className="bg-red-700 hover:bg-red-800 text-white px-4 py-2 rounded w-full text-xs font-bold flex items-center justify-center gap-2">
            LOGOUT <LogOut size={14} />
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 ml-64 p-6">
        
        {/* HEADER PAGE */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Kelola Reservasi Customer</h1>
            <p className="text-gray-500 text-xs mt-1">Kelola dan pantau semua reservasi customer yang masuk.</p>
          </div>
          <div className="flex gap-3">

             <a href="/admin/reservasi/add" className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-xs font-bold flex items-center gap-2 shadow-sm transition-colors">
                <Plus size={16} /> Tambah Reservasi
             </a>
             <a href="/admin/dashboard" className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-md text-xs font-medium flex items-center gap-2 transition-colors">
                <ArrowLeft size={16} /> Kembali
             </a>
          </div>
        </div>

        {/* FILTER SECTION */}
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <label className="block text-xs font-bold text-gray-500 mb-1">Pencarian</label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Cari nama atau plat..." 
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
                <option value="Waiting for Approval">Menunggu Konfirmasi</option>
                <option value="Approved">Disetujui (Approved)</option>
                <option value="Diproses">Sedang Diproses</option>
                <option value="Selesai">Selesai</option>
                <option value="Dibatalkan">Dibatalkan</option>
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
                <p>Memuat data reservasi...</p>
             </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">ID Reservasi</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">Customer</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">No HP</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">Plat Nomor</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">Layanan</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">Waktu</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider">Status</th>
                    <th className="py-4 px-4 font-bold text-gray-500 text-[11px] uppercase tracking-wider text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {reservations.length === 0 ? (
                    <tr><td colSpan="8" className="p-10 text-center text-gray-400 text-xs italic">Tidak ada data reservasi yang cocok dengan filter.</td></tr>
                  ) : (
                    reservations.map((item, idx) => (
                      <tr key={idx} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 font-semibold text-gray-700">{item.idReservasi}</td>
                        <td className="py-3 px-4 text-gray-700">
                          <div className="flex items-center gap-2">
                             <User size={14} className="text-gray-400"/>
                             <span className="font-medium text-gray-800">{item.namaCustomer}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-gray-500 text-xs">
                            <div className="flex items-center gap-1"><Phone size={12} className="text-gray-400"/>{item.noTlpCustomer}</div>
                        </td>
                        <td className="py-3 px-4 text-gray-800 font-bold">
                           <div className="flex items-center gap-1"><Car size={14} className="text-gray-400"/>{item.platMobil}</div>
                        </td>
                        <td className="py-3 px-4 text-gray-600 max-w-xs truncate text-xs" title={item.layanan}>{item.layanan || "-"}</td>
                        <td className="py-3 px-4 text-gray-500 text-xs">
                           <div>{item.tanggal}</div><div className="text-blue-600 font-medium">{item.jam}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-1 rounded border text-[10px] font-bold uppercase ${getStatusBadge(item.statusReservasi)}`}>
                            {item.statusReservasi}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <a href={`/admin/reservasi/view/${item.idReservasi}`} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded border border-transparent hover:border-gray-300 transition-all block" title="Lihat Detail">
                              <Eye size={14} />
                            </a>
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

      {/* --- MODAL WALK-IN (BARU) --- */}
      {isWalkInModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
                
                {/* Header Merah */}
                <div className="bg-blue-600 p-4 flex justify-between items-center">
                    <div>
                        <h2 className="text-white font-bold text-lg flex items-center gap-2">
                            🚀 Fast Input: Walk-In
                        </h2>
                        <p className="text-blue-100 text-xs mt-1">Mode input cepat untuk customer langsung.</p>
                    </div>
                    <button onClick={() => setIsWalkInModalOpen(false)} className="text-white hover:bg-blue-700 p-1 rounded">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleWalkInSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase">Plat Nomor (Wajib)</label>
                        <input 
                            required 
                            type="text" 
                            placeholder="H 1234 AB"
                            className="w-full border-b-2 border-gray-300 focus:border-blue-600 outline-none py-2 text-xl font-mono font-bold uppercase text-gray-800 placeholder-gray-300" 
                            onChange={e => setWalkInForm({...walkInForm, platMobil: e.target.value})}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Nama Panggilan</label>
                            <input 
                                required 
                                type="text" 
                                placeholder="Pak Budi"
                                className="w-full border-b border-gray-300 focus:border-blue-600 outline-none py-2 text-sm text-gray-800" 
                                onChange={e => setWalkInForm({...walkInForm, namaCustomer: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">WhatsApp / HP</label>
                            <input 
                                required 
                                type="number" 
                                placeholder="0812..."
                                className="w-full border-b border-gray-300 focus:border-blue-600 outline-none py-2 text-sm text-gray-800" 
                                onChange={e => setWalkInForm({...walkInForm, noHp: e.target.value})}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase">Keluhan Utama</label>
                        <textarea 
                            required 
                            rows="2"
                            placeholder="Contoh: Rem bunyi, Ganti Oli, AC Panas..."
                            className="w-full bg-gray-50 border border-gray-200 rounded p-3 text-sm focus:outline-blue-500 mt-1 resize-none"
                            onChange={e => setWalkInForm({...walkInForm, keluhan: e.target.value})}
                        ></textarea>
                    </div>

                    <div className="pt-2">
                        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-bold shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2">
                            <Plus size={18} /> Masuk Antrian Sekarang
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}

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