import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

// ==========================================
// 1. GET ALL SERVICES (WITH FILTER & SEARCH)
// ==========================================
router.get('/', async (req, res) => {
  try {
    const { search, status, startDate, endDate } = req.query;

    let query = `
      SELECT 
        s.idServis,
        s.idReservasi,
        r.platMobil,
        c.namaCustomer,
        s.tanggalMasuk, 
        s.tanggalSelesai,
        s.statusServis,
        GROUP_CONCAT(l.namaLayanan SEPARATOR ', ') as listLayanan
      FROM Servis s
      LEFT JOIN Reservasi r ON s.idReservasi = r.idReservasi
      LEFT JOIN Customer c ON r.idCustomer = c.idCustomer
      LEFT JOIN DetailServisLayanan dsl ON s.idServis = dsl.idServis
      LEFT JOIN Layanan l ON dsl.idLayanan = l.idLayanan
    `;

    // --- DYNAMIC WHERE CLAUSE ---
  const conditions = [];
    const values = [];

    // A. Filter Pencarian (Plat Nomor OR Nama Customer)
    if (search) {
      conditions.push("(r.platMobil LIKE ? OR c.namaCustomer LIKE ?)");
      values.push(`%${search}%`, `%${search}%`);
    }

    // B. Filter Status
    if (status && status !== 'Semua Status') {
      conditions.push("s.statusServis = ?");
      values.push(status);
    }

    // C & D. LOGIKA BARU FILTER TANGGAL (Smart Filter)
    if (startDate && endDate) {
      // 1. Jika User mengisi KEDUANYA (Range) -> Cari ANTARA tanggal X dan Y
      conditions.push("DATE(s.tanggalMasuk) BETWEEN ? AND ?");
      values.push(startDate, endDate);
    } else if (startDate) {
      // 2. Jika HANYA isi Tanggal Mulai -> Cari TEPAT di tanggal itu (Exact Match)
      // Ini yang akan membuat tanggal 28 hilang saat kamu pilih 27
      conditions.push("DATE(s.tanggalMasuk) = ?");
      values.push(startDate);
    } else if (endDate) {
      // 3. Jika HANYA isi Tanggal Akhir -> Cari TEPAT di tanggal itu
      conditions.push("DATE(s.tanggalMasuk) = ?");
      values.push(endDate);
    }

    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }

    query += " GROUP BY s.idServis ORDER BY s.tanggalMasuk DESC";

    const [rows] = await pool.query(query, values);

    // Format Data
    const formattedData = rows.map(row => {
      const formatDate = (dateStr) => {
        if (!dateStr) return "-";
        const d = new Date(dateStr);
        return d.toLocaleDateString('id-ID', {
          day: '2-digit', month: 'short', year: 'numeric',
          hour: '2-digit', minute: '2-digit'
        }).replace('.', ':');
      };

      return {
        id: row.idServis,
        idReservasi: row.idReservasi || "-",
        // FIX: Menggunakan backtick (`)
        plat: row.platMobil ? `${row.platMobil} (${row.namaCustomer || 'Guest'})` : "Tanpa Plat",
        layanan: row.listLayanan ? row.listLayanan : "Belum ada layanan",
        // FIX: Hapus typo titik dua (:) di akhir baris
        tglMasuk: formatDate(row.tanggalMasuk),
        tglSelesai: row.statusServis === 'Selesai' ? formatDate(row.tanggalSelesai) : '-',
        status: row.statusServis
      };
    });

    res.json(formattedData);

  } catch (error) {
    console.error("❌ Error Fetch Services:", error);
    res.status(500).json({ error: "Gagal mengambil data servis" });
  }
});

// ==========================================
// 2. GET PENDING RESERVATION (DROPDOWN)
// ==========================================
router.get('/pending', async (req, res) => {
  try {
    const query = `
      SELECT r.idReservasi, r.platMobil, r.tanggalReservasi 
      FROM Reservasi r
      LEFT JOIN Servis s ON r.idReservasi = s.idReservasi
      WHERE s.idServis IS NULL 
      AND r.statusReservasi != 'Waiting For Approval'
      ORDER BY r.tanggalReservasi DESC
    `;

    const [rows] = await pool.query(query);
    
    // DEBUG: Cek di terminal apakah data ketangkap
    console.log("✅ Pending Reservasi Found:", rows.length); 
    
    res.json(rows);
  } catch (error) {
    console.error("❌ Error Pending Reservasi:", error);
    res.status(500).json({ error: "Gagal ambil data pending" });
  }
});

