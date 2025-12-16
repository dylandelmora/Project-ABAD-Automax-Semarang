"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, Save, User, Car, Calendar, FileText
} from "lucide-react";

export default function AddWalkInPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState([]); 

  // State Form Lengkap
  const [formData, setFormData] = useState({
    // Customer
    nama: "",
    noHp: "",
    alamat: "",
    // Kendaraan
    platMobil: "",
    merkMobil: "",
    tipeMobil: "",
    tipeMesin: "Bensin", // Default
    tahunProduksi: new Date().getFullYear(), // Default tahun ini
    odometer: "",
    // Reservasi
    idLayanan: "", 
    tanggal: new Date().toISOString().split('T')[0], 
    jam: new Date().toTimeString().split(' ')[0].slice(0,5), 
    catatanCustomer: "",
    catatanAdmin: ""
  });

  useEffect(() => {
    async function fetchServices() {
        try {
            const res = await fetch('http://localhost:4000/api/owner/services');
            const data = await res.json();
            if(data.success) {
                setServices(data.data);
            }
        } catch (err) {
            console.error("Gagal ambil layanan", err);
        }
    }
    fetchServices();
  }, []);

  const handleChange = (e) => {
      setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
      e.preventDefault();
      setLoading(true);

      try {
          const res = await fetch('http://localhost:4000/api/admin/reservasi/walk-in', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(formData)
          });
          const result = await res.json();

          if(result.success) {
              alert("✅ Reservasi Walk-in Berhasil Disimpan!");
              router.push('/admin/reservasi'); 
          } else {
              alert("⚠️ Gagal: " + result.message);
          }
      } catch (err) {
          console.error(err);
          alert("Terjadi kesalahan sistem.");
      } finally {
          setLoading(false);
      }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 p-6">
      
      {/* HEADER */}
      <div className="max-w-6xl mx-auto mb-6 flex items-center gap-4">
          <button onClick={() => router.back()} className="text-gray-500 hover:text-gray-900 flex items-center gap-2 text-sm font-medium transition-colors">
              <ArrowLeft size={18} /> Kembali ke Daftar Reservasi
          </button>
          <div className="h-6 w-px bg-gray-300"></div>
          <h1 className="text-xl font-bold text-gray-900">Form Reservasi Langsung (Walk-In)</h1>
      </div>

      <form onSubmit={handleSubmit} className="max-w-6xl mx-auto space-y-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* KOLOM KIRI: DATA MASTER */}
            <div className="space-y-6">
                
                {/* CARD 1: DATA CUSTOMER */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-3">
                        <div className="bg-blue-50 text-blue-600 p-2 rounded-lg"><User size={20}/></div>
                        <h2 className="font-bold text-gray-800">Data Customer</h2>
                    </div>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">Nama Lengkap *</label>
                            <input required name="nama" type="text" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Contoh: Budi Santoso" onChange={handleChange}/>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">Nomor HP (WhatsApp) *</label>
                            <input required name="noHp" type="number" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="0812..." onChange={handleChange}/>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">Alamat</label>
                            <input name="alamat" type="text" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Jl. Pemuda No. 1..." onChange={handleChange}/>
                        </div>
                    </div>
                </div>

                {/* CARD 2: DATA KENDARAAN (UPDATED) */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-3">
                        <div className="bg-green-50 text-green-600 p-2 rounded-lg"><Car size={20}/></div>
                        <h2 className="font-bold text-gray-800">Data Kendaraan</h2>
                    </div>

                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Plat Nomor *</label>
                                <input required name="platMobil" type="text" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm uppercase font-mono font-bold focus:ring-2 focus:ring-green-500 outline-none bg-gray-50" placeholder="H 1234 AB" onChange={handleChange}/>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Kilometer (KM)</label>
                                <input name="odometer" type="number" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-green-500 outline-none" placeholder="Contoh: 50000" onChange={handleChange}/>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Merek</label>
                                <input name="merkMobil" type="text" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-green-500 outline-none" placeholder="Honda" onChange={handleChange}/>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Tipe</label>
                                <input name="tipeMobil" type="text" className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-green-500 outline-none" placeholder="Brio Satya" onChange={handleChange}/>
                            </div>
                        </div>
                        {/* UPDATE: Tambahan Tipe Mesin & Tahun Produksi */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Tipe Mesin</label>
                                <select 
                                    name="tipeMesin" 
                                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-green-500 outline-none bg-white"
                                    onChange={handleChange}
                                    defaultValue="Bensin"
                                >
                                    <option value="Bensin">Bensin</option>
                                    <option value="Diesel">Diesel</option>
                                    <option value="Hybrid">Hybrid</option>
                                    <option value="Listrik">Listrik (EV)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Tahun Produksi</label>
                                <input 
                                    name="tahunProduksi" 
                                    type="number" 
                                    min="1990" 
                                    max={new Date().getFullYear() + 1}
                                    defaultValue={new Date().getFullYear()}
                                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-green-500 outline-none" 
                                    placeholder="2024" 
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* KOLOM KANAN: DETAIL RESERVASI */}
            <div className="space-y-6">
                
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-full">
                    <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-3">
                        <div className="bg-orange-50 text-orange-600 p-2 rounded-lg"><Calendar size={20}/></div>
                        <h2 className="font-bold text-gray-800">Detail Reservasi</h2>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">Layanan yang Dipilih</label>
                            <select 
                                name="idLayanan" 
                                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none bg-white"
                                onChange={handleChange}
                            >
                                <option value="">-- Pilih Layanan --</option>
                                {services.map((srv) => (
                                    <option key={srv.idLayanan} value={srv.idLayanan}>
                                        {srv.namaLayanan} - {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(srv.perkiraanHarga)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">Tanggal & Waktu Reservasi</label>
                                <input name="tanggal" type="date" value={formData.tanggal} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm bg-gray-50" onChange={handleChange}/>
                            </div>
                            <div className="flex items-end">
                                <input name="jam" type="time" value={formData.jam} className="w-full border border-gray-300 rounded-lg p-2.5 text-sm bg-gray-50" onChange={handleChange}/>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">Status</label>
                            <div className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 border border-blue-100 rounded-lg w-fit">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                <span className="text-sm font-bold text-blue-700">Approved (Walk-In)</span>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1">Catatan Customer / Keluhan</label>
                            <input name="catatanCustomer" type="text" className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-orange-500 outline-none" placeholder="Contoh: Rem bunyi cicit..." onChange={handleChange}/>
                        </div>

                        <hr className="border-gray-100"/>

                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="bg-purple-100 text-purple-600 p-1.5 rounded"><FileText size={14}/></div>
                                <label className="text-xs font-bold text-gray-500">Catatan Admin/Staff</label>
                            </div>
                            <textarea 
                                name="catatanAdmin" 
                                rows="3" 
                                className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none resize-none bg-gray-50"
                                placeholder="Tambahkan catatan internal..."
                                onChange={handleChange}
                            ></textarea>
                        </div>

                        <div className="pt-2">
                            <button 
                                type="submit" 
                                disabled={loading}
                                className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-bold shadow-lg shadow-red-200 flex items-center justify-center gap-2 transition-all"
                            >
                                {loading ? "Menyimpan..." : <><Save size={18}/> Simpan Reservasi</>}
                            </button>
                        </div>

                    </div>
                </div>

            </div>
        </div>

      </form>
    </div>
  );
}