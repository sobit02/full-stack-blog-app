import express from 'express'
import { createComment , fetchComments , deleteComment } from '../controllers/commentController.js'
import { verifyToken } from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/posts/:id/comments',verifyToken, createComment)
router.get('/posts/:id/comments',fetchComments)
router.delete('/comments/:id',verifyToken,deleteComment)

export default router