"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Info, Send, ChevronDown, AlertCircle } from "lucide-react";

// --- KONFIGURASI API ---
const API_BASE_URL = "https://unrespected-toweringly-jayleen.ngrok-free.dev"; 

// --- DATA STATIS ---
const JAM_OPERASIONAL = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"];

// ==============================================================
// 1. FUNGSI PINTAR: MENGHITUNG ESTIMASI SELESAI (SKIP LIBUR & MALAM)
// ==============================================================
const calculateSmartEndDate = (startDateStr, startTimeStr, durationInMinutes) => {
  if (!startDateStr || !startTimeStr || !durationInMinutes) return "-";

  // Gabungkan Tanggal & Waktu Pilihan User
  // Format startDateStr harus: "2025-01-07"
  // Format startTimeStr harus: "09:00:00"
  let current = new Date(`${startDateStr}T${startTimeStr}`);
  let minutesLeft = durationInMinutes;

  const WORK_START = 9;  // 09:00
  const WORK_END = 17;   // 17:00

  // Loop mengurangi durasi sisa
  while (minutesLeft > 0) {
    // A. Cek Sabtu (6) / Minggu (0)
    const day = current.getDay();
    if (day === 6 || day === 0) {
      // Loncat ke besok jam 09:00
      current.setDate(current.getDate() + 1);
      current.setHours(WORK_START, 0, 0, 0);
      continue; // Ulang loop
    }

    // B. Cek Jam
    const currentHour = current.getHours();
    
    // Jika lewat jam 17:00 -> Loncat besok jam 09:00
    if (currentHour >= WORK_END) {
      current.setDate(current.getDate() + 1);
      current.setHours(WORK_START, 0, 0, 0);
      continue;
    }

    // C. Hitung sisa waktu kerja hari ini
    // Contoh: Sekarang 13:00. Tutup 17:00. Sisa = 4 jam (240 menit)
    const closingTime = new Date(current);
    closingTime.setHours(WORK_END, 0, 0, 0);
    
    const msAvailable = closingTime - current;
    const minutesAvailable = msAvailable / 1000 / 60;

    if (minutesLeft <= minutesAvailable) {
      // Cukup dikerjakan hari ini
      current.setMinutes(current.getMinutes() + minutesLeft);
      minutesLeft = 0; 
    } else {
      // Tidak cukup, habiskan waktu hari ini, sisanya besok
      minutesLeft -= minutesAvailable;
      current.setDate(current.getDate() + 1);
      current.setHours(WORK_START, 0, 0, 0);
    }
  }

  // Format Tampilan: "Selasa, 14 Jan - 10:00 WIB"
  const options = { weekday: 'long', day: 'numeric', month: 'short' };
  const tglIndo = current.toLocaleDateString('id-ID', options);
  const jamIndo = current.toTimeString().slice(0, 5);

  return `${tglIndo} - ${jamIndo} WIB`;
};


// --- Komponen Reusable ---
const JasaCheckbox = ({ data, checked, onChange }) => (
  <label htmlFor={data.id} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all gap-3 ${checked ? 'bg-red-50 border-red-200' : 'hover:bg-gray-50 border-transparent'}`}>
    <div className="flex items-center gap-3 overflow-hidden">
      <input
        type="checkbox"
        id={data.id}
        value={data.id}
        checked={checked}
        onChange={(e) => onChange(e, data.durasi)}
        className="h-5 w-5 rounded border-gray-300 text-red-600 focus:ring-red-500 shrink-0"
      />
      <span className="text-gray-800 font-medium truncate">{data.label}</span>
    </div>
    <span className="text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded whitespace-nowrap shrink-0 border border-gray-200">
        {data.durasi} mnt
    </span>
  </label>
);

// 2. UPDATE WAKTU RADIO AGAR MENERIMA TANGGAL
const WaktuRadio = ({ jamMulai, tanggalDipilih, totalDurasi, checked, onChange }) => {
  
  // Panggil Fungsi Pintar
  const estimasiText = calculateSmartEndDate(tanggalDipilih, `${jamMulai}:00`, totalDurasi);

  return (
    <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${checked ? 'bg-red-50 border-red-200' : 'hover:bg-gray-50 border-gray-100'}`}>
      <input
        type="radio"
        name="waktu_reservasi"
        value={jamMulai}
        checked={checked}
        onChange={onChange}
        className="h-5 w-5 border-gray-300 text-red-600 focus:ring-red-500"
      />
      <div className="flex flex-col">
        <span className="text-gray-800 font-semibold">Mulai {jamMulai}</span>
        {checked && totalDurasi > 0 && (
          <div className="text-xs text-red-600 mt-1">
             <span className="font-bold">Estimasi Selesai:</span><br/>
             {estimasiText}
          </div>
        )}
      </div>
    </label>
  );
};

