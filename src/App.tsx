import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import { COVER_URLS } from './covers.generated'

type BottomTab = 'video' | 'chat' | 'mine' | 'dm'
type GenTab = 'text' | 'image' | 'headTail'
type GenModel = 'kacha10' | 'kacha15' | 'kacha20'
type GenAspect = '16:9' | '9:16'
type GenDuration = '5s' | '10s' | '15s'
type GenResolution = '720p' | '1080p'

type Category = {
  id: string
  label: string
}

type CardItem = {
  id: string
  title: string
  badge?: string
  meta?: string
  coverSeed: string
}

const CATEGORIES: Category[] = [
  { id: 'latest', label: '最新' },
  { id: 'valentine', label: '情人节' },
  { id: 'transform', label: '神奇变身' },
  { id: 'fun', label: '创意趣味' },
  { id: 'superpower', label: '我的超能力' },
]

const CARDS_BY_CATEGORY: Record<string, CardItem[]> = {
  latest: [
    { id: '1', title: '帅气背头', badge: '视频', coverSeed: 'a', meta: '' },
    { id: '2', title: '变妆秀', badge: '视频', coverSeed: 'b', meta: '' },
    { id: '3', title: '迷你世界', badge: '视频', coverSeed: 'c', meta: '4,532 watching' },
    { id: '4', title: '旅途故事', badge: '视频', coverSeed: 'd', meta: '' },
  ],
  valentine: [
    { id: 'v1', title: '心动瞬间', badge: '视频', coverSeed: 'e', meta: '' },
    { id: 'v2', title: '浪漫花语', badge: '视频', coverSeed: 'f', meta: '' },
    { id: 'v3', title: '甜蜜告白', badge: '视频', coverSeed: 'g', meta: '' },
    { id: 'v4', title: '情侣滤镜', badge: '视频', coverSeed: 'h', meta: '' },
  ],
  transform: [
    { id: 't1', title: '一键变身', badge: '视频', coverSeed: 'i', meta: '' },
    { id: 't2', title: '动漫风格', badge: '视频', coverSeed: 'j', meta: '' },
    { id: 't3', title: '复古港风', badge: '视频', coverSeed: 'k', meta: '' },
    { id: 't4', title: '未来机甲', badge: '视频', coverSeed: 'l', meta: '' },
  ],
  fun: [
    { id: 'f1', title: '脑洞短片', badge: '视频', coverSeed: 'm', meta: '' },
    { id: 'f2', title: '表情包剧场', badge: '视频', coverSeed: 'n', meta: '' },
    { id: 'f3', title: '魔法道具', badge: '视频', coverSeed: 'o', meta: '' },
    { id: 'f4', title: '反转剧情', badge: '视频', coverSeed: 'p', meta: '' },
  ],
  superpower: [
    { id: 's1', title: '专属能力 01', badge: '视频', coverSeed: 'q', meta: '' },
    { id: 's2', title: '专属能力 02', badge: '视频', coverSeed: 'r', meta: '' },
    { id: 's3', title: '专属能力 03', badge: '视频', coverSeed: 's', meta: '' },
    { id: 's4', title: '专属能力 04', badge: '视频', coverSeed: 't', meta: '' },
  ],
}

const MINE_ITEMS: Array<{ id: string; title: string; coverKey: string }> = [
  { id: 'mv1', title: '气球巡游', coverKey: 'mine-v1' },
  { id: 'mv2', title: 'Video', coverKey: 'mine-v2' },
]

type ExploreGender = 'all' | 'male' | 'female' | 'nonbinary'
type ExploreCategory = 'forYou' | 'aiGirlfriend' | 'roleplay' | 'anime'

type ExploreCard = {
  id: string
  title: string
  desc: string
  tags: string[]
  coverKey: string
  chatsK: number
  aiId?: string
  profileDesc?: string
  sessionsK?: number
  favoritesK?: number
  provider?: string
}

