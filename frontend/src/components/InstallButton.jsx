import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { subscribe, isInstalled, isIOS, promptInstall } from '../pwa/installPrompt'

// `tile` (a colour set) draws it as a square tile for the More panel's grid.
export default function InstallButton({ tile }) {
  const [installed, setInstalled] = useState(isInstalled)
  const [help, setHelp] = useState(false)

  useEffect(() => subscribe(() => setInstalled(isInstalled())), [])

  if (installed) return null

  async function onClick() {
    const shown = await promptInstall()
    if (!shown) setHelp((v) => !v) // no native dialog (e.g. iPhone): explain the manual way
  }

  const helpText = isIOS()
    ? 'On iPhone or iPad: open this page in Safari, tap the Share button, then “Add to Home Screen”.'
    : 'Open your browser menu (⋮) and choose “Install app” or “Add to Home screen”. If it is already installed, open StockVision from your home screen.'

  if (tile) {
    return (
      <>
        <button type="button" onClick={onClick} aria-expanded={help} className="flex flex-col items-center justify-center gap-3 rounded-3xl h-[104px]"
          style={{ background: tile.tile, border: `1px solid ${tile.line}`, color: tile.text }}>
          <Download size={28} color={tile.icon} aria-hidden="true" />
          <span className="text-sm font-bold">Install</span>
        </button>
        {help && <p role="status" className="col-span-3 text-center text-xs leading-relaxed" style={{ color: tile.hint }}>{helpText}</p>}
      </>
    )
  }

  return (
    <div className="mt-6">
      <button type="button" onClick={onClick} aria-expanded={help}
        className="w-full flex items-center justify-center gap-2.5 rounded-xl py-3 text-sm font-semibold text-slate-100 transition hover:bg-indigo-500/10"
        style={{ border: '1px solid rgba(var(--a),0.35)', background: 'rgba(var(--a),0.06)' }}>
        <Download size={17} aria-hidden="true" /> Install app
      </button>
      {help && (
        <p role="status" className="mt-3 text-center text-xs leading-relaxed text-slate-400">
          {helpText}
        </p>
      )}
    </div>
  )
}
