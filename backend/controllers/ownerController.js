import db from '../config/db.js'; // Pastikan config db Anda juga export default/named

// GET Services
export const getServices = async (req, res) => {
    try {
        const { search } = req.query;
        let sql = `
            SELECT 
                idLayanan, 
                namaLayanan, 
                deskripsiLayanan, 
                perkiraanHarga, 
                estimasiWaktu,
                'Aktif' as status_dummy 
            FROM layanan 
            WHERE 1=1
        `;
        const params = [];

        if (search) {
            sql += " AND (namaLayanan LIKE ? OR idLayanan LIKE ?)";
            params.push(`%${search}%`, `%${search}%`);
        }

        sql += " ORDER BY idLayanan ASC";

        const [rows] = await db.query(sql, params);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("Error getServices:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// DELETE Service
export const deleteService = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query("DELETE FROM layanan WHERE idLayanan = ?", [id]);
        res.json({ success: true, message: "Layanan berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// PUT: Update Layanan
export const updateService = async (req, res) => {
    try {
        const { id } = req.params; // idLayanan
        const { namaLayanan, deskripsiLayanan, estimasiWaktu, perkiraanHarga } = req.body;

        // Query Update ke tabel layanan
        // Note: Kolom 'status' tidak di-update karena belum ada di DB Anda
        const sql = `
            UPDATE layanan 
            SET namaLayanan = ?, 
                deskripsiLayanan = ?, 
                estimasiWaktu = ?, 
                perkiraanHarga = ? 
            WHERE idLayanan = ?
        `;

        const [result] = await db.query(sql, [
            namaLayanan, 
            deskripsiLayanan, 
            estimasiWaktu, 
            perkiraanHarga, 
            id
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Layanan tidak ditemukan" });
        }

        res.json({ success: true, message: "Data layanan berhasil diperbarui" });

    } catch (error) {
        console.error("Error updateService:", error);
        res.status(500).json({ success: false, message: "Gagal mengupdate data" });
    }
};

// GET: Ambil 1 Layanan berdasarkan ID
export const getServiceById = async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `
            SELECT idLayanan, namaLayanan, deskripsiLayanan, perkiraanHarga, estimasiWaktu, 'Aktif' as status_dummy 
            FROM layanan 
            WHERE idLayanan = ?
        `;
        const [rows] = await db.query(sql, [id]);

        if (rows.length === 0) return res.status(404).json({ success: false, message: "Layanan tidak ditemukan" });

        res.json({ success: true, data: rows[0] });
    } catch (error) {
        console.error("Error getServiceById:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};


// POST: Tambah Layanan Baru
export const createService = async (req, res) => {
    try {
        const { namaLayanan, deskripsiLayanan, estimasiWaktu, perkiraanHarga } = req.body;

        // 1. GENERATE ID OTOMATIS (Format: LAY000000x -> 7 Digit Angka)
        const [rows] = await db.query("SELECT idLayanan FROM layanan ORDER BY idLayanan DESC LIMIT 1");
        
        let newId = "LAY0000001"; // Default awal jika tabel kosong
        
        if (rows.length > 0) {
            const lastId = rows[0].idLayanan; // Contoh dari DB: LAY0000010
            const numberPart = parseInt(lastId.substring(3)); // Ambil angka setelah "LAY" -> 10
            const nextNumber = numberPart + 1; // 11
            
            // KOREKSI DI SINI: Ubah 6 menjadi 7
            newId = "LAY" + nextNumber.toString().padStart(7, "0"); 
            // Hasil: LAY0000011
        }

        // 2. INSERT KE DATABASE
        const sql = `
            INSERT INTO layanan (idLayanan, namaLayanan, deskripsiLayanan, estimasiWaktu, perkiraanHarga) 
            VALUES (?, ?, ?, ?, ?)
        `;

        await db.query(sql, [
            newId, 
            namaLayanan, 
            deskripsiLayanan, 
            estimasiWaktu, 
            perkiraanHarga
        ]);

        res.json({ success: true, message: "Layanan berhasil ditambahkan", newId });

    } catch (error) {
        console.error("Error createService:", error);
        res.status(500).json({ success: false, message: "Gagal menambah layanan" });
    }
};

// GET: Ambil Semua Sparepart (Support Search & Filter Tipe)
export const getSpareparts = async (req, res) => {
    try {
        const { search, tipe } = req.query;
        
        let sql = "SELECT * FROM sparepart WHERE 1=1";
        const params = [];

        // Filter Search (ID atau Nama)
        if (search) {
            sql += " AND (namaSparepart LIKE ? OR idSparepart LIKE ?)";
            params.push(`%${search}%`, `%${search}%`);
        }

        // Filter Tipe (Jika user memilih tipe tertentu)
        if (tipe && tipe !== 'Semua Tipe') {
            sql += " AND tipeSparepart = ?";
            params.push(tipe);
        }

        sql += " ORDER BY idSparepart ASC";

        const [rows] = await db.query(sql, params);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error("Error getSpareparts:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// DELETE: Hapus Sparepart
export const deleteSparepart = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query("DELETE FROM sparepart WHERE idSparepart = ?", [id]);
        res.json({ success: true, message: "Sparepart berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET: Ambil 1 Sparepart berdasarkan ID
export const getSparepartById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query("SELECT * FROM sparepart WHERE idSparepart = ?", [id]);

        if (rows.length === 0) return res.status(404).json({ success: false, message: "Sparepart tidak ditemukan" });

        res.json({ success: true, data: rows[0] });
    } catch (error) {
        console.error("Error getSparepartById:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// PUT: Update Data Sparepart
export const updateSparepart = async (req, res) => {
    try {
        const { id } = req.params;
        const { namaSparepart, merkSparepart, tipeSparepart, stokSparepart, hargaSparepart, deskripsiSparepart } = req.body;

        const sql = `
            UPDATE sparepart 
            SET namaSparepart = ?, 
                merkSparepart = ?, 
                tipeSparepart = ?, 
                stokSparepart = ?, 
                hargaSparepart = ?,
                deskripsiSparepart = ?
            WHERE idSparepart = ?
        `;

        const [result] = await db.query(sql, [
            namaSparepart, 
            merkSparepart, 
            tipeSparepart, 
            stokSparepart, 
            hargaSparepart, 
            deskripsiSparepart,
            id
        ]);

        if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Gagal update, ID tidak ditemukan" });

        res.json({ success: true, message: "Data sparepart berhasil diperbarui" });

    } catch (error) {
        console.error("Error updateSparepart:", error);
        res.status(500).json({ success: false, message: "Gagal mengupdate data" });
    }
};

// POST: Tambah Sparepart Baru
export const createSparepart = async (req, res) => {
    try {
        const { 
            namaSparepart, merkSparepart, tipeSparepart, 
            stokSparepart, hargaSparepart, deskripsiSparepart 
        } = req.body;

        // 1. GENERATE ID OTOMATIS (Format: PARTxxxxxx -> 6 Digit Angka)
        const [rows] = await db.query("SELECT idSparepart FROM sparepart ORDER BY idSparepart DESC LIMIT 1");
        
        let newId = "PART000001"; // Default jika tabel kosong
        
        if (rows.length > 0) {
            const lastId = rows[0].idSparepart; // Contoh: PART000050
            const numberPart = parseInt(lastId.substring(4)); // Ambil angka setelah "PART" -> 50
            const nextNumber = numberPart + 1; // 51
            
            // Format 6 digit angka (sesuai data dummy PART000001)
            newId = "PART" + nextNumber.toString().padStart(6, "0"); 
            // Hasil: PART000051
        }

        // 2. INSERT KE DATABASE
        const sql = `
            INSERT INTO sparepart (idSparepart, namaSparepart, merkSparepart, tipeSparepart, stokSparepart, hargaSparepart, deskripsiSparepart) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        await db.query(sql, [
            newId, 
            namaSparepart, 
            merkSparepart, 
            tipeSparepart, 
            stokSparepart, 
            hargaSparepart, 
            deskripsiSparepart
        ]);

        res.json({ success: true, message: "Sparepart berhasil ditambahkan", newId });

    } catch (error) {
        console.error("Error createSparepart:", error);
        res.status(500).json({ success: false, message: "Gagal menambah sparepart" });
    }
};

// GET: Laporan & Statistik
export const getLaporan = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        // Filter berdasarkan tanggalMasuk servis
        let dateFilter = "";
        const params = [];

        if (startDate && endDate) {
            dateFilter = "AND s.tanggalMasuk BETWEEN ? AND ?";
            params.push(startDate, endDate);
        }

        // --- QUERY UTAMA ---
        // 1. Ambil data Servis
        // 2. Join Pembayaran (untuk uang real)
        // 3. Join Reservasi & Customer (untuk nama orang)
        // 4. Subquery detailservislayanan (untuk list layanan)
        const sql = `
            SELECT 
                s.idServis,
                s.tanggalMasuk,
                s.statusServis,
                
                -- Info Customer dari Reservasi
                r.platMobil,
                COALESCE(c.namaCustomer, 'Guest') as namaCustomer,

                -- Info Keuangan dari Tabel Pembayaran
                COALESCE(p.jumlahPembayaran, 0) as totalBiaya,
                p.statusPembayaran,
                p.metodePembayaran,

                -- List Layanan (Gabungan string koma)
                (
                    SELECT GROUP_CONCAT(l.namaLayanan SEPARATOR ', ')
                    FROM detailservislayanan dsl
                    JOIN layanan l ON dsl.idLayanan = l.idLayanan
                    WHERE dsl.idServis = s.idServis
                ) as list_layanan,

                -- List Sparepart (Gabungan string koma + qty)
                (
                    SELECT GROUP_CONCAT(CONCAT(sp.namaSparepart, ' (', dsp.qty, ')') SEPARATOR ', ')
                    FROM detailservissparepart dsp
                    JOIN sparepart sp ON dsp.idSparepart = sp.idSparepart
                    WHERE dsp.idServis = s.idServis
                ) as list_sparepart

            FROM servis s
            LEFT JOIN pembayaran p ON s.idServis = p.idServis
            LEFT JOIN reservasi r ON s.idReservasi = r.idReservasi
            LEFT JOIN customer c ON r.idCustomer = c.idCustomer
            WHERE 1=1 ${dateFilter}
            ORDER BY s.tanggalMasuk DESC
        `;

        const [rows] = await db.query(sql, params);

        // --- HITUNG STATISTIK ---
        let stats = {
            totalServis: rows.length,
            servisSelesai: 0,
            menungguBayar: 0,
            totalPendapatan: 0
        };

        rows.forEach(row => {
            const statusServis = row.statusServis?.toLowerCase() || "";
            const statusBayar = row.statusPembayaran?.toLowerCase() || "";
            const uang = parseFloat(row.totalBiaya) || 0;

            // Statistik Servis Selesai
            if (statusServis.includes('selesai')) {
                stats.servisSelesai++;
            }

            // Statistik Keuangan (Hanya hitung jika pembayaran 'Berhasil' / Lunas)
            if (statusBayar.includes('berhasil') || statusBayar.includes('lunas')) {
                stats.totalPendapatan += uang;
            } else {
                stats.menungguBayar++;
            }
        });

        res.json({ success: true, stats, data: rows });

    } catch (error) {
        console.error("Error getLaporan:", error);
        res.status(500).json({ success: false, message: "Server Error: " + error.message });
    }
};