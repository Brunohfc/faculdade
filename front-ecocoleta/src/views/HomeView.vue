<template>
  <div class="home">
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <div class="hero-icon">
          <i class="pi pi-globe"></i>
        </div>
        <h1>Eco<strong>Leta</strong></h1>
        <p class="hero-subtitle">
          Encontre pontos de coleta de lixo eletrônico em Anápolis&ndash;GO.<br>
          Descarte seus eletrônicos de forma consciente e sustentável.
        </p>
        <div class="hero-actions">
          <router-link to="/pontos">
            <Button label="Ver Pontos de Coleta" icon="pi pi-map-marker" size="large" />
          </router-link>
          <router-link to="/cadastro">
            <Button label="Cadastrar Ponto" icon="pi pi-plus" size="large" outlined />
          </router-link>
        </div>
      </div>
    </section>

    <!-- Stats Section -->
    <section class="stats container">
      <div class="stat-card" v-for="stat in stats" :key="stat.label">
        <i :class="stat.icon" class="stat-icon"></i>
        <div class="stat-number">{{ stat.value }}</div>
        <div class="stat-label">{{ stat.label }}</div>
      </div>
    </section>

    <!-- About Section -->
    <section class="about container">
      <h2 class="page-title">Como Funciona</h2>
      <div class="steps-grid">
        <div class="step-card" v-for="step in steps" :key="step.title">
          <div class="step-number">{{ step.num }}</div>
          <i :class="step.icon" class="step-icon"></i>
          <h3>{{ step.title }}</h3>
          <p>{{ step.desc }}</p>
        </div>
      </div>
    </section>

    <!-- Types Section -->
    <section class="types-section">
      <div class="container">
        <h2 class="page-title" style="text-align:center;">Itens Aceitos para Descarte</h2>
        <p class="page-subtitle" style="text-align:center;">
          Diversos tipos de equipamentos eletrônicos podem ser descartados nos pontos de coleta
        </p>
        <div v-if="loading" style="text-align:center; padding:2rem;">
          <ProgressSpinner style="width:50px;height:50px" />
        </div>
        <div class="types-grid" v-else>
          <div class="type-card" v-for="tipo in tipos" :key="tipo.id">
            <i :class="'pi pi-' + mapIcon(tipo.icone)" class="type-icon"></i>
            <h4>{{ tipo.nome }}</h4>
            <p>{{ tipo.descricao }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="cta">
      <div class="container">
        <h2>Faça a diferença! ♻️</h2>
        <p>Ajude a preservar o meio ambiente descartando seus eletrônicos corretamente.</p>
        <router-link to="/pontos">
          <Button label="Encontrar Ponto Mais Próximo" icon="pi pi-search" size="large" />
        </router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { publicApi } from '../services/api'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'

const tipos = ref([])
const loading = ref(true)
const stats = ref([
  { icon: 'pi pi-map-marker', value: '...', label: 'Pontos de Coleta' },
  { icon: 'pi pi-list', value: '...', label: 'Tipos Aceitos' },
  { icon: 'pi pi-globe', value: 'Anápolis', label: 'Cidade Atendida' }
])

const steps = [
  { num: '1', icon: 'pi pi-search', title: 'Encontre', desc: 'Busque o ponto de coleta mais próximo de você no mapa interativo.' },
  { num: '2', icon: 'pi pi-check', title: 'Verifique', desc: 'Confirme quais tipos de eletrônicos são aceitos no ponto escolhido.' },
  { num: '3', icon: 'pi pi-arrow-right', title: 'Descarte', desc: 'Leve seus eletrônicos ao ponto e descarte de forma sustentável.' }
]

const iconMap = {
  smartphone: 'mobile',
  computer: 'desktop',
  tablet: 'tablet',
  battery_full: 'bolt',
  battery_charging_full: 'bolt',
  tv: 'desktop',
  print: 'print',
  kitchen: 'box',
  desktop_windows: 'desktop',
  lightbulb: 'sun'
}

function mapIcon(icone) {
  return iconMap[icone] || 'circle'
}

onMounted(async () => {
  try {
    const [pontosRes, tiposRes] = await Promise.all([
      publicApi.getPontos(),
      publicApi.getTiposEletronicos()
    ])
    stats.value[0].value = pontosRes.data.length.toString()
    stats.value[1].value = tiposRes.data.length.toString()
    tipos.value = tiposRes.data
  } catch {
    stats.value[0].value = '7'
    stats.value[1].value = '10'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
/* Hero */
.hero {
  position: relative;
  background: linear-gradient(135deg, #1B5E20 0%, #2E7D32 40%, #4CAF50 100%);
  color: white;
  padding: 5rem 1rem;
  text-align: center;
  overflow: hidden;
}
.hero-overlay {
  position: absolute;
  inset: 0;
  background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='https://placehold.co/1200x600/e2e8f0/1e293b?text=A_low_opacity_white_decorative_SVG_pattern_compose fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
}
.hero-content {
  position: relative;
  max-width: 700px;
  margin: 0 auto;
}
.hero-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.9;
}
.hero h1 {
  font-size: 3.5rem;
  margin-bottom: 1rem;
  letter-spacing: 2px;
}
.hero-subtitle {
  font-size: 1.2rem;
  opacity: 0.92;
  margin-bottom: 2rem;
  line-height: 1.7;
}
.hero-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}
.hero-actions .p-button-outlined {
  color: white !important;
  border-color: rgba(255,255,255,0.5) !important;
  background: rgba(255,255,255,0.1) !important;
}
.hero-actions .p-button-outlined:hover {
  background: rgba(255,255,255,0.2) !important;
}

/* Stats */
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-top: -2.5rem;
  position: relative;
  z-index: 2;
  padding-bottom: 3rem;
}
.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
  transition: transform 0.2s;
}
.stat-card:hover { transform: translateY(-4px); }
.stat-icon { font-size: 2rem; color: var(--eco-green); margin-bottom: 0.5rem; }
.stat-number { font-size: 2rem; font-weight: 700; color: var(--eco-green-dark); }
.stat-label { font-size: 0.9rem; color: var(--eco-text-secondary); }

/* About / Steps */
.about { padding: 2rem 1rem 3rem; }
.steps-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}
.step-card {
  background: white;
  border-radius: 12px;
  padding: 2rem 1.5rem;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  position: relative;
}
.step-number {
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--eco-green);
  color: white;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.9rem;
}
.step-icon { font-size: 2.5rem; color: var(--eco-green); margin-bottom: 1rem; }
.step-card h3 { color: var(--eco-green-dark); margin-bottom: 0.5rem; }
.step-card p { color: var(--eco-text-secondary); font-size: 0.95rem; }