// ==========================================
// 3. GET RESERVATION DETAIL (AUTOFILL FORM)
// ==========================================
router.get('/detail/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // 1. TAMBAHKAN r.jamMulai DI SELECT
    const query = `
      SELECT 
        r.idReservasi, r.tanggalReservasi, r.jamMulai, r.platMobil, r.catatanTambahan,
        m.namaMobil, m.merkMobil, m.tipeMobil, m.tahunProduksi,
        c.namaCustomer, c.alamatCustomer
      FROM Reservasi r
      LEFT JOIN Mobil m ON r.platMobil = m.platMobil
      LEFT JOIN Customer c ON r.idCustomer = c.idCustomer
      WHERE r.idReservasi = ?
    `;

    const [rows] = await pool.query(query, [id]);

    if (rows.length === 0) return res.status(404).json({ error: "Data tidak ditemukan" });

    const data = rows[0];

    // 2. FORMULA BARU: GABUNGKAN TANGGAL & JAM
    const dateObj = new Date(data.tanggalReservasi);
    const tanggalStr = dateObj.toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric'
    });

    // Ambil jam (misal 14:00:00 -> ambil 14:00 saja)
    // Jika jamMulai kosong, default ke 00:00
    const jamStr = data.jamMulai ? data.jamMulai.toString().slice(0, 5) : '00:00';
    
    // Gabungkan jadi string cantik
    const formattedDate = `${tanggalStr} pukul ${jamStr} WIB`;

    res.json({
      ...data,
      formattedDate: formattedDate, // Hasil: "26 November 2025 pukul 14:00 WIB"
      infoMobil: `${data.merkMobil || ''} ${data.namaMobil || ''} ${data.tipeMobil || ''}`.trim()
    });

  } catch (error) {
    console.error("Error Detail Reservasi:", error);
    res.status(500).json({ error: "Gagal ambil detail" });
  }
});

// ==========================================
// 4. GET ITEMS (POPUP MODAL)
// ==========================================
router.get('/items/layanan', async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT idLayanan, namaLayanan FROM Layanan ORDER BY namaLayanan ASC");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: "Gagal ambil layanan" });
  }
});

router.get('/items/sparepart', async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT idSparepart, namaSparepart, stokSparepart FROM Sparepart ORDER BY namaSparepart ASC");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: "Gagal ambil sparepart" });
  }
});

