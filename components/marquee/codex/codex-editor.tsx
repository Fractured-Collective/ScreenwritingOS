'use client'

import { useState, useRef, useEffect, useTransition } from 'react'
import { saveCodex } from '@/app/actions/codex'

const SUGGESTED_SECTIONS = [
  'World rules',
  'Tone & voice',
  'Comp titles',
  'Themes',
  'The "no" list',
  'Character voice rules',
]

interface CodexEditorProps {
  projectId: string
  initialContent: string
  updatedAt: string | null
}

export function CodexEditor({ projectId, initialContent }: CodexEditorProps) {
  const [content, setContent] = useState(initialContent)
  const [saved, setSaved] = useState(true)
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function save(value: string) {
    startTransition(async () => {
      await saveCodex(projectId, value)
      setSaved(true)
    })
  }

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const value = e.target.value
    setContent(value)
    setSaved(false)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => save(value), 1000)
  }

  function handleBlur() {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    save(content)
  }

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  return (
    <div className="space-y-4">
      <div className="relative">
        <textarea
          value={content}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Start writing your project codex — world rules, tone, themes, character voice rules…"
          className="w-full min-h-[500px] bg-card border border-border rounded-md p-4 text-sm resize-y focus:outline-none focus:ring-1 focus:ring-marquee-gold/50 font-sans placeholder:text-muted-foreground/40 leading-relaxed"
        />
        <span className="absolute bottom-3 right-3 text-[10px] text-muted-foreground/40 pointer-events-none">
          {isPending ? 'Saving…' : saved ? 'Saved' : 'Unsaved'}
        </span>
      </div>

      <div className="border border-border/40 rounded-md overflow-hidden">
        <button
          type="button"
          onClick={() => setSuggestionsOpen(v => !v)}
          className="w-full flex items-center justify-between px-4 py-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted/30 transition-colors"
        >
          <span className="font-medium uppercase tracking-widest">Suggested sections</span>
          <span className={`transition-transform duration-150 ${suggestionsOpen ? 'rotate-180' : ''}`}>▾</span>
        </button>
        {suggestionsOpen && (
          <div className="px-4 pb-3 pt-1 space-y-1.5 border-t border-border/30">
            {SUGGESTED_SECTIONS.map(s => (
              <p key={s} className="text-xs text-muted-foreground">— {s}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