// --- Komponen Halaman Utama ---
export default function BuatReservasiPage() {
  const router = useRouter();
  
  // State Data
  const [customer, setCustomer] = useState(null);
  const [mobilList, setMobilList] = useState([]);
  const [daftarLayanan, setDaftarLayanan] = useState([]); 
  
  // State Form
  const [idMobil, setIdMobil] = useState("");
  const [pilihanJasa, setPilihanJasa] = useState([]); 
  const [totalEstimasi, setTotalEstimasi] = useState(0); 
  
  const [selectedDate, setSelectedDate] = useState(null);
  const [fullDateString, setFullDateString] = useState(null); // Simpan Format YYYY-MM-DD
  const [selectedWaktu, setSelectedWaktu] = useState(""); 
  const [catatan, setCatatan] = useState("");

  // State UI
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  
  const calendarDays = [7, 8, 9, 10, 11, 12, 13];

  // Load Data
  useEffect(() => {
    const customerDataString = localStorage.getItem('automax_customer');
    if (!customerDataString) {
      router.push('/login');
      return;
    }
    const customerData = JSON.parse(customerDataString);
    setCustomer(customerData);
    fetchMobil(customerData.idCustomer);
    fetchLayanan(); 
  }, [router]);

  // Handler Tanggal (PENTING: Simpan Format Lengkap)
  const handleDateSelect = (day) => {
      setSelectedDate(day);
      // Anggap Bulan Januari 2025 sesuai UI
      const formattedDate = `2025-01-${String(day).padStart(2, '0')}`;
      setFullDateString(formattedDate);
  };

  const fetchMobil = async (idCustomer) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/customers/mobil/${idCustomer}`, { headers: { 'ngrok-skip-browser-warning': 'true' } });
      if (!res.ok) throw new Error('Gagal mengambil data mobil');
      const data = await res.json();
      setMobilList(data);
    } catch (err) { console.error(err); setError("Gagal memuat data mobil."); }
  };

  const fetchLayanan = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/reservasi/layanan`, { headers: { 'ngrok-skip-browser-warning': 'true' } });
      if (!res.ok) throw new Error('Gagal mengambil data layanan');
      const data = await res.json();
      const formattedData = data.map(item => ({ id: item.idLayanan, label: item.namaLayanan, durasi: item.estimasiWaktu }));
      setDaftarLayanan(formattedData);
    } catch (err) { console.error("Gagal ambil layanan:", err); setError("Gagal memuat data layanan."); } finally { setLoading(false); }
  };

  const handleJasaChange = (e, durasi) => {
    const { value, checked } = e.target;
    if (checked) {
      setPilihanJasa(prev => [...prev, value]);
      setTotalEstimasi(prev => prev + durasi);
    } else {
      setPilihanJasa(prev => prev.filter(id => id !== value));
      setTotalEstimasi(prev => prev - durasi);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    if (!idMobil || pilihanJasa.length === 0 || !selectedDate || !selectedWaktu) {
      setError("Mohon lengkapi semua data (Mobil, Jasa, Tanggal, Jam).");
      setSubmitting(false);
      return;
    }
    
    const payload = {
      idCustomer: customer.idCustomer,
      platMobil: idMobil,
      layananIds: pilihanJasa, 
      tanggalReservasi: fullDateString, // Gunakan Full Date
      jamMulai: `${selectedWaktu}:00`,
      catatan: catatan
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/reservasi/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' },
        body: JSON.stringify(payload),
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
         const text = await res.text();
         throw new Error("Respon bukan JSON: " + text.substring(0, 100));
      }

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || "Gagal membuat reservasi");

      alert("Reservasi Berhasil! ID: " + result.data.idReservasi);
      router.push('/customer/dashboard');

    } catch (err) {
      console.error(err);
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !customer) {
    return <div className="min-h-screen bg-orange-50 flex items-center justify-center">Loading...</div>;
  }
  
  return (
    <div className="min-h-screen bg-orange-50 font-sans">
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
        <Link href="/customer/reservasi" className="p-2"><ArrowLeft size={20} /></Link>
        <h1 className="font-semibold text-lg">Form Reservasi</h1>
        <button className="p-2"><Info size={20} /></button>
      </header>

      <form onSubmit={handleSubmit}>
        <main className="p-6 space-y-6">
          
          {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"><strong className="font-bold">Error: </strong><span className="block sm:inline">{error}</span></div>}

          {/* Pilih Mobil */}
          <section className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Pilih Mobil <span className="text-red-600">*</span></h2>
            <div className="relative">
              <select value={idMobil} onChange={(e) => setIdMobil(e.target.value)} className="w-full p-3 pr-10 border text-black border-gray-300 rounded-md shadow-sm appearance-none focus:ring-red-500">
                <option value="" disabled>-- Pilih mobil Anda --</option>
                {mobilList.map(mobil => (<option key={mobil.platMobil} value={mobil.platMobil}>{mobil.namaMobil} ({mobil.platMobil})</option>))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </section>

          {/* Pilihan Jasa */}
          <section className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
            <div className="flex justify-between items-center mb-2">
              <h2 className="text-lg font-semibold text-gray-800">Pilihan Jasa <span className="text-red-600">*</span></h2>
              {totalEstimasi > 0 && <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">Total: {Math.floor(totalEstimasi / 60)}j {totalEstimasi % 60}m</span>}
            </div>
            <div className="space-y-2">
              {daftarLayanan.length === 0 && <p className="text-center text-gray-400 text-sm py-2 italic">Sedang memuat daftar layanan...</p>}
              {daftarLayanan.map(jasa => (<JasaCheckbox key={jasa.id} data={jasa} checked={pilihanJasa.includes(jasa.id)} onChange={handleJasaChange} />))}
            </div>
          </section>

          {/* Tanggal Reservasi */}
          <section className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Tanggal Reservasi <span className="text-red-600">*</span></h2>
            <div className="text-center font-semibold text-gray-700 mb-3">Januari 2025</div>
            <div className="grid grid-cols-7 gap-2 text-center text-sm">
              {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(day => (<div key={day} className="font-medium text-gray-500">{day}</div>))}
              {calendarDays.map(day => (
                <button type="button" key={day} onClick={() => handleDateSelect(day)} className={`p-2.5 rounded-full font-semibold transition-colors ${selectedDate === day ? 'bg-red-600 text-white shadow-lg scale-105' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>{day}</button>
              ))}
            </div>
          </section>

          {/* Waktu Reservasi */}
          <section className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Jam Mulai Servis <span className="text-red-600">*</span></h2>
            <div className="grid grid-cols-1 gap-2">
              {JAM_OPERASIONAL.map(waktu => (
                <WaktuRadio
                  key={waktu}
                  jamMulai={waktu}
                  tanggalDipilih={fullDateString} // Kirim Tanggal Pilihan
                  totalDurasi={totalEstimasi}     // Kirim Total Durasi
                  checked={selectedWaktu === waktu}
                  onChange={(e) => setSelectedWaktu(e.target.value)}
                />
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 bg-yellow-50 border border-yellow-200 text-yellow-700 text-xs p-3 rounded-lg">
              <AlertCircle size={16} /> Sistem akan otomatis mengecek ketersediaan montir berdasarkan estimasi durasi servis.
            </div>
          </section>

          {/* Catatan */}
          <section className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Catatan Tambahan</h2>
            <textarea rows={3} value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: Oli bawaan sendiri..." className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500" />
          </section>
        
        </main>

        <footer className="p-6 sticky bottom-0 bg-orange-50 border-t border-gray-200">
          <button type="submit" className="w-full bg-red-600 text-white py-3.5 rounded-lg font-semibold text-lg flex items-center justify-center gap-2 shadow-lg hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed" disabled={submitting}>
            {submitting ? <span>Memproses...</span> : <><Send size={20} /> Kirim Reservasi</>}
          </button>
        </footer>
      </form>
    </div>
  );
}