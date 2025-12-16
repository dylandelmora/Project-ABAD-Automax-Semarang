"use client";
import { useState } from "react";
// import Link from "next/link"; // Uncomment di project Next.js asli
// import { useRouter } from "next/navigation"; // Uncomment di project Next.js asli
import { ArrowLeft, Info, Eye, EyeOff } from "lucide-react";

// --- MOCK UNTUK PREVIEW (HAPUS BAGIAN INI DI PROJECT ASLI) ---
const Link = ({ href, children, className }) => (
  <a href={href} className={className}>{children}</a>
);
const useRouter = () => ({
  push: (url) => { window.location.href = url }
});
// -------------------------------------------------------------

// GANTI URL INI SESUAI ALAMAT BACKEND ANDA
// Jika tes di HP, gunakan URL Ngrok atau IP Address Laptop (http://192.168.x.x:4000)
// Jangan gunakan localhost jika akses dari HP
const API_BASE_URL = 'https://unrespected-toweringly-jayleen.ngrok-free.dev'; 
// const API_BASE_URL = 'http://localhost:4000'; // Gunakan ini hanya jika tes di Laptop yang sama

export default function SignUpPage() {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const router = useRouter(); 

  // State untuk menyimpan data form
  const [formData, setFormData] = useState({
    namaCustomer: "",
    noTlpCustomer: "",
    alamatCustomer: "",
    emailCustomer: "",
    passwordCustomer: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setLoading(true);
    setError(null);

    try {
      console.log("Mengirim data ke:", `${API_BASE_URL}/api/auth/register`); // Debugging URL

      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      // Cek apakah response berupa JSON
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server tidak merespon dengan JSON. Cek URL API atau koneksi internet.");
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Terjadi kesalahan pada server');
      }

      // --- LOGIC BARU: MENANGANI MERGE ACCOUNT ---
      if (data.isMerge) {
          // KASUS 1: Akun Walk-in (Data Lama Ditemukan)
          alert(data.message); 
          
          // Redirect ke Login karena data mobil sudah ada
          router.push('/customer/login'); 
      } else {
          // KASUS 2: Customer Baru Murni
          alert('Registrasi berhasil! Silakan lengkapi data kendaraan Anda.');
          // Arahkan ke form tambah mobil
          router.push(`/customer/add-mobil?id_customer=${data.idCustomer}`);
      }

    } catch (err) {
      console.error("Error Sign Up:", err);
      // Pesan error lebih ramah user
      setError(err.message === "Failed to fetch" 
        ? "Gagal menghubungi server. Pastikan koneksi internet lancar dan URL API benar." 
        : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 flex flex-col font-sans">
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0">
        <Link href="/customer/login" className="p-2">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-semibold text-lg">Sign Up</h1>
        <button className="p-2">
          <Info size={20} />
        </button>
      </header>

      <form onSubmit={handleSubmit}>
        <main className="p-6 flex-grow">
          <div className="bg-white p-1.5 rounded-lg flex shadow-sm border border-gray-200">
            <Link href="/customer/login" className="w-1/2 text-center py-2 rounded-md text-gray-500 font-semibold">
              Login
            </Link>
            <Link href="/customer/signup" className="w-1/2 text-center py-2 rounded-md bg-red-600 text-white font-semibold shadow">
              Sign up
            </Link>
          </div>

          <div className="mt-8 space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="emailCustomer" className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                id="emailCustomer"
                placeholder="email@contoh.com"
                className="w-full p-3 border border-gray-300 text-black rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                onChange={handleChange}
                value={formData.emailCustomer}
                required
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="passwordCustomer" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={passwordVisible ? "text" : "password"}
                  id="passwordCustomer"
                  placeholder="••••••••"
                  className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 text-black focus:border-red-500"
                  onChange={handleChange}
                  value={formData.passwordCustomer}
                  required
                />
                <button
                  type="button"
                  onClick={() => setPasswordVisible(!passwordVisible)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400"
                >
                  {passwordVisible ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
            
            {/* Nama Lengkap */}
            <div>
              <label htmlFor="namaCustomer" className="block text-sm font-medium text-gray-700 mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                id="namaCustomer"
                placeholder="Nama Anda"
                className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 text-black focus:border-red-500"
                onChange={handleChange}
                value={formData.namaCustomer}
                required
              />
            </div>

            {/* Nomor Telepon */}
            <div>
              <label htmlFor="noTlpCustomer" className="block text-sm font-medium text-gray-700 mb-1">
                Nomor Telepon
              </label>
              <input
                type="tel"
                id="noTlpCustomer"
                placeholder="08xxxxxxxxxx"
                className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-black"
                onChange={handleChange}
                value={formData.noTlpCustomer}
                required 
              />
            </div>

            {/* Alamat */}
            <div>
              <label htmlFor="alamatCustomer" className="block text-sm font-medium text-gray-700 mb-1">
                Alamat
              </label>
              <input
                type="text"
                id="alamatCustomer"
                placeholder="Alamat lengkap Anda"
                className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-black"
                onChange={handleChange}
                value={formData.alamatCustomer}
              />
            </div>
          </div>
        </main>

        <footer className="p-6 pt-0">
          {error && <p className="text-red-600 text-sm text-center mb-2">{error}</p>}
          
          <button
            type="submit"
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold shadow-lg hover:bg-red-700 transition-colors disabled:bg-gray-400"
            disabled={loading}
          >
            {loading ? 'Mendaftar...' : 'Sign Up'}
          </button>
          
          <p className="text-center text-xs text-gray-500 my-4">Or</p>
          <p className="text-center text-sm text-gray-600">
            Sudah punya akun?{" "}
            <Link href="/customer/login" className="font-semibold text-red-600 hover:underline">
              Sign In
            </Link>
          </p>
        </footer>
      </form>
    </div>
  );
}