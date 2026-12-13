import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiUrl, readApiResponse } from '../services/api'

export default function EditPost() {
  const { id } = useParams()
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    // Abort the GET request if the route changes or the component unmounts.
    const controller = new AbortController()
    async function fetchPost() {
      try {
        setError(''); setLoading(true)
        const response = await fetch(apiUrl(`/api/posts/${id}`), { signal: controller.signal })
        const data = await readApiResponse(response)
        // The API still enforces ownership on PUT; this check gives a clear frontend response too.
        if (Number(data.post.author_id) !== Number(user?.id)) throw new Error('You cannot edit a post you do not own.')
        setPost(data.post)
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    fetchPost()
    return () => controller.abort()
  }, [id, user?.id])

  // Update the existing post and return to its detail page after a successful response.
  async function handleSubmit(formData) {
    setError(''); setSaving(true)
    try {
      const response = await fetch(apiUrl(`/api/posts/${id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: formData.get('title'), category: formData.get('category'), content: formData.get('content') })
      })
      await readApiResponse(response)
      navigate(`/posts/${id}`, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="page-shell narrow-page">
      <section className="page-heading"><p className="eyebrow">Your writing</p><h1>Edit post</h1></section>
      {loading && <p className="state-message" role="status">Loading post…</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {post && !loading && (
        <section className="editor-card">
          <form action={handleSubmit} className="form-stack">
            <label htmlFor="title">Title</label><input id="title" name="title" defaultValue={post.title} maxLength="200" required />
            <label htmlFor="category">Category</label><input id="category" name="category" defaultValue={post.category} maxLength="50" required />
            <label htmlFor="content">Your story</label><textarea id="content" name="content" rows="12" defaultValue={post.content} maxLength="20000" required />
            <div className="form-actions"><button className="button" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button></div>
          </form>
        </section>
      )}
    </main>
  )
}
