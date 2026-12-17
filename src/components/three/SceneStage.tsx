import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { FinishOption } from '../../data/voidData';
import { VoidHeadphonesModel } from './VoidHeadphonesModel';
import { StudioLighting } from './StudioLighting';
import { SoundWaves } from './SoundWaves';
import { CameraRig } from './CameraRig';

interface SceneStageProps {
  finish: FinishOption;
  showAnnotations: boolean;
}

export function SceneStage({ finish, showAnnotations }: SceneStageProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0.15, 0.15, 3.65], fov: 36, near: 0.1, far: 40 }}
      gl={{
        alpha: true,
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
    >
      <StudioLighting />
      <CameraRig />

      <VoidHeadphonesModel finish={finish} showAnnotations={showAnnotations} />
      <SoundWaves />
    </Canvas>
  );
}
