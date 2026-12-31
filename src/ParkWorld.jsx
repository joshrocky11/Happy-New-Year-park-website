import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Html, OrbitControls, Stars } from '@react-three/drei'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const COLORS = {
  blue: '#38bdf8',
  electric: '#008cff',
  lilac: '#a78bfa',
  white: '#f8fafc',
}

function Ground() {
  const paving = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const context = canvas.getContext('2d')
    context.fillStyle = '#102031'
    context.fillRect(0, 0, 512, 512)
    for (let row = 0; row < 8; row++) {
      for (let column = 0; column < 8; column++) {
        const shade = 13 + ((row * 11 + column * 7) % 12)
        context.fillStyle = `rgb(${shade}, ${shade + 15}, ${shade + 25})`
        context.fillRect(column * 64 + 2, row * 64 + 2, 60, 60)
        context.strokeStyle = 'rgba(116, 164, 194, 0.24)'
        context.lineWidth = 2
        context.strokeRect(column * 64 + 2, row * 64 + 2, 60, 60)
        context.fillStyle = 'rgba(154, 208, 235, 0.11)'
        context.fillRect(column * 64 + 8, row * 64 + 7, 22 + ((row + column) % 3) * 10, 2)
      }
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(3, 3)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }, [])
  useEffect(() => () => paving.dispose(), [paving])

  return (
    <group>
      <mesh receiveShadow position={[0, -0.18, 0]}>
        <cylinderGeometry args={[20.7, 21.1, 0.36, 96]} />
        <meshStandardMaterial color="#091423" metalness={0.3} roughness={0.36} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <circleGeometry args={[20.66, 96]} />
        <meshStandardMaterial map={paving} color="#a6bfd0" metalness={0.47} roughness={0.22} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
        <ringGeometry args={[8.35, 9.45, 112]} />
        <meshStandardMaterial color="#12273a" metalness={0.42} roughness={0.25} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.052, 0]}>
        <ringGeometry args={[8.22, 8.32, 112]} />
        <meshBasicMaterial color="#0b9de8" transparent opacity={0.82} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.052, 0]}>
        <ringGeometry args={[9.47, 9.58, 112]} />
        <meshBasicMaterial color="#0b9de8" transparent opacity={0.58} />
      </mesh>
      {[
        { x: 0, z: -9.5, sx: 1.5, sz: 4.3 },
        { x: 0, z: 9.5, sx: 1.5, sz: 4.3 },
        { x: 9.5, z: 0, sx: 4.3, sz: 1.5 },
        { x: -9.5, z: 0, sx: 4.3, sz: 1.5 },
      ].map((path) => (
        <mesh key={`${path.x}-${path.z}`} rotation={[-Math.PI / 2, 0, 0]} position={[path.x, 0.046, path.z]}>
          <planeGeometry args={[path.sx, path.sz]} />
          <meshStandardMaterial color="#112335" metalness={0.24} roughness={0.28} />
        </mesh>
      ))}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 19.75, 0.045, Math.sin(a) * 19.75]}>
            <cylinderGeometry args={[0.42, 0.46, 0.1, 16]} />
            <meshStandardMaterial color="#193246" metalness={0.4} roughness={0.32} />
          </mesh>
        )
      })}
    </group>
  )
}

