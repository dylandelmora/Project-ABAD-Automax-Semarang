// backend/routes/aiRoutes.js
import express from 'express';
import { getPrediction } from '../controllers/aiController.js';

const router = express.Router();

// Endpoint: POST /api/ai/predict
router.post('/predict', getPrediction);

export default router;