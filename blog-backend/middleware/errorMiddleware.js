// Centralised API error handling keeps client responses consistent.
export const errors = (err, req, res, next) => {
  console.error(err)

  // Express body-parser marks malformed JSON with this error type.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body' })
  }

  // A rejected CORS origin is a client configuration issue, not a server crash.
  if (err.message === 'Origin is not allowed by CORS') {
    return res.status(403).json({ message: 'This origin is not allowed' })
  }

  // Translate common PostgreSQL constraint errors into actionable client responses.
  const databaseErrors = {
    '23505': [409, 'Email, username, or another unique value already exists'],
    '23503': [400, 'Referenced resource does not exist'],
    '23502': [400, 'A required field is missing'],
    '22P02': [400, 'Invalid value provided'],
    '22001': [400, 'One or more fields exceed the allowed length']
  }
  const databaseError = databaseErrors[err.code]
  if (databaseError) return res.status(databaseError[0]).json({ message: databaseError[1] })

  // Do not expose stack traces or database internals to production clients.
  const message = process.env.NODE_ENV === 'production' ? 'Server error' : (err.message || 'Server error')
  return res.status(500).json({ message })
}
