// FILE: backend/routes/reservationRoutes.js
import express from 'express';

// PERBAIKAN DISINI: Sesuaikan dengan nama file di screenshot (reservationController.js)
import { createReservasi, checkReservasi, rescheduleReservasi, getReservasiById, getAllLayanan} from '../controllers/reservationController.js'; 

const router = express.Router();

router.post('/create', createReservasi);
router.post('/check', checkReservasi);
router.put('/reschedule', rescheduleReservasi);
router.get('/layanan', getAllLayanan);
router.get('/:id', getReservasiById);

export default router;