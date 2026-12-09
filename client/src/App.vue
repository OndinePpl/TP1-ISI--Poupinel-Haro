<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'

const tracks = ref([])
const audioPlayer = ref(null)
const currentIndex = ref(0)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const statusMessage = ref('')

const repeatMode = ref('list')
const repeatLabels = {
  list: 'Liste',
  track: 'Titre',
  none: '➡ Aucun'
}

const currentTrack = computed(() => tracks.value[currentIndex.value] || null)

async function fetchTracks() {
  try {
    const response = await fetch('http://localhost:3000/api/tracks')
    if (!response.ok) return
    tracks.value = await response.json()
  } catch (err) {
    console.error('Erreur chargement playlist :', err)
  }
}

onMounted(() => {
  fetchTracks()
})

watch(currentTrack, async (newTrack) => {
  currentTime.value = 0
  duration.value = 0

  if (!newTrack || !newTrack.url) {
    isPlaying.value = false
    return
  }

  await nextTick()

  if (audioPlayer.value) {
    audioPlayer.value.currentTime = 0
    audioPlayer.value.load()
    try {
      await audioPlayer.value.play()
      isPlaying.value = true
    } catch {
      isPlaying.value = false
    }
  }
})

async function playTrackAt(index, autoPlay = true) {
  if (tracks.value.length === 0) return

  const sameTrack = currentIndex.value === index
  currentIndex.value = index

  if (sameTrack && audioPlayer.value && autoPlay) {
    currentTime.value = 0
    audioPlayer.value.currentTime = 0
    try {
      await audioPlayer.value.play()
      isPlaying.value = true
    } catch {
      isPlaying.value = false
    }
  }
}

async function togglePlay() {
  if (!audioPlayer.value || !currentTrack.value) return

  if (audioPlayer.value.paused) {
    try {
      await audioPlayer.value.play()
      isPlaying.value = true
    } catch {
      isPlaying.value = false
    }
  } else {
    audioPlayer.value.pause()
    isPlaying.value = false
  }
}

function nextTrack() {
  if (tracks.value.length === 0) return
 const nextIdx = (currentIndex.value + 1) % tracks.value.length
  playTrackAt(nextIdx, true)
}

function prevTrack() {
  if (tracks.value.length === 0) return
  const prevIdx = (currentIndex.value - 1 + tracks.value.length) % tracks.value.length
  playTrackAt(prevIdx, true)
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00'
  const totalSec = Math.floor(seconds)
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function handleTimeUpdate() {
  if (!audioPlayer.value) return
  currentTime.value = audioPlayer.value.currentTime || 0
}

function handleLoadedMetadata() {
  if (!audioPlayer.value) return
  duration.value = Number.isFinite(audioPlayer.value.duration) ? audioPlayer.value.duration : 0
}

function handleSeek(event) {
  const targetTime = Number(event.target.value)
  currentTime.value = targetTime
  if (audioPlayer.value) {
    audioPlayer.value.currentTime = targetTime
  }
}

function cycleRepeatMode() {
  if (repeatMode.value === 'list') {
    repeatMode.value = 'track'
  } else if (repeatMode.value === 'track') {
    repeatMode.value = 'none'
  } else {
    repeatMode.value = 'list'
  }
}

async function handleTrackEnded() {
  if (tracks.value.length === 0) return

  if (repeatMode.value === 'track') {
    await playTrackAt(currentIndex.value, true)
  } else if (repeatMode.value === 'list') {
    const nextIdx = (currentIndex.value + 1) % tracks.value.length
    await playTrackAt(nextIdx, true)
  } else if (currentIndex.value < tracks.value.length - 1) {
    await playTrackAt(currentIndex.value + 1, true)
  } else {
    isPlaying.value = false
    if (audioPlayer.value) {
      audioPlayer.value.currentTime = 0
    }
    currentTime.value = 0
  }
}

// Prend @add-track de addtrackVIew
async function handleAddTrack(newTrack) {
  statusMessage.value = ''

  try {
    const response = await fetch('http://localhost:3000/api/tracks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTrack)
    })

    if (!response.ok) {
      statusMessage.value = "Erreur lors de l'ajout sur le serveur."
      return
    }

    const createdTrack = await response.json()
    tracks.value.push(createdTrack)
    statusMessage.value = `Ajouté : ${createdTrack.title}`
  } catch (err) {
    console.error("Erreur réseau lors de l'ajout :", err)
    statusMessage.value = 'Serveur Express inaccessible (port 3000).'
  }
}
</script>

