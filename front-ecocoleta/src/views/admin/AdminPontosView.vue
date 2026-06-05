<template>
  <div class="admin-pontos container">
    <h1 class="page-title"><i class="pi pi-cog"></i> Gerenciar Pontos de Coleta</h1>
    <p class="page-subtitle">Edite ou remova pontos de coleta existentes</p>

    <!-- Loading -->
    <div v-if="loading" class="loading-wrapper">
      <ProgressSpinner style="width:50px;height:50px" />
    </div>

    <!-- Empty -->
    <div v-else-if="pontos.length === 0" class="empty-state">
      <i class="pi pi-map-marker" style="font-size:3rem;color:var(--eco-text-secondary)"></i>
      <h3>Nenhum ponto cadastrado</h3>
      <router-link to="/cadastro">
        <Button label="Cadastrar Primeiro Ponto" icon="pi pi-plus" class="mt-1" />
      </router-link>
    </div>

    <!-- Table -->
    <div v-else class="table-card">
      <DataTable :value="pontos" stripedRows paginator :rows="10" responsiveLayout="scroll"
        :globalFilterFields="['nome','endereco']" v-model:filters="filters"
        filterDisplay="menu" dataKey="id">
        <template #header>
          <div class="table-header">
            <span class="p-input-icon-left" style="width:100%;max-width:300px">
              <InputText v-model="filters['global'].value" placeholder="Buscar..."
                style="width:100%" />
            </span>
            <router-link to="/cadastro">
              <Button label="Novo Ponto" icon="pi pi-plus" size="small" />
            </router-link>
          </div>
        </template>

        <Column field="nome" header="Nome" sortable style="min-width:200px" />
        <Column field="endereco" header="Endereço" sortable style="min-width:250px" />
        <Column field="horarioFuncionamento" header="Horário" style="min-width:180px" />
        <Column field="telefone" header="Telefone" style="min-width:140px" />
        <Column header="Tipos" style="min-width:200px">
          <template #body="{ data }">
            <div class="tipos-cell">
              <Tag v-for="t in data.tiposAceitos" :key="t" :value="t" severity="info" class="tipo-mini" />
            </div>
          </template>
        </Column>
        <Column header="Ações" style="min-width:140px">
          <template #body="{ data }">
            <div class="actions-cell">
              <Button icon="pi pi-pencil" severity="info" text rounded size="small"
                @click="openEdit(data)" />
              <Button icon="pi pi-trash" severity="danger" text rounded size="small"
                @click="confirmRemove(data)" :loading="removing === data.id" />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Edit Dialog -->
    <Dialog v-model:visible="editVisible" header="Editar Ponto de Coleta" :modal="true"
      :style="{ width: '550px' }" :closable="true">
      <div class="edit-form" v-if="editItem">
        <div class="field">
          <label>Nome *</label>
          <InputText v-model="editItem.nome" class="w-full" />
        </div>
        <div class="field">
          <label>Endereço *</label>
          <InputText v-model="editItem.endereco" class="w-full" />
        </div>
        <div class="field-row">
          <div class="field">
            <label>Latitude</label>
            <InputNumber v-model="editItem.latitude" mode="decimal" locale="en-US" :useGrouping="false" :min="-90" :max="90" :minFractionDigits="4" :maxFractionDigits="6" class="w-full" />
          </div>
          <div class="field">
            <label>Longitude</label>
            <InputNumber v-model="editItem.longitude" mode="decimal" locale="en-US" :useGrouping="false" :min="-180" :max="180" :minFractionDigits="4" :maxFractionDigits="6" class="w-full" />
          </div>
        </div>
        <div class="field">
          <label>Tipos Aceitos *</label>
          <div class="tipos-checkbox-grid">
            <div v-for="tipo in tiposOptions" :key="tipo.id" class="tipo-checkbox">
              <Checkbox v-model="editItem.tiposAceitos" :inputId="'et-'+tipo.id" :value="tipo.nome" />
              <label :for="'et-'+tipo.id">{{ tipo.nome }}</label>
            </div>
          </div>
        </div>
        <div class="field">
          <label>Horário</label>
          <InputText v-model="editItem.horarioFuncionamento" class="w-full" />
        </div>
        <div class="field">
          <label>Telefone</label>
          <InputText v-model="editItem.telefone" class="w-full" />
        </div>
      </div>
      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" severity="secondary" outlined @click="editVisible = false" />
        <Button label="Salvar" icon="pi pi-check" :loading="saving" @click="handleSave" />
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useConfirm } from 'primevue/useconfirm'
import { publicApi, adminApi } from '../../services/api'
import { FilterMatchMode } from '@primevue/core/api'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Checkbox from 'primevue/checkbox'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import ProgressSpinner from 'primevue/progressspinner'

