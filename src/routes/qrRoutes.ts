import { Router } from 'express';
import { QRController } from '../controllers/qrController';

const router = Router();

// GET /qr/scan - Display current riddle or unlock prompt
router.get('/scan', QRController.scan);

// POST /qr/unlock - Unlock riddle with start word or previous answer
router.post('/unlock', QRController.unlock);

// GET /qr/reset - Reset the game session
router.get('/reset', QRController.reset);

export default router;