import db from '../config/db.js'; 

// Konfigurasi Bengkel
const MAX_CAPACITY = 3; 

// --- HELPER FUNCTION: Generate ID Reservasi (RES...) ---
const generateNextId = async (connection, tableName, idColumn, prefix) => {
  const [rows] = await connection.query(
    `SELECT ${idColumn} FROM ${tableName} ORDER BY ${idColumn} DESC LIMIT 1`
  );

  let nextNum = 1; // Default mulai dari 1

  if (rows.length > 0 && rows[0][idColumn]) {
    const currentId = rows[0][idColumn];
    console.log("🔍 ID Terakhir di DB:", currentId); // Cek munculnya apa di terminal

    // 1. Ambil HANYA angka (Hapus huruf RES, NaN, dll)
    const numPart = currentId.replace(/\D/g, ''); 
    console.log("🔍 Angka yang diambil:", numPart);

    // 2. Cek apakah hasil numPart kosong? (Kasus jika ID sebelumnya 'RES0000NaN')
    if (numPart === "" || isNaN(parseInt(numPart))) {
        console.log("⚠️ ID Rusak terdeteksi, mereset counter ke 1");
        nextNum = 1;
    } else {
        nextNum = parseInt(numPart) + 1;
    }
  }

  const newId = `${prefix}${String(nextNum).padStart(7, '0')}`;
  console.log("✅ ID Baru Generated:", newId);
  
  return newId;
};

