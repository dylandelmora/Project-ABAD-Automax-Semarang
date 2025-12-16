"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, X, Wrench } from "lucide-react";

export default function TambahLayananPage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  
  // State Form
  const [formData, setFormData] = useState({
    namaLayanan: "",
    deskripsiLayanan: "",
    estimasiWaktu: "",
    perkiraanHarga: "",
    status: "Aktif" // Default (UI Only, karena DB belum ada kolom status)
  });

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
        // Validasi Sederhana
        if(!formData.namaLayanan || !formData.perkiraanHarga) {
            alert("Nama Layanan dan Harga wajib diisi!");
            setIsSaving(false);
            return;
        }

        const payload = {
            namaLayanan: formData.namaLayanan,
            deskripsiLayanan: formData.deskripsiLayanan,
            estimasiWaktu: parseInt(formData.estimasiWaktu) || 0,
            perkiraanHarga: parseInt(formData.perkiraanHarga) || 0
            // Status tidak dikirim karena belum ada kolomnya di DB
        };

        const res = await fetch(`http://localhost:4000/api/owner/services`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await res.json();

        if (result.success) {
            alert("Layanan baru berhasil ditambahkan!");
            router.push('/owner/dashboard'); // Kembali ke dashboard
        } else {
            alert("Gagal: " + result.message);
        }
    } catch (error) {
        console.error("Error saving:", error);
        alert("Terjadi kesalahan server");
    } finally {
        setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 p-8 flex justify-center">
      
      <div className="w-full max-w-5xl">
        
        {/* Tombol Kembali (Link di atas Card) */}
        <button 
          onClick={() => router.back()} 
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors text-sm font-medium"
        >
          <ArrowLeft size={18} className="mr-2" /> Kembali ke Daftar Layanan
        </button>

        {/* Card Container */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            
            {/* Header Card */}
            <div className="px-8 py-6 border-b border-gray-100">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-1">
                    <Wrench className="text-red-600" size={24}/> Add Data Layanan
                </h1>
                <p className="text-gray-500 text-sm">Tambahkan layanan yang tersedia di bengkel Automax Semarang.</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    
                    {/* --- KOLOM KIRI --- */}
                    <div className="space-y-6">
                        {/* Nama Layanan */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Nama Layanan</label>
                            <input 
                                type="text" 
                                value={formData.namaLayanan}
                                onChange={(e) => setFormData({...formData, namaLayanan: e.target.value})}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition-shadow"
                                placeholder="Contoh: Ganti Oli Mesin"
                            />
                        </div>

                        {/* Deskripsi Singkat */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Deskripsi Singkat</label>
                            <textarea 
                                rows={5}
                                value={formData.deskripsiLayanan}
                                onChange={(e) => setFormData({...formData, deskripsiLayanan: e.target.value})}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition-shadow resize-none"
                                placeholder="Jelaskan detail layanan..."
                            ></textarea>
                        </div>
                    </div>

                    {/* --- KOLOM KANAN --- */}
                    <div className="space-y-6">
                        {/* Estimasi Waktu */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Estimasi Waktu Pengerjaan (Menit)</label>
                            <input 
                                type="number" 
                                value={formData.estimasiWaktu}
                                onChange={(e) => setFormData({...formData, estimasiWaktu: e.target.value})}
                                placeholder="Contoh: 60"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition-shadow"
                            />
                        </div>

                        {/* Harga Dasar */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Harga Dasar</label>
                            <div className="relative">
                                <span className="absolute left-4 top-3 text-gray-500 text-sm font-medium">Rp</span>
                                <input 
                                    type="number" 
                                    value={formData.perkiraanHarga}
                                    onChange={(e) => setFormData({...formData, perkiraanHarga: e.target.value})}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition-shadow"
                                    placeholder="0"
                                />
                            </div>
                        </div>

                         {/* Status Layanan */}
                         <div className="space-y-2">
                             <label className="text-sm font-bold text-gray-700">Status Layanan</label>
                             <div className="relative">
                                 <select 
                                    value={formData.status}
                                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-red-500 appearance-none"
                                 >
                                     <option value="Aktif">Aktif</option>
                                     <option value="Nonaktif">Nonaktif</option>
                                 </select>
                                 <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                     <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                         <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                     </svg>
                                 </div>
                             </div>
                        </div>
                    </div>

                </div>

                {/* Footer Buttons */}
                <div className="mt-8 pt-6 border-t border-gray-100 flex items-center gap-4">
                    <button 
                        type="submit" 
                        disabled={isSaving}
                        className="bg-red-600 text-white px-6 py-3 rounded-lg text-sm font-bold hover:bg-red-700 transition shadow-lg shadow-red-200 flex items-center gap-2 min-w-[150px] justify-center"
                    >
                        {isSaving ? "Menyimpan..." : <><Save size={18}/> Simpan Data</>}
                    </button>
                    
                    <button 
                        type="button" 
                        onClick={() => router.back()}
                        className="bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-lg text-sm font-bold hover:bg-gray-50 transition flex items-center gap-2 min-w-[100px] justify-center"
                    >
                        <X size={18}/> Batal
                    </button>
                </div>

            </form>
        </div>
      </div>
    </div>
  );
}