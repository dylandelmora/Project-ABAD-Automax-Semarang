import db from '../config/db.js'; 
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

// LOGIN STAFF
// Endpoint ini hanya menerima emailStaff dan passwordStaff
export const loginStaff = async (req, res) => {
  const { emailStaff, passwordStaff } = req.body;

  // Validasi Input
  if (!emailStaff || !passwordStaff) {
    return res.status(400).json({ message: "Email dan password wajib diisi." });
  }

  let connection;
  try {
    connection = await db.getConnection();

    // 1. Cari data di tabel STAFF berdasarkan emailStaff
    const [rows] = await connection.query(
      'SELECT * FROM staff WHERE emailStaff = ?', 
      [emailStaff]
    );

    // 2. Cek jika email tidak ditemukan
    if (rows.length === 0) {
      connection.release();
      return res.status(400).json({ message: 'Akun staff tidak ditemukan!' });
    }

    const staff = rows[0];

    // 3. Bandingkan password yang diinput dengan hash di database
    const isMatch = await bcrypt.compare(passwordStaff, staff.passwordStaff);
    if (!isMatch) {
      connection.release();
      return res.status(401).json({ message: 'Password salah!' });
    }

    // 4. Buat token JWT
    // Payload menyertakan posisiStaff sebagai 'role' untuk otorisasi di frontend
    const token = jwt.sign(
      { 
        idStaff: staff.idStaff, 
        email: staff.emailStaff,
        role: staff.posisiStaff, // Menggunakan posisiStaff (misal: 'Admin', 'Gudang')
        type: 'staff'            // Penanda bahwa token ini milik Staff
      },
      'secretKey', // Ganti dengan process.env.JWT_SECRET saat production
      { expiresIn: '8h' } // Token staff valid selama 8 jam (jam kerja)
    );

    // 5. Siapkan data staff untuk dikirim ke client (Hapus password dari object)
    const staffDataToReturn = { ...staff };
    delete staffDataToReturn.passwordStaff; 

    res.json({
      message: 'Login staff berhasil!',
      token,
      staff: staffDataToReturn 
    });

  } catch (error) {
    console.error('Error saat login staff:', error);
    res.status(500).json({ 
        message: 'Terjadi kesalahan pada server.',
        error: error.message
    });
  } finally {
    if (connection) connection.release(); 
  }
};