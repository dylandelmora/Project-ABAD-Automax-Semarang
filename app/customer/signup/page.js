"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation"; // Import useRouter
import { ArrowLeft, Info, Eye, EyeOff } from "lucide-react";

export default function SignUpPage() {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const router = useRouter(); // Inisialisasi router

  // State untuk menyimpan data form
  const [formData, setFormData] = useState({
    namaCustomer: "",
    noTlpCustomer: "",
    alamatCustomer: "",
    emailCustomer: "",
    passwordCustomer: "",
  });

  // State untuk loading dan error
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fungsi untuk menangani perubahan input
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value, // Gunakan 'id' untuk mencocokkan state
    });
  };

  // Fungsi untuk menangani submit form
  const handleSubmit = async (e) => {
    e.preventDefault(); 
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('https://unrespected-toweringly-jayleen.ngrok-free.dev/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        // Jika server mengembalikan error (cth: email sudah ada)
        throw new Error(data.message || 'Terjadi kesalahan');
      }

      // Registrasi berhasil
      alert('Registrasi berhasil! Silakan login.');
      router.push(`/customer/add-mobil?id_customer=${data.idCustomer}`);

    } catch (err) {
      setError(err.message);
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

      {/* Bungkus 'main' dan 'footer' dengan <form> */}
      <form onSubmit={handleSubmit}>
        <main className="p-6 flex-grow">
          <div className="bg-white p-1.5 rounded-lg flex shadow-sm border border-gray-200">
            <Link href="/customer/login" className="w-1/2 text-center py-2 rounded-md text-gray-500 font-semibold">
              Login
            </Link>
            <Link href="/signup" className="w-1/2 text-center py-2 rounded-md bg-red-600 text-white font-semibold shadow">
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
                id="emailCustomer" // Ubah ID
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
                  id="passwordCustomer" // Ubah ID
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
                id="namaCustomer" // Ubah ID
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
                id="noTlpCustomer" // Ubah ID
                placeholder="08xxxxxxxxxx"
                className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-black"
                onChange={handleChange}
                value={formData.noTlpCustomer}
              />
            </div>

            {/* Alamat */}
            <div>
              <label htmlFor="alamatCustomer" className="block text-sm font-medium text-gray-700 mb-1">
                Alamat
              </label>
              <input
                type="text"
                id="alamatCustomer" // Ubah ID
                placeholder="Alamat lengkap Anda"
                className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-black"
                onChange={handleChange}
                value={formData.alamatCustomer}
              />
            </div>
          </div>
        </main>

        <footer className="p-6 pt-0">
          {/* Tampilkan pesan error jika ada */}
          {error && <p className="text-red-600 text-sm text-center mb-2">{error}</p>}
          
          <button
            type="submit" // Ubah type menjadi "submit"
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold shadow-lg hover:bg-red-700 transition-colors disabled:bg-gray-400"
            disabled={loading} // Disable tombol saat loading
          >
            {loading ? 'Mendaftar...' : 'Next'}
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