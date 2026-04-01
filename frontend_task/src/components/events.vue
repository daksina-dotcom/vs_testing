<script setup>
import { onMounted, reactive, ref, computed } from 'vue'
import { useDataStore } from '@/stores/data'
import { useRouter } from 'vue-router'

const store = useDataStore()
const router = useRouter()
console.log("Is Admin?? ",store.isAdmin)
console.log('Can CreateEvents??',store.canCreateEvents)

const showSnackbar = ref(false)
const snackbarMessage = ref('')
const snackbarColor = ref('success')
const selectedQuantities = reactive({})
const bookingMode = reactive({})
const hasNewNotification = ref(false)

onMounted(async () => {
  await store.initializeAuth()
})

const isPastEvent = (eventDate) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const event = new Date(eventDate)
  return event < today
}

const currentUser = computed(() => store.user)

const canDelete = (event) => {
  if (!currentUser.value) return false
  const isAdmin = currentUser.value.role === 'admin'
  const isOwner = event.userId === currentUser.value.id
  const isOrganiser = currentUser.value.role === 'organiser'
  return isAdmin || (isOrganiser && isOwner)
}

const editDialog = ref(false)
const editedEvent = ref({
  title: '',
  description: '',
  capacity: 0,
  price: 0
})

const openEdit = (event) => {
  editedEvent.value = { ...event } 
  editDialog.value = true
}

const handleUpdate = async () => {
  if (!editedEvent.value.id) return
  try {
    const payload = {
      title: editedEvent.value.title,
      description: editedEvent.value.description,
      capacity: Number(editedEvent.value.capacity),
      price: Number(editedEvent.value.price),
    }
    await store.updateEvent(editedEvent.value.id, payload)
    editDialog.value = false
    snackbarMessage.value = 'Event updated successfully!'
    snackbarColor.value = 'success'
    showSnackbar.value = true
    await loadPage(currentPage.value)
  } catch (error) {
    snackbarMessage.value = error.message || 'Update failed'
    snackbarColor.value = 'error'
    showSnackbar.value = true
  }
}

const confirmDelete = async (id) => {
  if (confirm('Are you sure you want to delete this event?')) {
    try {
      await store.deleteEvent(id)
      snackbarMessage.value = 'Event deleted successfully'
      snackbarColor.value = 'success'
      showSnackbar.value = true
      await loadPage(currentPage.value)
    } catch (error) {
      snackbarMessage.value = error.message || 'Delete failed'
      snackbarColor.value = 'error'
      showSnackbar.value = true
    }
  }
}

const toggleBookingMode = (id, state) => {
  bookingMode[id] = state
  if (!state) selectedQuantities[id] = 1
}

const handleLogout = async () => {
  try {
    await store.logout()
    snackbarMessage.value = 'Logged out Successfully!'
    snackbarColor.value = 'success'
    showSnackbar.value = true
    
    setTimeout(() => {
      router.push('/login')
    }, 1500)
  } catch (err) {
    console.error('Logout failed:', err)
  }
}

const updateQty = (id, delta, capacity, currentCount) => {
  const available = capacity - currentCount
  const newQty = (selectedQuantities[id] || 1) + delta
  if (newQty >= 1 && newQty <= available) {
    selectedQuantities[id] = newQty
  }
}

const handleBooking = async (id) => {
  try {
    const qty = selectedQuantities[id] || 1
    await store.bookTicket(id, qty)
    const event = store.events.find(e => e.id === id)
    if (event) {
      event.tickets_count += qty
    }
    snackbarMessage.value = 'Booking Successful! Check your Inbox.'
    snackbarColor.value = 'success'
    showSnackbar.value = true
    hasNewNotification.value = true
    toggleBookingMode(id, false)
  } catch (error) {
    alert(error.message || 'Booking failed')
  }
}

const currentPage = ref(1)

