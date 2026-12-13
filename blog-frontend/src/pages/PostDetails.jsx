import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiUrl, readApiResponse } from '../services/api'

export default function PostDetails() {
  const { id } = useParams()
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [comments, setComments] = useState([])
  const [commentsLoading, setCommentsLoading] = useState(true)
  const [commentsError, setCommentsError] = useState('')
  const [commentText, setCommentText] = useState('')
  const [commentSubmitting, setCommentSubmitting] = useState(false)
  const [commentError, setCommentError] = useState('')

  useEffect(() => {
    // Fetch the selected post and cancel stale requests when the ID changes.
    const controller = new AbortController()
    async function fetchPost() {
      try {
        setError(''); setLoading(true)
        const response = await fetch(apiUrl(`/api/posts/${id}`), { signal: controller.signal })
        const data = await readApiResponse(response)
        setPost(data.post)
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    fetchPost()
    return () => controller.abort()
  }, [id])

  useEffect(() => {
    // Comments are public to read, so this request does not need the user's token.
    const controller = new AbortController()
    async function fetchComments() {
      try {
        setCommentsError(''); setCommentsLoading(true)
        const response = await fetch(apiUrl(`/api/posts/${id}/comments`), { signal: controller.signal })
        const data = await readApiResponse(response)
        setComments(Array.isArray(data.comments) ? data.comments : [])
      } catch (err) {
        if (err.name !== 'AbortError') setCommentsError(err.message)
      } finally {
        if (!controller.signal.aborted) setCommentsLoading(false)
      }
    }
    fetchComments()
    return () => controller.abort()
  }, [id])

  // Only the owner sees management controls; the backend repeats this check for security.
  const isAuthor = Boolean(user && post && Number(post.author_id) === Number(user.id))

  async function handleDelete() {
    if (!window.confirm('Are you sure you want to delete this post? This cannot be undone.')) return
    setDeleteError(''); setDeleting(true)
    try {
      const response = await fetch(apiUrl(`/api/posts/${id}`), {
        method: 'DELETE', headers: { Authorization: `Bearer ${token}` }
      })
      await readApiResponse(response)
      navigate('/my-posts', { replace: true })
    } catch (err) {
      setDeleteError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  // Submit a comment only for authenticated users and refresh the displayed comment list.
  async function handleCommentSubmit(event) {
    event.preventDefault()
    setCommentError('')
    if (!commentText.trim()) return setCommentError('Write a comment before submitting.')
    setCommentSubmitting(true)
    try {
      const response = await fetch(apiUrl(`/api/posts/${id}/comments`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content: commentText.trim() })
      })
      await readApiResponse(response)
      setCommentText('')
      const refreshed = await fetch(apiUrl(`/api/posts/${id}/comments`))
      const data = await readApiResponse(refreshed)
      setComments(data.comments || [])
    } catch (err) {
      setCommentError(err.message)
    } finally {
      setCommentSubmitting(false)
    }
  }

  // Comment authors can remove their own comments; the API independently verifies ownership.
  async function handleCommentDelete(commentId) {
    if (!window.confirm('Delete this comment?')) return
    try {
      const response = await fetch(apiUrl(`/api/comments/${commentId}`), {
        method: 'DELETE', headers: { Authorization: `Bearer ${token}` }
      })
      await readApiResponse(response)
      setComments((current) => current.filter((comment) => comment.id !== commentId))
    } catch (err) {
      setCommentError(err.message)
    }
  }

  return (
    <main className="page-shell narrow-page">
      {loading && <p className="state-message" role="status">Loading post…</p>}
      {error && <p className="state-message state-error" role="alert">{error}</p>}
      {!loading && !error && !post && <p className="state-message">Post not found.</p>}
      {post && (
        <>
          <article className="article-card">
            <p className="post-category">{post.category}</p><h1>{post.title}</h1>
            <p className="article-meta">By {post.username} · {new Date(post.created_at).toLocaleDateString()}</p>
            {isAuthor && <div className="article-actions"><Link className="button button-secondary" to={`/posts/${post.id}/edit`}>Edit post</Link><button className="button button-danger" onClick={handleDelete} disabled={deleting} type="button">{deleting ? 'Deleting…' : 'Delete post'}</button></div>}
            {deleteError && <p className="form-error" role="alert">{deleteError}</p>}
            <div className="article-content">{post.content}</div>
          </article>
          <section className="comments-section">
            <div className="section-heading"><h2>Comments</h2><span className="comment-count">{comments.length}</span></div>
            {user ? (
              <form className="comment-form" onSubmit={handleCommentSubmit}>
                <label htmlFor="comment-content">Join the conversation</label>
                <textarea id="comment-content" rows="3" maxLength="5000" value={commentText} onChange={(event) => setCommentText(event.target.value)} placeholder="Share a thoughtful response…" required />
                {commentError && <p className="form-error" role="alert">{commentError}</p>}
                <button className="button" type="submit" disabled={commentSubmitting}>{commentSubmitting ? 'Posting…' : 'Post comment'}</button>
              </form>
            ) : <p className="form-footnote"><Link to="/login">Log in</Link> to leave a comment.</p>}
            {commentsLoading && <p className="state-message">Loading comments…</p>}
            {commentsError && <p className="form-error" role="alert">{commentsError}</p>}
            {!commentsLoading && comments.length === 0 && <p className="state-message">No comments yet. Start the conversation.</p>}
            <div className="comment-list">
              {comments.map((comment) => <article className="comment-card" key={comment.id}>
                <div className="comment-header"><strong>{comment.username}</strong><time>{new Date(comment.created_at).toLocaleDateString()}</time></div>
                <p>{comment.content}</p>
                {user && Number(user.id) === Number(comment.user_id) && <button className="text-button" type="button" onClick={() => handleCommentDelete(comment.id)}>Delete comment</button>}
              </article>)}
            </div>
          </section>
        </>
      )}
    </main>
  )
}
