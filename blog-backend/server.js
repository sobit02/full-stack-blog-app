import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { pool } from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import postRoutes from './routes/postRoutes.js'
import commentRoutes from './routes/commentRoutes.js'
import { errors } from './middleware/errorMiddleware.js'

// Fail fast when required secrets or database settings are missing.
const requiredEnv = ['JWT_SECRET', 'DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'DB_PORT']
for (const key of requiredEnv) {
  if (!process.env[key]) throw new Error(`${key} is missing from environment variables`)
}

const PORT = Number(process.env.PORT) || 5000
const app = express()

// Allow the local Vite app and explicitly configured production frontend origins.
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',').map((origin) => origin.trim()).filter(Boolean)
app.use(cors({
  origin(origin, callback) {
    // Requests without an Origin header include curl and server-to-server health checks.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
    return callback(new Error('Origin is not allowed by CORS'))
  }
}))
app.use(express.json({ limit: '1mb' })) // Bound JSON payload size to reduce accidental oversized requests.

// Keep API route prefixes in one place so frontend requests remain predictable.
app.use('/api/auth', authRoutes)
app.use('/api/posts', postRoutes)
app.use('/api', commentRoutes)

app.get('/', (_req, res) => res.json({ message: 'Blog API is running' }))

// Health checks report database availability without exposing credentials or SQL details.
app.get('/api/health', async (_req, res, next) => {
  try {
    await pool.query('SELECT 1')
    res.status(200).json({ status: 'OK', database: 'Connected' })
  } catch (error) {
    next(error)
  }
})

// Keep the central error handler after all routes so it receives forwarded errors.
app.use(errors)

// Verify database connectivity before accepting traffic.
const server = await (async () => {
  try {
    await pool.query('SELECT 1')
    console.log('Database successfully connected')
    return app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
  } catch (error) {
    console.error('Failed to start server:', error.message)
    process.exit(1)
  }
})()

// Close HTTP and PostgreSQL connections cleanly during platform restarts or shutdown.
async function shutdown(signal) {
  console.log(`${signal} received. Shutting down...`)
  server.close(async () => {
    await pool.end()
    process.exit(0)
  })
}
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