// ==========================================
// 5. POST: SIMPAN SERVIS BARU (ID: SRV0000001)
// ==========================================
router.post('/', async (req, res) => {
  const {
    idReservasi, tanggalMasuk, tanggalSelesai, odometer,
    catatan, status, detailLayanan, detailSparepart
  } = req.body;

  const idStaff = 'STAFF00009';
  const updatedAt = null;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // A. GENERATE ID SERVIS (SRV + 7 DIGIT)
    const [latest] = await connection.query(
      "SELECT idServis FROM Servis ORDER BY LENGTH(idServis) DESC, idServis DESC LIMIT 1"
    );

    let nextNumber = 1;
    if (latest.length > 0) {
      const lastId = latest[0].idServis;
      const match = lastId.match(/\d+$/);
      if (match) {
        const currentNumber = parseInt(match[0]);
        if (!isNaN(currentNumber)) nextNumber = currentNumber + 1;
      }
    }
    // FIX: Menggunakan backtick (`)
    const idServisBaru = `SRV${String(nextNumber).padStart(7, '0')}`;
    // FIX: Menggunakan backtick (`)
    console.log(`🆔 New Service ID: ${idServisBaru}`);

    // B. INSERT SERVIS
    // FIX: String query dibungkus backtick
    await connection.query(`
      INSERT INTO Servis (
        idServis, idReservasi, idStaff, tanggalMasuk, 
        tanggalSelesai, statusServis, odometer, catatanServis, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [idServisBaru, idReservasi, idStaff, tanggalMasuk, tanggalSelesai, status, odometer, catatan, updatedAt]);

    // C. INSERT LAYANAN
    if (detailLayanan && detailLayanan.length > 0) {
      const layananValues = detailLayanan.map(item => [idServisBaru, item.id]);
      // FIX: String query dibungkus kutip
      await connection.query("INSERT INTO DetailServisLayanan (idServis, idLayanan) VALUES ?", [layananValues]);
    }

    // D. INSERT SPAREPART
    if (detailSparepart && detailSparepart.length > 0) {
      const sparepartValues = detailSparepart.map(item => [idServisBaru, item.idSparepart, item.qty]);
      // FIX: String query dibungkus kutip
      await connection.query("INSERT INTO DetailServisSparepart (idServis, idSparepart, qty) VALUES ?", [sparepartValues]);
    }

    // E. UPDATE RESERVASI
    // FIX: String query dibungkus kutip
    await connection.query("UPDATE Reservasi SET statusReservasi = 'Diproses' WHERE idReservasi = ?", [idReservasi]);

    await connection.commit();
    res.json({ message: "Servis berhasil disimpan!", idServis: idServisBaru });

  } catch (error) {
    await connection.rollback();
    console.error("❌ Gagal Simpan Servis:", error);
    res.status(500).json({ error: "Gagal menyimpan data transaksi", detail: error.message });
  } finally {
    connection.release();
  }
});

// ==========================================
// 6. GET DATA BILLING BY ID
// ==========================================
router.get('/billing/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // HEADER
    const [headerRows] = await pool.query(`
      SELECT 
        s.idServis, s.tanggalMasuk, s.statusServis,
        r.platMobil, c.namaCustomer,
        p.idPembayaran, p.statusPembayaran, p.metodePembayaran, 
        p.linkBuktiPembayaran, p.tanggalPembayaran, p.jumlahPembayaran
      FROM Servis s
      LEFT JOIN Reservasi r ON s.idReservasi = r.idReservasi
      LEFT JOIN Customer c ON r.idCustomer = c.idCustomer
      LEFT JOIN Pembayaran p ON s.idServis = p.idServis
      WHERE s.idServis = ?
    `, [id]);

    if (headerRows.length === 0) return res.status(404).json({ error: "Data tidak ditemukan" });

    const header = headerRows[0];
    const dateObj = new Date(header.tanggalMasuk);
    const formattedDate = dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    // DETAILS
    const [layananRows] = await pool.query(`
      SELECT l.namaLayanan, l.perkiraanHarga as harga
      FROM DetailServisLayanan dsl
      JOIN Layanan l ON dsl.idLayanan = l.idLayanan
      WHERE dsl.idServis = ?
    `, [id]);

    const [sparepartRows] = await pool.query(`
      SELECT sp.namaSparepart, sp.merkSparepart, sp.hargaSparepart, dss.qty
      FROM DetailServisSparepart dss
      JOIN Sparepart sp ON dss.idSparepart = sp.idSparepart
      WHERE dss.idServis = ?
    `, [id]);

    res.json({
      header: { ...header, formattedDate },
      layanan: layananRows,
      sparepart: sparepartRows
    });

  } catch (error) {
    console.error("❌ Error Billing:", error);
    res.status(500).json({ error: "Gagal ambil data billing" });
  }
});

// ==========================================
// 7. POST: SIMPAN PEMBAYARAN (ID: PBR0000001)
// ==========================================
router.post('/payment', async (req, res) => {
  const { idServis, totalBiaya, statusPembayaran, metodePembayaran, linkBukti } = req.body;
  const idStaff = 'STAFF00009';
  const tanggalBayar = statusPembayaran === 'Lunas' ? new Date() : null;
  const metodeFinal = statusPembayaran === 'Lunas' ? metodePembayaran : '-';
  const linkFinal = statusPembayaran === 'Lunas' ? linkBukti : null;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // A. GENERATE ID PEMBAYARAN (PBR + 7 DIGIT)
    const [latest] = await connection.query(
      "SELECT idPembayaran FROM Pembayaran ORDER BY LENGTH(idPembayaran) DESC, idPembayaran DESC LIMIT 1"
    );

    let nextNumber = 1;
    if (latest.length > 0) {
      const lastId = latest[0].idPembayaran;
      const match = lastId.match(/\d+$/);
      if (match) {
        const currentNumber = parseInt(match[0]);
        if (!isNaN(currentNumber)) nextNumber = currentNumber + 1;
      }
    }
    // FIX: Menggunakan backtick (`)
    const idPembayaranBaru = `PBR${String(nextNumber).padStart(7, '0')}`;
    // FIX: Menggunakan backtick (`)
    console.log(`💰 New Payment ID: ${idPembayaranBaru}`);

    // B. INSERT PEMBAYARAN
    await connection.query(`
      INSERT INTO Pembayaran (
        idPembayaran, idServis, idStaff, jumlahPembayaran, 
        tanggalPembayaran, metodePembayaran, statusPembayaran, linkBuktiPembayaran
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [idPembayaranBaru, idServis, idStaff, totalBiaya, tanggalBayar, metodeFinal, statusPembayaran, linkFinal]);

    // C. UPDATE STATUS SERVIS (OPSIONAL)
    if (statusPembayaran === 'Lunas') {
      await connection.query("UPDATE Servis SET statusServis = 'Selesai' WHERE idServis = ?", [idServis]);
    }

    await connection.commit();
    res.json({ message: "Pembayaran berhasil disimpan!", idPembayaran: idPembayaranBaru });

  } catch (error) {
    await connection.rollback();
    console.error("❌ Gagal Simpan Pembayaran:", error);
    res.status(500).json({ error: "Gagal menyimpan pembayaran", detail: error.message });
  } finally {
    connection.release();
  }
});

// ==========================================
// 8. PUT: UPDATE PEMBAYARAN (VERIFIKASI/ACC)
// ==========================================
router.put('/payment', async (req, res) => {
  const { idPembayaran, statusPembayaran, metodePembayaran, tanggalPembayaran, linkBukti } = req.body;

  // Jika tanggal tidak dikirim (misal dari Frontend kosong), pakai NOW()
  const tglBayarFinal = tanggalPembayaran ? tanggalPembayaran : new Date();

  try {
    // Update Tabel Pembayaran
    await pool.query(`
      UPDATE Pembayaran 
      SET statusPembayaran = ?, metodePembayaran = ?, tanggalPembayaran = ?, linkBuktiPembayaran = ?
      WHERE idPembayaran = ?
    `, [statusPembayaran, metodePembayaran, tglBayarFinal, linkBukti, idPembayaran]);

    // Update Status Servis jika Lunas
    if (statusPembayaran === 'Lunas') {
      const [rows] = await pool.query("SELECT idServis FROM Pembayaran WHERE idPembayaran = ?", [idPembayaran]);
      if (rows.length > 0) {
        await pool.query("UPDATE Servis SET statusServis = 'Selesai' WHERE idServis = ?", [rows[0].idServis]);
      }
    }

    res.json({ message: "Pembayaran berhasil diupdate!" });

  } catch (error) {
    console.error("❌ Error Update Payment:", error);
    res.status(500).json({ error: "Gagal update pembayaran" });
  }
});

// ==========================================
// 9. GET FULL SERVICE DETAIL (FOR VIEW ONLY)
// ==========================================
// ==========================================
// 9. GET FULL SERVICE DETAIL (FOR VIEW ONLY)
// ==========================================
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // A. AMBIL DATA UTAMA (Tambahkan r.jamMulai di SELECT)
    const queryHeader = `
      SELECT 
        s.idServis, s.tanggalMasuk, s.tanggalSelesai, s.statusServis, 
        s.odometer, s.catatanServis,
        r.idReservasi, r.tanggalReservasi, r.jamMulai, r.catatanTambahan as catatanCustomer,
        r.platMobil, 
        m.namaMobil, m.merkMobil, m.tipeMobil, m.tahunProduksi,
        c.namaCustomer, c.alamatCustomer, c.noTlpCustomer
      FROM Servis s
      LEFT JOIN Reservasi r ON s.idReservasi = r.idReservasi
      LEFT JOIN Mobil m ON r.platMobil = m.platMobil
      LEFT JOIN Customer c ON r.idCustomer = c.idCustomer
      WHERE s.idServis = ?
    `;

    const [headerRows] = await pool.query(queryHeader, [id]);
    if (headerRows.length === 0) return res.status(404).json({ error: "Data tidak ditemukan" });
    const header = headerRows[0];

    // Format Tanggal Servis (Masuk & Keluar) - Tetap pakai logic lama
    const formatDateTime = (dateStr) => {
      if (!dateStr) return "-";
      const d = new Date(dateStr);
      return d.toLocaleDateString('id-ID', {
        day: 'numeric', month: 'long', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      }).replace('.', ':') + " WIB";
    };

    // Format Khusus Reservasi (Gabung Tanggal + Jam Mulai)
    const formatReservasi = (tgl, jam) => {
        if (!tgl) return "-";
        const d = new Date(tgl);
        const tanggalStr = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
        const jamStr = jam ? jam.toString().slice(0, 5) : '00:00';
        return `${tanggalStr} pukul ${jamStr} WIB`;
    };

    // Helper untuk input type date/time
    const parseDateTime = (dateStr) => {
      if (!dateStr) return { date: '', time: '' };
      const d = new Date(dateStr);
      const datePart = d.toLocaleDateString('en-CA');
      const timePart = d.toLocaleTimeString('it-IT').slice(0, 5);
      return { date: datePart, time: timePart };
    };

    const masuk = parseDateTime(header.tanggalMasuk);
    const selesai = parseDateTime(header.tanggalSelesai);

    // B. AMBIL DETAIL LAYANAN
    const [layananRows] = await pool.query(`
      SELECT l.idLayanan, l.namaLayanan 
      FROM DetailServisLayanan dsl
      JOIN Layanan l ON dsl.idLayanan = l.idLayanan
      WHERE dsl.idServis = ?
    `, [id]);

    // C. AMBIL DETAIL SPAREPART
    const [sparepartRows] = await pool.query(`
      SELECT sp.idSparepart, sp.namaSparepart, dss.qty
      FROM DetailServisSparepart dss
      JOIN Sparepart sp ON dss.idSparepart = sp.idSparepart
      WHERE dss.idServis = ?
    `, [id]);

    res.json({
      ...header,
      // Gunakan formatter baru di sini
      formattedTglReservasi: formatReservasi(header.tanggalReservasi, header.jamMulai),
      
      // FIX: Menggunakan backtick (`)
      infoMobil: `${header.merkMobil || ''} ${header.namaMobil || ''} ${header.tipeMobil || ''}`.trim(),
      
      entryDate: masuk.date,
      entryTime: masuk.time,
      finishDate: selesai.date,
      finishTime: selesai.time,
      listLayanan: layananRows,
      listSparepart: sparepartRows
    });

  } catch (error) {
    console.error("Error Detail View:", error);
    res.status(500).json({ error: "Gagal ambil detail servis" });
  }
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const {
    tanggalMasuk, tanggalSelesai, status, 
    catatan, odometer, detailLayanan, detailSparepart
  } = req.body;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // A. UPDATE DATA UTAMA SERVIS
    // FIX: Menggunakan backtick (`)
    await connection.query(`
      UPDATE Servis 
      SET tanggalMasuk = ?, tanggalSelesai = ?, statusServis = ?, 
          catatanServis = ?, odometer = ?, updatedAt = NOW()
      WHERE idServis = ?
    `, [tanggalMasuk, tanggalSelesai, status, catatan, odometer, id]);

    // B. UPDATE LAYANAN (HAPUS LAMA -> INSERT BARU)
    // 1. Hapus lama
    await connection.query("DELETE FROM DetailServisLayanan WHERE idServis = ?", [id]);
    
    // 2. Insert baru (jika ada)
    if (detailLayanan && detailLayanan.length > 0) {
      const layananValues = detailLayanan.map(item => [id, item.id]); // Pastikan frontend kirim format { id: ... }
      await connection.query("INSERT INTO DetailServisLayanan (idServis, idLayanan) VALUES ?", [layananValues]);
    }

    // C. UPDATE SPAREPART (HAPUS LAMA -> INSERT BARU)
    // 1. Hapus lama
    await connection.query("DELETE FROM DetailServisSparepart WHERE idServis = ?", [id]);

    // 2. Insert baru (jika ada)
    if (detailSparepart && detailSparepart.length > 0) {
      // Pastikan frontend kirim format { idSparepart: ..., qty: ... }
      const sparepartValues = detailSparepart.map(item => [id, item.idSparepart, item.qty]);
      await connection.query("INSERT INTO DetailServisSparepart (idServis, idSparepart, qty) VALUES ?", [sparepartValues]);
    }

    await connection.commit();
    res.json({ message: "Data servis berhasil diperbarui!" });

  } catch (error) {
    await connection.rollback();
    console.error("❌ Gagal Update Servis:", error);
    res.status(500).json({ error: "Gagal mengupdate data servis", detail: error.message });
  } finally {
    connection.release();
  }
});



export default router;