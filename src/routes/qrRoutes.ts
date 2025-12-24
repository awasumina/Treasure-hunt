import { Router } from 'express';
import { QRController } from '../controllers/qrController';

const router = Router();

// GET /qr/scan - Display current riddle and password prompt
router.get('/scan', QRController.scan);

// POST /qr/unlock - Unlock riddle with previous word
router.post('/unlock', QRController.unlock);

// POST /qr/verify - Verify password and proceed
router.post('/verify', QRController.verify);

// GET /qr/reset - Reset the game session
router.get('/reset', QRController.reset);

export default router;