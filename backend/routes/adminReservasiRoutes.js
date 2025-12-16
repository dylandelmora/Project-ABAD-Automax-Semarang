import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

// ==========================================
// 1. GET ALL RESERVATIONS
// ==========================================
router.get('/', async (req, res) => {
  try {
    const { search, status, startDate, endDate } = req.query;

    let query = `
      SELECT 
        r.idReservasi, 
        r.platMobil, 
        r.tanggalReservasi, 
        r.jamMulai, 
        r.statusReservasi, 
        r.catatanTambahan,
        c.namaCustomer, 
        c.noTlpCustomer,
        
        -- LOGIKA BARU: Ambil Nama Layanan dari tabel detail & layanan
        (
            SELECT GROUP_CONCAT(l.namaLayanan SEPARATOR ', ')
            FROM detailreservasi dr
            JOIN layanan l ON dr.idLayanan = l.idLayanan
            WHERE dr.idReservasi = r.idReservasi
        ) as list_layanan

      FROM reservasi r
      LEFT JOIN customer c ON r.idCustomer = c.idCustomer
    `;

    const conditions = [];
    const values = [];

    // Filter Search
    if (search) {
      conditions.push("(r.platMobil LIKE ? OR c.namaCustomer LIKE ? OR r.idReservasi LIKE ?)");
      values.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Filter Status
    if (status && status !== 'Semua Status') {
      conditions.push("r.statusReservasi = ?");
      values.push(status);
    }

    // Filter Tanggal
    if (startDate && endDate) {
        conditions.push("r.tanggalReservasi BETWEEN ? AND ?");
        values.push(startDate, endDate);
    } else if (startDate) {
        conditions.push("r.tanggalReservasi = ?");
        values.push(startDate);
    }

    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }

    query += " ORDER BY r.tanggalReservasi DESC, r.jamMulai ASC";

    const [rows] = await pool.query(query, values);

    const formattedData = rows.map(row => {
      const formatDate = (dateStr) => {
        if (!dateStr) return "-";
        return new Date(dateStr).toLocaleDateString('id-ID', { 
          day: 'numeric', month: 'short', year: 'numeric' 
        });
      };
      const formatTime = (timeStr) => {
        if (!timeStr) return "00:00";
        return timeStr.toString().slice(0, 5);
      };

      return {
        idReservasi: row.idReservasi,
        namaCustomer: row.namaCustomer || 'Guest',
        noTlpCustomer: row.noTlpCustomer || '-',
        platMobil: row.platMobil,
        
        // UPDATE DISINI: Gunakan list_layanan, jika kosong baru fallback ke catatan
        layanan: row.list_layanan || row.catatanTambahan || '-',
        
        tanggal: formatDate(row.tanggalReservasi),
        jam: formatTime(row.jamMulai),
        statusReservasi: row.statusReservasi
      };
    });

    res.json(formattedData);

  } catch (error) {
    console.error("❌ Error Fetching Reservations:", error);
    res.status(500).json({ error: 'Terjadi kesalahan pada server database: ' + error.message });
  }
});

// ==========================================
// 2. GET DETAIL RESERVASI
// ==========================================
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(`
      SELECT r.*, c.namaCustomer, c.noTlpCustomer, c.alamatCustomer, 
             m.merkMobil, m.tipeMobil, m.tahunProduksi
      FROM reservasi r
      LEFT JOIN customer c ON r.idCustomer = c.idCustomer
      LEFT JOIN mobil m ON r.platMobil = m.platMobil
      WHERE r.idReservasi = ? LIMIT 1
    `, [id]);

    if (rows.length === 0) return res.status(404).json({ error: "Reservasi tidak ditemukan" });
    res.json(rows[0]);
  } catch (error) {
    console.error("ERROR DETAIL:", error);
    res.status(500).json({ error: "Gagal mengambil detail reservasi" });
  }
});

