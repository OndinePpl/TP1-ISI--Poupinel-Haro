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
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 8px;
}

.playlist ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.playlist li {
  cursor: pointer;
  padding: 8px 12px;
  margin-bottom: 6px;
  border-radius: 6px;
  color: #f4f4f5;
  background-color: rgba(255, 255, 255, 0.04);
  transition: background-color 0.15s ease;
}

.playlist li:hover {
  background-color: rgba(139, 92, 246, 0.25);
  color: #ffffff;
}

.playlist li.active,
.playlist li.active:hover {
  background-color: #6d28d9;
  color: #ffffff;
  font-weight: bold;
}
</style>