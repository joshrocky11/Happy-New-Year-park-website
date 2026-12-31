import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Camera, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Copy, Gamepad2, Heart,
  Image as ImageIcon, Keyboard, Maximize2, Minus, Music2, Plus, Settings2,
  Sparkles, Volume2, VolumeX, WandSparkles, X,
} from 'lucide-react'
import ParkWorld from './ParkWorld.jsx'

const NAV_ITEMS = [
  { name: 'Home', icon: Sparkles },
  { name: 'Explore', icon: Camera },
  { name: 'Photos', icon: ImageIcon },
  { name: 'Mini Game', icon: Gamepad2 },
  { name: 'Close Moments', icon: Camera },
]

const MOMENT_SEQUENCE = ['fountain', 'wishes', 'fireworks', 'couple']
const MOMENT_TITLES = {
  couple: 'Together by the fountain',
  fountain: 'A closer look at the fountain',
  wishes: 'Our wish for 2027',
  fireworks: 'Under the fireworks',
}
const PROMPT_STYLES = [
  { label: 'Casual Street Photo', value: 'candid street photograph, 50mm lens, natural daylight' },
  { label: 'Realistic Phone Selfie', value: 'front-camera phone selfie, natural indoor lighting, slight grain' },
  { label: 'Cinematic Movie Still', value: 'hyper-realistic film still, moody rim lighting, cinematic depth of field' },
]
const DEFAULT_PHOTOS = [
  `${import.meta.env.BASE_URL}photos/memory-01.jpg`,
  `${import.meta.env.BASE_URL}photos/memory-02.jpg`,
]

function useAmbientSound() {
  const contextRef = useRef(null)
  const nodesRef = useRef([])
  const [enabled, setEnabled] = useState(false)

  const ensureContext = useCallback(() => {
    if (!contextRef.current) {
      const Context = window.AudioContext || window.webkitAudioContext
      if (!Context) return null
      contextRef.current = new Context()
    }
    return contextRef.current
  }, [])

  const toggle = useCallback(async () => {
    if (enabled) {
      nodesRef.current.forEach((node) => {
        try { node.stop?.() } catch { /* already stopped */ }
        try { node.disconnect?.() } catch { /* disconnected */ }
      })
      nodesRef.current = []
      setEnabled(false)
      return
    }
    const context = ensureContext()
    if (!context) return
    await context.resume()
    const master = context.createGain()
    master.gain.value = 0.024
    master.connect(context.destination)
    const lowpass = context.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.value = 640
    lowpass.connect(master)
    const droneNotes = [55, 82.41, 110, 164.81]
    const oscillators = droneNotes.map((frequency, index) => {
      const osc = context.createOscillator()
      const layer = context.createGain()
      osc.type = 'sine'
      osc.frequency.value = frequency
      layer.gain.value = index === 0 ? 0.56 : 0.16
      osc.connect(layer)
      layer.connect(lowpass)
      osc.start()
      return osc
    })
    const lfo = context.createOscillator()
    const lfoGain = context.createGain()
    lfo.frequency.value = 0.055
    lfoGain.gain.value = 95
    lfo.connect(lfoGain)
    lfoGain.connect(lowpass.frequency)
    lfo.start()
    nodesRef.current = [...oscillators, lfo, lowpass, master]
    setEnabled(true)
  }, [enabled, ensureContext])

  const ping = useCallback((frequency = 620) => {
    const context = contextRef.current
    if (!enabled || !context) return
    const osc = context.createOscillator()
    const gain = context.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(frequency, context.currentTime)
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.35, context.currentTime + 0.12)
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.07, context.currentTime + 0.025)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.3)
    osc.connect(gain)
    gain.connect(context.destination)
    osc.start()
    osc.stop(context.currentTime + 0.32)
  }, [enabled])

  useEffect(() => () => {
    nodesRef.current.forEach((node) => { try { node.stop?.() } catch { /* stopped */ } })
    contextRef.current?.close()
  }, [])

  return { enabled, toggle, ping }
}

