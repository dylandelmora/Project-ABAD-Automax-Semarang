"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Info, Send, ChevronDown, AlertCircle } from "lucide-react";

// --- Komponen Reusable ---

// Komponen untuk Checkbox Jasa
const JasaCheckbox = ({ id, label, checked, onChange }) => (
  <label htmlFor={id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
    <input
      type="checkbox"
      id={id}
      value={label}
      checked={checked}
      onChange={onChange}
      className="h-5 w-5 rounded border-gray-300 text-red-600 focus:ring-red-500"
    />
    <span className="text-gray-800">{label}</span>
  </label>
);

// Komponen untuk Radio Waktu
const WaktuRadio = ({ id, label, name, checked, onChange }) => (
  <label htmlFor={id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
    <input
      type="radio"
      id={id}
      name={name}
      value={label}
      checked={checked}
      onChange={onChange}
      className="h-5 w-5 border-gray-300 text-red-600 focus:ring-red-500"
    />
    <span className="text-gray-800">{label}</span>
  </label>
);

// --- Komponen Halaman Utama ---
export default function BuatReservasiPage() {
  const router = useRouter();
  
  // State untuk data
  const [customer, setCustomer] = useState(null);
  const [mobilList, setMobilList] = useState([]);
  
  // State untuk form
  const [idMobil, setIdMobil] = useState("");
  const [pilihanJasa, setPilihanJasa] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedWaktu, setSelectedWaktu] = useState("");
  const [catatan, setCatatan] = useState("");
  const [notifWA, setNotifWA] = useState(false);
  const [notifEmail, setNotifEmail] = useState(false);

  // State UI
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Data statis untuk UI
  const jasaOptions = ["Ganti Oli Mesin", "Perbaikan Rem", "Tune Up Mesin", "Servis AC", "Ganti Ban", "Remap Mesin"];
  const waktuOptions = ["08:00 - 10:00", "10:00 - 12:00", "13:00 - 15:00", "15:00 - 17:00"];
  const calendarDays = [7, 8, 9, 10, 11, 12, 13];

  // --- 1. Ambil data Customer dan Mobil ---
  useEffect(() => {
    const customerDataString = localStorage.getItem('automax_customer');
    if (!customerDataString) {
      router.push('/login'); // Belum login, tendang
      return;
    }
    const customerData = JSON.parse(customerDataString);
    setCustomer(customerData);
    
    // Panggil fungsi fetch mobil
    fetchMobil(customerData.idCustomer);
  }, [router]);

  // --- 2. Fungsi Fetch Mobil Customer ---
  const fetchMobil = async (idCustomer) => {
    setLoading(true);
    try {
      const urlToFetch = `https://unrespected-toweringly-jayleen.ngrok-free.dev/api/customers/mobil/${idCustomer}`;
      const res = await fetch(urlToFetch, {
        method: 'GET',
        headers: { 'ngrok-skip-browser-warning': 'true' }
      });
      if (!res.ok) throw new Error('Gagal mengambil data mobil');
      const data = await res.json();
      setMobilList(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // --- 3. Handlers ---
  const handleJasaChange = (e) => {
    const { value, checked } = e.target;
    if (checked) {
      setPilihanJasa(prev => [...prev, value]);
    } else {
      setPilihanJasa(prev => prev.filter(jasa => jasa !== value));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    // Kumpulkan semua data form
    const formData = {
      idCustomer: customer.idCustomer,
      idMobil,
      pilihanJasa,
      tanggal: `2025-01-${selectedDate}`, // (Contoh format tanggal)
      waktu: selectedWaktu,
      catatan,
      notifWA,
      notifEmail
    };

    console.log("Form Data:", formData);
    // TODO: Kirim 'formData' ke API backend Anda
    // ... (logic fetch POST ke /api/reservasi) ...
    
    // Simulasi sukses
    setTimeout(() => {
      alert("Reservasi berhasil dibuat!");
      setLoading(false);
      router.push('/customer/dashboard');
    }, 1000);
  };

  if (loading && !customer) {
    return <div className="min-h-screen bg-orange-50 flex items-center justify-center">Loading...</div>;
  }
  
  return (
    <div className="min-h-screen bg-orange-50 font-sans">
      {/* Header Gelap */}
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
        <Link href="/customer/reservasi" className="p-2">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-semibold text-lg">Form Reservasi</h1>
        <button className="p-2">
          <Info size={20} />
        </button>
      </header>

      {/* Form Utama */}
      <form onSubmit={handleSubmit}>
        <main className="p-6 space-y-6">
          
          {/* 1. Pilih Mobil */}
          <section className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Pilih Mobil <span className="text-red-600">*</span>
            </h2>
            <div className="relative">
              <select
                id="idMobil"
                value={idMobil}
                onChange={(e) => setIdMobil(e.target.value)}
                required
                className="w-full p-3 pr-10 border text-black border-gray-300 rounded-md shadow-sm appearance-none focus:ring-red-500 focus:border-red-500"
              >
                <option value="" disabled>-- Pilih mobil Anda --</option>
                {loading ? (
                  <option disabled>Memuat mobil...</option>
                ) : (
                  mobilList.map(mobil => (
                    <option key={mobil.platMobil} value={mobil.platMobil}>
                      {mobil.namaMobil} ({mobil.platMobil})
                    </option>
                  ))
                )}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          </section>

          {/* 2. Pilihan Jasa */}
          <section className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">
              Pilihan Jasa <span className="text-red-600">*</span>
            </h2>
            <div className="space-y-1">
              {jasaOptions.map(jasa => (
                <JasaCheckbox
                  key={jasa}
                  id={jasa}
                  label={jasa}
                  checked={pilihanJasa.includes(jasa)}
                  onChange={handleJasaChange}
                />
              ))}
            </div>
          </section>

          {/* 3. Tanggal Reservasi */}
          <section className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Tanggal Reservasi <span className="text-red-600">*</span>
            </h2>
            <div className="text-center font-semibold text-gray-700 mb-3">Januari 2025</div>
            <div className="grid grid-cols-7 gap-2 text-center text-sm">
              {/* Header Kalender */}
              {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(day => (
                <div key={day} className="font-medium text-gray-500">{day}</div>
              ))}
              {/* Tanggal (Sesuai Gambar) */}
              {calendarDays.map(day => (
                <button
                  type="button"
                  key={day}
                  onClick={() => setSelectedDate(day)}
                  className={`p-2.5 rounded-full font-semibold ${
                    selectedDate === day 
                    ? 'bg-red-600 text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 bg-yellow-50 border border-yellow-200 text-yellow-700 text-xs p-3 rounded-lg">
              <AlertCircle size={16} />
              Reservasi hanya bisa dibuat maksimal H-7
            </div>
          </section>

          {/* 4. Waktu Reservasi */}
          <section className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">
              Waktu Reservasi <span className="text-red-600">*</span>
            </h2>
            <div className="space-y-1">
              {waktuOptions.map(waktu => (
                <WaktuRadio
                  key={waktu}
                  id={waktu}
                  label={waktu}
                  name="waktu_reservasi"
                  checked={selectedWaktu === waktu}
                  onChange={(e) => setSelectedWaktu(e.target.value)}
                />
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 bg-yellow-50 border border-yellow-200 text-yellow-700 text-xs p-3 rounded-lg">
              <AlertCircle size={16} />
              Waktu selesai bisa berbeda sesuai kondisi kendaraan
            </div>
          </section>

          {/* 5. Catatan Tambahan */}
          <section className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Catatan Tambahan
            </h2>
            <textarea
              id="catatan"
              rows={4}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: Oli bawaan sendiri, Perlu servis cepat, dll"
              className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
            />
          </section>

          {/* 6. Preferensi Notifikasi */}
          <section className="bg-white rounded-lg shadow-sm p-5 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">
              Preferensi Notifikasi <span className="text-red-600">*</span>
            </h2>
            <div className="space-y-1">
              <label htmlFor="notifWA" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
                <input
                  type="checkbox"
                  id="notifWA"
                  checked={notifWA}
                  onChange={(e) => setNotifWA(e.target.checked)}
                  className="h-5 w-5 rounded border-gray-300 text-red-600 focus:ring-red-500"
                />
                <span className="text-gray-800">Ingatkan via WhatsApp</span>
              </label>
              <label htmlFor="notifEmail" className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
                <input
                  type="checkbox"
                  id="notifEmail"
                  checked={notifEmail}
                  onChange={(e) => setNotifEmail(e.target.checked)}
                  className="h-5 w-5 rounded border-gray-300 text-red-600 focus:ring-red-500"
                />
                <span className="text-gray-800">Ingatkan via Email</span>
              </label>
            </div>
          </section>
        
        </main>

        {/* Footer Tombol Kirim */}
        <footer className="p-6 sticky bottom-0 bg-orange-50 border-t border-gray-200">
          <button
            type="submit"
            className="w-full bg-red-600 text-white py-3.5 rounded-lg font-semibold text-lg flex items-center justify-center gap-2 shadow-lg hover:bg-red-700 transition-colors disabled:bg-gray-400"
            disabled={loading}
          >
            <Send size={20} />
            {loading ? 'Mengirim...' : 'Kirim Reservasi'}
          </button>
        </footer>
      </form>
    </div>
  );
}