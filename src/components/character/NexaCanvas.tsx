import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import NexaModel from './NexaModel';
import NexaCyberTrails from './NexaCyberTrails';
import NexaGhostModel from './NexaGhostModel';
import { ActiveSection, NexaAction } from '../../types';
import { subscribeToNexaAction } from './../../hooks/useCharacter/useCharacterState';

// Global subscription for syncing section state to Canvas
type SectionListener = (sec: ActiveSection) => void;
let sectionListeners = new Set<SectionListener>();
let currentActiveSection: ActiveSection = 'landing';

export const setGlobalActiveSection = (sec: ActiveSection) => {
  currentActiveSection = sec;
  sectionListeners.forEach(cb => cb(sec));
};

export const subscribeToSection = (cb: SectionListener) => {
  sectionListeners.add(cb);
  cb(currentActiveSection);
  return () => {
    sectionListeners.delete(cb);
  };
};

// Cinematic Camera Controller that responds to scroll stages
function CameraController({ isSandbox = false }: { isSandbox?: boolean }) {
  const { camera, size } = useThree();
  const scrollRef = useRef({ scrollTop: 0, clientHeight: 1 });
  const tempLook = useRef(new THREE.Vector3(0, 0.2, 0));
  
  // Pre-allocate vector objects to prevent Garbage Collection overhead in high frame rate scrolls
  const targetPosRef = useRef(new THREE.Vector3());
  const targetLookRef = useRef(new THREE.Vector3());

  // Hook scroll events on the main element to obtain smooth, scroll-linked parameters
  useEffect(() => {
    const mainEl = document.querySelector('main');
    if (!mainEl) return;

    const handleScroll = () => {
      scrollRef.current.scrollTop = mainEl.scrollTop;
      scrollRef.current.clientHeight = mainEl.clientHeight || window.innerHeight;
    };

    // Initialize with current values
    handleScroll();

    mainEl.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      mainEl.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // Ordered sections for scroll-depth mapping
  const sections: ActiveSection[] = [
    'landing',
    'hub',
    'speakers',
    'competitions',
    'workshops',
    'timeline',
    'registration'
  ];

  // Target positions and look-ats for each section
  const positions: Record<ActiveSection, THREE.Vector3> = {
    landing: new THREE.Vector3(0, 0.35, 2.3),
    hub: new THREE.Vector3(1.5, 0.5, 2.5),
    speakers: new THREE.Vector3(-2.2, 0.8, 2.5),
    competitions: new THREE.Vector3(0, -1.2, 3.2),
    workshops: new THREE.Vector3(2.5, 1.0, 3.5),
    timeline: new THREE.Vector3(0, 0, 4.5),
    registration: new THREE.Vector3(1.35, 0.35, 1.8),
  };

  const lookupTargets: Record<ActiveSection, THREE.Vector3> = {
    landing: new THREE.Vector3(0, 0.2, 0),
    hub: new THREE.Vector3(-0.3, 0.1, 0),
    speakers: new THREE.Vector3(0.5, 0.2, 0),
    competitions: new THREE.Vector3(0, -0.2, 0),
    workshops: new THREE.Vector3(-0.5, 0.3, 0),
    timeline: new THREE.Vector3(0, 0, 0),
    registration: new THREE.Vector3(-0.25, 0.15, 0),
  };

  useFrame(() => {
    if (isSandbox) {
      // Direct focus on NEXA during animation testing / sandbox mode
      const sandboxPos = new THREE.Vector3(0, 0.45, 1.85);
      const sandboxLook = new THREE.Vector3(0, 0.35, 0);

      const aspect = size.width / size.height;
      if (aspect < 1.4) {
        sandboxPos.z = 2.45; // slightly further back on narrow mobile/tablet devices
        sandboxPos.y = 0.35;
        sandboxLook.y = 0.1; // shift lookAt down to elevate her face
      }

      camera.position.lerp(sandboxPos, 0.08);
      tempLook.current.lerp(sandboxLook, 0.08);
      camera.lookAt(tempLook.current);
      return;
    }

    const { scrollTop, clientHeight } = scrollRef.current;
    
    // Compute precise fractional progress across the section set
    const progress = scrollTop / Math.max(1, clientHeight);
    const idx = Math.floor(progress);
    const nextIdx = Math.min(idx + 1, sections.length - 1);
    const t = progress - idx;

    // Smoothstep easing for high-end cinematic deceleration on active slots
    const ease = (x: number) => x * x * (3 - 2 * x);
    const easedT = ease(Math.max(0, Math.min(1, t)));

    const currentSec = sections[idx] || 'landing';
    const nextSec = sections[nextIdx] || 'landing';

    const currentPos = positions[currentSec].clone();
    const nextPos = positions[nextSec].clone();

    const currentLook = lookupTargets[currentSec].clone();
    const nextLook = lookupTargets[nextSec].clone();

    // Responsive Mobile/Tablet camera path correction:
    const aspect = size.width / size.height;
    if (aspect < 1.4) {
      // Pull camera back to keep NEXA beautifully in aspect-ratio bounds
      currentPos.z *= 1.35;
      nextPos.z *= 1.35;

      // Center horizontally so she fits narrow device columns (preventing offscreen clipping)
      currentPos.x *= 0.12;
      nextPos.x *= 0.12;
      currentLook.x *= 0.12;
      nextLook.x *= 0.12;

      // Lower the look target height so her face/head shifts upwards above the central texts/overlays
      currentLook.y -= 0.35;
      nextLook.y -= 0.35;

      // Position camera at a beautifully raised level so her face is highly prominent and visible
      currentPos.y -= 0.25;
      nextPos.y -= 0.25;
    }

    // Compute continuous dynamic targets using pre-allocated vector buffers
    const targetPos = targetPosRef.current.lerpVectors(currentPos, nextPos, easedT);
    const targetLook = targetLookRef.current.lerpVectors(currentLook, nextLook, easedT);

    // Double-buffered interpolation for organic inertia
    camera.position.lerp(targetPos, 0.06);
    tempLook.current.lerp(targetLook, 0.06);
    camera.lookAt(tempLook.current);
  });

  return null;
}

// Sparkle/Digital Particle Field
function ParticlesBG() {
  const pointsRef = useRef<THREE.Points>(null);
  const particleCount = 200;

  // Prepare vertices
  const [positions] = useState(() => {
    const arr = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      arr[i] = (Math.random() - 0.5) * 15;     // X
      arr[i + 1] = (Math.random() - 0.5) * 15; // Y
      arr[i + 2] = (Math.random() - 0.5) * 15; // Z
    }
    return arr;
  });

  useFrame((state) => {
    if (pointsRef.current) {
      // Warp speed stretch or gentle floating depending on the section
      const speedScale = currentActiveSection === 'landing' ? 0.3 : 0.05;
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.02;
      pointsRef.current.rotation.z += 0.001;

      const positionsAttr = pointsRef.current.geometry.attributes.position;
      for (let i = 1; i < particleCount * 3; i += 3) {
        // Fall downwards slowly
        positionsAttr.setY(i / 3, (positionsAttr.getY(i / 3) - 0.015) % 15);
      }
      positionsAttr.needsUpdate = true;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={currentActiveSection === 'landing' ? 0.12 : 0.05}
        color="#00f3ff"
        transparent
        opacity={0.7}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Immersive 3D environments staged behind the character
function Staged3DEnvironments() {
  const [section, setSection] = useState<ActiveSection>('landing');
  const hoverZoneRef = useRef<THREE.Group>(null);
  const speakersRingRef = useRef<THREE.Group>(null);
  const arenaRef = useRef<THREE.Group>(null);

  useEffect(() => {
    return subscribeToSection((sec) => {
      setSection(sec);
    });
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    // Rotate holographic components in Navigation Hub
    if (hoverZoneRef.current) {
      hoverZoneRef.current.rotation.y = time * 0.2;
    }

    // Spin speakers orbital planets
    if (speakersRingRef.current) {
      speakersRingRef.current.rotation.y = time * 0.15;
    }

    // Pulse arena shield glow
    if (arenaRef.current) {
      arenaRef.current.rotation.z = time * 0.1;
    }
  });

  return (
    <group>
      {/* 1. Hub campus modules */}
      {section === 'hub' && (
        <group ref={hoverZoneRef} position={[-1.0, 0, -1.0]}>
          {/* Main Floating Platform */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[1.5, 1.8, 0.15, 6]} />
            <meshStandardMaterial color="#080c18" roughness={0.5} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[1.42, 1.42, 0.01, 6]} />
            <meshBasicMaterial color="#00f3ff" wireframe />
          </mesh>

          {/* Sub nodes representing Techfest Labs/Portals */}
          <mesh position={[1, 0.3, 0]} castShadow>
            <boxGeometry args={[0.2, 0.4, 0.2]} />
            <meshStandardMaterial color="#ff1133" emissive="#330005" />
          </mesh>
          <mesh position={[-0.8, 0.35, -0.6]} castShadow>
            <boxGeometry args={[0.2, 0.5, 0.2]} />
            <meshStandardMaterial color="#00f3ff" emissive="#002233" />
          </mesh>
          <mesh position={[0, 0.5, -1]} castShadow>
            <sphereGeometry args={[0.15]} />
            <meshStandardMaterial color="#ffff00" emissive="#332200" />
          </mesh>
        </group>
      )}

      {/* 2. Speaker Galaxy - Planets Orbiting */}
      {section === 'speakers' && (
        <group ref={speakersRingRef} position={[1.5, 0.3, -1.0]}>
          <mesh>
            <torusGeometry args={[1.8, 0.01, 8, 64]} />
            <meshBasicMaterial color="#00f3ff" transparent opacity={0.3} />
          </mesh>
          
          {/* Orbiting holograms */}
          <group position={[1.8, 0, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.22, 16, 16]} />
              <meshStandardMaterial color="#0099ff" emissive="#002244" roughness={0.1} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0.2, 0]}>
              <torusGeometry args={[0.35, 0.008, 4, 32]} />
              <meshBasicMaterial color="#ff00cc" />
            </mesh>
          </group>

          <group position={[-1.2, 0.3, 1.2]}>
            <mesh castShadow>
              <sphereGeometry args={[0.18, 16, 16]} />
              <meshStandardMaterial color="#ff3366" emissive="#440022" roughness={0.1} />
            </mesh>
          </group>

          <group position={[-0.5, -0.4, -1.5]}>
            <mesh castShadow>
              <sphereGeometry args={[0.15, 12, 12]} />
              <meshStandardMaterial color="#ccff00" emissive="#224400" roughness={0.1} />
            </mesh>
          </group>
        </group>
      )}

      {/* 3. Competition Arena */}
      {section === 'competitions' && (
        <group ref={arenaRef} position={[0, -1.8, 0]}>
          {/* Glowing ground vector grids */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.2, 1.26, 4]} />
            <meshBasicMaterial color="#ff1133" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
            <ringGeometry args={[0.8, 0.82, 32]} />
            <meshBasicMaterial color="#00f3ff" />
          </mesh>
          {/* Holographic Arena Columns */}
          <mesh position={[1, 0.5, 1]}>
            <boxGeometry args={[0.08, 1, 0.08]} />
            <meshBasicMaterial color="#00ffff" transparent opacity={0.4} wireframe />
          </mesh>
          <mesh position={[-1, 0.5, -1]}>
            <boxGeometry args={[0.08, 1, 0.08]} />
            <meshBasicMaterial color="#00ffff" transparent opacity={0.4} wireframe />
          </mesh>
        </group>
      )}

      {/* 4. Timeline neon tunnel tubes */}
      {section === 'timeline' && (
        <group position={[0, 0, -2]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <cylinderGeometry args={[2.5, 2.5, 12, 8, 1, true]} />
            <meshBasicMaterial color="#1a0033" wireframe transparent opacity={0.15} />
          </mesh>
          {/* Timeline track nodes */}
          <mesh position={[0, -0.5, 1]}>
            <boxGeometry args={[4, 0.02, 0.4]} />
            <meshBasicMaterial color="#00ffcc" transparent opacity={0.5} />
          </mesh>
          <mesh position={[0, -0.5, -2]}>
            <boxGeometry args={[4, 0.02, 0.4]} />
            <meshBasicMaterial color="#ff00cc" transparent opacity={0.5} />
          </mesh>
        </group>
      )}

      {/* 5. Quantum Activation Chamber */}
      {section === 'registration' && (
        <group position={[0, -0.6, -1.5]}>
          {/* Chamber back wall grids */}
          <mesh>
            <planeGeometry args={[5, 4]} />
            <meshStandardMaterial color="#02030d" roughness={0.9} />
          </mesh>
          {/* Holographic matrix frames */}
          <mesh position={[0, 1.2, 0.1]}>
            <ringGeometry args={[0.8, 1, 32]} />
            <meshBasicMaterial color="#00ffcc" transparent opacity={0.4} />
          </mesh>
          {/* Glowing spotlights focusing on Nexa */}
          <pointLight position={[0, 2.5, 2]} intensity={5} color="#00f3ff" />
          <pointLight position={[0, -1, 1]} intensity={3} color="#ff0066" />
        </group>
      )}
    </group>
  );
}

// Self-contained GSAP-animated ghost instance helper
function NexaGhostInstance({ position, rotation, color, action, onComplete }: {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  action: NexaAction;
  onComplete: () => void;
}) {
  const [opacity, setOpacity] = useState(0.45);

  useEffect(() => {
    const obj = { value: 0.45 };
    const tween = gsap.to(obj, {
      value: 0,
      duration: 0.6,
      ease: 'power1.out',
      onUpdate: () => {
        setOpacity(obj.value);
      },
      onComplete: onComplete,
    });
    return () => {
      tween.kill();
    };
  }, [onComplete]);

  return (
    <NexaGhostModel
      position={position}
      rotation={rotation}
      color={color}
      opacity={opacity}
      action={action}
    />
  );
}

// Interactive NEXA Group that leans smoothly based on real-time scroll velocity
function NexaCharacterGroup() {
  const groupRef = useRef<THREE.Group>(null);
  const [ghosts, setGhosts] = useState<Array<{
    id: string;
    position: [number, number, number];
    rotation: [number, number, number];
    color: string;
    action: NexaAction;
  }>>([]);
  
  // Track scroll position to find velocity on every frame
  const lastScrollTop = useRef(0);
  const velocityRef = useRef(0);
  
  // Target and current rotation offsets for perfect inertial lag
  const targetTiltX = useRef(0);
  const targetTiltZ = useRef(0);
  const currentTiltX = useRef(0);
  const currentTiltZ = useRef(0);

  const mainElRef = useRef<HTMLElement | null>(null);

  // Track the current action for the ghost poses
  const currentActionRef = useRef<NexaAction>('idle');

  // Track ghost spawning state
  const lastSpawnPos = useRef(new THREE.Vector3());
  const lastSpawnRot = useRef(0);
  const lastSpawnTime = useRef(0);

  useEffect(() => {
    mainElRef.current = document.querySelector('main');
    if (mainElRef.current) {
      lastScrollTop.current = mainElRef.current.scrollTop;
    }

    return subscribeToNexaAction((act) => {
      currentActionRef.current = act;
    });
  }, []);

  useFrame((state) => {
    const mainEl = mainElRef.current;
    if (!mainEl || !groupRef.current) return;

    const currentScrollTop = mainEl.scrollTop;
    // Difference in scrolling position (velocity)
    const rawVelocity = currentScrollTop - lastScrollTop.current;
    lastScrollTop.current = currentScrollTop;

    // Smooth raw velocity changes to filter out scrolls jitters
    velocityRef.current = THREE.MathUtils.lerp(velocityRef.current, rawVelocity, 0.1);

    // Clamp the velocity to ensure she doesn't lean past healthy angles
    const clampedVelocity = THREE.MathUtils.clamp(velocityRef.current, -120, 120);

    // Pitch (Rx) leaning forward/backward, and subtle roll (Rz) leaning sideways
    targetTiltX.current = -clampedVelocity * 0.003;
    targetTiltZ.current = clampedVelocity * 0.0015;

    // Apply smooth interpolation (inertia)
    currentTiltX.current = THREE.MathUtils.lerp(currentTiltX.current, targetTiltX.current, 0.08);
    currentTiltZ.current = THREE.MathUtils.lerp(currentTiltZ.current, targetTiltZ.current, 0.08);

    // Apply the rotations
    groupRef.current.rotation.x = currentTiltX.current;
    groupRef.current.rotation.z = currentTiltZ.current;

    // Subtle side-sway (Ry)
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      -clampedVelocity * 0.0008,
      0.08
    );

    // Apply drift position offset based on transition/velocity sways
    const targetSwayX = -clampedVelocity * 0.0035;
    const targetSwayY = -Math.abs(clampedVelocity) * 0.0012;

    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetSwayX, 0.08);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetSwayY, 0.08);

    // --- Dynamic Ghost Spawn Generator ---
    const now = state.clock.getElapsedTime();
    const currentPos = groupRef.current.position;
    const currentRot = groupRef.current.rotation.x + groupRef.current.rotation.y + groupRef.current.rotation.z;

    const distMoved = lastSpawnPos.current.distanceTo(currentPos);
    const rotMoved = Math.abs(currentRot - lastSpawnRot.current);
    const timeSinceLastSpawn = now - lastSpawnTime.current;

    // Trigger trail clone when scroll-velocity is active, or she sways or shifts state
    if (timeSinceLastSpawn > 0.14 && (distMoved > 0.015 || rotMoved > 0.015 || Math.abs(clampedVelocity) > 18)) {
      lastSpawnTime.current = now;
      lastSpawnPos.current.copy(currentPos);
      lastSpawnRot.current = currentRot;

      const randomColor = Math.random() > 0.55 ? '#00f3ff' : '#ff007f'; // Shifting pink & cyan
      const uId = `trail_${Math.random().toString(36).substr(2, 9)}`;

      setGhosts((prev) => [
        ...prev.slice(-3), // Keep max 4 concurrent nodes to safeguard absolute system memory limits
        {
          id: uId,
          position: [currentPos.x, currentPos.y, currentPos.z],
          rotation: [groupRef.current.rotation.x, groupRef.current.rotation.y, groupRef.current.rotation.z],
          color: randomColor,
          action: currentActionRef.current,
        },
      ]);
    }
  });

  return (
    <group>
      {/* Main active interactive model */}
      <group ref={groupRef} position={[0, 0, 0]}>
        <NexaModel />
        <NexaCyberTrails />
      </group>

      {/* GSAP Managed Trailing Shadow Clones */}
      {ghosts.map((g) => (
        <NexaGhostInstance
          key={g.id}
          position={g.position}
          rotation={g.rotation}
          color={g.color}
          action={g.action}
          onComplete={() => {
            setGhosts((prev) => prev.filter((item) => item.id !== g.id));
          }}
        />
      ))}
    </group>
  );
}

