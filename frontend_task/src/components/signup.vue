<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useDataStore } from '@/stores/data'

const router = useRouter()
const dataStore = useDataStore()
const signupForm = ref(null)
const showSnackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref('success')
const loading = ref(false)

const form = reactive({
  full_name: '', 
  email: '',
  password: '',
  password_confirmation: '',
  role: 'participant'
})

const emailRules = [
  value => {
    if (value) return true;
    return 'Required';
  },
  value => {
    if (/^[a-zA-Z0-9._%]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)) return true;
    return 'Must be a valid email.';
  },
];

const passwordRules = [
  value => {
    if (value) return true;
    return 'Required';
  },
  value => {
    if (value.length>=8) return true;
    return 'Must be atleast 8 characters.';
  },
];

const handleSignup = async () => {
  const { valid } = await signupForm.value.validate()
  if (!valid) return

  loading.value = true
  try {
    await dataStore.signup(form)
    snackbarMessage.value = 'Signup Successful!'
    snackbarColor.value = 'success'
    showSnackbar.value = true
    setTimeout(()=>router.push('/login'),1500)

  } catch (error) {
    snackbarMessage.value = error.response?.data?.message || 'Signup failed'
    snackbarColor.value = 'error'
    showSnackbar.value = true
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-container class="fill-height justify-center">
    <v-card width="100%" max-width="450" class="elevation-4 rounded-lg">
      <v-sheet color="rgb(73 169 166)" class="pa-6 rounded-t-lg">
        <h2 class="text-h5 text-white font-weight-regular">Create Account</h2>
      </v-sheet>

      <v-card-text class="pa-8">
        <v-form ref="signupForm" @submit.prevent="handleSignup">
          <v-text-field
            v-model="form.full_name"
            placeholder="Full Name"
            variant="outlined"
            prepend-inner-icon="mdi-account-outline"
            :rules="[v => !!v || 'Required']"
            class="mb-2"
          ></v-text-field>

          <v-text-field
            v-model="form.email"
            placeholder="Email"
            variant="outlined"
            prepend-inner-icon="mdi-email-outline"
            :rules="emailRules"
            class="mb-2"
          ></v-text-field>

          <v-select
            v-model="form.role"
            label="I am a..."
            :items="['participant', 'organiser']"
            variant="outlined"
            prepend-inner-icon="mdi-briefcase-outline"
            class="mb-2"
          ></v-select>

          <v-text-field
            v-model="form.password"
            placeholder="Password"
            variant="outlined"
            prepend-inner-icon="mdi-lock-outline"
            type="password"
            :rules="passwordRules"
            class="mb-2"
          ></v-text-field>

          <v-text-field
            v-model="form.password_confirmation"
            placeholder="Confirm Password"
            variant="outlined"
            prepend-inner-icon="mdi-lock-check-outline"
            type="password"
            :rules="passwordRules && [v=>v===form.password||'Do not match']"
            class="mb-6"
          ></v-text-field>

          <v-btn type="submit" color="rgb(73 169 166)" block size="large" :loading="loading" flat>
            SIGN UP
          </v-btn>
          <div class="text-center mt-6">
              Already a User?
              <router-link to="/login" class="text-secondary font-weight-bold">LOGIN</router-link>
            </div>
        </v-form>
      </v-card-text>
    </v-card>
  </v-container>
      <v-snackbar v-model="showSnackbar" :color="snackbarColor" timeout="3000" elevation="24">
      {{ snackbarMessage }}

      <template v-slot:actions>
        <v-btn variant="text" @click="showSnackbar = false">Close</v-btn>
      </template>
    </v-snackbar>
</template>