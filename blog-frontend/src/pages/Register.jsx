import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiUrl, readApiResponse } from '../services/api'

export default function Register() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Send only the fields expected by the registration endpoint.
  async function handleSubmit(formData) {
    setError('')
    setLoading(true)
    try {
      const response = await fetch(apiUrl('/api/auth/register'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: formData.get('username'), email: formData.get('email'), password: formData.get('password') })
      })
      await readApiResponse(response)
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-layout">
      <section className="form-card">
        <p className="eyebrow">Join the community</p><h1>Create your account</h1>
        <p className="form-intro">A space for your ideas and stories.</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <form action={handleSubmit} className="form-stack">
          <label htmlFor="username">Username</label><input id="username" name="username" type="text" autoComplete="username" maxLength="255" required />
          <label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" maxLength="255" required />
          <label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="new-password" minLength="8" required />
          <button className="button button-full" type="submit" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className="form-footnote">Already registered? <Link to="/login">Log in</Link></p>
      </section>
    </main>
  )
}
