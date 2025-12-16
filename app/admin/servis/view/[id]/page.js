"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation"; 
import { ArrowLeft, Calendar, Wrench, Save } from "lucide-react";

export default function ViewServicePage() {
  const params = useParams();
  const idServis = params.id;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // FETCH DATA DETAIL
  useEffect(() => {
    async function fetchData() {
      try {
        // FIX: Added backticks
        const res = await fetch(`http://localhost:4000/api/services/${idServis}`);
        if (!res.ok) throw new Error("Gagal load data");
        const result = await res.json();
        setData(result);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (idServis) fetchData();
  }, [idServis]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Memuat Data Servis...</div>;
  if (!data) return <div className="min-h-screen flex items-center justify-center text-red-500">Data tidak ditemukan</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 text-sm pb-20">
      
      {/* HEADER */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4 sticky top-0 z-20 shadow-sm">
        <Link href="/admin/servis" className="text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div className="h-6 w-px bg-gray-300"></div>
        <h1 className="text-lg font-bold text-gray-800">Detail Data Servis ({data.idServis})</h1>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        
        {/* GRID ATAS: RESERVASI & KENDARAAN */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* CARD KIRI */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 relative overflow-hidden">
            {/* Watermark Readonly */}
            <div className="absolute top-0 right-0 bg-gray-100 px-3 py-1 rounded-bl-lg text-xs font-bold text-gray-400">READ ONLY</div>
            
            <h2 className="font-bold text-base mb-4 flex items-center gap-2 text-gray-700">
              <span className="bg-orange-100 text-orange-600 p-1.5 rounded"><Calendar size={16}/></span>
              Data Reservasi
            </h2>

            <div className="mb-4">
              <label className="block text-xs font-bold text-gray-500 mb-1">ID Reservasi</label>
              <div className="w-full p-2.5 bg-gray-100 border border-gray-300 rounded-md font-bold text-gray-700">
                 {data.idReservasi}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Jadwal Reservasi</label>
                <div className="font-medium text-gray-800">{data.formattedTglReservasi}</div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Catatan Customer</label>
                <div className="p-3 bg-gray-50 border border-gray-100 rounded text-gray-600 italic min-h-[60px]">
                  {data.catatanCustomer || "-"}
                </div>
              </div>
            </div>
          </div>

          {/* CARD KANAN */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-gray-100 px-3 py-1 rounded-bl-lg text-xs font-bold text-gray-400">READ ONLY</div>
            
            <h2 className="font-bold text-base mb-4 flex items-center gap-2 text-gray-700">
              <span className="bg-green-100 text-green-600 p-1.5 rounded"><Wrench size={16}/></span>
              Data Kendaraan
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Plat Nomor</label>
                <div className="text-xl font-bold text-gray-800 tracking-wide">{data.platMobil}</div>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Kilometer Mobil (Odometer)</label>
                <div className="relative">
                    <input 
                        type="text" disabled
                        className="w-full p-2.5 bg-gray-100 border border-gray-300 rounded-md font-bold text-gray-600 cursor-not-allowed"
                        value={data.odometer}
                    />
                    <div className="absolute right-3 top-2.5 text-gray-400 text-xs font-bold">km</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-gray-400 mb-1">Pemilik</label>
                    <div className="font-medium text-gray-800">{data.namaCustomer}</div>
                </div>
                <div>
                    <label className="block text-xs text-gray-400 mb-1">Merek & Tipe</label>
                    <div className="font-medium text-gray-800">{data.infoMobil}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* DETAIL PENGERJAAN */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 relative overflow-hidden">
           <div className="absolute top-0 right-0 bg-gray-100 px-3 py-1 rounded-bl-lg text-xs font-bold text-gray-400">READ ONLY</div>
           
           <h2 className="font-bold text-base mb-4 flex items-center gap-2 text-gray-700">
              <span className="bg-blue-100 text-blue-600 p-1.5 rounded"><Wrench size={16}/></span>
              Detail Pengerjaan Servis
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2">Tanggal & Waktu Masuk</label>
                <div className="flex gap-2">
                   <input type="date" disabled className="w-full p-2.5 bg-gray-100 border border-gray-300 rounded-md text-gray-600 cursor-not-allowed" value={data.entryDate} />
                   <input type="time" disabled className="w-32 p-2.5 bg-gray-100 border border-gray-300 rounded-md text-gray-600 text-center cursor-not-allowed" value={data.entryTime} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2">Waktu Selesai</label>
                <div className="flex gap-2">
                   <input type="date" disabled className="w-full p-2.5 bg-gray-100 border border-gray-300 rounded-md text-gray-600 cursor-not-allowed" value={data.finishDate || ""} />
                   <input type="time" disabled className="w-32 p-2.5 bg-gray-100 border border-gray-300 rounded-md text-gray-600 text-center cursor-not-allowed" value={data.finishTime || ""} />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-500 mb-2">Catatan Mekanik</label>
                <textarea disabled className="w-full p-3 bg-gray-100 border border-gray-300 rounded-md text-gray-600 cursor-not-allowed min-h-[80px]" value={data.catatanServis || "-"}></textarea>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-500 mb-2">Status Terakhir</label>
                <div className="inline-block px-4 py-2 rounded-lg bg-gray-100 border border-gray-300 font-bold text-gray-700">
                   {data.statusServis}
                </div>
              </div>
            </div>
        </div>

        {/* SECTION RINGKASAN (READ ONLY TABLE) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
           <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-base flex items-center gap-2 text-gray-700">
                <span className="bg-purple-100 text-purple-600 p-1.5 rounded"><Save size={16}/></span>
                Ringkasan Layanan & Sparepart
              </h2>
           </div>

           <div className="border border-gray-200 rounded-lg overflow-hidden">
             <table className="w-full text-left">
               <thead className="bg-gray-50 border-b border-gray-200">
                 <tr>
                   <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase">Nama Item / Jasa</th>
                   <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase text-center">Jenis</th>
                   <th className="px-4 py-3 text-xs font-bold text-gray-500 uppercase text-center">Qty</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-100 text-sm">
                 {data.listLayanan.length === 0 && data.listSparepart.length === 0 && (
                   <tr><td colSpan="3" className="px-4 py-8 text-center text-gray-400 text-xs italic bg-gray-50/30">Tidak ada item.</td></tr>
                 )}
                 
                 {/* Layanan */}
                 {data.listLayanan.map((item) => (
                   // FIX: Added backticks
                   <tr key={`lay-${item.idLayanan}`} className="bg-white">
                     <td className="px-4 py-3 font-bold text-gray-700">{item.namaLayanan}</td>
                     <td className="px-4 py-3 text-center"><span className="bg-blue-100 text-blue-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Jasa</span></td>
                     <td className="px-4 py-3 text-center text-gray-500">-</td>
                   </tr>
                 ))}

                 {/* Sparepart */}
                 {data.listSparepart.map((item) => (
                   // FIX: Added backticks
                   <tr key={`part-${item.idSparepart}`} className="bg-white">
                     <td className="px-4 py-3 font-bold text-gray-700">{item.namaSparepart}</td>
                     <td className="px-4 py-3 text-center"><span className="bg-orange-100 text-orange-600 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Part</span></td>
                     <td className="px-4 py-3 text-center font-bold">{item.qty}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>

        {/* FOOTER BUTTON */}
        <div className="flex justify-end pt-4">
           <Link href="/admin/servis" className="bg-gray-800 hover:bg-gray-900 text-white px-6 py-2.5 rounded-md font-bold text-sm transition-colors flex items-center gap-2">
              <ArrowLeft size={16} /> Kembali ke Daftar
           </Link>
        </div>

      </div>
    </div>
  );
}