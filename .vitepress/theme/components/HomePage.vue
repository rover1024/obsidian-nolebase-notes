<script setup lang="ts">
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'

interface GraphNode {
  id: string
  label: string
  x: number
  y: number
  color: 'violet' | 'sky' | 'gold'
  floatClass: string
}

const GITHUB_AVATAR = 'https://github.com/rover1024.png?size=460'
const FALLBACK_AVATAR = withBase('/avatar.png')

const avatarSrc = ref(GITHUB_AVATAR)
const activeNodeId = ref<string | null>(null)

function onAvatarError() {
  if (avatarSrc.value !== FALLBACK_AVATAR)
    avatarSrc.value = FALLBACK_AVATAR
}

const VIEW_SIZE = 440
const CENTER = VIEW_SIZE / 2

const nodes: GraphNode[] = [
  { id: 'react', label: 'React', x: 84, y: 72, color: 'violet', floatClass: 'sl-float-a' },
  { id: 'golang', label: 'Golang', x: 356, y: 74, color: 'sky', floatClass: 'sl-float-b' },
  { id: 'python', label: 'Python', x: 392, y: 222, color: 'gold', floatClass: 'sl-float-c' },
  { id: 'agent', label: 'Agent', x: 346, y: 366, color: 'violet', floatClass: 'sl-float-a' },
  { id: 'ts', label: 'TypeScript', x: 98, y: 368, color: 'sky', floatClass: 'sl-float-b' },
  { id: 'reading', label: '阅读', x: 48, y: 218, color: 'gold', floatClass: 'sl-float-c' },
]

const secondaryEdges: Array<[string, string]> = [
  ['react', 'ts'],
  ['react', 'reading'],
  ['golang', 'python'],
  ['python', 'agent'],
  ['react', 'golang'],
  ['ts', 'agent'],
]

const nodeMap = computed(() => {
  const map = new Map<string, GraphNode>()
  for (const n of nodes)
    map.set(n.id, n)
  return map
})

const resolvedSecondaryEdges = computed(() => {
  return secondaryEdges
    .map(([fromId, toId]) => {
      const from = nodeMap.value.get(fromId)
      const to = nodeMap.value.get(toId)
      if (!from || !to)
        return null
      return { id: `${fromId}-${toId}`, from, to }
    })
    .filter((edge): edge is { id: string, from: GraphNode, to: GraphNode } => edge !== null)
})

function nodePositionStyle(node: GraphNode) {
  return {
    left: `${(node.x / VIEW_SIZE) * 100}%`,
    top: `${(node.y / VIEW_SIZE) * 100}%`,
  }
}

const docsEntryLink = computed(() => withBase('/docs/index'))
</script>

