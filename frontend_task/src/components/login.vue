<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'

const router = useRouter()
const dataStore = useDataStore()
const loading = ref(false)
const showSnackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref('success')

import { onMounted, onUnmounted } from 'vue'

onMounted(() => {
  document.body.classList.add('no-scroll')
})

onUnmounted(() => {
  document.body.classList.remove('no-scroll')
})

const form = reactive({
  email: '',
  password: '',
})

const handleLogin = async () => {

  loading.value = true
  try {
    await dataStore.login(form)
    snackbarMessage.value = 'Login Successful!'
    snackbarColor.value = 'success'
    showSnackbar.value = true
    setTimeout(() => router.push('/events'), 1500)
  } catch (error) {
    snackbarMessage.value = error.response?.data?.message || 'Invalid email or password'
    snackbarColor.value = 'error'
    showSnackbar.value = true
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-app>
    <v-main class="bg-grey-lighten-4">
      <v-container class="fill-height d-flex justify-center align-center">
        <v-card width="100%" max-width="450" class="elevation-4 rounded-lg">
          <v-sheet color="rgb(73 169 166)" class="pa-6 rounded-t-lg">
            <h2 class="text-h5 text-white font-weight-regular">Login</h2>
          </v-sheet>

          <v-card-text class="pa-8">
            <v-form ref="loginForm" @submit.prevent="handleLogin">
              <v-text-field
                v-model="form.email"
                placeholder="Email"
                variant="outlined"
                prepend-inner-icon="mdi-email-outline"
                :rules="[(v) => !!v || 'Email is required']"
                class="mb-4"
              ></v-text-field>

              <v-text-field
                v-model="form.password"
                placeholder="Password"
                variant="outlined"
                prepend-inner-icon="mdi-lock-outline"
                type="password"
                :rules="[(v) => !!v || 'Password is required']"
                class="mb-6"
              ></v-text-field>

              <v-btn
                type="submit"
                color="rgb(73 169 166)"
                block
                size="large"
                class="text-white font-weight-bold"
                :loading="loading"
                theme="light"
              >
                LOG IN
              </v-btn>
            </v-form>

            <div class="text-center mt-6">
              Don't have an account?
              <router-link to="/" class="text-secondary font-weight-bold">SIGN UP</router-link>
            </div>
          </v-card-text>
        </v-card>
      </v-container>
    </v-main>
    <v-snackbar v-model="showSnackbar" :color="snackbarColor" timeout="3000" elevation="24">
      {{ snackbarMessage }}

      <template v-slot:actions>
        <v-btn variant="text" @click="showSnackbar = false">Close</v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>