function Fountain() {
  const water = useRef()
  const spray = useRef()
  const bubbles = useMemo(() => {
    const values = new Float32Array(220 * 3)
    for (let i = 0; i < 220; i++) {
      const a = Math.random() * Math.PI * 2
      const r = 0.4 + Math.random() * 2.3
      values[i * 3] = Math.cos(a) * r
      values[i * 3 + 1] = 0.55 + Math.random() * 1.1
      values[i * 3 + 2] = Math.sin(a) * r
    }
    return values
  }, [])

  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    if (water.current) water.current.rotation.y = time * 0.12
    if (spray.current) {
      const attr = spray.current.geometry.attributes.position
      for (let i = 0; i < 220; i++) {
        const phase = (time * 0.52 + i * 0.067) % 1
        const y = 0.5 + phase * 1.2
        const r = 0.35 + ((i * 37) % 100) / 100 * 2.25
        const a = i * 2.399 + time * 0.16
        attr.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r)
      }
      attr.needsUpdate = true
      if (spray.current.material) spray.current.material.opacity = 0.38 + Math.sin(time * 1.5) * 0.08
    }
    if (water.current) water.current.children.forEach((child, i) => {
      if (child.material?.emissiveIntensity !== undefined) child.material.emissiveIntensity = 0.6 + Math.sin(time * 1.4 + i) * 0.15
    })
  })

  return (
    <group>
      <mesh position={[0, 0.22, 0]} receiveShadow>
        <cylinderGeometry args={[3.05, 3.2, 0.45, 80]} />
        <meshStandardMaterial color="#23374b" metalness={0.56} roughness={0.27} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.47, 0]}>
        <torusGeometry args={[2.88, 0.18, 14, 80]} />
        <meshStandardMaterial color="#8193a7" metalness={0.62} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[2.72, 2.76, 0.08, 80]} />
        <meshPhysicalMaterial color="#087db7" metalness={0.65} roughness={0.12} transparent opacity={0.83} clearcoat={1} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[1.78, 1.95, 0.42, 64]} />
        <meshStandardMaterial color="#263c50" metalness={0.48} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.94, 0]}>
        <cylinderGeometry args={[1.55, 1.62, 0.07, 64]} />
        <meshPhysicalMaterial color="#119bd2" metalness={0.4} roughness={0.1} transparent opacity={0.78} clearcoat={1} />
      </mesh>
      <mesh position={[0, 1.11, 0]}>
        <cylinderGeometry args={[0.95, 1.1, 0.34, 56]} />
        <meshStandardMaterial color="#5e7188" metalness={0.55} roughness={0.23} />
      </mesh>
      <mesh ref={water} position={[0, 1.29, 0]}>
        <torusGeometry args={[0.77, 0.12, 16, 64]} />
        <meshStandardMaterial color="#56d5ff" emissive="#008cff" emissiveIntensity={0.7} metalness={0.5} roughness={0.18} />
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.68, 0.68, 0.04, 48]} />
          <meshStandardMaterial color="#11b8ef" emissive="#008cff" emissiveIntensity={0.72} transparent opacity={0.76} />
        </mesh>
      </mesh>
      <mesh position={[0, 1.68, 0]}>
        <cylinderGeometry args={[0.24, 0.36, 0.45, 20]} />
        <meshStandardMaterial color="#7294ae" metalness={0.48} roughness={0.23} />
      </mesh>
      <mesh position={[0, 1.96, 0]}>
        <sphereGeometry args={[0.19, 16, 12]} />
        <meshStandardMaterial color="#9beaff" emissive="#38bdf8" emissiveIntensity={2.2} />
      </mesh>
      <points ref={spray}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[bubbles, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#a8edff" size={0.055} transparent opacity={0.4} sizeAttenuation />
      </points>
      <pointLight position={[0, 0.95, 0]} color="#00aaff" intensity={2.5} distance={6} />
      <FountainJets />
    </group>
  )
}

function FountainJets() {
  const curves = useMemo(() => Array.from({ length: 8 }, (_, index) => {
    const angle = (index / 8) * Math.PI * 2
    const start = new THREE.Vector3(Math.cos(angle) * 0.55, 1.3, Math.sin(angle) * 0.55)
    const crest = new THREE.Vector3(Math.cos(angle) * 1.35, 5.1 + (index % 2) * 0.4, Math.sin(angle) * 1.35)
    const end = new THREE.Vector3(Math.cos(angle) * 2.55, 0.65, Math.sin(angle) * 2.55)
    return new THREE.QuadraticBezierCurve3(start, crest, end)
  }), [])
  const waterMaterials = useRef([])

  useFrame(({ clock }) => {
    waterMaterials.current.forEach((material, index) => {
      if (material) material.opacity = 0.48 + Math.sin(clock.elapsedTime * 2.2 + index * 0.8) * 0.1
    })
  })

  return <group>{curves.map((curve, index) => <mesh key={index}><tubeGeometry args={[curve, 30, 0.045, 6, false]} /><meshStandardMaterial ref={(material) => { waterMaterials.current[index] = material }} color="#c5f5ff" emissive="#159dff" emissiveIntensity={0.85} metalness={0.23} roughness={0.12} transparent opacity={0.5} depthWrite={false} /></mesh>)}</group>
}

function NeonSign() {
  return (
    <Html position={[0, 5.05, 0]} center distanceFactor={11}>
      <div className="world-neon-sign">
        <div>Happy New Year - 2027</div>
        <span>Chinnodu 🫂</span>
      </div>
    </Html>
  )
}

function LoadedImage({ url }) {
  const texture = useLoader(THREE.TextureLoader, url)
  useEffect(() => { texture.colorSpace = THREE.SRGBColorSpace }, [texture])
  return <meshBasicMaterial map={texture} side={THREE.DoubleSide} toneMapped={false} />
}

