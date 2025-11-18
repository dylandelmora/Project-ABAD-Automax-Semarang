"use client";
// --- 1. IMPORT SEMUA YANG DIPERLUKAN ---
import Image from "next/image";
import Link from "next/link";
// Tambahkan 'useEffect'
import { useState, useEffect } from "react";
// Tambahkan 'useRouter'
import { useRouter } from "next/navigation";
// Tambahkan 'LogOut' dari lucide-react
import { Menu, Clock, Phone, Award, X, LogOut } from "lucide-react"; 
import { BsInstagram } from "react-icons/bs";
import { FaWhatsapp } from "react-icons/fa";
import { BsFillGearFill, BsDropletFill } from "react-icons/bs";
import { IoCarSportSharp, IoFlashSharp } from "react-icons/io5";
import { FaTools, FaTruckPickup } from "react-icons/fa";
import { AiOutlineClockCircle } from "react-icons/ai";

// --- 2. DATA UNTUK LAYANAN ---
const services = [
  { 
    name: "Remap", 
    img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729304/Remap_fh0rvk.png", 
    time: "2 jam", 
    unoptimized: true,
    icon: <BsFillGearFill /> 
  },
  { 
    name: "Tune Up", 
    img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729295/Tune_Up_nck3pb.png", 
    time: "2-5 Jam", 
    unoptimized: true,
    icon: <IoCarSportSharp /> 
  },
  { 
    name: "Ganti Oli", 
    img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729284/Ganti_Oli_m3yfgp.png", 
    time: "1-2 Jam", 
    unoptimized: true,
    icon: <IoFlashSharp /> 
  },
  { 
    name: "Flushing Matic", 
    img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729288/Flush_Matic_e6jz2d.png", 
    time: "5-7 Jam", 
    unoptimized: true,
    icon: <BsDropletFill /> 
  },
  { 
    name: "Overhaul", 
    img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729294/Overhaul_bxv0ia.png", 
    time: "1-2 Hari", 
    unoptimized: true,
    icon: <FaTools /> 
  },
  { 
    name: "Diesel Modifikasi", 
    img: "https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729291/Diesel_Modifikasi_gheqvv.png", 
    time: "1 Hari", 
    unoptimized: true,
    icon: <FaTruckPickup /> 
    
  },
];

// --- 3. DATA UNTUK LINK SIDEBAR ---
const menuItems = [
  { name: "DASHBOARD", href: "/customer/dashboard" }, 
  { name: "RESERVASI", href: "/customer/reservasi" },
  { name: "LIST LAYANAN", href: "/customer/list-layanan" },
  { name: "SERVIS", href: "/customer/servis" },
  { name: "TENTANG KAMI", href: "/customer/tentang-kami" }
];