const toast = useToast()
const confirm = useConfirm()

const pontos = ref([])
const tiposOptions = ref([])
const loading = ref(true)
const removing = ref(null)
const saving = ref(false)
const editVisible = ref(false)
const editItem = ref(null)

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

async function fetchData() {
  try {
    const [pontosRes, tiposRes] = await Promise.all([
      publicApi.getPontos(),
      publicApi.getTiposEletronicos()
    ])
    pontos.value = pontosRes.data
    tiposOptions.value = tiposRes.data
  } catch {
    toast.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao carregar dados.', life: 3000 })
  } finally {
    loading.value = false
  }
}

function openEdit(ponto) {
  editItem.value = { ...ponto, tiposAceitos: [...ponto.tiposAceitos] }
  editVisible.value = true
}

async function handleSave() {
  if (!editItem.value.nome?.trim() || !editItem.value.endereco?.trim() ||
      editItem.value.tiposAceitos.length === 0) {
    toast.add({ severity: 'warn', summary: 'Validação', detail: 'Preencha todos os campos obrigatórios.', life: 3000 })
    return
  }
  saving.value = true
  try {
    await adminApi.atualizarPonto(editItem.value.id, {
      nome: editItem.value.nome.trim(),
      endereco: editItem.value.endereco.trim(),
      latitude: editItem.value.latitude,
      longitude: editItem.value.longitude,
      tiposAceitos: editItem.value.tiposAceitos,
      horarioFuncionamento: editItem.value.horarioFuncionamento?.trim() || null,
      telefone: editItem.value.telefone?.trim() || null
    })
    toast.add({ severity: 'success', summary: 'Salvo', detail: 'Ponto atualizado com sucesso!', life: 3000 })
    editVisible.value = false
    await fetchData()
  } catch (err) {
    toast.add({ severity: 'error', summary: 'Erro', detail: err.response?.data?.erro || 'Falha ao salvar.', life: 4000 })
  } finally {
    saving.value = false
  }
}

function confirmRemove(ponto) {
  confirm.require({
    message: `Deseja remover "${ponto.nome}"?`,
    header: 'Confirmar Remoção',
    icon: 'pi pi-exclamation-triangle',
    rejectLabel: 'Cancelar',
    acceptLabel: 'Remover',
    acceptClass: 'p-button-danger',
    accept: () => removePonto(ponto)
  })
}

async function removePonto(ponto) {
  removing.value = ponto.id
  try {
    await adminApi.removerPonto(ponto.id)
    toast.add({ severity: 'success', summary: 'Removido', detail: `"${ponto.nome}" removido.`, life: 3000 })
    await fetchData()
  } catch {
    toast.add({ severity: 'error', summary: 'Erro', detail: 'Falha ao remover.', life: 3000 })
  } finally {
    removing.value = null
  }
}

onMounted(fetchData)
</script>

<style scoped>
.admin-pontos { padding: 2rem 1rem; }

.loading-wrapper { text-align: center; padding: 3rem; }

.table-card {
  background: white;
  border-radius: 12px;
  padding: 1rem;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
  overflow: hidden;
}
.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}
.tipos-cell { display: flex; flex-wrap: wrap; gap: 0.25rem; }
.tipo-mini { font-size: 0.65rem !important; }
.actions-cell { display: flex; gap: 0.25rem; }

/* Edit dialog */
.edit-form .field { margin-bottom: 1rem; }
.edit-form .field label { display: block; font-weight: 600; margin-bottom: 0.3rem; font-size: 0.9rem; }
.w-full { width: 100%; }
.field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }

.tipos-checkbox-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(155px, 1fr));
  gap: 0.4rem;
}
.tipo-checkbox {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0.5rem;
  background: var(--eco-green-bg);
  border-radius: 5px;
  font-size: 0.85rem;
}

.empty-state { text-align: center; padding: 3rem; }
.empty-state h3 { margin: 1rem 0; }
.mt-1 { margin-top: 0.5rem; }
</style>
