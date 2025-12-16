"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft, Save, X, Settings } from "lucide-react";

export default function EditSparepartPage() {
  const router = useRouter();
  const params = useParams();
  const sparepartId = params.id; // Mengambil ID dari URL (PART000001)

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // State Form (Sesuai kolom Database)
  const [formData, setFormData] = useState({
    idSparepart: "",
    namaSparepart: "",
    merkSparepart: "",
    tipeSparepart: "",
    stokSparepart: "",
    hargaSparepart: "",
    deskripsiSparepart: "",
    status: "Aktif" // Visual only
  });

  // 1. Fetch Data saat halaman dibuka
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`http://localhost:4000/api/owner/spareparts/${sparepartId}`);
        const result = await res.json();
        
        if (result.success) {
          const data = result.data;
          setFormData({
            idSparepart: data.idSparepart,
            namaSparepart: data.namaSparepart,
            merkSparepart: data.merkSparepart,
            tipeSparepart: data.tipeSparepart,
            stokSparepart: data.stokSparepart,
            hargaSparepart: data.hargaSparepart,
            deskripsiSparepart: data.deskripsiSparepart || "",
            status: data.stokSparepart > 0 ? "Aktif" : "Nonaktif"
          });
        } else {
          alert("Sparepart tidak ditemukan!");
          router.push('/owner/sparepart');
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    
    if (sparepartId) fetchData();
  }, [sparepartId, router]);

  // 2. Simpan Perubahan
  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
        // Persiapan Payload (Konversi tipe data jika perlu)
        const payload = {
            namaSparepart: formData.namaSparepart,
            merkSparepart: formData.merkSparepart,
            tipeSparepart: formData.tipeSparepart,
            stokSparepart: parseInt(formData.stokSparepart) || 0,
            hargaSparepart: parseInt(formData.hargaSparepart) || 0,
            deskripsiSparepart: formData.deskripsiSparepart
        };

        const res = await fetch(`http://localhost:4000/api/owner/spareparts/${sparepartId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await res.json();

        if (result.success) {
            alert("Data sparepart berhasil diperbarui!");
            router.push('/owner/sparepart');
        } else {
            alert("Gagal update: " + result.message);
        }
    } catch (error) {
        console.error("Error saving:", error);
        alert("Terjadi kesalahan server");
    } finally {
        setIsSaving(false);
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Memuat data...</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 p-8 flex justify-center">
      <div className="w-full max-w-5xl">
        
        {/* Tombol Kembali */}
        <button 
          onClick={() => router.back()} 
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors text-sm font-medium"
        >
          <ArrowLeft size={18} className="mr-2" /> Kembali ke Daftar Sparepart
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            
            {/* Header */}
            <div className="px-8 py-6 border-b border-gray-100">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-1">
                    <Settings className="text-red-600" size={24}/> Edit Detail Sparepart
                </h1>
                <p className="text-gray-500 text-sm">Ubah informasi data sparepart yang tersedia di bengkel Automax Semarang.</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    
                    {/* ID Sparepart (Read Only) */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">ID Sparepart</label>
                        <input 
                            type="text" 
                            value={formData.idSparepart}
                            disabled
                            className="w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded-lg text-gray-500 text-sm font-mono cursor-not-allowed"
                        />
                    </div>

                    {/* Nama Sparepart */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Nama Sparepart <span className="text-red-500">*</span></label>
                        <input 
                            type="text" 
                            value={formData.namaSparepart}
                            onChange={(e) => setFormData({...formData, namaSparepart: e.target.value})}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                    </div>

                    {/* Merek Sparepart */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Merek Sparepart <span className="text-red-500">*</span></label>
                        <input 
                            type="text" 
                            value={formData.merkSparepart}
                            onChange={(e) => setFormData({...formData, merkSparepart: e.target.value})}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                    </div>

                    {/* Tipe Sparepart */}
                    <div className="space-y-2">
                         <label className="text-sm font-bold text-gray-700">Tipe Sparepart <span className="text-red-500">*</span></label>
                         <div className="relative">
                             <select 
                                value={formData.tipeSparepart}
                                onChange={(e) => setFormData({...formData, tipeSparepart: e.target.value})}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-red-500 appearance-none"
                             >
                                 <option value="Oli">Oli</option>
                                 <option value="Filter">Filter</option>
                                 <option value="Brake">Brake (Rem)</option>
                                 <option value="Suspensi">Suspensi</option>
                                 <option value="Electrical">Electrical</option>
                                 <option value="Aksesoris">Aksesoris</option>
                                 <option value="Belt">Belt</option>
                                 <option value="Cair">Cairan (Non-Oli)</option>
                                 <option value="Cooling">Cooling System</option>
                                 <option value="Ignition">Ignition (Pengapian)</option>
                                 <option value="Mounting">Mounting</option>
                                 <option value="Transmisi">Transmisi</option>
                                 <option value="Chemical">Chemical</option>
                             </select>
                             <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                                 <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                             </div>
                         </div>
                    </div>

                    {/* Stok Sparepart */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Stok Sparepart <span className="text-red-500">*</span></label>
                        <input 
                            type="number" 
                            value={formData.stokSparepart}
                            onChange={(e) => setFormData({...formData, stokSparepart: e.target.value})}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                        />
                    </div>

                    {/* Harga Sparepart (Penting untuk DB) */}
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-gray-700">Harga Jual (Rp) <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <span className="absolute left-4 top-3 text-gray-500 text-sm font-medium">Rp</span>
                            <input 
                                type="number" 
                                value={formData.hargaSparepart}
                                onChange={(e) => setFormData({...formData, hargaSparepart: e.target.value})}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                            />
                        </div>
                    </div>

                    {/* Deskripsi (Full Width) */}
                    <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-bold text-gray-700">Deskripsi Detail</label>
                        <textarea 
                            rows={3}
                            value={formData.deskripsiSparepart}
                            onChange={(e) => setFormData({...formData, deskripsiSparepart: e.target.value})}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                        ></textarea>
                    </div>

                    {/* Status Sparepart (Visual Only) */}
                    <div className="space-y-2">
                         <label className="text-sm font-bold text-gray-700">Status Sparepart</label>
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
                                 <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                             </div>
                         </div>
                         <p className="text-xs text-gray-400 mt-1">*Status otomatis aktif jika stok &gt; 0</p>
                    </div>

                </div>

                {/* Footer Buttons */}
                <div className="mt-8 pt-6 border-t border-gray-100 flex items-center gap-4">
                    <button 
                        type="submit" 
                        disabled={isSaving}
                        className="bg-red-600 text-white px-6 py-3 rounded-lg text-sm font-bold hover:bg-red-700 transition shadow-lg shadow-red-200 flex items-center gap-2 min-w-[180px] justify-center"
                    >
                        {isSaving ? "Menyimpan..." : <><Save size={18}/> Simpan Perubahan</>}
                    </button>
                    <button 
                        type="button" 
                        onClick={() => router.back()}
                        className="bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-lg text-sm font-bold hover:bg-gray-50 transition flex items-center gap-2 min-w-[120px] justify-center"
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