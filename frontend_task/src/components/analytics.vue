<script setup>
import { onMounted, ref, computed } from 'vue'
import { useDataStore } from '@/stores/data'

const store = useDataStore()

const revenueSortOrder = ref('desc')
const trendSortKey = ref('date')
const trendSortOrder = ref('desc')

onMounted(() => store.fetchAnalytics())
const sortedEventRevenue = computed(() => {
  if (!store.analytics?.eventRevenue) return []
  return [...store.analytics.eventRevenue].sort((a, b) => {
    const valA = Number(a.total)
    const valB = Number(b.total)
    return revenueSortOrder.value === 'asc' ? valA - valB : valB - valA
  })
})

const sortedTrends = computed(() => {
  if (!store.analytics?.trends) return []
  return [...store.analytics.trends].sort((a, b) => {
    let modifier = trendSortOrder.value === 'asc' ? 1 : -1
    if (trendSortKey.value === 'date') {
      return (new Date(a.date) - new Date(b.date)) * modifier
    } else {
      return (Number(a.sales_count) - Number(b.sales_count)) * modifier
    }
  })
})

const toggleRevenueSort = () => {
  revenueSortOrder.value = revenueSortOrder.value === 'asc' ? 'desc' : 'asc'
}

const toggleTrendSort = (key) => {
  if (trendSortKey.value === key) {
    trendSortOrder.value = trendSortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    trendSortKey.value = key
    trendSortOrder.value = 'desc'
  }
}
</script>

