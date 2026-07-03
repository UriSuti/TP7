import { Router } from 'express';
import { getPosts, addPost } from '../controllers/postController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { validatePost } from '../middlewares/validationMiddleware.js';

const router = Router();

router.get('/', getPosts);
router.post('/', authMiddleware, validatePost, addPost);

export default router;
