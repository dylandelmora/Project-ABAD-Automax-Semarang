"use client";
import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Info, Calendar, Clock, AlertCircle, Send } from "lucide-react";

const API_BASE_URL = "https://unrespected-toweringly-jayleen.ngrok-free.dev"; 

const JAM_OPERASIONAL = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"];

// --- WAKTU RADIO (LOGIKA ESTIMASI SELESAI) ---
const WaktuRadio = ({ jamMulai, totalDurasi, checked, onChange }) => {
  const calculateEndTime = (startStr) => {
    if (!totalDurasi) return "";
    const [h, m] = startStr.split(':').map(Number);
    const endDate = new Date();
    endDate.setHours(h, m + totalDurasi);
    return endDate.toTimeString().slice(0, 5);
  };

  const jamSelesai = calculateEndTime(jamMulai);

  return (
    <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${checked ? 'bg-red-50 border-red-200' : 'hover:bg-gray-50 border-gray-100'}`}>
      <input
        type="radio"
        name="waktu_reschedule"
        value={jamMulai}
        checked={checked}
        onChange={onChange}
        className="h-5 w-5 border-gray-300 text-red-600 focus:ring-red-500"
      />
      <div className="flex flex-col">
        <span className="text-gray-800 font-semibold">Mulai {jamMulai}</span>
        {checked && (
          <span className="text-xs text-red-600 font-medium">
            Estimasi selesai: {jamSelesai} WIB ({totalDurasi} Menit)
          </span>
        )}
      </div>
    </label>
  );
};

export default function FormReschedulePage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-gray-500">Memuat Form...</div>}>
      <FormRescheduleContent />
    </Suspense>
  );
}

function FormRescheduleContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const idReservasi = searchParams.get("id");

  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedWaktu, setSelectedWaktu] = useState("");
  
  // State Durasi Nyata dari Database
  const [realDuration, setRealDuration] = useState(0); 
  const [loadingData, setLoadingData] = useState(true);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  const calendarDays = [
    { day: "Senin", date: 7 }, { day: "Selasa", date: 8 }, { day: "Rabu", date: 9 },
    { day: "Kamis", date: 10 }, { day: "Jumat", date: 11 }, { day: "Sabtu", date: 12 }, { day: "Minggu", date: 13 },
  ];

  // --- 1. FETCH DATA SAAT LOAD PAGE ---
  useEffect(() => {
    if (!idReservasi) return;

    const fetchData = async () => {
        try {
            // Panggil API baru kita
            const res = await fetch(`${API_BASE_URL}/api/reservasi/${idReservasi}`, {
                headers: { 'ngrok-skip-browser-warning': 'true' }
            });
            const result = await res.json();
            if (res.ok) {
                setRealDuration(result.totalDurasi); // Simpan durasi asli
            }
        } catch (err) {
            console.error("Gagal ambil data:", err);
        } finally {
            setLoadingData(false);
        }
    };

    fetchData();
  }, [idReservasi]);

  // --- 2. UPDATE HANDLE ---
  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selectedDate || !selectedWaktu) {
        alert("Mohon pilih tanggal dan waktu pengganti!");
        return;
    }
    setLoadingSubmit(true);

    try {
        const formattedDate = `2025-01-${String(selectedDate).padStart(2, '0')}`;
        const formattedTime = `${selectedWaktu}:00`;

        const res = await fetch(`${API_BASE_URL}/api/reservasi/reschedule`, {
            method: 'PUT', 
            headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
            body: JSON.stringify({
                idReservasi: idReservasi,
                tanggalBaru: formattedDate,
                jamBaru: formattedTime
            })
        });

        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
            const text = await res.text();
            throw new Error("Gagal terhubung ke server. Cek koneksi Ngrok.");
        }

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Gagal melakukan reschedule");

        alert(`✅ Berhasil! Jadwal reservasi #${idReservasi} telah diperbarui.`);
        router.push('/customer/reservasi'); 

    } catch (err) {
        alert("❌ Gagal: " + err.message);
    } finally {
        setLoadingSubmit(false);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 flex flex-col font-sans">
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
        <button onClick={() => router.back()} className="p-2"><ArrowLeft size={20} /></button>
        <h1 className="font-semibold text-lg">Form Reschedule</h1>
        <button className="p-2"><Info size={20} /></button>
      </header>

      <form onSubmit={handleUpdate} className="flex flex-col grow">
        <main className="p-6 space-y-6 grow pb-24">
          
          <div className="text-center text-xs font-medium text-gray-500 bg-white py-1 px-3 rounded-full w-fit mx-auto border border-gray-200 shadow-sm">
            Mengubah Jadwal Reservasi <strong>#{idReservasi}</strong>
          </div>

          {/* Kartu Tanggal */}
          <section className="bg-white rounded-xl shadow-sm p-5 border border-gray-200">
            <div className="flex items-center gap-2 mb-4">
                <Calendar className="text-red-600" size={20} />
                <h2 className="text-lg font-bold text-gray-800">Tanggal Reservasi <span className="text-red-600">*</span></h2>
            </div>
            <div className="text-center font-semibold text-gray-700 mb-3 bg-gray-100 py-1.5 rounded-lg text-sm">Januari 2025</div>
            <div className="grid grid-cols-7 gap-2 text-center text-sm mb-4">
              {calendarDays.map((item, index) => (
                <div key={index} className="flex flex-col gap-1 items-center">
                    <span className="text-[10px] text-gray-400 font-semibold uppercase">{item.day.slice(0,3)}</span>
                    <button type="button" onClick={() => setSelectedDate(item.date)} className={`w-10 h-10 rounded-lg font-bold text-sm flex items-center justify-center transition-all border ${selectedDate === item.date ? 'bg-yellow-400 text-gray-900 border-yellow-500 shadow-md scale-110' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}>{item.date}</button>
                </div>
              ))}
            </div>
            <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-200 text-yellow-800 text-xs p-3 rounded-lg">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span className="leading-snug">Reservasi hanya bisa dibuat maksimal H-7.</span>
            </div>
          </section>

          {/* Kartu Waktu */}
          <section className="bg-white rounded-xl shadow-sm p-5 border border-gray-200">
            <div className="flex items-center gap-2 mb-4">
                <Clock className="text-red-600" size={20} />
                <h2 className="text-lg font-bold text-gray-800">Waktu Reservasi <span className="text-red-600">*</span></h2>
            </div>

            {loadingData ? (
                <div className="text-center py-4 text-gray-400 text-sm italic">Mengambil data durasi servis...</div>
            ) : (
                <div className="grid grid-cols-1 gap-2">
                {JAM_OPERASIONAL.map(waktu => (
                    <WaktuRadio
                        key={waktu}
                        jamMulai={waktu}
                        totalDurasi={realDuration} // <--- DATA ASLI DARI DB MASUK SINI
                        checked={selectedWaktu === waktu}
                        onChange={(e) => setSelectedWaktu(e.target.value)}
                    />
                ))}
                </div>
            )}

            <div className="flex items-start gap-2 bg-yellow-50 border border-yellow-200 text-yellow-800 text-xs p-3 rounded-lg mt-4">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span className="leading-snug">Durasi servis Anda: <strong>{realDuration} Menit</strong>. Sistem otomatis mengecek ketersediaan montir.</span>
            </div>
          </section>
        </main>

        <footer className="p-4 bg-white border-t border-gray-200 sticky bottom-0 z-20">
          <button type="submit" className="w-full bg-red-600 text-white py-3.5 rounded-xl font-bold text-lg flex items-center justify-center gap-2 shadow-lg hover:bg-red-700 active:scale-95 transition-all disabled:bg-gray-300" disabled={loadingSubmit || loadingData}>
            {loadingSubmit ? "Memproses..." : <><Send size={20} /> Update Jadwal</>}
          </button>
        </footer>
      </form>
    </div>
  );
}