router.post('/walk-in', async (req, res) => {
    const connection = await pool.getConnection(); 
    
    try {
        await connection.beginTransaction(); 

        const { 
            nama, noHp, alamat, 
            platMobil, merkMobil, tipeMobil, tipeMesin, tahunProduksi, odometer,
            catatanAdmin, catatanCustomer, idLayanan, tanggal, jam
        } = req.body;

        // ---------------------------------------------------------
        // LANGKAH 0: HITUNG ESTIMASI SELESAI
        // ---------------------------------------------------------
        let jamSelesaiCalc = null;
        let tanggalSelesaiCalc = tanggal;

        // FIX: Pastikan layananIds selalu array sebelum diproses
        let layananIds = [];
        if (idLayanan) {
            layananIds = Array.isArray(idLayanan) ? idLayanan : [idLayanan];
        }

        if (layananIds.length > 0 && jam) {
            const placeholders = layananIds.map(() => '?').join(',');
            const [durasiRows] = await connection.query(
                `SELECT SUM(estimasiWaktu) as total FROM layanan WHERE idLayanan IN (${placeholders})`,
                layananIds
            );
            
            const totalDurasi = parseInt(durasiRows[0].total) || 0;

            if (totalDurasi > 0) {
                const [h, m] = jam.split(':').map(Number);
                const totalMenitMulai = (h * 60) + m;
                const totalMenitSelesai = totalMenitMulai + totalDurasi;

                const endH = Math.floor(totalMenitSelesai / 60);
                const endM = totalMenitSelesai % 60;
                const finalH = endH % 24;
                jamSelesaiCalc = `${String(finalH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;

                if (endH >= 24) {
                    const dateObj = new Date(tanggal);
                    dateObj.setDate(dateObj.getDate() + 1);
                    tanggalSelesaiCalc = dateObj.toISOString().split('T')[0];
                }
            }
        }

        // ---------------------------------------------------------
        // LANGKAH 1: HANDLE CUSTOMER
        // ---------------------------------------------------------
        const [existingCust] = await connection.query(
            "SELECT idCustomer FROM customer WHERE noTlpCustomer = ?", 
            [noHp]
        );
        
        let idCustomer;

        if (existingCust.length > 0) {
            idCustomer = existingCust[0].idCustomer;
            await connection.query(
                "UPDATE customer SET namaCustomer = ?, alamatCustomer = ? WHERE idCustomer = ?",
                [nama, alamat || '-', idCustomer]
            );
        } else {
            const [lastCust] = await connection.query("SELECT idCustomer FROM customer ORDER BY idCustomer DESC LIMIT 1");
            let nextId = 1;
            if (lastCust.length > 0) {
                const numPart = lastCust[0].idCustomer.replace(/\D/g, ''); 
                nextId = parseInt(numPart) + 1;
            }
            idCustomer = "CUS" + nextId.toString().padStart(7, '0');
            const uniqueDummyEmail = `guest_${idCustomer}@automax.com`;

            await connection.query(
                "INSERT INTO customer (idCustomer, namaCustomer, noTlpCustomer, alamatCustomer, emailCustomer, passwordCustomer, statusAkun) VALUES (?, ?, ?, ?, ?, ?, ?)", 
                [idCustomer, nama, noHp, alamat || '-', uniqueDummyEmail, '123456', 'Active']
            );
        }

        // ---------------------------------------------------------
        // LANGKAH 2: HANDLE MOBIL
        // ---------------------------------------------------------
        const [existingMobil] = await connection.query(
            "SELECT platMobil FROM mobil WHERE platMobil = ?", 
            [platMobil]
        );

        const namaMobilFull = `${merkMobil || ''} ${tipeMobil || ''}`.trim() || 'Unknown Car';

        if (existingMobil.length > 0) {
            await connection.query("UPDATE mobil SET idCustomer = ? WHERE platMobil = ?", [idCustomer, platMobil]);
        } else {
            await connection.query(
                `INSERT INTO mobil (platMobil, idCustomer, namaMobil, merkMobil, tipeMobil, tipeMesin, tahunProduksi) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    platMobil, 
                    idCustomer, 
                    namaMobilFull, 
                    merkMobil || 'Unknown', 
                    tipeMobil || 'Unknown', 
                    tipeMesin || '-',
                    tahunProduksi || '2000'
                ]
            );
        }

        // ---------------------------------------------------------
        // LANGKAH 3: INSERT RESERVASI
        // ---------------------------------------------------------
        const [lastRes] = await connection.query("SELECT idReservasi FROM reservasi ORDER BY idReservasi DESC LIMIT 1");
        let nextResId = 1;
        if (lastRes.length > 0) {
             const numPart = lastRes[0].idReservasi.replace(/\D/g, '');
             nextResId = parseInt(numPart) + 1;
        }
        const idReservasi = "RSV" + nextResId.toString().padStart(7, '0');

        let catatanFull = "";
        if (odometer) catatanFull += `[KM: ${odometer}] `;
        if (catatanCustomer) catatanFull += `Keluhan: ${catatanCustomer}. `;
        if (catatanAdmin) catatanFull += `Note Admin: ${catatanAdmin}`;

        await connection.query(`
            INSERT INTO reservasi (
                idReservasi, idCustomer, platMobil, 
                tanggalReservasi, jamMulai, 
                tanggalSelesai, jamSelesai,
                catatanTambahan, statusReservasi, jenisReservasi
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Approved', 'WalkIn')
        `, [
            idReservasi, idCustomer, platMobil, 
            tanggal, jam, 
            tanggalSelesaiCalc, jamSelesaiCalc,
            catatanFull
        ]);

        // ---------------------------------------------------------
        // LANGKAH 4: INSERT DETAIL LAYANAN (FIXED)
        // ---------------------------------------------------------
        if (layananIds.length > 0) {
             for (const id of layananIds) {
                 // Double check agar tidak insert string kosong
                 if(id) {
                    await connection.query("INSERT INTO detailreservasi (idReservasi, idLayanan) VALUES (?, ?)", [idReservasi, id]);
                 }
             }
        }

        await connection.commit();
        res.json({ success: true, message: "Data Walk-in Berhasil Disimpan!", idReservasi });

    } catch (error) {
        await connection.rollback();
        console.error("Error walk-in full:", error);
        res.status(500).json({ success: false, message: "Server Error: " + error.message });
    } finally {
        connection.release(); 
    }
});