function PhotoFrame({ position, rotation, label, image, onSelect }) {
  const width = 2.8
  const height = 4.35
  const centerY = 0.3 + height / 2
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[3.5, 0.24, 0.52]} />
        <meshStandardMaterial color="#172032" metalness={0.46} roughness={0.25} />
      </mesh>
      <mesh position={[0, centerY, -0.12]}>
        <boxGeometry args={[width + 0.45, height + 0.48, 0.26]} />
        <meshStandardMaterial color="#1b2333" metalness={0.55} roughness={0.2} emissive="#723b16" emissiveIntensity={0.24} />
      </mesh>
      <mesh position={[0, centerY, 0.04]} onClick={(event) => { event.stopPropagation(); onSelect() }}>
        <planeGeometry args={[width, height]} />
        {image ? <Suspense fallback={<meshBasicMaterial color="#17405b" side={THREE.DoubleSide} />}><LoadedImage url={image} /></Suspense> : <meshBasicMaterial color="#0b1a2a" side={THREE.DoubleSide} />}
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * (width / 2 + 0.2), centerY, 0.18]}>
            <boxGeometry args={[0.16, height + 0.52, 0.23]} />
            <meshStandardMaterial color="#f7ba65" emissive="#ff9b35" emissiveIntensity={1.18} metalness={0.58} roughness={0.2} />
          </mesh>
          <mesh position={[side * (width / 2 - 0.12), centerY, 0.09]}>
            <boxGeometry args={[0.05, height + 0.35, 0.1]} />
            <meshBasicMaterial color="#ffe0a0" />
          </mesh>
        </group>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0, centerY + side * (height / 2 + 0.2), 0.18]}>
          <boxGeometry args={[width + 0.54, 0.16, 0.23]} />
          <meshStandardMaterial color="#f7ba65" emissive="#ff9b35" emissiveIntensity={1.18} metalness={0.58} roughness={0.2} />
        </mesh>
      ))}
      {!image && (
        <group position={[0, centerY, 0.08]}>
          <mesh position={[0, 0.19, 0.02]}>
            <circleGeometry args={[0.48, 32]} />
            <meshBasicMaterial color="#16446a" />
          </mesh>
          <mesh position={[0, 0.2, 0.05]}>
            <octahedronGeometry args={[0.18, 0]} />
            <meshBasicMaterial color="#83dcff" />
          </mesh>
          <mesh position={[0, -0.73, 0.04]}>
            <boxGeometry args={[2.45, 0.035, 0.02]} />
            <meshBasicMaterial color="#3684a9" />
          </mesh>
          <mesh position={[0, -1.03, 0.04]}>
            <boxGeometry args={[1.35, 0.025, 0.02]} />
            <meshBasicMaterial color="#245b79" />
          </mesh>
        </group>
      )}
      <Html position={[0, centerY + height / 2 + 0.34, 0.2]} center distanceFactor={12}>
        <div className="world-object-label"><span>{label}</span><small>{image ? 'CLICK TO VIEW' : 'YOUR PHOTO HERE'}</small></div>
      </Html>
      <Html position={[0, 0.42, 0.24]} center distanceFactor={10}>
        <div className="world-photo-action">◉ &nbsp; VIEW PHOTO</div>
      </Html>
      <mesh position={[0, centerY, 0.21]} onClick={(event) => { event.stopPropagation(); onSelect() }}>
        <planeGeometry args={[width + 0.35, height + 0.38]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

function WishBanner({ onSelect }) {
  return (
    <group position={[11.2, 0, 0]} rotation={[0, -Math.PI / 2, 0]} onClick={(event) => { event.stopPropagation(); onSelect() }}>
      <mesh position={[0, 1.8, -0.1]}>
        <boxGeometry args={[5.2, 3.35, 0.35]} />
        <meshStandardMaterial color="#071426" metalness={0.35} roughness={0.3} emissive="#08213a" emissiveIntensity={0.65} />
      </mesh>
      <mesh position={[0, 1.8, 0.11]}>
        <boxGeometry args={[5.02, 3.17, 0.1]} />
        <meshStandardMaterial color="#081a30" metalness={0.26} roughness={0.33} />
      </mesh>
      {[[-2.56, 0], [2.56, 0]].map(([x], i) => <mesh key={i} position={[x, 1.8, 0.17]}><boxGeometry args={[0.11, 3.37, 0.13]} /><meshStandardMaterial color="#59d2ff" emissive="#008cff" emissiveIntensity={1.4} /></mesh>)}
      {[-1, 1].map((side) => <mesh key={side} position={[0, 1.8 + side * 1.63, 0.17]}><boxGeometry args={[5.15, 0.11, 0.13]} /><meshStandardMaterial color="#59d2ff" emissive="#008cff" emissiveIntensity={1.4} /></mesh>)}
      <mesh position={[-2.9, 0.1, -0.08]}><cylinderGeometry args={[0.1, 0.13, 3.2, 12]} /><meshStandardMaterial color="#8aa6bb" metalness={0.5} roughness={0.28} /></mesh>
      <mesh position={[2.9, 0.1, -0.08]}><cylinderGeometry args={[0.1, 0.13, 3.2, 12]} /><meshStandardMaterial color="#8aa6bb" metalness={0.5} roughness={0.28} /></mesh>
      <Html position={[0, 1.93, 0.24]} center distanceFactor={10}>
        <div className="world-wish-banner"><span>✦ &nbsp; A LITTLE WISH &nbsp; ✦</span><strong>Wishing Good<br />Things in 2027</strong><i>♥</i></div>
      </Html>
      <mesh position={[0, 1.8, 0.22]}>
        <planeGeometry args={[5.1, 3.3]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <pointLight position={[0, 2, 1.5]} color="#168dff" intensity={1.8} distance={6} />
    </group>
  )
}

function ArcadeBooth({ onSelect }) {
  return (
    <group position={[-11.3, 0, 0]} rotation={[0, Math.PI / 2, 0]} onClick={(event) => { event.stopPropagation(); onSelect() }}>
      <mesh position={[0, 1.55, 0]}>
        <boxGeometry args={[4.4, 3.05, 2.05]} />
        <meshStandardMaterial color="#12192b" metalness={0.34} roughness={0.25} emissive="#10133a" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 3.18, 0]}>
        <boxGeometry args={[4.8, 0.3, 2.38]} />
        <meshStandardMaterial color="#17253c" metalness={0.46} roughness={0.23} emissive="#164776" emissiveIntensity={0.5} />
      </mesh>
      {[-1, 1].map((side) => <mesh key={side} position={[side * 2.14, 1.55, 1.05]}><boxGeometry args={[0.12, 3.05, 0.12]} /><meshStandardMaterial color="#49caff" emissive="#008cff" emissiveIntensity={1.9} /></mesh>)}
      <mesh position={[0, 1.75, 1.08]}>
        <planeGeometry args={[3.45, 1.82]} />
        <meshBasicMaterial color="#071426" />
      </mesh>
      <Html position={[0, 1.84, 1.12]} center distanceFactor={9}>
        <div className="world-arcade-screen"><span>★</span><strong>Catch the Stars!</strong><small>ENTER THE GAME</small></div>
      </Html>
      <mesh position={[0, 1.75, 1.15]}>
        <planeGeometry args={[3.55, 1.95]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.43, 1.04]}>
        <boxGeometry args={[3.25, 0.42, 0.34]} />
        <meshStandardMaterial color="#23324b" metalness={0.38} roughness={0.24} />
      </mesh>
      <mesh position={[-0.8, 0.75, 1.18]}>
        <cylinderGeometry args={[0.12, 0.12, 0.1, 18]} />
        <meshStandardMaterial color="#38bdf8" emissive="#008cff" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[0.85, 0.74, 1.18]}>
        <sphereGeometry args={[0.1, 16, 12]} />
        <meshStandardMaterial color="#a78bfa" emissive="#8b5cf6" emissiveIntensity={1.2} />
      </mesh>
      <pointLight position={[0, 2.3, 1.4]} color="#3668ff" intensity={1.3} distance={7} />
    </group>
  )
}

