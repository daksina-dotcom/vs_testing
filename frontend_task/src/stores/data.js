import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import apiClient from '@/services/api'

export const useDataStore = defineStore('data', () => {
  const user = ref(null)
  const analytics = ref(null)
  const events = ref([])
  const loading = ref(false)
  const pagination = ref({ currentPage: 1, lastPage: 1 })

  const isAuthenticated = computed(() => !!user.value)
  
  const isAdmin = computed(() => {
    return user.value?.role === 'admin'
  })

  const canCreateEvents = computed(() => {
    const role = user.value?.role
    return role === 'admin' || role === 'organiser'
  })

  async function initializeAuth() {
    loading.value = true
    try {
      const response = await apiClient.get('/profile')
      user.value = response.data.user
    } catch (error) {
      user.value = null
      localStorage.removeItem('user') 
    } finally {
      loading.value = false
    }
  }

  async function signup(payload) {
    return await apiClient.post('/signup', payload)
  }

  async function login(credentials) {
    const response = await apiClient.post('/login', credentials)
    const userData = response.data.data.user
    user.value = userData
    return response.data
  }

  async function logout() {
    try {
      await apiClient.post('/logout') 
    } catch (e) {
      console.error('Backend logout failed, clearing local state anyway')
    } finally {
      user.value = null
      analytics.value = null
      localStorage.removeItem('user')

    }
  }

  async function fetchEvents(page = 1) {
    loading.value = true
    try {
      const response = await apiClient.get(`/events?page=${page}`)
      events.value = response.data.data
      pagination.value = {
        currentPage: response.data.meta.currentPage,
        lastPage: response.data.meta.lastPage
      }
    } catch (e) {
      console.error('Failed to fetch events:', e.response?.data?.message || e.message)
    } finally {
      loading.value = false
    }
  }

  async function fetchAnalytics() {
    loading.value = true
    try {
      const response = await apiClient.get('/admin/analytics')
      analytics.value = response.data
    } catch (e) {
      const msg = e.response?.data?.message || 'Failed to fetch analytics'
      throw new Error(msg)
    } finally {
      loading.value = false
    }
  }

  async function bookTicket(eventId, quantity) {
    try{
      const response = await apiClient.post(`/events/${eventId}/book`, { quantity })
      return response.data

    }catch(e){
      throw e
    }
  }

  async function createEvent(payload) {
    loading.value = true
    try {
      const response = await apiClient.post('/event/create', payload)
      await fetchEvents()
      return response.data
    } catch(e){
      throw e
    }finally {
      loading.value = false
    }
  }

  async function updateEvent(id, payload) {
    loading.value = true
    try {
      const response = await apiClient.patch(`/event/${id}`, payload)
      return response.data
    } catch(e){
      throw e
    }finally {
      loading.value = false
    }
  }

  async function deleteEvent(eventId) {
    loading.value = true
    try {
      const response = await apiClient.delete(`/event/${eventId}`)
      await fetchEvents(pagination.value.currentPage)
      return response.data
    } catch(e){
      throw e
    }finally {
      loading.value = false
    }
  }

  async function validateTicket(ticketCode, eventName) {
    try{return await apiClient.post('/tickets/validate', { ticketCode, eventName })}catch(e){
      throw e
    }
  }

  return {
    user,
    analytics,
    events,
    loading,
    pagination,

    isAuthenticated,
    isAdmin,
    canCreateEvents,
 
    signup,
    login,
    logout,
    initializeAuth,
    fetchEvents,
    fetchAnalytics,
    bookTicket,
    validateTicket,
    createEvent,
    updateEvent,
    deleteEvent
  }
})