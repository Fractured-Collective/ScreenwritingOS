import Link from 'next/link'
import { SCENE_TYPE_CONFIG, SCENE_STATUS_CONFIG } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { Scene } from '@/lib/types'

interface CharacterScenesSectionProps {
  scenes: Pick<Scene, 'id' | 'title' | 'scene_number' | 'status' | 'scene_type'>[]
  projectId: string
}

export function CharacterScenesSection({ scenes, projectId }: CharacterScenesSectionProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Appears In ({scenes.length})
      </h3>

      {scenes.length === 0 ? (
        <p className="text-sm text-muted-foreground">Not assigned to any scenes yet.</p>
      ) : (
        <div className="space-y-1">
          {scenes.map(scene => {
            const typeCfg = SCENE_TYPE_CONFIG[scene.scene_type]
            const statusCfg = SCENE_STATUS_CONFIG[scene.status]
            return (
              <Link
                key={scene.id}
                href={`/projects/${projectId}/scenes/${scene.id}`}
                className="flex items-center gap-3 px-3 py-2 rounded hover:bg-muted/30 transition-colors group"
              >
                <span className={cn('size-1.5 rounded-full shrink-0', typeCfg.dot)} />
                {scene.scene_number && (
                  <span className="text-xs text-muted-foreground w-8 shrink-0">{scene.scene_number}</span>
                )}
                <span className="text-sm flex-1 group-hover:text-foreground transition-colors truncate">
                  {scene.title}
                </span>
                <span className={cn('text-xs px-2 py-0.5 rounded-full', statusCfg.bg, statusCfg.text)}>
                  {statusCfg.label}
                </span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