export default function NexaCanvas({ isSandbox = false }: { isSandbox?: boolean }) {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-auto touch-none bg-gradient-to-b from-[#020208] via-[#050512] to-[#010103] selection:bg-transparent">
      <Canvas
        id="nexa-three-canvas"
        shadows={{ type: THREE.PCFShadowMap }}
        gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}
        camera={{ position: [0, 0.4, 2.5], fov: 45 }}
      >
        {/* Futuristic Space-grid Background Colors */}
        <color attach="background" args={['#020208']} />
        <fog attach="fog" args={['#020208', 2.5, 8]} />

        {/* Dynamic Studio Lighting */}
        <ambientLight intensity={1.4} />
        
        {/* Soft cyan left overhead keylight */}
        <directionalLight
          position={[-3, 4, 3]}
          intensity={2.8}
          color="#00f3ff"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />

        {/* Hot pink right fill-light */}
        <directionalLight
          position={[3, 2, 2]}
          intensity={2.2}
          color="#ff004c"
        />

        {/* Blue rim outline backlight */}
        <pointLight
          position={[0, 1.5, -2]}
          intensity={4.5}
          color="#aa00ff"
        />

        {/* Floating Space dust sparkles */}
        <ParticlesBG />

        {/* Environmental geometric cues based on focused path */}
        <Staged3DEnvironments />

        {/* NEXA Virtual Host Avatar with Dynamic Velocity Leaning */}
        <NexaCharacterGroup />

        {/* Automated camera staging machine */}
        <CameraController isSandbox={isSandbox} />
      </Canvas>
    </div>
  );
}