const EXPLORE_CARDS: ExploreCard[] = [
  {
    id: 'e1',
    title: 'AMU',
    desc: 'Amu is the kind of girl who always has a gentle smile, with bright...',
    tags: ['flirty', 'sweet', 'cute', 'gentle'],
    coverKey: 'chat-1',
    chatsK: 18,
    aiId: 'ai_001',
    profileDesc: '她的聊天风格更偏向陪伴型关系，会记住你的偏好，用更亲密的语气与你互动。不是简单的问答，而是让你感受到有人在认真对待你、关心你的情绪，适合渴望稳定陪伴与情感连接的用户。',
    sessionsK: 8.6,
    favoritesK: 22.1,
    provider: '由 LiveMe 官方提供',
  },
  {
    id: 'e2',
    title: 'Luna Moreno',
    desc: 'Luna Moreno is the sunshine of the cozy corner bookstore, her...',
    tags: ['girlfriend', 'romantic', 'sweet', 'gentle'],
    coverKey: 'chat-2',
    chatsK: 27,
    aiId: 'ai_002',
    profileDesc: '她的聊天风格更偏向陪伴型关系，会记住你的偏好，用更亲密的语气与你互动。不是简单的问答，而是让你感受到有人在认真对待你、关心你的情绪，适合渴望稳定陪伴与情感连接的用户。',
    sessionsK: 12.3,
    favoritesK: 35.8,
    provider: '由 LiveMe 官方提供',
  },
  {
    id: 'e3',
    title: 'Stella & Scarlet',
    desc: 'Stella and Scarlet are mirror-image twins who share a modeling...',
    tags: ['rebel', 'submissive', 'model', 'younger', 'sister'],
    coverKey: 'chat-1',
    chatsK: 23,
    aiId: 'ai_002',
    profileDesc: '她的聊天风格更偏向陪伴型关系，会记住你的偏好，用更亲密的语气与你互动。不是简单的问答，而是让你感受到有人在认真对待你、关心你的情绪，适合渴望稳定陪伴与情感连接的用户。',
    sessionsK: 9.5,
    favoritesK: 28.4,
    provider: '由 LiveMe 官方提供',
  },
  {
    id: 'e4',
    title: 'Luna & Aurora',
    desc: 'Luna and Aurora are digital artist exploring the boundaries of...',
    tags: ['creative', 'artistic', 'dreamy', 'mystical'],
    coverKey: 'chat-2',
    chatsK: 18,
    aiId: 'ai_003',
    profileDesc: '她的聊天风格更偏向陪伴型关系，会记住你的偏好，用更亲密的语气与你互动。不是简单的问答，而是让你感受到有人在认真对待你、关心你的情绪，适合渴望稳定陪伴与情感连接的用户。',
    sessionsK: 7.2,
    favoritesK: 19.6,
    provider: '由 LiveMe 官方提供',
  },
  {
    id: 'e5',
    title: 'Zoe & Maya',
    desc: 'Zoe and Maya are tech enthusiasts passionate about innovation and...',
    tags: ['tech', 'innovative', 'futuristic', 'smart'],
    coverKey: 'chat-3',
    chatsK: 31,
    aiId: 'ai_003',
    profileDesc: '她的聊天风格更偏向陪伴型关系，会记住你的偏好，用更亲密的语气与你互动。不是简单的问答，而是让你感受到有人在认真对待你、关心你的情绪，适合渴望稳定陪伴与情感连接的用户。',
    sessionsK: 10.2,
    favoritesK: 40.3,
    provider: '由 LiveMe 官方提供',
  },
  {
    id: 'e6',
    title: 'Iris & Violet',
    desc: 'Iris and Violet are fashion influencers setting trends in the...',
    tags: ['fashion', 'trendy', 'elegant', 'stylish'],
    coverKey: 'chat-4',
    chatsK: 27,
    aiId: 'ai_004',
    profileDesc: '她的聊天风格更偏向陪伴型关系，会记住你的偏好，用更亲密的语气与你互动。不是简单的问答，而是让你感受到有人在认真对待你、关心你的情绪，适合渴望稳定陪伴与情感连接的用户。',
    sessionsK: 11.1,
    favoritesK: 33.2,
    provider: '由 LiveMe 官方提供',
  },
]

type RecentSession = {
  id: string
  name: string
  coverKey: string
  exploreCardId?: string
}

const RECENT_SESSIONS: RecentSession[] = [
  // 设为空数组可预览「暂无最近会话」占位；恢复下面数据可显示列表
  // { id: 'rs1', name: 'AMU', coverKey: 'chat-1', exploreCardId: 'e1' },
  // { id: 'rs2', name: 'Isabella', coverKey: 'chat-2', exploreCardId: 'e2' },
  // { id: 'rs3', name: 'Selene Zhou', coverKey: 'chat-2' },
  // { id: 'rs4', name: 'Luna Moreno', coverKey: 'chat-2', exploreCardId: 'e2' },
  // { id: 'rs5', name: 'Stella & Scarlet', coverKey: 'chat-1', exploreCardId: 'e3' },
  // { id: 'rs6', name: 'Luna & Aurora', coverKey: 'chat-2', exploreCardId: 'e4' },
  // { id: 'rs7', name: 'Zoe & Maya', coverKey: 'chat-3', exploreCardId: 'e5' },
  // { id: 'rs8', name: 'Iris & Violet', coverKey: 'chat-4', exploreCardId: 'e6' },
  // { id: 'rs9', name: 'Roxana Harris', coverKey: 'chat-1' },
]

