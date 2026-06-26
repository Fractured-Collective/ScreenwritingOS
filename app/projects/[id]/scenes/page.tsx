'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ScenesTable } from '@/components/marquee/scenes/scenes-table'
import { ScenesKanban } from '@/components/marquee/scenes/scenes-kanban'
import { NewSceneModal } from '@/components/marquee/scenes/new-scene-modal'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { SceneWithCharacters } from '@/lib/types'
import { LayoutList, LayoutGrid } from 'lucide-react'

export default function ScenesPage() {
  const params = useParams<{ id: string }>()
  const projectId = params.id
  const [view, setView] = useState<'table' | 'kanban'>('table')
  const [scenes, setScenes] = useState<SceneWithCharacters[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const supabase = createClient()

    async function load() {
      const { data } = await supabase
        .from('scenes')
        .select(`
          *,
          characters:scene_characters(character:characters(id, name, role))
        `)
        .eq('project_id', projectId)
        .order('scene_sort_order', { ascending: true, nullsFirst: false })

      if (data) {
        setScenes(data.map(s => ({
          ...s,
          characters: (s.characters as { character: { id: string; name: string; role: string } }[])
            .map(sc => sc.character)
            .filter(Boolean),
        })) as SceneWithCharacters[])
      }
      setLoading(false)
    }

    load()
  }, [projectId, refreshKey])

  return (
    <div className="p-6 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-heading text-xl font-semibold">Scenes</h2>
        <div className="flex items-center gap-2">
          <Tabs value={view} onValueChange={(v) => setView(v as 'table' | 'kanban')}>
            <TabsList className="h-8">
              <TabsTrigger value="table" className="h-7 px-2.5">
                <LayoutList className="size-3.5" />
              </TabsTrigger>
              <TabsTrigger value="kanban" className="h-7 px-2.5">
                <LayoutGrid className="size-3.5" />
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <NewSceneModal projectId={projectId} onCreated={() => setRefreshKey(k => k + 1)} />
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground py-8">Loading…</div>
      ) : view === 'table' ? (
        <ScenesTable scenes={scenes} projectId={projectId} />
      ) : (
        <ScenesKanban scenes={scenes} projectId={projectId} />
      )}
    </div>
  )
}
