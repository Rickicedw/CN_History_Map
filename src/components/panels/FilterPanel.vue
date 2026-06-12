<script setup lang="ts">
import { Search } from 'lucide-vue-next'
import type { TimeGranularity } from '@/types/history'

defineProps<{
  categories: Record<string, string>
  categoryPalette: Record<string, string>
  selectedCategories: string[]
  dynasties: string[]
  selectedDynasties: string[]
  keyword: string
  granularity: TimeGranularity
}>()

const emit = defineEmits<{
  updateKeyword: [value: string]
  toggleCategory: [value: string]
  toggleDynasty: [value: string]
  changeGranularity: [value: TimeGranularity]
}>()

const granularities: Array<{ value: TimeGranularity; label: string }> = [
  { value: 'month', label: '按月' },
  { value: 'quarter', label: '按季度' },
  { value: 'year', label: '按年' },
  { value: 'decade', label: '按十年' },
]
</script>

<template>
  <aside class="space-y-5 rounded-[28px] border border-[#d7c29c]/20 bg-[#10192c]/88 p-5 text-[#f6e7c8] shadow-[0_24px_60px_rgba(5,8,16,0.32)]">
    <div>
      <p class="text-xs uppercase tracking-[0.32em] text-[#bda87e]">筛选与图层</p>
      <h2 class="mt-2 font-display text-3xl">时空控制台</h2>
    </div>

    <label class="block rounded-2xl border border-[#d7c29c]/15 bg-black/15 px-4 py-3">
      <span class="mb-2 block text-xs uppercase tracking-[0.28em] text-[#bda87e]">检索事件</span>
      <span class="flex items-center gap-3">
        <Search class="h-4 w-4 text-[#c8b388]" />
        <input
          :value="keyword"
          type="text"
          placeholder="搜索地点、人物、史书原文"
          class="w-full bg-transparent text-sm text-[#f6e7c8] outline-none placeholder:text-[#8e7f63]"
          @input="emit('updateKeyword', ($event.target as HTMLInputElement).value)"
        />
      </span>
    </label>

    <section class="space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-[#f3e0b8]">时间粒度</h3>
        <span class="text-xs text-[#a18d69]">最小到月</span>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <button
          v-for="item in granularities"
          :key="item.value"
          type="button"
          class="rounded-2xl border px-3 py-2 text-sm transition-all"
          :class="item.value === granularity
            ? 'border-[#e2bd71] bg-[#e2bd71]/18 text-[#fce7ba]'
            : 'border-[#d7c29c]/15 bg-black/15 text-[#cdb78e] hover:border-[#d7c29c]/35 hover:bg-white/5'"
          @click="emit('changeGranularity', item.value)"
        >
          {{ item.label }}
        </button>
      </div>
    </section>

    <section class="space-y-3">
      <h3 class="text-sm font-semibold text-[#f3e0b8]">事件图层</h3>
      <button
        v-for="(label, key) in categories"
        :key="key"
        type="button"
        class="flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm transition-all"
        :class="selectedCategories.includes(key)
          ? 'border-[#d7c29c]/30 bg-white/10 text-[#f6e7c8]'
          : 'border-[#d7c29c]/10 bg-black/10 text-[#8f8063] hover:border-[#d7c29c]/20'"
        @click="emit('toggleCategory', key)"
      >
        <span class="flex items-center gap-3">
          <span class="h-3 w-3 rounded-full" :style="{ backgroundColor: categoryPalette[key] }" />
          {{ label }}
        </span>
        <span>{{ selectedCategories.includes(key) ? '开' : '关' }}</span>
      </button>
    </section>

    <section class="space-y-3">
      <h3 class="text-sm font-semibold text-[#f3e0b8]">朝代过滤</h3>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="dynasty in dynasties"
          :key="dynasty"
          type="button"
          class="rounded-full border px-4 py-2 text-sm transition-all"
          :class="selectedDynasties.includes(dynasty)
            ? 'border-[#d7c29c]/40 bg-[#d7c29c]/16 text-[#f8e7c5]'
            : 'border-[#d7c29c]/10 bg-black/10 text-[#8f8063] hover:border-[#d7c29c]/20'"
          @click="emit('toggleDynasty', dynasty)"
        >
          {{ dynasty }}
        </button>
      </div>
    </section>
  </aside>
</template>
