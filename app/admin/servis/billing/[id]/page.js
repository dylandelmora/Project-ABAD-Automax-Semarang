"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation"; 
import { ArrowLeft, ReceiptText, Settings, Wrench, Save, ExternalLink, CheckCircle } from "lucide-react";

export default function BillingPage() {
  const router = useRouter();
  const params = useParams();
  const idServis = params.id;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // --- STATE FORM PEMBAYARAN ---
  const [statusPembayaran, setStatusPembayaran] = useState("Belum Lunas");
  const [metodePembayaran, setMetodePembayaran] = useState(""); 
  const [buktiTransfer, setBuktiTransfer] = useState("");
  const [tanggalBayarCustom, setTanggalBayarCustom] = useState(""); 

  // DUMMY LINK (Untuk simulasi bukti transfer user)
  const DUMMY_BUKTI_URL = "https://res.cloudinary.com/dezxhfc6p/image/upload/v1763959814/WhatsApp_Image_2025-07-15_at_15.09.40_fa7df7a0_tfvsg5.jpg";

  // 1. FETCH DATA BILLING
  useEffect(() => {
    async function fetchData() {
      try {
        // FIX: Menggunakan backtick (`)
        const res = await fetch(`http://localhost:4000/api/services/billing/${idServis}`);
        if (!res.ok) throw new Error("Gagal load data");
        const result = await res.json();
        
        setData(result);

        // --- LOGIC: ISI FORM JIKA DATA SUDAH ADA (EDIT MODE) ---
        if (result.header.idPembayaran) {
           setStatusPembayaran(result.header.statusPembayaran);
           setMetodePembayaran(result.header.metodePembayaran);
           setBuktiTransfer(result.header.linkBuktiPembayaran || "");
           
           // Jika ada tanggal bayar, set ke input
           if(result.header.tanggalPembayaran) {
              const dateVal = new Date(result.header.tanggalPembayaran).toISOString().split('T')[0];
              setTanggalBayarCustom(dateVal);
           }
        } else {
           // Default untuk data baru
           setStatusPembayaran("Belum Lunas");
        }

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (idServis) fetchData();
  }, [idServis]);

  // LOGIC: Auto-fill Dummy Link jika Admin pilih Transfer (Simulasi)
  useEffect(() => {
    if (metodePembayaran === 'Transfer' && !buktiTransfer) {
       setBuktiTransfer(DUMMY_BUKTI_URL);
    }
  }, [metodePembayaran]);

  // Helper Rupiah
  const formatRupiah = (num) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(num);
  };

  // Loading State
  if (loading) return <div className="flex h-screen items-center justify-center text-gray-500">Memuat Tagihan...</div>;
  if (!data) return <div className="flex h-screen items-center justify-center text-red-500">Data tidak ditemukan</div>;

  // HITUNG TOTAL
  const subtotalLayanan = data.layanan.reduce((acc, item) => acc + item.harga, 0);
  const subtotalSparepart = data.sparepart.reduce((acc, item) => acc + (item.hargaSparepart * item.qty), 0);
  const grandTotal = subtotalLayanan + subtotalSparepart;

  // --- FUNGSI SIMPAN / UPDATE PEMBAYARAN (INTELLIGENT SAVE) ---
  const handleSavePayment = async () => {
    // Cek apakah ini CREATE (POST) atau UPDATE (PUT)
    const isUpdate = !!data.header.idPembayaran; 
    
    const endpoint = 'http://localhost:4000/api/services/payment';
    const method = isUpdate ? 'PUT' : 'POST'; // Otomatis ganti method

    const payload = {
      idPembayaran: data.header.idPembayaran, // Penting untuk PUT
      idServis: idServis,
      totalBiaya: grandTotal,
      statusPembayaran: statusPembayaran,
      metodePembayaran: metodePembayaran,
      linkBukti: buktiTransfer,
      tanggalPembayaran: tanggalBayarCustom || new Date()
    };

    try {
      const res = await fetch(endpoint, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.error || "Gagal proses pembayaran");

      // FIX: Menggunakan backtick (`)
      alert(`✅ Pembayaran Berhasil ${isUpdate ? 'Diupdate' : 'Disimpan'}!`);
      router.push('/admin/servis');

    } catch (error) {
      console.error(error);
      alert("❌ Gagal: " + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 text-sm pb-20">
      
      {/* HEADER */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4 sticky top-0 z-20 shadow-sm">
        <Link href="/admin/servis" className="text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div className="h-6 w-px bg-gray-300"></div>
        <h1 className="text-lg font-bold text-gray-800">Payment Process</h1>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        
        {/* JUDUL HALAMAN */}
        <div className="flex items-center gap-3 mb-2">
           <div className="p-2 bg-yellow-100 rounded-md text-yellow-600">
             <ReceiptText size={24} />
           </div>
           <h1 className="text-2xl font-bold text-gray-900">Billing Biaya Servis & Sparepart</h1>
        </div>

        {/* INFO JIKA SUDAH ADA TAGIHAN */}
        {data.header.idPembayaran && (
           // FIX: Menggunakan backtick (`)
           <div className={`p-4 rounded-lg border flex items-center gap-3 ${data.header.statusPembayaran === 'Lunas' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-yellow-50 border-yellow-200 text-yellow-800'}`}>
              <CheckCircle size={20}/>
              <div>
                 <p className="font-bold">Tagihan Sudah Dibuat (ID: {data.header.idPembayaran})</p>
                 <p className="text-xs">Status Saat Ini: {data.header.statusPembayaran}</p>
              </div>
           </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* --- KOLOM KIRI (DETAIL DATA) --- */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* 1. DATA SERVIS HEADER */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
               <h3 className="font-bold text-base mb-4 flex items-center gap-2 text-gray-700">
                 <span className="bg-blue-100 text-blue-600 p-1.5 rounded"><ReceiptText size={16}/></span> Data Servis
               </h3>
               <div className="grid grid-cols-2 gap-y-4">
                 <div>
                   <p className="text-xs text-gray-400">Nomor Servis</p>
                   <p className="font-bold text-lg">{data.header.idServis}</p>
                 </div>
                 <div>
                   <p className="text-xs text-gray-400">Tanggal Servis</p>
                   <p className="font-bold text-lg">{data.header.formattedDate}</p>
                 </div>
                 <div>
                   <p className="text-xs text-gray-400">Nama Customer</p>
                   <p className="font-bold text-base">{data.header.namaCustomer}</p>
                 </div>
                 <div>
                   <p className="text-xs text-gray-400">Status Servis</p>
                   <div className="flex items-center gap-2 mt-1">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="font-bold text-green-600">{data.header.statusServis}</span>
                   </div>
                 </div>
                 <div>
                   <p className="text-xs text-gray-400">Plat Nomor</p>
                   <p className="font-bold text-base">{data.header.platMobil}</p>
                 </div>
               </div>
            </div>

            {/* 2. RINCIAN SPAREPART */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
               <h3 className="font-bold text-base mb-4 flex items-center gap-2 text-gray-700">
                 <span className="bg-purple-100 text-purple-600 p-1.5 rounded"><Settings size={16}/></span> Rincian Sparepart
               </h3>
               <div className="overflow-x-auto">
                 <table className="w-full text-left">
                   <thead>
                     <tr className="text-gray-400 border-b border-gray-100">
                       <th className="pb-2 font-medium text-xs">Nama Sparepart</th>
                       <th className="pb-2 font-medium text-xs">Merek</th>
                       <th className="pb-2 font-medium text-xs text-center">Jumlah</th>
                       <th className="pb-2 font-medium text-xs text-right">Harga Satuan</th>
                       <th className="pb-2 font-medium text-xs text-right">Subtotal</th>
                     </tr>
                   </thead>
                   <tbody className="text-sm">
                     {data.sparepart.length === 0 ? (
                       <tr><td colSpan="5" className="py-4 text-center text-gray-400 italic">Tidak ada sparepart</td></tr>
                     ) : (
                       data.sparepart.map((item, idx) => (
                         <tr key={idx} className="border-b border-gray-50 last:border-0">
                           <td className="py-3 font-medium text-gray-700">{item.namaSparepart}</td>
                           <td className="py-3 text-gray-500">{item.merkSparepart}</td>
                           <td className="py-3 text-center">{item.qty}</td>
                           <td className="py-3 text-right">{formatRupiah(item.hargaSparepart)}</td>
                           <td className="py-3 text-right font-bold text-gray-800">{formatRupiah(item.hargaSparepart * item.qty)}</td>
                         </tr>
                       ))
                     )}
                   </tbody>
                 </table>
               </div>
            </div>

            {/* 3. RINCIAN LAYANAN */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
               <h3 className="font-bold text-base mb-4 flex items-center gap-2 text-gray-700">
                 <span className="bg-green-100 text-green-600 p-1.5 rounded"><Wrench size={16}/></span> Rincian Layanan
               </h3>
               <div className="overflow-x-auto">
                 <table className="w-full text-left">
                   <thead>
                     <tr className="text-gray-400 border-b border-gray-100">
                       <th className="pb-2 font-medium text-xs">Nama Layanan</th>
                       <th className="pb-2 font-medium text-xs text-right">Harga</th>
                     </tr>
                   </thead>
                   <tbody className="text-sm">
                     {data.layanan.length === 0 ? (
                        <tr><td colSpan="2" className="py-4 text-center text-gray-400 italic">Tidak ada layanan</td></tr>
                     ) : (
                        data.layanan.map((item, idx) => (
                          <tr key={idx} className="border-b border-gray-50 last:border-0">
                            <td className="py-3 font-medium text-gray-700">{item.namaLayanan}</td>
                            <td className="py-3 text-right font-bold text-gray-800">{formatRupiah(item.harga)}</td>
                          </tr>
                        ))
                     )}
                   </tbody>
                 </table>
               </div>
            </div>

          </div>

          {/* --- KOLOM KANAN (SUMMARY & PEMBAYARAN) --- */}
          <div className="lg:col-span-1 space-y-6">
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 sticky top-24">
               <h3 className="font-bold text-base mb-6 flex items-center gap-2 text-red-700">
                 <span className="bg-red-100 text-red-600 p-1.5 rounded"><ReceiptText size={16}/></span> Ringkasan Biaya
               </h3>

               {/* Subtotals */}
               <div className="space-y-3 border-b border-gray-100 pb-4 mb-4">
                 <div className="flex justify-between text-sm text-gray-600">
                   <span>Subtotal Layanan</span>
                   <span className="font-bold text-gray-800">{formatRupiah(subtotalLayanan)}</span>
                 </div>
                 <div className="flex justify-between text-sm text-gray-600">
                   <span>Subtotal Sparepart</span>
                   <span className="font-bold text-gray-800">{formatRupiah(subtotalSparepart)}</span>
                 </div>
               </div>

               {/* Grand Total */}
               <div className="flex justify-between items-center mb-8">
                 <span className="font-bold text-gray-800 text-lg">Total Biaya Akhir</span>
                 <span className="font-bold text-red-600 text-xl">{formatRupiah(grandTotal)}</span>
               </div>

               {/* --- FORM STATUS PEMBAYARAN --- */}
               <div className="mb-6">
                 <label className="block text-xs font-bold text-gray-500 mb-2 uppercase">Status Pembayaran</label>
                 <div className="flex gap-2">
                    {/* BELUM LUNAS */}
                    {/* FIX: Menggunakan backtick (`) */}
                    <label className={`flex-1 flex items-center justify-center gap-2 p-2.5 rounded-md border cursor-pointer transition-all ${statusPembayaran === 'Belum Lunas' ? 'bg-red-50 border-red-500 text-red-700' : 'bg-white border-gray-300 hover:bg-gray-50'}`}>
                        <input type="radio" name="statusBayar" value="Belum Lunas" checked={statusPembayaran === 'Belum Lunas'} onChange={() => setStatusPembayaran('Belum Lunas')} className="hidden"/>
                        <span className="text-sm font-bold">Belum Lunas</span>
                    </label>
                    {/* LUNAS */}
                    {/* FIX: Menggunakan backtick (`) */}
                    <label className={`flex-1 flex items-center justify-center gap-2 p-2.5 rounded-md border cursor-pointer transition-all ${statusPembayaran === 'Lunas' ? 'bg-green-50 border-green-500 text-green-700' : 'bg-white border-gray-300 hover:bg-gray-50'}`}>
                        <input type="radio" name="statusBayar" value="Lunas" checked={statusPembayaran === 'Lunas'} onChange={() => setStatusPembayaran('Lunas')} className="hidden"/>
                        <span className="text-sm font-bold">Lunas</span>
                    </label>
                 </div>
               </div>

               {/* --- FORM METODE PEMBAYARAN (Hanya jika Lunas) --- */}
               {statusPembayaran === 'Lunas' && (
                 <div className="mb-6 animate-in fade-in slide-in-from-top-2 duration-300 space-y-4">
                   
                   {/* RADIO METODE */}
                   <div>
                      <label className="block text-xs font-bold text-gray-500 mb-2 uppercase">Metode Pembayaran</label>
                      <div className="flex gap-2">
                         {/* TRANSFER */}
                         {/* FIX: Menggunakan backtick (`) */}
                         <label className={`flex-1 flex items-center justify-center gap-2 p-2.5 rounded-md border cursor-pointer transition-all ${metodePembayaran === 'Transfer' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-white border-gray-300 hover:bg-gray-50'}`}>
                             <input type="radio" name="metode" value="Transfer" onChange={() => setMetodePembayaran('Transfer')} className="hidden"/>
                             <span className="text-sm font-bold">Transfer</span>
                         </label>
                         {/* CASH */}
                         {/* FIX: Menggunakan backtick (`) */}
                         <label className={`flex-1 flex items-center justify-center gap-2 p-2.5 rounded-md border cursor-pointer transition-all ${metodePembayaran === 'Cash' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-white border-gray-300 hover:bg-gray-50'}`}>
                             <input type="radio" name="metode" value="Cash" onChange={() => setMetodePembayaran('Cash')} className="hidden"/>
                             <span className="text-sm font-bold">Cash</span>
                         </label>
                       </div>
                   </div>

                   {/* UI DINAMIS BERDASARKAN METODE */}
                   
                   {/* 1. JIKA TRANSFER: TAMPILKAN GAMBAR BUKTI */}
                   {metodePembayaran === 'Transfer' && (
                      <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                         <label className="block text-xs font-bold text-gray-500 mb-2">Bukti Transfer (Dari Customer)</label>
                         
                         <div className="relative w-full h-40 bg-gray-200 rounded-md overflow-hidden mb-2 group">
                            {/* Gambar dummy atau asli */}
                            <Image 
                               src={buktiTransfer || DUMMY_BUKTI_URL} 
                               alt="Bukti Transfer" 
                               fill 
                               className="object-cover"
                               unoptimized
                            />
                            {/* Tombol view fullscreen */}
                            <a href={buktiTransfer || DUMMY_BUKTI_URL} target="_blank" className="absolute inset-0 bg-black/30 hidden group-hover:flex items-center justify-center text-white font-bold">
                               <ExternalLink size={20} className="mr-2"/> Lihat Full
                            </a>
                         </div>
                         <p className="text-[10px] text-green-600 font-medium flex items-center gap-1">
                            <CheckCircle size={10}/> Bukti terlampir otomatis
                         </p>
                      </div>
                   )}

                   {/* 2. JIKA CASH: INPUT TANGGAL MANUAL */}
                   {metodePembayaran === 'Cash' && (
                      <div>
                         <label className="block text-xs font-bold text-gray-500 mb-1">Tanggal Terima Tunai</label>
                         <input 
                            type="date" 
                            className="w-full p-2.5 border border-gray-300 rounded-md text-sm focus:border-blue-500 outline-none"
                            value={tanggalBayarCustom}
                            onChange={(e) => setTanggalBayarCustom(e.target.value)}
                         />
                      </div>
                   )}

                 </div>
               )}

               {/* ACTIONS */}
               <div className="space-y-3">
                 <button 
                   onClick={handleSavePayment}
                   className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-red-600/20 transition-colors"
                 >
                   <Save size={18} /> 
                   {data.header.idPembayaran ? "Update / Verifikasi Pembayaran" : "Simpan Pembayaran"}
                 </button>
                 <Link href="/admin/servis" className="block w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-3 rounded-lg text-center transition-colors">
                   Batal / Kembali
                 </Link>
               </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}