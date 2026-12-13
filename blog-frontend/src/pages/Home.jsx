import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl, readApiResponse } from '../services/api'

export default function Home() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    // Abort an in-flight request if the page unmounts before the response arrives.
    const controller = new AbortController()
    async function fetchPosts() {
      try {
        setError('')
        const response = await fetch(apiUrl('/api/posts'), { signal: controller.signal })
        const data = await readApiResponse(response)
        setPosts(Array.isArray(data.posts) ? data.posts : [])
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    fetchPosts()
    return () => controller.abort()
  }, [])

  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">Ideas worth sharing</p>
        <h1>Stories, thoughts, and perspectives.</h1>
        <p>Explore the latest writing from the community.</p>
      </section>
      <section aria-labelledby="latest-posts-heading">
        <div className="section-heading"><h2 id="latest-posts-heading">Latest posts</h2></div>
        {loading && <p className="state-message" role="status">Loading posts…</p>}
        {error && <p className="state-message state-error" role="alert">{error}</p>}
        {!loading && !error && posts.length === 0 && <p className="state-message">No posts yet. Be the first to publish one.</p>}
        {!loading && !error && posts.length > 0 && (
          <div className="post-grid">
            {posts.map((post) => (
              <article className="post-card" key={post.id}>
                <p className="post-category">{post.category}</p>
                <h3>{post.title}</h3>
                <p className="post-excerpt">{post.content.length > 180 ? `${post.content.slice(0, 180)}…` : post.content}</p>
                <div className="post-card-footer"><span>By {post.username}</span><Link className="text-link" to={`/posts/${post.id}`}>Read article <span aria-hidden="true">→</span></Link></div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
