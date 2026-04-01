<script setup>
import { reactive, ref, computed } from 'vue' // Added computed
import apiClient from '@/services/api'
import { useRouter } from 'vue-router'

const router = useRouter()
const eventForm = ref(null)
const loading = ref(false)
const showSnackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref('success')

const todayDate = new Date().toISOString().split('T')[0]

const form = reactive({
  title: '',
  description: '',
  price: 0,
  capacity: 50,
  date: null,
})

const dateProxy = computed({
  get: () => {
    if (!form.date) return ''
    const [year, month, day] = form.date.split('-')
    return `${month}/${day}/${year}`
  },

  set: (val) => {
    if (!val) {
      form.date = ''
      return
    }

    const d = new Date(val)

    if (!isNaN(d.getTime())) {
      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')

      form.date = `${year}-${month}-${day}`
    }
  },
})

const rules = {
  required: (v) => !!v || 'This field is required',
  minPrice: (v) => v >= 0 || 'Price cannot be negative',
  minCapacity: (v) => v > 0 || 'Capacity must be at least 1',
  futureDate: (v) => {
    if (!v) return true
    const selected = new Date(form.date + 'T00:00:00')
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return selected >= today || 'Date must be today or in the future'
  },
}

const submitEvent = async () => {
  const { valid } = await eventForm.value.validate()
  if (!valid) return

  loading.value = true
  try {
    const response = await apiClient.post('/event/create', form)
    snackbarMessage.value = response.data.message || 'Event created successfully!'
    snackbarColor.value = 'success'
    showSnackbar.value = true
    setTimeout(() => {
      router.push('/events')
    }, 1500)
  } catch (error) {
    const apiResponse = error.response?.data
    const errorMessage =
      apiResponse?.errors?.[0]?.message || apiResponse?.message || 'An unexpected error occurred'
    snackbarMessage.value = errorMessage
    snackbarColor.value = 'error'
    showSnackbar.value = true
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-snackbar v-model="showSnackbar" :color="snackbarColor" timeout="4000" elevation="24">
    {{ snackbarMessage }}

    <template v-slot:actions>
      <v-btn variant="text" @click="showSnackbar = false">Close</v-btn>
    </template>
  </v-snackbar>
  <v-container class="fill-height bg-grey-lighten-4 py-12">
    <v-row justify="center">
      <v-col cols="12" md="8" lg="6">
        <v-card class="elevation-12 rounded-xl overflow-hidden">
          <v-row no-gutters>
            <v-col
              cols="12"
              md="4"
              class="bg-teal-darken-2 pa-8 d-flex flex-column justify-center text-white"
            >
              <v-icon size="64" class="mb-4">mdi-calendar-plus</v-icon>
              <h2 class="text-h4 font-weight-bold mb-2">Host an Event</h2>
              <p class="text-body-2 opacity-80">
                Fill in the details to publish your event to the community.
              </p>
            </v-col>

            <v-col cols="12" md="8" class="pa-8 bg-white">
              <v-form ref="eventForm" @submit.prevent="submitEvent">
                <p class="text-overline text-teal mb-4">Event Essentials</p>

                <v-text-field
                  v-model="form.title"
                  label="What's the name of the event?"
                  placeholder="e.g. Summer Jazz Night"
                  variant="outlined"
                  color="teal"
                  :rules="[rules.required]"
                  class="mb-4"
                  prepend-icon="mdi-format-title"
                ></v-text-field>

                <v-date-input
                  v-model="dateProxy"
                  label="When is it happening?"
                  variant="outlined"
                  color="teal"
                  class="mb-4"
                  prepend-icon="mdi-calendar"
                  :min="todayDate"
                  :rules="[rules.required, rules.futureDate]"
                ></v-date-input>

                <v-textarea
                  v-model="form.description"
                  label="Tell us more about it..."
                  variant="outlined"
                  color="teal"
                  rows="3"
                  class="mb-4"
                  prepend-icon="mdi-text-box"
                  :rules="[rules.required]"
                ></v-textarea>

                <v-row>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="form.price"
                      label="Ticket Price (INR)"
                      type="number"
                      variant="outlined"
                      color="teal"
                      prefix="₹"
                      :rules="[rules.required, rules.minPrice]"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-text-field
                      v-model="form.capacity"
                      label="Max Capacity"
                      type="number"
                      variant="outlined"
                      color="teal"
                      suffix="People"
                      :rules="[rules.required, rules.minCapacity]"
                    ></v-text-field>
                  </v-col>
                </v-row>

                <v-btn
                  type="submit"
                  block
                  color="teal-darken-1"
                  size="x-large"
                  class="mt-6 rounded-pill font-weight-bold"
                  elevation="4"
                  :loading="loading"
                >
                  Publish Event
                </v-btn>

                <v-btn variant="text" block class="mt-2 text-grey" @click="router.push('/events')">
                  Cancel
                </v-btn>
              </v-form>
            </v-col>
          </v-row>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
