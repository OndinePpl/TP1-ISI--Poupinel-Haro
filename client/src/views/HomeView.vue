<script setup>
defineProps({
  tracks: {
    type: Array,
    required: true
  },
  currentIndex: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['select-track'])
</script>

<template>
  <section class="playlist">
    <h2>Liste de lecture</h2>
    <p v-if="tracks.length === 0">Aucun morceau dans la liste pour l'instant.</p>
    <ul v-else>
      <li
        v-for="(track, index) in tracks"
        :key="index"
        @click="emit('select-track', index)"
        :class="{ active: index === currentIndex }"
      >
        <strong>{{ track.title }}</strong> ({{ track.type }})
      </li>
    </ul>
  </section>
</template>

<style scoped>
section {
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid #ccc;
  border-radius: 8px;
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
</style>