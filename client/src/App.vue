<script setup>
import { ref, computed } from 'vue'

// Liste existante de l'étape 1
const tracks = ref([
  {
    title: 'Exemple de musique en ligne',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    type: 'link'
  }
])

// États de l'étape 1
const inputTitle = ref('')
const inputUrl = ref('')
const selectedFile = ref(null)
const addMode = ref('link')

// Nouveaux états de l'étape 2
const audioPlayer = ref(null)
const currentIndex = ref(0)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)

// Modes possibles : 'list' | 'track' | 'none'
const repeatMode = ref('list')

const repeatLabels = {
  list: 'Liste',
  track: 'Titre',
  none: '➡ Aucun'
}

// Morceau actuellement sélectionné (calculé automatiquement selon currentIndex)
const currentTrack = computed(() => tracks.value[currentIndex.value] || null)

function handleFileChange(event) {
  selectedFile.value = event.target.files[0]
  if (selectedFile.value && !inputTitle.value) {
    inputTitle.value = selectedFile.value.name
  }
}

function addTrack() {
  if (addMode.value === 'link' && inputUrl.value) {
    tracks.value.push({
      title: inputTitle.value || 'Sans titre',
      url: inputUrl.value,
      type: 'link'
    })
    inputUrl.value = ''
  } else if (addMode.value === 'file' && selectedFile.value) {
    const localUrl = URL.createObjectURL(selectedFile.value)
    tracks.value.push({
      title: inputTitle.value || selectedFile.value.name,
      url: localUrl,
      type: 'file'
    })
    selectedFile.value = null
  }
  currentTime.value = 0
  duration.value = 0
  inputTitle.value = ''
}

// Charge le morceau à l'index demandé et lance la lecture si souhaité
async function playTrackAt(index, autoPlay = true) {
  if (tracks.value.length === 0) return
  currentIndex.value = index

  if (!audioPlayer.value) return
  // load() force le rechargement de la nouvelle source avant play()
  audioPlayer.value.load()

  if (autoPlay) {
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
  playTrackAt(nextIdx, isPlaying.value || true)
}

function prevTrack() {
  if (tracks.value.length === 0) return
  const prevIdx = (currentIndex.value - 1 + tracks.value.length) % tracks.value.length
  playTrackAt(prevIdx, isPlaying.value || true)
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
    // Rejoue le morceau actuel depuis le début
    await playTrackAt(currentIndex.value, true)
  } else if (repeatMode.value === 'list') {
    // Passe au suivant, et boucle au début après le dernier
    const nextIdx = (currentIndex.value + 1) % tracks.value.length
    await playTrackAt(nextIdx, true)
  } else {
    // Mode 'none' : avance jusqu'à la fin de la liste, puis stoppe
    if (currentIndex.value < tracks.value.length - 1) {
      await playTrackAt(currentIndex.value + 1, true)
    } else {
      isPlaying.value = false
      if (audioPlayer.value) {
        audioPlayer.value.currentTime = 0
      }
      currentTime.value = 0
    }
  }
}
</script>

<template>
  <div id="app">
    <h1>🎵 Ma Boîte Musicale</h1>

    <!-- Lecteur audio sans l'attribut controls -->
    <audio
      ref="audioPlayer"
      :src="currentTrack ? currentTrack.url : ''"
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

    <!-- Formulaire d'ajout (Étape 1) -->
    <section class="add-form">
      <h2>Ajouter un titre</h2>
      <div>
        <label><input type="radio" v-model="addMode" value="link" /> Lien URL</label>
        <label><input type="radio" v-model="addMode" value="file" /> Fichier local</label>
      </div>
      <div>
        <input type="text" v-model="inputTitle" placeholder="Nom du titre (laisser vide pour auto)" />
      </div>
      <div v-if="addMode === 'link'">
        <input type="url" v-model="inputUrl" placeholder="https://exemple.com/audio.mp3" />
      </div>
      <div v-else>
        <input type="file" accept="audio/*" @change="handleFileChange" />
      </div>

      <button @click="addTrack">Ajouter à la playlist</button>
    </section>

    <!-- Liste interactive -->
    <section class="playlist">
      <h2>Liste de lecture</h2>
      <ul>
        <li
          v-for="(track, index) in tracks"
          :key="index"
          @click="playTrackAt(index, true)"
          :class="{ active: index === currentIndex }"
        >
          <strong>{{ track.title }}</strong> ({{ track.type }})
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
#app {
  font-family: Arial, sans-serif;
  max-width: 600px;
  margin: 20px auto;
  padding: 20px;
}
section {
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid #ccc;
  border-radius: 8px;
}
.controls {
  display: flex;
  gap: 10px;
}
.playlist li {
  cursor: pointer;
  padding: 6px;
  border-radius: 4px;
}
.playlist li.active {
  background-color: #eef;
  font-weight: bold;
}

.progress-box input[type="range"] {
  flex: 1;
  cursor: pointer;
}
</style>