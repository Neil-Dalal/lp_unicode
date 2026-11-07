import express from 'express';
import { createAuction, getAuctions, getAuctionById, getMyAuctions, updateAuction, deleteAuction } from '../controllers/auctionController.js';
import verifyToken from '../middleware/auth.js';
import authorize from '../middleware/authorize.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/', getAuctions);
router.get('/mine', verifyToken, authorize('seller', 'admin'), getMyAuctions);
router.get('/:id', getAuctionById);
router.post('/', verifyToken, authorize('seller', 'admin'), upload.array('images', 5), createAuction);
router.put('/:id', verifyToken, authorize('seller', 'admin'), upload.array('images', 5), updateAuction);
router.delete('/:id', verifyToken, authorize('seller', 'admin'), deleteAuction);

export default router;
