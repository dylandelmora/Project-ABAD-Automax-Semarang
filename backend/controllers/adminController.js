import db from '../config/db.js'; 

export const getDashboardData = async (req, res) => {
  try {
    const connection = await db.getConnection();

    // 1. Statistik (Tetap sama)
    const [stats] = await connection.query(`
      SELECT 
        (SELECT COUNT(*) FROM Reservasi WHERE statusReservasi = 'Waiting For Approval') as totalPending,
        (SELECT COUNT(*) FROM Servis WHERE statusServis = 'Dikerjakan') as totalProses,
        (SELECT COUNT(*) FROM Servis WHERE statusServis = 'Selesai') as totalSelesai,
        (SELECT COUNT(*) FROM Customer) as totalCustomer
    `);

    // 2. Reservasi Terbaru (Ambil Jam Mulai & Tanggal)
    const [reservasiRows] = await connection.query(`
      SELECT r.idReservasi, r.tanggalReservasi, r.jamMulai, r.statusReservasi, m.platMobil
      FROM Reservasi r
      JOIN Mobil m ON r.platMobil = m.platMobil
      ORDER BY r.createdAt DESC LIMIT 10
    `);

    // 3. Servis Terbaru (REVISI BESAR: Ambil detail layanan lengkap)
    // Kita ambil header servis dulu
    const [servisRows] = await connection.query(`
      SELECT s.idServis, s.tanggalMasuk, s.tanggalSelesai, s.statusServis, m.platMobil
      FROM Servis s
      JOIN Reservasi r ON s.idReservasi = r.idReservasi
      JOIN Mobil m ON r.platMobil = m.platMobil
      ORDER BY s.tanggalMasuk DESC LIMIT 6
    `);

    // Ambil detail layanan untuk 5 servis tersebut
    // Agar tidak "Multi Layanan", kita loop satu per satu
    const servisWithLayanan = await Promise.all(servisRows.map(async (servis) => {
        const [layananRows] = await connection.query(`
            SELECT l.namaLayanan 
            FROM DetailServisLayanan dsl
            JOIN Layanan l ON dsl.idLayanan = l.idLayanan
            WHERE dsl.idServis = ?
        `, [servis.idServis]);

        return {
            ...servis,
            listLayanan: layananRows.map(l => l.namaLayanan) // Array string ['Ganti Oli', 'Tune Up']
        };
    }));

    connection.release();

    // 4. Formatting Data untuk Frontend
    
    // Format Reservasi: Tanggal & Jam Terpisah Jelas
    const formattedReservasi = reservasiRows.map(row => ({
      id: row.idReservasi,
      plat: row.platMobil,
      // Format Tanggal: 28-12-2025
      tglMulai: new Date(row.tanggalReservasi).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-'),
      // Format Jam: 09:00
      jamMulai: row.jamMulai ? row.jamMulai.slice(0, 5) + " WIB" : "-",
      status: row.statusReservasi
    }));

    // Format Servis: Tanggal Masuk & Estimasi Keluar Lengkap
    const formattedServis = servisWithLayanan.map(row => {
        // Format Tanggal Masuk
        const tglMasuk = new Date(row.tanggalMasuk).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
        
        // Format Estimasi Keluar (Tanggal + Jam)
        let estimasiKeluar = "-";
        if (row.tanggalSelesai) {
            const tglKeluar = new Date(row.tanggalSelesai);
            const tglStr = tglKeluar.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
            const jamStr = tglKeluar.toTimeString().slice(0, 5);
            estimasiKeluar = `${tglStr} ${jamStr} WIB`;
        }

        return {
            id: row.idServis,
            plat: row.platMobil,
            tglMasuk: tglMasuk,
            estimasiKeluar: estimasiKeluar,
            layanan: row.listLayanan, // Array lengkap, bukan string koma
            status: row.statusServis
        };
    });

    res.status(200).json({
      stats: stats[0],
      reservasi: formattedReservasi,
      servis: formattedServis
    });

  } catch (error) {
    console.error("Dashboard Error:", error);
    res.status(500).json({ message: "Gagal memuat data dashboard" });
  }
};