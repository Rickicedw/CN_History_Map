<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, BookMarked, Sparkles } from 'lucide-vue-next'
import AtlasMap from '@/components/atlas/AtlasMap.vue'
import FilterPanel from '@/components/panels/FilterPanel.vue'
import EventDetailPanel from '@/components/panels/EventDetailPanel.vue'
import TimelineControls from '@/components/timeline/TimelineControls.vue'
import { useAtlasStore } from '@/composables/useAtlasStore'

const router = useRouter()
const atlas = useAtlasStore()
let timer: number | undefined

const headline = computed(() => {
  if (!atlas.currentSlice.value) {
    return '暂无时间切片'
  }

  return `${atlas.currentSlice.value.label} · ${atlas.state.sourceBookTitle}`
})

function handleToggleCategory(value: string) {
  atlas.toggleCategory(value as keyof typeof atlas.categoryLabels)
}

function resetTimer() {
  if (timer) {
    window.clearInterval(timer)
    timer = undefined
  }

  if (!atlas.state.isPlaying || atlas.slices.value.length <= 1) {
    return
  }

  timer = window.setInterval(() => {
    atlas.stepForward()
  }, Math.max(1200 / atlas.state.playbackSpeed, 240))
}

watch(
  () => [atlas.state.isPlaying, atlas.state.playbackSpeed, atlas.state.granularity, atlas.state.currentSliceIndex],
  () => {
    resetTimer()
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (timer) {
    window.clearInterval(timer)
  }
})
</script>

<template>
  <div class="min-h-screen bg-[#07111f] px-4 py-6 text-[#f6e7c8] lg:px-6">
    <div class="mx-auto max-w-[1600px] space-y-6">
      <header class="rounded-[32px] border border-[#d7c29c]/20 bg-[linear-gradient(135deg,_rgba(11,18,34,0.92),_rgba(11,18,34,0.76)),radial-gradient(circle_at_top_right,_rgba(202,164,94,0.26),_transparent_34%)] p-6 shadow-[0_30px_80px_rgba(5,8,16,0.45)] lg:p-8">
        <div class="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <button type="button" class="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d7c29c]/20 px-4 py-2 text-sm text-[#d7c29c] transition hover:border-[#d7c29c]/40" @click="router.push('/')">
              <ArrowLeft class="h-4 w-4" />
              返回导入页
            </button>
            <p class="text-xs uppercase tracking-[0.32em] text-[#bda87e]">历史主控台</p>
            <h1 class="mt-3 font-display text-4xl text-[#f8ecd3] lg:text-6xl">{{ headline }}</h1>
            <p class="mt-4 max-w-3xl text-sm leading-7 text-[#d8c7a2] lg:text-base">
              时间粒度最小按月，可切换季度、年、十年视图。地图中战争、天灾与政局图层会随时间切片即时变换，点击事件即可展开百科详情。
            </p>
          </div>

          <div class="grid gap-3 md:grid-cols-3">
            <div class="rounded-[24px] border border-[#d7c29c]/15 bg-black/15 px-5 py-4">
              <div class="flex items-center gap-3 text-[#d7c29c]">
                <Sparkles class="h-4 w-4 text-[#e0bc72]" />
                当前事件
              </div>
              <div class="mt-2 text-2xl font-semibold text-[#f8ecd3]">{{ atlas.stats.value.total }}</div>
            </div>
            <div class="rounded-[24px] border border-[#d7c29c]/15 bg-black/15 px-5 py-4">
              <div class="flex items-center gap-3 text-[#d7c29c]">
                <BookMarked class="h-4 w-4 text-[#e0bc72]" />
                热点区域
              </div>
              <div class="mt-2 text-lg font-semibold text-[#f8ecd3]">{{ atlas.stats.value.hotRegions || '暂无' }}</div>
            </div>
            <button type="button" class="rounded-[24px] border border-[#e2bd71]/35 bg-[#e2bd71]/14 px-5 py-4 text-left transition hover:bg-[#e2bd71]/20" @click="atlas.loadSampleBook()">
              <div class="text-xs uppercase tracking-[0.28em] text-[#d7c29c]">快速重置</div>
              <div class="mt-2 text-lg font-semibold text-[#f8ecd3]">加载示例史书</div>
            </button>
          </div>
        </div>
      </header>

      <div class="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)_360px]">
        <FilterPanel
          :categories="atlas.categoryLabels"
          :category-palette="atlas.categoryPalette"
          :selected-categories="atlas.state.selectedCategories"
          :dynasties="atlas.dynasties.value"
          :selected-dynasties="atlas.state.selectedDynasties"
          :keyword="atlas.state.keyword"
          :granularity="atlas.state.granularity"
          @update-keyword="atlas.setKeyword"
          @toggle-category="handleToggleCategory"
          @toggle-dynasty="atlas.toggleDynasty"
          @change-granularity="atlas.setGranularity"
        />

        <div class="space-y-6">
          <AtlasMap
            :regions="atlas.regions"
            :region-states="atlas.regionStates.value"
            :events="atlas.filteredEvents.value"
            :selected-event-id="atlas.selectedEvent.value?.id ?? ''"
            :current-slice-label="atlas.currentSlice.value?.label ?? '暂无时间切片'"
            @select-event="atlas.selectEvent"
          />

          <div class="grid gap-4 md:grid-cols-3">
            <div class="atlas-stat-card">
              <p>战争热点</p>
              <strong>{{ atlas.stats.value.warCount }}</strong>
            </div>
            <div class="atlas-stat-card">
              <p>天灾数量</p>
              <strong>{{ atlas.stats.value.disasterCount }}</strong>
            </div>
            <div class="atlas-stat-card">
              <p>政局事件</p>
              <strong>{{ atlas.stats.value.politicsCount }}</strong>
            </div>
          </div>

          <TimelineControls
            :slices="atlas.slices.value"
            :current-index="atlas.state.currentSliceIndex"
            :is-playing="atlas.state.isPlaying"
            :speed="atlas.state.playbackSpeed"
            @update-index="atlas.setCurrentSliceIndex"
            @toggle-playback="atlas.togglePlayback"
            @step-backward="atlas.stepBackward"
            @step-forward="atlas.stepForward"
            @update-speed="atlas.setPlaybackSpeed"
          />
        </div>

        <EventDetailPanel
          :event="atlas.selectedEvent.value"
          :source-book-title="atlas.state.sourceBookTitle"
          :slice-label="atlas.currentSlice.value?.label ?? '暂无时间切片'"
          :total-count="atlas.filteredEvents.value.length"
        />
      </div>
    </div>
  </div>
</template>