function LoadingScreen({ onDone }) {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const start = performance.now()
    let frame
    const update = (now) => {
      const value = Math.min(100, ((now - start) / 1650) * 100)
      setProgress(value)
      if (value < 100) frame = requestAnimationFrame(update)
      else window.setTimeout(onDone, 200)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [onDone])
  return (
    <motion.div className="loading-screen" exit={{ opacity: 0 }} transition={{ duration: 0.75 }}>
      <div className="loading-orbit"><div className="loading-planet" /><span className="loading-star star-a">✦</span><span className="loading-star star-b">✧</span></div>
      <div className="loading-kicker">A MIDNIGHT PARK · 2027</div>
      <h1>Preparing Your<br /><em>New Year World...</em></h1>
      <div className="load-track"><motion.div className="load-fill" style={{ width: `${progress}%` }} /></div>
      <div className="load-meta"><span>Waking up the stars</span><span>{Math.round(progress)}%</span></div>
    </motion.div>
  )
}

function ModalShell({ title, eyebrow, onClose, children, className = '' }) {
  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <motion.section className={`modal-card ${className}`} initial={{ y: 24, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 18, scale: 0.98 }} transition={{ type: 'spring', damping: 24, stiffness: 220 }}>
        <button className="icon-button modal-close" aria-label="Close" onClick={onClose}><X size={17} /></button>
        {eyebrow && <div className="modal-eyebrow">{eyebrow}</div>}
        <h2>{title}</h2>
        {children}
      </motion.section>
    </motion.div>
  )
}

function PhotoContent({ photoIndex, photoImages, uploadPhoto }) {
  const [viewerOpen, setViewerOpen] = useState(false)
  const label = `Photo ${String(photoIndex + 1).padStart(2, '0')}`
  const image = photoImages[photoIndex]
  return (
    <div className="photo-modal-content">
      <motion.div className={`photo-preview ${image ? 'has-image' : ''}`} layout onClick={() => image && setViewerOpen(true)}>
        {image ? <img src={image} alt={`Uploaded ${label}`} /> : <div className="photo-empty"><div className="empty-sun">✦</div><span>YOUR MEMORY<br />WILL LIVE HERE</span><small>Upload a photo to fill this frame</small></div>}
        {image && <button className="preview-expand" aria-label="Open photo viewer" onClick={(event) => { event.stopPropagation(); setViewerOpen(true) }}><Maximize2 size={16} /></button>}
      </motion.div>
      <div className="photo-detail-row">
        <div><span className="tiny-label">NORTH · SOUTH MEMORY WALL</span><h3>{label}</h3></div>
        <label className="button button-primary upload-button"><ImageIcon size={15} /> {image ? 'Change photo' : 'Upload photo'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => uploadPhoto(photoIndex, event.target.files?.[0])} /></label>
      </div>
      <p className="modal-note">JPG, PNG, or WEBP · Stored only in this browser session</p>
      {viewerOpen && image && <motion.div className="photo-viewer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setViewerOpen(false)}><button className="icon-button viewer-close" aria-label="Close photo viewer"><X size={18} /></button><motion.img src={image} alt={`Large view of ${label}`} initial={{ scale: 0.9 }} animate={{ scale: 1 }} /></motion.div>}
    </div>
  )
}

function GameContent({ score, seconds, gameRunning, onCollect, onRestart }) {
  const [starSpot, setStarSpot] = useState({ x: 52, y: 48 })
  const [round, setRound] = useState(0)
  const moveStar = () => {
    setRound((value) => value + 1)
    setStarSpot({ x: 9 + Math.random() * 80, y: 14 + Math.random() * 70 })
    onCollect()
  }
  return (
    <div className="game-content">
      <div className="game-score-row"><div><span className="tiny-label">YOUR SCORE</span><strong>{String(score).padStart(2, '0')}</strong></div><div className={`game-timer ${seconds < 8 ? 'urgent' : ''}`}><span className="tiny-label">TIME LEFT</span><strong>00:{String(seconds).padStart(2, '0')}</strong></div></div>
      <div className={`game-playfield ${!gameRunning ? 'game-over' : ''}`}>
        <div className="game-grid" />
        <div className="game-ambient-star ambient-one">✦</div><div className="game-ambient-star ambient-two">✧</div>
        {gameRunning ? <motion.button key={round} className="collect-star" style={{ left: `${starSpot.x}%`, top: `${starSpot.y}%` }} initial={{ scale: 0, rotate: -25 }} animate={{ scale: [0.7, 1.12, 1], rotate: 0 }} whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.75 }} onClick={moveStar} aria-label="Collect star">★</motion.button> : <div className="game-finished"><span>ROUND COMPLETE</span><strong>{score} <small>stars collected</small></strong></div>}
        {gameRunning && <span className="game-instruction">CLICK THE GLOWING STAR</span>}
      </div>
      {!gameRunning && <button className="button button-primary game-restart" onClick={onRestart}><Gamepad2 size={15} /> Play again</button>}
    </div>
  )
}

