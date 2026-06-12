<script setup lang="ts">
import { computed } from 'vue'
import type { HistoricalEvent, RegionDefinition, RegionVisualState } from '@/types/history'
import { categoryLabels, categoryPalette } from '@/data/historyData'

const props = defineProps<{
  regions: RegionDefinition[]
  regionStates: RegionVisualState[]
  events: HistoricalEvent[]
  selectedEventId: string
  currentSliceLabel: string
}>()

const emit = defineEmits<{
  selectEvent: [eventId: string]
}>()

const terrainLabelMap: Record<RegionDefinition['terrainType'], string> = {
  plain: '平野',
  mountain: '山岳',
  river: '江河',
  desert: '沙漠',
  coast: '海疆',
}

const overlayLabelMap = {
  war: '兵',
  disaster: '灾',
  politics: '政',
  terrain: '地',
  migration: '迁',
  culture: '文',
} as const

const overlayOrder = ['war', 'disaster', 'politics', 'migration', 'culture', 'terrain'] as const

const statesById = computed(() => {
  return Object.fromEntries(props.regionStates.map((state) => [state.regionId, state]))
})

const selectedEvent = computed(() => {
  return props.events.find((event) => event.id === props.selectedEventId) ?? props.events[0] ?? null
})

function getRegionState(regionId: string) {
  return statesById.value[regionId] ?? {
    fill: '#d7ccb2',
    border: '#5c4e3b',
    overlays: [],
    eventCount: 0,
  }
}

function getTerrainLabel(terrainType: RegionDefinition['terrainType']) {
  return terrainLabelMap[terrainType]
}

function getOverlayEntries(regionId: string) {
  const state = getRegionState(regionId)

  return overlayOrder
    .filter((key) => state.overlays.includes(key))
    .map((key) => ({
      key,
      label: overlayLabelMap[key],
      color: categoryPalette[key],
    }))
}
</script>

