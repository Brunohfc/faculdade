<template>
  <div class="cadastro-page container">
    <h1 class="page-title"><i class="pi pi-plus-circle"></i> Cadastrar Ponto de Coleta</h1>
    <p class="page-subtitle">Preencha os dados abaixo para registrar um novo ponto de coleta de lixo eletrônico</p>

    <form @submit.prevent="handleSubmit" class="form-card">
      <!-- Nome -->
      <div class="field">
        <label for="nome">Nome do Ponto *</label>
        <InputText id="nome" v-model="form.nome" placeholder="Ex: Ecoponto Centro"
          :class="{ 'p-invalid': errors.nome }" class="w-full" />
        <small v-if="errors.nome" class="p-error">{{ errors.nome }}</small>
      </div>

      <!-- Endereço -->
      <div class="field">
        <label for="endereco">Endereço Completo *</label>
        <InputText id="endereco" v-model="form.endereco"
          placeholder="Ex: Av. Brasil Norte, 502 - Cidade Jardim, Anápolis - GO"
          :class="{ 'p-invalid': errors.endereco }" class="w-full" />
        <small v-if="errors.endereco" class="p-error">{{ errors.endereco }}</small>
      </div>

      <!-- Lat/Lng -->
      <div class="field-row">
        <div class="field">
          <label for="lat">Latitude</label>
          <InputNumber id="lat" v-model="form.latitude" mode="decimal" :minFractionDigits="4"
            :maxFractionDigits="6" placeholder="-16.3281"
            :class="{ 'p-invalid': errors.latitude }" class="w-full" />
          <small v-if="errors.latitude" class="p-error">{{ errors.latitude }}</small>
        </div>
        <div class="field">
          <label for="lng">Longitude</label>
          <InputNumber id="lng" v-model="form.longitude" mode="decimal" :minFractionDigits="4"
            :maxFractionDigits="6" placeholder="-48.9530"
            :class="{ 'p-invalid': errors.longitude }" class="w-full" />
          <small v-if="errors.longitude" class="p-error">{{ errors.longitude }}</small>
        </div>
      </div>

      <!-- Map for picking location -->
      <div class="field">
        <label for="mapa">Selecione no mapa (clique para posicionar)</label>
        <div class="map-pick-wrapper">
          <div ref="mapPickContainer" class="map-pick"></div>
        </div>
      </div>

      <!-- Tipos -->
      <div class="field">
        <label for="tipo eletronicos">Tipos de Eletrônicos Aceitos *</label>
        <div v-if="tiposLoading" style="padding:0.5rem">
          <ProgressSpinner style="width:30px;height:30px" />
        </div>
        <div v-else class="tipos-checkbox-grid">
          <div v-for="tipo in tiposOptions" :key="tipo.id" class="tipo-checkbox">
            <Checkbox v-model="form.tiposAceitos" :inputId="'tipo-'+tipo.id" :value="tipo.nome" />
            <label :for="'tipo-'+tipo.id">{{ tipo.nome }}</label>
          </div>
        </div>
        <small v-if="errors.tiposAceitos" class="p-error">{{ errors.tiposAceitos }}</small>
      </div>

      <!-- Horário -->
      <div class="field">
        <label for="horario">Horário de Funcionamento</label>
        <InputText id="horario" v-model="form.horarioFuncionamento"
          placeholder="Ex: Seg-Sex: 08:00-18:00, Sáb: 08:00-12:00" class="w-full" />
      </div>

      <!-- Telefone -->
      <div class="field">
        <label for="telefone">Telefone</label>
        <InputText id="telefone" v-model="form.telefone"
          placeholder="Ex: (62) 3902-2000" class="w-full" />
      </div>

      <!-- Submit -->
      <div class="form-actions">
        <Button type="submit" label="Cadastrar Ponto" icon="pi pi-check"
          :loading="submitting" size="large" />
        <Button type="button" label="Limpar" icon="pi pi-trash" severity="secondary"
          outlined @click="resetForm" />
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import { useToast } from 'primevue/usetoast'
import { publicApi, adminApi } from '../services/api'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Checkbox from 'primevue/checkbox'
import ProgressSpinner from 'primevue/progressspinner'