<template>
  <div class="p-8 max-w-7xl mx-auto bg-gray-50 min-h-screen">
    <header class="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <div class="d-flex align-center justify-space-between pa-4">
          <h2 class="text-4xl font-black text-slate-900 tracking-tight">Financial Analytics</h2>
          <v-spacer></v-spacer>
          <v-card-actions class="pa-4">
            <v-btn variant="text" color="grey-darken-1" @click="$router.back()">
              <v-icon>mdi-arrow-left-circle</v-icon>Back to Dashboard
            </v-btn>
          </v-card-actions>
        </div>

        <p class="text-slate-500 mt-2 mb-4 font-medium flex items-center">
          <v-icon size="small" class="mr-2" color="teal">mdi-chart-timeline-variant</v-icon>
          Real-time overview of revenue and ticket activity
        </p>
      </div>
      <v-btn
        color="teal-darken-1"
        prepend-icon="mdi-refresh"
        variant="tonal"
        class="refresh-btn"
        @click="store.fetchAnalytics()"
      >
        Refresh Data
      </v-btn>
    </header>

    <div v-if="store.loading" class="flex justify-center items-center h-96">
      <v-progress-circular indeterminate color="teal" size="64"></v-progress-circular>
    </div>

    <div v-else-if="store.analytics" class="space-y-10 animate-fade-in">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        <v-card class="rounded-xl overflow-hidden border-0 elevation-2 mb-4">
          <div class="bg-teal-darken-2 pa-1"></div>
          <v-card-text class="pa-6">
            <div class="flex justify-between items-start">
              <p class="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Total Revenue (<v-icon color="teal-lighten-2">mdi-currency-inr</v-icon>)
              </p>
            </div>
            <p class="text-4xl font-black text-slate-900 mt-2">
              {{
                Number(store.analytics.totalRevenue).toLocaleString('en-IN', {
                  style: 'currency',
                  currency: 'INR',
                })
              }}
            </p>
          </v-card-text>
        </v-card>

        <v-card class="rounded-xl overflow-hidden border-0 elevation-2 mb-4">
          <div class="bg-indigo-darken-2 pa-1"></div>
          <v-card-text class="pa-6">
            <div class="flex justify-between items-start">
              <p class="text-xs font-bold text-slate-400 uppercase tracking-widest">
                Tickets Sold (<v-icon color="indigo-lighten-2">mdi-ticket-confirmation</v-icon>)
              </p>
            </div>
            <p class="text-4xl font-black text-slate-900 mt-2">
              {{ store.analytics.totalTickets }} tickets
            </p>
          </v-card-text>
        </v-card>
      </div>

      <v-card class="rounded-xl border-0 elevation-1 mb-4">
        <v-card-title class="pa-6 border-b flex items-center justify-between">
          <div class="flex items-center">
            <v-icon start color="indigo" class="mr-3">mdi-chart-pie</v-icon>
            <span class="text-h6 font-bold text-slate-800">Revenue by Event</span>
          </div>
          <v-btn
            variant="tonal"
            size="small"
            color="indigo"
            class="sort-btn"
            :prepend-icon="
              revenueSortOrder === 'asc' ? 'mdi-sort-ascending' : 'mdi-sort-descending'
            "
            @click="toggleRevenueSort"
          >
            Sort: {{ revenueSortOrder === 'asc' ? 'Ascending' : 'Descending' }}
          </v-btn>
        </v-card-title>

        <v-table class="bg-transparent">
          <thead>
            <tr class="bg-slate-50">
              <th class="text-overline font-bold px-6">Event Name</th>
              <th class="text-overline font-bold text-right px-6">Total Revenue</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in sortedEventRevenue"
              :key="item.title"
              class="hover:bg-slate-50 transition-colors"
            >
              <td class="px-6 py-4">
                <div class="font-bold text-slate-700">{{ item.title }}</div>
              </td>
              <td class="px-6 py-4 text-right">
                <span class="text-subtitle-2 font-black text-indigo-darken-2">
                  {{
                    Number(item.total).toLocaleString('en-IN', {
                      style: 'currency',
                      currency: 'INR',
                    })
                  }}
                </span>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <v-card class="rounded-xl border-0 elevation-1 mb-4">
        <v-card-title class="pa-6 border-b flex items-center">
          <v-icon start color="teal" class="mr-3">mdi-calendar-check</v-icon>
          <span class="text-h6 font-bold text-slate-800">Recent Sales Trends</span>
        </v-card-title>

        <v-table class="bg-transparent">
          <thead>
            <tr class="bg-slate-50">
              <th
                class="text-overline font-bold px-6 cursor-pointer hover:text-teal transition-colors"
                @click="toggleTrendSort('date')"
              >
                Date
                <v-icon size="x-small" :color="trendSortKey === 'date' ? 'teal' : 'grey'">
                  {{
                    trendSortKey === 'date'
                      ? trendSortOrder === 'asc'
                        ? 'mdi-arrow-up'
                        : 'mdi-arrow-down'
                      : 'mdi-minus'
                  }}
                </v-icon>
              </th>
              <th
                class="text-overline font-bold text-right px-6 cursor-pointer hover:text-teal transition-colors"
                @click="toggleTrendSort('sales')"
              >
                Sales Count
                <v-icon size="x-small" :color="trendSortKey === 'sales' ? 'teal' : 'grey'">
                  {{
                    trendSortKey === 'sales'
                      ? trendSortOrder === 'asc'
                        ? 'mdi-arrow-up'
                        : 'mdi-arrow-down'
                      : 'mdi-minus'
                  }}
                </v-icon>
              </th>
              <th class="text-overline font-bold text-right px-6">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="trend in sortedTrends"
              :key="trend.date"
              class="hover:bg-slate-50 transition-colors"
            >
              <td class="px-6 py-4">
                <div class="font-bold text-slate-700">
                  {{
                    new Date(trend.date).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      day: '2-digit',
                      month: 'short',
                    })
                  }}
                </div>
                <div class="text-xs text-slate-400 font-mono">
                  {{ trend.date.split('T')[0].split('-').reverse().join('-') }}
                </div>
              </td>
              <td class="px-6 py-4 text-right">
                <v-chip size="small" color="teal" variant="flat" class="font-weight-bold">
                  {{ trend.sales_count }} sales
                </v-chip>
              </td>
              <td class="px-6 py-4 text-right">
                <v-icon size="small" color="green">mdi-check-circle</v-icon>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>
    </div>

    <div v-else class="text-center pa-16">
      <v-icon size="64" color="error-lighten-3">mdi-alert-circle-outline</v-icon>
      <p class="text-h6 text-red-darken-1 mt-4">Data Stream Offline</p>
      <p class="text-body-2 text-slate-400">Unable to retrieve metrics.</p>
    </div>
  </div>
</template>
