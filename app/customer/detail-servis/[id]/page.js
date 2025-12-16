"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Info, Car, ClipboardList, CheckCircle, Clock, MessageSquare, RefreshCw, Receipt, CreditCard, Wrench } from "lucide-react";

const API_BASE_URL = "https://unrespected-toweringly-jayleen.ngrok-free.dev"; 

export default function DetailServisPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params; // Mengambil ID dari URL (misal: SRV001)

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if(id) fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    try {
        const res = await fetch(`${API_BASE_URL}/api/servis/detail/${id}`, {
            headers: { 'ngrok-skip-browser-warning': 'true' }
        });
        const result = await res.json();
        if (res.ok) setData(result);
    } catch (err) {
        console.error(err);
    } finally {
        setLoading(false);
    }
  };

  // Helper Rupiah
  const formatRupiah = (angka) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);

  // Helper Tanggal
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  };

  // Helper Status Badge
  const StatusBadge = ({ status }) => {
    if (status === "Selesai") return <span className="px-4 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full flex items-center gap-1 w-fit"><CheckCircle size={14}/> Selesai</span>;
    return <span className="px-4 py-1 bg-yellow-100 text-yellow-700 text-xs font-bold rounded-full flex items-center gap-1 w-fit"><Clock size={14}/> Proses</span>;
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Memuat Detail...</div>;
  if (!data) return <div className="min-h-screen flex items-center justify-center text-red-500">Data tidak ditemukan</div>;

  return (
    <div className="min-h-screen bg-orange-50 font-sans pb-28">
      
      {/* Header */}
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
        <button onClick={() => router.back()} className="p-2"><ArrowLeft size={20} /></button>
        <h1 className="font-semibold text-lg">Detail Servis</h1>
        <button className="p-2"><Info size={20} /></button>
      </header>

      <main className="p-5 space-y-5">

        {/* 1. Data Kendaraan */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-4">
                <div className="bg-blue-100 p-2 rounded-lg"><Car className="text-blue-600" size={24} /></div>
                <h2 className="font-bold text-gray-900 text-lg">Data Kendaraan</h2>
            </div>
            <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Plat Nomor</span><span className="font-bold text-gray-900">{data.platMobil}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Merek & Tipe</span><span className="font-bold text-gray-900 text-right w-1/2">{data.namaMobil} {data.merkMobil}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Kilometer</span><span className="font-bold text-gray-900">{data.odometer} km</span></div>
            </div>
        </section>

        {/* 2. Data Servis */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-4">
                <div className="bg-green-100 p-2 rounded-lg"><ClipboardList className="text-green-600" size={24} /></div>
                <h2 className="font-bold text-gray-900 text-lg">Data Servis</h2>
            </div>
            <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Nomor Servis</span><span className="font-bold text-gray-900">{data.idServis}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Tanggal Masuk</span><span className="font-bold text-gray-900">{formatDate(data.tanggalMasuk)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Mekanik</span><span className="font-bold text-gray-900">{data.namaMekanik}</span></div>
                <div className="flex justify-between items-center pt-2">
                    <span className="text-gray-500">Status Servis</span>
                    <StatusBadge status={data.statusServis} />
                </div>
            </div>
        </section>

        {/* 3. RINCIAN & BIAYA (Hanya Muncul Jika Status SELESAI) */}
        {data.statusServis === "Selesai" ? (
            <>
                <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="bg-yellow-100 p-2 rounded-lg"><Wrench className="text-yellow-600" size={24} /></div>
                        <h2 className="font-bold text-gray-900 text-lg">Rincian Biaya</h2>
                    </div>
                    
                    <div className="space-y-3 mb-4 border-b border-dashed border-gray-300 pb-4">
                        {/* Jasa */}
                        {data.layanan.map((item, i) => (
                            <div key={`jasa-${i}`} className="flex justify-between text-sm">
                                <div>
                                    <span className="text-gray-800 font-medium block">{item.namaLayanan}</span>
                                    <span className="text-gray-400 text-xs">{item.keterangan}</span>
                                </div>
                                <span className="text-gray-900">{formatRupiah(item.perkiraanHarga)}</span>
                            </div>
                        ))}
                        {/* Sparepart */}
                        {data.sparepart.map((item, i) => (
                            <div key={`part-${i}`} className="flex justify-between text-sm">
                                <span className="text-gray-700">{item.namaSparepart} <span className="text-gray-400 text-xs">x{item.qty}</span></span>
                                <span className="text-gray-900">{formatRupiah(item.hargaSparepart * item.qty)}</span>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-between items-end">
                        <span className="text-gray-500 font-medium">Total Biaya</span>
                        <span className="text-xl font-bold text-red-600">{formatRupiah(data.totalBiaya)}</span>
                    </div>

                    {/* Status Pembayaran */}
                    <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center">
                        <span className="text-sm text-gray-500">Status Pembayaran</span>
                        {data.statusPembayaran === "Belum Dibayar" ? (
                            <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-bold border border-red-100">Belum Dibayar</span>
                        ) : (
                            <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-100">{data.statusPembayaran}</span>
                        )}
                    </div>
                </section>

                {/* Catatan Mekanik */}
                <section className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-purple-100 p-2 rounded-lg"><MessageSquare className="text-purple-600" size={24} /></div>
                        <h2 className="font-bold text-gray-900 text-lg">Catatan Mekanik</h2>
                    </div>
                    <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-xl italic leading-relaxed border border-gray-100">
                        "{data.catatanCustomer || "Kendaraan dalam kondisi baik."}"
                    </p>
                </section>

                {/* Pengingat Servis */}
                <section className="bg-blue-50 rounded-2xl border border-blue-100 p-5 flex items-start gap-3">
                    <RefreshCw size={24} className="text-blue-600 mt-1"/>
                    <div>
                        <h3 className="font-bold text-gray-900 mb-1">Pengingat Servis Berikutnya</h3>
                        <p className="text-sm text-blue-700">Disarankan servis kembali pada: <strong>15 April 2025</strong></p>
                    </div>
                </section>
            </>
        ) : (
            // --- TAMPILAN JIKA MASIH PROSES ---
            <section className="bg-blue-50 p-6 rounded-2xl border border-blue-100 text-center">
                <Wrench size={48} className="mx-auto text-blue-400 mb-3" />
                <h3 className="font-bold text-gray-800 text-lg">Sedang Dikerjakan</h3>
                <p className="text-sm text-gray-600 mt-1">
                    Kendaraan Anda sedang dalam proses perbaikan oleh mekanik kami. Detail biaya akan muncul setelah servis selesai.
                </p>
            </section>
        )}

      </main>

      {/* FOOTER TOMBOL BAYAR (Hanya jika Selesai & Belum Bayar) */}
      {data.statusServis === "Selesai" && data.statusPembayaran === "Belum Dibayar" && (
          <footer className="fixed bottom-0 left-0 w-full bg-white p-4 border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-20">
              <Link 
                href={`/customer/pembayaran/${data.idServis}?total=${data.totalBiaya}`} 
                className="flex items-center justify-center gap-2 w-full bg-red-600 text-white py-3.5 rounded-xl font-bold shadow-lg hover:bg-red-700 transition-all active:scale-95"
              >
                  <CreditCard size={20} /> Lanjut ke Pembayaran
              </Link>
          </footer>
      )}

    </div>
  );
}