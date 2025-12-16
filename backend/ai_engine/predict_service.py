import sys
import json
import joblib
import os
import warnings

# Matikan warning agar output JSON bersih
warnings.filterwarnings("ignore")

# 1. SETUP PATH FILE (Agar bisa baca .joblib di folder yang sama)
current_dir = os.path.dirname(os.path.abspath(__file__))

def load_model(filename):
    return joblib.load(os.path.join(current_dir, filename))

try:
    # 2. LOAD OTAK AI & KAMUSNYA
    model = load_model('automax_rf_model.joblib')
    le_merk = load_model('encoder_merk.joblib')
    le_tipe = load_model('encoder_tipe.joblib')
    le_layanan = load_model('encoder_layanan.joblib')

    # 3. TERIMA INPUT DARI NODE.JS (via Arguments)
    # Urutan argumen: python script.py [Merk] [Tipe] [Tahun] [KM] [Layanan]
    input_merk = sys.argv[1]
    input_tipe = sys.argv[2]
    input_tahun = int(sys.argv[3])
    input_km = int(sys.argv[4])
    input_layanan = sys.argv[5]

    # 4. FUNGSI SAFE ENCODE (Anti Error kalau ada mobil baru)
    def safe_transform(encoder, value):
        try:
            return encoder.transform([value])[0]
        except ValueError:
            # Jika tidak kenal, pakai index 0 (default)
            return encoder.transform([encoder.classes_[0]])[0]

    # Ubah Text jadi Angka
    merk_encoded = safe_transform(le_merk, input_merk)
    tipe_encoded = safe_transform(le_tipe, input_tipe)
    layanan_encoded = safe_transform(le_layanan, input_layanan)

    # 5. PREDIKSI
    # Format harus sama persis waktu training: [tahun, km, merk, tipe, layanan]
    features = [[input_tahun, input_km, merk_encoded, tipe_encoded, layanan_encoded]]
    
    # Hasil prediksi (float), kita bulatkan jadi int
    prediksi_hari = int(model.predict(features)[0])

    # 6. KIRIM HASIL KE NODE.JS (Print JSON)
    result = {
        "status": "success",
        "prediksi_hari": prediksi_hari,
        "pesan": f"Customer diprediksi kembali dalam {prediksi_hari} hari."
    }
    print(json.dumps(result))

except Exception as e:
    # Kirim error ke Node.js jika gagal
    error_res = {"status": "error", "message": str(e)}
    print(json.dumps(error_res))