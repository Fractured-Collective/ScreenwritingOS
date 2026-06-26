export type ProjectType = 'film' | 'limited_series' | 'series'
export type FeedbackCategory = 'bug' | 'design' | 'feature_idea' | 'other'
export type CharacterRole = 'protagonist' | 'antagonist' | 'supporting' | 'minor'
export type CharacterStatus = 'draft' | 'in_progress' | 'published'
export type AttributeSource = 'manual' | 'brain_dump'
export type RelationshipType =
  | 'parent' | 'child' | 'sibling' | 'spouse' | 'partner'
  | 'friend' | 'enemy' | 'colleague' | 'other'
export type SceneStatus = 'idea' | 'outlined' | 'drafting' | 'written' | 'final'
export type SceneType = 'present' | 'flashback' | 'flashforward' | 'dream'
export type IdeaCategory = 'scene' | 'character' | 'world' | 'dialogue' | 'other'
export type IdeaStatus = 'open' | 'moved' | 'archived'

export interface Project {
  id: string
  user_id: string
  name: string
  type: ProjectType
  num_episodes: number | null
  episode_length_minutes: number | null
  logline: string | null
  codex_content: string | null
  codex_updated_at: string | null
  created_at: string
  updated_at: string
}

export interface Feedback {
  id: string
  user_id: string
  project_id: string | null
  page_path: string | null
  category: FeedbackCategory
  content: string
  resolved: boolean
  created_at: string
}

export interface Character {
  id: string
  project_id: string
  name: string
  role: CharacterRole
  description: string | null
  status: CharacterStatus
  created_at: string
  updated_at: string
}

export interface CharacterAttribute {
  id: string
  character_id: string
  attribute_key: string
  attribute_value: string
  source: AttributeSource
  notes: string | null
  created_at: string
}

export interface CharacterRelationship {
  id: string
  character_id: string
  related_character_id: string
  relationship_type: RelationshipType
  notes: string | null
}

export interface RelationshipHistory {
  id: string
  character_id: string
  related_character_id: string
  relationship_type: RelationshipType
  arc_label: string | null
  start_scene_id: string | null
  end_scene_id: string | null
  notes: string | null
  created_at: string
}

export interface Scene {
  id: string
  project_id: string
  scene_number: string | null
  scene_sort_order: number | null
  kanban_order: number | null
  title: string
  synopsis: string | null
  screenplay_text: string | null
  status: SceneStatus
  scene_type: SceneType
  episode_number: number | null
  chronological_order: number | null
  broadcast_order: number | null
  estimated_minutes: number | null
  created_at: string
  updated_at: string
}

export interface SceneCharacter {
  scene_id: string
  character_id: string
}

export interface Idea {
  id: string
  project_id: string
  content: string
  category: IdeaCategory
  status: IdeaStatus
  linked_scene_id: string | null
  linked_character_id: string | null
  created_at: string
}

export interface CharacterWithSceneCount extends Character {
  scene_count: number
}

export interface SceneWithCharacters extends Scene {
  characters: Pick<Character, 'id' | 'name' | 'role'>[]
}

export interface CharacterWithDetails extends Character {
  attributes: CharacterAttribute[]
  relationships: (CharacterRelationship & {
    related_character: Pick<Character, 'id' | 'name' | 'role'>
  })[]
  relationship_arcs: (RelationshipHistory & {
    related_character: Pick<Character, 'id' | 'name'>
    start_scene: Pick<Scene, 'id' | 'title'> | null
    end_scene: Pick<Scene, 'id' | 'title'> | null
  })[]
  scenes: Pick<Scene, 'id' | 'title' | 'scene_number' | 'status' | 'scene_type'>[]
}

export interface ProjectWithCounts extends Project {
  character_count: number
  scene_count: number
  idea_count: number
}