function Limb({ position, color, length = 0.55 }) {
  return <group position={position}><mesh position={[0, -length / 2, 0]} castShadow><boxGeometry args={[0.19, length, 0.2]} /><meshStandardMaterial color={color} roughness={0.58} /></mesh></group>
}

function Avatar({ kind, x, walkRef, onSelect }) {
  const leftArm = useRef()
  const rightArm = useRef()
  const leftLeg = useRef()
  const rightLeg = useRef()
  const isGirl = kind === 'girl'
  const shirt = isGirl ? '#262630' : '#171f2a'
  const pants = isGirl ? '#526982' : '#151a22'
  const skin = isGirl ? '#f2c5ac' : '#d9a681'

  useFrame(({ clock }) => {
    const swing = Math.sin(clock.elapsedTime * 7) * (walkRef.current ? 0.34 : 0.025)
    if (leftArm.current) leftArm.current.rotation.x = isGirl ? 0 : swing
    if (rightArm.current) rightArm.current.rotation.x = isGirl ? -swing : 0
    if (leftLeg.current) leftLeg.current.rotation.x = -swing
    if (rightLeg.current) rightLeg.current.rotation.x = swing
  })

  return (
    <group position={[x, 0, 0]} onClick={(event) => { event.stopPropagation(); onSelect() }}>
      <mesh position={[0, 1.47, 0]} castShadow><boxGeometry args={[0.52, 0.62, 0.32]} /><meshStandardMaterial color={shirt} roughness={0.62} /></mesh>
      <mesh position={[0, 1.08, 0]} castShadow><boxGeometry args={[0.45, 0.19, 0.3]} /><meshStandardMaterial color={pants} roughness={0.58} /></mesh>
      <mesh position={[0, 1.98, 0]} castShadow><boxGeometry args={[0.42, 0.44, 0.39]} /><meshStandardMaterial color={skin} roughness={0.62} /></mesh>
      <mesh position={[0, 2.22, 0]} castShadow><boxGeometry args={[0.45, 0.12, 0.42]} /><meshStandardMaterial color={isGirl ? '#4b2459' : '#263347'} roughness={0.8} /></mesh>
      {isGirl && <mesh position={[0, 1.76, -0.12]} castShadow><boxGeometry args={[0.49, 0.48, 0.26]} /><meshStandardMaterial color="#17151c" roughness={0.75} /></mesh>}
      {!isGirl && <group position={[0, 1.48, -0.17]}><mesh position={[0, -0.06, 0]}><boxGeometry args={[0.28, 0.035, 0.018]} /><meshStandardMaterial color="#e8e0f0" emissive="#c1b6d5" emissiveIntensity={0.18} /></mesh>{[-0.11, 0, 0.11].map((x, index) => <mesh key={index} position={[x, index === 1 ? 0.035 : 0.005, 0]}><boxGeometry args={[0.035, index === 1 ? 0.19 : 0.13, 0.018]} /><meshStandardMaterial color="#e8e0f0" emissive="#c1b6d5" emissiveIntensity={0.18} /></mesh>)}</group>}
      {isGirl && <group position={[0, 2.2, -0.3]}><mesh position={[-0.09, 0, 0]} scale={[1.2, 0.68, 0.45]}><sphereGeometry args={[0.1, 12, 8]} /><meshStandardMaterial color="#f3dce7" roughness={0.56} /></mesh><mesh position={[0.09, 0, 0]} scale={[1.2, 0.68, 0.45]}><sphereGeometry args={[0.1, 12, 8]} /><meshStandardMaterial color="#f3dce7" roughness={0.56} /></mesh><mesh><sphereGeometry args={[0.055, 10, 8]} /><meshStandardMaterial color="#fff1f7" roughness={0.5} /></mesh></group>}
      <mesh position={[-0.095, 2.02, 0.205]}><sphereGeometry args={[0.026, 8, 8]} /><meshBasicMaterial color="#152333" /></mesh>
      <mesh position={[0.095, 2.02, 0.205]}><sphereGeometry args={[0.026, 8, 8]} /><meshBasicMaterial color="#152333" /></mesh>
      <mesh position={[0, 1.03, 0.09]} castShadow><boxGeometry args={[0.25, 0.12, 0.43]} /><meshStandardMaterial color="#e5eaf1" roughness={0.7} /></mesh>
      <group ref={leftArm} position={[-0.32, 1.72, 0]}>
        <mesh position={[-0.12, -0.17, 0]} castShadow><boxGeometry args={[0.2, 0.43, 0.21]} /><meshStandardMaterial color={shirt} roughness={0.62} /></mesh>
        <mesh position={[-0.13, -0.39, 0]}><boxGeometry args={[0.17, 0.14, 0.17]} /><meshStandardMaterial color={skin} roughness={0.62} /></mesh>
      </group>
      <group ref={rightArm} position={[0.32, 1.72, 0]}>
        <mesh position={[0.12, -0.17, 0]} castShadow><boxGeometry args={[0.2, 0.43, 0.21]} /><meshStandardMaterial color={shirt} roughness={0.62} /></mesh>
        <mesh position={[0.13, -0.39, 0]}><boxGeometry args={[0.17, 0.14, 0.17]} /><meshStandardMaterial color={skin} roughness={0.62} /></mesh>
      </group>
      <group ref={leftLeg} position={[-0.15, 0.99, 0]}><Limb color={pants} length={0.58} /></group>
      <group ref={rightLeg} position={[0.15, 0.99, 0]}><Limb color={pants} length={0.58} /></group>
    </group>
  )
}

