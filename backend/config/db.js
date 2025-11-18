import mysql from 'mysql2';

// 1. Ganti 'createConnection' menjadi 'createPool'
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '12345', 
  database: 'automax_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

pool.getConnection((err, connection) => {
    if (err) {
        console.error('Database pool connection failed:', err.stack);
        return;
    }
    console.log('✅ Connected to MySQL Database Pool! (from config/db.js)');
    connection.release(); // Lepaskan koneksi tes
});


// 3. Ekspor versi "promise" dari POOL
export default pool.promise();