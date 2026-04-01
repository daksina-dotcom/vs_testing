<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { useDataStore } from '@/stores/data'
import apiClient from '@/services/api'

const store = useDataStore()

const tickets = ref([])
const loading = ref(false)

const fetchTickets = async () => {
  loading.value = true
  try {
    const { data } = await apiClient.get('/tickets')
    tickets.value = data
  } catch (e) {
    console.error('Failed to load tickets:', e.response?.data?.message || e.message)
  } finally {
    loading.value = false
  }
}

const downloadTicket = async (id) => {
  try {  
    const response = await apiClient.get(`http://localhost:3333/api/tickets/${id}/download`, {
      responseType: 'blob' 
    })
    if (response.data.type !== 'application/pdf') {
      console.error("The server did not return a PDF.")
      return
    }

    const blob = new Blob([response.data], { type: 'application/pdf' })
    const url = window.URL.createObjectURL(blob)
    
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `Ticket-${id}.pdf`)
    document.body.appendChild(link)
    link.click()
    
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
  } catch (error) {
    if (error.response && error.response.data instanceof Blob) {
      const reader = new FileReader()
      reader.onload = () => {
        const message = JSON.parse(reader.result).message
        alert("Error: " + message)
      }
      reader.readAsText(error.response.data)
    } else {
      alert("Failed to download PDF. Check console for details.")
    }
  }
}

const formatDate = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('en-IN', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(fetchTickets)
</script>

<template>
  <v-container>
    <v-card class="mx-auto mt-5 elevation-1" max-width="800" variant="flat" border>
      <v-toolbar color="transparent">
        <v-toolbar-title class="text-h5 font-weight-bold">
          <v-icon icon="mdi-inbox-arrow-down" start color="secondary"></v-icon>
          My Ticket Inbox
        </v-toolbar-title>
        <v-spacer></v-spacer>
        <v-card-actions class="pa-4">
            <v-btn variant="text" color="grey-darken-1" @click="$router.back()">
              <v-icon>mdi-arrow-left-circle</v-icon>Back to Dashboard
            </v-btn>
          </v-card-actions>
        <v-btn icon="mdi-refresh" @click="fetchTickets" :loading="loading"></v-btn>
      </v-toolbar>

      <v-divider></v-divider>

      <v-linear-progress v-if="loading" indeterminate color="primary"></v-linear-progress>

      <v-list lines="three" class="bg-transparent pa-4">
        <template v-if="tickets.length > 0">
          <v-list-item
            v-for="ticket in tickets"
            :key="ticket.id"
            border
            class="mb-3 rounded-lg border-sm"
            elevation="0"
          >
            <template v-slot:prepend>
              <v-avatar color="primary" variant="tonal" size="50">
                <v-icon icon="mdi-ticket-confirmation"></v-icon>
              </v-avatar>
            </template>

            <v-list-item-title class="font-weight-bold text-primary">
              {{ ticket.event?.title || 'Unknown Event' }}
            </v-list-item-title>

            <v-list-item-subtitle class="mt-1">
              <div class="text-caption text-primary">
                ID: <span class="font-weight-medium">{{ ticket.ticketCode }}</span>
              </div>
              <div class="mt-2 mb-2">
                <v-chip 
                  size="x-small" 
                  :color="ticket.status === 'valid' ? 'success' : 'error'" 
                  class="text-uppercase font-weight-bold"
                  label
                >
                  {{ ticket.status }}
                </v-chip>
              </div>
              <span class="text-caption text-primary mb-3">
                DATE:  {{ formatDate(ticket.createdAt) }}
                </span>
            </v-list-item-subtitle>

            <template v-slot:append>
              <div class="d-flex flex-column align-end">
                
                <v-btn
                  size="small"
                  variant="flat"
                  color="primary"
                  prepend-icon="mdi-download"
                  class="rounded-pill"
                  @click="downloadTicket(ticket.id)"
                >
                  PDF
                </v-btn>
              </div>
            </template>
          </v-list-item>
        </template>

        <v-list-item v-else-if="!loading" class="text-center py-12">
          <v-icon size="80" color="grey-lighten-2" icon="mdi-ticket-outline"></v-icon>
          <div class="text-h6 text-secondary mt-4">Your inbox is empty</div>
          <p class="text-body-2 text-secondary">Book an event to see your tickets here!</p>
          <v-btn color="secondary" variant="outlined" class="mt-4" to="/">Browse Events</v-btn>
        </v-list-item>
      </v-list>
    </v-card>
  </v-container>
</template>