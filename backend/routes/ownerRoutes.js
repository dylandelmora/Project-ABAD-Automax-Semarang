import express from 'express';
// Import createService
import { getServices, deleteService, updateService, getServiceById, createService,
    getSpareparts, deleteSparepart, 
    getSparepartById, updateSparepart,createSparepart,getLaporan } from '../controllers/ownerController.js';

const router = express.Router();

router.get('/services', getServices);
router.get('/services/:id', getServiceById);
router.post('/services', createService); // <-- ROUTE BARU (POST)
router.put('/services/:id', updateService);
router.delete('/services/:id', deleteService);
router.get('/spareparts', getSpareparts);
router.post('/spareparts', createSparepart);
router.get('/spareparts/:id', getSparepartById); // <-- GET By ID
router.put('/spareparts/:id', updateSparepart);  // <-- PUT Update
router.delete('/spareparts/:id', deleteSparepart);
router.get('/laporan', getLaporan);

export default router;