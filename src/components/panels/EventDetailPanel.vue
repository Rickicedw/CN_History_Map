<script setup lang="ts">
import type { HistoricalEvent } from '@/types/history'
import { categoryLabels, categoryPalette } from '@/data/historyData'

defineProps<{
  event: HistoricalEvent | null
  sourceBookTitle: string
  sliceLabel: string
  totalCount: number
}>()
</script>

<template>
  <aside class="flex h-full flex-col rounded-[28px] border border-[#d7c29c]/20 bg-[#10192c]/88 p-5 text-[#f6e7c8] shadow-[0_24px_60px_rgba(5,8,16,0.32)]">
    <div class="mb-5 flex items-start justify-between gap-4 border-b border-[#d7c29c]/15 pb-4">
      <div>
        <p class="text-xs uppercase tracking-[0.3em] text-[#bda87e]">百科详情</p>
        <h2 class="mt-2 font-display text-3xl">{{ sliceLabel }}</h2>
      </div>
      <div class="rounded-2xl border border-[#d7c29c]/15 bg-black/15 px-4 py-2 text-right text-xs text-[#c5b287]">
        当前切片
        <div class="text-lg font-semibold text-[#f6e7c8]">{{ totalCount }} 件</div>
      </div>
    </div>

    <template v-if="event">
      <div class="space-y-5 overflow-y-auto pr-1">
        <div>
          <div class="mb-3 flex flex-wrap items-center gap-2">
            <span
              class="rounded-full px-3 py-1 text-xs font-semibold text-[#fff5db]"
              :style="{ backgroundColor: categoryPalette[event.category] }"
            >
              {{ categoryLabels[event.category] }}
            </span>
            <span class="rounded-full border border-[#d7c29c]/15 px-3 py-1 text-xs text-[#ceb88f]">
              {{ event.dynasty }}
            </span>
          </div>
          <h3 class="font-display text-3xl leading-tight text-[#f6e7c8]">{{ event.title }}</h3>
          <p class="mt-3 text-sm leading-7 text-[#d8c7a2]">{{ event.summary }}</p>
        </div>

        <div class="grid gap-3 md:grid-cols-2">
          <div class="rounded-2xl border border-[#d7c29c]/15 bg-black/15 p-4">
            <p class="text-xs uppercase tracking-[0.28em] text-[#a99571]">时间</p>
            <p class="mt-2 text-sm text-[#f6e7c8]">
              {{ event.startYear }}年{{ String(event.startMonth ?? 1).padStart(2, '0') }}月
              <template v-if="event.endYear">
                至 {{ event.endYear }}年{{ String(event.endMonth ?? 1).padStart(2, '0') }}月
              </template>
            </p>
          </div>
          <div class="rounded-2xl border border-[#d7c29c]/15 bg-black/15 p-4">
            <p class="text-xs uppercase tracking-[0.28em] text-[#a99571]">史书来源</p>
            <p class="mt-2 text-sm text-[#f6e7c8]">{{ event.sourceBook || sourceBookTitle }}</p>
          </div>
        </div>

        <div class="rounded-[24px] border border-[#d7c29c]/15 bg-black/15 p-4">
          <p class="text-xs uppercase tracking-[0.28em] text-[#a99571]">原文摘录</p>
          <blockquote class="mt-3 border-l-2 border-[#d7c29c]/30 pl-4 text-sm leading-7 text-[#e5d6b5]">
            {{ event.sourceQuote }}
          </blockquote>
        </div>

        <div class="rounded-[24px] border border-[#d7c29c]/15 bg-black/15 p-4">
          <p class="text-xs uppercase tracking-[0.28em] text-[#a99571]">影响分析</p>
          <p class="mt-3 text-sm leading-7 text-[#dccba8]">{{ event.impact }}</p>
        </div>

        <div class="rounded-[24px] border border-[#d7c29c]/15 bg-black/15 p-4">
          <p class="text-xs uppercase tracking-[0.28em] text-[#a99571]">关联人物与标签</p>
          <div class="mt-3 flex flex-wrap gap-2">
            <span
              v-for="item in [...event.relatedPeople, ...event.tags]"
              :key="item"
              class="rounded-full border border-[#d7c29c]/15 px-3 py-1 text-xs text-[#f2dfb6]"
            >
              {{ item }}
            </span>
          </div>
        </div>
      </div>
    </template>

    <div v-else class="flex flex-1 items-center justify-center rounded-[24px] border border-dashed border-[#d7c29c]/20 bg-black/10 p-6 text-center text-sm leading-7 text-[#bca780]">
      当前筛选条件下没有事件，可切换时间粒度、拖动时间轴或放宽过滤条件。
    </div>
  </aside>
</template>
