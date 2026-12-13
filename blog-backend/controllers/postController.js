import { pool } from "../config/db.js"

export const createPost = async (req, res,next)=> {

 try{

   if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        message: 'Invalid request body'
      })
    }
   
   const {title,content,category} = req.body

   if(!title || !content || !category){
    return res.status(400).json({message: 'Missing title , content or category'})
   }

   if(typeof title !== "string" || typeof content !== "string" || typeof category !== "string"){
    return res.status(400).json({message: 'Invalid type for title , content or category'})
   }

   if(title.trim() === "" || content.trim() === "" || category.trim() === ""){
    return res.status(400).json({message: 'Missing information.'})
   }

   const normalizedTitle = title.trim()
   const normalizedContent = content.trim()
   const normalizedCategory = category.trim()

   if (
      normalizedTitle.length > 200 ||
      normalizedContent.length > 20000 ||
      normalizedCategory.length > 50
    ) {
      return res.status(400).json({
        message: 'One or more fields exceed the maximum allowed length'
      })
    }

   const authorId = req.user.id

   const result = await pool.query(
   `INSERT INTO posts (title,content,category,author_id)
     VALUES($1,$2,$3,$4)
     RETURNING id,title,content,category,author_id,created_at
     `
     ,[normalizedTitle,normalizedContent,normalizedCategory,authorId]
    )

   res.status(201).json({message: 'Post created successfully.',
    post: result.rows[0]})

 }
 catch(error) {
  next(error)
 }

}

export const getAllPosts = async (req,res,next)=> {

 try{
  const {page = '1',limit = '10',category,search} = req.query

  if (category !== undefined && typeof category !== 'string') {
    return res.status(400).json({ message: 'Invalid category' })
  }

  if(search !== undefined && typeof search !== "string"){
    return res.status(400).json({ message: 'Search query must be string'})
  }

  const trimSearch = search?.trim() || null

  const searchPattern = trimSearch ? `%${trimSearch}%` : null

  const normalizedCategory = category?.trim() || null

  const pageNo = Number(page)
  const limitNo = Number(limit)
  
  if(!Number.isInteger(pageNo) || !Number.isInteger(limitNo)) {
    return res.status(400).json({message: 'Invalid page or limit'})
  }

  if(pageNo <= 0 || limitNo <= 0) {
    return res.status(400).json({message: 'Invalid page or limit'})
  }

  if(limitNo > 50){
    return res.status(400).json({message: 'maximum limit reached'})
  }

  const offset = (pageNo - 1) * limitNo

  const countResult = await pool.query(`
    SELECT COUNT(*) AS total FROM posts
    WHERE ($1::TEXT IS NULL OR LOWER(category) = LOWER($1))
    AND (
      $2::TEXT IS NULL
      OR title ILIKE $2
      OR content ILIKE $2
    )
    `,[normalizedCategory,searchPattern])
  
  const totalPosts = Number(countResult.rows[0].total)

  const totalPages = Math.ceil( totalPosts / limitNo )

  const result = await pool.query(`
   SELECT P.id,P.title,P.content,P.category,P.author_id,P.created_at,P.updated_at,U.username
   FROM posts AS P 
   INNER JOIN users AS U 
   ON P.author_id = U.id
   WHERE ($1::TEXT IS NULL OR LOWER(P.category) = LOWER($1))
   AND (
      $2::TEXT IS NULL
      OR P.title ILIKE $2
      OR P.content ILIKE $2
    )
   ORDER BY P.created_at DESC, P.id DESC
   LIMIT $3 OFFSET $4
   `,[normalizedCategory,searchPattern,limitNo,offset])

   return res.status(200).json({
    posts: result.rows,
    pagination: {
      page: pageNo,
      limit: limitNo,
      totalPosts: totalPosts,
      totalPages: totalPages
    }
    })

 }
 catch(error){
  next(error)
 }


}