function WalkingPair({ keysRef, onSelect }) {
  const root = useRef()
  const velocity = useRef(new THREE.Vector3())
  const jump = useRef(0)
  const vertical = useRef(0)
  const direction = useRef(-Math.PI / 4)
  const moving = useRef(false)

  useFrame((_, delta) => {
    if (!root.current) return
    const keys = keysRef.current
    const d = Math.min(delta, 0.05)
    const forward = Number(keys.has('KeyW') || keys.has('ArrowUp')) - Number(keys.has('KeyS') || keys.has('ArrowDown'))
    const side = Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft'))
    const active = forward !== 0 || side !== 0
    moving.current = active
    const targetSpeed = active ? 4.1 : 0
    const heading = direction.current
    const v = new THREE.Vector3(side * Math.cos(heading) + forward * Math.sin(heading), 0, forward * Math.cos(heading) - side * Math.sin(heading))
    if (v.lengthSq()) v.normalize().multiplyScalar(targetSpeed)
    velocity.current.lerp(v, 1 - Math.exp(-9 * d))
    root.current.position.x += velocity.current.x * d
    root.current.position.z += velocity.current.z * d
    const r = Math.hypot(root.current.position.x, root.current.position.z)
    if (r > 7.3) {
      root.current.position.x *= 7.3 / r
      root.current.position.z *= 7.3 / r
    }
    if (active) direction.current = Math.atan2(velocity.current.x, velocity.current.z)
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, direction.current, 7, d)
    if (keys.has('Space') && root.current.position.y <= 0.01) {
      keys.delete('Space')
      vertical.current = 5
    }
    vertical.current -= 13 * d
    jump.current = Math.max(0, jump.current + vertical.current * d)
    if (jump.current <= 0) { jump.current = 0; vertical.current = 0 }
    root.current.position.y = jump.current + (active ? Math.abs(Math.sin(performance.now() / 105)) * 0.035 : 0)
  })

  return (
    <group ref={root} position={[0, 0, -5.1]}>
      <Avatar kind="boy" x={-0.6} walkRef={moving} onSelect={onSelect} />
      <Avatar kind="girl" x={0.6} walkRef={moving} onSelect={onSelect} />
      <mesh position={[0, 1.37, 0]}><sphereGeometry args={[0.13, 12, 10]} /><meshStandardMaterial color="#f4cfac" emissive="#9a6035" emissiveIntensity={0.13} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <circleGeometry args={[1.05, 32]} />
        <meshBasicMaterial color="#1e88b5" transparent opacity={0.13} />
      </mesh>
    </group>
  )
}

