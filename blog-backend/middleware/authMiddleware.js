import jwt from 'jsonwebtoken'

export const verifyToken = (req, res , next)=> {

 try{

  const authHeader = req.headers.authorization

  if(!authHeader){
   return res.status(401).json({message: 'Authorization header is missing.'})
  }

  if(!authHeader.startsWith('Bearer ')){
   return res.status(401).json({message: 'Missing Bearer token.'})
  }

 const [scheme, token, ...extra] = authHeader.split(' ')

  if (scheme !== 'Bearer' || !token || extra.length > 0) {
    return res.status(401).json({ message: 'Invalid authorization header.' })
  }
  const decoded = jwt.verify(token,process.env.JWT_SECRET,{
   algorithms: ['HS256']
  })

  req.user = decoded
  next()

 }

 catch(error){
  return res.status(401).json({
   message: 'Invalid or expired token.'
  })
 }
 
}