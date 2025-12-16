import express from 'express';
import { getServisByCustomer, getServisDetail, processPembayaran } from '../controllers/servisController.js';

const router = express.Router();

router.get('/history/:idCustomer', getServisByCustomer);
router.get('/detail/:id', getServisDetail); // <--- Route Baru Detail
router.post('/bayar', processPembayaran);   // <--- Route Baru Bayar



export default router;