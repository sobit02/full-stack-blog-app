import { pool } from "../config/db.js"

//POST
export const createComment  = async (req,res,next) => {
 try{
  const {id} = req.params
  const postId = Number(id)

  if(!Number.isInteger(postId) || postId <= 0){
   return res.status(400).json({message: 'Invalid postId'})
  }

  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({
      message: 'Invalid request body'
    })
  }

  const {content} = req.body
  if(!content || typeof content !== "string"|| content.trim() === ""){
   return res.status(400).json({message: 'Content is empty or not string or does not exist'})
  }

  if(content.trim().length > 5000){
    return res.status(400).json({message: 'Content must not exceed 5,000 characters.'})
  }

  const authorId = req.user.id

  const isExist = await pool.query(`
   SELECT id FROM posts WHERE id = $1
   `,[postId])

  if(isExist.rows.length === 0) {
   return res.status(404).json({message: 'No post found to comment'})
  }

  const result = await pool.query(`
   INSERT INTO comments (post_id,user_id,content)
   VALUES($1,$2,$3)
   RETURNING id,post_id,user_id,content,created_at
   `,[postId,authorId,content.trim()])

  res.status(201).json({message: 'Comment posted successfully',
   comment: result.rows[0]
  })

 }

 catch(error){
  next(error)
 }

}

//GET
export const fetchComments = async (req,res,next) => {
 try{
  const {id} = req.params
  const postId = Number(id)

  if(!Number.isInteger(postId) || postId <= 0){
   return res.status(400).json({message: 'Invalid postId'})
  }

  const isExist = await pool.query(`
   SELECT id FROM posts WHERE id = $1
   `,[postId])

  if(isExist.rows.length === 0) {
   return res.status(404).json({message: 'No post found to comment'})
  }

  const result = await pool.query(`
   SELECT C.id, C.post_id ,C.user_id , C.content,C.created_at,
    U.username
   FROM comments AS C 
   INNER JOIN users AS U ON C.user_id = U.id
   WHERE C.post_id = $1
   ORDER BY C.created_at DESC
   `,[postId])

  res.status(200).json({message: 'Comments fetched successfully',comments: result.rows})

 }

 catch(error) {
  next(error)
 }

}

export const deleteComment = async (req,res,next) => {

 try {
  const {id} = req.params
  const commentId = Number(id)

  if(!Number.isInteger(commentId) || commentId <= 0){
   return res.status(400).json({message: 'Invalid commentId'})
  }

  const authorId = req.user.id

  const isExist = await pool.query(`
   SELECT id FROM comments WHERE id = $1 
   `,[commentId])

  if(isExist.rows.length === 0) {
   return res.status(404).json({message: 'No comment found'})
  }

  const isAuth = await pool.query(`
   SELECT id FROM comments WHERE id = $1 AND user_id = $2
   `,[commentId,authorId])
  
  if(isAuth.rows.length === 0) {
   return res.status(403).json({message: 'You are not allowed to do this operation'})
  }

  const result = await pool.query(
   `
   DELETE FROM comments WHERE id = $1 AND user_id = $2
   RETURNING id 
   `,
   [commentId,authorId]
  )

  if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Comment not found' })
  }

  res.status(200).json({message: 'Deleted a comment successfully'})


 }
 
 catch(error) {
  next(error)
 }

}