function svgCover(seed: string) {
  const palettes: Array<[string, string, string]> = [
    ['#7c5cff', '#b268ff', '#ff6b8a'],
    ['#00d4ff', '#7c5cff', '#b268ff'],
    ['#ff9f0a', '#ff375f', '#7c5cff'],
    ['#34c759', '#00d4ff', '#7c5cff'],
  ]
  const idx = Math.abs(seed.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0)) % palettes.length
  const [a, b, c] = palettes[idx]

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${a}"/>
        <stop offset="55%" stop-color="${b}"/>
        <stop offset="100%" stop-color="${c}"/>
      </linearGradient>
      <radialGradient id="r" cx="35%" cy="20%" r="70%">
        <stop offset="0%" stop-color="rgba(255,255,255,0.35)"/>
        <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </radialGradient>
      <filter id="blur" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="18" />
      </filter>
    </defs>
    <rect width="600" height="800" fill="url(#g)"/>
    <circle cx="120" cy="160" r="180" fill="url(#r)"/>
    <g opacity="0.32" filter="url(#blur)">
      <path d="M-40 520 C 120 410, 210 760, 380 630 S 700 660, 700 820 L -40 820 Z" fill="rgba(0,0,0,0.35)"/>
    </g>
    <g opacity="0.22">
      <circle cx="520" cy="120" r="68" fill="rgba(255,255,255,0.35)"/>
      <circle cx="520" cy="120" r="30" fill="rgba(0,0,0,0.12)"/>
    </g>
  </svg>`

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function hashString(input: string) {
  // FNV-1a 32-bit
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

function pickCoverUrl(stableKey: string) {
  if (!COVER_URLS.length) return undefined
  const idx = hashString(stableKey) % COVER_URLS.length
  return COVER_URLS[idx]
}

function formatCount(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return `${n}`
}

function HeartIcon({ active }: { active?: boolean }) {
  const stroke = active ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.65)'
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 21s-7-4.4-9.3-8.6C.7 8.8 3 6 6.2 6c1.7 0 3.1.8 3.8 2 .7-1.2 2.1-2 3.8-2C17 6 19.3 8.8 21.3 12.4 19 16.6 12 21 12 21Z"
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 7h16M4 12h16M4 17h10"
        fill="none"
        stroke="rgba(255,255,255,0.82)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"
        fill="none"
        stroke="rgba(255,255,255,0.82)"
        strokeWidth="2"
      />
      <path
        d="M16.8 16.8 21 21"
        fill="none"
        stroke="rgba(255,255,255,0.82)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function TrophyIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M8 4h8v2a5 5 0 0 1-4 4.9V13h3v2H9v-2h3V10.9A5 5 0 0 1 8 6V4Z"
        fill="none"
        stroke="rgba(255,255,255,0.78)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M6 6H4a2 2 0 0 0 2 2M18 6h2a2 2 0 0 1-2 2"
        fill="none"
        stroke="rgba(255,255,255,0.78)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M8 20h8"
        fill="none"
        stroke="rgba(255,255,255,0.78)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function BalanceGemIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M8.5 6.5 12 4l3.5 2.5L19 10l-7 10-7-10 3.5-3.5Z"
        fill="rgba(255,255,255,0.92)"
        opacity="0.95"
      />
      <path
        d="M8.5 6.5 12 10l3.5-3.5"
        fill="none"
        stroke="rgba(0,0,0,0.22)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        opacity="0.35"
      />
    </svg>
  )
}

function KachaMark() {
  return (
    <svg width="52" height="52" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="mk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ff7a5c" />
          <stop offset="45%" stopColor="#ff5fbf" />
          <stop offset="100%" stopColor="#6a7dff" />
        </linearGradient>
        <radialGradient id="mk2" cx="30%" cy="20%" r="70%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
          <stop offset="60%" stopColor="rgba(255,255,255,0.28)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>
      <path
        d="M32 12c8 0 14.5 6.5 14.5 14.5S40 41 32 41s-14.5-6.5-14.5-14.5S24 12 32 12Z"
        fill="url(#mk2)"
        opacity="0.85"
      />
      <path
        d="M20 34c0-7 5-12 12-12 4.4 0 8.2 2.2 10.4 5.5l-8.6 5.2 8.6 5.2A12.1 12.1 0 0 1 32 46c-7 0-12-5-12-12Z"
        fill="url(#mk)"
      />
      <path
        d="M44 34c0-7-5-12-12-12-4.4 0-8.2 2.2-10.4 5.5l8.6 5.2-8.6 5.2A12.1 12.1 0 0 0 32 46c7 0 12-5 12-12Z"
        fill="white"
        opacity="0.92"
      />
    </svg>
  )
}

function HomeIcon({ active }: { active: boolean }) {
  const color = active ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.55)'
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 10.5 12 4l8 6.5V20a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 20v-9.5Z"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M9.5 21.5v-6h5v6" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

function Icon({ name, active }: { name: BottomTab; active: boolean }) {
  const color = active ? 'var(--accent)' : 'rgba(255,255,255,0.62)'
  const common = { stroke: color, fill: 'none', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

  switch (name) {
    case 'video':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          <path {...common} d="M4.5 7.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2z" />
          <path {...common} d="M16.5 10l3.5-2v8l-3.5-2z" />
        </svg>
      )
    case 'chat':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          <path
            {...common}
            d="M5.5 6.5a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H10l-4.5 4v-4.5V6.5Z"
          />
          <path {...common} d="M8.5 8.8h7M8.5 11.6h5.5" />
        </svg>
      )
    case 'mine':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          <path {...common} d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4z" />
          <path {...common} d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
        </svg>
      )
    case 'dm':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          <path
            {...common}
            d="M5.5 6.5a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H10l-4.5 4v-4.5V6.5Z"
          />
          <path {...common} d="M8.5 8.8h7M8.5 11.6h5.5" />
        </svg>
      )
  }
}

function AIChatIcon({ active }: { active: boolean }) {
  const color = active ? 'var(--accent)' : 'rgba(255,255,255,0.62)'
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="6" width="14" height="10" rx="3.5" fill="none" stroke={color} strokeWidth="1.6" />
      <rect x="2" y="7.5" width="3" height="7" rx="1.5" fill={color} />
      <rect x="19" y="7.5" width="3" height="7" rx="1.5" fill={color} />
      <circle cx="9.5" cy="9.5" r="1.3" fill={color} />
      <circle cx="14.5" cy="9.5" r="1.3" fill={color} />
      <path d="M9 13.2a4 4 0 0 0 3 0" fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function SparkleIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.5l1.8 5.2 5.2 1.8-5.2 1.8L12 16.5l-1.8-5.2-5.2-1.8 5.2-1.8z"
        fill="white"
        opacity="0.92"
      />
      <path
        d="M18.2 12.2l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"
        fill="white"
        opacity="0.65"
      />
    </svg>
  )
}

function VideoIconSmall() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4.5 7.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2z"
        fill="none"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 10l3.5-2v8l-3.5-2z"
        fill="none"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BulbIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M9 21h6M10 17h4M8.5 14.5c-1.8-1.2-3-3.2-3-5.5a6.5 6.5 0 1 1 13 0c0 2.3-1.2 4.3-3 5.5-.7.5-1.2 1.2-1.2 2.1H9.7c0-.9-.5-1.6-1.2-2.1Z"
        fill="none"
        stroke="rgba(255,255,255,0.78)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M6 6l12 12M18 6 6 18"
        fill="none"
        stroke="rgba(255,255,255,0.82)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M15 18l-6-6 6-6"
        fill="none"
        stroke="rgba(255,255,255,0.92)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ShareIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 4v12M4 12h16"
        fill="none"
        stroke="rgba(255,255,255,0.92)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="4" r="2" fill="rgba(255,255,255,0.92)" />
      <circle cx="6" cy="12" r="2" fill="rgba(255,255,255,0.92)" />
      <circle cx="18" cy="12" r="2" fill="rgba(255,255,255,0.92)" />
    </svg>
  )
}

function App() {
  const [bottomTab, setBottomTab] = useState<BottomTab>('video')
  const [categoryId, setCategoryId] = useState(CATEGORIES[0].id)
  const [genOpen, setGenOpen] = useState(false)
  const [balanceOpen, setBalanceOpen] = useState(false)
  const [exploreGender, setExploreGender] = useState<ExploreGender>('all')
  const [exploreCategory, setExploreCategory] = useState<ExploreCategory>('forYou')
  const [selectedExploreCard, setSelectedExploreCard] = useState<ExploreCard | null>(null)
  const [chatTarget, setChatTarget] = useState<RecentSession | ExploreCard | null>(null)
  const [genTab, setGenTab] = useState<GenTab>('text')
  const [genPrompt, setGenPrompt] = useState('')
  const [genModel, setGenModel] = useState<GenModel>('kacha10')
  const [genAspect, setGenAspect] = useState<GenAspect>('16:9')
  const [genDuration, setGenDuration] = useState<GenDuration>('5s')
  const [genResolution, setGenResolution] = useState<GenResolution>('720p')

  const cards = CARDS_BY_CATEGORY[categoryId] ?? []
  const promptLimit = 700
  const genPromptLen = genPrompt.length
  const genDisabled = genPrompt.trim().length === 0 || genPromptLen > promptLimit
  const balance = 99
  const [plan, setPlan] = useState<'x1' | 'x5' | 'x15'>('x5')

  const genTabLabel = useMemo(() => {
    if (genTab === 'text') return '文生视频'
    if (genTab === 'image') return '图生视频'
    return '首尾帧'
  }, [genTab])

  const genPageRef = useRef<HTMLDivElement | null>(null)
  const payPageRef = useRef<HTMLDivElement | null>(null)
  const isAiProfile = (bottomTab === 'chat' || bottomTab === 'dm') && !!selectedExploreCard
  const showBottomBar = !genOpen && !balanceOpen && !isAiProfile

  useEffect(() => {
    document.documentElement.classList.toggle('htmlModeProfile', isAiProfile)
    document.body.classList.toggle('bodyModeProfile', isAiProfile)
    return () => {
      document.documentElement.classList.remove('htmlModeProfile')
      document.body.classList.remove('bodyModeProfile')
    }
  }, [isAiProfile])

  useEffect(() => {
    if (!genOpen && !balanceOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [genOpen, balanceOpen])

  useEffect(() => {
    if (genOpen || balanceOpen) return
    // 每次切换到任一页面，都从顶部开始显示
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    })
  }, [bottomTab, genOpen, balanceOpen])

  useEffect(() => {
    if (!genOpen) return
    requestAnimationFrame(() => {
      genPageRef.current?.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    })
  }, [genOpen])

  useEffect(() => {
    if (!balanceOpen) return
    requestAnimationFrame(() => {
      payPageRef.current?.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    })
  }, [balanceOpen])

  useEffect(() => {
    if (!selectedExploreCard) return
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    })
  }, [selectedExploreCard])

  return (
    <div className={`app ${isAiProfile ? 'appModeProfile' : ''}`}>
      <div className="top">
        {bottomTab === 'mine' ? (
          <div className="topRow topRowMine">
            <div className="mineHeaderTitle">我的主页</div>
            <button className="topIconBtn" type="button" aria-label="菜单" onClick={() => alert('菜单：静态演示')}>
              <MenuIcon />
            </button>
          </div>
        ) : bottomTab === 'chat' && !selectedExploreCard ? (
          <div className="topRow topRowExplore">
            <button className="topIconBtn" type="button" aria-label="搜索" onClick={() => alert('搜索：静态演示')}>
              <SearchIcon />
            </button>
            <div className="exploreHeaderTitle">AI Chat</div>
            <div className="topRight">
              <button className="balanceBtn" type="button" aria-label="代币余额" onClick={() => setBalanceOpen(true)}>
                <span className="balanceGem" aria-hidden="true">
                  <BalanceGemIcon />
                </span>
                <span className="balanceNum">{balance}</span>
              </button>
            </div>
          </div>
        ) : bottomTab === 'chat' && selectedExploreCard ? null
        : bottomTab === 'dm' && !selectedExploreCard ? (
          <div className="topRow topRowDm">
            <div className="dmHeaderTitle">私信</div>
            <div className="topRight">
              <button className="balanceBtn" type="button" aria-label="代币余额" onClick={() => setBalanceOpen(true)}>
                <span className="balanceGem" aria-hidden="true">
                  <BalanceGemIcon />
                </span>
                <span className="balanceNum">{balance}</span>
              </button>
            </div>
          </div>
        ) : bottomTab === 'dm' && selectedExploreCard ? null
        : (bottomTab === 'chat' || bottomTab === 'dm') && chatTarget ? null : (
          <div className="topRow">
            <button className="topIconBtn" type="button" aria-label="菜单" onClick={() => alert('菜单：静态演示')}>
              <MenuIcon />
            </button>
            <div className="topRight">
              <button className="balanceBtn" type="button" aria-label="代币余额" onClick={() => setBalanceOpen(true)}>
                <span className="balanceGem" aria-hidden="true">
                  <BalanceGemIcon />
                </span>
                <span className="balanceNum">{balance}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="content">
        {(bottomTab === 'chat' || bottomTab === 'dm') && chatTarget ? (
            <div className="chatPage">
              <header className="chatPageHeader">
                <button type="button" className="aiProfileBack" aria-label="返回" onClick={() => setChatTarget(null)}>
                  <BackIcon />
                </button>
                <div className="chatPageHeaderInfo">
                  <div
                    className="chatPageAvatar"
                    style={{
                      backgroundImage: `url("${pickCoverUrl(chatTarget.coverKey) ?? svgCover(chatTarget.coverKey)}")`,
                    }}
                    aria-hidden="true"
                  />
                  <span className="chatPageName">{'title' in chatTarget ? chatTarget.title : chatTarget.name}</span>
                  <span className="chatPageAiPill">AI</span>
                </div>
              </header>
              <div className="chatPageBody">
                <div
                  className="chatPageBg"
                  style={{
                    backgroundImage: `url("${pickCoverUrl(chatTarget.coverKey) ?? svgCover(chatTarget.coverKey)}")`,
                  }}
                  aria-hidden="true"
                />
                <div className="chatPageMessages">
                  <div className="chatPageTime">今天 16:32</div>
                  <div className="chatPageBubbleWrap">
                    <div className="chatPageBubble">
                      <div
                        className="chatPageBubbleAvatar"
                        style={{
                          backgroundImage: `url("${pickCoverUrl(chatTarget.coverKey) ?? svgCover(chatTarget.coverKey)}")`,
                        }}
                        aria-hidden="true"
                      />
                      <div className="chatPageBubbleText">
                        「我特意为你留了这本书————它讲的就是一段发生在这样地方的爱情故事。你想和我一起读吗？」她轻声问道，手指轻轻拂过你的指尖，将书递给你。
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="chatPageFooter">
                <input
                  type="text"
                  className="chatPageInput"
                  placeholder="说些什么..."
                  aria-label="输入消息"
                  readOnly
                  onFocus={(e) => e.target.blur()}
                  onClick={() => alert('输入：静态演示')}
                />
                <button type="button" className="chatPageFooterBtn" aria-label="更多" onClick={() => alert('更多：静态演示')}>
                  <span className="chatPagePlusIcon" aria-hidden="true" />
                </button>
                <button type="button" className="chatPageFooterBtn" aria-label="发送" onClick={() => alert('发送：静态演示')}>
                  <span className="chatPageMicIcon" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (bottomTab === 'chat' || bottomTab === 'dm') && selectedExploreCard ? (
            <div className="aiProfilePage">
              <header className="aiProfileHeader">
                <button
                  type="button"
                  className="aiProfileBack"
                  aria-label="返回"
                  onClick={() => setSelectedExploreCard(null)}
                >
                  <BackIcon />
                </button>
              </header>
              <div className="aiProfileHero">
                <img
                  className="aiProfileHeroImg"
                  src={pickCoverUrl(selectedExploreCard.coverKey) ?? svgCover(selectedExploreCard.coverKey)}
                  alt={selectedExploreCard.title}
                />
                <div className="aiProfileHeroShade" aria-hidden="true" />
                <div className="aiProfileOverlay">
                  <h1 className="aiProfileName">{selectedExploreCard.title}</h1>
                  <div className="aiProfileId">ID: {selectedExploreCard.aiId ?? `ai_${selectedExploreCard.id}`}</div>
                  <div className="aiProfileTags">
                    {selectedExploreCard.tags.map((t) => (
                      <span key={t} className="aiProfileTag">{t}</span>
                    ))}
                  </div>
                  <div className="aiProfileProvider">{selectedExploreCard.provider ?? '由官方提供'}</div>
                </div>
              </div>
              <div className="aiProfileDescBlock">
                <p className="aiProfileDesc">
                  {selectedExploreCard.profileDesc ??
                    '她的聊天风格更偏向陪伴型关系，会记住你的偏好，用更亲密的语气与你互动。不是简单的问答，而是让你感受到有人在认真对待你、关心你的情绪，适合渴望稳定陪伴与情感连接的用户。'}
                </p>
              </div>
              <div className="aiProfileStats">
                <div className="aiProfileStat">
                  <span className="aiProfileStatNum">
                    {selectedExploreCard.sessionsK != null ? `${selectedExploreCard.sessionsK}k` : `${selectedExploreCard.chatsK}k`}
                  </span>
                  <span className="aiProfileStatLabel">会话</span>
                </div>
                <div className="aiProfileStatDivider" aria-hidden="true" />
                <div className="aiProfileStat">
                  <span className="aiProfileStatNum">
                    {selectedExploreCard.favoritesK != null ? `${selectedExploreCard.favoritesK}k` : '—'}
                  </span>
                  <span className="aiProfileStatLabel">收藏</span>
                </div>
              </div>
              <button
                type="button"
                className="aiProfileCtaBtn"
                onClick={() => setChatTarget(selectedExploreCard)}
              >
                Start Chat
              </button>
            </div>
          ) : bottomTab === 'chat' ? (
          <div className="explorePage">
            <button
              type="button"
              className="exploreAdBanner"
              onClick={() => alert('立即获取：静态演示')}
            >
              <img
                className="exploreAdBannerImg"
                src="https://storage.spicyai.ai/static/login-bonus-banner-mobile.CYEmA6Uc.webp"
                alt="每天登录即可免费获得 50 金币"
              />
            </button>

            <div className="exploreFilters">
              <div className="exploreFilterRow" role="tablist" aria-label="性别筛选">
                {(
                  [
                    ['all', '全部'],
                    ['male', '男性'],
                    ['female', '女性'],
                    ['nonbinary', '非二元'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={`exploreFilterBtn ${exploreGender === id ? 'active' : ''}`}
                    role="tab"
                    aria-selected={exploreGender === id}
                    onClick={() => setExploreGender(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="exploreFilterRow exploreFilterRowSecondary" role="tablist" aria-label="类型筛选">
                {(
                  [
                    ['forYou', '为你推荐', 'tv'],
                    ['aiGirlfriend', 'AI 女友', 'heart'],
                    ['roleplay', '角色扮演', 'wand'],
                    ['anime', '动漫', 'rabbit'],
                  ] as const
                ).map(([id, label, icon]) => (
                  <button
                    key={id}
                    type="button"
                    className={`exploreFilterBtn exploreFilterBtnIcon ${exploreCategory === id ? 'active' : ''}`}
                    role="tab"
                    aria-selected={exploreCategory === id}
                    onClick={() => setExploreCategory(id)}
                  >
                    <span className={`exploreFilterIcon exploreFilterIcon-${icon}`} aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="exploreGrid" aria-label="AI 角色列表">
              {EXPLORE_CARDS.map((c) => {
                const cover = pickCoverUrl(c.coverKey) ?? svgCover(c.coverKey)
                return (
                  <button key={c.id} type="button" className="exploreCard" onClick={() => setSelectedExploreCard(c)}>
                    <div className="exploreCardCover">
                      <img className="exploreCardImg" src={cover} alt={c.title} loading="lazy" />
                      <div className="exploreCardShade" aria-hidden="true" />
                      <div className="exploreCardAiPill">AI</div>
                      <div className="exploreCardChatCount">
                        <span className="exploreCardChatIcon" aria-hidden="true" />
                        <span>{c.chatsK}k</span>
                      </div>
                      <div className="exploreCardInfo">
                        <div className="exploreCardTitle">{c.title}</div>
                        <div className="exploreCardDesc">{c.desc}</div>
                        <div className="exploreCardTags">
                          {c.tags.map((t) => (
                            <span key={t} className="exploreCardTag">{t}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
          ) : bottomTab === 'dm' ? (
          <div className="dmPage">
            <h1 className="dmTitle">最近会话</h1>
            <p className="dmSubtitle">你与 AI 伴侣的最近聊天会话。</p>
            {RECENT_SESSIONS.length === 0 ? (
              <div className="dmEmpty">
                <div className="dmEmptyPic" aria-hidden="true">
                  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="60" cy="60" r="48" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
                    <path d="M38 52h44v28a4 4 0 0 1-4 4H42a4 4 0 0 1-4-4V52z" stroke="rgba(255,255,255,0.25)" strokeWidth="2" strokeLinejoin="round" fill="rgba(255,255,255,0.04)" />
                    <circle cx="48" cy="62" r="4" fill="rgba(255,255,255,0.2)" />
                    <path d="M52 72h24" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeLinecap="round" />
                    <path d="M52 78h16" stroke="rgba(255,255,255,0.15)" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
                <p className="dmEmptyTitle">暂无最近会话</p>
                <p className="dmEmptyDesc">去发现喜欢的 AI 伴侣，开始一段对话吧</p>
                <button type="button" className="dmEmptyBtn" onClick={() => setBottomTab('chat')}>
                  去探索
                </button>
              </div>
            ) : (
            <ul className="dmList" aria-label="会话列表">
              {RECENT_SESSIONS.map((s) => {
                const cover = pickCoverUrl(s.coverKey) ?? svgCover(s.coverKey)
                const card = s.exploreCardId ? EXPLORE_CARDS.find((c) => c.id === s.exploreCardId) : null
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      className="dmItem"
                      onClick={() => setChatTarget(card ?? s)}
                    >
                      <div className="dmAvatar" style={{ backgroundImage: `url("${cover}")` }} aria-hidden="true" />
                      <span className="dmName">{s.name}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
            )}
          </div>
          ) : bottomTab === 'mine' ? (
          <div className="minePage">
            <div className="proCard">
              <div className="proCardMain">
                <div className="proBadge">KaCha Pro</div>
                <div className="proDesc">制作 AI 创意视频</div>
                <div className="proQuick">
                  <button className="proQuickBtn" type="button" onClick={() => alert('独家视频：静态演示')}>
                    独家视频
                  </button>
                  <button className="proQuickBtn" type="button" onClick={() => alert('特色模板：静态演示')}>
                    特色模板
                  </button>
                  <button className="proQuickBtn" type="button" onClick={() => alert('更多 AI 特色：静态演示')}>
                    更多 AI 特色
                  </button>
                </div>
              </div>
              <div className="proDiamond" aria-hidden="true" />
            </div>

            <div className="mineGrid" aria-label="我的作品">
              {MINE_ITEMS.map((it) => {
                const cover = pickCoverUrl(it.coverKey) ?? svgCover(it.coverKey)
                return (
                  <button key={it.id} type="button" className="mineItem" onClick={() => alert(`打开：${it.title}`)}>
                    <div className="mineCover">
                      <img className="mineCoverImg" src={cover} alt={it.title} loading="lazy" />
                      <div className="minePlay" aria-hidden="true" />
                    </div>
                    <div className="mineItemTitle">{it.title}</div>
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <>
            <div
              className="hero"
              style={{
                backgroundImage: `url("${pickCoverUrl('hero') ?? svgCover('hero')}")`,
              }}
            >
              <div className="heroBlur" aria-hidden="true" />
              <div className="heroThumbs" aria-label="推荐">
                {(COVER_URLS.slice(0, 3).length ? COVER_URLS.slice(0, 3) : [svgCover('t1'), svgCover('t2'), svgCover('t3')]).map(
                  (u, i) => (
                    <div key={i} className="heroThumb" style={{ backgroundImage: `url("${u}")` }} />
                  ),
                )}
                <div className="heroArrow" aria-hidden="true" />
              </div>

              <div className="heroText">
                <div className="heroHeadline">Kling 2.5 Turbo Start &amp; End Frames</div>
                <div className="heroSub">Where Imagination Flows Seamlessly</div>
              </div>

              <div className="heroActions">
                <button className="heroAction" type="button" onClick={() => setGenOpen(true)}>
                  <div className="heroActionIcon heroActionIconImg" aria-hidden="true" />
                  <div className="heroActionLabel">Image Generation</div>
                </button>
                <button className="heroAction" type="button" onClick={() => setGenOpen(true)}>
                  <div className="heroActionIcon heroActionIconVid" aria-hidden="true" />
                  <div className="heroActionLabel">AI Video</div>
                  <div className="heroActionTag">NEW</div>
                </button>
              </div>

              <div className="heroDots" aria-hidden="true">
                <span className="dot" />
                <span className="dot active" />
                <span className="dot" />
              </div>
            </div>

            <div className="segTabs" role="tablist" aria-label="分段">
              {CATEGORIES.map((c) => {
                const active = c.id === categoryId
                return (
                  <button
                    key={c.id}
                    className={`segTab ${active ? 'active' : ''}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategoryId(c.id)}
                  >
                    {c.label}
                  </button>
                )
              })}
            </div>

            <div className="grid gridV2" aria-label="内容列表">
              {cards.map((item) => {
                const cover = pickCoverUrl(`${categoryId}:${item.id}`) ?? svgCover(item.coverSeed)
                const likes = 80 + (hashString(`${item.id}:${categoryId}`) % 260)
                const creator = ['Dreaming', 'gingercookie.ai', 'kacha.ai', 'mint', 'nova'][hashString(item.id) % 5]

                return (
                  <button
                    key={item.id}
                    type="button"
                    className="card cardV2"
                    onClick={() => {
                      // eslint-disable-next-line no-alert
                      alert(`打开：${item.title}`)
                    }}
                  >
                    <div className="cover coverV2">
                      <img
                        className="coverImg"
                        src={cover}
                        alt={item.title}
                        loading="lazy"
                        onError={(e) => {
                          if (e.currentTarget.dataset.fallback === '1') return
                          e.currentTarget.dataset.fallback = '1'
                          e.currentTarget.src = svgCover(item.coverSeed)
                        }}
                      />
                      <div className="playBadge" aria-hidden="true" />
                    </div>
                    <div className="cardTitle cardTitleV2">{item.title}</div>
                    <div className="cardMetaRow">
                      <div className="avatar" aria-hidden="true" />
                      <div className="creator">{creator}</div>
                      <div className="like">
                        <HeartIcon />
                        <span>{formatCount(likes)}</span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>

      {showBottomBar ? <div className="bottomSpacer" aria-hidden="true" /> : null}

      {showBottomBar ? (
        <nav className="bottom" aria-label="底部导航">
          <button
            className={`navItem ${bottomTab === 'video' ? 'active' : ''}`}
            type="button"
            onClick={() => setBottomTab('video')}
          >
            <HomeIcon active={bottomTab === 'video'} />
            <div className="navLabel">视频</div>
          </button>

          <button
            className={`navItem navItemChat ${bottomTab === 'chat' ? 'active' : ''}`}
            type="button"
            onClick={() => setBottomTab('chat')}
          >
            <AIChatIcon active={bottomTab === 'chat'} />
            <div className="navLabel">陪聊</div>
          </button>

        <button
          className="navCenter"
          type="button"
          aria-label="创建"
          onClick={() => setGenOpen(true)}
        >
          <div className="navCenterInner">
            <SparkleIcon />
          </div>
        </button>

          <button
            className={`navItem ${bottomTab === 'dm' ? 'active' : ''}`}
            type="button"
            onClick={() => setBottomTab('dm')}
          >
            <Icon name="chat" active={bottomTab === 'dm'} />
            <div className="navLabel">消息</div>
          </button>

          <button
            className={`navItem ${bottomTab === 'mine' ? 'active' : ''}`}
            type="button"
            onClick={() => setBottomTab('mine')}
          >
            <Icon name="mine" active={bottomTab === 'mine'} />
            <div className="navLabel">我的</div>
          </button>
        </nav>
      ) : null}

      {genOpen ? (
        <div
          className="genOverlay"
          role="dialog"
          aria-modal="true"
          aria-label="视频生成"
          onClick={() => setGenOpen(false)}
        >
          <div ref={genPageRef} className="genPage" onClick={(e) => e.stopPropagation()}>
            <div className="genTopBar">
              <button className="genClose" type="button" aria-label="关闭" onClick={() => setGenOpen(false)}>
                <CloseIcon />
              </button>
              <button className="genTpl" type="button" onClick={() => alert('模板中心：静态演示')}>
                <span className="genTplIcon" aria-hidden="true" />
                模板中心
              </button>
            </div>

            <div className="genTitle">
              <span>视频</span>
              <span className="genTitleAccent">生成</span>
            </div>

            <div className="genTabs" role="tablist" aria-label="生成类型">
              <button
                type="button"
                className={`genTabBtn ${genTab === 'text' ? 'active' : ''}`}
                role="tab"
                aria-selected={genTab === 'text'}
                onClick={() => setGenTab('text')}
              >
                文生视频
              </button>
              <button
                type="button"
                className={`genTabBtn ${genTab === 'image' ? 'active' : ''}`}
                role="tab"
                aria-selected={genTab === 'image'}
                onClick={() => setGenTab('image')}
              >
                图生视频
              </button>
              <button
                type="button"
                className={`genTabBtn ${genTab === 'headTail' ? 'active' : ''}`}
                role="tab"
                aria-selected={genTab === 'headTail'}
                onClick={() => setGenTab('headTail')}
              >
                首尾帧
              </button>
            </div>

            <div className="genPrompt">
              <textarea
                className="genTextarea"
                value={genPrompt}
                onChange={(e) => setGenPrompt(e.target.value.slice(0, promptLimit + 50))}
                placeholder="释放你的创造力！在这里分享你的故事。"
                rows={5}
              />
              <div className="genPromptFooter">
                <button
                  className="genIdea"
                  type="button"
                  aria-label="灵感"
                  onClick={() => setGenPrompt(`帮我生成一个${genTabLabel}的创意脚本，画面风格高级、节奏轻快。`)}
                >
                  <BulbIcon />
                </button>

                <div className="genActions">
                  <div className="genQuota" aria-label="次数">
                    <VideoIconSmall />
                    <span className="genQuotaNum">1</span>
                  </div>
                  <button
                    className={`genRun ${genDisabled ? 'disabled' : ''}`}
                    type="button"
                    disabled={genDisabled}
                    onClick={() => alert(`生成：${genTabLabel}（静态演示）`)}
                  >
                    <span className="genRunSparkle" aria-hidden="true" />
                    生成
                  </button>
                </div>
              </div>

              <div className="genCount">
                {Math.min(genPromptLen, promptLimit)}/{promptLimit}
              </div>
            </div>

            <div className="genSection">
              <div className="genSectionTitle">模型</div>
              <button
                type="button"
                className={`genModelCard ${genModel === 'kacha10' ? 'active' : ''}`}
                onClick={() => setGenModel('kacha10')}
              >
                <div className="genModelName">KaCha 1.0</div>
                <div className="genModelDesc">超绝想象力，极具性价比</div>
              </button>
              <button
                type="button"
                className={`genModelCard ${genModel === 'kacha15' ? 'active' : ''}`}
                onClick={() => setGenModel('kacha15')}
              >
                <div className="genModelName">KaCha 1.5</div>
                <div className="genModelDesc">适用于所有风格和场景</div>
              </button>
              <button
                type="button"
                className={`genModelCard ${genModel === 'kacha20' ? 'active' : ''}`}
                onClick={() => setGenModel('kacha20')}
              >
                <div className="genModelName">KaCha 2.0</div>
                <div className="genModelDesc">生成速度快，效果更稳定</div>
              </button>
            </div>

            <div className="genSection">
              <div className="genSectionTitle">宽高比</div>
              <div className="genPills">
                <button
                  type="button"
                  className={`genPill ${genAspect === '16:9' ? 'active' : ''}`}
                  onClick={() => setGenAspect('16:9')}
                >
                  16:9
                </button>
                <button
                  type="button"
                  className={`genPill ${genAspect === '9:16' ? 'active' : ''}`}
                  onClick={() => setGenAspect('9:16')}
                >
                  9:16
                </button>
              </div>
            </div>

            <div className="genSection">
              <div className="genSectionTitle">时长</div>
              <div className="genPills">
                <button
                  type="button"
                  className={`genPill ${genDuration === '5s' ? 'active' : ''}`}
                  onClick={() => setGenDuration('5s')}
                >
                  5s
                </button>
                <button
                  type="button"
                  className={`genPill ${genDuration === '10s' ? 'active' : ''}`}
                  onClick={() => setGenDuration('10s')}
                >
                  10s
                </button>
                <button
                  type="button"
                  className={`genPill ${genDuration === '15s' ? 'active' : ''}`}
                  onClick={() => setGenDuration('15s')}
                >
                  15s
                </button>
              </div>
            </div>

            <div className="genSection genSectionLast">
              <div className="genSectionTitle">分辨率</div>
              <div className="genPills">
                <button
                  type="button"
                  className={`genPill ${genResolution === '720p' ? 'active' : ''}`}
                  onClick={() => setGenResolution('720p')}
                >
                  720p
                </button>
                <button
                  type="button"
                  className={`genPill ${genResolution === '1080p' ? 'active' : ''}`}
                  onClick={() => setGenResolution('1080p')}
                >
                  1080p
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {balanceOpen ? (
        <div className="payOverlay" role="dialog" aria-modal="true" aria-label="购买代币" onClick={() => setBalanceOpen(false)}>
          <div ref={payPageRef} className="payPage" onClick={(e) => e.stopPropagation()}>
            <button className="payClose" type="button" aria-label="关闭" onClick={() => setBalanceOpen(false)}>
              <CloseIcon />
            </button>

            <div className="payHero">
              <div className="payRings" aria-hidden="true">
                <div className="payRing r1" />
                <div className="payRing r2" />
                <div className="payRing r3" />
                <div className="payArc" />
              </div>
              <div className="payLogo" aria-hidden="true">
                <KachaMark />
              </div>

              <div className="payHeroText">
                <div>距离您的 Video+代币</div>
                <div>补充至 5 还有</div>
              </div>
              <div className="payPill">4 天</div>
            </div>

            <div className="paySection">
              <div className="paySmall">Video+</div>
              <div className="payTitle">提前获取创作代币</div>
            </div>

            <div className="payPlans" role="list" aria-label="套餐">
              <button type="button" className={`payPlan ${plan === 'x1' ? 'active' : ''}`} onClick={() => setPlan('x1')}>
                <div className="payPlanIcon" aria-hidden="true">
                  <KachaMark />
                </div>
                <div className="payPlanQty">x1</div>
                <div className="payPlanPrice">$3.99</div>
              </button>

              <button type="button" className={`payPlan ${plan === 'x5' ? 'active' : ''}`} onClick={() => setPlan('x5')}>
                <div className="payPlanIcon" aria-hidden="true">
                  <KachaMark />
                </div>
                <div className="payPlanQty">x5</div>
                <div className="payPlanPrice">$9.99</div>
              </button>

              <button type="button" className={`payPlan ${plan === 'x15' ? 'active' : ''}`} onClick={() => setPlan('x15')}>
                <div className="payPlanIcon" aria-hidden="true">
                  <KachaMark />
                </div>
                <div className="payPlanQty">x15</div>
                <div className="payPlanPrice">$19.99</div>
              </button>
            </div>

            <button className="payWhy" type="button" onClick={() => alert('说明：静态演示')}>
              为什么我是 Pro 版，却还要购买额外代币？
            </button>

            <button
              className="payContinue"
              type="button"
              onClick={() => alert(`继续：选择了 ${plan}（静态演示）`)}
            >
              继续
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default App
