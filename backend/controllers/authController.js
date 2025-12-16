import db from '../config/db.js'; 
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// Helper Generator ID
const getNextCustomerId = (lastId) => {
  if (!lastId) {
    return 'CUS0000001'; // Sesuaikan format CUS/CU
  }
  // Ambil angka (asumsi format CUSxxxxxxx atau CUxxxxxxx)
  // Kita gunakan regex untuk ambil angka saja biar aman
  const numPart = lastId.replace(/\D/g, ''); 
  const nextNum = parseInt(numPart, 10) + 1;
  return 'CUS' + nextNum.toString().padStart(7, '0');
};

// REGISTER (LOGIC BARU: MERGE ACCOUNT)
export const registerCustomer = async (req, res) => {
  // Pastikan nama variabel sesuai dengan yang dikirim Frontend
  const { namaCustomer, noTlpCustomer, alamatCustomer, emailCustomer, passwordCustomer } = req.body;

  if (!namaCustomer || !emailCustomer || !passwordCustomer || !noTlpCustomer) {
    return res.status(400).json({ message: 'Harap isi semua field wajib!' });
  }

  let connection;
  try {
    connection = await db.getConnection();
    await connection.beginTransaction(); // Mulai Transaction

    // ---------------------------------------------------------
    // 1. CEK NOMOR HP (Kunci Utama Identifikasi User Lama)
    // ---------------------------------------------------------
    const [existingPhone] = await connection.query(
      'SELECT * FROM customer WHERE noTlpCustomer = ?',
      [noTlpCustomer]
    );

    // --- SKENARIO A: NOMOR HP SUDAH ADA (Potensi Akun Walk-in) ---
    if (existingPhone.length > 0) {
        const user = existingPhone[0];

        // Cek apakah ini akun "Guest/Walk-in"
        // Cirinya: Email mengandung 'guest_' atau '@automax.com' (sesuai logic walk-in sebelumnya)
        const isWalkInAccount = user.emailCustomer.includes('guest_') || user.emailCustomer.includes('@automax.com');

        if (isWalkInAccount) {
            // ACTION: MERGE ACCOUNT (Update akun dummy jadi akun beneran)
            
            // 1. Hash Password Baru
            const hashedPassword = await bcrypt.hash(passwordCustomer, 10);

            // 2. Update Data Customer Lama
            await connection.query(`
                UPDATE customer 
                SET 
                    namaCustomer = ?, 
                    emailCustomer = ?, 
                    passwordCustomer = ?, 
                    alamatCustomer = ?,
                    statusAkun = 'Active' 
                WHERE idCustomer = ?
            `, [namaCustomer, emailCustomer, hashedPassword, alamatCustomer || '-', user.idCustomer]);

            await connection.commit();

            return res.status(200).json({ 
                message: 'Selamat datang kembali! Riwayat servis offline Anda telah berhasil dihubungkan.', 
                idCustomer: user.idCustomer,
                isMerge: true
            });

        } else {
            // Jika No HP ada TAPI bukan akun guest (emailnya valid), berarti duplikat
            await connection.rollback();
            return res.status(400).json({ message: 'Nomor HP sudah terdaftar pada akun lain.' });
        }
    }

    // --- SKENARIO B: NOMOR HP BELUM ADA (CUSTOMER BARU) ---

    // 2. Cek Email (Pastikan email belum dipakai orang lain)
    const [emailCheck] = await connection.query(
      'SELECT emailCustomer FROM customer WHERE emailCustomer = ?',
      [emailCustomer]
    );

    if (emailCheck.length > 0) {
      await connection.rollback();
      return res.status(400).json({ message: 'Email sudah terdaftar!' });
    }

    // 3. Generate ID Baru
    const [lastCustomer] = await connection.query(
      "SELECT idCustomer FROM customer ORDER BY idCustomer DESC LIMIT 1"
    );
    const lastId = lastCustomer.length > 0 ? lastCustomer[0].idCustomer : null;
    const newCustomerId = getNextCustomerId(lastId);

    // 4. Hash password
    const hashedPassword = await bcrypt.hash(passwordCustomer, 10);

    // 5. INSERT data baru
    await connection.query(
      'INSERT INTO customer (idCustomer, namaCustomer, noTlpCustomer, alamatCustomer, emailCustomer, passwordCustomer, statusAkun) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [newCustomerId, namaCustomer, noTlpCustomer, alamatCustomer, emailCustomer, hashedPassword, 'Active']
    );

    await connection.commit();

    res.status(201).json({ 
      message: 'Registrasi berhasil!', 
      idCustomer: newCustomerId,
      isMerge: false
    });

  } catch (error) {
    if (connection) await connection.rollback();
    console.error('Error saat registrasi:', error);
    res.status(500).json({ 
        message: 'Terjadi kesalahan pada server.',
        error: error.message
    });
  } finally {
    if (connection) connection.release();
  }
};

// LOGIN (Tetap menggunakan logic Anda yang sudah benar)
export const loginCustomer = async (req, res) => {
  const { emailCustomer, passwordCustomer } = req.body;

  if (!emailCustomer || !passwordCustomer) {
    return res.status(400).json({ message: "Email dan password wajib diisi." });
  }

  let connection;
  try {
    connection = await db.getConnection();

    // 1. Cari customer
    const [rows] = await connection.query(
      'SELECT * FROM customer WHERE emailCustomer = ?', 
      [emailCustomer]
    );

    // 2. Cek jika email tidak ditemukan
    if (rows.length === 0) {
      connection.release();
      return res.status(400).json({ message: 'Email tidak ditemukan!' });
    }

    const customer = rows[0];

    // 3. Bandingkan password
    const isMatch = await bcrypt.compare(passwordCustomer, customer.passwordCustomer);
    if (!isMatch) {
      connection.release();
      return res.status(401).json({ message: 'Password salah!' });
    }

    // 4. Buat token
    const token = jwt.sign(
      { 
        idCustomer: customer.idCustomer, 
        email: customer.emailCustomer,
        role: 'customer' 
      },
      'secretKey', // Ganti dengan process.env.JWT_SECRET nanti
      { expiresIn: '24h' }
    );

    // 5. Siapkan data untuk dikirim (HAPUS PASSWORD)
    const customerDataToReturn = { ...customer };
    delete customerDataToReturn.passwordCustomer; 

    res.json({
      message: 'Login berhasil!',
      token,
      customer: customerDataToReturn 
    });

  } catch (error) {
    console.error('Error saat login:', error);
    res.status(500).json({ 
        message: 'Terjadi kesalahan pada server.',
        error: error.message
    });
  } finally {
    if (connection) connection.release(); 
  }
};