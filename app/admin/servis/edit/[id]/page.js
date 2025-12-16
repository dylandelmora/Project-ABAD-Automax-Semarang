"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, Plus, Trash2, CreditCard, Calendar, Car } from "lucide-react";
import AddItemsModal from "../../../addService/AddItemsModal"; // Pastikan path import ini benar sesuai lokasi file Modal kamu

export default function EditServicePage() {
  const router = useRouter();
  const params = useParams();
  const idServis = params.id;

  // --- STATE DATA ---
  const [loading, setLoading] = useState(true);
  const [headerData, setHeaderData] = useState(null); // Data Read-only (Reservasi & Mobil)
  
  // --- STATE FORM (EDITABLE) ---
  const [entryDate, setEntryDate] = useState("");
  const [entryTime, setEntryTime] = useState("");
  const [finishDate, setFinishDate] = useState("");
  const [finishTime, setFinishTime] = useState("");
  const [status, setStatus] = useState("");
  const [catatan, setCatatan] = useState("");
  
  // Cart untuk Layanan & Sparepart
  const [cart, setCart] = useState({ layanan: [], sparepart: [] });
  const [showModal, setShowModal] = useState(false);

  // --- 1. FETCH DATA SAAT LOAD ---
  useEffect(() => {
    async function fetchData() {
      try {
        // Panggil endpoint GET detail yang sudah kita buat sebelumnya
        const res = await fetch(`http://localhost:4000/api/services/${idServis}`);
        if (!res.ok) throw new Error("Gagal mengambil data");
        const data = await res.json();

        // Set Header Data (Read Only)
        setHeaderData(data);

        // Set Form Data (Editable)
        setEntryDate(data.entryDate || "");
        setEntryTime(data.entryTime || "");
        setFinishDate(data.finishDate || "");
        setFinishTime(data.finishTime || "");
        setStatus(data.statusServis || "Proses");
        setCatatan(data.catatanServis || "");

        // Mapping Data Layanan dari DB ke format Cart Frontend
        const mappedLayanan = (data.listLayanan || []).map(l => ({
          id: l.idLayanan,
          nama: l.namaLayanan
        }));

        // Mapping Data Sparepart dari DB ke format Cart Frontend
        const mappedSparepart = (data.listSparepart || []).map(sp => ({
          id: sp.idSparepart, // Untuk key react
          idSparepart: sp.idSparepart, // Untuk payload backend
          name: sp.namaSparepart,
          qty: sp.qty
        }));

        setCart({ layanan: mappedLayanan, sparepart: mappedSparepart });

      } catch (error) {
        console.error(error);
        alert("Terjadi kesalahan saat memuat data.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [idServis]);

  // --- 2. HANDLE SIMPAN PERUBAHAN ---
  const handleUpdate = async () => {
    // Gabungkan Tanggal & Jam
    const tanggalMasukFull = `${entryDate} ${entryTime}:00`;
    let tanggalSelesaiFull = null;
    if (finishDate && finishTime) {
      tanggalSelesaiFull = `${finishDate} ${finishTime}:00`;
    }

    const payload = {
      tanggalMasuk: tanggalMasukFull,
      tanggalSelesai: tanggalSelesaiFull,
      status: status,
      catatan: catatan,
      odometer: headerData.odometer, // Odometer tidak diubah di form ini (read only dr DB), atau mau diedit? Di UI kamu read-only.
      detailLayanan: cart.layanan,
      detailSparepart: cart.sparepart
    };

    try {
      const res = await fetch(`http://localhost:4000/api/services/${idServis}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Gagal update");
      
      alert("✅ Data berhasil diperbarui!");
      router.push("/admin/servis"); // Kembali ke list servis

    } catch (error) {
      console.error(error);
      alert("Gagal menyimpan perubahan.");
    }
  };

  // Helper Modal
  const handleModalSave = (newItems) => {
    // Gabungkan item baru dengan yang sudah ada (cegah duplikat jika perlu)
    setCart(prev => ({
        layanan: [...prev.layanan, ...newItems.layanan],
        sparepart: [...prev.sparepart, ...newItems.sparepart]
    }));
  };

  const removeItem = (type, id) => {
    if (type === 'layanan') {
      setCart(prev => ({ ...prev, layanan: prev.layanan.filter(x => x.id !== id) }));
    } else {
      setCart(prev => ({ ...prev, sparepart: prev.sparepart.filter(x => (x.id || x.idSparepart) !== id) }));
    }
  };

  if (loading) return <div className="p-10 text-center">Memuat data...</div>;
  if (!headerData) return <div className="p-10 text-center">Data tidak ditemukan.</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 text-sm pb-20">
      
      {/* HEADER */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-4">
            <Link href="/admin/servis" className="text-gray-500 hover:text-gray-900">
             <ArrowLeft size={20} />
            </Link>
            <div className="h-6 w-px bg-gray-300"></div>
            <h1 className="text-lg font-bold text-gray-800">Edit Servis #{idServis}</h1>
        </div>
        <div>
            {/* Tombol Pembayaran (Hijau) */}
            <Link href={`/admin/servis/billing/${idServis}`} className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded font-bold flex items-center gap-2 text-xs">
                <CreditCard size={16}/> Pembayaran
            </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-6">

        {/* BARIS 1: INFO RESERVASI & KENDARAAN (READ ONLY) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* CARD 1: RESERVASI */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="font-bold text-base mb-4 flex items-center gap-2 text-gray-700">
                    <span className="bg-orange-100 text-orange-600 p-1.5 rounded"><Calendar size={16}/></span>
                    Data Reservasi
                </h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs text-gray-400 mb-1">ID Reservasi</label>
                        <div className="p-2 bg-gray-100 border border-gray-200 rounded text-gray-700 font-bold">
                            {headerData.idReservasi}
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 mb-1">Waktu Reservasi</label>
                        <div className="font-medium">{headerData.formattedTglReservasi}</div>
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 mb-1">Catatan Customer</label>
                        <div className="text-gray-600 italic">{headerData.catatanCustomer || "-"}</div>
                    </div>
                </div>
            </div>

            {/* CARD 2: KENDARAAN */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="font-bold text-base mb-4 flex items-center gap-2 text-gray-700">
                    <span className="bg-green-100 text-green-600 p-1.5 rounded"><Car size={16}/></span>
                    Data Kendaraan
                </h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs text-gray-400 mb-1">Plat Nomor</label>
                        <div className="text-lg font-bold">{headerData.platMobil}</div>
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 mb-1">Kilometer (Odometer)</label>
                        <div className="font-medium">{headerData.odometer} km</div>
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 mb-1">Merek & Tipe</label>
                        <div className="font-medium">{headerData.infoMobil}</div>
                    </div>
                </div>
            </div>
        </div>

        {/* BARIS 2: DETAIL SERVIS (EDITABLE) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="font-bold text-base mb-4 text-gray-800">Detail Servis</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Kolom Kiri */}
                <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2">Tanggal & Waktu Masuk</label>
                    <div className="flex gap-2">
                        <input type="date" className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded focus:border-blue-500 outline-none" 
                            value={entryDate} onChange={(e) => setEntryDate(e.target.value)} />
                        <input type="time" className="w-32 p-2.5 bg-gray-50 border border-gray-300 rounded focus:border-blue-500 outline-none text-center" 
                            value={entryTime} onChange={(e) => setEntryTime(e.target.value)} />
                    </div>
                    
                    <div className="mt-4">
                        <label className="block text-xs font-bold text-gray-500 mb-2">Status</label>
                        <div className="flex gap-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" name="status" value="Proses" checked={status === "Proses" || status === "Dikerjakan"} onChange={() => setStatus("Proses")} className="accent-blue-600"/> 
                                <span>Proses</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" name="status" value="Selesai" checked={status === "Selesai"} onChange={() => setStatus("Selesai")} className="accent-green-600"/> 
                                <span>Selesai</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="radio" name="status" value="Dibatalkan" checked={status === "Dibatalkan"} onChange={() => setStatus("Dibatalkan")} className="accent-red-600"/> 
                                <span>Dibatalkan</span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Kolom Kanan */}
                <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2">Tanggal & Waktu Selesai</label>
                    <div className="flex gap-2">
                        <input type="date" className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded focus:border-blue-500 outline-none" 
                            value={finishDate} onChange={(e) => setFinishDate(e.target.value)} />
                        <input type="time" className="w-32 p-2.5 bg-gray-50 border border-gray-300 rounded focus:border-blue-500 outline-none text-center" 
                            value={finishTime} onChange={(e) => setFinishTime(e.target.value)} />
                    </div>

                    <div className="mt-4">
                        <label className="block text-xs font-bold text-gray-500 mb-2">Catatan Servis/Mekanik</label>
                        <textarea className="w-full p-3 bg-gray-50 border border-gray-300 rounded focus:border-blue-500 outline-none h-20"
                            placeholder="Tulis catatan..." value={catatan} onChange={(e) => setCatatan(e.target.value)}
                        ></textarea>
                    </div>
                </div>
            </div>
        </div>

        {/* BARIS 3: ITEM LAYANAN & SPAREPART */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold text-base text-gray-800">Ringkasan Layanan dan Sparepart</h2>
                <button onClick={() => setShowModal(true)} className="bg-gray-800 hover:bg-gray-900 text-white px-3 py-1.5 rounded text-xs font-bold flex items-center gap-2">
                    <Plus size={14}/> Tambah
                </button>
            </div>
            
            <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full text-left">
                    <tbody className="divide-y divide-gray-100 text-sm">
                        {cart.layanan.length === 0 && cart.sparepart.length === 0 && (
                            <tr><td className="p-4 text-center text-gray-400 italic">Belum ada item ditambahkan.</td></tr>
                        )}
                        
                        {/* List Layanan */}
                        {cart.layanan.map((item, idx) => (
                            <tr key={`lay-${idx}`} className="bg-white hover:bg-gray-50">
                                <td className="p-3 font-bold text-gray-700 w-1/2">{item.nama}</td>
                                <td className="p-3 text-center"><span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded text-[10px] font-bold">JASA</span></td>
                                <td className="p-3 text-center text-gray-500">-</td>
                                <td className="p-3 text-right">
                                    <button onClick={() => removeItem('layanan', item.id)} className="text-red-500 hover:text-red-700"><Trash2 size={14}/></button>
                                </td>
                            </tr>
                        ))}

                        {/* List Sparepart */}
                        {cart.sparepart.map((item, idx) => (
                            <tr key={`part-${idx}`} className="bg-white hover:bg-gray-50">
                                <td className="p-3 font-bold text-gray-700 w-1/2">{item.name}</td>
                                <td className="p-3 text-center"><span className="bg-orange-100 text-orange-600 px-2 py-0.5 rounded text-[10px] font-bold">PART</span></td>
                                <td className="p-3 text-center font-bold">{item.qty} x</td>
                                <td className="p-3 text-right">
                                    <button onClick={() => removeItem('sparepart', item.id || item.idSparepart)} className="text-red-500 hover:text-red-700"><Trash2 size={14}/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="flex justify-end gap-3 pt-4">
            <button onClick={() => router.push('/admin/servis')} className="bg-red-50 hover:bg-red-100 text-red-600 px-6 py-2.5 rounded font-bold text-sm">
                Batal Perubahan
            </button>
            <button onClick={handleUpdate} className="bg-red-600 hover:bg-red-700 text-white px-8 py-2.5 rounded font-bold text-sm shadow-lg shadow-red-600/20 flex items-center gap-2">
                <Save size={16}/> Simpan Perubahan
            </button>
        </div>

      </div>

      {/* MODAL TAMBAH ITEM (Re-use komponen yg sama dgn Add Page) */}
      <AddItemsModal isOpen={showModal} onClose={() => setShowModal(false)} onSave={handleModalSave} />
    </div>
  );
}