function PromptBuilder() {
  const [style, setStyle] = useState(PROMPT_STYLES[0].value)
  const [details, setDetails] = useState('')
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)

  const generate = () => {
    const extra = details.trim() ? ` Focus on keeping these details accurate: ${details.trim()}.` : ''
    setOutput(`Turn this Roblox avatar screenshot into a ${style}. Translate blocky game proportions into natural human anatomy, real fabric folds, and natural skin texture.${extra} No cartoon or plastic look.`)
    setCopied(false)
  }

  const copyPrompt = async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
    } catch {
      const temporary = document.createElement('textarea')
      temporary.value = output
      temporary.style.position = 'fixed'
      temporary.style.opacity = '0'
      document.body.appendChild(temporary)
      temporary.select()
      document.execCommand('copy')
      temporary.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="prompt-builder">
      <label className="prompt-field"><strong>Style</strong><select value={style} onChange={(event) => setStyle(event.target.value)}>{PROMPT_STYLES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      <label className="prompt-field"><strong>Outfit &amp; accessories <span>(optional)</span></strong><input value={details} onChange={(event) => setDetails(event.target.value)} placeholder="e.g., black hoodie, red headphones, white sneakers" /></label>
      <button className="button button-primary prompt-generate" onClick={generate}><WandSparkles size={15} /> Generate prompt</button>
      <textarea className="prompt-output" rows={5} readOnly value={output} placeholder="Your prompt will appear here..." />
      <button className="button prompt-copy" onClick={copyPrompt} disabled={!output}>{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? 'Copied' : 'Copy prompt'}</button>
    </div>
  )
}

function ModalContent({ modal, photoIndex, photoImages, uploadPhoto, close, gameProps, setQuality, quality, soundEnabled, toggleSound }) {
  if (modal?.type === 'photo') return <ModalShell title="Keep a little memory here" eyebrow={modal.index === 0 ? 'NORTH FRAME · 01' : 'SOUTH FRAME · 02'} onClose={close}><PhotoContent photoIndex={modal.index} photoImages={photoImages} uploadPhoto={uploadPhoto} /></ModalShell>
  if (modal?.type === 'photos') return <ModalShell title="Our photo frames" eyebrow="THE MEMORY WALL" onClose={close}><div className="photo-list">{[0, 1].map((index) => <button key={index} className="photo-list-item" onClick={() => { close(); window.setTimeout(() => window.dispatchEvent(new CustomEvent('open-park-photo', { detail: index })), 50) }}><span className={`photo-list-thumb ${photoImages[index] ? 'with-image' : ''}`}>{photoImages[index] ? <img src={photoImages[index]} alt="" /> : '✦'}</span><span><strong>Photo frame 0{index + 1}</strong><small>{photoImages[index] ? 'Your photo is in the park' : 'Ready for your photo'}</small></span><ChevronRight size={16} /></button>)}</div><p className="modal-note">Each frame faces the fountain from opposite sides of the park.</p></ModalShell>
  if (modal?.type === 'wishes') return <ModalShell title="A wish for our next chapter" eyebrow="FROM THE HEART · 2027" onClose={close} className="wish-modal"><div className="wish-heart"><Heart size={27} fill="currentColor" /></div><p className="wish-copy">Wishing Good Things in 2027</p><p className="wish-message">May every quiet hope find its way to you, every small moment turn golden, and may we keep finding our way back to each other.</p><div className="wish-signoff">With love, under the same stars <span>♥</span></div></ModalShell>
  if (modal?.type === 'characters') return <ModalShell title="Welcome to our little world" eyebrow="TWO EXPLORERS · ONE PARK" onClose={close}><div className="character-message"><div className="avatar-pair-icon"><span>☺</span><span>☺</span></div><p>Take a slow walk together, make a wish at the fountain, and leave a memory in the frames.</p><span className="message-signoff">Happy New Year, Chinnodu 🫂</span></div></ModalShell>
  if (modal?.type === 'game') return <ModalShell title="Catch the Stars!" eyebrow="MIDNIGHT ARCADE · WEST SIDE" onClose={close} className="game-modal"><GameContent {...gameProps} /></ModalShell>
  if (modal?.type === 'prompt') return <ModalShell title="Roblox to real-life" eyebrow="PROMPT BUILDER · MAKE A PORTRAIT" onClose={close}><PromptBuilder /></ModalShell>
  if (modal?.type === 'settings') return <ModalShell title="World settings" eyebrow="MAKE YOURSELF AT HOME" onClose={close}><div className="settings-list"><div className="setting-row"><div className="setting-icon"><Settings2 size={17} /></div><div><strong>Rendering quality</strong><small>Lower quality is smoother on older laptops</small></div><div className="segmented-control"><button className={quality === 'low' ? 'selected' : ''} onClick={() => setQuality('low')}>Lite</button><button className={quality === 'high' ? 'selected' : ''} onClick={() => setQuality('high')}>Full</button></div></div><div className="setting-row"><div className="setting-icon"><Music2 size={17} /></div><div><strong>Ambient sound</strong><small>A gentle, locally generated night tone</small></div><button className={`toggle-switch ${soundEnabled ? 'on' : ''}`} onClick={toggleSound} aria-label="Toggle ambient sound"><span /></button></div></div><div className="settings-footnote"><Keyboard size={14} /> WASD to walk · Space to jump · Drag to look around</div></ModalShell>
  return null
}

