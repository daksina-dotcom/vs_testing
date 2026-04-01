<script setup>
import { useRouter } from 'vue-router';
import { computed, ref } from 'vue';
import apiClient from '@/services/api'; 

const router = useRouter();
const isDownloading = ref(false);

const ticketData = computed(() => window.history.state.ticket || {});

const downloadAuthenticatedFile = async () => {
  if (!ticketData.value.downloadLink) return;
  
  isDownloading.value = true;
  try {
    const response = await apiClient.get(ticketData.value.downloadLink, {
      responseType: 'blob', 
    });

    console.log("Ticket Data Link",ticketData.value.downloadLink)

    const url = window.URL.createObjectURL(new Blob([response.data]));
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Ticket-${ticketData.value.ticketCode || 'download'}.pdf`);
    document.body.appendChild(link);
    link.click();
    
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Download failed:', error);
    alert('Failed to download ticket. Please try again.');
  } finally {
    isDownloading.value = false;
  }
};
</script>

<template>
  <v-container class="fill-height d-flex justify-center align-center bg-grey-lighten-4">
    <v-card width="100%" max-width="500" class="rounded-xl overflow-hidden elevation-10">
      
      <v-sheet color="success" class="pa-8 text-center">
        <v-icon color="white" size="80" class="mb-2">mdi-check-all</v-icon>
        <h1 class="text-h4 text-white font-weight-bold">Great Success!</h1>
        <p class="text-white opacity-80">Your seats are reserved</p>
      </v-sheet>

      <v-card-text class="pa-8 bg-white">
        <div class="d-flex justify-space-between align-center mb-4">
          <div>
            <span class="text-overline text-grey">Reference Code</span>
            <div class="text-h5 font-weight-black text-teal-darken-2">
              {{ ticketData.ticketCode || 'N/A' }}
            </div>
          </div>
          <v-icon size="48" color="grey-lighten-1">mdi-qrcode</v-icon>
        </div>

        <div class="d-flex align-center my-6">
          <div style="width: 20px; height: 20px; border-radius: 50%; margin-left: -40px;" class="bg-grey-lighten-4"></div>
          <v-divider class="border-dashed flex-grow-1" thickness="2"></v-divider>
          <div style="width: 20px; height: 20px; border-radius: 50%; margin-right: -40px;" class="bg-grey-lighten-4"></div>
        </div>

        <p class="text-body-1 text-center text-grey-darken-1 mb-6">
          A confirmation email has been sent. Please download your PDF to present at the entrance.
        </p>

        <v-btn
          block
          size="x-large"
          color="teal-darken-1"
          rounded="lg"
          elevation="4"
          prepend-icon="mdi-file-pdf-box"
          :loading="isDownloading"
          @click="downloadAuthenticatedFile"
        >
          SAVE TICKET (PDF)
        </v-btn>

        <v-btn 
          block 
          variant="text" 
          class="mt-4 text-grey-darken-1" 
          prepend-icon="mdi-arrow-left"
          @click="router.push('/events')"
        >
          Back to Events
        </v-btn>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<style scoped>
/* Creates that dashed "coupon" look */
.border-dashed {
  border-style: dashed !important;
  border-color: #E0E0E0 !important;
}

/* Optional: Slight pulse animation for the icon */
.v-icon--size-80 {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}
</style>