    "use client";
import Image from "next/image";
import Link from "next/link";
import { 
  ArrowLeft, 
  Info, 
  Goal, // Untuk Visi
  Rocket, // Untuk Misi
  Award, // Untuk Penghargaan
  Phone, 
  Clock,
  User // Untuk Andre Mahendra
} from "lucide-react";
import { BsInstagram } from "react-icons/bs";
import { FaWhatsapp } from "react-icons/fa";

// --- Ganti dengan URL Cloudinary Anda ---
const imageUrls = {
  team: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729498/garage_team_2_cwg1ez.png",
  isoCert: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761801546/ISO_fajcq2.png", 
  bestWorkshopCert: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761801539/Penghargaan_lidrth.png",
  map: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729291/map_nbfppb.png" 
};
// ----------------------------------------

export default function TentangKamiPage() {
  return (
    <div className="font-sans bg-gray-100 text-gray-800">
      
      {/* Header Gelap */}
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0 z-10">
        <Link href="/customer/dashboard" className="p-2">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-semibold text-lg items-center justify-center">Tentang Kami</h1>
        <button className="p-2">
          <Info size={20} />
        </button>
      </header>

      {/* Konten Utama */}
      <main className="pb-6">
        
        {/* --- Bagian 1: Sejarah Kami --- */}
        <section className="bg-red-700 text-white p-5">
          <h2 className="text-xl font-semibold mb-2">Sejarah Kami</h2>
          <p className="text-sm leading-relaxed">
            Automax adalah bengkel terpercaya di Semarang dengan pengalaman lebih
            dari 10 tahun dalam industri otomotif. Kami berkomitmen memberikan
            layanan terbaik dengan teknologi modern dan tim mekanik bersertifikat.
          </p>
          <div className="mt-4 rounded-lg overflow-hidden shadow-lg">
            <Image
              src={imageUrls.team}
              alt="Tim Automax"
              width={400}
              height={200}
              className="w-full object-cover"
              unoptimized
            />
          </div>
        </section>

        {/* --- Bagian 2: Visi & Misi --- */}
        <section className="p-5 space-y-4">
          {/* Card Visi */}
          <div className="bg-red-600 text-white rounded-lg p-4 flex items-center gap-4 shadow-md">
            <Goal size={40} className="flex-shrink-0" />
            <div>
              <h3 className="text-lg font-semibold">Visi</h3>
              <p className="text-sm">
                Menjadi bengkel otomotif terbaik di Semarang yang berorientasi pada kepuasan pelanggan.
              </p>
            </div>
          </div>
          
          {/* Card Misi */}
          <div className="bg-white rounded-lg p-4 flex items-center gap-4 shadow-md">
            <Rocket size={40} className="flex-shrink-0 text-red-600" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Misi</h3>
              <p className="text-sm text-gray-700">
                Memberikan layanan cepat, aman, dan berkualitas dengan dukungan peralatan modern.
              </p>
            </div>
          </div>
        </section>
        
        {/* --- Bagian 3: Penghargaan --- */}
        <section className="p-5 pt-0 space-y-4">
          {/* Card ISO */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-4 flex items-center gap-3">
              <Award size={32} className="text-red-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900">ISO 9001:2015</h3>
                <p className="text-sm text-gray-600">Standar Manajemen Mutu</p>
              </div>
            </div>
          {/* 1. Bungkus <Image> dengan div yang punya padding */}
          <div className="px-4 pb-4"> 
            <Image
              src={imageUrls.isoCert}
              alt="Sertifikat ISO 9001:2015"
              width={400}
              height={250}
              className="w-full rounded-md object-cover" // w-full di sini tidak masalah krn sudah ada padding
              unoptimized
            />
          </div>
        </div>

          {/* Card Best Workshop */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-4 flex items-center gap-3">
              <Award size={32} className="text-red-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900">Best Workshop 2023</h3>
                <p className="text-sm text-gray-600">Penghargaan Kota Semarang</p>
              </div>
            </div>
          <div className="px-4 pb-4">
            <Image
              src={imageUrls.bestWorkshopCert}
              alt="Sertifikat Best Workshop 2023"
              width={400}
              height={250}
              className="w-full rounded-md object-cover"
              unoptimized
            />
          </div>
        </div>
        </section>

        
        <section className="p-5">
          <div className="bg-red-700 rounded-lg p-5 shadow-lg">
            <h2 className="text-xl font-semibold text-white mb-4">Hubungi Kami</h2>
            
            
            <div className="bg-white rounded-md p-3 flex items-center justify-center gap-3 shadow-sm mb-4">
            <Clock size={20} className="text-red-600" />
            <div>
                <p className="text-xs text-gray-600">Jam Operasional</p>
                <p className="font-semibold text-gray-900">09:00 - 17:00</p>
            </div>
            </div>

            {/* Info Kontak */}
            <div className="space-y-2 text-white mb-4">
              <div className="flex items-center gap-3">
                <Phone size={18} />
                <span className="text-sm">0822-2071-2712</span>
              </div>
              <div className="flex items-center gap-3">
                <BsInstagram size={18} />
                <span className="text-sm">@automax_semarang</span>
              </div>
              <div className="flex items-center gap-3">
                <User size={18} />
                <span className="text-sm">Andre Mahendra</span>
              </div>
            </div>
            
            {/* Peta */}
            <div className="rounded-md overflow-hidden shadow">
              <a
                href="https://www.google.com/maps/place/AUTOMAX/@-6.9725527,110.437208,17z/data=!3m1!4b1!4m6!3m5!1s0x2e70f34ca42012c1:0x88bc2607d1d89f62!8m2!3d-6.972558!4d110.4397829!16s%2Fg%2F11c76ml48w?entry=ttu&g_ep=EgoyMDI1MTAyNi4wIKXMDSoASAFQAw%3D%3D" 
                target="_blank"
                rel="noopener noreferrer"
              >
                <Image
                  src={imageUrls.map}
                  alt="Peta Lokasi"
                  width={400}
                  height={150}
                  className="w-full h-[150px] object-cover"
                  unoptimized
                />
              </a>
            </div>
            <p className="text-xs text-white mt-2 mb-4 leading-normal">
              Jl. Citarum Sel. II No.14-6, Bugangan, Kec. Semarang Tim., Kota Semarang, Jawa Tengah 50126
            </p>

            {/* Tombol WhatsApp */}
            <a
              href="https://wa.me/6282220712712" 
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-600 text-white w-full py-3 rounded-lg font-semibold block text-center flex items-center justify-center gap-2 shadow-md hover:bg-green-700"
            >
              <FaWhatsapp size={20} /> Hubungi via WhatsApp
            </a>

          </div>
        </section>
      </main>

    </div>
  );
}