"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
// 1. IMPORT USEROUTER
import { useRouter } from "next/navigation"; 
import { ArrowLeft, Save, Plus, Calendar, Wrench, Trash2 } from "lucide-react";
import AddItemsModal from "./AddItemsModal"; 

export default function AddServicePage() {
  // 2. INISIALISASI ROUTER
  const router = useRouter(); 

  // --- STATE ---
  const [pendingList, setPendingList] = useState([]); 
  const [selectedId, setSelectedId] = useState("");   
  const [detail, setDetail] = useState(null);         
  
  // STATE TANGGAL & JAM
  const [entryDate, setEntryDate] = useState("");
  const [entryTime, setEntryTime] = useState("");
  const [finishDate, setFinishDate] = useState("");
  const [finishTime, setFinishTime] = useState("");
  const [mechanicNote, setMechanicNote] = useState("");

  // STATE BARU: ODOMETER
  const [odometer, setOdometer] = useState("");

  // --- STATE BARU: MODAL & KERANJANG BELANJA ---
  const [showModal, setShowModal] = useState(false);
  const [cart, setCart] = useState({ layanan: [], sparepart: [] });

  // --- 1. ISI OTOMATIS TANGGAL HARI INI ---
  useEffect(() => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-CA'); 
    const timeStr = now.toLocaleTimeString('it-IT').slice(0, 5); 

    setEntryDate(dateStr);
    setEntryTime(timeStr);
    setFinishDate(dateStr); 
  }, []);

  // --- 2. FETCH DROPDOWN ---
  useEffect(() => {
    async function fetchPending() {
      try {
        const res = await fetch('http://localhost:4000/api/services/pending');
        const data = await res.json();
        setPendingList(data);
      } catch (err) {
        console.error("Gagal load pending:", err);
      }
    }
    fetchPending();
  }, []);

  // --- 3. FETCH DETAIL SAAT ID DIPILIH ---
  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    async function fetchDetail() {
      try {
        // FIX: Menggunakan backtick (`)
        const res = await fetch(`http://localhost:4000/api/services/detail/${selectedId}`);
        const data = await res.json();
        setDetail(data);
      } catch (err) {
        console.error("Gagal load detail:", err);
      }
    }
    fetchDetail();
  }, [selectedId]);

  // --- 4. FUNGSI SIMPAN UTAMA (UPDATED) ---
  const handleSave = async () => {
    // Validasi
    if (!selectedId) return alert("Harap pilih ID Reservasi!");
    if (!entryDate || !entryTime) return alert("Tanggal dan Jam Masuk wajib diisi!");
    if (!odometer) return alert("Mohon isi kilometer (odometer) mobil!");

    // Format Tanggal
    // FIX: Menggunakan backtick (`)
    const tanggalMasukFull = `${entryDate} ${entryTime}:00`;
    let tanggalSelesaiFull = null;
    if (finishDate && finishTime) {
      // FIX: Menggunakan backtick (`)
      tanggalSelesaiFull = `${finishDate} ${finishTime}:00`;
    }

    // Payload Data
    const payload = {
      idReservasi: selectedId,
      tanggalMasuk: tanggalMasukFull,
      tanggalSelesai: tanggalSelesaiFull,
      odometer: odometer,
      catatan: mechanicNote,
      status: "Dikerjakan",
      detailLayanan: cart.layanan,
      detailSparepart: cart.sparepart
    };

    // Kirim ke Backend
    try {
      const res = await fetch('http://localhost:4000/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.error || "Gagal menyimpan");

      // JIKA SUKSES:
      alert("✅ Data Servis Berhasil Disimpan! Mengalihkan ke Billing...");
      
      // Redirect ke halaman billing menggunakan ID yang dikembalikan backend
      // FIX: Menggunakan backtick (`)
      router.push(`/admin/servis/billing/${result.idServis}`); 

    } catch (error) {
      console.error(error);
      alert("❌ Terjadi Kesalahan: " + error.message);
    }
  };

  // --- 5. HANDLER MODAL ---
  const handleModalSave = (data) => {
    setCart(data);
  };

  const removeItem = (type, id) => {
    if (type === 'layanan') {
      setCart(prev => ({ ...prev, layanan: prev.layanan.filter(x => x.id !== id) }));
    } else {
      setCart(prev => ({ ...prev, sparepart: prev.sparepart.filter(x => x.id !== id) }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 text-sm pb-20">
      
      {/* --- HEADER --- */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4 sticky top-0 z-20 shadow-sm">
        <Link href="/admin/servis" className="text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div className="h-6 w-px bg-gray-300"></div>
        <h1 className="text-lg font-bold text-gray-800">Form Data Servis</h1>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        
        {/* --- GRID ATAS: RESERVASI & KENDARAAN --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* CARD KIRI */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="font-bold text-base mb-4 flex items-center gap-2 text-gray-700">
              <span className="bg-orange-100 text-orange-600 p-1.5 rounded"><Calendar size={16}/></span>
              Data Reservasi
            </h2>
            <div className="mb-4">
              <label className="block text-xs font-bold text-gray-500 mb-1">ID Reservasi</label>
              <div className="relative">
                <select 
                  className="w-full p-2.5 bg-gray-100 border border-gray-300 rounded-md font-bold text-gray-800 focus:outline-none focus:border-red-500 cursor-pointer appearance-none"
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                >
                  <option value="">-- Pilih ID Reservasi --</option>
                  {pendingList.map((item) => (
                    <option key={item.idReservasi} value={item.idReservasi}>
                      {item.idReservasi} - {item.platMobil}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-3 pointer-events-none text-gray-500">▼</div>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Jadwal Reservasi</label>
                <div className="font-medium text-gray-800">{detail ? detail.formattedDate : "-"}</div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Catatan Customer</label>
                <div className="p-3 bg-gray-50 border border-gray-100 rounded text-gray-600 italic min-h-[60px]">
                  {detail ? detail.catatanTambahan : "Belum ada data..."}
                </div>
              </div>
            </div>
          </div>

          {/* CARD KANAN: DATA KENDARAAN */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="font-bold text-base mb-4 flex items-center gap-2 text-gray-700">
              <span className="bg-green-100 text-green-600 p-1.5 rounded"><Wrench size={16}/></span>
              Data Kendaraan
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Plat Nomor</label>
                <div className="text-xl font-bold text-gray-800 tracking-wide">{detail ? detail.platMobil : "H ---- --"}</div>
              </div>
              
              {/* --- INPUT ODOMETER --- */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 flex items-center gap-1">
                    Kilometer Mobil (Odometer) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                    <input 
                        type="number" 
                        className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-md font-bold text-gray-800 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 transition-all"
                        placeholder="Contoh: 45200"
                        value={odometer}
                        onChange={(e) => setOdometer(e.target.value)}
                    />
                    <div className="absolute right-3 top-2.5 text-gray-400 text-xs font-bold pointer-events-none">
                        km
                    </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-gray-400 mb-1">Pemilik</label>
                    <div className="font-medium text-gray-800">{detail ? detail.namaCustomer : "-"}</div>
                </div>
                <div>
                    <label className="block text-xs text-gray-400 mb-1">Merek & Tipe</label>
                    <div className="font-medium text-gray-800">{detail ? detail.infoMobil : "-"}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- DETAIL PENGERJAAN --- */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <h2 className="font-bold text-base mb-4 flex items-center gap-2 text-gray-700">
              <span className="bg-blue-100 text-blue-600 p-1.5 rounded"><Wrench size={16}/></span>
              Detail Pengerjaan Servis
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2">Tanggal & Waktu Masuk</label>
                <div className="flex gap-2">
                   <input type="date" className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-md focus:border-blue-500 outline-none" value={entryDate} onChange={(e) => setEntryDate(e.target.value)} />
                   <input type="time" className="w-32 p-2.5 bg-gray-50 border border-gray-300 rounded-md focus:border-blue-500 outline-none text-center" value={entryTime} onChange={(e) => setEntryTime(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2">Estimasi Selesai (Opsional)</label>
                <div className="flex gap-2">
                   <input type="date" className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded-md focus:border-blue-500 outline-none" value={finishDate} min={entryDate} onChange={(e) => setFinishDate(e.target.value)} />
                   <input type="time" className="w-32 p-2.5 bg-gray-50 border border-gray-300 rounded-md focus:border-blue-500 outline-none text-center" value={finishTime} onChange={(e) => setFinishTime(e.target.value)} />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-500 mb-2">Catatan Mekanik</label>
                <textarea className="w-full p-3 bg-gray-50 border border-gray-300 rounded-md focus:border-blue-500 outline-none min-h-[80px]" placeholder="Tulis catatan..." value={mechanicNote} onChange={(e) => setMechanicNote(e.target.value)}></textarea>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-500 mb-2">Status Awal</label>
                <div className="flex gap-4">
                   <label className="flex items-center gap-2 cursor-pointer">
                     <input type="radio" name="status" value="Proses" defaultChecked className="accent-blue-600 w-4 h-4"/> <span className="text-sm text-gray-700">Sedang Dikerjakan</span>
                   </label>
                   <label className="flex items-center gap-2 cursor-pointer">
                     <input type="radio" name="status" value="Selesai" className="accent-yellow-500 w-4 h-4"/> <span className="text-sm text-gray-700">Selesai</span>
                   </label>
                </div>
              </div>
            </div>
        </div>

        {/* --- SECTION RINGKASAN --- */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-base flex items-center gap-2 text-gray-700">
                <span className="bg-purple-100 text-purple-600 p-1.5 rounded"><Save size={16}/></span>
                Ringkasan Layanan & Sparepart
              </h2>
              <button onClick={() => setShowModal(true)} className="bg-gray-800 hover:bg-gray-900 text-white px-3 py-1.5 rounded text-xs font-bold flex items-center gap-2 transition-colors">
                <Plus size={14} /> Kelola Item
              </button>
           </div>

           <div className="border border-gray-200 rounded-lg overflow-hidden">
             <table className="w-full text-left">
               <thead className="bg-gray-50 border-b border-gray-200">
                 <tr>
                   <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase">Nama Item / Jasa</th>
                   <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase text-center">Jenis</th>
                   <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase text-center">Qty</th>
                   <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase text-center">Aksi</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-100 text-sm">
                 {cart.layanan.length === 0 && cart.sparepart.length === 0 && (
                   <tr><td colSpan="4" className="px-4 py-8 text-center text-gray-400 text-xs italic bg-gray-50/30">Belum ada item. Klik "Kelola Item" untuk menambahkan.</td></tr>
                 )}
                 {cart.layanan.map((item) => (
                   // FIX: Menggunakan backtick (`)
                   <tr key={`lay-${item.id}`} className="bg-white hover:bg-gray-50">
                     <td className="px-4 py-3 font-bold text-gray-700">{item.nama}</td>
                     <td className="px-4 py-3 text-center"><span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Jasa</span></td>
                     <td className="px-4 py-3 text-center text-gray-500">-</td>
                     <td className="px-4 py-3 text-center"><button onClick={() => removeItem('layanan', item.id)} className="text-red-500 hover:text-red-700"><Trash2 size={14}/></button></td>
                   </tr>
                 ))}
                 {cart.sparepart.map((item) => (
                   // FIX: Menggunakan backtick (`)
                   <tr key={`part-${item.id}`} className="bg-white hover:bg-gray-50">
                     <td className="px-4 py-3 font-bold text-gray-700">{item.name}</td>
                     <td className="px-4 py-3 text-center"><span className="bg-orange-100 text-orange-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Part</span></td>
                     <td className="px-4 py-3 text-center font-bold">{item.qty}</td>
                     <td className="px-4 py-3 text-center"><button onClick={() => removeItem('sparepart', item.id)} className="text-red-500 hover:text-red-700"><Trash2 size={14}/></button></td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>

        {/* --- FOOTER --- */}
        <div className="flex justify-end gap-3 pt-4">
           <Link href="/admin/servis" className="bg-red-100 hover:bg-red-200 text-red-700 px-6 py-2.5 rounded-md font-bold text-sm transition-colors">
             Batalkan
           </Link>
           <button onClick={handleSave} className="bg-red-600 hover:bg-red-700 text-white px-8 py-2.5 rounded-md font-bold text-sm shadow-lg shadow-red-600/20 transition-colors flex items-center gap-2">
              <Save size={16} /> Simpan dan Lanjut Billing
           </button>
        </div>

      </div>

      <AddItemsModal isOpen={showModal} onClose={() => setShowModal(false)} onSave={handleModalSave} />
    </div>
  );
}