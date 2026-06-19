import { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NexaAction } from '../../types';
import { subscribeToNexaAction, setGlobalNexaAction } from './../../hooks/useCharacter/useCharacterState';

export default function NexaModel() {
  const [currentAction, setCurrentAction] = useState<NexaAction>('idle');

  // Sync state to currentAction from global events
  useEffect(() => {
    return subscribeToNexaAction((act) => {
      setCurrentAction(act);
    });
  }, []);

  // Wave on page load autonomously
  useEffect(() => {
    setGlobalNexaAction('wave');
    const timer = setTimeout(() => {
      setGlobalNexaAction('idle');
    }, 2800); // Wave for 2.8s, then return to idle
    return () => clearTimeout(timer);
  }, []);

  // Interactive local activity tracker to go to sleep mode after inactivity
  useEffect(() => {
    let sleepTimer: any;
    const resetTimer = () => {
      if (currentAction === 'sleep') {
        setGlobalNexaAction('idle');
      }
      clearTimeout(sleepTimer);
      sleepTimer = setTimeout(() => {
        setGlobalNexaAction('sleep');
      }, 15000); // Sleep after 15s of total inactivity
    };

    window.addEventListener('mousemove', resetTimer, { passive: true });
    window.addEventListener('keydown', resetTimer, { passive: true });
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.addEventListener('scroll', resetTimer, { passive: true });
    }
    window.addEventListener('click', resetTimer, { passive: true });

    resetTimer();

    return () => {
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
      if (mainEl) {
        mainEl.removeEventListener('scroll', resetTimer);
      }
      window.removeEventListener('click', resetTimer);
      clearTimeout(sleepTimer);
    };
  }, [currentAction]);

  // References to groups for manual skeleton interpolations
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const floatingPanelRef = useRef<THREE.Group>(null);
  
  // Hair and Accessories secondary motion references
  const leftPigtailRef = useRef<THREE.Mesh>(null);
  const rightPigtailRef = useRef<THREE.Mesh>(null);
  const leftBangRef = useRef<THREE.Mesh>(null);
  const rightBangRef = useRef<THREE.Mesh>(null);
  const leftEarRef = useRef<THREE.Group>(null);
  const rightEarRef = useRef<THREE.Group>(null);
  const leftEyebrowRef = useRef<THREE.Group>(null);
  const rightEyebrowRef = useRef<THREE.Group>(null);
  const mouthRef = useRef<THREE.Mesh>(null);
  const sparklesGroupRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const droneRef = useRef<THREE.Group>(null);
  const sleepBubblesRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const cursor = state.pointer; // Mouse range -1 to 1

    // Defaults for idle
    let headX = 0;
    let headY = 0;
    let headZ = Math.sin(time * 1.5) * 0.05; // Standard cute head tilt

    let rarmX = 0;
    let rarmY = 0;
    let rarmZ = 0.4; // Slightly out

    let larmX = 0;
    let larmY = 0;
    let larmZ = -0.4;

    let bodyX = 0;
    let bodyY = -0.45 + Math.sin(time * 2.0) * 0.06; // Idle floating body bounce
    let bodyZ = 0;

    let eyebrowY = 0.075;
    let eyebrowRotZ = 0.05;

    // Process Character Animation States Machine
    switch (currentAction) {
      case 'wave':
        // Wave right arm rapidly
        rarmZ = Math.PI - 0.5 + Math.sin(time * 14) * 0.35;
        rarmX = Math.sin(time * 14) * 0.18;
        headZ = Math.sin(time * 6) * 0.08;
        eyebrowY = 0.085;
        break;

      case 'point':
        // Left arm points straight out, fingers extended
        larmZ = -Math.PI / 2;
        larmY = 0.25;
        larmX = -0.2;
        rarmZ = 0.25;
        headY = -0.25;
        eyebrowY = 0.075;
        break;

      case 'think':
        // Right hand touches chin cutest-style
        rarmZ = 1.95;
        rarmY = -0.6;
        rarmX = -0.42;
        headZ = 0.18;
        headY = -0.15;
        eyebrowY = 0.068; // furrowed slightly
        eyebrowRotZ = -0.02;
        break;

      case 'talk':
        // Gentle adorable gestures while talking
        larmZ = -0.5 + Math.sin(time * 5) * 0.15;
        rarmZ = 0.5 + Math.cos(time * 5) * 0.15;
        bodyY += Math.sin(time * 6) * 0.02;
        headX += Math.sin(time * 10) * 0.045; // Nodes fast & cute
        eyebrowY = 0.078 + Math.sin(time * 10) * 0.006;
        break;

      case 'celebrate':
        // Jump energetically and raise both arms excitedly!
        bodyY = -0.1 + Math.abs(Math.sin(time * 8)) * 0.45;
        rarmZ = Math.PI - 0.4 + Math.cos(time * 12) * 0.3;
        larmZ = -Math.PI + 0.4 + Math.sin(time * 12) * 0.3;
        headZ = Math.sin(time * 12) * 0.1;
        headX = -0.15 + Math.sin(time * 12) * 0.05;
        eyebrowY = 0.086; // very high
        eyebrowRotZ = 0.0;
        break;

      case 'scan':
        // Scanning details
        rarmZ = 0.8;
        larmZ = -0.8;
        headX = Math.sin(time * 6) * 0.16;
        break;

      case 'sleep':
        // Relaxed heavy sleep posture
        headX = 0.35; // head droop
        headY = 0.02;
        headZ = 0.06 + Math.sin(time * 1.1) * 0.02; 
        bodyY = -0.52 + Math.sin(time * 1.1) * 0.02; // extremely slow deep respiration bounce
        rarmZ = 0.22;
        larmZ = -0.22;
        eyebrowY = 0.07;
        eyebrowRotZ = 0.01;
        break;

      case 'hover':
        // Friendly, responsive hovering gesture on item hover
        headZ = 0.15 + Math.sin(time * 4) * 0.06; // cute head tilt
        headX = Math.sin(time * 3) * 0.04;
        bodyY = -0.42 + Math.sin(time * 3.5) * 0.09; // elevated bounce to emphasize floating
        rarmZ = 1.1 + Math.sin(time * 6) * 0.12; // friendly bent arm pose
        rarmY = -0.3;
        larmZ = -0.65 + Math.cos(time * 6) * 0.08;
        eyebrowY = 0.082; // happy brows
        eyebrowRotZ = 0.04;
        break;

      case 'idle':
      default:
        // Gentle standard breath
        rarmZ = 0.35 + Math.sin(time * 2) * 0.04;
        larmZ = -0.35 - Math.sin(time * 2) * 0.04;
        break;
    }

    // Cursor mouse tracking rotation influence when awake
    if (currentAction !== 'sleep') {
      const mouseInfluenceX = -cursor.y * 0.24; 
      const mouseInfluenceY = cursor.x * 0.34;  
      headX += mouseInfluenceX;
      headY += mouseInfluenceY;
    }

    // Apply animation variables with smooth lerps
    if (headRef.current) {
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, headX, 0.1);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, headY, 0.1);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, headZ, 0.1);
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rarmX, 0.1);
      rightArmRef.current.rotation.y = THREE.MathUtils.lerp(rightArmRef.current.rotation.y, rarmY, 0.1);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rarmZ, 0.1);
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, larmX, 0.1);
      leftArmRef.current.rotation.y = THREE.MathUtils.lerp(leftArmRef.current.rotation.y, larmY, 0.1);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, larmZ, 0.1);
    }

    // Eyebrows emotional states
    if (leftEyebrowRef.current && rightEyebrowRef.current) {
      leftEyebrowRef.current.position.y = THREE.MathUtils.lerp(leftEyebrowRef.current.position.y, eyebrowY, 0.12);
      rightEyebrowRef.current.position.y = THREE.MathUtils.lerp(rightEyebrowRef.current.position.y, eyebrowY, 0.12);
      leftEyebrowRef.current.rotation.z = THREE.MathUtils.lerp(leftEyebrowRef.current.rotation.z, eyebrowRotZ, 0.12);
      rightEyebrowRef.current.rotation.z = THREE.MathUtils.lerp(rightEyebrowRef.current.rotation.z, -eyebrowRotZ, 0.12);
    }

    // Organic torso sway/twisting alongside body floating
    let bodyRotZ = Math.sin(time * 1.5) * 0.05;
    let bodyRotX = Math.cos(time * 1.5) * 0.025;
    let bodyRotY = Math.sin(time * 0.8) * 0.035;

    if (bodyRef.current) {
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, bodyY, 0.15);
      bodyRef.current.rotation.z = THREE.MathUtils.lerp(bodyRef.current.rotation.z, bodyRotZ, 0.1);
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, bodyX + bodyRotX, 0.1);
      bodyRef.current.rotation.y = THREE.MathUtils.lerp(bodyRef.current.rotation.y, bodyRotY, 0.1);
    }

    // Pigtail secondary sway
    if (leftPigtailRef.current && rightPigtailRef.current) {
      const pigtailSwing = Math.sin(time * 2.8) * 0.12;
      leftPigtailRef.current.rotation.z = pigtailSwing + (currentAction === 'celebrate' ? Math.sin(time * 14) * 0.25 : 0);
      rightPigtailRef.current.rotation.z = -pigtailSwing - (currentAction === 'celebrate' ? Math.sin(time * 14) * 0.25 : 0);
    }

    // Hair Bangs secondary physics
    if (leftBangRef.current && rightBangRef.current) {
      const bangFloat = Math.sin(time * 3.4) * 0.04;
      leftBangRef.current.rotation.x = 0.4 + bangFloat;
      rightBangRef.current.rotation.x = 0.4 - bangFloat;
    }

    // Floating UI halo rotation
    if (floatingPanelRef.current) {
      floatingPanelRef.current.rotation.y = time * 0.5;
      floatingPanelRef.current.position.y = Math.sin(time * 1.5) * 0.05;
    }

    // Soft Cyber Cat Ear Twitching (twitching periodically every few seconds)
    let targetLeftEarRotZ = 0.3;
    let targetRightEarRotZ = -0.3;
    const twitchCycle = time % 3.6;
    if (twitchCycle < 0.2) {
      targetLeftEarRotZ = 0.3 + Math.sin(time * 40) * 0.12;
    } else if (twitchCycle > 1.8 && twitchCycle < 2.0) {
      targetRightEarRotZ = -0.3 + Math.sin(time * 40) * 0.12;
    }

    if (leftEarRef.current) {
      leftEarRef.current.rotation.z = THREE.MathUtils.lerp(leftEarRef.current.rotation.z, targetLeftEarRotZ, 0.15);
    }
    if (rightEarRef.current) {
      rightEarRef.current.rotation.z = THREE.MathUtils.lerp(rightEarRef.current.rotation.z, targetRightEarRotZ, 0.15);
    }

    // Mouth animation (Happy smile, talking lips, sleep restful loop)
    if (mouthRef.current) {
      if (currentAction === 'talk') {
        const mouthOpennessY = 0.25 + THREE.MathUtils.clamp(Math.abs(Math.sin(time * 16)) * 1.7, 0.2, 1.8);
        const mouthOpennessX = 0.95 + Math.sin(time * 6) * 0.12;
        mouthRef.current.scale.set(mouthOpennessX, mouthOpennessY, 1.0);
      } else if (currentAction === 'celebrate') {
        mouthRef.current.scale.set(1.5, 1.6, 1.0); // Broad joyful circle mouth
      } else if (currentAction === 'think') {
        mouthRef.current.scale.set(0.40, 0.35, 1.0); // Contemplative dot mouth
      } else if (currentAction === 'sleep') {
        mouthRef.current.scale.set(0.65, 0.18, 1.0); // Peaceful sleepy breathing line
      } else {
        mouthRef.current.scale.set(0.9, 0.5 + Math.sin(time * 1.2) * 0.08, 1.0); // Normal cute smile
      }
    }

    // Floating Sparkles and Star Dust orbiting
    if (sparklesGroupRef.current) {
      sparklesGroupRef.current.rotation.y = time * 0.42;
      sparklesGroupRef.current.position.y = Math.sin(time * 1.7) * 0.06;
      sparklesGroupRef.current.children.forEach((spark, idx) => {
        const bounceScale = 0.03 + Math.abs(Math.sin(time * 4.2 + idx * 1.4)) * 0.03;
        spark.scale.setScalar(bounceScale);
        spark.rotation.z = time * (1.1 + idx * 0.3);
      });
    }

    // Hanging boot feet leg movements
    if (leftLegRef.current && rightLegRef.current) {
      const legSwing = Math.sin(time * 2.1) * 0.06;
      leftLegRef.current.rotation.z = THREE.MathUtils.lerp(leftLegRef.current.rotation.z, legSwing + (currentAction === 'celebrate' ? Math.sin(time * 12) * 0.15 : 0), 0.1);
      rightLegRef.current.rotation.z = THREE.MathUtils.lerp(rightLegRef.current.rotation.z, -legSwing + (currentAction === 'celebrate' ? Math.cos(time * 12) * 0.15 : 0), 0.1);
      
      const legBendX = currentAction === 'celebrate' ? -0.25 : 0;
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, legBendX, 0.1);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, legBendX, 0.1);
    }

    // Dynamic Blinks or Slept state closed eyes
    let targetEyeY = 1.0;
    if (currentAction === 'sleep') {
      targetEyeY = 0.04; // Fully closed
    } else {
      const blinkCycle = time % 3.8;
      const isBlinking = blinkCycle < 0.14;
      targetEyeY = isBlinking ? 0.04 : 1.0;
    }

    if (leftEyeRef.current) {
      leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, targetEyeY, 0.28);
    }
    if (rightEyeRef.current) {
      rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, targetEyeY, 0.28);
    }

    // Floating Companion Drone micro hover
    if (droneRef.current) {
      droneRef.current.position.y = 0.3 + Math.sin(time * 2.3) * 0.08;
      droneRef.current.position.x = -0.74 + Math.cos(time * 1.6) * 0.05;
      droneRef.current.position.z = 0.16 + Math.sin(time * 1.6) * 0.05;
      droneRef.current.rotation.y = time * 0.75;
      droneRef.current.rotation.z = Math.sin(time * 1.9) * 0.08;
    }

    // Floating Sleep bubbles ascending
    if (currentAction === 'sleep' && sleepBubblesRef.current) {
      sleepBubblesRef.current.children.forEach((bubble, idx) => {
        bubble.position.y = ((time * 0.35 + idx * 0.28) % 0.6) - 0.1;
        bubble.position.x = Math.sin(time * 1.8 + idx) * 0.042;
        bubble.scale.setScalar(0.012 + (0.045 - (bubble.position.y * 0.045)));
      });
    }
  });

  return (
    <group position={[0, -0.2, 0]} scale={[1.4, 1.4, 1.4]}>
      {/* Dynamic Ambient Ground Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} receiveShadow>
        <planeGeometry args={[3, 3]} />
        <meshBasicMaterial color="#050510" opacity={0.35} transparent />
      </mesh>

      {/* Main Skeleton Node */}
      <group ref={bodyRef} position={[0, -0.4, 0]}>
        
        {/* ================= TORSO & RED-BLACK COAT ================= */}
        {/* Underbody armor (black crop top) */}
        <mesh position={[0, 0.1, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.18, 0.6, 12]} />
          <meshPhongMaterial color="#121218" shininess={30} />
        </mesh>

        {/* Sleek red-and-black protective jacket outer shell */}
        <mesh position={[0, 0.15, 0.02]} castShadow>
          <cylinderGeometry args={[0.28, 0.25, 0.48, 12]} />
          <meshStandardMaterial 
            color="#ff1a40" 
            roughness={0.2} 
            metalness={0.1} 
            emissive="#6e0012" 
            emissiveIntensity={0.8}
          />
        </mesh>

        {/* GLOWING CIRCUIT PATTERNS on the suit fabric */}
        {/* Left chest circuit vertical strip */}
        <mesh position={[-0.11, 0.12, 0.185]} rotation={[0.08, 0.14, 0]}>
          <boxGeometry args={[0.015, 0.15, 0.005]} />
          <meshStandardMaterial color="#00ffcc" emissive="#00f3ff" emissiveIntensity={3.2} />
        </mesh>
        {/* Left chest horizontal circuit branch */}
        <mesh position={[-0.13, 0.04, 0.188]} rotation={[0.08, 0.14, 0.1]}>
          <boxGeometry args={[0.05, 0.012, 0.005]} />
          <meshStandardMaterial color="#ff007f" emissive="#ff0066" emissiveIntensity={3.2} />
        </mesh>
        {/* Right chest circuit vertical strip */}
        <mesh position={[0.11, 0.12, 0.185]} rotation={[0.08, -0.14, 0]}>
          <boxGeometry args={[0.015, 0.15, 0.005]} />
          <meshStandardMaterial color="#00ffcc" emissive="#00f3ff" emissiveIntensity={3.2} />
        </mesh>
        {/* Right chest horizontal circuit branch */}
        <mesh position={[0.13, 0.04, 0.188]} rotation={[0.08, -0.14, -0.1]}>
          <boxGeometry args={[0.05, 0.012, 0.005]} />
          <meshStandardMaterial color="#ff007f" emissive="#ff0066" emissiveIntensity={3.2} />
        </mesh>

        {/* Premium Emissive Hexagonal Techfest Chest Logo */}
        <group position={[0, 0.18, 0.222]} rotation={[0.08, 0, 0]}>
          {/* Glowing neon hexagonal cyber bezel */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.052, 0.052, 0.012, 6]} />
            <meshStandardMaterial color="#0b0b12" emissive="#00ffff" emissiveIntensity={3.5} />
          </mesh>
          {/* Techfest Emblem T horizontal core bar */}
          <mesh position={[0, 0.01, 0.008]}>
            <boxGeometry args={[0.052, 0.008, 0.004]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2.0} />
          </mesh>
          {/* Techfest Emblem T vertical stem */}
          <mesh position={[0, -0.012, 0.008]}>
            <boxGeometry args={[0.008, 0.035, 0.004]} />
            <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2.0} />
          </mesh>
        </group>

        {/* Cyberpunk high neck collar and choker ring */}
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 0.08, 10]} />
          <meshPhongMaterial color="#ff1e46" />
        </mesh>
        <mesh position={[0, 0.425, 0.01]} castShadow>
          <torusGeometry args={[0.075, 0.015, 8, 16]} />
          <meshBasicMaterial color="#111115" />
        </mesh>


        {/* ================= SKELETON CHIBI HEAD (UPGRADED TO 60% PROPORTIONAL VOLUME) ================= */}
        <group ref={headRef} position={[0, 0.65, -0.01]} scale={[1.45, 1.45, 1.45]}>
          
          {/* Face Mesh (Chibi Skin) */}
          <mesh castShadow>
            <sphereGeometry args={[0.22, 18, 18]} />
            <meshStandardMaterial color="#fcebd3" roughness={0.4} />
          </mesh>

          {/* Futuristic Headset / Headphones band over top of head */}
          <mesh position={[0, 0.15, -0.05]}>
            <torusGeometry args={[0.24, 0.02, 8, 30, Math.PI]} />
            <meshStandardMaterial color="#1a1a24" roughness={0.4} />
          </mesh>
          {/* Left Earcup */}
          <mesh position={[-0.23, 0.06, -0.02]} rotation={[0, 0.2, 0.4]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.055, 12]} />
            <meshStandardMaterial color="#0f0f15" roughness={0.3} />
          </mesh>
          {/* Left earcup LED ring */}
          <mesh position={[-0.255, 0.06, -0.02]} rotation={[0, 0.2, 0.4]}>
            <torusGeometry args={[0.052, 0.008, 6, 16]} />
            <meshBasicMaterial color="#ff1133" />
          </mesh>
          {/* Right Earcup */}
          <mesh position={[0.23, 0.06, -0.02]} rotation={[0, -0.2, -0.4]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.055, 12]} />
            <meshStandardMaterial color="#0f0f15" roughness={0.3} />
          </mesh>
          {/* Right earcup LED ring */}
          <mesh position={[0.255, 0.06, -0.02]} rotation={[0, -0.2, -0.4]}>
            <torusGeometry args={[0.052, 0.008, 6, 16]} />
            <meshBasicMaterial color="#00ffcc" />
          </mesh>

          {/* Interactive Cyber HUD patch on left cheek */}
          <mesh position={[0.09, -0.05, 0.18]} rotation={[0, 0.2, 0]}>
            <boxGeometry args={[0.03, 0.03, 0.01]} />
            <meshBasicMaterial color="#ff1133" />
          </mesh>

          {/* UPGRADED PANORAMIC HOLOGRAM PILOT VISOR */}
          <mesh position={[0, -0.01, 0.134]} rotation={[0.1, 0, 0]}>
            <cylinderGeometry args={[0.222, 0.225, 0.08, 24, 1, true, -Math.PI / 3, Math.PI * 2/3]} />
            <meshPhysicalMaterial 
              color="#00f3ff" 
              transparent 
              opacity={0.65} 
              roughness={0.12} 
              transmission={0.8}
              thickness={0.05}
              side={THREE.DoubleSide}
              emissive="#00f3ff"
              emissiveIntensity={1.2}
            />
          </mesh>
          <mesh position={[0, 0.02, 0.208]} rotation={[0.1, 0, 0]}>
            <boxGeometry args={[0.15, 0.003, 0.002]} />
            <meshBasicMaterial color="#00ffff" />
          </mesh>
          <mesh position={[0, -0.02, 0.208]} rotation={[0.1, 0, 0]}>
            <boxGeometry args={[0.15, 0.003, 0.002]} />
            <meshBasicMaterial color="#ff007f" />
          </mesh>

          {/* LARGE EXPRESSIVE GLOWING EYES (Cyan Left, Magenta Right inside tracking groups) */}
          <group ref={leftEyeRef} position={[-0.075, 0.01, 0.185]} rotation={[0.05, -0.1, 0]}>
            <mesh>
              <planeGeometry args={[0.065, 0.04]} />
              <meshStandardMaterial color="#000000" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.002]}>
              <planeGeometry args={[0.06, 0.036]} />
              <meshStandardMaterial 
                color="#00ffff" 
                emissive="#00ffff" 
                emissiveIntensity={3.2} 
              />
            </mesh>
            <mesh position={[-0.01, 0.008, 0.004]}>
              <circleGeometry args={[0.012, 16]} />
              <meshBasicMaterial color="#ffffff" opacity={0.9} transparent />
            </mesh>
            <mesh position={[0, 0.02, 0.003]}>
              <boxGeometry args={[0.07, 0.004, 0.01]} />
              <meshBasicMaterial color="#1a1a24" />
            </mesh>
          </group>

          <group ref={rightEyeRef} position={[0.075, 0.01, 0.185]} rotation={[0.05, 0.1, 0]}>
            <mesh>
              <planeGeometry args={[0.065, 0.04]} />
              <meshStandardMaterial color="#000000" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.002]}>
              <planeGeometry args={[0.06, 0.036]} />
              <meshStandardMaterial 
                color="#ff007f" 
                emissive="#ff0066" 
                emissiveIntensity={3.2} 
              />
            </mesh>
            <mesh position={[-0.01, 0.008, 0.004]}>
              <circleGeometry args={[0.012, 16]} />
              <meshBasicMaterial color="#ffffff" opacity={0.9} transparent />
            </mesh>
            <mesh position={[0, 0.02, 0.003]}>
              <boxGeometry args={[0.07, 0.004, 0.01]} />
              <meshBasicMaterial color="#1a1a24" />
            </mesh>
          </group>

          {/* Animated Eyebrows (Emits expressive movements) */}
          <group ref={leftEyebrowRef} position={[-0.075, 0.072, 0.19]} rotation={[0, 0, 0.05]}>
            <mesh>
              <boxGeometry args={[0.035, 0.007, 0.005]} />
              <meshBasicMaterial color="#121218" />
            </mesh>
          </group>
          <group ref={rightEyebrowRef} position={[0.075, 0.072, 0.19]} rotation={[0, 0, -0.05]}>
            <mesh>
              <boxGeometry args={[0.035, 0.007, 0.005]} />
              <meshBasicMaterial color="#121218" />
            </mesh>
          </group>

          {/* Subtle Cute Anime Smile Expression */}
          <mesh ref={mouthRef} position={[0, -0.075, 0.202]} rotation={[0, 0, Math.PI]}>
            <ringGeometry args={[0, 0.022, 32, 1, 0, Math.PI]} />
            <meshBasicMaterial color="#df1a41" side={THREE.DoubleSide} />
          </mesh>

          {/* Floating Orbiting Star Sparkles */}
          <group ref={sparklesGroupRef}>
            <mesh position={[0.26, 0.22, 0.08]} rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[0.5, 0.5, 0.5]} />
              <meshBasicMaterial color="#ff4fb2" />
            </mesh>
            <mesh position={[-0.26, 0.15, 0.14]} rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[0.4, 0.4, 0.4]} />
              <meshBasicMaterial color="#00ffcc" />
            </mesh>
            <mesh position={[0.18, 0.28, -0.08]} rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[0.3, 0.3, 0.3]} />
              <meshBasicMaterial color="#ffde00" />
            </mesh>
            <mesh position={[-0.18, 0.3, -0.12]} rotation={[0, 0, Math.PI / 4]}>
              <boxGeometry args={[0.26, 0.26, 0.26]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>

          {/* ================= REFINED SNOW WHITE HAIR WITH NEON ACCENTS ================= */}
          {/* Main White Hair Cap */}
          <mesh position={[0, 0.05, -0.02]} castShadow>
            <sphereGeometry args={[0.235, 18, 18]} />
            <meshStandardMaterial color="#f8fcff" roughness={0.35} metalness={0.05} />
          </mesh>
          
          {/* Back Volume Hair Cap */}
          <mesh position={[0, -0.08, -0.06]} castShadow>
            <sphereGeometry args={[0.22, 14, 14]} />
            <meshStandardMaterial color="#f0f5fa" roughness={0.35} />
          </mesh>

          {/* White Hair Front Bangs */}
          <mesh ref={leftBangRef} position={[-0.08, 0.12, 0.17]} rotation={[0.4, -0.3, 0.15]} castShadow>
            <coneGeometry args={[0.065, 0.26, 4]} />
            <meshPhongMaterial color="#f2f6fc" />
          </mesh>
          <mesh ref={rightBangRef} position={[0.08, 0.12, 0.17]} rotation={[0.4, 0.3, -0.15]} castShadow>
            <coneGeometry args={[0.065, 0.26, 4]} />
            <meshPhongMaterial color="#f2f6fc" />
          </mesh>

          {/* Cyber Highlight Streaks: Neon Cyan and Neon Magenta */}
          {/* Cyber Cyan Left Streak */}
          <mesh position={[-0.13, 0.05, 0.16]} rotation={[0.5, -0.4, 0.1]} castShadow>
            <coneGeometry args={[0.032, 0.22, 4]} />
            <meshStandardMaterial color="#00ffcc" emissive="#00f3ff" emissiveIntensity={2.0} />
          </mesh>
          {/* Cyber Magenta Right Streak */}
          <mesh position={[0.13, 0.05, 0.16]} rotation={[0.5, 0.4, -0.1]} castShadow>
            <coneGeometry args={[0.032, 0.22, 4]} />
            <meshStandardMaterial color="#ff0066" emissive="#ff0066" emissiveIntensity={2.0} />
          </mesh>

          {/* Soft Cyber Cat Ears (Twitches and has glowing magenta/cyan inner details) */}
          <group ref={leftEarRef} position={[-0.15, 0.21, 0.02]} rotation={[0, 0, 0.3]}>
            <mesh castShadow>
              <coneGeometry args={[0.085, 0.17, 4]} />
              <meshPhongMaterial color="#f5f9ff" />
            </mesh>
            {/* Inner glowing cyber ear detail (Magenta) */}
            <mesh position={[0, -0.015, 0.02]} rotation={[0, 0, 0]}>
              <coneGeometry args={[0.045, 0.10, 4]} />
              <meshStandardMaterial color="#ff0066" emissive="#ff0066" emissiveIntensity={2.5} />
            </mesh>
          </group>

          <group ref={rightEarRef} position={[0.15, 0.21, 0.02]} rotation={[0, 0, -0.3]}>
            <mesh castShadow>
              <coneGeometry args={[0.085, 0.17, 4]} />
              <meshPhongMaterial color="#f5f9ff" />
            </mesh>
            {/* Inner glowing cyber ear detail (Cyan) */}
            <mesh position={[0, -0.015, 0.02]} rotation={[0, 0, 0]}>
              <coneGeometry args={[0.045, 0.10, 4]} />
              <meshStandardMaterial color="#00ffff" emissive="#00f3ff" emissiveIntensity={2.5} />
            </mesh>
          </group>

          {/* Cyber Ribbon/Ties on Buns */}
          <mesh position={[-0.15, 0.15, 0.02]}>
            <torusGeometry args={[0.075, 0.012, 6, 12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.15, 0.15, 0.02]}>
            <torusGeometry args={[0.075, 0.012, 6, 12]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          {/* Dual Pigtails secondary motion columns */}
          <group position={[-0.19, 0.12, -0.05]}>
            <mesh ref={leftPigtailRef} position={[-0.1, -0.21, 0]} rotation={[0, 0, 0.3]} castShadow>
              <coneGeometry args={[0.042, 0.48, 5]} />
              <meshPhongMaterial color="#f8fcff" />
            </mesh>
          </group>
          <group position={[0.19, 0.12, -0.05]}>
            <mesh ref={rightPigtailRef} position={[0.1, -0.21, 0]} rotation={[0, 0, -0.3]} castShadow>
              <coneGeometry args={[0.042, 0.48, 5]} />
              <meshPhongMaterial color="#f8fcff" />
            </mesh>
          </group>

          {/* Sleeping Bubbles/Zzz floating indicators inside the head sphere coords */}
          {currentAction === 'sleep' && (
            <group ref={sleepBubblesRef} position={[0.22, 0.12, 0.08]}>
              <mesh position={[0, 0, 0]}>
                <sphereGeometry args={[0.038]} />
                <meshStandardMaterial color="#00ffcc" emissive="#00ffff" emissiveIntensity={2.0} transparent opacity={0.65} />
              </mesh>
              <mesh position={[0.1, 0.12, -0.04]}>
                <sphereGeometry args={[0.025]} />
                <meshStandardMaterial color="#ff007f" emissive="#ff0066" emissiveIntensity={2.0} transparent opacity={0.55} />
              </mesh>
              <mesh position={[-0.05, 0.24, 0.02]}>
                <sphereGeometry args={[0.016]} />
                <meshStandardMaterial color="#00ffcc" emissive="#00ffcc" emissiveIntensity={2.0} transparent opacity={0.45} />
              </mesh>
            </group>
          )}

        </group>

        {/* ================= ARMS, SLEEVES & WRIST UI ================= */}
        {/* Left arm sleeve and glove */}
        <group ref={leftArmRef} position={[-0.32, 0.22, 0]}>
          <mesh position={[-0.05, 0.05, 0]} castShadow>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshStandardMaterial color="#ff1133" emissive="#440000" />
          </mesh>
          <mesh position={[-0.08, -0.18, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.08, 0.38, 10]} />
            <meshStandardMaterial color="#ff1133" roughness={0.3} />
          </mesh>
          {/* Cybernetic hand glove */}
          <mesh position={[-0.08, -0.38, 0]} castShadow>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshPhongMaterial color="#ffffff" />
          </mesh>
          {/* Left glove neon finger dot */}
          <mesh position={[-0.08, -0.42, 0.02]}>
            <boxGeometry args={[0.015, 0.04, 0.014]} />
            <meshBasicMaterial color="#00ffcc" />
          </mesh>

          {/* Floating Holographic Wrist Interfacing band */}
          <group position={[-0.08, -0.28, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.085, 0.005, 4, 16]} />
              <meshBasicMaterial color="#00fff3" transparent opacity={0.65} />
            </mesh>
            <mesh position={[0.07, 0.01, 0]} scale={[0.012, 0.012, 0.012]}>
              <boxGeometry />
              <meshBasicMaterial color="#ff1133" />
            </mesh>
            <mesh position={[-0.07, -0.01, 0]} scale={[0.012, 0.008, 0.012]}>
              <boxGeometry />
              <meshBasicMaterial color="#00ffcc" />
            </mesh>
          </group>
        </group>

        {/* Right arm sleeve & glove */}
        <group ref={rightArmRef} position={[0.32, 0.22, 0]}>
          <mesh position={[0.05, 0.05, 0]} castShadow>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshStandardMaterial color="#ff1133" emissive="#440000" />
          </mesh>
          <mesh position={[0.08, -0.18, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.08, 0.38, 10]} />
            <meshStandardMaterial color="#ff1133" roughness={0.3} />
          </mesh>
          {/* Cybernetic hand glove */}
          <mesh position={[0.08, -0.38, 0]} castShadow>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshPhongMaterial color="#ffffff" />
          </mesh>
          {/* Laser Pointer beam ray during pointing */}
          {currentAction === 'point' && (
            <mesh position={[0, -1.2, 0.6]} rotation={[0.4, 0, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 3, 6]} />
              <meshBasicMaterial color="#ff1133" transparent opacity={0.6} />
            </mesh>
          )}
        </group>


        {/* ================= LOWER BODY, BELT, PLEATED SKIRT ================= */}
        {/* Sleek pleated waistband */}
        <mesh position={[0, -0.22, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.22, 0.1, 12]} />
          <meshPhongMaterial color="#0e0e14" />
        </mesh>
        {/* Glowing holographic belt buckle */}
        <mesh position={[0, -0.22, 0.201]}>
          <boxGeometry args={[0.06, 0.03, 0.011]} />
          <meshBasicMaterial color="#00ffff" />
        </mesh>

        {/* Pleated skirt */}
        <mesh position={[0, -0.38, 0]} castShadow>
          <coneGeometry args={[0.32, 0.25, 14]} />
          <meshPhongMaterial color="#1a1a24" flatShading />
        </mesh>
        
        {/* Under skirt glowing neon lace layer */}
        <mesh position={[0, -0.46, 0]} castShadow>
          <cylinderGeometry args={[0.27, 0.28, 0.08, 14]} />
          <meshBasicMaterial color="#ff1133" transparent opacity={0.7} />
        </mesh>

        {/* Left high boot and glowing sole */}
        <group ref={leftLegRef} position={[-0.11, -0.5, 0]}>
          <mesh position={[0, -0.15, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.055, 0.35, 8]} />
            <meshPhongMaterial color="#fcebd3" />
          </mesh>
          <mesh position={[0, -0.42, 0.01]} castShadow>
            <cylinderGeometry args={[0.08, 0.09, 0.35, 8]} />
            <meshStandardMaterial color="#0f0f15" roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.42, 0.101]}>
            <boxGeometry args={[0.015, 0.18, 0.011]} />
            <meshBasicMaterial color="#00ffcc" />
          </mesh>
          <mesh position={[0, -0.6, 0.04]} castShadow>
            <boxGeometry args={[0.1, 0.03, 0.16]} />
            <meshStandardMaterial color="#0a0a0f" roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.61, 0.04]}>
            <boxGeometry args={[0.102, 0.01, 0.162]} />
            <meshBasicMaterial color="#00ffcc" />
          </mesh>
        </group>

        {/* Right high boot and glowing sole */}
        <group ref={rightLegRef} position={[0.11, -0.5, 0]}>
          <mesh position={[0, -0.15, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.055, 0.35, 8]} />
            <meshPhongMaterial color="#fcebd3" />
          </mesh>
          <mesh position={[0, -0.42, 0.01]} castShadow>
            <cylinderGeometry args={[0.08, 0.09, 0.35, 8]} />
            <meshStandardMaterial color="#0f0f15" roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.42, 0.101]}>
            <boxGeometry args={[0.015, 0.18, 0.011]} />
            <meshBasicMaterial color="#ff1133" />
          </mesh>
          <mesh position={[0, -0.6, 0.04]} castShadow>
            <boxGeometry args={[0.1, 0.03, 0.16]} />
            <meshStandardMaterial color="#0a0a0f" roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.61, 0.04]}>
            <boxGeometry args={[0.102, 0.01, 0.162]} />
            <meshBasicMaterial color="#ff1133" />
          </mesh>
        </group>


        {/* ================= IN-SCENE EFFECTS & FLOATING HUD ACCESSORIES ================= */}
        {/* Cyan neck ring floating halo */}
        <mesh position={[0, 0.45, 0]} rotation={[1.4, 0.1, 0]}>
          <torusGeometry args={[0.3, 0.01, 8, 30]} />
          <meshBasicMaterial color="#00ffcc" transparent opacity={0.6} />
        </mesh>

        {/* Dual cyber wings on back */}
        <group position={[0, 0.1, -0.22]}>
          <mesh position={[-0.4, 0.2, -0.05]} rotation={[0.2, 0.5, -0.5]}>
            <boxGeometry args={[0.5, 0.15, 0.015]} />
            <meshBasicMaterial color="#ff1133" transparent opacity={0.4} />
          </mesh>
          <mesh position={[0.4, 0.2, -0.05]} rotation={[0.2, -0.5, 0.5]}>
            <boxGeometry args={[0.5, 0.15, 0.015]} />
            <meshBasicMaterial color="#ff1133" transparent opacity={0.4} />
          </mesh>
        </group>

        {/* Orbiting HUD panels, wireframe grids and cards */}
        <group ref={floatingPanelRef}>
          {/* Tech ground base ring */}
          <mesh position={[0, -1, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.1, 0.015, 4, 32]} />
            <meshBasicMaterial color="#00ffcc" transparent opacity={0.25} />
          </mesh>
          {/* Satellite cube node 1 */}
          <mesh position={[1, -0.2, 0.2]} scale={[0.05, 0.05, 0.05]}>
            <boxGeometry />
            <meshBasicMaterial color="#00ffcc" />
          </mesh>
          {/* Satellite cube node 2 */}
          <mesh position={[-1, 0.5, -0.2]} scale={[0.05, 0.05, 0.05]}>
            <boxGeometry />
            <meshBasicMaterial color="#ff1133" />
          </mesh>

          {/* DYNAMIC FLOATING INTERACTIVE HUD CARD (Glassmorphic panel dashboard detail) */}
          <group position={[0.68, 0.12, 0.18]} rotation={[0, -0.22, 0.05]}>
            <mesh>
              <boxGeometry args={[0.42, 0.32, 0.01]} />
              <meshPhysicalMaterial 
                color="#030514" 
                transparent 
                opacity={0.65} 
                transmission={0.45}
                thickness={0.02}
                roughness={0.2}
              />
            </mesh>
            <mesh position={[0, 0, 0.006]}>
              <boxGeometry args={[0.43, 0.33, 0.002]} />
              <meshBasicMaterial color="#ff1133" wireframe />
            </mesh>
            <mesh position={[-0.14, 0.11, 0.008]}>
              <boxGeometry args={[0.06, 0.015, 0.002]} />
              <meshBasicMaterial color="#00ffff" />
            </mesh>
            <mesh position={[0.02, 0.11, 0.008]}>
              <boxGeometry args={[0.2, 0.006, 0.002]} />
              <meshBasicMaterial color="rgba(255,255,255,0.3)" />
            </mesh>
            <mesh position={[-0.04, -0.05, 0.008]} rotation={[0, 0, 0.32]}>
              <boxGeometry args={[0.16, 0.003, 0.002]} />
              <meshBasicMaterial color="#00ffcc" />
            </mesh>
            <mesh position={[0.08, -0.01, 0.008]} rotation={[0, 0, -0.15]}>
              <boxGeometry args={[0.12, 0.003, 0.002]} />
              <meshBasicMaterial color="#ff1133" />
            </mesh>
          </group>

          {/* LOVELY FLOATING AI COMPANION DRONE */}
          <group ref={droneRef} position={[-0.7, 0.3, 0.2]}>
            <mesh castShadow>
              <sphereGeometry args={[0.09, 12, 12]} />
              <meshStandardMaterial color="#0f0f16" roughness={0.2} metalness={0.8} />
            </mesh>
            {/* Glowing neon pink protective bumper belt */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.11, 0.008, 4, 16]} />
              <meshBasicMaterial color="#ff1133" />
            </mesh>
            {/* Propeller nozzle */}
            <mesh position={[0, -0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.02, 0.01, 0.04, 8]} />
              <meshStandardMaterial color="#111115" />
            </mesh>
            {/* Glowing cyan thruster jet flame beam */}
            <mesh position={[0, -0.14, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.02, 0.08, 8]} />
              <meshBasicMaterial color="#00ffcc" transparent opacity={0.65} />
            </mesh>
            {/* Giant glowing cyan lens assistant eye */}
            <mesh position={[0, 0.01, 0.082]}>
              <sphereGeometry args={[0.026, 8, 8]} />
              <meshBasicMaterial color="#00ffff" />
            </mesh>
            {/* Cyber floating panel wings */}
            <mesh position={[-0.12, 0.02, 0]} rotation={[0.05, 0, 0.15]}>
              <boxGeometry args={[0.07, 0.012, 0.03]} />
              <meshBasicMaterial color="#00f3ff" transparent opacity={0.5} />
            </mesh>
            <mesh position={[0.12, 0.02, 0]} rotation={[0.05, 0, -0.15]}>
              <boxGeometry args={[0.07, 0.012, 0.03]} />
              <meshBasicMaterial color="#00f3ff" transparent opacity={0.5} />
            </mesh>
          </group>

        </group>

      </group>
    </group>
  );
}
