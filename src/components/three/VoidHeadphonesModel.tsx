import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { FinishOption, TECH_ANNOTATIONS } from '../../data/voidData';
import { scrollState } from '../../state/scrollState';

interface VoidHeadphonesModelProps {
  finish: FinishOption;
  showAnnotations: boolean;
}

/** Generate a concentric radial brushed-metal bump/roughness map */
function createConcentricBrushedTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    for (let r = 4; r < size / 2; r += 1.5) {
      const shade = 115 + Math.floor(Math.sin(r * 0.85) * 24 + (Math.random() - 0.5) * 18);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function VoidHeadphonesModel({
  finish,
  showAnnotations,
}: VoidHeadphonesModelProps) {
  const rootRef = useRef<THREE.Group>(null);
  const headbandRef = useRef<THREE.Group>(null);

  // Left & Right ear cup separable sub-assemblies (for Exploded View)
  const capLRef = useRef<THREE.Group>(null);
  const capRRef = useRef<THREE.Group>(null);
  const driverLRef = useRef<THREE.Group>(null);
  const driverRRef = useRef<THREE.Group>(null);
  const baffleLRef = useRef<THREE.Group>(null);
  const baffleRRef = useRef<THREE.Group>(null);
  const cushionLRef = useRef<THREE.Group>(null);
  const cushionRRef = useRef<THREE.Group>(null);

  const brushedTex = useMemo(() => createConcentricBrushedTexture(), []);

  // Sculpted Headband Curve
  const headbandGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.78, 0.56, 0),
      new THREE.Vector3(-0.72, 0.92, 0),
      new THREE.Vector3(-0.42, 1.18, 0),
      new THREE.Vector3(0, 1.27, 0),
      new THREE.Vector3(0.42, 1.18, 0),
      new THREE.Vector3(0.72, 0.92, 0),
      new THREE.Vector3(0.78, 0.56, 0),
    ]);
    return new THREE.TubeGeometry(curve, 64, 0.105, 24, false);
  }, []);

  const materials = useMemo(() => {
    const brushedAluminum = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.aluminumHex),
      metalness: finish.metalness,
      roughness: finish.roughness,
      bumpMap: brushedTex,
      bumpScale: 0.004,
      envMapIntensity: 1.75,
    });

    const polishedRim = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.accentHex),
      metalness: 0.96,
      roughness: 0.14,
      envMapIntensity: 1.9,
    });

    const leather = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.leatherHex),
      metalness: 0.06,
      roughness: 0.72,
    });

    const mattePlastic = new THREE.MeshStandardMaterial({
      color: '#111215',
      metalness: 0.18,
      roughness: 0.58,
    });

    const copperCoil = new THREE.MeshStandardMaterial({
      color: '#c87a4b',
      metalness: 0.92,
      roughness: 0.2,
    });

    const berylliumDome = new THREE.MeshStandardMaterial({
      color: '#bfc5cc',
      metalness: 0.9,
      roughness: 0.15,
      envMapIntensity: 1.8,
    });

    const emblemMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.accentHex),
      emissive: new THREE.Color(finish.accentHex),
      emissiveIntensity: 0.25,
      metalness: 0.96,
      roughness: 0.12,
    });

    return {
      brushedAluminum,
      polishedRim,
      leather,
      mattePlastic,
      copperCoil,
      berylliumDome,
      emblemMat,
    };
  }, [finish, brushedTex]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const damp = 1 - Math.exp(-7 * delta);

    // Subtle floating + pointer-driven rotation
    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(t * 1.1) * 0.035;
      const targetRotY = -0.38 + scrollState.pointerX * 0.28;
      const targetRotX = 0.08 + scrollState.pointerY * 0.14;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, damp);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, damp);
    }

    // Exploded view component separation
    const e = scrollState.explode;
    if (headbandRef.current) {
      headbandRef.current.position.y = THREE.MathUtils.lerp(headbandRef.current.position.y, e * 0.28, damp);
    }
    if (capRRef.current) capRRef.current.position.x = THREE.MathUtils.lerp(capRRef.current.position.x, e * 0.72, damp);
    if (capLRef.current) capLRef.current.position.x = THREE.MathUtils.lerp(capLRef.current.position.x, -e * 0.72, damp);

    if (driverRRef.current) driverRRef.current.position.x = THREE.MathUtils.lerp(driverRRef.current.position.x, e * 0.42, damp);
    if (driverLRef.current) driverLRef.current.position.x = THREE.MathUtils.lerp(driverLRef.current.position.x, -e * 0.42, damp);

    if (baffleRRef.current) baffleRRef.current.position.x = THREE.MathUtils.lerp(baffleRRef.current.position.x, e * 0.18, damp);
    if (baffleLRef.current) baffleLRef.current.position.x = THREE.MathUtils.lerp(baffleLRef.current.position.x, -e * 0.18, damp);

    if (cushionRRef.current) cushionRRef.current.position.x = THREE.MathUtils.lerp(cushionRRef.current.position.x, -e * 0.08, damp);
    if (cushionLRef.current) cushionLRef.current.position.x = THREE.MathUtils.lerp(cushionLRef.current.position.x, e * 0.08, damp);
  });

  const renderEarCup = (side: 'left' | 'right') => {
    const sign = side === 'right' ? 1 : -1;
    const capRef = side === 'right' ? capRRef : capLRef;
    const driverRef = side === 'right' ? driverRRef : driverLRef;
    const baffleRef = side === 'right' ? baffleRRef : baffleLRef;
    const cushionRef = side === 'right' ? cushionRRef : cushionLRef;

    return (
      <group position={[sign * 0.82, -0.08, 0]} rotation={[0, 0, sign * -0.08]}>
        {/* 1. Outer CNC Brushed Aluminum Cap + V Emblem + Acoustic Vents */}
        <group ref={capRef}>
          {/* Main cylindrical aluminum shell */}
          <mesh rotation={[0, 0, Math.PI / 2]} position={[sign * 0.14, 0, 0]} material={materials.brushedAluminum} castShadow>
            <cylinderGeometry args={[0.52, 0.54, 0.22, 64]} />
          </mesh>
          {/* Chamfered outer rim */}
          <mesh rotation={[0, Math.PI / 2, 0]} position={[sign * 0.24, 0, 0]} material={materials.polishedRim}>
            <torusGeometry args={[0.505, 0.02, 16, 64]} />
          </mesh>
          {/* Outer flat concentric brushed face */}
          <mesh rotation={[0, 0, Math.PI / 2]} position={[sign * 0.252, 0, 0]} material={materials.brushedAluminum}>
            <cylinderGeometry args={[0.50, 0.50, 0.01, 64]} />
          </mesh>
          {/* Iconic "V" Emblem centered on outer cap */}
          <group position={[sign * 0.262, 0, 0]} rotation={[0, sign > 0 ? 0 : Math.PI, 0]}>
            <mesh position={[0, 0, 0.026]} rotation={[0.42, 0, 0]} material={materials.emblemMat}>
              <boxGeometry args={[0.012, 0.125, 0.022]} />
            </mesh>
            <mesh position={[0, 0, -0.026]} rotation={[-0.42, 0, 0]} material={materials.emblemMat}>
              <boxGeometry args={[0.012, 0.125, 0.022]} />
            </mesh>
          </group>
          {/* 3-slot acoustic vents (top & bottom of cup housing) */}
          {[0.48, -0.48].map((yVent, vIdx) => (
            <group key={vIdx} position={[sign * 0.12, yVent, 0]}>
              {[-0.035, 0, 0.035].map((zSlot, sIdx) => (
                <mesh key={sIdx} position={[0, 0, zSlot]} material={materials.mattePlastic}>
                  <boxGeometry args={[0.06, 0.025, 0.016]} />
                </mesh>
              ))}
            </group>
          ))}
        </group>

        {/* 2. 45mm Beryllium Speaker Driver Assembly */}
        <group ref={driverRef}>
          {/* N52 Neodymium magnet housing */}
          <mesh rotation={[0, 0, Math.PI / 2]} position={[sign * 0.02, 0, 0]} material={materials.mattePlastic}>
            <cylinderGeometry args={[0.24, 0.26, 0.09, 40]} />
          </mesh>
          {/* Oxygen-free Copper Voice Coil */}
          <mesh rotation={[0, Math.PI / 2, 0]} position={[-sign * 0.02, 0, 0]} material={materials.copperCoil}>
            <torusGeometry args={[0.16, 0.026, 16, 48]} />
          </mesh>
          {/* 45mm Beryllium Dome Diaphragm */}
          <mesh rotation={[0, 0, Math.PI / 2]} position={[-sign * 0.04, 0, 0]} material={materials.berylliumDome}>
            <cylinderGeometry args={[0.34, 0.18, 0.045, 48]} />
          </mesh>
        </group>

        {/* 3. Inner Matte Acoustic Baffle */}
        <group ref={baffleRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[-sign * 0.06, 0, 0]} material={materials.mattePlastic}>
            <cylinderGeometry args={[0.53, 0.53, 0.05, 64]} />
          </mesh>
        </group>

        {/* 4. Plush Soft Lambskin Leather Ear Cushion */}
        <group ref={cushionRef}>
          <mesh rotation={[0, Math.PI / 2, 0]} position={[-sign * 0.16, 0, 0]} material={materials.leather} castShadow>
            <torusGeometry args={[0.41, 0.155, 28, 64]} />
          </mesh>
        </group>
      </group>
    );
  };

  return (
    <group ref={rootRef}>
      {/* Headband & Aluminum Sliders */}
      <group ref={headbandRef}>
        <mesh geometry={headbandGeometry} material={materials.leather} castShadow />

        {/* Brushed Aluminum End-Collars & Telescoping Slider Stems */}
        {[-1, 1].map((sign) => (
          <group key={sign}>
            {/* Collar */}
            <mesh position={[sign * 0.78, 0.56, 0]} rotation={[0, 0, sign * -0.14]} material={materials.brushedAluminum}>
              <cylinderGeometry args={[0.115, 0.115, 0.12, 32]} />
            </mesh>
            {/* Polished Slider Stem */}
            <mesh position={[sign * 0.81, 0.38, 0]} rotation={[0, 0, sign * -0.08]} material={materials.polishedRim}>
              <cylinderGeometry args={[0.042, 0.042, 0.32, 24]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Left & Right Ear Cups */}
      {renderEarCup('left')}
      {renderEarCup('right')}

      {/* Razor-Thin White Technical Annotations */}
      {showAnnotations &&
        TECH_ANNOTATIONS.map((item) => (
          <Html
            key={item.id}
            position={item.position}
            center
            distanceFactor={5}
            zIndexRange={[15, 0]}
          >
            <div className={`annotation-tag annotation-tag--${item.align}`}>
              <div className="annotation-dot" />
              <div className="annotation-line" />
              <div className="annotation-box">
                <div className="annotation-code">{item.code}</div>
                <div className="annotation-title">{item.label}</div>
                <div className="annotation-metric">{item.metric}</div>
                <div className="annotation-detail">{item.detail}</div>
              </div>
            </div>
          </Html>
        ))}
    </group>
  );
}