export const getPostsById = async (req,res,next)=> {
 try{
  const {id} = req.params
  const postId = Number(id)

  if(!Number.isInteger(postId) || postId <= 0){
   return res.status(400).json({message: 'Invalid post Id'})
  }

  const result = await pool.query(`
   SELECT P.id,P.title,P.content,P.category,P.author_id,P.created_at,P.updated_at,U.username
   FROM posts AS P 
   INNER JOIN users AS U 
   ON P.author_id = U.id 
   WHERE P.id = $1
   `,[postId])

  if(result.rows.length === 0){
   return res.status(404).json({message: 'No posts found'})
  }

  res.status(200).json({post: result.rows[0]})
 }
 catch(error){
  next(error)
 }
}

export const updatePost = async (req,res,next)=> {

 try{
  const {id} = req.params
  const postId = Number(id)

  if(!Number.isInteger(postId) || postId <= 0){
   return res.status(400).json({message: 'Invalid post Id'})
  }

  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({
      message: 'Invalid request body'
    })
  }
  const {title,content,category} = req.body

  if(typeof title !== "string" || typeof content !== "string" || typeof category !== "string"){
   return res.status(400).json({message: 'Invalid types for title , content or catgeory'})
  }

  if(!title || !content || !category || 
       title.trim() === "" || content.trim() === "" || category.trim() === ""){
   return res.status(400).json({message: 'Title , content or category missing or empty.'})
  }

  const normalizedTitle = title.trim()
  const normalizedContent = content.trim()
  const normalizedCategory = category.trim()

  if (
    normalizedTitle.length > 200 ||
    normalizedContent.length > 20000 ||
    normalizedCategory.length > 50
  ) {
    return res.status(400).json({
      message: 'One or more fields exceed the maximum allowed length'
    })
  }

  const result = await pool.query(`
   SELECT id FROM posts WHERE id = $1
   `,[postId])

  if(result.rows.length === 0){
   return res.status(404).json({message: 'no post found'})
  }

  const isAuth = await pool.query(`
   SELECT id FROM posts WHERE id = $1 AND author_id = $2
   `,[postId,req.user.id])

  if(isAuth.rows.length === 0){
   return res.status(403).json({message: 'You are not allowed to update this post'})
  }

  const final = await pool.query(`
   UPDATE posts SET title = $1 , content = $2, category = $3 , updated_at = CURRENT_TIMESTAMP
   WHERE id = $4 AND author_id = $5
   RETURNING id,title,content,category,author_id,updated_at
   `,[normalizedTitle,normalizedContent,normalizedCategory,postId,req.user.id ])

  res.status(200).json({
   message: "Post updated successfuly",
   post: final.rows[0]
  })

 }

 catch(error){
  next(error)
 }

}

export const deletePost = async (req,res,next)=> {
  try{

   const {id} = req.params
   const postId = Number(id)

   if(!Number.isInteger(postId) || postId <= 0){
    return res.status(400).json({message: 'Invalid post Id'})
   }

   const isExist = await pool.query(`
    SELECT id FROM posts WHERE id = $1
    `,[postId])

   if(isExist.rows.length === 0){
    return res.status(404).json({message: 'No post found'})
   }

   const isAuth = await pool.query(`
    SELECT id FROM posts WHERE id = $1 AND author_id = $2
    `,[postId,req.user.id])

   if(isAuth.rows.length === 0){
    return res.status(403).json({message: 'You are not allowed to do this operation.'})
   }

   const final = await pool.query(`
    DELETE FROM posts WHERE id = $1 and author_id = $2
    RETURNING id
    `,[postId,req.user.id])

   if (final.rows.length === 0) {
     return res.status(404).json({ message: 'Post not found' })
   }

   res.status(200).json({message: 'Deleted successfully'})

  }

  catch(error){
    next(error)
  }

 }

export const getMyPosts = async (req,res,next)=> {

  try{
    const userId = req.user.id

    const result  = await pool.query(`
      SELECT P.id, P.title, P.content, P.category,
       P.author_id, P.created_at, P.updated_at,
       U.username
      FROM posts AS P
      INNER JOIN users AS U ON P.author_id = U.id
      WHERE P.author_id = $1
      ORDER BY P.created_at DESC, P.id DESC
      `,[userId])

    // Always return an array so frontend code can safely use posts.length and posts.map().
    return res.status(200).json({
      posts: result.rows,
      message: result.rows.length === 0
        ? 'You have no posts currently. Create a post to view it here.'
        : 'Posts fetched successfully'
    })

  }

  catch(error) {
    next(error)
  }


}

 