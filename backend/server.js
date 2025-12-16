import express from 'express';
import cors from 'cors';

// --- IMPORT ROUTE ---
import customerRoutes from './routes/customerRoutes.js';
import authRoutes from './routes/authRoutes.js';
import servisRoutes from './routes/servisRoutes.js';
import authStaffRoutes from './routes/authStaffRoutes.js';
import adminServiceRoutes from './routes/adminServiceRoutes.js';
import adminDashboardRoutes from './routes/adminDashboardRoutes.js'; 

// 1. IMPORT KEDUA ROUTE (JANGAN DI-COMMENT)
import adminReservasiRoutes from './routes/adminReservasiRoutes.js'; // Untuk Admin (Walk-In, Tabel)
import reservationRoutes from './routes/reservationRoutes.js';       // Untuk Customer (Booking, Check)

import ownerRoutes from './routes/ownerRoutes.js';
import aiRoutes from './routes/aiRoutes.js';

import { startWhatsApp } from './utils/waGateway.js';     // <-- Import WA
import { startReminderJob } from './scheduler/reminderCron.js'; // <-- Import Cron

const app = express(); 
const PORT = 4000; 

// Middleware
app.use(cors());
app.use(express.json());

// --- ROUTES SETUP ---
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/staff', authStaffRoutes);
app.use('/api/dashboard', adminDashboardRoutes);
app.use('/api/servis', servisRoutes);
app.use('/api/services', adminServiceRoutes);
app.use('/api/admin', adminDashboardRoutes);

// ============================================================
// PERBAIKAN UTAMA DISINI
// ============================================================

// 1. Jalur Customer (Dipakai Frontend Customer: Booking & Cek)
// Mengarah ke file: reservationRoutes.js (yang ada fungsi checkReservasi)
app.use('/api/reservasi', reservationRoutes); 

// 2. Jalur Admin (Dipakai Dashboard Admin)
// Mengarah ke file: adminReservasiRoutes.js (yang ada logic Walk-In)
// Pastikan Frontend Admin menembak ke '/api/admin/reservasi'
app.use('/api/admin/reservasi', adminReservasiRoutes);

// ============================================================

// Owner Routes
app.use('/api/owner', ownerRoutes); 

app.use('/api/ai', aiRoutes);

startWhatsApp();    // 1. Nyalakan WA (Nanti minta scan QR di terminal)
startReminderJob();

app.get('/', (req, res) => {
  res.send(`🚀 Backend Automax Reservation aktif dan berjalan di Port ${PORT}!`);
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));