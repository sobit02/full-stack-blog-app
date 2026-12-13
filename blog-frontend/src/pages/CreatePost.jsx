import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiUrl, readApiResponse } from '../services/api'

export default function CreatePost() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Submit the new post with the bearer token so the API can assign its author.
  async function handleSubmit(formData) {
    setError(''); setLoading(true)
    try {
      const response = await fetch(apiUrl('/api/posts'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: formData.get('title'), category: formData.get('category'), content: formData.get('content') })
      })
      const data = await readApiResponse(response)
      navigate(`/posts/${data.post.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-shell narrow-page">
      <section className="page-heading"><p className="eyebrow">Share an idea</p><h1>Write a new post</h1><p>Give your thoughts a title and a place to live.</p></section>
      <section className="editor-card">
        {error && <p className="form-error" role="alert">{error}</p>}
        <form action={handleSubmit} className="form-stack">
          <label htmlFor="title">Title</label><input id="title" name="title" maxLength="200" placeholder="A title that draws readers in" required />
          <label htmlFor="category">Category</label><input id="category" name="category" maxLength="50" placeholder="e.g. Technology" required />
          <label htmlFor="content">Your story</label><textarea id="content" name="content" rows="12" maxLength="20000" placeholder="Start writing…" required />
          <div className="form-actions"><button className="button" type="submit" disabled={loading}>{loading ? 'Publishing…' : 'Publish post'}</button></div>
        </form>
      </section>
    </main>
  )
}
