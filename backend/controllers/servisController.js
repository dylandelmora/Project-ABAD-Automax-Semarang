import db from '../config/db.js'; 

export const getServisByCustomer = async (req, res) => {
  const { idCustomer } = req.params;

  try {
    const connection = await db.getConnection();

    // Query: Gabungkan tabel Servis, Reservasi, Mobil, dan Staff
    // Agar kita dapat Nama Mekanik dan Plat Mobil sekaligus
    const query = `
      SELECT 
        s.idServis,
        s.tanggalMasuk,
        s.statusServis,
        m.platMobil,
        m.namaMobil,
        st.namaStaff AS namaMekanik
      FROM Servis s
      JOIN Reservasi r ON s.idReservasi = r.idReservasi
      JOIN Mobil m ON r.platMobil = m.platMobil
      JOIN Staff st ON s.idStaff = st.idStaff
      WHERE r.idCustomer = ?
      ORDER BY s.tanggalMasuk DESC
    `;

    const [rows] = await connection.query(query, [idCustomer]);
    
    connection.release();

    res.status(200).json(rows);

  } catch (error) {
    console.error("Error Get Servis:", error);
    res.status(500).json({ message: "Gagal mengambil data servis." });
  }
};

export const getServisDetail = async (req, res) => {
  const { id } = req.params; // ID Servis (SRV...)

  try {
    const connection = await db.getConnection();

    // A. Ambil Data Header Servis
    const [header] = await connection.query(`
      SELECT 
        s.idServis, s.tanggalMasuk, s.statusServis, s.odometer,
        m.platMobil, m.namaMobil, m.merkMobil, m.tipeMobil,
        st.namaStaff AS namaMekanik,
        r.catatanTambahan AS catatanCustomer
      FROM Servis s
      JOIN Reservasi r ON s.idReservasi = r.idReservasi
      JOIN Mobil m ON r.platMobil = m.platMobil
      JOIN Staff st ON s.idStaff = st.idStaff
      WHERE s.idServis = ?
    `, [id]);

    if (header.length === 0) return res.status(404).json({ message: "Servis tidak ditemukan" });

    // B. Ambil Detail Jasa (Layanan)
    const [layanan] = await connection.query(`
      SELECT l.namaLayanan, l.perkiraanHarga
      -- HAPUS BAGIAN ", dsl.keterangan" DARI SINI
      FROM DetailServisLayanan dsl
      JOIN Layanan l ON dsl.idLayanan = l.idLayanan
      WHERE dsl.idServis = ?
    `, [id]);

    // C. Ambil Detail Sparepyart
    const [sparepart] = await connection.query(`
      SELECT sp.namaSparepart, sp.hargaSparepart, dss.qty
      FROM DetailServisSparepart dss
      JOIN Sparepart sp ON dss.idSparepart = sp.idSparepart
      WHERE dss.idServis = ?
    `, [id]);

    // D. Cek Status Pembayaran
    const [pembayaran] = await connection.query(`
        SELECT statusPembayaran FROM Pembayaran WHERE idServis = ?
    `, [id]);

    // Hitung Total Biaya
    const totalJasa = layanan.reduce((acc, item) => acc + item.perkiraanHarga, 0);
    const totalPart = sparepart.reduce((acc, item) => acc + (item.hargaSparepart * item.qty), 0);
    
    const result = {
      ...header[0],
      layanan,
      sparepart,
      totalBiaya: totalJasa + totalPart,
      statusPembayaran: pembayaran.length > 0 ? pembayaran[0].statusPembayaran : "Belum Dibayar"
    };

    res.status(200).json(result);
    connection.release();

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

// --- 3. PROSES PEMBAYARAN (UPLOAD BUKTI) ---
export const processPembayaran = async (req, res) => {
    const { idServis, idStaff, jumlahPembayaran, metodePembayaran } = req.body;
    // Catatan: Untuk upload file asli butuh library 'multer'. 
    // Di sini kita simpan data text dulu sebagai simulasi.
    
    try {
        const connection = await db.getConnection();
        
        // Generate ID Pembayaran: PAY + Timestamp
        const idPay = `PAY${Date.now().toString().slice(-7)}`;
        const tanggal = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

        await connection.execute(`
            INSERT INTO Pembayaran (idPembayaran, idServis, idStaff, jumlahPembayaran, tanggalPembayaran, metodePembayaran, statusPembayaran)
            VALUES (?, ?, ?, ?, ?, ?, 'Menunggu Konfirmasi')
        `, [idPay, idServis, idStaff || 'STAFF00002', jumlahPembayaran, tanggal, metodePembayaran]);

        res.status(200).json({ success: true, message: "Pembayaran berhasil dikirim!" });
        connection.release();

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal memproses pembayaran" });
    }
};