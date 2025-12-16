"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, X, Settings } from "lucide-react";

export default function TambahSparepartPage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  
  // State Form
  const [formData, setFormData] = useState({
    namaSparepart: "",
    merkSparepart: "",
    tipeSparepart: "Oli", // Default value
    stokSparepart: "",
    hargaSparepart: "", // Wajib untuk database
    deskripsiSparepart: "", // Wajib untuk database
    status: "Aktif" // Visual only
  });

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
        // Validasi
        if(!formData.namaSparepart || !formData.hargaSparepart) {
            alert("Nama dan Harga Sparepart wajib diisi!");
            setIsSaving(false);
            return;
        }

        const payload = {
            namaSparepart: formData.namaSparepart,
            merkSparepart: formData.merkSparepart,
            tipeSparepart: formData.tipeSparepart,
            stokSparepart: parseInt(formData.stokSparepart) || 0,
            hargaSparepart: parseInt(formData.hargaSparepart) || 0,
            deskripsiSparepart: formData.deskripsiSparepart
        };

        const res = await fetch(`http://localhost:4000/api/owner/spareparts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await res.json();

        if (result.success) {
            alert("Sparepart baru berhasil ditambahkan!");
            router.push('/owner/sparepart');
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
        
        {/* Tombol Kembali */}
        <button 
          onClick={() => router.back()} 
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors text-sm font-medium"
        >
          <ArrowLeft size={18} className="mr-2" /> Kembali ke Daftar Sparepart
        </button>

        {/* Card Container */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            
            {/* Header */}
            <div className="px-8 py-6 border-b border-gray-100">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-1">
                    <Settings className="text-red-600" size={24}/> Add Sparepart
                </h1>
                <p className="text-gray-500 text-sm">Menambahkan data sparepart yang tersedia di bengkel Automax Semarang.</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    
                    {/* --- KOLOM KIRI --- */}
                    <div className="space-y-6">
                        {/* Nama Sparepart */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Nama Sparepart <span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                value={formData.namaSparepart}
                                onChange={(e) => setFormData({...formData, namaSparepart: e.target.value})}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition-shadow"
                                placeholder="Contoh: Oli Mesin Castrol GTX"
                            />
                        </div>

                        {/* Merek Sparepart */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Merek Sparepart <span className="text-red-500">*</span></label>
                            <input 
                                type="text" 
                                value={formData.merkSparepart}
                                onChange={(e) => setFormData({...formData, merkSparepart: e.target.value})}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition-shadow"
                                placeholder="Contoh: Castrol"
                            />
                        </div>

                         {/* Stok Sparepart */}
                         <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Stok Sparepart <span className="text-red-500">*</span></label>
                            <input 
                                type="number" 
                                value={formData.stokSparepart}
                                onChange={(e) => setFormData({...formData, stokSparepart: e.target.value})}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition-shadow"
                                placeholder="0"
                            />
                        </div>
                    </div>

                    {/* --- KOLOM KANAN --- */}
                    <div className="space-y-6">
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

                        {/* Status Sparepart */}
                        <div className="space-y-2">
                             <label className="text-sm font-bold text-gray-700">Status Sparepart <span className="text-red-500">*</span></label>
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
                        </div>

                         {/* Harga Sparepart (Extra Field) */}
                         <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Harga Jual (Rp) <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <span className="absolute left-4 top-3 text-gray-500 text-sm font-medium">Rp</span>
                                <input 
                                    type="number" 
                                    value={formData.hargaSparepart}
                                    onChange={(e) => setFormData({...formData, hargaSparepart: e.target.value})}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition-shadow"
                                    placeholder="0"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Deskripsi (Full Width) */}
                    <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-bold text-gray-700">Deskripsi Sparepart</label>
                        <textarea 
                            rows={3}
                            value={formData.deskripsiSparepart}
                            onChange={(e) => setFormData({...formData, deskripsiSparepart: e.target.value})}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                            placeholder="Deskripsi singkat sparepart..."
                        ></textarea>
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