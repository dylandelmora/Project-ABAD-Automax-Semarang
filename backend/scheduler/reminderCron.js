import cron from 'node-cron';
import db from '../config/db.js';
import { sendWhatsAppMessage } from '../utils/waGateway.js';

export const startReminderJob = () => {
    // JADWAL: '* * * * *' artinya Cek Setiap Menit (BIAR BISA LANGSUNG DITEST)
    // Nanti kalau sudah oke, ganti jadi '0 8 * * *' (Jam 8 Pagi)
    cron.schedule('* 8 * * *', async () => {
        
        let connection;
        try {
            connection = await db.getConnection();

            // Ambil yang statusnya Pending
            // DAN Tanggal Prediksinya HARI INI atau SEBELUMNYA (Biar ke-trigger pas test)
            const query = `
                SELECT r.idReminder, r.tanggalPrediksi, r.platMobil, c.namaCustomer, c.noTlpCustomer
                FROM ServiceReminders r
                JOIN Customer c ON r.idCustomer = c.idCustomer08
                WHERE 
                    r.statusReminder = 'Pending' AND
                    DATE(r.tanggalPrediksi) <= CURDATE() 
            `;
            
            const [targets] = await connection.query(query);

            if (targets.length > 0) {
                console.log(`📢 Mengirim WA ke ${targets.length} orang...`);
                
                for (const item of targets) {
                    const pesan = `Halo Kak *${item.namaCustomer}*! 👋\n\n` +
                                  `Sistem Automax mendeteksi mobil *${item.platMobil}* waktunya servis rutin.\n` +
                                  `Prediksi AI: *${new Date(item.tanggalPrediksi).toLocaleDateString('id-ID')}*\n\n` +
                                  `Yuk booking sekarang di Aplikasi Automax!`;

                    const nomorTujuan = item.noTlpCustomer; 

                    const sent = await sendWhatsAppMessage(nomorTujuan, pesan);

                    if (sent) {
                        await connection.query(
                            `UPDATE ServiceReminders SET statusReminder = 'Sent' WHERE idReminder = ?`,
                            [item.idReminder]
                        );
                    }
                }
            }

        } catch (error) {
            console.error('❌ [CRON ERROR]', error);
        } finally {
            if (connection) connection.release();
        }
    });
    
    console.log('🕒 Sistem Penjadwal Aktif (Cek Tiap Menit)');
};