function Tree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1, 0]} castShadow><cylinderGeometry args={[0.19, 0.29, 2, 9]} /><meshStandardMaterial color="#302f3c" roughness={0.9} /></mesh>
      <mesh position={[0, 2.15, 0]} castShadow><coneGeometry args={[1.2, 2.1, 8]} /><meshStandardMaterial color="#123f4a" roughness={0.8} /></mesh>
      <mesh position={[0, 3.05, 0]} castShadow><coneGeometry args={[0.85, 1.65, 8]} /><meshStandardMaterial color="#165467" roughness={0.78} /></mesh>
      <mesh position={[0.08, 3.85, 0]} castShadow><coneGeometry args={[0.49, 1.15, 8]} /><meshStandardMaterial color="#1b7183" roughness={0.74} emissive="#092c44" emissiveIntensity={0.22} /></mesh>
    </group>
  )
}

function FlowerBed({ position, rotation = 0, color = '#7bbcff' }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[-0.52, -0.26, 0, 0.26, 0.52].map((x, i) => (
        <group key={i} position={[x, 0, i % 2 ? 0.13 : -0.09]}>
          <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.025, 0.035, 0.44, 7]} /><meshStandardMaterial color="#2d695d" roughness={0.9} /></mesh>
          {[0, 1, 2, 3, 4].map((petal) => {
            const angle = (petal / 5) * Math.PI * 2
            return <mesh key={petal} position={[Math.cos(angle) * 0.09, 0.48, Math.sin(angle) * 0.09]}><sphereGeometry args={[0.065, 8, 6]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.18} roughness={0.5} /></mesh>
          })}
          <mesh position={[0, 0.49, 0]}><sphereGeometry args={[0.055, 8, 6]} /><meshStandardMaterial color="#ffd88a" emissive="#ffbc58" emissiveIntensity={0.3} /></mesh>
        </group>
      ))}
    </group>
  )
}

function Lamp({ position, lit = true }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.8, 0]}><cylinderGeometry args={[0.055, 0.09, 3.6, 10]} /><meshStandardMaterial color="#6c6258" metalness={0.72} roughness={0.23} /></mesh>
      <mesh position={[0, 3.58, 0]}><sphereGeometry args={[0.18, 12, 12]} /><meshStandardMaterial color="#ffe0a0" emissive="#ffbb55" emissiveIntensity={2.15} /></mesh>
      <mesh position={[0, 3.72, 0]}><sphereGeometry args={[0.34, 12, 10]} /><meshBasicMaterial color="#ffc464" transparent opacity={0.12} /></mesh>
      {lit && <pointLight position={[0, 3.5, 0]} color="#ffc56e" intensity={1.35} distance={7} />}
    </group>
  )
}

function Bench({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[-0.78, 0.78].map((x) => <mesh key={x} position={[x, 0.42, 0]}><boxGeometry args={[0.1, 0.75, 0.55]} /><meshStandardMaterial color="#718395" metalness={0.65} roughness={0.26} /></mesh>)}
      <mesh position={[0, 0.63, 0]}><boxGeometry args={[1.9, 0.13, 0.65]} /><meshStandardMaterial color="#39536a" metalness={0.38} roughness={0.32} /></mesh>
      <mesh position={[0, 1.04, -0.26]}><boxGeometry args={[1.9, 0.68, 0.12]} /><meshStandardMaterial color="#39536a" metalness={0.32} roughness={0.36} /></mesh>
    </group>
  )
}

