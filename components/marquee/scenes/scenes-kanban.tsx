'use client'

import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable'
import { KanbanColumn } from './kanban-column'
import { KanbanCard } from './kanban-card'
import { updateSceneStatus, reorderScenesInColumn } from '@/app/actions/scenes'
import { SCENE_STATUS_ORDER } from '@/lib/constants'
import type { SceneStatus, SceneWithCharacters } from '@/lib/types'

interface ScenesKanbanProps {
  scenes: SceneWithCharacters[]
  projectId: string
}

export function ScenesKanban({ scenes: initialScenes, projectId }: ScenesKanbanProps) {
  const [scenes, setScenes] = useState(initialScenes)
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const scenesByStatus = SCENE_STATUS_ORDER.reduce<Record<SceneStatus, SceneWithCharacters[]>>(
    (acc, status) => {
      acc[status] = scenes
        .filter(s => s.status === status)
        .sort((a, b) => (a.kanban_order ?? 0) - (b.kanban_order ?? 0))
      return acc
    },
    {} as Record<SceneStatus, SceneWithCharacters[]>
  )

  const activeScene = activeId ? scenes.find(s => s.id === activeId) : null

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(active.id as string)
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over) return
    const activeScene = scenes.find(s => s.id === active.id)
    if (!activeScene) return

    const overId = over.id as string
    const overScene = scenes.find(s => s.id === overId)
    const overStatus = (overScene?.status ?? overId) as SceneStatus

    if (!SCENE_STATUS_ORDER.includes(overStatus)) return
    if (activeScene.status === overStatus) return

    setScenes(prev =>
      prev.map(s => s.id === active.id ? { ...s, status: overStatus } : s)
    )
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null)
    if (!over) return

    const activeScene = scenes.find(s => s.id === active.id)
    if (!activeScene) return

    const overId = over.id as string
    const overScene = scenes.find(s => s.id === overId)
    const overStatus = (overScene?.status ?? overId) as SceneStatus

    const columnScenes = scenesByStatus[activeScene.status]
    const oldIndex = columnScenes.findIndex(s => s.id === active.id)
    const newIndex = overScene ? columnScenes.findIndex(s => s.id === overId) : columnScenes.length - 1

    if (activeScene.status !== (overStatus as string) || oldIndex === newIndex) {
      // Status change — persist
      updateSceneStatus(active.id as string, projectId, activeScene.status, columnScenes.length)
      return
    }

    // Same-column reorder
    const reordered = arrayMove(columnScenes, oldIndex, newIndex)
    setScenes(prev => {
      const others = prev.filter(s => s.status !== activeScene.status)
      return [...others, ...reordered.map((s, i) => ({ ...s, kanban_order: i + 1 }))]
    })
    reorderScenesInColumn(projectId, activeScene.status, reordered.map(s => s.id))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 min-h-[400px]">
        {SCENE_STATUS_ORDER.map(status => (
          <KanbanColumn
            key={status}
            status={status}
            scenes={scenesByStatus[status]}
            projectId={projectId}
          />
        ))}
      </div>

      <DragOverlay>
        {activeScene && (
          <KanbanCard scene={activeScene} projectId={projectId} isDragOverlay />
        )}
      </DragOverlay>
    </DndContext>
  )
}