const loadPage = async (page) => {
  await store.fetchEvents(page)
  currentPage.value = store.pagination.currentPage
  store.events.forEach((event) => {
    if (!selectedQuantities[event.id]) selectedQuantities[event.id] = 1
    if (bookingMode[event.id] === undefined) bookingMode[event.id] = false
  })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(async () => {
  await loadPage(1)
  if (window.history.state?.message) {
    snackbarMessage.value = window.history.state.message
    snackbarColor.value = 'success'
    showSnackbar.value = true
    hasNewNotification.value = true
    window.history.replaceState({}, '')
  }
})

const goToInbox = () => {
  hasNewNotification.value = false
  router.push('/my-tickets')
}
</script>

<template>
  <v-snackbar v-model="showSnackbar" :color="snackbarColor" timeout="3000" elevation="24">
    {{ snackbarMessage }}

    <template v-slot:actions>
      <v-btn variant="text" @click="showSnackbar = false">Close</v-btn>
    </template>
  </v-snackbar>
  <v-app-bar color="secondary" elevation="2">
    <v-app-bar-title class="font-weight-bold"> Melinia 2k26 </v-app-bar-title>
    <v-spacer></v-spacer>
    <div class="text-body-4 px-4 text-no-wrap font-weight-bold" v-if="store.user">Welcome {{ store.user.email }}</div>

    <v-spacer></v-spacer>

    <v-btn icon class="mr-2" @click="goToInbox" v-if="store.isAuthenticated">
      <v-badge color="error" dot :model-value="hasNewNotification" offset-x="3" offset-y="3">
        <v-icon size="large">mdi-bell-outline</v-icon>
      </v-badge>
      <v-tooltip activator="parent" location="bottom">View Inbox</v-tooltip>
    </v-btn>

    <v-btn
      color="white"
      size="large"
      class="ml-4"
      prepend-icon="mdi-chart-timeline-variant"
      v-show="store.isAdmin"
      @click="router.push('/admin/analytics')"
    >
      Analytics
    </v-btn>
    <v-btn
      color="white"
      prepend-icon="mdi-ticket-confirmation"
      size="large"
      class="ml-4 mr-4"
      
      v-show="store.canCreateEvents"
      @click="router.push('/validate-ticket')"
    >
      Validate Ticket
    </v-btn>
    <v-btn
      color="white"
      prepend-icon="mdi-plus"
      size="large"
      
      v-show="store.canCreateEvents"
      @click="router.push('/event/createEvent')"
    >
      Create New Event
    </v-btn>
    <!-- <v-btn variant="text" to="/my-tickets" v-if="isLoggedIn">My Tickets</v-btn> -->

    <v-btn icon class="mr-8 ml-4 bg-error" @click="handleLogout" v-if="store.isAuthenticated">
        <v-icon size="large">mdi-logout</v-icon>
      <v-tooltip activator="parent" location="bottom">Logout</v-tooltip>
    </v-btn>

  </v-app-bar>
  <v-container fluid class="pt-5 mt-n5">
    <v-row v-if="store.events.length > 0">
      <v-col v-for="event in store.events" :key="event.id" cols="12" sm="6" md="6">
        <v-card class="mx-auto elevation-3 rounded-lg" max-width="400">
          <v-sheet color="rgb(71 168 165)" class="pa-3">
            <v-card-title class="text-white py-0">{{ event.title }}</v-card-title>
          </v-sheet>

          <v-card-text class="pt-4">
            <div class="text-subtitle-1 mb-2">
              <v-icon start icon="mdi-calendar" color="grey"></v-icon>
              {{ new Date(event.date).toLocaleDateString() }}
            </div>
            <p class="text-body-2 text-grey-darken-1 mb-4 text-truncate">{{ event.description }}</p>
            <v-chip :color="event.tickets_count >= event.capacity ? 'red' : 'green'" size="small">
              {{ event.capacity - event.tickets_count }} seats left
            </v-chip>
          </v-card-text>

          <v-divider class="mx-4"></v-divider>

          <v-card-actions class="pa-4 d-flex align-center">
            <v-chip color="teal" variant="flat" label class="font-weight-bold flex-shrink-0 text-caption">
              {{
                new Intl.NumberFormat('en-IN', {
                  style: 'currency',
                  currency: 'INR',
                  maximumFractionDigits: 2,
                }).format(event.price * (selectedQuantities[event.id] || 1))
              }}
            </v-chip>

            <v-spacer></v-spacer>

            <v-btn
              v-if="canDelete(event)"
              icon="mdi-pencil-outline"
              color="indigo-darken-1"
              variant="text"
              size="small"
              class="mr-1"
              @click="openEdit(event)"
            ></v-btn>

            <v-btn
              v-if="canDelete(event)"
              icon="mdi-delete-outline"
              color="error"
              variant="text"
              size="small"
              class="mr-1"
              @click="confirmDelete(event.id)"
            ></v-btn>

            <v-btn
              v-if="!bookingMode[event.id]"
              color="rgb(73, 169, 166)"
              variant="elevated"
              class="text-white px-6"
              :disabled="event.tickets_count >= event.capacity || isPastEvent(event.date)"
              @click="toggleBookingMode(event.id, true)"
            >
              {{isPastEvent(event.date) ? 'Event Passed' : 'Book Now'}}
            </v-btn>

            <div v-else class="d-flex align-center animate__animated animate__fadeInRight">
              <div class="d-flex align-center bg-grey-lighten-3 rounded-pill px-1 mr-2">
                <v-btn
                  icon="mdi-minus"
                  size="x-small"
                  variant="text"
                  color="teal-darken-2"
                  @click="updateQty(event.id, -1, event.capacity, event.tickets_count)"
                ></v-btn>

                <span
                  class="mx-2 font-weight-bold text-body-1"
                  style="min-width: 20px; text-align: center"
                >
                  {{ selectedQuantities[event.id] }}
                </span>

                <v-btn
                  icon="mdi-plus"
                  size="x-small"
                  variant="text"
                  color="teal-darken-2"
                  @click="updateQty(event.id, 1, event.capacity, event.tickets_count)"
                ></v-btn>
              </div>

              <v-btn
                color="success"
                icon="mdi-check"
                size="small"
                variant="elevated"
                @click="handleBooking(event.id)"
              ></v-btn>

              <v-btn
                icon="mdi-close"
                size="small"
                variant="text"
                color="red"
                class="ml-1"
                @click="toggleBookingMode(event.id, false)"
              ></v-btn>
            </div>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
    <v-footer
      v-if="store.pagination?.lastPage > 1"
      app
      fixed
      class="justify-center border-t pa-4 bg-white shadow-top"
    >
      <v-pagination
        v-model="currentPage"
        :length="store.pagination?.lastPage || 1"
        :total-visible="5"
        color="teal-darken-1"
        rounded="circle"
        @update:model-value="loadPage"
      ></v-pagination>
    </v-footer>

    <v-row v-if="!store.loading && store.events.length === 0">
      <v-col class="text-center pa-12">
        <v-icon size="64" color="grey-lighten-2">mdi-calendar-blank</v-icon>
        <p class="text-h6 text-grey mt-4">No events found on this page.</p>
      </v-col>
    </v-row>
  </v-container>

  <v-dialog v-model="editDialog" max-width="500px">
  <v-card class="rounded-lg">
    <v-card-title class="bg-indigo-darken-1 text-white">Edit Event</v-card-title>
    <v-card-text class="pt-4">
      <v-text-field v-model="editedEvent.title" label="Event Title" variant="outlined"></v-text-field>
      <v-textarea v-model="editedEvent.description" label="Description" variant="outlined"></v-textarea>
      <v-row>
        <v-col cols="6">
          <v-text-field v-model="editedEvent.capacity" label="Capacity" type="number" variant="outlined"></v-text-field>
        </v-col>
        <v-col cols="6">
          <v-text-field v-model="editedEvent.price" label="Price (INR)" type="number" variant="outlined"></v-text-field>
        </v-col>
      </v-row>
    </v-card-text>
    <v-card-actions class="pa-4">
      <v-spacer></v-spacer>
      <v-btn variant="text" @click="editDialog = false">Cancel</v-btn>
      <v-btn color="indigo-darken-1" variant="elevated" @click="handleUpdate">Save Changes</v-btn>
    </v-card-actions>
  </v-card>
</v-dialog>
  
</template>

<style scoped>
.animate__fadeInRight {
  animation: fadeInRight 0.3s;
}
@keyframes fadeInRight {
  from {
    opacity: 0;
    transform: translateX(10px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>