function CityBuilding({ x, z, width, height, depth, seed }) {
  const windows = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 512
    const context = canvas.getContext('2d')
    context.clearRect(0, 0, canvas.width, canvas.height)
    const rows = Math.max(5, Math.round(height / 1.8))
    let state = seed * 9127 + 31
    const random = () => { state = (state * 16807) % 2147483647; return state / 2147483647 }
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < 5; column++) {
        if (random() > 0.43) continue
        context.fillStyle = random() > 0.28 ? 'rgba(90, 174, 236, 0.82)' : 'rgba(255, 188, 94, 0.88)'
        context.fillRect(13 + column * 48, 12 + row * (488 / rows), 17, 23)
      }
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }, [seed, height])
  useEffect(() => () => windows.dispose(), [windows])

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color="#101b2c" metalness={0.32} roughness={0.43} />
      </mesh>
      <mesh position={[0, height / 2, -depth / 2 - 0.018]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={windows} transparent side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, height + 0.08, 0]}>
        <boxGeometry args={[width + 0.12, 0.16, depth + 0.12]} />
        <meshStandardMaterial color="#26364a" metalness={0.45} roughness={0.34} />
      </mesh>
    </group>
  )
}

function Cityscape() {
  const skyline = [
    [-31, 13, 4.2], [-25, 18, 4.5], [-19, 10, 3.8], [-13, 16, 4.3], [-7, 22, 4.1], [-1, 12, 4.5], [5, 17, 4.1], [11, 23, 4.5], [17, 14, 4], [23, 19, 4.4], [29, 12, 4.2],
  ]
  return <group>{skyline.map(([x, height, width], index) => <CityBuilding key={index} x={x} z={31 + (index % 3) * 1.2} width={width} height={height} depth={4.2} seed={index + 1} />)}</group>
}

function Firework({ center, color, delay = 0, quality = 'high' }) {
  const points = useRef()
  const count = quality === 'low' ? 42 : 86
  const directions = useMemo(() => Array.from({ length: count }, () => {
    const z = Math.random() * 2 - 1
    const a = Math.random() * Math.PI * 2
    const r = Math.sqrt(1 - z * z)
    return [Math.cos(a) * r, z, Math.sin(a) * r]
  }), [count])
  const positions = useMemo(() => new Float32Array(count * 3), [count])

  useFrame(({ clock }) => {
    const elapsed = (clock.elapsedTime - delay + 20) % 6.4
    const visible = elapsed < 2.6
    if (!points.current) return
    for (let i = 0; i < count; i++) {
      const d = directions[i]
      const time = Math.max(0, elapsed - 0.18)
      const radius = Math.min(time * 2.75, 5.2)
      positions[i * 3] = d[0] * radius
      positions[i * 3 + 1] = d[1] * radius - time * time * 0.8
      positions[i * 3 + 2] = d[2] * radius
    }
    points.current.geometry.attributes.position.needsUpdate = true
    points.current.material.opacity = visible ? Math.max(0, 1 - elapsed / 2.8) * 0.95 : 0
  })

  return (
    <points ref={points} position={center}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial color={color} size={0.095} transparent opacity={0.85} sizeAttenuation depthWrite={false} />
    </points>
  )
}

function ShootingStar({ delay }) {
  const group = useRef()
  useFrame(({ clock }) => {
    if (!group.current) return
    const t = (clock.elapsedTime + delay) % 11
    group.current.visible = t < 1.6
    group.current.position.set(9 - t * 5.5, 16 - t * 2.2, 22)
  })
  return <mesh ref={group}><sphereGeometry args={[0.055, 8, 8]} /><meshBasicMaterial color="#d7f4ff" /></mesh>
}

const CAMERA_SHOTS = {
  wide: { position: [12, 10, -12], target: [0, 1.25, 0] },
  couple: { position: [0, 5.1, -11.5], target: [0, 1.5, -5.1] },
  characters: { position: [0, 4.7, -10.8], target: [0, 1.8, -5.1] },
  fountain: { position: [0, 7.4, -11.8], target: [0, 2.2, 0] },
  wishes: { position: [6.5, 4.6, 0], target: [11, 2.05, 0] },
  arcade: { position: [-6.3, 4.2, 0], target: [-11.2, 1.9, 0] },
  photoNorth: { position: [0, 4.1, -7.3], target: [0, 1.8, -12.1] },
  photoSouth: { position: [0, 4.1, 7.3], target: [0, 1.8, 12.1] },
  fireworks: { position: [0, 10.5, 5], target: [0, 13, 26] },
}