const toast = useToast()
const tiposOptions = ref([])
const tiposLoading = ref(true)
const submitting = ref(false)
const mapPickContainer = ref(null)
let map = null
let marker = null
let L = null

const form = reactive({
  nome: '',
  endereco: '',
  latitude: null,
  longitude: null,
  tiposAceitos: [],
  horarioFuncionamento: '',
  telefone: ''
})

const errors = reactive({
  nome: '',
  endereco: '',
  latitude: '',
  longitude: '',
  tiposAceitos: ''
})

function validate() {
  let valid = true
  errors.nome = form.nome.trim() ? '' : 'Nome é obrigatório'
  errors.endereco = form.endereco.trim() ? '' : 'Endereço é obrigatório'
  errors.tiposAceitos = form.tiposAceitos.length > 0 ? '' : 'Selecione pelo menos um tipo'
  Object.values(errors).forEach(e => { if (e) valid = false })
  return valid
}

async function handleSubmit() {
  if (!validate()) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'Preencha todos os campos obrigatórios.', life: 3000 })
    return
  }
  submitting.value = true
  try {
    // Try admin endpoint first (if logged in), else use public note
    await adminApi.criarPonto({
      nome: form.nome.trim(),
      endereco: form.endereco.trim(),
      latitude: form.latitude,
      longitude: form.longitude,
      tiposAceitos: form.tiposAceitos,
      horarioFuncionamento: form.horarioFuncionamento.trim() || null,
      telefone: form.telefone.trim() || null
    })
    toast.add({ severity: 'success', summary: 'Sucesso!', detail: 'Ponto de coleta cadastrado com sucesso.', life: 4000 })
    resetForm()
  } catch (err) {
    const msg = err.response?.status === 401 || err.response?.status === 403
      ? 'Você precisa estar logado como admin para cadastrar pontos.'
      : err.response?.data?.erro || 'Erro ao cadastrar ponto. Tente novamente.'
    toast.add({ severity: 'error', summary: 'Erro', detail: msg, life: 5000 })
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  form.nome = ''
  form.endereco = ''
  form.latitude = null
  form.longitude = null
  form.tiposAceitos = []
  form.horarioFuncionamento = ''
  form.telefone = ''
  Object.keys(errors).forEach(k => errors[k] = '')
  if (marker && map) { map.removeLayer(marker); marker = null }
}

onMounted(async () => {
  L = await import('leaflet')
  delete L.Icon.Default.prototype._getIconUrl
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
  })

  await nextTick()
  map = L.map(mapPickContainer.value).setView([-16.3281, -48.9530], 13)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map)

  map.on('click', (e) => {
    form.latitude = parseFloat(e.latlng.lat.toFixed(6))
    form.longitude = parseFloat(e.latlng.lng.toFixed(6))
    if (marker) map.removeLayer(marker)
    marker = L.marker([e.latlng.lat, e.latlng.lng]).addTo(map)
  })

  try {
    const res = await publicApi.getTiposEletronicos()
    tiposOptions.value = res.data
  } catch {
    toast.add({ severity: 'error', summary: 'Erro', detail: 'Não foi possível carregar os tipos de eletrônicos.', life: 4000 })
  } finally {
    tiposLoading.value = false
  }
})

onUnmounted(() => {
  if (map) { map.remove(); map = null }
})
</script>

<style scoped>
.cadastro-page { padding: 2rem 1rem; max-width: 800px; }

.form-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
}

.field {
  margin-bottom: 1.25rem;
}
.field label {
  display: block;
  font-weight: 600;
  color: var(--eco-text);
  margin-bottom: 0.4rem;
  font-size: 0.95rem;
}
.w-full { width: 100%; }

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.map-pick-wrapper {
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid var(--eco-green-light);
}
.map-pick { height: 280px; width: 100%; cursor: crosshair; }

.tipos-checkbox-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
  gap: 0.5rem;
}
.tipo-checkbox {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.6rem;
  background: var(--eco-green-bg);
  border-radius: 6px;
  font-size: 0.9rem;
}

.form-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.p-error { color: var(--eco-danger); font-size: 0.8rem; }

@media (max-width: 600px) {
  .field-row { grid-template-columns: 1fr; }
  .form-card { padding: 1.25rem; }
}
</style>
