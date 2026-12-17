import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { scrollState } from '../../state/scrollState';

const WAVE_RINGS = [0, 1, 2, 3, 4];

export function SoundWaves() {
  const groupRef = useRef<THREE.Group>(null);
  const leftRingsRef = useRef<(THREE.Mesh | null)[]>([]);
  const rightRingsRef = useRef<(THREE.Mesh | null)[]>([]);

  const material = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: '#e8ecf0',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
  }, []);

  const ringMaterialsLeft = useMemo(
    () => WAVE_RINGS.map(() => material.clone()),
    [material]
  );
  const ringMaterialsRight = useMemo(
    () => WAVE_RINGS.map(() => material.clone()),
    [material]
  );

  useFrame((state) => {
    const visibility = scrollState.soundWaves;
    if (groupRef.current) {
      groupRef.current.visible = visibility > 0.01;
    }
    if (visibility <= 0.01) return;

    const t = state.clock.getElapsedTime();

    WAVE_RINGS.forEach((_, idx) => {
      const phase = (t * 0.55 + idx * 0.2) % 1;
      const scale = 0.45 + phase * 1.65;
      const alpha = Math.sin(phase * Math.PI) * 0.55 * visibility;

      const meshL = leftRingsRef.current[idx];
      const meshR = rightRingsRef.current[idx];

      if (meshL) {
        meshL.scale.setScalar(scale);
        meshL.position.x = -0.85 - phase * 1.2;
        ringMaterialsLeft[idx].opacity = alpha;
      }
      if (meshR) {
        meshR.scale.setScalar(scale);
        meshR.position.x = 0.85 + phase * 1.2;
        ringMaterialsRight[idx].opacity = alpha;
      }
    });
  });

  return (
    <group ref={groupRef} visible={false} rotation={[0, -0.38, 0]}>
      {WAVE_RINGS.map((_, idx) => (
        <group key={idx}>
          <mesh
            ref={(el) => {
              leftRingsRef.current[idx] = el;
            }}
            position={[-0.85, -0.08, 0]}
            rotation={[0, Math.PI / 2, 0]}
            material={ringMaterialsLeft[idx]}
          >
            <ringGeometry args={[0.38, 0.40, 64]} />
          </mesh>
          <mesh
            ref={(el) => {
              rightRingsRef.current[idx] = el;
            }}
            position={[0.85, -0.08, 0]}
            rotation={[0, Math.PI / 2, 0]}
            material={ringMaterialsRight[idx]}
          >
            <ringGeometry args={[0.38, 0.40, 64]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
