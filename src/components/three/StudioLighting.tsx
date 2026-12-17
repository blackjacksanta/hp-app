import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { scrollState } from '../../state/scrollState';

export function StudioLighting() {
  const cursorSpotRef = useRef<THREE.SpotLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);

  useFrame((state, delta) => {
    const damp = 1 - Math.exp(-5 * delta);
    if (cursorSpotRef.current) {
      const targetX = scrollState.pointerX * 2.5;
      const targetY = 3.8 + scrollState.pointerY * 1.2;
      cursorSpotRef.current.position.x = THREE.MathUtils.lerp(
        cursorSpotRef.current.position.x,
        targetX,
        damp
      );
      cursorSpotRef.current.position.y = THREE.MathUtils.lerp(
        cursorSpotRef.current.position.y,
        targetY,
        damp
      );
    }

    if (rimLightRef.current) {
      const p = scrollState.progress;
      const t = state.clock.getElapsedTime();
      const sweepX = p < 0.14 ? Math.sin(p * 22 + t * 0.4) * 4.5 : -3.8;
      rimLightRef.current.position.x = THREE.MathUtils.lerp(
        rimLightRef.current.position.x,
        sweepX,
        damp
      );
    }
  });

  return (
    <>
      <ambientLight intensity={0.2} color="#cfd6de" />

      {/* Cursor-following overhead studio spotlight */}
      <spotLight
        ref={cursorSpotRef}
        position={[0, 3.8, 2.2]}
        angle={0.62}
        penumbra={0.9}
        intensity={28}
        distance={16}
        color="#f6f4ef"
        castShadow
      />

      {/* Dramatic rim light */}
      <directionalLight
        ref={rimLightRef}
        position={[-3.8, 2.4, -3.5]}
        intensity={2.8}
        color="#e2e8f0"
      />

      {/* Front-right metallic key fill */}
      <directionalLight
        position={[4.0, 1.5, 4.2]}
        intensity={1.65}
        color="#f4f1ea"
      />

      {/* Left ear cup rim fill */}
      <directionalLight
        position={[-4.2, 0.8, 2.6]}
        intensity={1.25}
        color="#d8e0ea"
      />

      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 4, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={3.0}
            color="#ffffff"
            scale={[8, 1.6, 1]}
            position={[0, 4.2, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={2.2}
            color="#e2e6ec"
            scale={3.5}
            position={[4.5, 0.5, 2.0]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#d2d8e0"
            scale={[8, 0.8, 1]}
            position={[-4.5, 0.4, 2.0]}
            rotation={[0, Math.PI / 2, 0]}
          />
        </group>
      </Environment>
    </>
  );
}
