import express from 'express';
import { getUsers, deleteUser } from '../controllers/user.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.get('/', protect, getUsers);
router.delete('/:id', protect, deleteUser);

export default router;