<template>
  <section class="starlight-home" aria-label="Rover's Obsidian 首页">
    <div class="sl-backdrop" aria-hidden="true" />
    <div class="sl-grid-pattern" aria-hidden="true" />

    <div class="sl-container">
      <!-- Left: Identity, Intro & Single CTA -->
      <div class="sl-copy">
        <div class="sl-badge">
          <span class="sl-badge-dot" aria-hidden="true" />
          <span>Obsidian Vault</span>
        </div>

        <h1 class="sl-title">
          Rover's <span class="sl-title-accent">Obsidian</span>
        </h1>

        <p class="sl-desc">
          这是 Rover 的 Obsidian 笔记站点。
        </p>

        <div class="sl-actions">
          <a :href="docsEntryLink" class="sl-cta">
            <span>进入笔记</span>
            <svg
              class="sl-cta-arrow"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </a>
        </div>
      </div>

      <!-- Right: GitHub Avatar + Obsidian Constellation Graph -->
      <div class="sl-visual">
        <div class="sl-orbit-stage">
          <svg
            class="sl-constellation"
            :viewBox="`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`"
            fill="none"
            aria-hidden="true"
          >
            <!-- Orbit rings -->
            <circle
              :cx="CENTER"
              :cy="CENTER"
              r="182"
              class="sl-ring-outer"
              stroke-dasharray="3 6"
              stroke-width="1"
            />
            <circle
              :cx="CENTER"
              :cy="CENTER"
              r="134"
              class="sl-ring-inner"
              stroke-width="1"
            />

            <!-- Secondary bi-directional links -->
            <line
              v-for="edge in resolvedSecondaryEdges"
              :key="edge.id"
              :x1="edge.from.x"
              :y1="edge.from.y"
              :x2="edge.to.x"
              :y2="edge.to.y"
              class="sl-edge-secondary"
              :class="{
                'is-highlighted':
                  activeNodeId === edge.from.id || activeNodeId === edge.to.id,
              }"
            />

            <!-- Primary radial links from avatar center -->
            <line
              v-for="node in nodes"
              :key="`radial-${node.id}`"
              :x1="CENTER"
              :y1="CENTER"
              :x2="node.x"
              :y2="node.y"
              class="sl-edge-primary"
              :class="[
                `sl-stroke-${node.color}`,
                { 'is-highlighted': activeNodeId === node.id },
              ]"
            />

            <!-- Decorative small star specks -->
            <circle cx="152" cy="54" r="1.5" class="sl-star-speck" />
            <circle cx="288" cy="56" r="1.5" class="sl-star-speck" />
            <circle cx="386" cy="148" r="1.5" class="sl-star-speck" />
            <circle cx="378" cy="296" r="1.5" class="sl-star-speck" />
            <circle cx="222" cy="396" r="1.5" class="sl-star-speck" />
            <circle cx="58" cy="292" r="1.5" class="sl-star-speck" />
          </svg>

          <!-- Floating Knowledge Nodes -->
          <div
            v-for="node in nodes"
            :key="node.id"
            class="sl-node-anchor"
            :style="nodePositionStyle(node)"
            @mouseenter="activeNodeId = node.id"
            @mouseleave="activeNodeId = null"
          >
            <span
              class="sl-node-pill"
              :class="[node.floatClass, { 'is-active': activeNodeId === node.id }]"
            >
              <span class="sl-node-dot" :class="`sl-dot-${node.color}`" aria-hidden="true" />
              <span>{{ node.label }}</span>
            </span>
          </div>

          <!-- Center GitHub Avatar -->
          <div class="sl-avatar-wrap">
            <div class="sl-avatar-halo" aria-hidden="true" />
            <img
              :src="avatarSrc"
              alt="Rover 的 GitHub 头像"
              width="216"
              height="216"
              fetchpriority="high"
              decoding="async"
              class="sl-avatar"
              @error="onAvatarError"
            >
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.starlight-home {
  --sl-in-oklab: ;
  --sl-border: rgba(15, 23, 42, 0.09);
  --sl-border-strong: rgba(15, 23, 42, 0.16);
  --sl-surface: rgba(255, 255, 255, 0.84);
  --sl-surface-hover: rgba(255, 255, 255, 0.96);
  --sl-dot-grid: rgba(15, 23, 42, 0.075);
  --sl-violet: #7c5cff;
  --sl-sky: #2b8cc4;
  --sl-gold: #c28e2c;
  --sl-ring-outer: rgba(15, 23, 42, 0.14);
  --sl-ring-inner: rgba(15, 23, 42, 0.08);
  --sl-edge-secondary: rgba(15, 23, 42, 0.12);
  --sl-edge-secondary-hi: rgba(124, 92, 255, 0.38);
  --sl-avatar-shadow: 0 0 0 2px rgba(15, 23, 42, 0.1), 0 20px 44px -16px rgba(15, 23, 42, 0.28);
  --sl-pill-shadow: 0 4px 14px -4px rgba(15, 23, 42, 0.12);

  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: calc(100dvh - var(--vp-nav-height, 64px) - 113px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3.5rem 1.5rem 4rem;
}

@supports (background: linear-gradient(in oklab, white, black)) {
  .starlight-home {
    --sl-in-oklab: in oklab;
  }
}

.sl-backdrop {
  position: absolute;
  inset: 0;
  z-index: -2;
  pointer-events: none;
  background:
    radial-gradient(640px 380px at 76% 36%, rgba(124, 92, 255, 0.11), transparent 68%),
    radial-gradient(480px 320px at 66% 70%, rgba(194, 142, 44, 0.09), transparent 70%),
    radial-gradient(500px 340px at 20% 24%, rgba(43, 140, 196, 0.08), transparent 70%);
}

.sl-grid-pattern {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: radial-gradient(circle, var(--sl-dot-grid) 1px, transparent 1.2px);
  background-size: 26px 26px;
  mask-image: radial-gradient(ellipse 82% 76% at 50% 48%, #000 45%, transparent 100%);
  -webkit-mask-image: radial-gradient(ellipse 82% 76% at 50% 48%, #000 45%, transparent 100%);
}

.sl-container {
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr;
  gap: 2.75rem;
  align-items: center;
}

@media (min-width: 820px) {
  .sl-container {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
    gap: 2.5rem;
  }
}

/* Left copy */
.sl-copy {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

@media (min-width: 820px) {
  .sl-copy {
    align-items: flex-start;
    text-align: left;
  }
}

.sl-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.32rem 0.85rem;
  margin-bottom: 1.5rem;
  border-radius: 9999px;
  border: 1px solid var(--sl-border-strong);
  background: var(--sl-surface);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  font-size: 0.78rem;
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--vp-c-text-2);
}

.sl-badge-dot {
  width: 7px;
  height: 7px;
  border-radius: 9999px;
  background: var(--sl-gold);
  box-shadow: 0 0 8px var(--sl-gold);
}

.sl-title {
  margin: 0 0 1.25rem;
  font-size: clamp(2.4rem, 5vw, 3.65rem);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.028em;
  color: var(--vp-c-text-1);
}

.sl-title-accent {
  background: linear-gradient(120deg var(--sl-in-oklab), #6d4aff 0%, #4f46e5 48%, #0284c7 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.sl-desc {
  margin: 0 0 2.15rem;
  font-size: clamp(1rem, 1.5vw, 1.125rem);
  line-height: 1.75;
  color: var(--vp-c-text-2);
  max-width: 440px;
}

.sl-actions {
  display: flex;
  align-items: center;
}

.sl-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.78rem 1.7rem;
  border-radius: 0.85rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: #ffffff;
  text-decoration: none;
  background: linear-gradient(135deg var(--sl-in-oklab), #7c5cff 0%, #4496d2 100%);
  box-shadow: 0 12px 28px -10px rgba(124, 92, 255, 0.52), 0 2px 6px -2px rgba(0, 0, 0, 0.16);
  transition: transform 160ms ease-out, box-shadow 200ms ease-out, filter 180ms ease-out;
}

.sl-cta:hover {
  color: #ffffff;
  text-decoration: none;
  transform: translateY(-2px);
  filter: brightness(1.05);
  box-shadow: 0 16px 34px -10px rgba(124, 92, 255, 0.62), 0 4px 10px -2px rgba(0, 0, 0, 0.2);
}

.sl-cta:active {
  transform: translateY(0) scale(0.98);
}

.sl-cta:focus-visible {
  outline: 2px solid var(--sl-violet);
  outline-offset: 3px;
}

.sl-cta-arrow {
  width: 17px;
  height: 17px;
  transition: transform 180ms ease-out;
}

.sl-cta:hover .sl-cta-arrow {
  transform: translateX(3px);
}

/* Right visual: Constellation & Avatar */
.sl-visual {
  display: flex;
  align-items: center;
  justify-content: center;
}

.sl-orbit-stage {
  position: relative;
  width: min(100%, 400px);
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

@media (min-width: 960px) {
  .sl-orbit-stage {
    width: min(100%, 468px);
  }
}

.sl-constellation {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.sl-ring-outer {
  stroke: var(--sl-ring-outer);
}

.sl-ring-inner {
  stroke: var(--sl-ring-inner);
}

.sl-edge-secondary {
  stroke: var(--sl-edge-secondary);
  stroke-width: 1;
  transition: stroke 200ms ease, stroke-width 200ms ease;
}

.sl-edge-secondary.is-highlighted {
  stroke: var(--sl-edge-secondary-hi);
  stroke-width: 1.3;
}

.sl-edge-primary {
  stroke-width: 1.25;
  stroke-opacity: 0.34;
  transition: stroke-opacity 200ms ease, stroke-width 200ms ease;
}

.sl-edge-primary.is-highlighted {
  stroke-opacity: 0.85;
  stroke-width: 1.8;
}

.sl-stroke-violet {
  stroke: var(--sl-violet);
}

.sl-stroke-sky {
  stroke: var(--sl-sky);
}

.sl-stroke-gold {
  stroke: var(--sl-gold);
}

.sl-star-speck {
  fill: var(--sl-border-strong);
}

/* Floating pills */
.sl-node-anchor {
  position: absolute;
  transform: translate(-50%, -50%);
  z-index: 2;
}

.sl-node-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.32rem 0.72rem;
  border-radius: 9999px;
  border: 1px solid var(--sl-border-strong);
  background: var(--sl-surface);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: var(--sl-pill-shadow);
  font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
  font-size: 0.76rem;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  color: var(--vp-c-text-2);
  user-select: none;
  cursor: default;
  transition: border-color 180ms ease, background-color 180ms ease, color 180ms ease, transform 180ms ease;
}

.sl-node-pill.is-active {
  border-color: var(--sl-violet);
  background: var(--sl-surface-hover);
  color: var(--vp-c-text-1);
}

.sl-node-dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  flex-shrink: 0;
}

.sl-dot-violet {
  background: var(--sl-violet);
  box-shadow: 0 0 6px var(--sl-violet);
}

.sl-dot-sky {
  background: var(--sl-sky);
  box-shadow: 0 0 6px var(--sl-sky);
}

.sl-dot-gold {
  background: var(--sl-gold);
  box-shadow: 0 0 6px var(--sl-gold);
}

/* Center Avatar */
.sl-avatar-wrap {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sl-avatar-halo {
  position: absolute;
  inset: -14px;
  border-radius: 9999px;
  filter: blur(24px);
  opacity: 0.55;
  background: radial-gradient(circle, rgba(139, 92, 246, 0.48), rgba(88, 177, 229, 0.24), transparent 72%);
  pointer-events: none;
}

.sl-avatar {
  position: relative;
  width: 172px;
  height: 172px;
  border-radius: 9999px;
  object-fit: cover;
  box-shadow: var(--sl-avatar-shadow);
  transition: transform 280ms ease-out;
}

@media (min-width: 960px) {
  .sl-avatar {
    width: 216px;
    height: 216px;
  }
}

.sl-avatar:hover {
  transform: scale(1.03);
}

@media (max-width: 480px) {
  .starlight-home {
    padding: 2.25rem 1rem 3rem;
  }

  .sl-orbit-stage {
    width: min(100%, 336px);
  }

  .sl-avatar {
    width: 124px;
    height: 124px;
  }

  .sl-node-pill {
    padding: 0.26rem 0.6rem;
    font-size: 0.72rem;
  }
}

@keyframes slFloat {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
}

@keyframes slPulse {
  0%, 100% {
    opacity: 0.48;
    transform: scale(1);
  }
  50% {
    opacity: 0.72;
    transform: scale(1.04);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .sl-float-a {
    animation: slFloat 5.6s ease-in-out infinite;
  }

  .sl-float-b {
    animation: slFloat 6.6s ease-in-out 1.1s infinite;
  }

  .sl-float-c {
    animation: slFloat 6.1s ease-in-out 2.2s infinite;
  }

  .sl-avatar-halo {
    animation: slPulse 5.4s ease-in-out infinite;
  }
}
</style>

<style>
html.dark .starlight-home {
  --sl-border: rgba(255, 255, 255, 0.11);
  --sl-border-strong: rgba(255, 255, 255, 0.19);
  --sl-surface: rgba(26, 26, 36, 0.84);
  --sl-surface-hover: rgba(38, 38, 52, 0.94);
  --sl-dot-grid: rgba(255, 255, 255, 0.08);
  --sl-violet: #a78bfa;
  --sl-sky: #58b1e5;
  --sl-gold: #e5c17b;
  --sl-ring-outer: rgba(255, 255, 255, 0.18);
  --sl-ring-inner: rgba(255, 255, 255, 0.1);
  --sl-edge-secondary: rgba(255, 255, 255, 0.16);
  --sl-edge-secondary-hi: rgba(167, 139, 250, 0.5);
  --sl-avatar-shadow: 0 0 0 2px rgba(255, 255, 255, 0.18), 0 22px 48px -14px rgba(0, 0, 0, 0.72);
  --sl-pill-shadow: 0 8px 20px -6px rgba(0, 0, 0, 0.55);
}

html.dark .starlight-home .sl-backdrop {
  background:
    radial-gradient(640px 380px at 76% 36%, rgba(139, 92, 246, 0.21), transparent 68%),
    radial-gradient(480px 320px at 66% 70%, rgba(229, 193, 123, 0.12), transparent 70%),
    radial-gradient(500px 340px at 20% 24%, rgba(88, 177, 229, 0.11), transparent 70%);
}

html.dark .starlight-home .sl-title-accent {
  background: linear-gradient(120deg var(--sl-in-oklab), #c4b5fd 0%, #818cf8 45%, #58b1e5 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

html.dark .starlight-home .sl-avatar-halo {
  opacity: 0.68;
  background: radial-gradient(circle, rgba(139, 92, 246, 0.6), rgba(229, 193, 123, 0.22), transparent 72%);
}
</style>
