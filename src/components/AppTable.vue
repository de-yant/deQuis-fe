<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import ViewToggle from './ViewToggle.vue'
import AppPagination from './AppPagination.vue'
import AppIcon from './AppIcon.vue'

export interface AppColumn {
  key: string
  label: string
  align?: 'left' | 'center' | 'right'
  width?: string
  slot?: string
}

export interface AppFilter {
  key: string
  label: string
  options: { value: string; label: string }[]
}

const props = withDefaults(
  defineProps<{
    columns: AppColumn[]
    rows: Record<string, any>[]
    rowKey?: string
    rowClass?: (row: Record<string, any>) => string
    emptyText?: string
    showToggle?: boolean
    pageSize?: number
    searchKeys?: string[]
    searchPlaceholder?: string
    filters?: AppFilter[]
  }>(),
  {
    rowKey: 'id',
    emptyText: 'No data',
    showToggle: false,
    pageSize: 10,
    searchKeys: () => [],
    searchPlaceholder: 'Search...',
    filters: () => []
  }
)

const view = defineModel<'list' | 'grid'>('view', { default: 'list' })

const search = ref('')
const filterValues = reactive<Record<string, string>>({})

const hasActiveFilter = computed(
  () => search.value.trim() !== '' || props.filters.some((f) => filterValues[f.key])
)

const filteredRows = computed(() => {
  let rows = props.rows
  const q = search.value.trim().toLowerCase()
  if (q && props.searchKeys.length) {
    rows = rows.filter((r) => props.searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(q)))
  }
  for (const f of props.filters) {
    const v = filterValues[f.key]
    if (v) rows = rows.filter((r) => String(r[f.key] ?? '') === v)
  }
  return rows
})

const page = ref(1)
const totalPages = computed(() =>
  props.pageSize > 0 ? Math.max(1, Math.ceil(filteredRows.value.length / props.pageSize)) : 1
)
const visibleRows = computed(() => {
  if (props.pageSize <= 0) return filteredRows.value
  const start = (page.value - 1) * props.pageSize
  return filteredRows.value.slice(start, start + props.pageSize)
})

function clearFilters() {
  search.value = ''
  for (const key of Object.keys(filterValues)) filterValues[key] = ''
}

watch(
  () => [props.rows.length, search.value, filterValues],
  () => {
    if (page.value > totalPages.value) page.value = totalPages.value
  }
)

const displayEmptyText = computed(() => (hasActiveFilter.value ? 'No matching data' : props.emptyText))
</script>

<template>
  <div class="app-table-wrap">
    <div v-if="showToggle || searchKeys.length || filters.length" class="table-toolbar">
      <div class="table-filters">
        <div v-if="searchKeys.length" class="table-search">
          <AppIcon name="search" :size="16" />
          <input v-model="search" :placeholder="searchPlaceholder" />
        </div>
        <select
          v-for="f in filters"
          :key="f.key"
          v-model="filterValues[f.key]"
          class="table-filter-select"
          :aria-label="f.label"
        >
          <option value="">{{ f.label }}</option>
          <option v-for="o in f.options" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>
        <AppButton v-if="hasActiveFilter" size="sm" variant="ghost" @click="clearFilters">Reset</AppButton>
      </div>
      <ViewToggle v-if="showToggle" v-model="view" />
    </div>

    <div v-if="view === 'list'" class="app-table">
      <table>
        <thead>
          <tr>
            <th
              v-for="col in columns"
              :key="col.key"
              :style="{ textAlign: col.align || 'left', width: col.width || undefined }"
            >
              {{ col.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in visibleRows" :key="row[rowKey]" :class="rowClass?.(row)">
            <td
              v-for="col in columns"
              :key="col.key"
              :style="{ textAlign: col.align || 'left' }"
            >
              <slot v-if="col.slot" :name="col.slot" :row="row" :value="row[col.key]">
                {{ row[col.key] }}
              </slot>
              <template v-else>{{ row[col.key] }}</template>
            </td>
          </tr>
          <tr v-if="!filteredRows.length">
            <td :colspan="columns.length" class="muted" style="text-align: center; padding: 26px">
              {{ displayEmptyText }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-else-if="filteredRows.length" class="table-grid">
      <div v-for="row in visibleRows" :key="row[rowKey]" class="grid-card" :class="rowClass?.(row)">
        <div v-for="col in columns" :key="col.key" class="grid-item">
          <div class="grid-label">{{ col.label }}</div>
          <div class="grid-value" :style="{ textAlign: col.align || 'left' }">
            <slot v-if="col.slot" :name="col.slot" :row="row" :value="row[col.key]">
              {{ row[col.key] }}
            </slot>
            <template v-else>{{ row[col.key] }}</template>
          </div>
        </div>
      </div>
    </div>
    <p v-else class="muted" style="text-align: center; padding: 26px">{{ displayEmptyText }}</p>

    <AppPagination :total="filteredRows.length" :page-size="pageSize" v-model:page="page" />
  </div>
</template>

<style scoped>
.app-table-wrap { display: flex; flex-direction: column; gap: 10px; }

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.table-filters {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  flex: 1;
}
.table-search {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 180px;
  max-width: 320px;
  padding: 0 12px;
  background: var(--input-bg);
  border: 1px solid var(--border);
  border-radius: 10px;
  color: var(--muted);
}
.table-search input {
  border: none;
  background: transparent;
  padding: 9px 0;
  width: 100%;
}
.table-search input:focus { border: none; }
.table-filter-select { width: auto; min-width: 130px; padding: 9px 12px; }

.app-table {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 0;
  overflow: hidden;
  overflow-x: auto;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.06);
}
.app-table table { min-width: 100%; }
.app-table thead th { position: sticky; top: 0; z-index: 1; }
.app-table th,
.app-table td { white-space: nowrap; }

.table-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 14px;
}
.grid-card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}
.grid-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.12);
  border-color: var(--primary);
}
.grid-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 0;
  border-bottom: 1px dashed var(--border);
}
.grid-item:last-child { border-bottom: none; }
.grid-label {
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--muted);
  flex-shrink: 0;
  white-space: nowrap;
}
.grid-value {
  font-size: 0.9rem;
  font-weight: 600;
  word-break: break-word;
  text-align: right;
  min-width: 0;
}
</style>
