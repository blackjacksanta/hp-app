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

/** Concentric radial brushed-metal bump + roughness map */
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

    for (let r = 2; r < size / 2; r += 1.1) {
      const shade = 112 + Math.floor(Math.sin(r * 0.9) * 26 + (Math.random() - 0.5) * 20);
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

/** Procedural pebbled leather grain bump map */
function createLeatherGrainTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#787878';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 0.7 + Math.random() * 1.4;
      const v = 90 + Math.floor(Math.random() * 75);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function VoidHeadphonesModel({
  finish,
  showAnnotations,
}: VoidHeadphonesModelProps) {
  const rootRef = useRef<THREE.Group>(null);
  const headbandRef = useRef<THREE.Group>(null);

  const capLRef = useRef<THREE.Group>(null);
  const capRRef = useRef<THREE.Group>(null);
  const driverLRef = useRef<THREE.Group>(null);
  const driverRRef = useRef<THREE.Group>(null);
  const baffleLRef = useRef<THREE.Group>(null);
  const baffleRRef = useRef<THREE.Group>(null);
  const cushionLRef = useRef<THREE.Group>(null);
  const cushionRRef = useRef<THREE.Group>(null);

  const brushedTex = useMemo(() => createConcentricBrushedTexture(), []);
  const leatherTex = useMemo(() => createLeatherGrainTexture(), []);

  // 1. Sculpted LatheGeometry for the CNC Brushed Aluminum Ear Cup Housing
  const cupShellGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.255),
      new THREE.Vector2(0.46, 0.255),
      new THREE.Vector2(0.505, 0.242),
      new THREE.Vector2(0.535, 0.205),
      new THREE.Vector2(0.545, 0.14),
      new THREE.Vector2(0.542, 0.04),
      new THREE.Vector2(0.525, 0.02),
    ];
    const geo = new THREE.LatheGeometry(pts, 72);
    geo.rotateZ(-Math.PI / 2); // Align lathe Y-axis along +X
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 2. Sculpted Cushion with Organic Radial Leather Pleats & Elliptical Profile
  const pleatedCushionGeo = useMemo(() => {
    const geo = new THREE.TorusGeometry(0.405, 0.155, 42, 96);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const angle = Math.atan2(v.y, v.x);
      const distFromCenter = Math.hypot(v.x, v.y);
      // Add realistic soft leather compression pleats on the inner & front face
      const innerWeight = THREE.MathUtils.smoothstep(0.54 - distFromCenter, 0.0, 0.24);
      const pleat =
        Math.sin(angle * 22) * 0.0085 +
        Math.sin(angle * 37 + 1.2) * 0.005 +
        Math.cos(angle * 13) * 0.004;
      const factor = 1 + pleat * (0.45 + innerWeight * 1.35);
      v.x *= factor;
      v.y *= factor * 1.07; // Subtle natural oval ear-cup proportion
      v.z *= 1 + pleat * 0.65;
      pos.setXYZ(i, v.x, v.y, v.z);
    }

    geo.rotateY(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 3. Crisp Extruded "V" Emblem
  const vEmblemGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.072, 0.068);
    s.lineTo(-0.042, 0.068);
    s.lineTo(0.0, -0.022);
    s.lineTo(0.042, 0.068);
    s.lineTo(0.072, 0.068);
    s.lineTo(0.014, -0.068);
    s.lineTo(-0.014, -0.068);
    s.closePath();

    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 3,
    });
    geo.rotateY(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 4. Contoured Padded Leather Headband Arch (flattened wide profile)
  const headbandGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.78, 0.56, 0),
      new THREE.Vector3(-0.72, 0.92, 0),
      new THREE.Vector3(-0.42, 1.19, 0),
      new THREE.Vector3(0, 1.28, 0),
      new THREE.Vector3(0.42, 1.19, 0),
      new THREE.Vector3(0.72, 0.92, 0),
      new THREE.Vector3(0.78, 0.56, 0),
    ]);
    const geo = new THREE.TubeGeometry(curve, 72, 0.105, 28, false);
    // Flatten slightly along Z/Y for an authentic wide padded headband silhouette
    geo.scale(1, 1, 1.28);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const materials = useMemo(() => {
    const brushedAluminum = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.aluminumHex),
      metalness: finish.metalness,
      roughness: finish.roughness,
      bumpMap: brushedTex,
      bumpScale: 0.005,
      roughnessMap: brushedTex,
      envMapIntensity: 1.85,
    });

    const polishedRim = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.accentHex),
      metalness: 0.97,
      roughness: 0.11,
      envMapIntensity: 2.0,
    });

    const leather = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.leatherHex),
      metalness: 0.05,
      roughness: 0.68,
      bumpMap: leatherTex,
      bumpScale: 0.006,
    });

    const mattePlastic = new THREE.MeshStandardMaterial({
      color: '#101215',
      metalness: 0.2,
      roughness: 0.55,
    });

    const acousticMesh = new THREE.MeshStandardMaterial({
      color: '#0b0c0e',
      metalness: 0.1,
      roughness: 0.88,
      bumpMap: leatherTex,
      bumpScale: 0.008,
    });

    const copperCoil = new THREE.MeshStandardMaterial({
      color: '#c87a4b',
      metalness: 0.92,
      roughness: 0.2,
    });

    const berylliumDome = new THREE.MeshStandardMaterial({
      color: '#c5cbd2',
      metalness: 0.92,
      roughness: 0.14,
      envMapIntensity: 1.9,
    });

    const emblemMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(finish.accentHex),
      emissive: new THREE.Color(finish.accentHex),
      emissiveIntensity: 0.22,
      metalness: 0.96,
      roughness: 0.1,
    });

    return {
      brushedAluminum,
      polishedRim,
      leather,
      mattePlastic,
      acousticMesh,
      copperCoil,
      berylliumDome,
      emblemMat,
    };
  }, [finish, brushedTex, leatherTex]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const damp = 1 - Math.exp(-7 * delta);

    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(t * 1.1) * 0.032;
      const targetRotY = -0.42 + scrollState.pointerX * 0.28;
      const targetRotX = 0.07 + scrollState.pointerY * 0.14;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, damp);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, damp);
    }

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
        {/* 1. Sculpted Lathe CNC Brushed Aluminum Cup + V Emblem + Vents */}
        <group ref={capRef}>
          <mesh
            geometry={cupShellGeo}
            material={materials.brushedAluminum}
            rotation={[0, sign > 0 ? 0 : Math.PI, 0]}
            castShadow
          />
          {/* Machined Chamfer Highlight Ring */}
          <mesh rotation={[0, Math.PI / 2, 0]} position={[sign * 0.244, 0, 0]} material={materials.polishedRim}>
            <torusGeometry args={[0.48, 0.012, 16, 72]} />
          </mesh>
          {/* Extruded "V" Emblem */}
          <mesh
            geometry={vEmblemGeo}
            material={materials.emblemMat}
            position={[sign * 0.256, 0, 0]}
            rotation={[0, sign > 0 ? 0 : Math.PI, 0]}
          />
          {/* 3-slot acoustic vents (top & bottom) */}
          {[0.495, -0.495].map((yVent, vIdx) => (
            <group key={vIdx} position={[sign * 0.12, yVent, 0]}>
              {[-0.035, 0, 0.035].map((zSlot, sIdx) => (
                <mesh key={sIdx} position={[0, 0, zSlot]} material={materials.mattePlastic}>
                  <boxGeometry args={[0.06, 0.024, 0.015]} />
                </mesh>
              ))}
            </group>
          ))}
        </group>

        {/* 2. 45mm Beryllium Speaker Driver Assembly */}
        <group ref={driverRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[sign * 0.02, 0, 0]} material={materials.mattePlastic}>
            <cylinderGeometry args={[0.24, 0.26, 0.09, 40]} />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]} position={[-sign * 0.02, 0, 0]} material={materials.copperCoil}>
            <torusGeometry args={[0.16, 0.026, 16, 48]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[-sign * 0.04, 0, 0]} material={materials.berylliumDome}>
            <cylinderGeometry args={[0.34, 0.18, 0.045, 48]} />
          </mesh>
        </group>

        {/* 3. Inner Acoustic Baffle & Perforated Mesh */}
        <group ref={baffleRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[-sign * 0.05, 0, 0]} material={materials.mattePlastic}>
            <cylinderGeometry args={[0.525, 0.525, 0.045, 64]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[-sign * 0.08, 0, 0]} material={materials.acousticMesh}>
            <cylinderGeometry args={[0.36, 0.36, 0.02, 48]} />
          </mesh>
        </group>

        {/* 4. Pleated Soft Lambskin Leather Cushion */}
        <group ref={cushionRef}>
          <mesh
            geometry={pleatedCushionGeo}
            material={materials.leather}
            position={[-sign * 0.16, 0, 0]}
            castShadow
          />
        </group>
      </group>
    );
  };

  return (
    <group ref={rootRef}>
      {/* Padded Leather Headband + Aluminum Collars + Stepped Sliders */}
      <group ref={headbandRef}>
        <mesh geometry={headbandGeometry} material={materials.leather} castShadow />

        {[-1, 1].map((sign) => (
          <group key={sign}>
            {/* Machined Aluminum Collar */}
            <mesh position={[sign * 0.78, 0.56, 0]} rotation={[0, 0, sign * -0.14]} material={materials.brushedAluminum}>
              <cylinderGeometry args={[0.125, 0.122, 0.13, 36]} />
            </mesh>
            {/* Polished Collar Chamfer */}
            <mesh position={[sign * 0.79, 0.495, 0]} rotation={[0, 0, sign * -0.14]} material={materials.polishedRim}>
              <cylinderGeometry args={[0.124, 0.124, 0.014, 36]} />
            </mesh>
            {/* Dual-stepped Stainless Slider Stem */}
            <mesh position={[sign * 0.81, 0.38, 0]} rotation={[0, 0, sign * -0.08]} material={materials.polishedRim}>
              <cylinderGeometry args={[0.045, 0.045, 0.32, 24]} />
            </mesh>
            {/* Yoke Pivot Hinge */}
            <mesh position={[sign * 0.83, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushedAluminum}>
              <cylinderGeometry args={[0.04, 0.04, 0.14, 20]} />
            </mesh>
          </group>
        ))}
      </group>

      {renderEarCup('left')}
      {renderEarCup('right')}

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
