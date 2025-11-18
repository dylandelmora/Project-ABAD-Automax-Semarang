"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react"; // Tambahkan useEffect jika diperlukan, tapi untuk overlay saja tidak perlu
import { ArrowLeft, Info } from "lucide-react";
// Import semua ikon yang kita perlukan
import { 
  BsFillGearFill, 
  BsDropletFill, 
  BsSpeedometer2, 
  BsTools 
} from "react-icons/bs";
import { 
  IoCarSportSharp, 
  IoFlashSharp 
} from "react-icons/io5";
import { 
  FaTools, 
  FaTruckPickup, 
  FaWrench, 
  FaOilCan, 
  FaFilter,
  FaCogs,
  FaBolt,
  FaPlus, // Ditambahkan untuk overlay
  FaSearch // Ditambahkan untuk overlay (meski tidak dipakai di sini)
} from "react-icons/fa";
import { AiOutlineClockCircle, AiFillCar } from "react-icons/ai";

// --- 1. DATA LAYANAN (Ganti URL Cloudinary) ---
const services = [
  { name: "Remap", img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729304/Remap_fh0rvk.png", time: "2 jam", icon: <BsFillGearFill /> },
  { name: "Tune Up", img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729295/Tune_Up_nck3pb.png", time: "2-5 Jam", icon: <IoCarSportSharp /> },
  { name: "Ganti Oli", img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729284/Ganti_Oli_m3yfgp.png", time: "1-2 Jam", icon: <IoFlashSharp /> },
  { name: "Flushing Matic", img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729288/Flush_Matic_e6jz2d.png", time: "5-7 Jam", icon: <BsDropletFill /> },
  { name: "Overhaul", img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729294/Overhaul_bxv0ia.png", time: "1-2 Hari", icon: <FaTools /> },
  { name: "Diesel Modifikasi", img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729291/Diesel_Modifikasi_gheqvv.png", time: "1 Hari", icon: <FaTruckPickup /> },
];

// --- 2. DATA BARU UNTUK KONTEN OVERLAY (Ganti URL Cloudinary) ---
const overlayData = {
  "Remap": { img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729304/Remap_fh0rvk.png", title: "Remap", description: "Optimalkan performa mobil Anda dengan layanan Remap. Kami menyetel ulang sistem elektronik kendaraan agar tenaga, respons gas, dan efisiensi bahan bakar meningkat tanpa mengubah komponen mesin." },
  "Tune Up": { img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729295/Tune_Up_nck3pb.png", title: "Tune Up", description: "Jaga performa mesin tetap prima dengan Tune Up. Kami melakukan pemeriksaan menyeluruh mulai dari busi, filter udara, injektor, hingga sistem pembakaran untuk memastikan mobil siap di segala kondisi." },
  "Ganti Oli": { img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729284/Ganti_Oli_m3yfgp.png", title: "Ganti Oli", description: "Layanan Ganti Oli cepat dan profesional untuk menjaga pelumasan mesin tetap optimal. Kami menggunakan oli berkualitas sesuai spesifikasi kendaraan Anda agar performa selalu maksimal." },
  "Flushing Matic": { img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729288/Flush_Matic_e6jz2d.png", title: "Flushing Matic", description: "Kembalikan kinerja transmisi otomatis dengan Flushing Matic. Proses ini membersihkan oli transmisi lama dan kotoran di dalam gearbox, sehingga perpindahan gigi menjadi lebih halus." },
  "Overhaul": { img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729294/Overhaul_bxv0ia.png", title: "Engine Overhaul", description: "Perbaikan menyeluruh pada mesin mobil untuk mengembalikan kondisi seperti baru. Kami membongkar, membersihkan, dan mengganti komponen penting agar mesin kembali bertenaga dan efisien." },
  "Diesel Modifikasi": { img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729291/Diesel_Modifikasi_gheqvv.png", title: "Diesel Modifikasi", description: "Tingkatkan performa dan efisiensi mesin diesel Anda dengan Modifikasi Diesel. Layanan mencakup remap, upgrade turbo, dan penyesuaian sistem bahan bakar sesuai kebutuhan kendaraan." },
};

// --- 3. DATA BARU UNTUK KELENGKAPAN ALAT ---
const alatList = [
  { groupTitle: "Remap", groupIcon: <BsFillGearFill />, tools: [ { name: "Dyno Test Bench", description: "Pengukuran performa mesin dengan presisi tinggi.", icon: <BsSpeedometer2 /> }, { name: "ECU Tuning Kit", description: "Alat profesional untuk memodifikasi tuning ECU.", icon: <FaCogs /> } ] },
  { groupTitle: "Tune Up", groupIcon: <IoCarSportSharp />, tools: [ { name: "OBD Scanner", description: "Sistem diagnosis komprehensif elektronik.", icon: <AiFillCar /> }, { name: "Engine Cleaner", description: "Mesin pembersih profesional untuk performa optimal.", icon: <FaTools /> }, { name: "Spark Tester", description: "Pengujian sistem pengapian untuk pembakaran sempurna.", icon: <FaBolt /> } ] },
  { groupTitle: "Ganti Oli", groupIcon: <IoFlashSharp />, tools: [ { name: "Oil Dispenser", description: "Sistem pengisian oli otomatis dengan volume presisi.", icon: <FaOilCan /> }, { name: "Filter Remover Tools", description: "Peralatan khusus membuka filter oli tanpa merusak.", icon: <FaFilter /> } ] },
  // (Tambahkan 'Flushing Matic', 'Engine Overhaul', 'Diesel Modifikasi' di sini jika perlu)
];

export default function ListLayananPage() {
  // --- STATE BARU UNTUK OVERLAY ---
  const [activeOverlay, setActiveOverlay] = useState(null); // null = tidak ada overlay aktif

  // --- FUNGSI BARU UNTUK OVERLAY ---
  const openOverlay = (serviceName) => {
    setActiveOverlay(serviceName);
  };

  const closeOverlay = () => {
    setActiveOverlay(null);
  };

  return (
    <div className="min-h-screen bg-orange-50 font-sans">
      {/* Header Gelap */}
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
        <Link href="/customer/dashboard" className="p-2">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-semibold text-lg">List Layanan</h1>
        <button className="p-2">
          <Info size={20} />
        </button>
      </header>

      {/* Konten Utama */}
      <main className="p-6 space-y-6">
        
        {/* --- Bagian 1: Grid Layanan --- */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-5">
          {services.map((service, i) => (
            <button 
              key={i} 
              onClick={() => openOverlay(service.name)} // Trigger overlay
              className="text-left focus:outline-none focus:ring-2 focus:ring-red-500 rounded-lg transition-transform duration-200 hover:scale-105" // Efek hover
            >
              <div className="relative rounded-lg overflow-hidden shadow-sm">
                <Image
                  src={service.img}
                  alt={service.name}
                  width={200}
                  height={150}
                  className="w-full h-28 object-cover"
                  unoptimized 
                />
                <div className="absolute bottom-2 left-2 bg-white/90 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow text-black">
                  <span className="text-red-600">{service.icon}</span>
                  <span>{service.name}</span>
                </div>
              </div>
              <div className="pt-2">
                <h4 className="font-semibold text-black">{service.name}</h4>
                <div className="flex items-center gap-1.5 text-sm text-gray-500">
                  <AiOutlineClockCircle className="text-red-600" />
                  <span>{service.time}</span>
                </div>
              </div>
            </button> 
          ))}
        </div>

        {/* Garis Pemisah */}
        <hr className="border-gray-300" />

        {/* --- Bagian 2: Kelengkapan Alat --- */}
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Kelengkapan Alat
          </h2>

          <div className="space-y-5">
            {alatList.map((group) => (
              <div key={group.groupTitle}>
                <h3 className="flex items-center gap-2 text-lg font-bold text-gray-800 mb-2">
                  <span className="text-red-600">{group.groupIcon}</span>
                  {group.groupTitle}
                </h3>
                
                <div className="space-y-3">
                  {group.tools.map((tool) => (
                    <div 
                      key={tool.name} 
                      className="bg-white rounded-lg shadow-sm border border-gray-200 flex items-start gap-4 p-4"
                    >
                      <span className="text-red-600 pt-1 text-xl"> {/* Ukuran ikon */}
                        {tool.icon}
                      </span>
                      <div>
                        <h4 className="font-semibold text-gray-900">
                          {tool.name}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {tool.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* --- KOMPONEN OVERLAY --- */}
      {/* Muncul hanya jika activeOverlay tidak null */}
      {activeOverlay && overlayData[activeOverlay] && (
        <div 
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 transition-opacity duration-300 animate-fade-in"
          onClick={closeOverlay} // Menutup overlay jika backdrop diklik
        >
          {/* Konten Overlay */}
          <div 
            className="bg-white rounded-lg shadow-xl w-full max-w-sm overflow-hidden relative transition-transform duration-300 animate-slide-up" 
            onClick={(e) => e.stopPropagation()} // Mencegah klik di konten menutup overlay
          >
            <Image 
              src={overlayData[activeOverlay].img} 
              alt={overlayData[activeOverlay].title}
              width={400} 
              height={200} 
              className="w-full h-40 object-cover" 
              unoptimized 
            />
            <div className="p-5 space-y-3"> {/* Padding lebih besar */}
              <h3 className="text-xl font-semibold text-gray-800"> {/* Ukuran font lebih besar */}
                {overlayData[activeOverlay].title}
              </h3>
              <p className="text-base text-gray-600 leading-relaxed"> {/* Ukuran font lebih besar */}
                {overlayData[activeOverlay].description}
              </p>
              <button
                onClick={closeOverlay}
                className="w-full bg-red-600 text-white py-2.5 rounded-md font-semibold hover:bg-red-700 transition-colors mt-4 text-base" // Ukuran tombol & font
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
      {/* --- BATAS KOMPONEN OVERLAY --- */}

    </div>
  );
}

// Tambahkan animasi sederhana di globals.css Anda jika belum ada:
/*
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}
.animate-slide-up {
  animation: slideUp 0.3s ease-out forwards;
}
*/