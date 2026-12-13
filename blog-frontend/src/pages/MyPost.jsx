import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiUrl, readApiResponse } from '../services/api'

export default function MyPost() {
  const { token } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    async function fetchMyPosts() {
      try {
        setError('')
        const response = await fetch(apiUrl('/api/posts/my-posts'), {
          headers: { Authorization: `Bearer ${token}` }, signal: controller.signal
        })
        const data = await readApiResponse(response)
        // The API contract always returns posts as an array, including the empty state.
        setPosts(Array.isArray(data.posts) ? data.posts : [])
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    fetchMyPosts()
    return () => controller.abort()
  }, [token])

  return (
    <main className="page-shell">
      <section className="page-heading page-heading-row"><div><p className="eyebrow">Your corner</p><h1>My posts</h1><p>Everything you have published, in one place.</p></div><Link className="button" to="/create-post">Write a post</Link></section>
      {loading && <p className="state-message" role="status">Loading your posts…</p>}
      {error && <p className="state-message state-error" role="alert">{error}</p>}
      {!loading && !error && posts.length === 0 && <div className="empty-card"><h2>Your story starts here.</h2><p>You haven't published anything yet.</p><Link className="button" to="/create-post">Create your first post</Link></div>}
      {!loading && !error && posts.length > 0 && (
        <div className="post-grid">
          {posts.map((post) => <article className="post-card" key={post.id}>
            <p className="post-category">{post.category}</p><h2>{post.title}</h2>
            <p className="post-excerpt">{post.content.length > 180 ? `${post.content.slice(0, 180)}…` : post.content}</p>
            <div className="post-card-footer"><Link className="text-link" to={`/posts/${post.id}`}>View post →</Link><Link className="text-link" to={`/posts/${post.id}/edit`}>Edit</Link></div>
          </article>)}
        </div>
      )}
    </main>
  )
}