function App() {
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [photoImages, setPhotoImages] = useState(DEFAULT_PHOTOS)
  const [quality, setQuality] = useState('low')
  const [activeNav, setActiveNav] = useState('Home')
  const [score, setScore] = useState(0)
  const [seconds, setSeconds] = useState(30)
  const [gameRunning, setGameRunning] = useState(false)
  const [autoTour, setAutoTour] = useState(false)
  const [cameraShot, setCameraShot] = useState(null)
  const keysRef = useRef(new Set())
  const controlsRef = useRef(null)
  const cameraRef = useRef(null)
  const fileInputRef = useRef(null)
  const { enabled: soundEnabled, toggle: toggleSound, ping } = useAmbientSound()
  const [focus, setFocus] = useState([0, 1.25, 0])

  useEffect(() => {
    const down = (event) => {
      if (event.target instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(event.target.tagName)) return
      const code = event.code
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        if (modal) return
        event.preventDefault()
        keysRef.current.add(code)
      }
      if (code === 'Escape' && modal) setModal(null)
    }
    const up = (event) => keysRef.current.delete(event.code)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [modal])

  useEffect(() => {
    const onPhoto = (event) => setModal({ type: 'photo', index: event.detail })
    window.addEventListener('open-park-photo', onPhoto)
    return () => window.removeEventListener('open-park-photo', onPhoto)
  }, [])

  useEffect(() => {
    if (!gameRunning) return undefined
    const timer = window.setInterval(() => setSeconds((time) => {
      if (time <= 1) { window.clearInterval(timer); setGameRunning(false); return 0 }
      return time - 1
    }), 1000)
    return () => window.clearInterval(timer)
  }, [gameRunning])

  useEffect(() => {
    if (!autoTour) return undefined
    let next = 0
    const timer = window.setInterval(() => {
      setCameraShot(MOMENT_SEQUENCE[next % MOMENT_SEQUENCE.length])
      next += 1
    }, 4600)
    return () => window.clearInterval(timer)
  }, [autoTour])

  useEffect(() => () => photoImages.forEach((url) => url?.startsWith('blob:') && URL.revokeObjectURL(url)), [photoImages])

  const openGame = useCallback(() => {
    setAutoTour(false)
    setScore(0)
    setSeconds(30)
    setGameRunning(true)
    setModal({ type: 'game' })
    setCameraShot('arcade')
    setFocus([-2, 1, 0])
    setActiveNav('Mini Game')
    ping(740)
  }, [ping])

  const closeModal = () => {
    setModal(null)
    setGameRunning(false)
    setAutoTour(false)
    setCameraShot('wide')
    setFocus([0, 1.25, 0])
    setActiveNav('Home')
  }

  const uploadPhoto = (index, file) => {
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return
    setPhotoImages((current) => {
      const next = [...current]
      if (next[index]?.startsWith('blob:')) URL.revokeObjectURL(next[index])
      next[index] = URL.createObjectURL(file)
      return next
    })
    ping(790)
  }

  const navigate = (name) => {
    ping(560)
    setActiveNav(name)
    if (name === 'Home') { setModal(null); setGameRunning(false); setAutoTour(false); setCameraShot('wide'); setFocus([0, 1.25, 0]) }
    if (name === 'Explore') { setModal(null); setGameRunning(false); setAutoTour(false); setCameraShot('wide'); setFocus([0, 0.5, 0]) }
    if (name === 'Photos') { setAutoTour(false); setCameraShot('wide'); setModal({ type: 'photos' }) }
    if (name === 'Mini Game') openGame()
    if (name === 'Close Moments') {
      if (autoTour) {
        setAutoTour(false)
        setCameraShot('wide')
        setFocus([0, 1.25, 0])
        setActiveNav('Home')
      } else {
        setModal(null)
        setGameRunning(false)
        setAutoTour(true)
        setCameraShot('couple')
      }
    }
    if (name === 'Prompt Builder') {
      setAutoTour(false)
      setCameraShot('wide')
      setFocus([0, 1.25, 0])
      setModal({ type: 'prompt' })
    }
  }

  const zoom = (factor) => {
    if (!cameraRef.current || !controlsRef.current) return
    const camera = cameraRef.current
    const target = controlsRef.current.target
    camera.position.sub(target).multiplyScalar(factor).add(target)
    controlsRef.current.update()
  }

  const setKey = (code, value) => {
    if (value) keysRef.current.add(code)
    else keysRef.current.delete(code)
  }

  const gameProps = {
    score,
    seconds,
    gameRunning,
    onCollect: () => { setScore((value) => value + 1); ping(880 + Math.random() * 200) },
    onRestart: () => { setScore(0); setSeconds(30); setGameRunning(true) },
  }

  return (
    <main className="park-app">
      <div className="world-canvas">
        <Canvas shadows dpr={quality === 'low' ? [1, 1.25] : [1, 1.65]} camera={{ position: [12, 10, -12], fov: 48, near: 0.1, far: 120 }} gl={{ antialias: quality === 'high', powerPreference: 'low-power', alpha: false }} onCreated={({ camera }) => { cameraRef.current = camera }}>
          <Suspense fallback={null}>
            <ParkWorld keysRef={keysRef} onPhoto={(index) => { setAutoTour(false); setCameraShot(index === 0 ? 'photoNorth' : 'photoSouth'); setModal({ type: 'photo', index }); setFocus([0, 1, index === 0 ? -4 : 4]); setActiveNav('Photos') }} onWishes={() => { setAutoTour(false); setCameraShot('wishes'); setModal({ type: 'wishes' }); setFocus([3, 1, 0]); ping(680) }} onGame={openGame} onCharacters={() => { setAutoTour(false); setCameraShot('characters'); setModal({ type: 'characters' }); ping(720) }} photoImages={photoImages} quality={quality} focus={focus} cameraShot={cameraShot} controlsRef={controlsRef} />
          </Suspense>
        </Canvas>
      </div>

      <div className="vignette" />
      <header className="topbar">
        <button className="brand" onClick={() => navigate('Home')} aria-label="Go to home"><span className="brand-mark"><Sparkles size={17} /></span><span><strong>MIDNIGHT</strong><small>PARK · 2027</small></span></button>
        <nav className="main-nav" aria-label="Main navigation">
          {NAV_ITEMS.map(({ name, icon: Icon }) => <button key={name} className={`nav-link ${activeNav === name ? 'active' : ''}`} onClick={() => navigate(name)}><Icon size={14} /><span>{name}</span></button>)}
        </nav>
        <div className="top-actions">
          <button className={`sound-pill ${soundEnabled ? 'playing' : ''}`} onClick={() => { toggleSound(); ping(630) }}><span className="sound-icon">{soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}</span><span>{soundEnabled ? 'Sound on' : 'Sound off'}</span><i className="sound-dot" /></button>
          <button className="icon-button prompt-entry" aria-label="Roblox to real-life prompt builder" title="Prompt builder" onClick={() => navigate('Prompt Builder')}><WandSparkles size={16} /></button>
          <button className="icon-button settings-button" aria-label="Settings" onClick={() => setModal({ type: 'settings' })}><Settings2 size={17} /></button>
        </div>
      </header>

      <div className="welcome-mark"><span className="live-dot" /> THE WORLD IS YOURS TONIGHT</div>
      <div className="scene-caption"><div className="caption-line" /><span>01 / 04</span><strong>THE FOUNTAIN</strong><small>THE HEART OF OUR LITTLE WORLD</small></div>
      <div className="date-card"><span>DEC</span><strong>31</strong><i /> <span>WELCOME<br />2027</span></div>
      <AnimatePresence>{autoTour && <motion.div className="moment-caption" key={cameraShot} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}><span><Camera size={13} /> CLOSE MOMENTS</span><strong>{MOMENT_TITLES[cameraShot] || 'A quiet moment together'}</strong><small>CAMERA GLIDES AUTOMATICALLY · CLICK CLOSE MOMENTS TO STOP</small></motion.div>}</AnimatePresence>

      <div className="interaction-hint"><span className="hint-key">W</span><span className="hint-key">A</span><span className="hint-key">S</span><span className="hint-key">D</span><span>to walk</span><span className="hint-separator" /><span className="hint-key wide">SPACE</span><span>to jump</span><span className="hint-separator" /><span>drag to look</span></div>

      <div className="zoom-control"><button aria-label="Zoom in" onClick={() => zoom(0.82)}><Plus size={15} /></button><span><Maximize2 size={13} /></span><button aria-label="Zoom out" onClick={() => zoom(1.22)}><Minus size={15} /></button></div>
      <div className="mobile-pad" aria-label="Touch movement controls">
        <button onTouchStart={() => setKey('KeyW', true)} onTouchEnd={() => setKey('KeyW', false)} onPointerDown={() => setKey('KeyW', true)} onPointerUp={() => setKey('KeyW', false)} aria-label="Forward"><ChevronUp size={17} /></button>
        <div><button onTouchStart={() => setKey('KeyA', true)} onTouchEnd={() => setKey('KeyA', false)} onPointerDown={() => setKey('KeyA', true)} onPointerUp={() => setKey('KeyA', false)} aria-label="Left"><ChevronLeft size={17} /></button><button onTouchStart={() => setKey('KeyS', true)} onTouchEnd={() => setKey('KeyS', false)} onPointerDown={() => setKey('KeyS', true)} onPointerUp={() => setKey('KeyS', false)} aria-label="Back"><ChevronDown size={17} /></button><button onTouchStart={() => setKey('KeyD', true)} onTouchEnd={() => setKey('KeyD', false)} onPointerDown={() => setKey('KeyD', true)} onPointerUp={() => setKey('KeyD', false)} aria-label="Right"><ChevronRight size={17} /></button></div>
      </div>
      <button className="jump-button" onTouchStart={() => setKey('Space', true)} onPointerDown={() => setKey('Space', true)} aria-label="Jump">JUMP</button>

      <div className="bottom-note"><span className="note-spark">✦</span><span>Make a wish.<br /><em>Stay a little longer.</em></span></div>
      <div className="footer-signature"><span>MADE OF</span><Heart size={12} fill="currentColor" /><span>AND STARLIGHT</span></div>

      <AnimatePresence>{loading && <LoadingScreen onDone={() => setLoading(false)} />}</AnimatePresence>
      <AnimatePresence>
        {modal && <ModalContent modal={modal} photoIndex={modal.index || 0} photoImages={photoImages} uploadPhoto={uploadPhoto} close={closeModal} gameProps={gameProps} setQuality={setQuality} quality={quality} soundEnabled={soundEnabled} toggleSound={toggleSound} />}
      </AnimatePresence>
    </main>
  )
}

export default App