export default function CustomerDashboard() {
  
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  
  const [customer, setCustomer] = useState(null);
  const router = useRouter();

  // --- FUNGSI BARU: Cek localStorage saat halaman dimuat ---
  useEffect(() => {
    // Memastikan kode ini hanya berjalan di client (browser)
    const customerDataString = localStorage.getItem('automax_customer');
    if (customerDataString) {
      setCustomer(JSON.parse(customerDataString));
    }
  }, []); // [] berarti hanya berjalan sekali saat mount

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  // --- FUNGSI BARU: Handle Logout ---
  const handleLogout = () => {
    localStorage.removeItem('automax_token');
    localStorage.removeItem('automax_customer');
    setCustomer(null);
    setIsMenuOpen(false);
    router.push('/customer/login'); // Arahkan kembali ke login
  };

  return (
    <div className="font-sans bg-gray-50 text-gray-800 relative overflow-x-hidden">
      
      {/* --- 5. BACKDROP / OVERLAY --- */}
      <div
        onClick={toggleMenu}
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ${
          isMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      {/* --- 6. SIDEBAR MENU --- */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 bg-white shadow-xl z-50 transition-transform duration-300 ease-in-out flex flex-col
          ${isMenuOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="flex justify-end p-2">
          <button onClick={toggleMenu} className="p-2 rounded-md hover:bg-gray-100">
            <X size={24} />
          </button>
        </div>

        {/* --- BAGIAN BARU: Tampilkan nama jika sudah login --- */}
        {/* --- MODIFIKASI: Logo ditaruh di luar --- */}
      <div className="flex items-center gap-3 px-4 pb-2 border-b border-gray-100">
        
        {/* 1. Logo (Selalu Tampil) */}
        <Image 
          src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729378/Logo_Automax-removebg-preview_1_bnf9gq.png" 
          alt="Logo" 
          width={60} 
          height={30} 
          className="object-contain"
          unoptimized
        />
        
        {/* 2. Nama Customer (Kondisional) */}
        {customer ? (
          
          <Link 
            href="/customer/edit-profil" 
            onClick={toggleMenu}
            className="font-semibold text-gray-800 hover:text-red-600 transition-colors"
          >
            {customer.namaCustomer}
          </Link>
        ) : (
          // Jika belum, tampilkan placeholder nama
          <div className="w-32 h-5 bg-gray-200 rounded animate-pulse"></div>
        )}
      </div>

        {/* Navigasi Menu */}
        <nav className="grow pt-2">
          <ul>
            {menuItems.map((item) => (
              <li key={item.name} className="border-b border-gray-100">
                <Link
                  href={item.href}
                  onClick={toggleMenu} 
                  className="flex items-center gap-3 py-3 px-4 text-gray-700 font-medium text-sm"
                >
                  <span className="w-1 h-5 bg-red-600 rounded"></span>
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* --- BAGIAN BAWAH SIDEBAR (Kondisional) --- */}
        <div className="p-4 border-t border-gray-200">
          
          {customer ? (
            // --- TAMPILAN JIKA SUDAH LOGIN ---
            <button
              onClick={handleLogout}
              className="w-full bg-red-600 text-white text-sm font-bold py-2 px-3 rounded-md shadow-md hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
            >
              LOGOUT
              <LogOut size={16} />
            </button>
          ) : (
            // --- TAMPILAN JIKA BELUM LOGIN ---
            <Link
              href="/customer/login" // (Atau /customer/login)
              className="block w-full bg-red-600 text-white text-center font-bold py-3 rounded-lg shadow-md hover:bg-red-700 transition-colors"
            >
              Login
            </Link>
          )}

          {/* Logo & Alamat (Selalu Tampil) */}
          <div className="mt-6 flex flex-col items-center text-center">
            <Image
              src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729378/Logo_Automax-removebg-preview_1_bnf9gq.png"
              alt="Automax"
              width={100}
              height={60}
              className="object-contain"
            />
            <p className="text-xs text-gray-500 mt-2">
              Jl. Citarum Sel. II No.14-6,
              <br />
              Kota Semarang
            </p>
          </div>
        </div>
      </aside>

      {/* --- Navbar --- */}
      <header className="flex justify-between items-center bg-white shadow-sm p-4 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <Link href="/customer/dashboard" className="flex items-center gap-2">
            <Image src="/images/logo-automax.png" alt="Automax" width={60} height={40} />
          </Link>
        </div>
        <button
          onClick={toggleMenu}
          className="p-2 rounded-md hover:bg-gray-100"
        >
          <Menu size={24} />
        </button>
      </header>

      {/* --- Sisa Konten Halaman Anda --- */}
      
      {/* Hero Section */}
      <section className="relative">
        <Image
          src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729302/garage_gyg2yf.jpg"
          alt="Bengkel Automax"
          width={500}
          height={300}
          className="w-full h-48 object-cover"
          unoptimized
        />
        <div className="absolute bottom-3 left-4 text-white">
          <h2 className="text-lg font-semibold">Fasilitas Lengkap</h2>
          <p className="text-sm">Peralatan canggih untuk semua jenis kendaraan</p>
        </div>
      </section>

      {/* Tentang Automax */}
      <section className="bg-red-700 text-white p-5 text-sm leading-relaxed">
        <p>
          Automax adalah bengkel terpercaya di Semarang dengan pengalaman lebih
          dari 10 tahun dalam industri otomotif. Kami berkomitmen memberikan
          layanan terbaik dengan teknologi modern dan tim mekanik bersertifikat.
        </p>

        <div className="mt-4 rounded-md overflow-hidden">
          <Image
            src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729498/garage_team_2_cwg1ez.png" 
            alt="Tim Automax"
            width={400}
            height={200}
            className="w-full object-cover"
            unoptimized
          />
        </div>
      </section>

      {/* Penghargaan */}
      <section className="p-5">
        <h3 className="font-semibold mb-3 text-lg">Penghargaan Automax</h3>
        <div className="bg-white shadow-sm rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-3">
            <Award className="text-yellow-500" />
            <div>
              <p className="font-medium">Best Automotive Service 2023</p>
              <p className="text-sm text-gray-500">
                Indonesian Automotive Association
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Award className="text-blue-500" />
            <div>
              <p className="font-medium">ISO 9001:2015 Certified</p>
              <p className="text-sm text-gray-500">Quality Management System</p>
            </div>
          </div>
        </div>
      </section>

      {/* Layanan Kami */}
      <section className="p-5">
        <h3 className="font-semibold mb-3 text-lg">Layanan Kami</h3>
        <div className="grid grid-cols-2 gap-x-4 gap-y-5">
          {services.map((service, i) => (
            <div key={i}>
              <div className="relative rounded-lg overflow-hidden shadow-sm">
                <Image
                  src={service.img}
                  alt={service.name}
                  width={200}
                  height={150}
                  className="w-full h-28 object-cover"
                />
                <div className="absolute bottom-2 left-2 bg-white/90 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow">
                  <span className="text-red-600">{service.icon}</span>
                  <span>{service.name}</span>
                </div>
              </div>
              <div className="pt-2">
                <h4 className="font-semibold text-gray-800">{service.name}</h4>
                <div className="flex items-center gap-1.5 text-sm text-gray-500">
                  <AiOutlineClockCircle className="text-red-600" />
                  <span>{service.time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Instagram Feed */}
      <section className="p-5">
        <a
          href="https://www.instagram.com/automax_semarang"
          target="_blank"
          rel="noopener noreferrer"
          className="flex justify-between items-center mb-4"
        >
          <h3 className="font-semibold text-lg">
            Follow <span className="text-red-600">@automax_semarang</span>
          </h3>
          <BsInstagram size={24} className="text-gray-800" />
        </a>
        <div className="grid grid-cols-3 gap-2">
          <Image
            src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729279/feed1_fa5bii.png"
            alt="Feed 1"
            width={150}
            height={150}
            className="rounded-md w-full aspect-square object-cover"
            unoptimized
          />
          <Image
            src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729283/feed2_nwwfne.png"
            alt="Feed 2"
            width={150}
            height={150}
            className="rounded-md w-full aspect-square object-cover"
            unoptimized
          />
          <Image
            src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729296/feed3_mk8vqs.png"
            alt="Feed 3"
            width={150}
            height={150}
            className="rounded-md w-full aspect-square object-cover"
            unoptimized
          />
          <Image
            src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729281/feed4_uaf28k.png"
            alt="Feed 4"
            width={150}
            height={150}
            className="rounded-md w-full aspect-square object-cover"
            unoptimized
          />
          <Image
            src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729285/feed5_ariiiv.png"
            alt="Feed 5"
            width={150}
            height={150}
            className="rounded-md w-full aspect-square object-cover"
            unoptimized
          />
          <Image
            src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729295/feed6_uzsxst.png"
            alt="Feed 6"
            width={150}
            height={150}
            className="rounded-md w-full aspect-square object-cover"
            unoptimized
          />
        </div>
      </section>

      {/* Kontak */}
      <section className="p-5">
        <h3 className="font-semibold mb-3 text-lg">Hubungi Kami</h3>
        <div className="bg-white shadow-sm rounded-lg p-4 space-y-3">
          <a
            href="https://www.google.com/maps/place/AUTOMAX/@-6.9725527,110.437208,17z/data=!3m1!4b1!4m6!3m5!1s0x2e70f34ca42012c1:0x88bc2607d1d89f62!8m2!3d-6.972558!4d110.4397829!16s%2Fg%2F11c76ml48w?entry=ttu&g_ep=EgoyMDI1MTAyNi4wIKXMDSoASAFQAw%3D%3D"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              src="/images/map.png"
              alt="Map"
              width={400}
              height={150}
              className="w-full h-[150px] rounded-md object-cover"
            />
          </a>
          <p className="text-sm">
            Jl. Citarum Sel. II No.14-6, Bugangan, Kec. Semarang Tim., Kota
            Semarang, Jawa Tengah 50126
          </p>
          <div className="flex justify-between mt-3 text-sm">
            <div className="flex items-center gap-2">
              <Phone className="text-red-600" size={18} /> 0822-2071-2712
            </div>
            <div className="flex items-center gap-2">
              <Clock className="text-red-600" size={18} /> 09:00 - 17:00
            </div>
          </div>
        </div>
        <a
          href="https://wa.me/6282220712712"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-green-600 text-white w-full py-3 rounded-lg mt-4 font-semibold block text-center flex items-center justify-center gap-2"
        >
          <FaWhatsapp size={20} /> Hubungi via WhatsApp
        </a>
      </section>
    </div>
  );
}