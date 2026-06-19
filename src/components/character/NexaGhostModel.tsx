import * as THREE from 'three';
import { NexaAction } from '../../types';

interface NexaGhostModelProps {
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  opacity: number;
  action: NexaAction;
}

export default function NexaGhostModel({ position, rotation, color, opacity, action }: NexaGhostModelProps) {
  // Standard structural scales of Chibi Nexa model
  let headX = 0;
  let headY = 0;
  let headZ = 0.02;

  let rarmX = 0;
  let rarmY = 0;
  let rarmZ = 0.4;

  let larmX = 0;
  let larmY = 0;
  let larmZ = -0.4;

  let bodyY = -0.45;

  // Render static action pose snapshots for the ghost silhouette
  switch (action) {
    case 'wave':
      rarmZ = Math.PI - 0.4;
      rarmX = 0.12;
      headZ = 0.06;
      break;

    case 'point':
      larmZ = -Math.PI / 2;
      larmY = 0.25;
      larmX = -0.2;
      rarmZ = 0.25;
      headY = -0.25;
      break;

    case 'think':
      rarmZ = 1.95;
      rarmY = -0.6;
      rarmX = -0.42;
      headZ = 0.18;
      headY = -0.15;
      break;

    case 'talk':
      larmZ = -0.4;
      rarmZ = 0.4;
      headX = 0.03;
      break;

    case 'celebrate':
      bodyY = -0.2;
      rarmZ = Math.PI - 0.35;
      larmZ = -Math.PI + 0.35;
      headZ = 0.08;
      break;

    case 'scan':
      headX = 0.1;
      rarmZ = 0.7;
      larmZ = -0.7;
      break;
  }

  // Common high-tech, glowing holographic wireframe material
  const ghostMaterial = (
    <meshBasicMaterial
      color={color}
      transparent
      opacity={opacity}
      wireframe
      depthWrite={false}
      blending={THREE.AdditiveBlending}
    />
  );

  return (
    <group position={position} rotation={rotation} scale={[1.4, 1.4, 1.4]}>
      {/* Outer Skeleton group with Chibi scaling factor */}
      <group position={[0, bodyY, 0]}>
        
        {/* Torso */}
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.25, 0.18, 0.6, 10]} />
          {ghostMaterial}
        </mesh>
        
        <mesh position={[0, 0.15, 0.02]}>
          <cylinderGeometry args={[0.28, 0.25, 0.48, 10]} />
          {ghostMaterial}
        </mesh>

        {/* Neck ring collar */}
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.08, 8]} />
          {ghostMaterial}
        </mesh>

        {/* Head and Hair Assembly */}
        <group position={[0, 0.65, -0.01]} scale={[1.45, 1.45, 1.45]} rotation={[headX, headY, headZ]}>
          {/* Main Face Cap */}
          <mesh>
            <sphereGeometry args={[0.22, 12, 12]} />
            {ghostMaterial}
          </mesh>

          {/* Headphones */}
          <mesh position={[0, 0.15, -0.05]}>
            <torusGeometry args={[0.24, 0.02, 6, 20, Math.PI]} />
            {ghostMaterial}
          </mesh>

          {/* Left/Right Earcups */}
          <mesh position={[-0.23, 0.06, -0.02]} rotation={[0, 0.2, 0.4]}>
            <cylinderGeometry args={[0.07, 0.07, 0.055, 8]} />
            {ghostMaterial}
          </mesh>
          <mesh position={[0.23, 0.06, -0.02]} rotation={[0, -0.2, -0.4]}>
            <cylinderGeometry args={[0.07, 0.07, 0.055, 8]} />
            {ghostMaterial}
          </mesh>

          {/* Visor shield */}
          <mesh position={[0, -0.01, 0.134]} rotation={[0.1, 0, 0]}>
            <cylinderGeometry args={[0.222, 0.225, 0.08, 16, 1, true, -Math.PI / 3, Math.PI * 2/3]} />
            {ghostMaterial}
          </mesh>

          {/* Cyber Hair Cap */}
          <mesh position={[0, 0.05, -0.02]}>
            <sphereGeometry args={[0.235, 12, 12]} />
            {ghostMaterial}
          </mesh>

          {/* Cat Ears */}
          <group position={[-0.15, 0.21, 0.02]} rotation={[0, 0, 0.3]}>
            <mesh>
              <coneGeometry args={[0.085, 0.17, 4]} />
              {ghostMaterial}
            </mesh>
          </group>
          <group position={[0.15, 0.21, 0.02]} rotation={[0, 0, -0.3]}>
            <mesh>
              <coneGeometry args={[0.085, 0.17, 4]} />
              {ghostMaterial}
            </mesh>
          </group>

          {/* Hair Pigtails */}
          <group position={[-0.19, 0.12, -0.05]}>
            <mesh position={[-0.1, -0.21, 0]} rotation={[0, 0, 0.3]}>
              <coneGeometry args={[0.042, 0.48, 4]} />
              {ghostMaterial}
            </mesh>
          </group>
          <group position={[0.19, 0.12, -0.05]}>
            <mesh position={[0.1, -0.21, 0]} rotation={[0, 0, -0.3]}>
              <coneGeometry args={[0.042, 0.48, 4]} />
              {ghostMaterial}
            </mesh>
          </group>
        </group>

        {/* Left Arm with sleeve */}
        <group position={[-0.32, 0.22, 0]} rotation={[larmX, larmY, larmZ]}>
          <mesh position={[-0.05, 0.05, 0]}>
            <sphereGeometry args={[0.12, 8, 8]} />
            {ghostMaterial}
          </mesh>
          <mesh position={[-0.08, -0.18, 0]}>
            <cylinderGeometry args={[0.11, 0.08, 0.38, 8]} />
            {ghostMaterial}
          </mesh>
        </group>

        {/* Right Arm with sleeve */}
        <group position={[0.32, 0.22, 0]} rotation={[rarmX, rarmY, rarmZ]}>
          <mesh position={[0.05, 0.05, 0]}>
            <sphereGeometry args={[0.12, 8, 8]} />
            {ghostMaterial}
          </mesh>
          <mesh position={[0.08, -0.18, 0]}>
            <cylinderGeometry args={[0.11, 0.08, 0.38, 8]} />
            {ghostMaterial}
          </mesh>
        </group>

        {/* Pleated Skirt */}
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.2, 0.22, 0.1, 10]} />
          {ghostMaterial}
        </mesh>
        <mesh position={[0, -0.38, 0]}>
          <coneGeometry args={[0.32, 0.25, 12]} />
          {ghostMaterial}
        </mesh>

        {/* Left Leg and high boot */}
        <group position={[-0.11, -0.5, 0]}>
          <mesh position={[0, -0.15, 0]}>
            <cylinderGeometry args={[0.065, 0.055, 0.35, 6]} />
            {ghostMaterial}
          </mesh>
          <mesh position={[0, -0.42, 0.01]}>
            <cylinderGeometry args={[0.08, 0.09, 0.35, 6]} />
            {ghostMaterial}
          </mesh>
          <mesh position={[0, -0.6, 0.04]}>
            <boxGeometry args={[0.1, 0.03, 0.16]} />
            {ghostMaterial}
          </mesh>
        </group>

        {/* Right Leg and high boot */}
        <group position={[0.11, -0.5, 0]}>
          <mesh position={[0, -0.15, 0]}>
            <cylinderGeometry args={[0.065, 0.055, 0.35, 6]} />
            {ghostMaterial}
          </mesh>
          <mesh position={[0, -0.42, 0.01]}>
            <cylinderGeometry args={[0.08, 0.09, 0.35, 6]} />
            {ghostMaterial}
          </mesh>
          <mesh position={[0, -0.6, 0.04]}>
            <boxGeometry args={[0.1, 0.03, 0.16]} />
            {ghostMaterial}
          </mesh>
        </group>

        {/* Cyber Wings */}
        <group position={[0, 0.1, -0.22]}>
          <mesh position={[-0.4, 0.2, -0.05]} rotation={[0.2, 0.5, -0.5]}>
            <boxGeometry args={[0.5, 0.15, 0.015]} />
            {ghostMaterial}
          </mesh>
          <mesh position={[0.4, 0.2, -0.05]} rotation={[0.2, -0.5, 0.5]}>
            <boxGeometry args={[0.5, 0.15, 0.015]} />
            {ghostMaterial}
          </mesh>
        </group>

      </group>
    </group>
  );
}
