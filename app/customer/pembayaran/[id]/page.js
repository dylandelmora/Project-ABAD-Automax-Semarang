"use client";

import { useState } from "react";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, Info, Upload, CheckCircle, Copy } from "lucide-react";

const API_BASE_URL = "https://unrespected-toweringly-jayleen.ngrok-free.dev"; 

export default function PembayaranPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  
  const idServis = params.id;
  const totalBiaya = searchParams.get("total") || 0; // Ambil total dari URL

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async () => {
    if (!file) return alert("Pilih bukti transfer dulu!");
    setUploading(true);

    try {
        const res = await fetch(`${API_BASE_URL}/api/servis/bayar`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json', 
                'ngrok-skip-browser-warning': 'true' 
            },
            // Simulasi kirim data (File upload aslinya butuh FormData & Multer)
            body: JSON.stringify({
                idServis: idServis,
                jumlahPembayaran: totalBiaya,
                metodePembayaran: "Transfer BCA",
                // Di real project, kirim file lewat FormData
            })
        });

        if (!res.ok) throw new Error("Gagal upload pembayaran");

        alert("Bukti bayar berhasil dikirim! Mohon tunggu konfirmasi admin.");
        router.back(); 

    } catch (err) {
        alert("Error: " + err.message);
    } finally {
        setUploading(false);
    }
  };

  // Helper Rupiah
  const formatRupiah = (angka) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(angka);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
        <button onClick={() => router.back()} className="p-2"><ArrowLeft size={20} /></button>
        <h1 className="font-semibold text-lg">Pembayaran</h1>
        <button className="p-2"><Info size={20} /></button>
      </header>

      <main className="p-6 space-y-6">
        {/* Info Tagihan */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center space-y-2">
            <p className="text-gray-500 text-sm">Total Tagihan Servis #{idServis}</p>
            <h2 className="text-3xl font-bold text-red-600">{formatRupiah(totalBiaya)}</h2>
        </section>

        {/* Info Rekening */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
            <h3 className="font-bold text-gray-800 mb-4">Transfer Bank</h3>
            <div className="border border-gray-200 rounded-xl p-4 flex flex-col items-center bg-gray-50">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-[10px] mb-2">BCA</div>
                <p className="text-sm text-gray-500">Bank Central Asia</p>
                <div className="flex items-center gap-2 mt-1">
                    <p className="text-lg font-bold text-gray-900">897324723647</p>
                    <Copy size={16} className="text-gray-400 cursor-pointer"/>
                </div>
                <p className="text-sm text-gray-500 mt-1">a.n. Automax Semarang</p>
            </div>
        </section>

        {/* Upload Bukti */}
        <section>
            <label className="block w-full h-40 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center bg-white cursor-pointer hover:bg-blue-50 transition-colors">
                <input type="file" className="hidden" onChange={(e) => setFile(e.target.files[0])} accept="image/*" />
                {file ? (
                    <div className="flex flex-col items-center text-green-600">
                        <CheckCircle size={32} className="mb-2" />
                        <span className="text-sm font-medium">{file.name}</span>
                        <span className="text-xs text-gray-400 mt-1">Ketuk untuk ganti</span>
                    </div>
                ) : (
                    <div className="flex flex-col items-center text-gray-400">
                        <Upload size={32} className="mb-2" />
                        <span className="text-sm font-medium">Upload Bukti Bayar</span>
                        <span className="text-xs mt-1">Format JPG/PNG</span>
                    </div>
                )}
            </label>
        </section>

        <button 
            onClick={handleUpload}
            disabled={uploading}
            className="w-full bg-red-600 text-white py-3.5 rounded-xl font-bold shadow-lg hover:bg-red-700 transition-all disabled:bg-gray-400"
        >
            {uploading ? "Mengirim..." : "Konfirmasi Pembayaran"}
        </button>
      </main>
    </div>
  );
}