"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation"; 
import { ArrowLeft, Info, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const router = useRouter(); 

  
  const [formData, setFormData] = useState({
    emailCustomer: "",
    passwordCustomer: "",
  });

 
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
      // Ganti IP jika IP komputer Anda berubah
      // http://10.41.48.139:4000/api/auth/login
      const res = await fetch('https://unrespected-toweringly-jayleen.ngrok-free.dev/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        // Jika server mengembalikan error (cth: Email/Password salah)
        throw new Error(data.message || 'Terjadi kesalahan');
      }

      
      localStorage.setItem('automax_token', data.token);
      localStorage.setItem('automax_customer', JSON.stringify(data.customer));
      alert('Login berhasil!');
      router.push('/customer/dashboard'); // Arahkan ke dashboard

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      
      <header className="bg-slate-900 text-white p-4 flex justify-between items-center shadow-md sticky top-0">
        <Link href="/customer/dashboard" className="p-2">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-semibold text-lg">Login</h1>
        <button className="p-2">
          <Info size={20} />
        </button>
      </header>

      {/* Bungkus 'main' dan 'footer' dengan <form> */}
      <form onSubmit={handleSubmit}>
        <main className="p-6 flex-grow">
          
          <div className="bg-white p-1.5 rounded-lg flex shadow-sm border border-gray-200">
            <Link
              href="/customer/login" // (Folder Anda mungkin /customer/login)
              className="w-1/2 text-center py-2 rounded-md bg-red-600 text-white font-semibold shadow"
            >
              Login
            </Link>
            <Link
              href="/customer/signup" // (Folder Anda mungkin /customer/signup)
              className="w-1/2 text-center py-2 rounded-md text-gray-500 font-semibold"
            >
              Sign up
            </Link>
          </div>

          <div className="mt-8 space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="emailCustomer" // Ganti ID
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Email
              </label>
              <input
                type="email"
                id="emailCustomer" // Ganti ID
                placeholder="Masukkan Email Anda"
                className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                onChange={handleChange}
                value={formData.emailCustomer}
                required
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="passwordCustomer" // Ganti ID
                className="block text-sm font-medium text-black mb-1" // (text-gray-700)
              >
                Password
              </label>
              <div className="relative">
                <input
                  type={passwordVisible ? "text" : "password"}
                  id="passwordCustomer" // Ganti ID
                  placeholder="Masukkan Password Anda"
                  className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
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

            <div className="text-right">
              <Link
                href="/forgot-password"
                className="text-sm text-red-600 hover:underline"
              >
                Forget password?
              </Link>
            </div>
          </div>
        </main>

        <footer className="p-6 pt-0">
          {/* Tampilkan pesan error jika ada */}
          {error && <p className="text-red-600 text-sm text-center mb-2">{error}</p>}
          
          <button
            type="submit" // Type 'submit' agar terhubung ke <form onSubmit>
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold shadow-lg hover:bg-red-700 transition-colors disabled:bg-gray-400"
            disabled={loading} // Disable tombol saat loading
          >
            {loading ? 'Loading...' : 'Login'}
          </button>
          
          <p className="text-center text-xs text-gray-500 my-4">Atau</p>

          <p className="text-center text-sm text-gray-600">
            Belum punya akun?{" "}
            <Link
              href="/customer/signup" // (Folder Anda mungkin /customer/signup)
              className="font-semibold text-red-600 hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </footer>
      </form>
    </div>
  );
}