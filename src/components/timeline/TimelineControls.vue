<script setup lang="ts">
import { Pause, Play, Rewind, FastForward } from 'lucide-vue-next'
import type { TimelineSlice } from '@/types/history'

defineProps<{
  slices: TimelineSlice[]
  currentIndex: number
  isPlaying: boolean
  speed: number
}>()

const emit = defineEmits<{
  updateIndex: [value: number]
  togglePlayback: []
  stepBackward: []
  stepForward: []
  updateSpeed: [value: number]
}>()

const speedOptions = [1, 2, 4]
</script>

<template>
  <section class="rounded-[28px] border border-[#d7c29c]/20 bg-[#10192c]/88 p-5 text-[#f6e7c8] shadow-[0_24px_60px_rgba(5,8,16,0.32)]">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <p class="text-xs uppercase tracking-[0.32em] text-[#bda87e]">时间流转</p>
        <h2 class="mt-2 font-display text-3xl">手动拖动或自动播放</h2>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" class="timeline-button" @click="emit('stepBackward')">
          <Rewind class="h-4 w-4" />
          上一帧
        </button>
        <button type="button" class="timeline-button timeline-button-active" @click="emit('togglePlayback')">
          <Play v-if="!isPlaying" class="h-4 w-4" />
          <Pause v-else class="h-4 w-4" />
          {{ isPlaying ? '暂停' : '播放' }}
        </button>
        <button type="button" class="timeline-button" @click="emit('stepForward')">
          <FastForward class="h-4 w-4" />
          下一帧
        </button>
      </div>
    </div>

    <div class="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center">
      <input
        :value="currentIndex"
        type="range"
        min="0"
        :max="Math.max(slices.length - 1, 0)"
        class="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#23324d]"
        @input="emit('updateIndex', Number(($event.target as HTMLInputElement).value))"
      />
      <div class="flex items-center gap-2">
        <button
          v-for="item in speedOptions"
          :key="item"
          type="button"
          class="rounded-full border px-3 py-1 text-xs transition-all"
          :class="speed === item
            ? 'border-[#e2bd71] bg-[#e2bd71]/18 text-[#fce7ba]'
            : 'border-[#d7c29c]/15 bg-black/10 text-[#cdb78e] hover:border-[#d7c29c]/35'"
          @click="emit('updateSpeed', item)"
        >
          {{ item }}x
        </button>
      </div>
    </div>

    <div class="mt-5 grid gap-2 md:grid-cols-4 xl:grid-cols-6">
      <button
        v-for="(slice, index) in slices"
        :key="slice.key"
        type="button"
        class="rounded-2xl border px-3 py-3 text-left text-sm transition-all"
        :class="index === currentIndex
          ? 'border-[#d7c29c]/30 bg-[#f0d6a0]/10 text-[#f8e7c5]'
          : 'border-[#d7c29c]/10 bg-black/10 text-[#8f8063] hover:border-[#d7c29c]/20 hover:text-[#d5c29f]'"
        @click="emit('updateIndex', index)"
      >
        {{ slice.label }}
      </button>
    </div>
  </section>
</template>
