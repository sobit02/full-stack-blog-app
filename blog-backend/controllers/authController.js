import {pool} from '../config/db.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export const registerUser = async (req , res ,next)=> {

 try{
  const { username,email,password } = req.body

  if(typeof username !== "string" || typeof email !== "string" || typeof password !== "string"){
    return res.status(400).json({
      message: "Username, email and password must be strings"
    })
  }

  if(!username || !email || !password) {
   return res.status(400).json({message: 'Missing fields or make password longer'})
  }

  if (password.trim().length === 0 || password.length < 8) {
    return res.status(400).json({
      message: 'Password must contain at least 8 characters'
    })
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    return res.status(400).json({
      message: 'Password cannot exceed 72 bytes'
    })
  }

  const normalizedEmail = email.trim().toLowerCase()
  if (normalizedEmail.length > 255) {
    return res.status(400).json({
      message: 'Email cannot exceed 255 characters'
    })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if(!emailRegex.test(normalizedEmail)){
   return res.status(400).json({message: 'Invalid email address'})
  }

  const trimmedUsername = username.trim()

  if (!trimmedUsername) {
    return res.status(400).json({ message: 'Username cannot be empty' })
  }

  if (trimmedUsername.length > 255) {
    return res.status(400).json({
      message: 'Username cannot exceed 255 characters'
    })
  }

  const existingEmail = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [normalizedEmail]
  )

  if(existingEmail.rows.length > 0){
   return res.status(409).json({message: 'Email already exists'})
  }

  const existingUser = await pool.query(
   'SELECT id FROM users WHERE username = $1',
   [trimmedUsername]
  )

  if(existingUser.rows.length > 0) {
   return res.status(409).json({message: 'Username already taken'})
  }

  const hashedPass = await bcrypt.hash(password,10)

  const result = await pool.query(
   `
   INSERT INTO users (username,email,hashed_pass)
    VALUES($1,$2,$3)
    RETURNING id,username,email
  `,
  [trimmedUsername,normalizedEmail,hashedPass]
  )

  res.status(201).json({
   message: 'User Registered',
   user: result.rows[0]
  })

 }

 catch(error){
  next(error)
 }


}

export const loginUser = async (req,res,next)=>{

 try{
  const { email,password } = req.body

  if(typeof email !== "string" || typeof password !== "string"){
    return res.status(400).json({
       message: "Email and password must be strings"
    })
  }

  if(!email || !password) {
   return res.status(400).json({message: 'Missing fields'})
  }

  if (!email.trim() || !password.trim()) {
    return res.status(400).json({
      message: 'Missing fields'
    })
  }

  const normalizedEmail = email.trim().toLowerCase()

  if (normalizedEmail.length > 255) {
  return res.status(400).json({
    message: 'Email cannot exceed 255 characters'
    })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if(!emailRegex.test(normalizedEmail)){
   return res.status(400).json({message: 'Invalid email address'})
  }

  const existingUser = await pool.query(
   `SELECT id, username, email, hashed_pass FROM users WHERE email = $1 `,
   [normalizedEmail]
  )

  if(existingUser.rows.length === 0){
   return res.status(401).json({message: 'Incorrect password or User does not exist'})
  }

  if(!await bcrypt.compare(password,existingUser.rows[0].hashed_pass)){
    return res.status(401).json({message: 'Incorrect password or User does not exist'})
  }

  const user = existingUser.rows[0]

  const token = jwt.sign(
    {
      id: user.id,
      username: user.username
    },
    process.env.JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: '1h'
    }
  )


  res.status(200).json({
    "message": "Login successful",
    "token": token,
    "user": {
        "id": user.id,
        "username": user.username,
        "email": user.email
    }
  })

 }

 catch(error){
  next(error)
 }

}