<script setup lang="ts">
import {
  Sun, Moon, Zap, Trophy, Award, Lock, Check, Play, Clock, Target,
  ArrowLeft, ArrowRight, Flag, BarChart3, Users, User, School, Palette,
  Bell, Settings, BookOpen, LogOut, Home, Box, List, Trash2, Pencil, TriangleAlert, X, LayoutGrid, Search, UserCheck, Key, CircleCheck, CircleX, Info, ArrowDown, Map, Star,
  Crown, Rocket, Medal, Gem, Diamond, Sparkles, Heart, Shield, Sword, Puzzle,
  Globe, Cpu, Code, Database, Wifi, Cloud, Smartphone, Monitor, Laptop, Camera,
  Music, Gamepad, Bike, Plane, Ship, Car, Leaf, Mountain, Droplets, Flame,
  Snowflake, Compass, Anchor, FlaskConical, Atom, GraduationCap, Layers, Package, Lightbulb, Brain, Menu
} from 'lucide-vue-next'
import type { Component } from 'vue'

withDefaults(defineProps<{ name: IconName; size?: number }>(), { size: 20 })

export type IconName =
  | 'sun'
  | 'moon'
  | 'bolt'
  | 'trophy'
  | 'award'
  | 'lock'
  | 'check'
  | 'play'
  | 'clock'
  | 'target'
  | 'arrow-left'
  | 'arrow-right'
  | 'arrow-down'
  | 'flag'
  | 'chart'
  | 'users'
  | 'user'
  | 'school'
  | 'palette'
  | 'bell'
  | 'settings'
  | 'trash'
  | 'pencil'
  | 'alert'
  | 'x'
  | 'grid'
  | 'search'
  | 'map'
  | 'star'
  | 'book'
  | 'user-check'
  | 'key'
  | 'check-circle'
  | 'x-circle'
  | 'info'
  | 'logout'
  | 'home'
  | 'box'
  | 'list'
  | 'crown'
  | 'rocket'
  | 'medal'
  | 'gem'
  | 'diamond'
  | 'sparkles'
  | 'heart'
  | 'shield'
  | 'sword'
  | 'puzzle'
  | 'globe'
  | 'cpu'
  | 'code'
  | 'database'
  | 'wifi'
  | 'cloud'
  | 'smartphone'
  | 'monitor'
  | 'laptop'
  | 'camera'
  | 'music'
  | 'gamepad'
  | 'bike'
  | 'plane'
  | 'ship'
  | 'car'
  | 'leaf'
  | 'mountain'
  | 'droplets'
  | 'flame'
  | 'snowflake'
  | 'compass'
  | 'anchor'
  | 'flask'
  | 'atom'
  | 'graduation'
  | 'layers'
  | 'package'
  | 'lightbulb'
  | 'brain'
  | 'menu'

const icons: Record<IconName, Component> = {
  sun: Sun,
  moon: Moon,
  bolt: Zap,
  trophy: Trophy,
  award: Award,
  lock: Lock,
  check: Check,
  play: Play,
  clock: Clock,
  target: Target,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-down': ArrowDown,
  flag: Flag,
  chart: BarChart3,
  users: Users,
  user: User,
  school: School,
  palette: Palette,
  bell: Bell,
  settings: Settings,
  trash: Trash2,
  pencil: Pencil,
  alert: TriangleAlert,
  x: X,
  grid: LayoutGrid,
  search: Search,
  map: Map,
  star: Star,
  book: BookOpen,
  'user-check': UserCheck,
  key: Key,
  'check-circle': CircleCheck,
  'x-circle': CircleX,
  info: Info,
  logout: LogOut,
  home: Home,
  box: Box,
  list: List,
  crown: Crown,
  rocket: Rocket,
  medal: Medal,
  gem: Gem,
  diamond: Diamond,
  sparkles: Sparkles,
  heart: Heart,
  shield: Shield,
  sword: Sword,
  puzzle: Puzzle,
  globe: Globe,
  cpu: Cpu,
  code: Code,
  database: Database,
  wifi: Wifi,
  cloud: Cloud,
  smartphone: Smartphone,
  monitor: Monitor,
  laptop: Laptop,
  camera: Camera,
  music: Music,
  gamepad: Gamepad,
  bike: Bike,
  plane: Plane,
  ship: Ship,
  car: Car,
  leaf: Leaf,
  mountain: Mountain,
  droplets: Droplets,
  flame: Flame,
  snowflake: Snowflake,
  compass: Compass,
  anchor: Anchor,
  flask: FlaskConical,
  atom: Atom,
  graduation: GraduationCap,
  layers: Layers,
  package: Package,
  lightbulb: Lightbulb,
  brain: Brain,
  menu: Menu
}
</script>

<template>
  <component
    :is="icons[name]"
    :size="size"
    stroke-width="2"
    class="app-icon"
    :style="{ '--app-icon-size': size + 'px' }"
  />
</template>
