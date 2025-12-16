"use client";
import { useState } from "react";
import { useRouter } from "next/navigation"; // PENTING: Pakai ini untuk redirect
import { Settings, Zap, Disc, Fuel, Lightbulb, CloudRain, Loader2 } from "lucide-react";

export default function AdminLogin() {
  const router = useRouter(); // Inisialisasi router
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");

    try {
      // 1. Tembak API Login Staff yang sudah kita buat
      const response = await fetch("http://localhost:4000/api/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emailStaff: email,
          passwordStaff: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login gagal");
      }

      // 2. SUKSES LOGIN -> Simpan Data ke LocalStorage
      if (typeof window !== "undefined") {
        localStorage.setItem("automax_staff_token", data.token);
        // Simpan data staff lengkap (nama, posisi, dll)
        localStorage.setItem("automax_staff_user", JSON.stringify(data.staff));
      }

      alert(`Login Berhasil! Selamat datang, ${data.staff.namaStaff}`);

      // 3. REDIRECT KE DASHBOARD
      router.push("/admin/dashboard");

    } catch (error) {
      console.error("Error Login:", error);
      setErrorMsg(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Render
  return (
    <div className="relative min-h-screen w-full overflow-hidden font-sans bg-gray-900 text-white">
      
      {/* --- BACKGROUND --- */}
      <div className="absolute inset-0 z-0">
        {/* Mengganti next/image dengan img standar agar kompatibel di previewer ini */}
        <img
          src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729302/garage_gyg2yf.jpg"
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover brightness-[0.4]"
        />
      </div>

      {/* --- DEKORASI MERAH KIRI --- */}
      <div className="absolute top-10 left-0 flex flex-col gap-3 z-10">
        <div className="h-4 w-48 bg-red-600 rounded-r-full shadow-md" />
        <div className="h-4 w-32 bg-red-600 rounded-r-full shadow-md" />
        <div className="h-2 w-56 bg-red-600 rounded-r-full shadow-md" />
      </div>

      {/* --- IKON KANAN --- */}
      <div className="absolute top-8 right-8 flex flex-col gap-6 z-10 items-center hidden md:flex">
        {[Disc, Settings, CloudRain, Zap, Fuel, Lightbulb].map((Icon, idx) => (
          <div key={idx} className="p-2 rounded-full border-2 border-red-500 text-red-500 bg-white/10 backdrop-blur-sm">
            <Icon size={24} />
          </div>
        ))}
      </div>

      {/* --- FORM LOGIN --- */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
        
        {/* Logo & Judul */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-2">
             {/* Mengganti next/image dengan img standar */}
             <img 
               src="https://res.cloudinary.com/dfpf9tibm/image/upload/v1761729378/Logo_Automax-removebg-preview_1_bnf9gq.png"
               alt="Logo"
               className="object-contain w-[120px] h-[60px]"
             />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-red-600 drop-shadow-lg">
            Automax
          </h1>
          <p className="text-xl md:text-2xl font-bold text-red-600 tracking-[0.2em] lowercase mt-[-5px]">
            administrator
          </p>
        </div>

        {/* Card Form */}
        <div className="w-full max-w-md bg-black/60 backdrop-blur-md rounded-3xl p-8 md:p-10 shadow-2xl border border-white/10">
          
          {/* Pesan Error */}
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-200 text-sm text-center">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-white text-lg font-bold mb-2 ml-1">Email Staff</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-gray-200 text-gray-900 focus:outline-none focus:ring-4 focus:ring-red-600 transition-all"
                placeholder="staff@automax.com"
                required
              />
            </div>
            <div>
              <label className="block text-white text-lg font-bold mb-2 ml-1">Kata Sandi</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-gray-200 text-gray-900 focus:outline-none focus:ring-4 focus:ring-red-600 transition-all"
                placeholder="••••••••"
                required
              />
            </div>
            
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl text-lg transition-transform hover:scale-[1.02] active:scale-95 mt-4 shadow-lg disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  MEMPROSES...
                </>
              ) : (
                "MASUK"
              )}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}