import express from 'express';
// Import controller yang baru saja dibuat
import { getDashboardData } from '../controllers/adminController.js';

const router = express.Router();

// Route ini nanti diakses via: /api/admin/dashboard
router.get('/dashboard', getDashboardData);

export default router;