'use client'

import { useMemo, useRef, useState } from 'react'

interface PromptVariable {
  key: string
  label: string
  type: 'text' | 'textarea' | 'select'
}

export function PromptPlayground({
  promptBody,
  variables,
}: {
  promptBody: string
  variables: PromptVariable[]
}) {
  const [values, setValues] = useState<Record<string, string>>({})
  const [liveStatus, setLiveStatus] = useState('')
  const [fallbackNote, setFallbackNote] = useState('')
  const previewRef = useRef<HTMLPreElement>(null)

  const rendered = useMemo(() => {
    return promptBody.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (_, rawKey: string) => {
      const key = rawKey.trim()
      const val = values[key]?.trim()
      return val ? val : `{{${key}}}`
    })
  }, [promptBody, values])

  async function handleCopy() {
    setFallbackNote('')
    try {
      await navigator.clipboard.writeText(rendered)
      setLiveStatus('Prompt disalin.')
    } catch {
      const pre = previewRef.current
      if (pre) {
        const range = document.createRange()
        range.selectNodeContents(pre)
        const selection = window.getSelection()
        selection?.removeAllRanges()
        selection?.addRange(range)
        pre.focus()
      }
      setFallbackNote('Penyalinan otomatis tidak tersedia. Teks sudah dipilih, tekan Ctrl+C.')
      setLiveStatus('Penyalinan otomatis gagal. Teks dipilih untuk disalin manual.')
    }
  }

  return (
    <div>
      {variables.length > 0 && (
        <div className="fields">
          {variables.map((v) => (
            <div key={v.key}>
              <label htmlFor={`var-${v.key}`}>{v.label}</label>
              {v.type === 'textarea' ? (
                <textarea
                  id={`var-${v.key}`}
                  rows={3}
                  value={values[v.key] ?? ''}
                  onChange={(e) => setValues((prev) => ({ ...prev, [v.key]: e.target.value }))}
                />
              ) : (
                <input
                  id={`var-${v.key}`}
                  type="text"
                  value={values[v.key] ?? ''}
                  onChange={(e) => setValues((prev) => ({ ...prev, [v.key]: e.target.value }))}
                />
              )}
            </div>
          ))}
        </div>
      )}

      <h2>Pratinjau prompt</h2>
      <pre ref={previewRef} className="promptbox">
        {rendered}
      </pre>
      <button type="button" className="btn" onClick={handleCopy}>
        Salin prompt
      </button>
      <p className="sr" role="status" aria-live="polite">
        {liveStatus}
      </p>
      {fallbackNote && <p className="muted">{fallbackNote}</p>}
    </div>
  )
}