<template>
  <div class="relative overflow-hidden rounded-[28px] border border-[#d7c29c]/30 bg-[#0d1525]/90 shadow-[0_30px_80px_rgba(6,10,18,0.45)]">
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(228,188,117,0.18),_transparent_35%),linear-gradient(180deg,_rgba(5,8,16,0.18),_rgba(5,8,16,0.72))]" />
    <div class="relative flex items-center justify-between border-b border-[#d7c29c]/20 px-5 py-4 text-[#f6e7c8]">
      <div>
        <p class="text-xs uppercase tracking-[0.32em] text-[#c6b48a]">地图主舞台</p>
        <h2 class="font-display text-2xl">{{ currentSliceLabel }}</h2>
      </div>
      <div class="rounded-full border border-[#d7c29c]/20 bg-black/20 px-4 py-2 text-xs text-[#d7c29c]">
        动态图层随时间切换
      </div>
    </div>

    <div class="relative p-4 lg:p-6">
      <svg viewBox="0 0 660 560" class="w-full rounded-[24px] bg-[#ede1c3] p-2 shadow-inner shadow-[#4f3d2f]/20">
        <defs>
          <linearGradient id="paper-base" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stop-color="#efe1bf" />
            <stop offset="55%" stop-color="#e4d0a5" />
            <stop offset="100%" stop-color="#cfbb91" />
          </linearGradient>
          <linearGradient id="sea-gradient" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stop-color="#8ba5bd" stop-opacity="0.92" />
            <stop offset="100%" stop-color="#587894" stop-opacity="0.74" />
          </linearGradient>
          <linearGradient id="mountain-gradient" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stop-color="#8f7d5d" stop-opacity="0.35" />
            <stop offset="100%" stop-color="#5b4b36" stop-opacity="0.08" />
          </linearGradient>
          <radialGradient id="event-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fff4d4" stop-opacity="0.92" />
            <stop offset="100%" stop-color="#fff4d4" stop-opacity="0" />
          </radialGradient>
          <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(107,86,58,0.12)" stroke-width="1" />
          </pattern>
          <pattern id="grain" width="160" height="160" patternUnits="userSpaceOnUse">
            <circle cx="12" cy="16" r="1" fill="rgba(78,61,43,0.08)" />
            <circle cx="84" cy="56" r="1" fill="rgba(78,61,43,0.06)" />
            <circle cx="122" cy="118" r="1" fill="rgba(78,61,43,0.08)" />
            <circle cx="44" cy="132" r="1" fill="rgba(78,61,43,0.06)" />
          </pattern>
          <pattern id="wave" width="42" height="18" patternUnits="userSpaceOnUse">
            <path d="M0 9 C6 1, 15 1, 21 9 C27 17, 36 17, 42 9" fill="none" stroke="rgba(244,238,223,0.25)" stroke-width="1.2" />
          </pattern>
          <filter id="paper-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="rgba(42,27,15,0.22)" />
          </filter>
          <filter id="route-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <marker id="war-arrow" markerWidth="12" markerHeight="12" refX="8" refY="4" orient="auto">
            <path d="M0,0 L10,4 L0,8 z" fill="#7a2117" />
          </marker>
        </defs>

        <rect x="0" y="0" width="660" height="560" rx="22" fill="url(#paper-base)" />
        <rect x="0" y="0" width="660" height="560" rx="22" fill="url(#grid)" />
        <rect x="0" y="0" width="660" height="560" rx="22" fill="url(#grain)" />

        <path
          d="M468 36 C544 66, 608 116, 632 188 C654 252, 646 330, 628 398 C608 470, 564 522, 504 548 L660 560 L660 0 L496 0 Z"
          fill="url(#sea-gradient)"
          opacity="0.72"
        />
        <path
          d="M494 54 C568 94, 616 140, 628 206 C642 286, 620 378, 574 454 C550 494, 520 524, 486 548"
          fill="none"
          stroke="#f5ead4"
          stroke-width="3"
          stroke-dasharray="7 9"
          opacity="0.55"
        />
        <path
          d="M512 86 C568 120, 606 162, 618 216 C630 274, 618 344, 584 408 C558 460, 526 500, 490 530"
          fill="none"
          stroke="url(#wave)"
          stroke-width="18"
          opacity="0.35"
        />

        <g opacity="0.7">
          <path d="M506 446 C532 454, 544 470, 548 490" fill="none" stroke="#ebdfc1" stroke-width="2" />
          <path d="M526 470 C546 478, 560 494, 564 514" fill="none" stroke="#ebdfc1" stroke-width="2" />
          <circle cx="542" cy="474" r="3" fill="#ebdfc1" />
          <circle cx="562" cy="500" r="2.5" fill="#ebdfc1" />
        </g>

        <g opacity="0.26">
          <path d="M108 96 C172 82, 246 86, 312 112" fill="none" stroke="#5f4d39" stroke-width="2" stroke-dasharray="10 10" />
          <path d="M136 154 C230 144, 318 158, 394 186" fill="none" stroke="#5f4d39" stroke-width="2" stroke-dasharray="10 10" />
          <path d="M126 232 C244 222, 372 250, 470 298" fill="none" stroke="#5f4d39" stroke-width="2" stroke-dasharray="10 10" />
          <path d="M98 332 C214 332, 336 360, 460 428" fill="none" stroke="#5f4d39" stroke-width="2" stroke-dasharray="10 10" />
        </g>

        <g opacity="0.52">
          <path d="M82 154 C128 122, 190 108, 242 120 C286 132, 310 150, 340 174" fill="none" stroke="url(#mountain-gradient)" stroke-width="14" stroke-linecap="round" />
          <path d="M434 114 C468 92, 516 88, 560 112 C586 126, 600 144, 608 166" fill="none" stroke="url(#mountain-gradient)" stroke-width="14" stroke-linecap="round" />
          <path d="M98 294 C132 274, 180 272, 214 288 C242 302, 256 320, 266 344" fill="none" stroke="url(#mountain-gradient)" stroke-width="14" stroke-linecap="round" />
          <path d="M228 248 C268 228, 326 228, 376 242 C414 252, 438 268, 456 290" fill="none" stroke="url(#mountain-gradient)" stroke-width="14" stroke-linecap="round" />
        </g>

        <g opacity="0.46">
          <path d="M234 154 C270 192, 292 232, 288 284 C284 340, 300 398, 340 470" fill="none" stroke="#7aa1ae" stroke-width="10" stroke-linecap="round" />
          <path d="M292 242 C336 246, 374 262, 420 298 C470 336, 514 388, 534 442" fill="none" stroke="#84a9b7" stroke-width="8" stroke-linecap="round" />
          <path d="M418 170 C440 182, 458 208, 470 238" fill="none" stroke="#84a9b7" stroke-width="5" stroke-linecap="round" />
        </g>

        <path
          d="M58 142 L116 78 L182 66 L318 74 L388 82 L506 60 L564 66 L610 104 L624 146 L602 184 L582 248 L582 412 L570 468 L516 506 L438 518 L360 506 L306 470 L204 462 L148 494 L98 474 L68 426 L58 362 L58 142 Z"
          fill="none"
          stroke="#594736"
          stroke-width="5"
          opacity="0.7"
          filter="url(#paper-shadow)"
        />

        <g v-for="region in regions" :key="region.id">
          <path
            :d="region.path"
            :fill="getRegionState(region.id).fill"
            :stroke="getRegionState(region.id).border"
            stroke-width="4"
            class="transition-all duration-500"
            opacity="0.9"
          />
          <path
            :d="region.path"
            fill="none"
            stroke="rgba(255,245,220,0.28)"
            stroke-width="1.4"
            stroke-dasharray="10 8"
          />

          <g v-if="getRegionState(region.id).eventCount">
            <circle
              :cx="region.center[0]"
              :cy="region.center[1] - 28"
              r="18"
              fill="#0f1728"
              opacity="0.9"
            />
            <circle
              :cx="region.center[0]"
              :cy="region.center[1] - 28"
              r="25"
              fill="url(#event-glow)"
              opacity="0.45"
            />
            <text
              :x="region.center[0]"
              :y="region.center[1] - 23"
              text-anchor="middle"
              fill="#f6e7c8"
              font-size="12"
              font-weight="700"
            >
              {{ getRegionState(region.id).eventCount }}
            </text>
          </g>

          <text
            :x="region.center[0]"
            :y="region.center[1]"
            text-anchor="middle"
            fill="#332619"
            font-size="24"
            font-weight="700"
            style="letter-spacing: 2px"
          >
            {{ region.label }}
          </text>
          <text
            :x="region.center[0]"
            :y="region.center[1] + 20"
            text-anchor="middle"
            fill="#6c5840"
            font-size="12"
          >
            {{ getTerrainLabel(region.terrainType) }}
          </text>

          <g v-for="(overlay, index) in getOverlayEntries(region.id)" :key="`${region.id}-${overlay.key}`">
            <circle
              :cx="region.center[0] + (index - (getOverlayEntries(region.id).length - 1) / 2) * 18"
              :cy="region.center[1] + 42"
              r="8"
              :fill="overlay.color"
              stroke="#fff2d1"
              stroke-width="1.5"
            />
            <text
              :x="region.center[0] + (index - (getOverlayEntries(region.id).length - 1) / 2) * 18"
              :y="region.center[1] + 46"
              text-anchor="middle"
              fill="#fff6df"
              font-size="9"
              font-weight="700"
            >
              {{ overlay.label }}
            </text>
          </g>
        </g>

        <g opacity="0.42">
          <circle cx="350" cy="154" r="5" fill="#3d2d1d" />
          <text x="364" y="158" fill="#3d2d1d" font-size="11" font-weight="700">京师</text>
          <circle cx="452" cy="374" r="4.2" fill="#53402f" />
          <text x="464" y="378" fill="#53402f" font-size="10">山东</text>
          <circle cx="500" cy="136" r="4.2" fill="#53402f" />
          <text x="512" y="140" fill="#53402f" font-size="10">辽东</text>
        </g>

        <g v-for="event in events.filter((item) => item.route?.length)" :key="`${event.id}-route`" filter="url(#route-glow)">
          <polyline
            :points="event.route!.map((point) => point.join(',')).join(' ')"
            fill="none"
            :stroke="categoryPalette[event.category]"
            stroke-width="8"
            stroke-linecap="round"
            opacity="0.18"
          />
          <polyline
            :points="event.route!.map((point) => point.join(',')).join(' ')"
            fill="none"
            :stroke="categoryPalette[event.category]"
            stroke-width="4"
            stroke-dasharray="8 8"
            marker-end="url(#war-arrow)"
            opacity="0.92"
          />
        </g>

        <g v-for="event in events" :key="event.id">
          <circle
            :cx="event.coordinates[0]"
            :cy="event.coordinates[1]"
            :r="event.id === selectedEventId ? 28 : 20"
            :fill="categoryPalette[event.category]"
            opacity="0.12"
            class="pointer-events-none"
          />
          <circle
            :cx="event.coordinates[0]"
            :cy="event.coordinates[1]"
            :r="event.id === selectedEventId ? 13 : 9"
            :fill="categoryPalette[event.category]"
            stroke="#fff6df"
            stroke-width="3"
            class="cursor-pointer transition-all duration-300"
            @click="emit('selectEvent', event.id)"
          />
          <circle
            :cx="event.coordinates[0]"
            :cy="event.coordinates[1]"
            :r="event.id === selectedEventId ? 6 : 4"
            fill="#fff4da"
            class="pointer-events-none"
          />
        </g>

        <g opacity="0.6">
          <circle cx="574" cy="104" r="28" fill="none" stroke="#5f4d39" stroke-width="2" />
          <circle cx="574" cy="104" r="10" fill="none" stroke="#5f4d39" stroke-width="1.5" />
          <path d="M574 70 L582 96 L608 104 L582 112 L574 138 L566 112 L540 104 L566 96 Z" fill="none" stroke="#5f4d39" stroke-width="2" />
          <text x="574" y="58" text-anchor="middle" fill="#5f4d39" font-size="11" font-weight="700">北</text>
        </g>

        <g v-if="selectedEvent" opacity="0.95">
          <path
            :d="`M ${selectedEvent.coordinates[0] + 16} ${selectedEvent.coordinates[1] - 16} C ${selectedEvent.coordinates[0] + 48} ${selectedEvent.coordinates[1] - 54}, ${selectedEvent.coordinates[0] + 92} ${selectedEvent.coordinates[1] - 70}, ${selectedEvent.coordinates[0] + 132} ${selectedEvent.coordinates[1] - 62}`"
            fill="none"
            stroke="#3f2a1c"
            stroke-width="2.5"
          />
          <rect
            :x="Math.min(selectedEvent.coordinates[0] + 118, 502)"
            :y="Math.max(selectedEvent.coordinates[1] - 92, 26)"
            width="132"
            height="44"
            rx="10"
            fill="rgba(15,23,40,0.84)"
            stroke="rgba(246,231,200,0.35)"
          />
          <text
            :x="Math.min(selectedEvent.coordinates[0] + 184, 568)"
            :y="Math.max(selectedEvent.coordinates[1] - 66, 52)"
            text-anchor="middle"
            fill="#f6e7c8"
            font-size="12"
            font-weight="700"
          >
            {{ selectedEvent.title }}
          </text>
          <text
            :x="Math.min(selectedEvent.coordinates[0] + 184, 568)"
            :y="Math.max(selectedEvent.coordinates[1] - 50, 68)"
            text-anchor="middle"
            fill="#cbb78f"
            font-size="10"
          >
            {{ categoryLabels[selectedEvent.category] }} · 点击右侧查看详情
          </text>
        </g>
      </svg>
    </div>

    <div class="relative grid gap-3 border-t border-[#d7c29c]/20 px-5 py-4 md:grid-cols-3">
      <div
        v-for="([key, label]) in Object.entries(categoryLabels)"
        :key="key"
        class="rounded-2xl border border-[#d7c29c]/15 bg-black/15 px-4 py-3 text-[#f5e4bf]"
      >
        <div class="flex items-center gap-3">
          <span class="h-3 w-3 rounded-full" :style="{ backgroundColor: categoryPalette[key as keyof typeof categoryPalette] }" />
          <span class="text-sm">{{ label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
EOF; __tr_native_ec=$?; pwd -P >| '/var/folders/y8/hxmkwd6j0wsg859gtqfd0m7r0000gn/T/agent-toolhost/jobs/job-42d829d846564634abe98dca252d16e7/cwd.txt'; exit "$__tr_native_ec"