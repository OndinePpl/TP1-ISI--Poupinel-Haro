import express from 'express'
import cors from 'cors'

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Serveur Jukebox opérationnel' })
})

let tracks = [
  {
    title: 'Exemple de musique en ligne',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    type: 'link'
  }
]

app.get('/api/tracks', (req, res) => {
  res.json(tracks)
})

app.post('/api/tracks', (req, res) => {
  const { title, url, type } = req.body

  if (!url || typeof url !== 'string' || !url.trim()) {
    return res.status(400).json({ error: "L'URL du morceau est requise" })
  }

  const newTrack = {
    title: title && title.trim() ? title.trim() : 'Sans titre',
    url: url.trim(),
    type: type || 'link'
  }

  tracks.push(newTrack)
  return res.status(201).json(newTrack)
})

app.listen(PORT, () => {
  console.log(`Serveur Express démarré sur http://localhost:${PORT}`)
})