function CameraDirector({ controlsRef, focus, cameraShot }) {
  const { camera } = useThree()
  const goal = useRef(null)
  const last = useRef('')

  useEffect(() => {
    const key = cameraShot || `focus-${focus.join(',')}`
    if (key === last.current) return
    last.current = key
    if (cameraShot && CAMERA_SHOTS[cameraShot]) {
      goal.current = {
        position: new THREE.Vector3(...CAMERA_SHOTS[cameraShot].position),
        target: new THREE.Vector3(...CAMERA_SHOTS[cameraShot].target),
      }
    } else {
      goal.current = { position: null, target: new THREE.Vector3(...focus) }
    }
  }, [cameraShot, focus])

  useFrame((_, delta) => {
    const controls = controlsRef.current
    if (!controls) return
    const currentGoal = goal.current
    if (currentGoal) {
      const step = 1 - Math.exp(-2.2 * Math.min(delta, 0.05))
      if (currentGoal.position) camera.position.lerp(currentGoal.position, step)
      controls.target.lerp(currentGoal.target, step)
      if ((!currentGoal.position || camera.position.distanceTo(currentGoal.position) < 0.08) && controls.target.distanceTo(currentGoal.target) < 0.08) goal.current = null
    }
    controls.update()
  })
  return null
}

export default function ParkWorld({ keysRef, onPhoto, onWishes, onGame, onCharacters, photoImages, quality, focus, cameraShot, controlsRef }) {
  return (
    <>
      <color attach="background" args={['#050810']} />
      <fog attach="fog" args={['#050810', 26, 58]} />
      <ambientLight intensity={0.82} color="#97bfe4" />
      <directionalLight position={[-7, 15, 8]} intensity={1.35} color="#bed8ff" castShadow shadow-mapSize-width={quality === 'low' ? 512 : 1024} shadow-mapSize-height={quality === 'low' ? 512 : 1024} shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={24} shadow-camera-bottom={-24} />
      <pointLight position={[0, 8, 14]} color="#265dff" intensity={1.5} distance={30} />
      <Stars radius={85} depth={45} count={quality === 'low' ? 550 : 1500} factor={3} saturation={0.25} fade speed={0.1} />
      <Ground />
      <Cityscape />
      <Fountain />
      <NeonSign />
      <PhotoFrame position={[0, 0, -12.2]} rotation={[0, 0, 0]} label="PHOTO · 01" image={photoImages[0]} onSelect={() => onPhoto(0)} />
      <PhotoFrame position={[0, 0, 12.2]} rotation={[0, Math.PI, 0]} label="PHOTO · 02" image={photoImages[1]} onSelect={() => onPhoto(1)} />
      <WishBanner onSelect={onWishes} />
      <ArcadeBooth onSelect={onGame} />
      <WalkingPair keysRef={keysRef} onSelect={onCharacters} />
      {[
        [-16, 0, -9, 0.95], [-17, 0, 7, 1.02], [-13.5, 0, 14, 0.85], [15, 0, -10, 1.05], [17, 0, 6, 0.95], [12.8, 0, 14.4, 0.88], [-6, 0, -17, 0.75], [6.5, 0, -17, 0.78], [-5.8, 0, 17, 0.72], [6.2, 0, 17, 0.76],
      ].map(([x, y, z, scale], index) => <Tree key={index} position={[x, y, z]} scale={scale} />)}
      {[[7.1, 0, 5.8], [-7.2, 0, 5.8], [7.1, 0, -5.8], [-7.2, 0, -5.8], [0, 0, 17.2], [0, 0, -17.2], [16, 0, 1], [-16, 0, -1]].map((position, i) => <Lamp key={i} position={position} lit={i < 4} />)}
      <FlowerBed position={[4.1, 0, 3.45]} rotation={-0.35} color="#80cfff" />
      <FlowerBed position={[-4.1, 0, 3.45]} rotation={0.35} color="#c4a6ff" />
      <FlowerBed position={[4.1, 0, -3.45]} rotation={-2.8} color="#b4d9ff" />
      <FlowerBed position={[-4.1, 0, -3.45]} rotation={2.8} color="#89ddff" />
      <Bench position={[5.9, 0, 6.2]} rotation={-0.75} />
      <Bench position={[-5.8, 0, 6.2]} rotation={0.75} />
      <Bench position={[5.9, 0, -6.2]} rotation={Math.PI - 0.75} />
      <Bench position={[-5.8, 0, -6.2]} rotation={Math.PI + 0.75} />
      <Firework center={[-11, 10.5, 22]} color={COLORS.blue} delay={0} quality={quality} />
      <Firework center={[12, 13.5, 22]} color={COLORS.white} delay={2.1} quality={quality} />
      <Firework center={[1, 15, 26]} color={COLORS.lilac} delay={4.2} quality={quality} />
      <ShootingStar delay={1.5} />
      <ShootingStar delay={7.3} />
      <OrbitControls ref={controlsRef} makeDefault enablePan={false} minDistance={4.5} maxDistance={32} minPolarAngle={0.32} maxPolarAngle={1.45} rotateSpeed={0.55} zoomSpeed={0.68} target={[0, 1.3, 0]} />
      <CameraDirector controlsRef={controlsRef} focus={focus} cameraShot={cameraShot} />
    </>
  )
}
