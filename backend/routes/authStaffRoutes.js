import express from 'express';
import { loginStaff } from '../controllers/authStaffController.js';

const router = express.Router();

// Route Login Staff
// Nanti di index.js kita pasang prefix '/auth/staff', jadi url akhirnya:
// POST http://localhost:5000/auth/staff/login
router.post('/login', loginStaff);

export default router;