"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  LogOut, Settings, FileText, Wrench, Calendar, CheckCircle, 
  Clock, Coins, Filter, ChevronDown, FileSpreadsheet, File as FileIcon 
} from "lucide-react";

// Import Library
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; 
import * as XLSX from "xlsx";

export default function LaporanPage() {
  const router = useRouter();
  
  const [dataLaporan, setDataLaporan] = useState([]);
  const [stats, setStats] = useState({
      totalServis: 0,
      servisSelesai: 0,
      menungguBayar: 0,
      totalPendapatan: 0
  });
  const [loading, setLoading] = useState(true);

  // Filter
  const [periode, setPeriode] = useState("Bulanan");
  const [startDate, setStartDate] = useState("2025-11-01"); // Sesuaikan default dengan data Anda
  const [endDate, setEndDate] = useState("2025-11-30");     

  useEffect(() => {
    fetchLaporan();
  }, [startDate, endDate]); 

  async function fetchLaporan() {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append("startDate", startDate);
      params.append("endDate", endDate);

      const res = await fetch(`http://localhost:4000/api/owner/laporan?${params.toString()}`);
      const result = await res.json();
      
      if (result.success) {
        setDataLaporan(result.data);
        setStats(result.stats);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  }

  const formatRupiah = (num) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num);
  
  const formatCompact = (num) => {
      if (num >= 1000000000) return "Rp " + (num / 1000000000).toFixed(1) + "M";
      if (num >= 1000000) return "Rp " + (num / 1000000).toFixed(1) + "jt";
      return formatRupiah(num);
  };

  // --- PDF EXPORT (FIXED) ---
  const downloadPDF = () => {
    const doc = new jsPDF('l', 'mm', 'a4'); // Landscape agar muat banyak kolom

    doc.text("Laporan Pendapatan Servis - Automax Semarang", 14, 20);
    doc.setFontSize(10);
    doc.text(`Periode: ${startDate} s/d ${endDate}`, 14, 27);

    const tableColumn = ["ID Servis", "Customer", "Plat", "Layanan", "Status Bayar", "Total"];
    const tableRows = [];

    dataLaporan.forEach(item => {
        const rowData = [
            item.idServis,
            item.namaCustomer,
            item.platMobil,
            item.list_layanan || "-", // Data Layanan dari DB
            item.statusPembayaran || "Belum Bayar",
            formatRupiah(item.totalBiaya)
        ];
        tableRows.push(rowData);
    });

    autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 35,
        theme: 'grid',
        styles: { fontSize: 8 }, // Font kecil agar muat
        columnStyles: {
            3: { cellWidth: 80 } // Kolom layanan lebih lebar
        }
    });

    doc.save(`Laporan_Servis_${startDate}.pdf`);
  };

  // --- EXCEL EXPORT (FIXED) ---
  const downloadExcel = () => {
    const dataToExport = dataLaporan.map(item => ({
        "ID Servis": item.idServis,
        "Tanggal Masuk": item.tanggalMasuk,
        "Customer": item.namaCustomer,
        "Plat Nomor": item.platMobil,
        "Daftar Layanan": item.list_layanan || "-", // Ini yang bikin excel kosong sebelumnya
        "Daftar Sparepart": item.list_sparepart || "-",
        "Status Servis": item.statusServis,
        "Status Pembayaran": item.statusPembayaran,
        "Metode Bayar": item.metodePembayaran,
        "Total Pendapatan": parseFloat(item.totalBiaya) || 0 
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Keuangan");
    XLSX.writeFile(workbook, `Laporan_Keuangan_${startDate}.xlsx`);
  };

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans text-gray-800">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-full left-0 top-0 z-10">
        <div className="p-6 border-b border-gray-100 flex justify-center">
            <img src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729378/Logo_Automax-removebg-preview_1_bnf9gq.png" alt="Logo" width={140} />
        </div>
        <nav className="flex-1 py-6 px-4 space-y-2">
          <NavItem href="/owner/dashboard" icon={<Wrench size={20} />} label="Data Layanan" />
          <NavItem href="/owner/sparepart" icon={<Settings size={20} />} label="Data Sparepart" />
          <NavItem active icon={<FileText size={20} />} label="Generate Laporan" />
        </nav>
        <div className="p-6 border-t border-gray-100">
            <button onClick={() => router.push('/admin/dashboard')} className="flex items-center gap-3 text-red-600 font-medium hover:bg-red-50 p-2 rounded w-full">
                <LogOut size={20} />
                <div className="text-left leading-tight"><span className="block text-sm">Keluar dari Mode</span><span className="block text-sm font-bold">Owner</span></div>
            </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 ml-64 p-8">
        
        <div className="mb-8 flex justify-between items-end">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Laporan Keuangan & Servis</h1>
                <p className="text-gray-500 text-sm">Data diambil dari Servis Selesai dan Pembayaran Masuk.</p>
            </div>
            
            <div className="flex gap-3">
                <button onClick={downloadPDF} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm">
                    <FileIcon size={16} /> Export PDF
                </button>
                <button onClick={downloadExcel} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm">
                    <FileSpreadsheet size={16} /> Export Excel
                </button>
            </div>
        </div>

        {/* FILTER */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-500">Filter Periode</label>
                    <select value={periode} onChange={(e) => setPeriode(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-white">
                        <option>Bulanan</option>
                        <option>Mingguan</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-500">Dari Tanggal</label>
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm" />
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-gray-500">Sampai Tanggal</label>
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm" />
                </div>
            </div>
        </div>

        {/* STATS CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard title="Total Servis Masuk" value={stats.totalServis} subtext="Unit Mobil" subColor="text-blue-600" icon={<Wrench size={24} className="text-blue-600"/>} bgIcon="bg-blue-50"/>
            <StatCard title="Servis Selesai" value={stats.servisSelesai} subtext="Pengerjaan Tuntas" subColor="text-green-600" icon={<CheckCircle size={24} className="text-green-600"/>} bgIcon="bg-green-50"/>
            <StatCard title="Menunggu Bayar" value={stats.menungguBayar} subtext="Belum Lunas" subColor="text-orange-600" icon={<Clock size={24} className="text-orange-600"/>} bgIcon="bg-orange-50"/>
            <StatCard title="Total Omzet" value={formatCompact(stats.totalPendapatan)} subtext="Pendapatan Real" subColor="text-yellow-600" icon={<Coins size={24} className="text-yellow-600"/>} bgIcon="bg-yellow-50"/>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase border-b border-gray-200">
                            <th className="px-6 py-4">ID Servis</th>
                            <th className="px-6 py-4">Customer</th>
                            <th className="px-6 py-4 w-1/4">Layanan & Sparepart</th>
                            <th className="px-6 py-4">Tgl Masuk</th>
                            <th className="px-6 py-4">Status Bayar</th>
                            <th className="px-6 py-4 text-right">Total Bayar</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {loading ? <tr><td colSpan="6" className="p-6 text-center">Loading...</td></tr> : 
                        dataLaporan.map((item, idx) => (
                            <tr key={idx} className="hover:bg-gray-50">
                                <td className="px-6 py-4 font-mono font-medium">{item.idServis}</td>
                                <td className="px-6 py-4">
                                    <div className="font-bold text-gray-900">{item.namaCustomer}</div>
                                    <div className="text-xs text-gray-500">{item.platMobil}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-xs font-semibold text-gray-700">Jasa: {item.list_layanan || "-"}</div>
                                    {item.list_sparepart && (
                                        <div className="text-xs text-gray-500 mt-1">Part: {item.list_sparepart}</div>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-gray-500">
                                    {new Date(item.tanggalMasuk).toLocaleDateString("id-ID")}
                                </td>
                                <td className="px-6 py-4">
                                    <BadgeStatus status={item.statusPembayaran || "Belum Bayar"} />
                                </td>
                                <td className="px-6 py-4 text-right font-bold text-gray-900">{formatRupiah(item.totalBiaya)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      </main>
    </div>
  );
}

// --- COMPONENTS ---
function NavItem({ active, icon, label, href = "#" }) {
    return <a href={href} className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm ${active ? "bg-red-600 text-white shadow-md shadow-red-200" : "text-gray-600 hover:bg-gray-100"}`}>{icon} {label}</a>
}
function StatCard({ title, value, subtext, subColor, icon, bgIcon }) {
    return <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200"><div className="flex justify-between mb-4"><div><p className="text-gray-500 text-sm">{title}</p><h3 className="text-3xl font-bold">{value}</h3></div><div className={`p-3 rounded-full ${bgIcon}`}>{icon}</div></div><p className={`text-xs font-bold ${subColor}`}>{subtext}</p></div>
}
function BadgeStatus({ status }) {
    const s = status?.toLowerCase() || "";
    if(s.includes('berhasil') || s.includes('lunas')) return <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">Lunas</span>;
    return <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold">{status}</span>;
}