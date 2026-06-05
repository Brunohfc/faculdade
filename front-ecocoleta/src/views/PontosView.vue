<template>
  <div class="pontos-page container">
    <h1 class="page-title"><i class="pi pi-map-marker"></i> Pontos de Coleta</h1>
    <p class="page-subtitle">Encontre pontos de coleta de lixo eletrônico em Anápolis&ndash;GO</p>

    <!-- Filters -->
    <div class="filters-bar">
      <InputText v-model="searchText" placeholder="Buscar por nome ou endereço..." class="search-input" />
      <MultiSelect
        v-model="selectedTipos"
        :options="tiposOptions"
        optionLabel="nome"
        optionValue="nome"
        placeholder="Filtrar por tipo"
        :maxSelectedLabels="2"
        class="filter-select"
      />
      <Button label="Limpar" icon="pi pi-filter-slash" severity="secondary" outlined @click="clearFilters" />
    </div>

    <!-- Map -->
    <div class="map-wrapper">
      <div ref="mapContainer" class="map-container"></div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-wrapper">
      <ProgressSpinner style="width:50px;height:50px" />
      <p>Carregando pontos de coleta...</p>
    </div>

    <!-- Cards -->
    <div v-else-if="filteredPontos.length > 0" class="pontos-grid">
      <div class="ponto-card" v-for="ponto in filteredPontos" :key="ponto.id"
           @click="focusOnMap(ponto)">
        <div class="ponto-card-header">
          <h3>{{ ponto.nome }}</h3>
          <Tag :value="ponto.ativo ? 'Ativo' : 'Inativo'"
               :severity="ponto.ativo ? 'success' : 'danger'" />
        </div>
        <div class="ponto-card-body">
          <p><i class="pi pi-map-marker"></i> {{ ponto.endereco }}</p>
          <p><i class="pi pi-clock"></i> {{ ponto.horarioFuncionamento || 'Não informado' }}</p>
          <p><i class="pi pi-phone"></i> {{ ponto.telefone || 'Não informado' }}</p>
        </div>
        <div class="ponto-card-tags">
          <Tag v-for="tipo in ponto.tiposAceitos" :key="tipo" :value="tipo" severity="info"
               class="tipo-tag" />
        </div>
      </div>
    </div>

    <!-- Empty -->
    <div v-else class="empty-state">
      <i class="pi pi-search" style="font-size:3rem;color:var(--eco-text-secondary)"></i>
      <h3>Nenhum ponto encontrado</h3>
      <p>Tente ajustar os filtros de busca.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { publicApi } from '../services/api'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import MultiSelect from 'primevue/multiselect'
import Tag from 'primevue/tag'
import ProgressSpinner from 'primevue/progressspinner'

const pontos = ref([])
const tipos = ref([])
const loading = ref(true)
const searchText = ref('')
const selectedTipos = ref([])
const mapContainer = ref(null)
let map = null
let markers = []
let L = null

const tiposOptions = computed(() => tipos.value)

const filteredPontos = computed(() => {
  let result = pontos.value
  if (searchText.value) {
    const s = searchText.value.toLowerCase()
    result = result.filter(p =>
      p.nome.toLowerCase().includes(s) || p.endereco.toLowerCase().includes(s)
    )
  }
  if (selectedTipos.value.length > 0) {
    result = result.filter(p =>
      selectedTipos.value.some(t => p.tiposAceitos.includes(t))
    )
  }
  return result
})

function clearFilters() {
  searchText.value = ''
  selectedTipos.value = []
}

function createIcon() {
  return L.divIcon({
    html: '<div style="background:var(--eco-green);width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)"><i class="pi pi-map-marker" style="color:white;font-size:14px"></i></div>',
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14]
  })
}

function updateMarkers() {
  if (!map || !L) return
  markers.forEach(m => map.removeLayer(m))
  markers = []
  filteredPontos.value.forEach(p => {
    if (p.latitude == null || p.longitude == null) return
    const m = L.marker([p.latitude, p.longitude], { icon: createIcon() })
      .addTo(map)
      .bindPopup(`
        <strong>${p.nome}</strong><br>
        <small>${p.endereco}</small><br>
        <small>📞 ${p.telefone || 'N/A'}</small><br>
        <small>🕐 ${p.horarioFuncionamento || 'N/A'}</small><br>
        <small>Tipos: ${p.tiposAceitos.join(', ')}</small>
      `)
    markers.push(m)
  })
  if (markers.length > 0) {
    const group = L.featureGroup(markers)
    map.fitBounds(group.getBounds().pad(0.1))
  }
}

function focusOnMap(ponto) {
  if (ponto.latitude == null || ponto.longitude == null) return
  if (map) {
    map.setView([ponto.latitude, ponto.longitude], 16)
    const m = markers.find(mk => {
      const ll = mk.getLatLng()
      return Math.abs(ll.lat - ponto.latitude) < 0.0001 && Math.abs(ll.lng - ponto.longitude) < 0.0001
    })
    if (m) m.openPopup()
  }
}

watch(filteredPontos, () => updateMarkers())

onMounted(async () => {
  // Dynamically import Leaflet to avoid SSR issues
  L = await import('leaflet')
  // fix default icon
  delete L.Icon.Default.prototype._getIconUrl
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
  })

  await nextTick()
  map = L.map(mapContainer.value).setView([-16.3281, -48.9530], 13)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map)

  try {
    const [pontosRes, tiposRes] = await Promise.all([
      publicApi.getPontos(),
      publicApi.getTiposEletronicos()
    ])
    pontos.value = pontosRes.data
    tipos.value = tiposRes.data
    updateMarkers()
  } catch (err) {
    console.error('Erro ao carregar dados:', err)
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  if (map) { map.remove(); map = null }
})
</script>

<style scoped>
.pontos-page { padding: 2rem 1rem; }

.filters-bar {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}
.search-input { flex: 1; min-width: 200px; }
.filter-select { min-width: 220px; }

.map-wrapper {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
}
.map-container { height: 400px; width: 100%; }

.loading-wrapper {
  text-align: center;
  padding: 3rem;
  color: var(--eco-text-secondary);
}

.pontos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 1rem;
}
.ponto-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  cursor: pointer;
  transition: all 0.2s;
  border-left: 4px solid var(--eco-green);
}
.ponto-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.1);
}
.ponto-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.75rem;
}
.ponto-card-header h3 {
  font-size: 1.05rem;
  color: var(--eco-green-dark);
  flex: 1;
  margin-right: 0.5rem;
}
.ponto-card-body p {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: var(--eco-text-secondary);
  margin-bottom: 0.3rem;
}
.ponto-card-body .pi { color: var(--eco-green); font-size: 0.85rem; }
.ponto-card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.75rem;
}
.tipo-tag { font-size: 0.7rem !important; }

.empty-state {
  text-align: center;
  padding: 3rem;
}
.empty-state h3 { margin: 1rem 0 0.5rem; color: var(--eco-text); }
.empty-state p { color: var(--eco-text-secondary); }

@media (max-width: 600px) {
  .map-container { height: 280px; }
  .pontos-grid { grid-template-columns: 1fr; }
}
</style>
