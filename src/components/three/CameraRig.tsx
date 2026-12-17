import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { scrollState } from '../../state/scrollState';

interface CameraWaypoint {
  pos: [number, number, number];
  look: [number, number, number];
}

const WAYPOINTS: CameraWaypoint[] = [
  // 01 Emergence (Hero framing matching img/01.jpg)
  { pos: [0.15, 0.15, 3.65], look: [0, 0.15, 0] },
  // 02 Ear Cups Orbit (Close around concentric brushed aluminum & vents)
  { pos: [2.25, 0.12, 1.55], look: [0.75, -0.05, 0] },
  // 03 Exploded Architecture (Wide 3/4 to show all separated layers)
  { pos: [1.65, 0.55, 4.15], look: [0, 0.05, 0] },
  // 04 Engineering Telemetry (Exploded view with crisp annotations)
  { pos: [0.45, 0.35, 4.45], look: [0, 0.1, 0] },
  // 05 Driver Deep-Dive (Zoom into 45mm Beryllium Driver & Copper Coil)
  { pos: [1.75, -0.08, 1.45], look: [1.05, -0.08, 0] },
  // 06 Sound Waves (Wide front-3/4 to see radiating acoustic waves)
  { pos: [0.85, 0.25, 4.35], look: [0, 0.05, 0] },
  // 07 Reassembly (Smooth opposite 3/4)
  { pos: [-1.45, 0.22, 3.45], look: [0, 0.12, 0] },
  // 08 Color Configurator (Clean hero 3/4)
  { pos: [0.35, 0.15, 3.55], look: [0, 0.12, 0] },
];

export function CameraRig() {
  const { camera } = useThree();
  const targetLook = useRef(new THREE.Vector3(0, 0.15, 0));
  const desiredPos = useRef(new THREE.Vector3());
  const desiredLook = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const p = THREE.MathUtils.clamp(scrollState.progress, 0, 1);
    const totalSegments = WAYPOINTS.length - 1;
    const scaled = p * totalSegments;
    const idx = Math.min(Math.floor(scaled), totalSegments - 1);
    const t = scaled - idx;
    const smoothT = t * t * (3 - 2 * t);

    const a = WAYPOINTS[idx];
    const b = WAYPOINTS[idx + 1];

    desiredPos.current.set(
      THREE.MathUtils.lerp(a.pos[0], b.pos[0], smoothT),
      THREE.MathUtils.lerp(a.pos[1], b.pos[1], smoothT),
      THREE.MathUtils.lerp(a.pos[2], b.pos[2], smoothT)
    );

    desiredLook.current.set(
      THREE.MathUtils.lerp(a.look[0], b.look[0], smoothT),
      THREE.MathUtils.lerp(a.look[1], b.look[1], smoothT),
      THREE.MathUtils.lerp(a.look[2], b.look[2], smoothT)
    );

    const damp = 1 - Math.exp(-5.5 * delta);
    camera.position.lerp(desiredPos.current, damp);
    targetLook.current.lerp(desiredLook.current, damp);
    camera.lookAt(targetLook.current);
  });

  return null;
}