// ==========================================
// 1. CREATE RESERVASI (Multi-Day Support)
// ==========================================
export const createReservasi = async (req, res) => {
  const { idCustomer, platMobil, tanggalReservasi, jamMulai, layananIds, catatan } = req.body;
  
  let connection;

  try {
    connection = await db.getConnection(); 
    await connection.beginTransaction();

    // A. Hitung Total Durasi & Slot
    const [rowsLayanan] = await connection.query(
      `SELECT idLayanan, estimasiWaktu FROM Layanan WHERE idLayanan IN (?)`,
      [layananIds]
    );

    if (rowsLayanan.length === 0) throw new Error("Layanan tidak valid");

    const totalMenit = rowsLayanan.reduce((acc, curr) => acc + curr.estimasiWaktu, 0);
    const jumlahSlot = Math.ceil(totalMenit / 60); // Pembulatan ke atas (1 slot = 60 menit)

    // B. Cari Slot (Bisa Lintas Hari / Multi-Day)
    const queryCariSlot = `
      SELECT idWaktu, tanggal, waktu 
      FROM DimensiWaktu 
      WHERE 
        (tanggal > ?) OR 
        (tanggal = ? AND waktu >= ?)
      ORDER BY tanggal ASC, waktu ASC 
      LIMIT ?
    `;
    
    const [requiredSlots] = await connection.query(queryCariSlot, [
        tanggalReservasi, 
        tanggalReservasi, 
        jamMulai,         
        jumlahSlot        
    ]);

    if (requiredSlots.length < jumlahSlot) {
      throw new Error(`Slot waktu tidak tersedia/habis. Hubungi Admin.`);
    }
    
    const requiredIdWaktus = requiredSlots.map(slot => slot.idWaktu);

    // C. Hitung Tanggal Selesai (Berdasarkan Slot Terakhir)
    const lastSlot = requiredSlots[requiredSlots.length - 1];
    
    // FIX "Invalid time value": Konversi tanggal DB ke string ISO bersih dulu
    const dbDateString = new Date(lastSlot.tanggal).toISOString().split('T')[0];
    const lastTimeObj = new Date(`${dbDateString}T${lastSlot.waktu}`);
    
    // Tambah 60 menit dari awal slot terakhir
    const endTimeObj = new Date(lastTimeObj.getTime() + 60 * 60000); 
    
    const hitungTglSelesai = endTimeObj.toISOString().split('T')[0]; 
    const hitungJamSelesai = endTimeObj.toTimeString().slice(0, 5);

    // D. Cek Kapasitas (Locking)
    const queryCekKapasitas = `
      SELECT idWaktu, COUNT(*) as terisi FROM DetailDimensiWaktu
      WHERE idWaktu IN (?) GROUP BY idWaktu
    `;

    if (requiredIdWaktus.length > 0) {
      const [usageRows] = await connection.query(queryCekKapasitas + ' FOR UPDATE', [requiredIdWaktus]);
      for (const row of usageRows) {
        if (row.terisi >= MAX_CAPACITY) {
          const slotPenuh = requiredSlots.find(s => s.idWaktu === row.idWaktu);
          const tglPenuh = new Date(slotPenuh.tanggal).toLocaleDateString('id-ID');
          throw new Error(`Jadwal Penuh pada ${tglPenuh} jam ${slotPenuh.waktu}.`);
        }
      }
    }

    // E. Insert Reservasi Header
    const newIdReservasi = await generateNextId(connection, 'Reservasi', 'idReservasi', 'RSV');
    
    await connection.execute(
      `INSERT INTO Reservasi 
       (idReservasi, platMobil, idCustomer, catatanTambahan, tanggalReservasi, jamMulai, tanggalSelesai, jamSelesai, statusReservasi) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [newIdReservasi, platMobil, idCustomer, catatan, tanggalReservasi, jamMulai, hitungTglSelesai, hitungJamSelesai]
    );

    // F. Insert Detail Layanan (Pakai Timestamp ID agar tidak Duplicate)
    for (const [index, lay] of rowsLayanan.entries()) {
       const uniqueSuffix = Date.now().toString().slice(-8); 
       const idDetailRes = `DR${uniqueSuffix}${index}`;
       
       await connection.execute(
         `INSERT INTO DetailReservasi (idLayanan, idReservasi) VALUES (?,?)`,
         [lay.idLayanan, newIdReservasi]
       );
    }

    // G. Insert Booking Slot
    for (const idWkt of requiredIdWaktus) {
      await connection.execute(
        `INSERT INTO DetailDimensiWaktu (idReservasi, idWaktu) VALUES (?, ?)`,
        [newIdReservasi, idWkt]
      );
    }

    await connection.commit();
    res.status(201).json({ success: true, message: "Reservasi Berhasil!", data: { idReservasi: newIdReservasi } });

  } catch (error) {
    if (connection) await connection.rollback();
    console.error(error);
    res.status(400).json({ success: false, message: error.message });
  } finally {
    if (connection) connection.release();
  }
};

// ==========================================
// 2. CEK RESERVASI (PENCARIAN - FIXED)
// ==========================================
export const checkReservasi = async (req, res) => {
  const { platMobil, noTlpCustomer } = req.body;
  let connection;

  try {
    // 1. Validasi Input
    if (!platMobil || !noTlpCustomer) {
      return res.status(400).json({ message: "Plat Nomor dan No HP wajib diisi!" });
    }

    connection = await db.getConnection();

    // 2. Query Gabungan (Header + Detail Layanan)
    // Menggunakan GROUP_CONCAT agar layanan tergabung dalam satu baris string
    const query = `
      SELECT 
        r.idReservasi,
        r.tanggalReservasi,
        r.jamMulai,
        r.statusReservasi,
        r.catatanTambahan,
        c.namaCustomer,
        c.noTlpCustomer,
        m.platMobil,
        m.merkMobil,
        m.tipeMobil,
        (
            SELECT GROUP_CONCAT(l.namaLayanan SEPARATOR ', ')
            FROM DetailReservasi dr
            JOIN Layanan l ON dr.idLayanan = l.idLayanan
            WHERE dr.idReservasi = r.idReservasi
        ) as list_layanan
      FROM Reservasi r
      JOIN Customer c ON r.idCustomer = c.idCustomer
      JOIN Mobil m ON r.platMobil = m.platMobil
      WHERE r.platMobil = ? AND c.noTlpCustomer = ?
      ORDER BY r.tanggalReservasi DESC 
      LIMIT 1
    `;

    const [rows] = await connection.query(query, [platMobil, noTlpCustomer]);

    // 3. Jika Tidak Ditemukan
    if (rows.length === 0) {
      return res.status(404).json({ message: "Reservasi tidak ditemukan. Cek Plat Nomor dan No HP Anda." });
    }

    const data = rows[0];

    // 4. Format Data untuk Frontend
    const result = {
      idReservasi: data.idReservasi,
      namaCustomer: data.namaCustomer,
      noTlpCustomer: data.noTlpCustomer,
      platMobil: data.platMobil,
      merkMobil: data.merkMobil || '',
      tipeMobil: data.tipeMobil || '',
      // Convert string "Ganti Oli, Tune Up" menjadi array ["Ganti Oli", "Tune Up"]
      layanan: data.list_layanan ? data.list_layanan.split(', ') : ['-'],
      tanggalReservasi: data.tanggalReservasi, // Format DB
      jamMulai: data.jamMulai, // Format HH:mm:ss
      statusReservasi: data.statusReservasi,
      catatanTambahan: data.catatanTambahan
    };

    res.status(200).json(result);

  } catch (error) {
    console.error("Check Reservasi Error:", error);
    res.status(500).json({ message: "Terjadi kesalahan server saat mencari reservasi." });
  } finally {
    if (connection) connection.release();
  }
};


// ==========================================
// 3. RESCHEDULE RESERVASI (UPDATE + HISTORY)
// ==========================================
export const rescheduleReservasi = async (req, res) => {
  const { idReservasi, tanggalBaru, jamBaru } = req.body;
  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    // 1. AMBIL DATA LAMA (Untuk History)
    const [oldData] = await connection.query(
      `SELECT tanggalReservasi, jamMulai FROM Reservasi WHERE idReservasi = ?`,
      [idReservasi]
    );

    if (oldData.length === 0) throw new Error("Reservasi tidak ditemukan.");
    const tanggalLama = oldData[0].tanggalReservasi;
    const jamLama = oldData[0].jamMulai;

    // 2. AMBIL DATA LAYANAN (Hitung Ulang Durasi)
    const [rowsLayanan] = await connection.query(
      `SELECT l.estimasiWaktu 
       FROM DetailReservasi dr
       JOIN Layanan l ON dr.idLayanan = l.idLayanan
       WHERE dr.idReservasi = ?`,
      [idReservasi]
    );

    if (rowsLayanan.length === 0) throw new Error("Data layanan tidak valid.");

    const totalMenit = rowsLayanan.reduce((acc, curr) => acc + curr.estimasiWaktu, 0);
    const jumlahSlot = Math.ceil(totalMenit / 60);

    // 3. CARI SLOT BARU (Multi-Day Logic)
    const queryCariSlot = `
      SELECT idWaktu, tanggal, waktu FROM DimensiWaktu 
      WHERE (tanggal > ?) OR (tanggal = ? AND waktu >= ?)
      ORDER BY tanggal ASC, waktu ASC LIMIT ?
    `;
    const [requiredSlots] = await connection.query(queryCariSlot, [tanggalBaru, tanggalBaru, jamBaru, jumlahSlot]);

    if (requiredSlots.length < jumlahSlot) {
      throw new Error(`Waktu tidak cukup. Coba pilih tanggal lain.`);
    }
    
    const requiredIdWaktus = requiredSlots.map(slot => slot.idWaktu);

    // Hitung Selesai
    const lastSlot = requiredSlots[requiredSlots.length - 1];
    const dbDateString = new Date(lastSlot.tanggal).toISOString().split('T')[0]; // FIX DATE PARSING
    const lastTimeObj = new Date(`${dbDateString}T${lastSlot.waktu}`);
    const endTimeObj = new Date(lastTimeObj.getTime() + 60 * 60000); 
    
    const hitungTglSelesai = endTimeObj.toISOString().split('T')[0];
    const hitungJamSelesai = endTimeObj.toTimeString().slice(0, 5);

    // 4. CEK KAPASITAS (Kecuali ID sendiri)
    const queryCekKapasitas = `
      SELECT idWaktu, COUNT(*) as terisi FROM DetailDimensiWaktu
      WHERE idWaktu IN (?) AND idReservasi != ? GROUP BY idWaktu
    `;

    if (requiredIdWaktus.length > 0) {
      const [usageRows] = await connection.query(queryCekKapasitas, [requiredIdWaktus, idReservasi]);
      for (const row of usageRows) {
        if (row.terisi >= MAX_CAPACITY) {
          const slotPenuh = requiredSlots.find(s => s.idWaktu === row.idWaktu);
          const tglPenuh = new Date(slotPenuh.tanggal).toLocaleDateString('id-ID');
          throw new Error(`Gagal Reschedule: Penuh pada ${tglPenuh} jam ${slotPenuh.waktu}.`);
        }
      }
    }

    // 5. INSERT HISTORY
    const newIdReschedule = await generateNextId(connection, 'Reschedule', 'idReschedule', 'RSC');
    await connection.execute(
        `INSERT INTO Reschedule (idReschedule, idReservasi, tanggalReservasi, tanggalLama, jamLama, statusReschedule) 
         VALUES (?, ?, ?, ?, ?, 'Success')`,
        [newIdReschedule, idReservasi, tanggalBaru, tanggalLama, jamLama]
    );

    // 6. UPDATE DATA (Hapus Slot Lama -> Insert Slot Baru -> Update Header)
    await connection.execute(`DELETE FROM DetailDimensiWaktu WHERE idReservasi = ?`, [idReservasi]);

    for (const idWkt of requiredIdWaktus) {
      await connection.execute(
        `INSERT INTO DetailDimensiWaktu (idReservasi, idWaktu) VALUES (?, ?)`,
        [idReservasi, idWkt]
      );
    }

    await connection.execute(
      `UPDATE Reservasi 
       SET tanggalReservasi = ?, jamMulai = ?, tanggalSelesai = ?, jamSelesai = ?, statusReservasi = 'Reschedule' 
       WHERE idReservasi = ?`,
      [tanggalBaru, jamBaru, hitungTglSelesai, hitungJamSelesai, idReservasi]
    );

    await connection.commit();
    res.status(200).json({ success: true, message: "Jadwal berhasil diubah!", data: { idReschedule: newIdReschedule } });

  } catch (error) {
    if (connection) await connection.rollback();
    console.error(error);
    res.status(400).json({ success: false, message: error.message });
  } finally {
    if (connection) connection.release();
  }
};

// ==========================================
// 4. GET DETAIL BY ID (Untuk Form Reschedule)
// ==========================================
export const getReservasiById = async (req, res) => {
  const { id } = req.params;
  let connection;

  try {
    connection = await db.getConnection();

    const [rows] = await connection.query(
      `SELECT * FROM Reservasi WHERE idReservasi = ?`, [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Reservasi tidak ditemukan" });
    }

    const [rowsDurasi] = await connection.query(
      `SELECT SUM(l.estimasiWaktu) as totalMenit
       FROM DetailReservasi dr
       JOIN Layanan l ON dr.idLayanan = l.idLayanan
       WHERE dr.idReservasi = ?`,
      [id]
    );

    const totalDurasi = rowsDurasi[0].totalMenit || 60; 

    res.status(200).json({
      data: rows[0],
      totalDurasi: parseInt(totalDurasi)
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  } finally {
    if (connection) connection.release();
  }
};

// ==========================================
// 5. GET ALL LAYANAN (Untuk Form Create)
// ==========================================
export const getAllLayanan = async (req, res) => {
  let connection;
  try {
    connection = await db.getConnection();
    const [rows] = await connection.query(
      `SELECT idLayanan, namaLayanan, estimasiWaktu, perkiraanHarga FROM Layanan`
    );
    res.status(200).json(rows);
  } catch (error) {
    console.error("Error Get Layanan:", error);
    res.status(500).json({ message: "Gagal mengambil data layanan" });
  } finally {
    if (connection) connection.release();
  }
};