import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { subscribe, isInstalled, isIOS, promptInstall } from '../pwa/installPrompt'

export default function InstallButton() {
  const [installed, setInstalled] = useState(isInstalled)
  const [help, setHelp] = useState(false)

  useEffect(() => subscribe(() => setInstalled(isInstalled())), [])

  if (installed) return null

  async function onClick() {
    const shown = await promptInstall()
    if (!shown) setHelp((v) => !v) // no native dialog (e.g. iPhone): explain the manual way
  }

  return (
    <div className="mt-6">
      <button type="button" onClick={onClick} aria-expanded={help}
        className="w-full flex items-center justify-center gap-2.5 rounded-xl py-3 text-sm font-semibold text-slate-100 transition hover:bg-indigo-500/10"
        style={{ border: '1px solid rgba(99,102,241,0.35)', background: 'rgba(99,102,241,0.06)' }}>
        <Download size={17} aria-hidden="true" /> Install app
      </button>
      {help && (
        <p role="status" className="mt-3 text-center text-xs leading-relaxed text-slate-400">
          {isIOS()
            ? 'On iPhone or iPad: open this page in Safari, tap the Share button, then “Add to Home Screen”.'
            : 'Open your browser menu (⋮) and choose “Install app” or “Add to Home screen”. If it is already installed, open StockVision from your home screen.'}
        </p>
      )}
    </div>
  )
}
