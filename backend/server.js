import express from 'express';
import cors from 'cors';
import mysql from 'mysql2';
import customerRoutes from './routes/customerRoutes.js';
import authRoutes from './routes/authRoutes.js';

// --- 1. DEFINISIKAN APP DULU ---
const app = express(); 

// --- 2. BARU GUNAKAN MIDDLEWARE ---
app.use(cors());
app.use(express.json());

// ROUTES
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);

// ROUTES
// app.use('/api/customers', customerRoutes);

// // DATABASE CONNECTION
// const db = mysql.createConnection({
//   host: 'localhost',
//   user: 'root',
//   password: '12345', 
//   database: 'automax_db'
// });

// db.connect(err => {
//   if (err) {
//     console.error('Database connection failed:', err.stack);
//     return;
//   }
//   console.log('✅ Connected to MySQL Database!');
// });

// SERVER RUN
const PORT = 4000;
// DEFAULT ROUTE (biar gak 403 pas buka localhost langsung)
app.get('/', (req, res) => {
  res.send('🚀 Backend Automax Reservation aktif dan berjalan!');
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
