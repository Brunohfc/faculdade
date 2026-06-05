<template>
  <div class="admin-itens container">
    <div class="admin-header">
      <div>
        <h1 class="page-title"><i class="pi pi-list"></i> Gerenciar Itens Recicláveis</h1>
        <p class="page-subtitle">Adicione ou remova tipos de eletrônicos aceitos para descarte</p>
      </div>
    </div>

    <!-- Add form -->
    <div class="add-form-card">
      <h3><i class="pi pi-plus"></i> Adicionar Novo Tipo</h3>
      <form @submit.prevent="handleAdd" class="add-form">
        <div class="form-row">
          <div class="field">
            <label>Nome *</label>
            <InputText v-model="newItem.nome" placeholder="Ex: DRONE" :class="{ 'p-invalid': addError }" />
          </div>
          <div class="field">
            <label>Descrição</label>
            <InputText v-model="newItem.descricao" placeholder="Ex: Drones e VANTs" />
          </div>
          <div class="field">
            <label>Ícone</label>
            <InputText v-model="newItem.icone" placeholder="Ex: send" />
          </div>
          <div class="field field-btn">
            <Button type="submit" label="Adicionar" icon="pi pi-plus" :loading="adding" />
          </div>
        </div>
        <small v-if="addError" class="p-error">{{ addError }}</small>
      </form>
    </div>

    <!-- List -->
    <div v-if="loading" class="loading-wrapper">
      <ProgressSpinner style="width:50px;height:50px" />
    </div>

    <div v-else-if="items.length === 0" class="empty-state">
      <i class="pi pi-inbox" style="font-size:3rem;color:var(--eco-text-secondary)"></i>
      <h3>Nenhum tipo cadastrado</h3>
    </div>

    <div v-else class="items-grid">
      <div class="item-card" v-for="item in items" :key="item.id">
        <div class="item-icon-wrap">
          <i :class="'pi pi-' + mapIcon(item.icone)" class="item-icon"></i>
        </div>
        <div class="item-info">
          <h4>{{ item.nome }}</h4>
          <p>{{ item.descricao || 'Sem descrição' }}</p>
          <small>Ícone: {{ item.icone || 'N/A' }}</small>
        </div>
        <Button icon="pi pi-trash" severity="danger" text rounded
          @click="confirmRemove(item)" :loading="removing === item.id" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import { publicApi, adminApi } from '../../services/api'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import ProgressSpinner from 'primevue/progressspinner'

const toast = useToast()
const confirm = useConfirm()

const items = ref([])
const loading = ref(true)
const adding = ref(false)
const removing = ref(null)
const addError = ref('')

const newItem = reactive({ nome: '', descricao: '', icone: '' })

const iconMap = {
  smartphone: 'mobile', computer: 'desktop', tablet: 'tablet',
  battery_full: 'bolt', battery_charging_full: 'bolt', tv: 'desktop',
  print: 'print', kitchen: 'box', desktop_windows: 'desktop', lightbulb: 'sun'
}
function mapIcon(icone) { return iconMap[icone] || 'circle' }

async function fetchItems() {
  try {
    const res = await publicApi.getTiposEletronicos()
    items.value = res.data
  } catch {
    toast.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao carregar itens.', life: 3000 })
  } finally {
    loading.value = false
  }
}

async function handleAdd() {
  addError.value = ''
  if (!newItem.nome.trim()) {
    addError.value = 'Nome é obrigatório'
    return
  }
  adding.value = true
  try {
    await adminApi.criarTipo({
      nome: newItem.nome.trim(),
      descricao: newItem.descricao.trim() || null,
      icone: newItem.icone.trim() || null
    })
    toast.add({ severity: 'success', summary: 'Sucesso', detail: 'Tipo adicionado com sucesso!', life: 3000 })
    newItem.nome = ''
    newItem.descricao = ''
    newItem.icone = ''
    await fetchItems()
  } catch (err) {
    const msg = err.response?.data?.erro || 'Erro ao adicionar tipo.'
    toast.add({ severity: 'error', summary: 'Erro', detail: msg, life: 4000 })
  } finally {
    adding.value = false
  }
}

function confirmRemove(item) {
  confirm.require({
    message: `Deseja remover o tipo "${item.nome}"?`,
    header: 'Confirmar Remoção',
    icon: 'pi pi-exclamation-triangle',
    rejectLabel: 'Cancelar',
    acceptLabel: 'Remover',
    acceptClass: 'p-button-danger',
    accept: () => removeItem(item)
  })
}

async function removeItem(item) {
  removing.value = item.id
  try {
    await adminApi.removerTipo(item.id)
    toast.add({ severity: 'success', summary: 'Removido', detail: `Tipo "${item.nome}" removido.`, life: 3000 })
    await fetchItems()
  } catch {
    toast.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao remover tipo.', life: 3000 })
  } finally {
    removing.value = null
  }
}

onMounted(fetchItems)
</script>

<style scoped>
.admin-itens { padding: 2rem 1rem; }

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 1rem;
}

.add-form-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  margin-bottom: 2rem;
  border-left: 4px solid var(--eco-green);
}
.add-form-card h3 {
  color: var(--eco-green-dark);
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.form-row {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  align-items: flex-end;
}
.form-row .field { flex: 1; min-width: 160px; }
.form-row .field label {
  display: block;
  font-weight: 600;
  font-size: 0.85rem;
  margin-bottom: 0.3rem;
}
.field-btn { flex: 0 0 auto; }

.loading-wrapper { text-align: center; padding: 3rem; }

.items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 0.75rem;
}
.item-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: white;
  border-radius: 10px;
  padding: 1rem;
  box-shadow: 0 2px 6px rgba(0,0,0,0.05);
  transition: all 0.2s;
}
.item-card:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}
.item-icon-wrap {
  width: 45px;
  height: 45px;
  background: var(--eco-green-bg);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.item-icon { font-size: 1.3rem; color: var(--eco-green-dark); }
.item-info { flex: 1; }
.item-info h4 { color: var(--eco-green-dark); font-size: 0.95rem; margin-bottom: 0.15rem; }
.item-info p { font-size: 0.85rem; color: var(--eco-text-secondary); margin: 0; }
.item-info small { font-size: 0.75rem; color: var(--eco-text-secondary); opacity: 0.7; }

.empty-state { text-align: center; padding: 3rem; }
.empty-state h3 { margin-top: 1rem; color: var(--eco-text); }

.p-error { color: var(--eco-danger); font-size: 0.8rem; }

@media (max-width: 600px) {
  .items-grid { grid-template-columns: 1fr; }
}
</style>
