import { Flame, HandHeart, HeartHandshake, Lightbulb, MessagesSquare, Sparkles, UsersRound, Flag } from 'lucide-react'
import type { Category, Mode } from '../data/catalog'

export const categoryIcons = {
  communication: MessagesSquare,
  empathy: HandHeart,
  creativity: Lightbulb,
  teamwork: UsersRound,
  leadership: Flag,
  emotional_intelligence: Sparkles,
} satisfies Record<Category, typeof Flame>

export const modeIcons = {
  conversation: MessagesSquare,
  challenge: Flame,
  collaborative: HeartHandshake,
} satisfies Record<Mode, typeof Flame>
