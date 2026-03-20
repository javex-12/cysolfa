import { useState, useMemo, useEffect } from 'react'
import { 
  Search, Music, ChevronRight, Menu, X, Heart, 
  Copy, Check, Plus, Edit3, Save, Trash2, Download
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import initialHymns from './hymns.json'

interface Hymn {
  id: number
  title: string
  solfa: string[]
}

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedHymn, setSelectedHymn] = useState<Hymn | null>(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [editHymn, setEditHymn] = useState<Hymn | null>(null)
  const [copied, setCopied] = useState(false)
  const [installPrompt, setInstallPrompt] = useState<any>(null)
  const [showInstallToast, setShowInstallToast] = useState(false)

  // Local Storage for Custom Hymns
  const [hymns, setHymns] = useState<Hymn[]>(() => {
    const saved = localStorage.getItem('solfa-custom-hymns')
    return saved ? JSON.parse(saved) : initialHymns
  })

  const [favorites, setFavorites] = useState<number[]>(() => {
    const saved = localStorage.getItem('solfa-favorites')
    return saved ? JSON.parse(saved) : []
  })
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500)
    
    // PWA Install Logic
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault()
      setInstallPrompt(e)
      // Show prompt after 10 seconds if not installed
      setTimeout(() => setShowInstallToast(true), 10000)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)

    return () => {
      clearTimeout(timer)
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstall = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') setInstallPrompt(null)
    setShowInstallToast(false)
  }

  const saveHymns = (newHymns: Hymn[]) => {
    setHymns(newHymns)
    localStorage.setItem('solfa-custom-hymns', JSON.stringify(newHymns))
  }

  const handleSaveHymn = () => {
    if (!editHymn) return
    let newHymns;
    if (editHymn.id === 0) { // New Hymn
      const newId = Math.max(...hymns.map(h => h.id), 0) + 1
      const actualNewHymn = { ...editHymn, id: newId }
      newHymns = [...hymns, actualNewHymn]
      setSelectedHymn(actualNewHymn)
    } else { // Edit existing
      newHymns = hymns.map(h => h.id === editHymn.id ? editHymn : h)
      setSelectedHymn(editHymn)
    }
    saveHymns(newHymns)
    setIsEditorOpen(false)
  }

  const handleDeleteHymn = (id: number) => {
    if (confirm('Are you sure you want to delete this hymn?')) {
      const newHymns = hymns.filter(h => h.id !== id)
      saveHymns(newHymns)
      setSelectedHymn(null)
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) { console.error(err) }
  }

  const toggleFavorite = (id: number) => {
    const newFavs = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id]
    setFavorites(newFavs)
    localStorage.setItem('solfa-favorites', JSON.stringify(newFavs))
  }

  const filteredHymns = useMemo(() => {
    return hymns.filter(h => {
      const matchSearch = h.title.toLowerCase().includes(searchQuery.toLowerCase())
      const matchFav = showFavoritesOnly ? favorites.includes(h.id) : true
      return matchSearch && matchFav
    })
  }, [searchQuery, showFavoritesOnly, favorites, hymns])

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-emerald-500/30 font-sans overflow-hidden flex flex-col md:flex-row">
      <AnimatePresence>
        {isLoading && (
          <motion.div 
            key="loader"
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-[100] bg-[#0f172a] flex flex-col items-center justify-center p-6 text-center"
          >
            <motion.div 
              animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-24 h-24 bg-emerald-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-emerald-500/20 mb-8"
            >
              <Music className="w-12 h-12 text-white" />
            </motion.div>
            <h1 className="text-3xl font-black tracking-tighter text-white mb-2">SOLFA<span className="text-emerald-500">PRO</span></h1>
            <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.5 }}
                className="h-full bg-emerald-500"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar - Fully Responsive */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-full md:w-80 bg-[#0f172a] border-r border-white/5 transform transition-transform duration-500 ease-in-out md:relative md:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-6">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500 rounded-lg shadow-lg shadow-emerald-500/20">
                  <Music className="w-5 h-5 text-white" />
                </div>
                <span className="font-black text-xl tracking-tighter text-white">SOLFAPRO</span>
              </div>
              <button onClick={() => setIsSidebarOpen(false)} className="md:hidden p-2 hover:bg-white/5 rounded-lg"><X /></button>
            </div>

            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Find a hymn..."
                className="w-full bg-white/5 border border-white/5 rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all ${showFavoritesOnly ? 'bg-red-500 border-red-500 text-white' : 'bg-white/5 border-white/5 text-slate-500'}`}
              >
                Favorites
              </button>
              <button 
                onClick={() => {
                  setEditHymn({ id: 0, title: '', solfa: [''] })
                  setIsEditorOpen(true)
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-900/20 flex items-center gap-2"
              >
                <Plus className="w-3 h-3" /> Add New
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 pb-8 space-y-1 custom-scrollbar">
            {filteredHymns.map((hymn) => (
              <button
                key={hymn.id}
                onClick={() => {
                  setSelectedHymn(hymn)
                  if (window.innerWidth < 768) setIsSidebarOpen(false)
                }}
                className={`w-full flex items-center justify-between p-4 rounded-xl transition-all group ${selectedHymn?.id === hymn.id ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'hover:bg-white/5 text-slate-400 border border-transparent'}`}
              >
                <div className="flex flex-col items-start truncate pr-4">
                  <span className="text-sm font-bold truncate w-full">{hymn.title}</span>
                  <span className="text-[10px] uppercase tracking-widest opacity-50 font-bold">Hymn #{hymn.id}</span>
                </div>
                <div className="flex items-center gap-2">
                  {favorites.includes(hymn.id) && <Heart className="w-3 h-3 fill-red-500 text-red-500" />}
                  <ChevronRight className={`w-4 h-4 transition-transform ${selectedHymn?.id === hymn.id ? 'translate-x-1' : 'opacity-0 group-hover:opacity-100'}`} />
                </div>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 h-screen overflow-y-auto bg-[#0a0f1d] flex flex-col relative custom-scrollbar">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-6 bg-[#0f172a] border-b border-white/5">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 bg-white/5 rounded-lg"><Menu className="w-5 h-5" /></button>
          <span className="font-black tracking-tighter text-white">SOLFAPRO</span>
          <button onClick={() => {
            setEditHymn({ id: 0, title: '', solfa: [''] })
            setIsEditorOpen(true)
          }} className="p-2 bg-emerald-500 text-white rounded-lg"><Plus className="w-5 h-5" /></button>
        </header>

        <div className="flex-1 p-6 md:p-12 lg:p-20 max-w-5xl mx-auto w-full">
          <AnimatePresence mode="wait">
            {selectedHymn ? (
              <motion.div
                key={selectedHymn.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-12"
              >
                <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between border-b border-white/5 pb-12">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-0.5 w-12 bg-emerald-500" />
                      <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">Tonic Solfa Notation</span>
                    </div>
                    <h2 className="text-4xl md:text-6xl font-black text-white leading-tight tracking-tighter">{selectedHymn.title}</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button 
                      onClick={() => {
                        setEditHymn(selectedHymn)
                        setIsEditorOpen(true)
                      }}
                      className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 flex items-center gap-2 text-xs font-bold"
                    >
                      <Edit3 className="w-4 h-4 text-emerald-500" /> Edit
                    </button>
                    <button 
                      onClick={() => copyToClipboard(selectedHymn.solfa.join('\n'))}
                      className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/5 flex items-center gap-2 text-xs font-bold"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />} {copied ? 'Copied' : 'Copy'}
                    </button>
                    <button 
                      onClick={() => toggleFavorite(selectedHymn.id)}
                      className={`p-3 rounded-xl border transition-all ${favorites.includes(selectedHymn.id) ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-white/5 border-white/5 text-slate-500 hover:text-white'}`}
                    >
                      <Heart className={`w-4 h-4 ${favorites.includes(selectedHymn.id) ? 'fill-red-500' : ''}`} />
                    </button>
                    <button 
                      onClick={() => handleDeleteHymn(selectedHymn.id)}
                      className="p-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-500 rounded-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="bg-[#0f172a] rounded-[2rem] p-8 md:p-16 border border-white/5 shadow-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl -mr-16 -mt-16 group-hover:bg-emerald-500/10 transition-all duration-700" />
                  <div className="space-y-10">
                    {selectedHymn.solfa.map((line, idx) => (
                      <div key={idx} className="flex flex-wrap gap-x-12 gap-y-6">
                        {line === "" ? <div className="w-full h-px bg-white/5 my-4" /> : line.split(' ').map((note, nIdx) => (
                          <span key={nIdx} className="font-mono text-xl md:text-3xl font-medium tracking-tighter hover:text-emerald-500 transition-colors cursor-default select-none lowercase">
                            {note}
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-center pt-20">
                  <div className="flex flex-col items-center gap-4 opacity-20">
                    <div className="w-1 h-12 bg-gradient-to-b from-emerald-500 to-transparent" />
                    <span className="text-[8px] font-black uppercase tracking-[1em]">Hymn #{selectedHymn.id}</span>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-20">
                <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-8 border border-white/5 rotate-3">
                  <Music className="w-10 h-10 text-emerald-500/50" />
                </div>
                <h3 className="text-2xl font-black text-white mb-2 tracking-tight">Select a Melody</h3>
                <p className="text-slate-500 max-w-xs leading-relaxed text-sm font-medium">Explore the collection of hymns and their accurate tonic solfa notations.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Editor Modal */}
      <AnimatePresence>
        {isEditorOpen && editHymn && (
          <motion.div 
            key="editor"
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-[#0a0f1d]/90 backdrop-blur-xl flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-[#0f172a] w-full max-w-2xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between">
                <h2 className="text-xl font-black text-white">{editHymn.id === 0 ? 'Add New Hymn' : 'Edit Hymn'}</h2>
                <button onClick={() => setIsEditorOpen(false)} className="p-2 hover:bg-white/5 rounded-lg"><X /></button>
              </div>
              <div className="p-8 space-y-6">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Hymn Title</label>
                  <input 
                    type="text" 
                    className="w-full bg-white/5 border border-white/5 rounded-xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    placeholder="Enter title..."
                    value={editHymn.title}
                    onChange={(e) => setEditHymn({...editHymn, title: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2 block">Tonic Solfa (Space separated notes, New line for verses)</label>
                  <textarea 
                    className="w-full h-64 bg-white/5 border border-white/5 rounded-xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono text-sm leading-relaxed"
                    placeholder="s d m d m..."
                    value={editHymn.solfa.join('\n')}
                    onChange={(e) => setEditHymn({...editHymn, solfa: e.target.value.split('\n')})}
                  />
                </div>
              </div>
              <div className="p-8 bg-white/5 flex gap-4">
                <button 
                  onClick={handleSaveHymn}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  <Save className="w-4 h-4" /> Save Changes
                </button>
                <button 
                  onClick={() => setIsEditorOpen(false)}
                  className="px-8 bg-white/5 hover:bg-white/10 text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PWA Install Notification */}
      <AnimatePresence>
        {showInstallToast && (
          <motion.div 
            key="install-toast"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 left-6 right-6 md:left-auto md:right-8 md:w-80 z-[300]"
          >
            <div className="bg-emerald-600 rounded-2xl p-6 shadow-2xl flex flex-col gap-4 border border-emerald-400/20">
              <div className="flex gap-4">
                <div className="p-2 bg-white/20 rounded-xl">
                  <Download className="text-white w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Install Solfa Pro</h4>
                  <p className="text-emerald-100 text-xs">Access hymns offline anytime!</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handleInstall}
                  className="flex-1 bg-white text-emerald-600 py-2 rounded-lg text-xs font-black uppercase tracking-wider"
                >
                  Install Now
                </button>
                <button 
                  onClick={() => setShowInstallToast(false)}
                  className="px-4 py-2 bg-emerald-700/50 text-white rounded-lg text-xs font-bold"
                >
                  Later
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.1); }
      `}</style>
    </div>
  )
}

export default App
