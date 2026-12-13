import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiUrl, readApiResponse } from '../services/api'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // FormData keeps this form simple while the browser handles basic required-field validation.
  async function handleSubmit(formData) {
    setError('')
    setLoading(true)
    try {
      const response = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.get('email'), password: formData.get('password') })
      })
      const data = await readApiResponse(response)
      login(data.token)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-layout">
      <section className="form-card">
        <p className="eyebrow">Welcome back</p><h1>Log in to Inks<span>pace</span></h1>
        <p className="form-intro">Pick up where you left off.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <form action={handleSubmit} className="form-stack">
          <label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required />
          <label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required />
          <button className="button button-full" type="submit" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
        </form>
        <p className="form-footnote">New here? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  )
}
