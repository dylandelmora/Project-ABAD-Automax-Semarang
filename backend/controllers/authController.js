import db from '../config/db.js'; 
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';


const getNextCustomerId = (lastId) => {
  if (!lastId) {
    return 'CU0000001';
  }

  const numPart = lastId.substring(2); 

  const nextNum = parseInt(numPart, 10) + 1;

  return 'CU' + nextNum.toString().padStart(7, '0');
};

// REGISTER (Versi baru dengan Transaction)
export const registerCustomer = async (req, res) => {
  const { namaCustomer, noTlpCustomer, alamatCustomer, emailCustomer, passwordCustomer } = req.body;

  if (!namaCustomer || !emailCustomer || !passwordCustomer) {
    return res.status(400).json({ message: 'Harap isi semua field wajib!' });
  }

  let connection;
  try {
    connection = await db.getConnection();
    await connection.beginTransaction(); // Mulai Transaction

    // 1. Cek email (gunakan 'connection' dari transaction)
    const [emailCheck] = await connection.query(
      'SELECT emailCustomer FROM customer WHERE emailCustomer = ?',
      [emailCustomer]
    );

    if (emailCheck.length > 0) {
      await connection.rollback(); // Batalkan transaction
      return res.status(400).json({ message: 'Email sudah terdaftar!' });
    }

    
    const [lastCustomer] = await connection.query(
      "SELECT idCustomer FROM customer WHERE idCustomer LIKE 'CU%' ORDER BY idCustomer DESC LIMIT 1 FOR UPDATE"
    );

    const lastId = lastCustomer.length > 0 ? lastCustomer[0].idCustomer : null;
    const newCustomerId = getNextCustomerId(lastId);

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(passwordCustomer, 10);

    // 4. INSERT data baru
    await connection.query(
      'INSERT INTO customer (idCustomer, namaCustomer, noTlpCustomer, alamatCustomer, emailCustomer, passwordCustomer, statusAkun) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [newCustomerId, namaCustomer, noTlpCustomer, alamatCustomer, emailCustomer, hashedPassword, 'Aktif']
    );

    // 5. Jika semua berhasil, simpan perubahan
    await connection.commit();

    res.status(201).json({ 
      message: 'Registrasi berhasil!', 
      idCustomer: newCustomerId 
    });

  } catch (error) {
    // 6. Jika ada error, batalkan semua perubahan
    if (connection) await connection.rollback();
    
    console.error('Error saat registrasi:', error);
    res.status(500).json({ 
        message: 'Terjadi kesalahan pada server.',
        error: error.message
    });
  } finally {
    // 7. Selalu lepaskan koneksi
    if (connection) connection.release();
  }
};

// LOGIN (Biarkan kode login lama Anda, tidak perlu diubah)
// ... (import Anda yang lain seperti db, bcrypt, jwt) ...

// ... (Fungsi registerCustomer Anda yang sudah ada biarkan saja) ...

// LOGIN (Versi baru dengan Async/Await)
export const loginCustomer = async (req, res) => {
  const { emailCustomer, passwordCustomer } = req.body;

  if (!emailCustomer || !passwordCustomer) {
    return res.status(400).json({ message: "Email dan password wajib diisi." });
  }

  let connection;
  try {
    connection = await db.getConnection(); // Ambil koneksi dari pool

    // 1. Cari customer
    const [rows] = await connection.query(
      'SELECT * FROM customer WHERE emailCustomer = ?', 
      [emailCustomer]
    );

    // 2. Cek jika email tidak ditemukan
    if (rows.length === 0) {
      connection.release(); // Lepaskan koneksi
      return res.status(400).json({ message: 'Email tidak ditemukan!' });
    }

    const customer = rows[0];

    // 3. Bandingkan password
    const isMatch = await bcrypt.compare(passwordCustomer, customer.passwordCustomer);
    if (!isMatch) {
      connection.release(); // Lepaskan koneksi
      return res.status(401).json({ message: 'Password salah!' });
    }

    // 4. Buat token
    const token = jwt.sign(
      { 
        idCustomer: customer.idCustomer, 
        email: customer.emailCustomer,
        role: customer.role // (Penting untuk nanti)
      },
      'secretKey', // Ganti ini dengan .env di produksi
      { expiresIn: '1h' }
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