import * as Customer from '../models/customerModel.js';
import db from '../config/db.js'; 
import bcrypt from 'bcryptjs';

export const getCustomers = (req, res) => {
  Customer.getAllCustomers((err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json(result);
  });
};

export const getCustomer = (req, res) => {
  Customer.getCustomerById(req.params.id, (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json(result[0]);
  });
};

export const addCustomer = (req, res) => {
  Customer.createCustomer(req.body, (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Customer added successfully', id: result.insertId });
  });
};

export const updateCustomer = (req, res) => {
  Customer.updateCustomer(req.params.id, req.body, (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Customer updated successfully' });
  });
};

export const deleteCustomer = (req, res) => {
  Customer.deleteCustomer(req.params.id, (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Customer deleted successfully' });
  });
};

export const addMobil = async (req, res) => {
  const { 
    platMobil, 
    idCustomer, 
    namaMobil, 
    merkMobil, 
    tipeMobil, 
    tipeMesin, 
    tahunProduksi 
  } = req.body;

  // Validasi sederhana
  if (!platMobil || !idCustomer || !namaMobil || !merkMobil) {
    return res.status(400).json({ message: 'Plat mobil, ID Customer, Nama, dan Merk wajib diisi.' });
  }

  let connection;
  try {
    connection = await db.getConnection();
    
    // Data yang akan dimasukkan ke tabel Mobil
    const newMobil = {
      platMobil,
      idCustomer,
      namaMobil,
      merkMobil,
      tipeMobil,
      tipeMesin,
      tahunProduksi
    };

    // Masukkan ke database
    await connection.query(
      'INSERT INTO Mobil SET ?',
      newMobil
    );

    res.status(201).json({ message: 'Data mobil berhasil ditambahkan!' });

  } catch (error) {
    console.error('Error saat menambah mobil:', error);
    // Cek error duplikat plat nomor
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Plat mobil ini sudah terdaftar.' });
    }
    res.status(500).json({ 
        message: 'Terjadi kesalahan pada server.',
        error: error.message
    });
  } finally {
    if (connection) connection.release();
  }
};

// --- FUNGSI BARU UNTUK EDIT PROFIL ---

/**
 * @route   GET /api/customers/mobil/:idCustomer
 * @desc    Mengambil semua data mobil milik satu customer
 */
export const getMobilByCustomer = async (req, res) => {
  const { idCustomer } = req.params; // Ambil ID dari URL
  let connection;

  try {
    connection = await db.getConnection();
    
    const [rows] = await connection.query(
      'SELECT * FROM Mobil WHERE idCustomer = ?',
      [idCustomer]
    );

    res.status(200).json(rows); 

  } catch (error) {
    console.error('Error mengambil data mobil:', error);
    res.status(500).json({ 
        message: 'Terjadi kesalahan pada server.',
        error: error.message
    });
  } finally {
    if (connection) connection.release();
  }
};

/**
 * @route   PUT /api/customers/update-profil/:idCustomer
 * @desc    Memperbarui data profil customer
 */
export const updateCustomerProfil = async (req, res) => {
  const { idCustomer } = req.params; // Ambil ID dari URL
  // Ambil data dari form
  const { alamatCustomer, noTlpCustomer, emailCustomer } = req.body;

  if (!alamatCustomer || !noTlpCustomer || !emailCustomer) {
    return res.status(400).json({ message: 'Alamat, No Telepon, dan Email tidak boleh kosong.' });
  }

  let connection;
  try {
    connection = await db.getConnection();

    await connection.query(
      'UPDATE Customer SET alamatCustomer = ?, noTlpCustomer = ?, emailCustomer = ? WHERE idCustomer = ?',
      [alamatCustomer, noTlpCustomer, emailCustomer, idCustomer]
    );

    res.status(200).json({ message: 'Profil berhasil diperbarui!' });

  } catch (error) {
    console.error('Error update profil:', error);
    
    // Cek jika email baru sudah dipakai orang lain
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Email tersebut sudah digunakan oleh akun lain.' });
    }
    
    res.status(500).json({ 
        message: 'Terjadi kesalahan pada server.',
        error: error.message
    });
  } finally {
    if (connection) connection.release();
  }
};



/**
 * @route   PUT /api/customers/change-password
 * @desc    Mengubah password customer
 */
export const changePassword = async (req, res) => {
  // 1. Ambil data dari body (yang dikirim frontend)
  const { idCustomer, oldPassword, newPassword } = req.body;

  if (!idCustomer || !oldPassword || !newPassword) {
    return res.status(400).json({ message: 'Semua field (ID, password lama, password baru) wajib diisi.' });
  }

  let connection;
  try {
    connection = await db.getConnection();

    // 2. Ambil password (yang di-hash) dari database
    //    GANTI 'password' jika nama kolom Anda berbeda (mis: 'kataSandi', 'passwordCustomer')
    const [rows] = await connection.query(
      'SELECT passwordCustomer FROM Customer WHERE idCustomer = ?',
      [idCustomer]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Customer tidak ditemukan.' });
    }

    // 3. Bandingkan password lama yang diketik user dengan yang ada di DB
    const storedHash = rows[0].passwordCustomer; 
    const isMatch = await bcrypt.compare(oldPassword, storedHash);

    if (!isMatch) {
      // Jika password lama tidak cocok
      return res.status(401).json({ message: 'Password lama Anda salah.' });
    }

    // 4. Jika cocok, hash password yang BARU
    const salt = await bcrypt.genSalt(10);
    const newHashedPassword = await bcrypt.hash(newPassword, salt);

    // 5. Update password baru ke database
    await connection.query(
  'UPDATE Customer SET passwordCustomer = ? WHERE idCustomer = ?',
  [newHashedPassword, idCustomer]
  );

    res.status(200).json({ message: 'Password berhasil diperbarui!' });

  } catch (error) {
    console.error('Error saat ubah password:', error);
    res.status(500).json({
      message: 'Terjadi kesalahan pada server.',
      error: error.message
    });
  } finally {
    if (connection) connection.release();
  }
};

/**
 * @route   DELETE /api/customers/mobil/:platMobil
 * @desc    Menghapus data mobil berdasarkan plat nomor
 */
export const deleteMobil = async (req, res) => {
  const { platMobil } = req.params; // Ambil platMobil dari parameter URL
  let connection;

  if (!platMobil) {
    return res.status(400).json({ message: 'Plat mobil diperlukan.' });
  }

  try {
    connection = await db.getConnection();
    
    // Hapus mobil dari database
    const [result] = await connection.query(
      'DELETE FROM Mobil WHERE platMobil = ?',
      [platMobil]
    );

    // Cek apakah ada baris yang terhapus
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Mobil dengan plat nomor tersebut tidak ditemukan.' });
    }

    res.status(200).json({ message: 'Mobil berhasil dihapus.' });

  } catch (error) {
    console.error('Error saat hapus mobil:', error);
    res.status(500).json({ 
      message: 'Terjadi kesalahan pada server.',
      error: error.message
    });
  } finally {
    if (connection) connection.release();
  }
};