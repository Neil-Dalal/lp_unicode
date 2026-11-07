import express from 'express';
import { register, login, generateNewAccessToken } from '../controllers/logic.js';

const router = express.Router();
router.post('/register', register);
router.post('/login', login);
router.post('/refresh', generateNewAccessToken);

export default router;
