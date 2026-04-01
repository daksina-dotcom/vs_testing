<script setup>
import { useRouter } from 'vue-router'
import { ref } from 'vue'
import { useDataStore } from './stores/data'

const router = useRouter()
const store = useDataStore()


</script>

<template>
  <v-app>
    <v-main class="bg-grey-lighten-4">
      <v-container>
        <RouterView />
      </v-container>
    </v-main>
  </v-app>
</template>

