"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Info, Plus, Car, Trash2, Save, XCircle } from "lucide-react";

export default function EditProfilPage() {
  const router = useRouter();
  
  // State untuk data read-only (dari localStorage)
  const [customer, setCustomer] = useState(null);
  
  // State untuk data di form yang bisa diedit
  const [formData, setFormData] = useState({
    alamatCustomer: "",
    noTlpCustomer: "",
    emailCustomer: "",
  });

  // State untuk daftar mobil
  const [mobilList, setMobilList] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [loadingDelete, setLoadingDelete] = useState(false);


  useEffect(() => {
    // Ambil data customer dari localStorage
    const customerDataString = localStorage.getItem('automax_customer');
    if (!customerDataString) {
      // Jika tidak ada data, tendang ke halaman login
      router.push('/login');
      return;
    }
    
    const customerData = JSON.parse(customerDataString);
    setCustomer(customerData);
    
    // Isi form dengan data yang ada
    setFormData({
      alamatCustomer: customerData.alamatCustomer || "", // (Asumsi properti ini ada)
      noTlpCustomer: customerData.noTlpCustomer || "",  // (Asumsi properti ini ada)
      emailCustomer: customerData.emailCustomer || "",
    });

    // Ambil daftar mobil customer dari backend
    fetchMobil(customerData.idCustomer);

  }, [router]);

  // --- 2. Fungsi untuk Fetch Daftar Mobil ---
  const fetchMobil = async (idCustomer) => {
    try {
      const urlToFetch = `https://unrespected-toweringly-jayleen.ngrok-free.dev/api/customers/mobil/${idCustomer}`;
      console.log("FETCHING MOBIL FROM:", urlToFetch); 

      const res = await fetch(urlToFetch, {
        method: 'GET',
        headers: {
          // 🔽 TAMBAHKAN HEADER INI 🔽
          'ngrok-skip-browser-warning': 'true' 
        }
      });
      
      if (!res.ok) { // Tambahkan cek ini untuk keamanan
        throw new Error(`Gagal mengambil data, status: ${res.status}`);
      }

      const data = await res.json(); // Sekarang ini akan berhasil
      setMobilList(data); 

    } catch (err) {
      console.error('Error di fetchMobil:', err); // Debug lebih baik
      setError(err.message);
    }
  };

  // --- 3. Handler untuk Input Form ---
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  // --- 4. Handler untuk Simpan Perubahan ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // GANTI DENGAN URL NGROK ANDA
      const res = await fetch(`https://unrespected-toweringly-jayleen.ngrok-free.dev/api/customers/update-profil/${customer.idCustomer}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Gagal menyimpan perubahan');
      }

      // Update data di localStorage
      const updatedCustomer = { ...customer, ...formData };
      localStorage.setItem('automax_customer', JSON.stringify(updatedCustomer));
      setCustomer(updatedCustomer); // Update state lokal

      alert('Profil berhasil diperbarui!');
      router.push('/customer/dashboard'); // Kembali ke dashboard

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

 const handleDeleteMobil = async (platMobil, namaMobil) => {
    const isConfirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus mobil ${namaMobil} (${platMobil})?`
    );

    if (!isConfirmed) {
      return;
    }

    setLoadingDelete(true);
    setError(null);

    try {
      const res = await fetch(`https://unrespected-toweringly-jayleen.ngrok-free.dev/api/customers/mobil/${platMobil}`, {
        method: 'DELETE',
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });

      // --- PERBAIKAN DI SINI ---
      // 1. Cek status 'ok' (sukses) TERLEBIH DAHULU
      if (!res.ok) {
        // 2. Jika GAGAL, coba baca error sebagai JSON
        //    (Ini untuk menangkap pesan seperti "Mobil tidak ditemukan")
        let errorData;
        try {
          errorData = await res.json();
        } catch (e) {
          // 3. Jika gagal baca JSON (karena error-nya HTML), 
          //    lempar error standar
          throw new Error(res.statusText || 'Gagal menghapus mobil.');
        }
        // 4. Jika SUKSES baca JSON, lempar pesan error dari backend
        throw new Error(errorData.message || 'Gagal menghapus mobil.');
      }

      // 5. Jika 'res.ok' adalah true (sukses), baru kita baca JSON
      //    (Backend Anda mengirim { message: "Mobil berhasil dihapus." })
      const data = await res.json();

      // 6. Update UI (tampilan)
      setMobilList(prevMobilList => 
        prevMobilList.filter(mobil => mobil.platMobil !== platMobil)
      );
      // --- AKHIR PERBAIKAN ---

    } catch (err) {
      // Sekarang ini akan menampilkan pesan error yang benar, 
      // bukan "Unexpected token"
      setError(err.message);
    } finally {
      setLoadingDelete(false);
    }
  };

  // --- Tampilan Loading ---
  if (!customer) {
    return <div className="min-h-screen bg-orange-50 flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-orange-50 font-sans">
      
      {/* Header Gelap */}
      <header className="bg-slate-900 text-white p-4 grid grid-cols-3 items-center shadow-md sticky top-0 z-10">
        <Link href="/customer/dashboard" className="p-2 justify-self-start">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-semibold text-lg text-center">Edit Profil</h1>
        <button className="p-2 justify-self-end">
          <Info size={20} />
        </button>
      </header>

      {/* Konten Utama */}
      <form onSubmit={handleSubmit}>

      <main className="p-6 space-y-6">

          {/* --- Informasi Akun --- */}
          <section className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Informasi Pribadi</h2>
            <div className="space-y-4">
              {/* Nama Lengkap (Read-Only) */}
              <div>
                <label htmlFor="nama_disabled" className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  id="nama_disabled"
                  value={customer.namaCustomer}
                  disabled
                  className="w-full p-3 border text-black bg-gray-100 border-gray-300 rounded-md shadow-sm"
                />
              </div>

              {/* Nomor Telepon */}
              <div>
                <label htmlFor="id_disabled" className="block text-sm font-medium text-gray-700 mb-1">
                  ID Customer
                </label>
                <input
                  type="text"
                  id="id_disabled"
                  value={customer.idCustomer}
                  disabled
                  className="w-full p-3 border text-black bg-gray-100 border-gray-300 rounded-md shadow-sm"
                />
              </div>

              {/* Tanggal Pembuatan Akun */}
              <div>
                <label htmlFor="tanggal_disabled" className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal Pembuatan Akun
                </label>
                <input
                  type="text"
                  id="tanggal_disabled"
                  value={customer.createdAt ? new Date(customer.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : 'Tidak tersedia'}
                  disabled
                  className="w-full p-3 border text-black bg-gray-100 border-gray-300 rounded-md shadow-sm"
                />
              </div>
            </div>
          </section>
          

          {/* --- Informasi Pribadi --- */}
          
          <section className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Informasi Pribadi</h2>
            <div className="space-y-4">
              {/* Alamat */}
              <div>
                <label htmlFor="alamatCustomer" className="block text-sm font-medium text-gray-700 mb-1">
                  Alamat
                </label>
                <textarea
                  id="alamatCustomer"
                  rows={3}
                  value={formData.alamatCustomer}
                  onChange={handleChange}
                  placeholder="Jl. Sudirman No. 123..."
                  className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                />
              </div>

              {/* Nomor Telepon */}
              <div>
                <label htmlFor="noTlpCustomer" className="block text-sm font-medium text-gray-700 mb-1">
                  Nomor Telepon
                </label>
                <input
                  type="tel" id="noTlpCustomer"
                  value={formData.noTlpCustomer}
                  onChange={handleChange}
                  placeholder="+62 812-3456-7890"
                  className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                />
              </div>

              {/* Email */}
              <div>
                <label htmlFor="emailCustomer" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email" id="emailCustomer"
                  value={formData.emailCustomer}
                  onChange={handleChange}
                  placeholder="ahmad.rizki@email.com"
                  className="w-full p-3 border text-black border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500"
                />
              </div>

              {/* Password (Hanya Link) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value="••••••••"
                    disabled
                    className="w-full p-3 border text-black bg-gray-100 border-gray-300 rounded-md shadow-sm"
                  />
                  <Link
                    href="/customer/edit-password" 
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-sm font-semibold text-red-600 hover:underline"
                  >
                    Ubah
                  </Link>
                </div>
              </div>

            </div>
          </section>

          {/* --- Kendaraan --- */}
          <section className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">

            <div className="flex justify-between items-center mb-3">

              <h2 className="text-lg font-semibold text-gray-800">Kendaraan</h2>

              <Link

                href={`/customer/add-mobil?id_customer=${customer.idCustomer}`} // Arahkan ke halaman tambah mobil

                className="bg-red-600 text-white px-3 py-1.5 rounded-md text-sm font-semibold flex items-center gap-1 shadow-sm hover:bg-red-700"

              >

                <Plus size={16} />

                Tambah

              </Link>

            </div>
            <p className="text-xs text-gray-500 mb-4 -mt-3">Daftar kendaraan terdaftar</p>
            <div className="space-y-3">

              {mobilList.length > 0 ? (

                mobilList.map((mobil) => (

                  <div key={mobil.platMobil} className="flex items-center justify-between p-3 border rounded-lg">
              
              {/* 1. BUNGKUS IKON MOBIL DAN TEKS DALAM SATU DIV */}
              <div className="flex items-center gap-3">
                <Car size={24} className="text-red-600 flex-shrink-0" />
                {/* Hapus "flex-grow" dari div ini */}
                <div>
                  <p className="font-semibold text-black">{mobil.namaMobil}</p>
                  <p className="text-xs text-gray-500">
                    {mobil.platMobil} • {mobil.tahunProduksi}
                  </p>
                </div>
              </div>

              {/* 2. TOMBOL HAPUS (SEKARANG MENJADI ITEM KEDUA DARI justify-between) */}
              <button 
                type="button" 
                // TAMBAHAN: flex-shrink-0 agar tombol tidak "gepeng" di layar sempit
                className="text-gray-400 hover:text-red-600 flex-shrink-0"
                onClick={() => handleDeleteMobil(mobil.platMobil, mobil.namaMobil)}
                disabled={loadingDelete}
              >
                <Trash2 size={18} />
              </button>
            </div>

                ))

              ) : (

                <p className="text-sm text-gray-500 text-center py-4">Belum ada data mobil.</p>

              )}

            </div>

          </section>


        </main>

        {/* Footer Tombol Aksi */}
        <footer className="p-6 pt-0 space-y-3 sticky bottom-0 bg-orange-50 border-t border-gray-200">
          {error && <p className="text-red-600 text-sm text-center mb-2">{error}</p>}
          
          <Link
            href="/customer/dashboard"
            className="w-full text-center block bg-white text-gray-700 py-3 rounded-lg font-semibold shadow-md border border-gray-300 hover:bg-gray-100 transition-colors"
          >
            Batalkan
          </Link>

          <button
            type="submit"
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold shadow-lg hover:bg-red-700 transition-colors disabled:bg-gray-400"
            
            disabled={loading || loadingDelete} 
          >
            {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </footer>
      </form>

    </div>
  );
}