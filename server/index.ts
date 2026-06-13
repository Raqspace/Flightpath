import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { buildDisruptionCase, type DisruptionIntake } from './services/disruptionBuilder.js'
import { isAviationStackConfigured } from './services/aviationStack.js'

const app = express()
const PORT = Number(process.env.PORT) || 3001

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    aviationstack: isAviationStackConfigured(),
  })
})

app.post('/api/disruption-check', async (req, res) => {
  try {
    const body = req.body as DisruptionIntake
    if (!body.flightNumber?.trim() && !body.prompt?.trim()) {
      res.status(400).json({ error: 'Enter a flight number or describe what happened' })
      return
    }
    const caseState = await buildDisruptionCase(body)
    res.json(caseState)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    res.status(400).json({ error: message })
  }
})

app.listen(PORT, () => {
  console.log(`Flightpath API running on http://localhost:${PORT}`)
  console.log('AviationStack configured:', isAviationStackConfigured())
})