<template>
  <div id="app">
    <h1>🎵 Ma Boîte Musicale</h1>

    <!--change l'URL -->
    <nav class="nav-bar">
      <RouterLink to="/">Lecteur &amp; Playlist</RouterLink>
      <RouterLink to="/add">Ajouter un titre</RouterLink>
    </nav>

    <audio
      v-if="currentTrack && currentTrack.url"
      ref="audioPlayer"
      :src="currentTrack.url"
      @play="isPlaying = true"
      @pause="isPlaying = false"
      @timeupdate="handleTimeUpdate"
      @loadedmetadata="handleLoadedMetadata"
      @ended="handleTrackEnded"
    ></audio>

    <section class="player">
      <h2>Lecteur</h2>
      <p v-if="currentTrack">
        Titre actif : <strong>{{ currentTrack.title }}</strong>
      </p>
      <p v-else>Aucun titre dans la liste.</p>

      <div class="controls">
        <button @click="prevTrack" :disabled="tracks.length === 0">⏮ Précédent</button>
        <button @click="togglePlay" :disabled="!currentTrack">
          {{ isPlaying ? '⏸ Pause' : '▶ Lecture' }}
        </button>
        <button @click="nextTrack" :disabled="tracks.length === 0">⏭ Suivant</button>
        <button @click="cycleRepeatMode">
          Mode : {{ repeatLabels[repeatMode] }}
        </button>
      </div>

      <div v-if="currentTrack" class="progress-box">
        <span>{{ formatTime(currentTime) }}</span>
        <input
          type="range"
          min="0"
          :max="duration || 0"
          step="0.1"
          :value="currentTime"
          :disabled="!duration"
          @input="handleSeek"
        />
        <span>{{ formatTime(duration) }}</span>
      </div>
    </section>

    <p v-if="statusMessage" class="status-msg">{{ statusMessage }}</p>

    <!-- affiche HomeView ou AddTrackView -->
    <RouterView
      :tracks="tracks"
      :current-index="currentIndex"
      @select-track="(index) => playTrackAt(index, true)"
      @add-track="handleAddTrack"
    />
  </div>
</template>

<style scoped>
/* Pour appliquer sur toute la page */
:global(body) {
  margin: 0;
  min-height: 100vh;
  background: linear-gradient(135deg, #09090b 0%, #1a0b2e 55%, #2e1065 100%);
  color: #f4f4f5;
  font-family: Arial, sans-serif;
}

#app {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
}

section {
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 8px;
}

.nav-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.nav-bar a {
  display: inline-block;
  padding: 8px 14px;
  border-radius: 6px;
  text-decoration: none;
  background-color: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #f4f4f5;
}

.nav-bar a:hover {
  background-color: rgba(255, 255, 255, 0.14);
}

.nav-bar a.router-link-active {
  background-color: #6d28d9;
  border-color: #a78bfa;
  color: #ffffff;
  font-weight: bold;
}

.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 12px;
}

.controls button {
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background-color: rgba(255, 255, 255, 0.08);
  color: #f4f4f5;
  cursor: pointer;
}

.controls button:hover:not(:disabled) {
  background-color: rgba(139, 92, 246, 0.35);
}

.controls button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.progress-box {
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-box input[type="range"] {
  flex: 1;
  cursor: pointer;
}

.status-msg {
  margin: 0 0 16px;
  color: #ddd6fe;
  font-size: 0.95rem;
}
</style>