// ==========================================
// 4. UPDATE STATUS
// ==========================================
router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  const { statusReservasi } = req.body;

  try {
    const [result] = await pool.query(
      "UPDATE reservasi SET statusReservasi = ?, updatedAt = NOW() WHERE idReservasi = ?",
      [statusReservasi, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: "Reservasi tidak ditemukan" });
    res.json({ message: "Status berhasil diupdate" });
  } catch (error) {
    res.status(500).json({ error: "Gagal update status" });
  }
});

// ==========================================
// 5. START SERVIS (PINDAHKAN RESERVASI -> SERVIS)
// ==========================================
router.post('/:id/start-service', async (req, res) => {
    const { id } = req.params; // ID Reservasi
    const { idStaff } = req.body; // Staff yang memproses (opsional, bisa default)

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Cek Data Reservasi
        const [resData] = await connection.query("SELECT * FROM reservasi WHERE idReservasi = ?", [id]);
        if (resData.length === 0) {
            await connection.rollback();
            return res.status(404).json({ error: "Reservasi tidak ditemukan" });
        }

        // 2. Cek apakah sudah ada di Servis? (Supaya tidak duplikat)
        const [existing] = await connection.query("SELECT idServis FROM servis WHERE idReservasi = ?", [id]);
        if (existing.length > 0) {
            await connection.rollback();
            return res.status(400).json({ error: "Reservasi ini sudah masuk dalam antrian servis!" });
        }

        // 3. Generate ID Servis Baru (SRVxxxxxxx)
        const [lastSrv] = await connection.query("SELECT idServis FROM servis ORDER BY idServis DESC LIMIT 1");
        let nextId = 1;
        if (lastSrv.length > 0) {
            const numPart = lastSrv[0].idServis.replace(/\D/g, '');
            nextId = parseInt(numPart) + 1;
        }
        const idServis = "SRV" + nextId.toString().padStart(7, '0');

        // 4. Insert ke Tabel Servis
        // Default staff jika tidak dikirim: 'STAFF00001' (atau sesuaikan)
        const staffProcessor = idStaff || 'STAFF00001'; 
        
        await connection.query(`
            INSERT INTO servis (
                idServis, idReservasi, idStaff, 
                tanggalMasuk, statusServis, odometer
            ) VALUES (?, ?, ?, NOW(), 'Dikerjakan', 0) 
        `, [idServis, id, staffProcessor]);
        // Note: odometer 0 dulu, nanti diupdate mekanik, atau ambil dari catatan reservasi jika ada parsingnya

        // 5. Copy Detail Layanan (Reservasi -> Servis Layanan)
        const [layananList] = await connection.query("SELECT idLayanan FROM detailreservasi WHERE idReservasi = ?", [id]);
        
        if (layananList.length > 0) {
            for (const item of layananList) {
                await connection.query(`
                    INSERT INTO detailservislayanan (idServis, idLayanan) 
                    VALUES (?, ?)
                `, [idServis, item.idLayanan]);
            }
        }

        // 6. Update Status Reservasi jadi 'Diproses'
        await connection.query("UPDATE reservasi SET statusReservasi = 'Diproses' WHERE idReservasi = ?", [id]);

        await connection.commit();
        res.json({ success: true, message: "Berhasil masuk ke Data Servis!", idServis });

    } catch (error) {
        await connection.rollback();
        console.error("Error start service:", error);
        res.status(500).json({ error: "Gagal memproses servis" });
    } finally {
        connection.release();
    }
});

export default router;