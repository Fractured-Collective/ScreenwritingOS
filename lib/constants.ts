import type { SceneType, SceneStatus, IdeaCategory, CharacterRole, ProjectType, RelationshipType } from './types'

export const SCENE_TYPE_CONFIG: Record<SceneType, { bg: string; text: string; dot: string; border: string; label: string }> = {
  present:      { bg: 'bg-stone-500/15',   text: 'text-stone-400',   dot: 'bg-stone-400',   border: 'border-stone-500/30',   label: 'Present' },
  flashback:    { bg: 'bg-amber-600/15',   text: 'text-amber-400',   dot: 'bg-amber-500',   border: 'border-amber-600/30',   label: 'Flashback' },
  flashforward: { bg: 'bg-violet-500/15',  text: 'text-violet-400',  dot: 'bg-violet-400',  border: 'border-violet-500/30',  label: 'Flash-Forward' },
  dream:        { bg: 'bg-rose-500/15',    text: 'text-rose-400',    dot: 'bg-rose-400',    border: 'border-rose-500/30',    label: 'Dream' },
}

export const SCENE_STATUS_CONFIG: Record<SceneStatus, { bg: string; text: string; border: string; label: string }> = {
  idea:      { bg: 'bg-stone-500/15',               text: 'text-stone-400',              border: 'border-stone-500/30',              label: 'Idea' },
  outlined:  { bg: 'bg-blue-500/15',                text: 'text-blue-400',               border: 'border-blue-500/30',               label: 'Outlined' },
  drafting:  { bg: 'bg-[oklch(0.73_0.11_78)]/15',   text: 'text-[oklch(0.73_0.11_78)]', border: 'border-[oklch(0.73_0.11_78)]/30', label: 'Drafting' },
  written:   { bg: 'bg-emerald-600/15',              text: 'text-emerald-500',            border: 'border-emerald-600/30',            label: 'Written' },
  final:     { bg: 'bg-[oklch(0.41_0.16_20)]/15',   text: 'text-[oklch(0.41_0.16_20)]', border: 'border-[oklch(0.41_0.16_20)]/30', label: 'Final' },
}

export const SCENE_STATUS_ORDER: SceneStatus[] = ['idea', 'outlined', 'drafting', 'written', 'final']

export const CHARACTER_ROLE_LABELS: Record<CharacterRole, string> = {
  protagonist: 'Protagonist',
  antagonist: 'Antagonist',
  supporting: 'Supporting',
  minor: 'Minor',
}

export const CHARACTER_STATUS_CONFIG: Record<string, { bg: string; text: string; label: string }> = {
  draft:       { bg: 'bg-stone-500/15',              text: 'text-stone-400',              label: 'Draft' },
  in_progress: { bg: 'bg-blue-500/15',               text: 'text-blue-400',               label: 'In Progress' },
  published:   { bg: 'bg-[oklch(0.41_0.16_20)]/15',  text: 'text-[oklch(0.41_0.16_20)]', label: 'Published' },
}

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  film: 'Film',
  limited_series: 'Limited Series',
  series: 'Series',
}

export const RELATIONSHIP_TYPE_LABELS: Record<RelationshipType, string> = {
  parent:    'Parent of',
  child:     'Child of',
  sibling:   'Sibling of',
  spouse:    'Spouse of',
  partner:   'Partner of',
  friend:    'Friend of',
  enemy:     'Enemy of',
  colleague: 'Colleague of',
  other:     'Other',
}

export const IDEA_CATEGORY_LABELS: Record<IdeaCategory, string> = {
  scene:     'Scene',
  character: 'Character',
  world:     'World',
  dialogue:  'Dialogue',
  other:     'Other',
}

export const IDEA_CATEGORY_CONFIG: Record<IdeaCategory, { bg: string; text: string }> = {
  scene:     { bg: 'bg-violet-500/15', text: 'text-violet-400' },
  character: { bg: 'bg-amber-600/15', text: 'text-amber-400' },
  world:     { bg: 'bg-emerald-600/15', text: 'text-emerald-500' },
  dialogue:  { bg: 'bg-blue-500/15', text: 'text-blue-400' },
  other:     { bg: 'bg-stone-500/15', text: 'text-stone-400' },
}
