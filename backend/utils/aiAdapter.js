import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lokasi script python relative dari file ini
const PYTHON_SCRIPT_PATH = path.join(__dirname, '../ai_engine/predict_service.py');

/**
 * Fungsi untuk meminta prediksi ke AI (Python)
 * @param {string} merk - Contoh: "Toyota"
 * @param {string} tipe - Contoh: "Avanza"
 * @param {number} tahun - Contoh: 2018
 * @param {number} km - Contoh: 60000
 * @param {string} layanan - Contoh: "Ganti Oli Ringan"
 * @returns {Promise<number>} Jumlah hari prediksi (misal: 90)
 */
export const predictNextService = (merk, tipe, tahun, km, layanan) => {
    return new Promise((resolve, reject) => {
        
        // Menjalankan perintah: python predict_service.py "Toyota" "Avanza" ...
        const pythonProcess = spawn('python', [
            PYTHON_SCRIPT_PATH,
            merk,
            tipe,
            String(tahun),
            String(km),
            layanan
        ]);

        let dataString = '';

        // Terima data dari Python
        pythonProcess.stdout.on('data', (data) => {
            dataString += data.toString();
        });

        // Terima error (jika ada masalah teknis di python)
        pythonProcess.stderr.on('data', (data) => {
            console.error(`[AI Log]: ${data}`);
        });

        // Saat Python selesai bekerja
        pythonProcess.on('close', (code) => {
            try {
                // Parsing output JSON dari Python
                const result = JSON.parse(dataString);
                
                if (result.status === 'success') {
                    resolve(result.prediksi_hari); // Sukses! Kembalikan angkanya
                } else {
                    reject(new Error(result.message)); // Python ngirim pesan error
                }
            } catch (err) {
                // console.error("Raw output:", dataString); // Debug kalau json rusak
                reject(new Error("Gagal membaca respon dari AI Brain."));
            }
        });
    });
};