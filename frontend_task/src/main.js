import './assets/main.css'
import '@mdi/font/css/materialdesignicons.css'

import 'vuetify/styles'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VDateInput } from 'vuetify/labs/VDateInput'

import App from './App.vue'
import router from './router'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

const app = createApp(App)
const vuetify = createVuetify({
  ssr: true,
  components: {
    ...components,
    VDateInput,
  },
  directives,
})

app.use(createPinia())
app.use(router)
app.use(vuetify)

app.mount('#app')
