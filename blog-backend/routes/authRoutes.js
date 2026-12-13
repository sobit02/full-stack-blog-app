import express from 'express'
import { registerUser , loginUser} from '../controllers/authController.js'
import { verifyToken } from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/register',registerUser)
router.post('/login',loginUser)
router.get('/test', verifyToken, (req,res)=>{
 res.status(200).json({
  message: 'Authentication successful',
  user: req.user
 })
})

export default router