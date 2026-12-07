<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const emit = defineEmits(['add-track'])

const inputTitle = ref('')
const inputUrl = ref('')
const selectedFile = ref(null)
const addMode = ref('link')

function handleFileChange(event) {
  selectedFile.value = event.target.files[0] || null
  if (selectedFile.value && !inputTitle.value) {
    inputTitle.value = selectedFile.value.name
  }
}

function submitTrack() {
  if (addMode.value === 'link' && inputUrl.value) {
    emit('add-track', {
      title: inputTitle.value || 'Sans titre',
      url: inputUrl.value,
      type: 'link'
    })
    inputUrl.value = ''
    inputTitle.value = ''
    router.push('/')
  } else if (addMode.value === 'file' && selectedFile.value) {
    const localUrl = URL.createObjectURL(selectedFile.value)
    emit('add-track', {
      title: inputTitle.value || selectedFile.value.name,
      url: localUrl,
      type: 'file'
    })
    selectedFile.value = null
    inputTitle.value = ''
    router.push('/')
  }
}
</script>

<template>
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
    <button @click="submitTrack">Ajouter à la playlist</button>
  </section>
</template>

<style scoped>
section {
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid #ccc;
  border-radius: 8px;
}
</style>