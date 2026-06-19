import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface Particle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  color: THREE.Color;
  size: number;
  alpha: number;
  age: number;
  maxLife: number;
  angle: number;
  speed: number;
  radius: number;
}

export default function NexaCyberTrails() {
  const pointsRef = useRef<THREE.Points>(null);
  const particleCount = 250;

  // Track the previous camera position to detect transitions
  const prevCamPos = useRef(new THREE.Vector3());
  const isInitialized = useRef(false);
  const camDeltaRef = useRef(new THREE.Vector3());
  const colorBufferRef = useRef(new THREE.Color());
  const warpRef = useRef(0);

  // Define our cyberpunk color-shifting palette
  const neonCyan = useMemo(() => new THREE.Color('#00f3ff'), []);
  const neonMagenta = useMemo(() => new THREE.Color('#ff007f'), []);
  const neonPurple = useMemo(() => new THREE.Color('#b000ff'), []);
  const electricWhite = useMemo(() => new THREE.Color('#e0f7ff'), []);

  // Initialize particles structure
  const particles = useMemo(() => {
    const list: Particle[] = [];
    for (let i = 0; i < particleCount; i++) {
      const maxLife = 1.0 + Math.random() * 1.5;
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.15 + Math.random() * 0.35;
      list.push({
        pos: new THREE.Vector3(
          Math.cos(angle) * radius,
          -0.3 + Math.random() * 0.6,
          (Math.random() - 0.5) * 0.3
        ),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.2,
          0.1 + Math.random() * 0.3,
          (Math.random() - 0.5) * 0.2
        ),
        color: new THREE.Color().copy(neonCyan),
        size: 0.02 + Math.random() * 0.04,
        alpha: 0,
        age: Math.random() * maxLife, // offset ages to avoid spawning all at once
        maxLife,
        angle,
        speed: 1.2 + Math.random() * 1.5,
        radius,
      });
    }
    return list;
  }, [particleCount, neonCyan]);

  // Create Float32Arrays for Three.js buffer geometry attributes
  const [coords, colors] = useMemo(() => {
    return [
      new Float32Array(particleCount * 3),
      new Float32Array(particleCount * 3),
    ];
  }, [particleCount]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const camera = state.camera;

    if (!isInitialized.current) {
      prevCamPos.current.copy(camera.position);
      isInitialized.current = true;
      return;
    }

    // Calculate frame-by-frame camera delta with zero memory allocations
    const camDelta = camDeltaRef.current.subVectors(camera.position, prevCamPos.current);
    prevCamPos.current.copy(camera.position);

    const isMoving = camDelta.lengthSq() > 0.0001;

    // Track smooth warp speed factor based on camera velocity magnitude
    const currentSpeed = camDelta.length();
    // Normal scrolling velocity gives speed up to ~0.15. Map 0.15 to max warp
    const targetWarp = THREE.MathUtils.clamp(currentSpeed * 7.5, 0, 1);
    warpRef.current = THREE.MathUtils.lerp(warpRef.current, targetWarp, 0.08);

    // Helper function with pre-allocated color buffer to avoid GC thrashing on hot loops
    const selectColor = (ratio: number, pTime: number) => {
      const step = (ratio * 3 + pTime * 0.8) % 3;
      if (step < 1) {
        return colorBufferRef.current.lerpColors(neonCyan, neonMagenta, step);
      } else if (step < 2) {
        return colorBufferRef.current.lerpColors(neonMagenta, neonPurple, step - 1);
      } else {
        return colorBufferRef.current.lerpColors(neonPurple, neonCyan, step - 2);
      }
    };

    particles.forEach((p, idx) => {
      // Faster aging at warp speed for higher-density continuous stream discharges
      p.age += 0.016 * (1.0 + warpRef.current * 2.2);

      // Breathe new life if particle has expired
      if (p.age >= p.maxLife) {
        p.age = 0;
        p.maxLife = 1.0 + Math.random() * 1.5;
        p.angle = Math.random() * Math.PI * 2;
        // Narrow down particle radius during warp speed to look like high-pressure beam thrust
        const radiusMultiplier = 1.0 - warpRef.current * 0.4;
        p.radius = (0.12 + Math.random() * 0.38) * radiusMultiplier;
        p.size = 0.02 + Math.random() * 0.055;
        
        // Spawn around her central coordinates with floating deviation
        p.pos.set(
          Math.cos(p.angle) * p.radius,
          -0.45 + Math.random() * 0.75,
          (Math.random() - 0.5) * 0.3
        );

        // Maximize eject velocity during high-speed travel
        const ejectSpeed = 1.0 + warpRef.current * 3.0;
        p.vel.set(
          (Math.random() - 0.5) * 0.15 * ejectSpeed,
          (0.15 + Math.random() * 0.35) * ejectSpeed,
          (Math.random() - 0.5) * 0.15 * ejectSpeed
        );
      }

      // 1. Interactive Motion Physics
      if (isMoving) {
        // High-speed jet-travel trailing mode:
        // Push particles dynamically in the opposite direction of camera pans
        p.pos.x -= camDelta.x * (0.85 + warpRef.current * 0.6);
        p.pos.y -= camDelta.y * (0.85 + warpRef.current * 0.6);
        p.pos.z -= camDelta.z * (0.85 + warpRef.current * 0.6);

        // Introduce cyber wind turbulence (scaled with warp level)
        const turbSpeed = 8.0 + warpRef.current * 12.0;
        const turbStrength = 0.008 + warpRef.current * 0.015;
        p.pos.x += Math.sin(time * turbSpeed + p.angle) * turbStrength;
        p.pos.z += Math.cos(time * turbSpeed + p.angle) * turbStrength;
      } else {
        // Stationary Elegant Orbit Aura mode:
        // Swirl around NEXA's body in a rising double-helix
        p.angle += 0.016 * p.speed;
        const targetX = Math.cos(p.angle) * p.radius;
        const targetZ = Math.sin(p.angle) * p.radius;

        // Lerp to the orbital trajectory
        p.pos.x = THREE.MathUtils.lerp(p.pos.x, targetX, 0.08);
        p.pos.z = THREE.MathUtils.lerp(p.pos.z, targetZ, 0.08);
        
        // Rise slowly and add wiggle
        p.pos.y += p.vel.y * 0.016;
        p.pos.y += Math.sin(time * 3 + p.radius) * 0.001;
      }

      // 2. Color-shifting and fading logic
      const lifeRatio = p.age / p.maxLife;
      // Maximize densities/alphas under warp speed, maintaining gorgeous fade curves
      p.alpha = Math.sin(lifeRatio * Math.PI) * (isMoving ? (0.95 + warpRef.current * 0.05) : 0.75);

      // Dynamically cycle through cyan, magenta, and purple
      let c = selectColor(lifeRatio, time);
      
      // Blend to luminous cool electric white when traveling at high speed
      if (warpRef.current > 0.02) {
        c = colorBufferRef.current.copy(c).lerp(electricWhite, warpRef.current * 0.92);
      }
      p.color.copy(c);

      // Write updated coordinates to the flat array
      const i3 = idx * 3;
      coords[i3] = p.pos.x;
      coords[i3 + 1] = p.pos.y;
      coords[i3 + 2] = p.pos.z;

      // Pack the color and state-specific alpha inside vertex color channels
      colors[i3] = p.color.r * p.alpha;
      colors[i3 + 1] = p.color.g * p.alpha;
      colors[i3 + 2] = p.color.b * p.alpha;
    });

    // Update point geometry attributes on the GPU & expand base material glow size
    if (pointsRef.current) {
      pointsRef.current.geometry.attributes.position.needsUpdate = true;
      pointsRef.current.geometry.attributes.color.needsUpdate = true;

      // Expand point size on warp speed to heighten light density
      const material = pointsRef.current.material as THREE.PointsMaterial;
      if (material) {
        material.size = 0.07 + warpRef.current * 0.06;
      }
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[coords, 3]}
          count={particleCount}
          array={coords}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
          count={particleCount}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.07}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
