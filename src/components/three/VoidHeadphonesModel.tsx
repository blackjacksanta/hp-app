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

/** Concentric radial brushed-metal bump + anisotropic sheen map */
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

    // Fine concentric lathe grooves
    for (let r = 2; r < size / 2; r += 1) {
      const shade = 116 + Math.floor(Math.sin(r * 1.1) * 24 + (Math.random() - 0.5) * 18);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Subtle radial bowtie specular modulation matching CNC spun aluminum
    const grad = ctx.createConicGradient(0.55, cx, cy);
    grad.addColorStop(0.0, 'rgba(255,255,255,0.22)');
    grad.addColorStop(0.25, 'rgba(0,0,0,0.18)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.22)');
    grad.addColorStop(0.75, 'rgba(0,0,0,0.18)');
    grad.addColorStop(1.0, 'rgba(255,255,255,0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/** Procedural soft leather grain bump map */
function createLeatherGrainTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#7a7a7a';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 8000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 0.6 + Math.random() * 1.3;
      const v = 85 + Math.floor(Math.random() * 85);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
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

  // 1. Sculpted LatheGeometry for the CNC Brushed Aluminum Ear Cup Housing (larger, authentic img/01.jpg profile)
  const cupShellGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.275),
      new THREE.Vector2(0.49, 0.275),
      new THREE.Vector2(0.545, 0.258),
      new THREE.Vector2(0.575, 0.215),
      new THREE.Vector2(0.585, 0.14),
      new THREE.Vector2(0.58, 0.03),
      new THREE.Vector2(0.555, 0.0),
    ];
    const geo = new THREE.LatheGeometry(pts, 80);
    geo.rotateZ(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 2. Deep, Puffy Oval Leather Cushion with Soft Organic Pleats
  const pleatedCushionGeo = useMemo(() => {
    const geo = new THREE.TorusGeometry(0.43, 0.18, 48, 112);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const angle = Math.atan2(v.y, v.x);
      const distFromCenter = Math.hypot(v.x, v.y);
      const innerWeight = THREE.MathUtils.smoothstep(0.56 - distFromCenter, 0.0, 0.28);
      const pleat =
        Math.sin(angle * 24) * 0.011 +
        Math.sin(angle * 41 + 1.4) * 0.0065 +
        Math.cos(angle * 15) * 0.005;
      const factor = 1 + pleat * (0.4 + innerWeight * 1.6);
      v.x *= factor;
      v.y *= factor * 1.09;
      v.z *= 0.88 * (1 + pleat * 0.7); // Slightly flatter contact face
      pos.setXYZ(i, v.x, v.y, v.z);
    }

    geo.rotateY(Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // 3. Crisp Extruded "V" Emblem
  const vEmblemGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.075, 0.072);
    s.lineTo(-0.044, 0.072);
    s.lineTo(0.0, -0.024);
    s.lineTo(0.044, 0.072);
    s.lineTo(0.075, 0.072);
    s.lineTo(0.015, -0.072);
    s.lineTo(-0.015, -0.072);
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

  // 4. Contoured Padded Leather Headband Arch
  const headbandGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.79, 0.57, 0),
      new THREE.Vector3(-0.73, 0.94, 0),
      new THREE.Vector3(-0.43, 1.22, 0),
      new THREE.Vector3(0, 1.31, 0),
      new THREE.Vector3(0.43, 1.22, 0),
      new THREE.Vector3(0.73, 0.94, 0),
      new THREE.Vector3(0.79, 0.57, 0),
    ]);
    const geo = new THREE.TubeGeometry(curve, 72, 0.112, 28, false);
    geo.scale(1, 1, 1.32);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const materials = useMemo(() => {
    // Anisotropic Physical Material for true spun-aluminum sheen
    const brushedAluminum = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(finish.aluminumHex),
      metalness: finish.metalness,
      roughness: finish.roughness,
      anisotropy: 0.92,
      anisotropyRotation: 0.45,
      clearcoat: 0.18,
      clearcoatRoughness: 0.22,
      bumpMap: brushedTex,
      bumpScale: 0.004,
      roughnessMap: brushedTex,
      envMapIntensity: 2.1,
    });

    const polishedRim = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(finish.accentHex),
      metalness: 0.98,
      roughness: 0.09,
      clearcoat: 0.4,
      envMapIntensity: 2.2,
    });

    // Physical Leather with soft grazing sheen
    const leather = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(finish.leatherHex),
      metalness: 0.04,
      roughness: 0.48,
      sheen: 0.8,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color('#5a6068'),
      bumpMap: leatherTex,
      bumpScale: 0.007,
    });

    const mattePlastic = new THREE.MeshStandardMaterial({
      color: '#101215',
      metalness: 0.2,
      roughness: 0.55,
    });

    const acousticMesh = new THREE.MeshStandardMaterial({
      color: '#090a0c',
      metalness: 0.08,
      roughness: 0.9,
      bumpMap: leatherTex,
      bumpScale: 0.01,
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
      emissiveIntensity: 0.25,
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
      rootRef.current.position.y = Math.sin(t * 1.1) * 0.028;
      // Match the exact diagonal hero pose from img/01.jpg
      const targetRotY = -0.52 + scrollState.pointerX * 0.28;
      const targetRotX = 0.06 + scrollState.pointerY * 0.14;
      const targetRotZ = -0.06;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, damp);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, damp);
      rootRef.current.rotation.z = THREE.MathUtils.lerp(rootRef.current.rotation.z, targetRotZ, damp);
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
      <group
        position={[sign * 0.84, -0.10, 0]}
        rotation={[0, sign * -0.12, sign * -0.10]} // Natural toe-in facing inward
      >
        {/* 1. Sculpted Lathe CNC Brushed Aluminum Cup + V Emblem + Vents */}
        <group ref={capRef}>
          <mesh
            geometry={cupShellGeo}
            material={materials.brushedAluminum}
            rotation={[0, sign > 0 ? 0 : Math.PI, 0]}
            castShadow
          />
          <mesh rotation={[0, Math.PI / 2, 0]} position={[sign * 0.262, 0, 0]} material={materials.polishedRim}>
            <torusGeometry args={[0.515, 0.013, 16, 72]} />
          </mesh>
          <mesh
            geometry={vEmblemGeo}
            material={materials.emblemMat}
            position={[sign * 0.275, 0, 0]}
            rotation={[0, sign > 0 ? 0 : Math.PI, 0]}
          />
          {[0.53, -0.53].map((yVent, vIdx) => (
            <group key={vIdx} position={[sign * 0.13, yVent, 0]}>
              {[-0.036, 0, 0.036].map((zSlot, sIdx) => (
                <mesh key={sIdx} position={[0, 0, zSlot]} material={materials.mattePlastic}>
                  <boxGeometry args={[0.065, 0.024, 0.016]} />
                </mesh>
              ))}
            </group>
          ))}
        </group>

        {/* 2. 45mm Beryllium Speaker Driver Assembly */}
        <group ref={driverRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[sign * 0.02, 0, 0]} material={materials.mattePlastic}>
            <cylinderGeometry args={[0.25, 0.27, 0.09, 40]} />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]} position={[-sign * 0.02, 0, 0]} material={materials.copperCoil}>
            <torusGeometry args={[0.165, 0.026, 16, 48]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[-sign * 0.04, 0, 0]} material={materials.berylliumDome}>
            <cylinderGeometry args={[0.35, 0.18, 0.045, 48]} />
          </mesh>
        </group>

        {/* 3. Inner Acoustic Baffle & Perforated Mesh */}
        <group ref={baffleRef}>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[-sign * 0.05, 0, 0]} material={materials.mattePlastic}>
            <cylinderGeometry args={[0.555, 0.555, 0.045, 64]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[-sign * 0.08, 0, 0]} material={materials.acousticMesh}>
            <cylinderGeometry args={[0.38, 0.38, 0.02, 48]} />
          </mesh>
        </group>

        {/* 4. Deep Pleated Soft Lambskin Leather Cushion */}
        <group ref={cushionRef}>
          <mesh
            geometry={pleatedCushionGeo}
            material={materials.leather}
            position={[-sign * 0.17, 0, 0]}
            castShadow
          />
        </group>
      </group>
    );
  };

  return (
    <group ref={rootRef}>
      <group ref={headbandRef}>
        <mesh geometry={headbandGeometry} material={materials.leather} castShadow />

        {[-1, 1].map((sign) => (
          <group key={sign}>
            <mesh position={[sign * 0.79, 0.57, 0]} rotation={[0, 0, sign * -0.14]} material={materials.brushedAluminum}>
              <cylinderGeometry args={[0.132, 0.128, 0.15, 36]} />
            </mesh>
            <mesh position={[sign * 0.80, 0.495, 0]} rotation={[0, 0, sign * -0.14]} material={materials.polishedRim}>
              <cylinderGeometry args={[0.13, 0.13, 0.015, 36]} />
            </mesh>
            <mesh position={[sign * 0.82, 0.38, 0]} rotation={[0, 0, sign * -0.08]} material={materials.polishedRim}>
              <cylinderGeometry args={[0.048, 0.048, 0.32, 24]} />
            </mesh>
            <mesh position={[sign * 0.84, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.brushedAluminum}>
              <cylinderGeometry args={[0.044, 0.044, 0.15, 20]} />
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