/* Types */
.types-section {
  background: var(--eco-green-bg);
  padding: 3rem 1rem;
}
.types-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 1rem;
}
.type-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: transform 0.2s;
}
.type-card:hover { transform: translateY(-3px); }
.type-icon { font-size: 2rem; color: var(--eco-brown); margin-bottom: 0.5rem; }
.type-card h4 { color: var(--eco-green-dark); font-size: 0.9rem; margin-bottom: 0.25rem; }
.type-card p { font-size: 0.8rem; color: var(--eco-text-secondary); }

/* CTA */
.cta {
  background: linear-gradient(135deg, var(--eco-brown), var(--eco-brown-light));
  color: white;
  padding: 3rem 1rem;
  text-align: center;
}
.cta h2 { font-size: 2rem; margin-bottom: 0.5rem; }
.cta p { opacity: 0.9; margin-bottom: 1.5rem; font-size: 1.1rem; }
.cta .p-button {
  background: white !important;
  color: var(--eco-brown) !important;
  border-color: white !important;
  font-weight: 600;
}
.cta .p-button:hover {
  background: var(--eco-green-bg) !important;
}

@media (max-width: 600px) {
  .hero h1 { font-size: 2.5rem; }
  .hero-subtitle { font-size: 1rem; }
  .hero { padding: 3rem 1rem; }
}
</style>
