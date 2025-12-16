"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  User,
  Car,
  Calendar,
  CheckCircle,
  XCircle,
  ChevronDown, // Import icon untuk dropdown
} from "lucide-react";

export default function DetailReservationPage() {
  const params = useParams();
  const id = params.id; // dari folder [id]
  const router = useRouter();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // state untuk form edit
  const [status, setStatus] = useState("");
  // State adminNote dihapus karena UI-nya dihapus
  const [saving, setSaving] = useState(false);

  // ==== FETCH DATA DETAIL RESERVASI ====
  useEffect(() => {
    if (!id) return;

    async function fetchData() {
      setLoading(true);
      setError(null);

      try {
        const url = `http://localhost:4000/api/admin/reservasi/${id}`;
        console.log("FETCH DETAIL RESERVASI:", url);

        const res = await fetch(url);

        console.log("Status response:", res.status);

        if (!res.ok) {
          const text = await res.text();
          console.log("Body error:", text);

          if (res.status === 404) {
            throw new Error("Data reservasi tidak ditemukan di database.");
          }
          throw new Error("Gagal mengambil data dari server.");
        }

        const raw = await res.json();
        console.log("Hasil JSON detail reservasi:", raw);

        const detail = raw.data ?? raw;

        setData(detail);

        // inisialisasi form status
        setStatus(detail.statusReservasi || "Waiting for Approval");
      } catch (err) {
        console.error("ERROR di fetch detail reservasi:", err);
        setError(err.message || "Terjadi kesalahan saat mengambil data.");
        setData(null);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  // ==== UPDATE HANYA STATUS KE BACKEND ====
  const handleSave = async () => {
    if (!id) return;

    try {
      setSaving(true);

      const res = await fetch(
        `http://localhost:4000/api/admin/reservasi/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            statusReservasi: status, // HANYA status yang dikirim
          }),
        }
      );

      if (!res.ok) {
        const text = await res.text();
        console.error("GAGAL UPDATE STATUS:", text);
        throw new Error("Gagal menyimpan perubahan status reservasi");
      }

      const updated = await res.json();
      console.log("DATA SETELAH UPDATE STATUS:", updated);

      // sinkronkan data di UI
      const detail = updated.data ?? updated;
      setData(detail);
      setStatus(detail.statusReservasi || status);

      alert("Status reservasi berhasil diperbarui ✅");
    } catch (err) {
      console.error(err);
      alert(err.message || "Terjadi kesalahan saat menyimpan status");
    } finally {
      setSaving(false);
    }
  };

  // ==== HELPERS FORMAT TANGGAL & JAM ====
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return "-";
    return timeString.toString().slice(0, 5); // "16:00:00" -> "16:00"
  };

  const getStatusColor = (s) => {
    const statusLower = s?.toLowerCase() || "";
    if (statusLower.includes("waiting"))
      return "bg-gray-100 text-gray-700 border-gray-200";
    if (statusLower.includes("approved"))
      return "bg-blue-100 text-blue-700 border-blue-200";
    if (statusLower.includes("cancel"))
      return "bg-red-100 text-red-700 border-red-200";
    if (statusLower.includes("reschedule"))
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    return "bg-gray-100 text-gray-700 border-gray-200";
  };

  // ==== LOADING STATE ====
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-500">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-600 mb-4"></div>
        <p>Memuat data reservasi...</p>
      </div>
    );
  }

  // ==== ERROR STATE ====
  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 text-center max-w-md">
          <XCircle size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            Terjadi Kesalahan
          </h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <button
            onClick={() => router.back()}
            className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg font-medium"
          >
            Kembali
          </button>
        </div>
      </div>
    );
  }

  // ==== MAIN UI ====
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800 pb-10">
      {/* HEADER */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center gap-4">
          <Link
            href="/admin/reservasi"
            className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors text-sm font-medium"
          >
            <ArrowLeft size={18} />
            Kembali ke Daftar Reservasi
          </Link>
          <div className="h-6 w-px bg-gray-300 mx-2 hidden md:block"></div>
          <h1 className="text-lg md:text-xl font-bold text-gray-900">
            Detail Reservasi{" "}
            <span className="text-red-600">#{data.idReservasi}</span>
          </h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* ROW 1: CUSTOMER & KENDARAAN */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* CARD CUSTOMER */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                <User size={20} />
              </div>
              <h2 className="text-base font-bold text-gray-800">
                Data Customer
              </h2>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                  Nama Lengkap
                </label>
                <p className="text-sm font-bold text-gray-900">
                  {data.namaCustomer || "Guest / Umum"}
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                  Nomor HP
                </label>
                <p className="text-sm font-medium text-gray-900 font-mono tracking-wide">
                  {data.noTlpCustomer || "-"}
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                  Alamat
                </label>
                <p className="text-sm font-medium text-gray-900 leading-relaxed">
                  {data.alamatCustomer || (
                    <span className="text-gray-400 italic">
                      Alamat tidak dicantumkan
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* CARD KENDARAAN */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center text-green-600">
                <Car size={20} />
              </div>
              <h2 className="text-base font-bold text-gray-800">
                Data Kendaraan
              </h2>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                  Plat Nomor
                </label>
                <div className="inline-block px-3 py-1.5 bg-gray-50 rounded border border-gray-200 font-bold text-gray-900 text-sm">
                  {data.platMobil}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                  Merek & Tipe Mobil
                </label>
                <p className="text-sm font-bold text-gray-900">
                  {data.merkMobil} {data.tipeMobil}{" "}
                  {data.tahunProduksi ? `(${data.tahunProduksi})` : ""}
                </p>
                {!data.merkMobil && (
                  <p className="text-gray-400 italic text-sm">
                    Data mobil belum lengkap.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ROW 2: DETAIL RESERVASI & STATUS */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600">
              <Calendar size={20} />
            </div>
            <h2 className="text-base font-bold text-gray-800">
              Detail Reservasi
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Kolom Kiri */}
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-2">
                  Layanan yang Dipilih
                </label>
                <div className="flex flex-wrap gap-2">
                  {data.catatanTambahan ? (
                    data.catatanTambahan.split(",").map((item, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold border border-blue-100"
                      >
                        {item.trim()}
                      </span>
                    ))
                  ) : (
                    <span className="px-3 py-1.5 bg-gray-50 text-gray-500 rounded-full text-xs font-semibold border border-gray-200">
                      Service Umum
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                  Tanggal & Waktu Reservasi
                </label>
                <p className="text-sm font-bold text-gray-900 flex items-center gap-2">
                  {formatDate(data.tanggalReservasi)}, {formatTime(data.jamMulai)} WIB
                </p>
              </div>

               <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1">
                  Keluhan / Catatan Customer
                </label>
                <p className="text-sm text-gray-800 leading-relaxed bg-gray-50 p-3 rounded border border-gray-100 italic">
                  "
                  {data.keluhan ||
                    data.catatanTambahan ||
                    "Tidak ada catatan khusus."}
                  "
                </p>
              </div>
            </div>

            {/* Kolom Kanan: Status & Save Action */}
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-2">
                  Ubah Status Reservasi
                </label>
                
                {/* DROPDOWN DENGAN ICON */}
                <div className="relative w-full">
                  <select
                    className={`appearance-none w-full px-4 py-2.5 rounded-lg text-sm font-bold uppercase border focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer pr-10 ${getStatusColor(
                      status
                    )}`}
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="Waiting for Approval">
                      Waiting For Approval
                    </option>
                    <option value="Approved">● Approved</option>
                    <option value="Cancelled">● Cancelled</option>
                    <option value="Reschedule">● Reschedule</option>
                  </select>
                  
                  {/* ICON DROPDOWN ABSOLUTE */}
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                    <ChevronDown size={18} />
                  </div>
                </div>

                {/* TOMBOL SIMPAN DIPINDAHKAN KE SINI */}
                <div className="mt-4">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className={`w-full py-2.5 rounded-lg text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2
                      ${
                        saving
                          ? "bg-blue-300 cursor-not-allowed text-white"
                          : "bg-blue-600 hover:bg-blue-700 text-white"
                      }`}
                  >
                    <CheckCircle size={16} />
                    {saving ? "Menyimpan..." : "Simpan Perubahan Status"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}