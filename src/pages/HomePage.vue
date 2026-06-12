<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BookOpen, FileJson, Map, PlayCircle, ScrollText } from 'lucide-vue-next'
import { sampleInputText } from '@/data/historyData'
import { useAtlasStore } from '@/composables/useAtlasStore'

const router = useRouter()
const atlas = useAtlasStore()
const editorText = ref(atlas.state.importedText)
const fileError = ref('')

const okCount = computed(() => atlas.state.previewRows.filter((row) => row.status === 'ok').length)

function previewText() {
  atlas.importFromText(editorText.value)
}

function loadSample() {
  atlas.loadSampleBook()
  editorText.value = sampleInputText
}

async function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  fileError.value = ''

  if (!file) {
    return
  }

  const content = await file.text()

  try {
    atlas.importFromJson(content)
  } catch (error) {
    fileError.value = error instanceof Error ? error.message : '文件读取失败'
  }
}

function goAtlas() {
  if (!atlas.state.events.length) {
    previewText()
  }
  router.push('/atlas')
}
</script>

<template>
  <div class="min-h-screen bg-[#07111f] px-4 py-8 text-[#f6e7c8] lg:px-8">
    <div class="mx-auto grid max-w-[1440px] gap-6 xl:grid-cols-[1.18fr_0.82fr]">
      <section class="overflow-hidden rounded-[32px] border border-[#d7c29c]/20 bg-[linear-gradient(135deg,_rgba(11,18,34,0.92),_rgba(11,18,34,0.76)),radial-gradient(circle_at_top,_rgba(202,164,94,0.24),_transparent_30%)] p-8 shadow-[0_30px_80px_rgba(5,8,16,0.45)] lg:p-10">
        <div class="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.32em] text-[#bda87e]">
          <span class="rounded-full border border-[#d7c29c]/20 px-4 py-2">史书导入</span>
          <span class="rounded-full border border-[#d7c29c]/20 px-4 py-2">月级时间轴</span>
          <span class="rounded-full border border-[#d7c29c]/20 px-4 py-2">动态地图百科</span>
        </div>

        <div class="mt-8 max-w-3xl">
          <h1 class="font-display text-5xl leading-tight text-[#f8ecd3] lg:text-7xl">
            历史百科地图
          </h1>
          <p class="mt-5 max-w-2xl text-base leading-8 text-[#d8c7a2] lg:text-lg">
            以传入史书为基准，把战争、天灾、政局、地形与迁徙放进同一张可播放地图中。时间粒度最小到月，支持按季度、按年、按十年切换观察。
          </p>
        </div>

        <div class="mt-10 grid gap-4 md:grid-cols-3">
          <div class="feature-card">
            <ScrollText class="h-5 w-5 text-[#e1bd74]" />
            <h2>史书解析</h2>
            <p>支持粘贴文本和 JSON 导入，自动识别时间、地点与事件类别。</p>
          </div>
          <div class="feature-card">
            <Map class="h-5 w-5 text-[#e1bd74]" />
            <h2>地图联动</h2>
            <p>区域颜色、战线箭头、灾害热区和标签会随时间切片即时变化。</p>
          </div>
          <div class="feature-card">
            <BookOpen class="h-5 w-5 text-[#e1bd74]" />
            <h2>百科详情</h2>
            <p>每条事件都能展开史书原文、影响分析、相关人物与标签。</p>
          </div>
        </div>

        <div class="mt-10 grid gap-4 lg:grid-cols-[1fr_auto_auto]">
          <button type="button" class="hero-button hero-button-primary" @click="goAtlas">
            <PlayCircle class="h-5 w-5" />
            进入地图主控台
          </button>
          <button type="button" class="hero-button" @click="loadSample">
            加载示例史书
          </button>
          <label class="hero-button cursor-pointer">
            <FileJson class="h-5 w-5" />
            导入 JSON
            <input type="file" accept="application/json" class="hidden" @change="handleFileChange" />
          </label>
        </div>
        <p v-if="fileError" class="mt-3 text-sm text-[#efaa84]">{{ fileError }}</p>
      </section>

      <section class="rounded-[32px] border border-[#d7c29c]/20 bg-[#0f182a]/88 p-6 shadow-[0_30px_80px_rgba(5,8,16,0.38)] lg:p-8">
        <div class="flex items-center justify-between gap-4">
          <div>
            <p class="text-xs uppercase tracking-[0.32em] text-[#bda87e]">导入说明</p>
            <h2 class="mt-2 font-display text-3xl text-[#f8ecd3]">格式建议</h2>
          </div>
          <button type="button" class="rounded-full border border-[#d7c29c]/20 px-4 py-2 text-xs text-[#d7c29c]" @click="editorText = sampleInputText">
            填入示例
          </button>
        </div>

        <div class="mt-5 rounded-[24px] border border-[#d7c29c]/15 bg-black/15 p-4 text-sm leading-7 text-[#d7c29c]">
          每行一条，推荐格式：`YYYY-MM 类别 地点 标题：描述`
        </div>

        <textarea
          v-model="editorText"
          class="mt-4 h-[280px] w-full rounded-[24px] border border-[#d7c29c]/15 bg-[#070d18] p-5 text-sm leading-7 text-[#f4e4c2] outline-none ring-0 placeholder:text-[#8e7f63]"
          placeholder="1894-07 战争 辽东 甲午战争爆发：清军与日军海陆对抗全面升级。"
        />

        <div class="mt-4 flex flex-wrap gap-3">
          <button type="button" class="hero-button hero-button-primary" @click="previewText">解析预览</button>
          <button type="button" class="hero-button" @click="goAtlas">带入地图</button>
        </div>
      </section>
    </div>

    <section class="mx-auto mt-6 max-w-[1440px] rounded-[32px] border border-[#d7c29c]/20 bg-[#0f182a]/88 p-6 shadow-[0_30px_80px_rgba(5,8,16,0.38)] lg:p-8">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="text-xs uppercase tracking-[0.32em] text-[#bda87e]">解析预览</p>
          <h2 class="mt-2 font-display text-3xl text-[#f8ecd3]">导入结果</h2>
        </div>
        <div class="flex gap-3 text-sm text-[#d7c29c]">
          <span class="rounded-full border border-[#d7c29c]/15 px-4 py-2">识别成功 {{ okCount }}</span>
          <span class="rounded-full border border-[#d7c29c]/15 px-4 py-2">异常 {{ atlas.state.parserErrors.length }}</span>
        </div>
      </div>

      <div class="mt-5 grid gap-4 xl:grid-cols-[1fr_0.8fr]">
        <div class="grid gap-3">
          <article
            v-for="row in atlas.state.previewRows"
            :key="`${row.line}-${row.title}`"
            class="rounded-[24px] border px-4 py-4"
            :class="row.status === 'ok'
              ? 'border-[#d7c29c]/15 bg-black/10 text-[#f3e0b8]'
              : 'border-[#d27f5b]/30 bg-[#2a1711] text-[#f1c4ae]'"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p class="text-xs uppercase tracking-[0.28em] opacity-70">第 {{ row.line }} 行</p>
                <h3 class="mt-2 text-lg font-semibold">{{ row.title }}</h3>
              </div>
              <div class="rounded-full border border-current/20 px-3 py-1 text-xs">
                {{ row.timeLabel }} / {{ row.categoryLabel }}
              </div>
            </div>
            <p class="mt-3 text-sm leading-7 opacity-90">{{ row.message }}</p>
          </article>
        </div>

        <div class="rounded-[28px] border border-[#d7c29c]/15 bg-black/10 p-5 text-sm leading-7 text-[#d7c29c]">
          <h3 class="font-display text-2xl text-[#f8ecd3]">使用建议</h3>
          <ul class="mt-4 space-y-3">
            <li>1. 首版内置晚清示例数据，便于直接演示月级时间流转。</li>
            <li>2. 文本导入适合快速试录史书，JSON 导入适合高精度结构化数据。</li>
            <li>3. 进入地图后可切换按月、季度、按年、按十年浏览。</li>
            <li>4. 点击地图事件点即可查看原文摘录、影响分析和关联人物。</li>
          </ul>
          <div v-if="atlas.state.parserErrors.length" class="mt-6 rounded-[24px] border border-[#d27f5b]/30 bg-[#2a1711] p-4 text-[#f1c4ae]">
            <p class="font-semibold">异常提示</p>
            <p class="mt-2 text-sm" v-for="error in atlas.state.parserErrors" :key="error">{{ error }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
