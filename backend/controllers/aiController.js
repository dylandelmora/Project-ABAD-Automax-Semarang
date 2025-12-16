import { predictNextService } from '../utils/aiAdapter.js';
import db from '../config/db.js'; // Pastikan import DB koneksi

export const getPrediction = async (req, res) => {
    try {
        const { idCustomer, merk, tipe, tahun, km, layanan, platMobil } = req.body;

        // Validasi
        if (!merk || !tipe || !tahun || !km || !layanan || !platMobil) {
            return res.status(400).json({ message: 'Data tidak lengkap! (Butuh: platMobil, merk, tipe, dll)' });
        }

        console.log(`🤖 AI Memprediksi: ${platMobil} - ${layanan}...`);

        // 1. Panggil AI
        const prediksiHari = await predictNextService(merk, tipe, tahun, km, layanan);

        // 2. Hitung Tanggal Jatuh Tempo
        const today = new Date();
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + prediksiHari);
        const tglJatuhTempo = futureDate.toISOString().split('T')[0];

        // 3. SIMPAN KE DATABASE (TABEL REMINDERS)
        // Cek dulu apakah mobil ini sudah punya reminder pending? Kalau ada, update aja.
        const connection = await db.getConnection();
        
        try {
            // Hapus reminder lama yang statusnya masih 'Pending' (biar gak double)
            await connection.query(
                `DELETE FROM ServiceReminders WHERE platMobil = ? AND statusReminder = 'Pending'`, 
                [platMobil]
            );

            // Insert Reminder Baru
            await connection.query(
                `INSERT INTO ServiceReminders (idCustomer, platMobil, tanggalPrediksi, statusReminder) 
                 VALUES (?, ?, ?, 'Pending')`,
                [idCustomer || 'GUEST', platMobil, tglJatuhTempo]
            );

            console.log(`✅ Reminder tersimpan untuk tanggal ${tglJatuhTempo}`);

        } finally {
            connection.release();
        }

        // 4. Response
        res.status(200).json({
            status: 'success',
            message: 'Prediksi berhasil disimpan!',
            data: {
                platMobil,
                estimasi_kembali: {
                    jumlah_hari: prediksiHari,
                    tanggal_jatuh_tempo: tglJatuhTempo
                }
            }
        });

    } catch (error) {
        console.error("❌ AI Error:", error);
        res.status(500).json({ message: error.message });
    }
};