<script setup>
import { ref, onMounted } from 'vue'
import { useDataStore } from '@/stores/data'

const store = useDataStore()
const code = ref('')
const selectedEventName = ref(null)
const message = ref('')
const isError = ref(false)

onMounted(async () => {
  await store.fetchEvents()
})

const handleValidate = async () => {
  if (!selectedEventName.value) {
    message.value = 'Please select an event first!'
    isError.value = true
    return
  }

  try {
    const res = await store.validateTicket(code.value, selectedEventName.value)
    message.value = res.data.message
    isError.value = false
    code.value = ''
  } catch (err) {
    message.value = err.response?.data?.message || 'Validation failed'
    isError.value = true
  }
}
</script>

<template>
  <v-container fluid class="fill-height d-flex justify-center align-center pt-15 mt-n5">
    <v-card width="100%" max-width="500" class="elevation-8 rounded-xl overflow-hidden">
      <v-sheet color="primary" class="pa-6 text-center">
        <v-icon size="40" color="white" class="mb-2">mdi-qrcode-scan</v-icon>
        <h2 class="text-h5 text-white font-weight-bold">Gate Check-in</h2>
        <p class="text-caption text-white opacity-80">Select your event and scan tickets</p>
      </v-sheet>

      <v-card-text class="pa-8">
        <v-form @submit.prevent="handleValidate">
          <v-select
            v-model="selectedEventName"
            :items="store.events"
            item-title="title"
            item-value="title"
            label="Scanning for Event..."
            variant="solo-filled"
            class="mb-4"
            prepend-inner-icon="mdi-calendar-check"
            placeholder="Select Event Name"
            required
          ></v-select>

          <v-text-field
            v-model="code"
            label="Ticket UUID"
            variant="outlined"
            prepend-inner-icon="mdi-ticket"
            color="primary"
            :disabled="!selectedEventName"
            :placeholder="selectedEventName ? 'Enter or scan code' : 'Select event first'"
            @keyup.enter="handleValidate"
          ></v-text-field>

          <v-btn
            block
            size="x-large"
            color="success"
            class="mt-6 font-weight-bold"
            elevation="2"
            :loading="store.loading"
            :disabled="!code || !selectedEventName"
            @click="handleValidate"
          >
            Admit Guest
          </v-btn>
        </v-form>

        <v-expand-transition>
          <div v-if="message" class="mt-6">
            <v-alert
              :type="isError ? 'error' : 'success'"
              variant="tonal"
              border="start"
              class="rounded-lg"
              :icon="isError ? 'mdi-alert-circle' : 'mdi-check-decagram'"
            >
              <div class="text-subtitle-1 font-weight-bold">
                {{ isError ? 'Access Denied' : 'Access Granted' }}
              </div>
              <div>{{ message }}</div>
            </v-alert>
          </div>
        </v-expand-transition>
      </v-card-text>

      <v-divider></v-divider>
      
      <v-card-actions class="pa-4 justify-center">
        <v-btn variant="text" color="grey-darken-1" @click="$router.back()">
          Back to Dashboard
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-container>
</template>
<style scoped>
/* Target the select input container */
:deep(.v-field) {
  border-radius: 12px !important; /* Matches your rounded-xl theme */
  box-shadow: none !important;
  border: 1px solid rgba(var(--v-border-color), 0.12);
  transition: border-color 0.2s ease;
}

/* Change background color when not focused */
:deep(.v-field--variant-solo-filled) {
  background: rgb(var(--v-theme-surface-variant), 0.05) !important;
}

/* Highlighting the border on focus */
:deep(.v-field--focused) {
  border-color: rgb(var(--v-theme-primary)) !important;
  background: white !important;
}

/* Ensure the label color doesn't get washed out */
:deep(.v-label) {
  opacity: 0.8;
  font-weight: 500;
}

/* Animation for the alert (from your previous code) */
.v-alert--variant-tonal {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from { transform: translateY(10px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
</style>