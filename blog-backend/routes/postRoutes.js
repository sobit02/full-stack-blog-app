import express from 'express'
import { createPost } from '../controllers/postController.js'
import { verifyToken } from '../middleware/authMiddleware.js'
import { getAllPosts, getPostsById , updatePost , deletePost , getMyPosts} from '../controllers/postController.js'

const router = express.Router()

router.post('/', verifyToken , createPost) 
router.get('/',getAllPosts)
router.get('/my-posts',verifyToken,getMyPosts)
router.get('/:id',getPostsById)
router.put('/:id',verifyToken,updatePost)
router.delete('/:id',verifyToken,deletePost)

export default router