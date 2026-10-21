
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { useLoader } from "@react-three/fiber";


function Earth() {
  const earthRef = useRef(null);
  const atmosphereRef = useRef(null);
  const cloudRef = useRef(null);
  
  const earthTexture = useLoader(
    THREE.TextureLoader,
    "/textures/earth_atmos_2048.jpg",
  );
  const cloudTexture = useLoader(
  THREE.TextureLoader,
  "/textures/earth_clouds_1024.png",
);

  useFrame((_, delta) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.035;
    }

   
if (atmosphereRef.current) {
  atmosphereRef.current.rotation.y += delta * 0.01;
}

if (cloudRef.current) {
  cloudRef.current.rotation.y += delta * 0.012;
}

  });

  return (
    <group>
      {/* Earth surface: real downloaded surface texture */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[1.38, 96, 96]} />
        <meshStandardMaterial
          map={earthTexture}
          roughness={0.8}
          metalness={0}
        />
      </mesh>
      
{/* Realistic rotating cloud layer */}
<mesh ref={cloudRef}>
  <sphereGeometry args={[1.405, 96, 96]} />
  <meshStandardMaterial
    map={cloudTexture}
    transparent
    opacity={0.24}
    blending={THREE.AdditiveBlending}
    depthWrite={false}
    roughness={1}
  />
</mesh>
  

      {/* Blue atmospheric rim */}
      <mesh ref={atmosphereRef}>
        <sphereGeometry args={[1.44, 64, 64]} />
        <meshBasicMaterial
          color="#48bfff"
          side={THREE.BackSide}
          transparent
          opacity={0.24}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Soft outer atmospheric glow */}
      <mesh>
        <sphereGeometry args={[1.52, 48, 48]} />
        <meshBasicMaterial
          color="#168bff"
          side={THREE.BackSide}
          transparent
          opacity={0.065}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}


function OrbitalRing({ radius, color, rotation = [0, 0, 0] }) {
  return (
    <mesh rotation={rotation}>
      <torusGeometry args={[radius, 0.006, 8, 180]} />
      <meshBasicMaterial color={color} transparent opacity={0.75} />
    </mesh>
  );
}

function SatelliteMarker({ position, color, size = 0.075 }) {
  return (
    <group position={position}>
      <mesh>
        <octahedronGeometry args={[size, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.3}
          roughness={0.35}
        />
      </mesh>
      <pointLight color={color} intensity={0.35} distance={0.7} />
    </group>
  );
}


function SatelliteModel({ color = "#60a5fa" }) {
  return (
    <group rotation={[0.3, 0.4, 0.2]}>

     
{/* Main metallic spacecraft body */}
<mesh>
  <boxGeometry args={[0.22, 0.19, 0.25]} />
  <meshStandardMaterial
    color="#cbd5df"
    metalness={0.9}
    roughness={0.24}
  />
</mesh>

{/* Dark front equipment panel */}
<mesh position={[0, 0, 0.113]}>
  <boxGeometry args={[0.105, 0.085, 0.008]} />
  <meshStandardMaterial
    color="#24384b"
    metalness={0.85}
    roughness={0.3}
  />
</mesh>

{/* Small gold connector on the right */}
<mesh position={[0.105, 0, 0]}>
  <boxGeometry args={[0.025, 0.09, 0.12]} />
  <meshStandardMaterial
    color="#c9a45c"
    metalness={0.88}
    roughness={0.25}
  />
</mesh>

{/* Tiny metallic bolts */}
{[
  [-0.065, 0.055, 0.119],
  [0.065, 0.055, 0.119],
  [-0.065, -0.055, 0.119],
  [0.065, -0.055, 0.119],
].map((position, index) => (
  <mesh key={`body-bolt-${index}`} position={position}>
    <sphereGeometry args={[0.006, 8, 8]} />
    <meshStandardMaterial
      color="#f1f5f9"
      metalness={0.95}
      roughness={0.2}
    />
  </mesh>
))}

{/* Left solar panel with grid lines */}
<group position={[-0.3, 0, 0]}>
  <mesh>
    <boxGeometry args={[0.38, 0.025, 0.2]} />
    <meshStandardMaterial
      color="#174c91"
      metalness={0.55}
      roughness={0.35}
      emissive="#103b76"
      emissiveIntensity={0.45}
    />
  </mesh>

  {/* Vertical cell divisions */}
  {[ -0.12, -0.06, 0, 0.06, 0.12 ].map((x) => (
    <mesh key={`left-v-${x}`} position={[x, 0.014, 0]}>
      <boxGeometry args={[0.003, 0.002, 0.19]} />
      <meshBasicMaterial color="#78caff" />
    </mesh>
  ))}

  {/* Horizontal cell divisions */}
  {[-0.05, 0, 0.05].map((z) => (
    <mesh key={`left-h-${z}`} position={[0, 0.014, z]}>
      <boxGeometry args={[0.37, 0.002, 0.003]} />
      <meshBasicMaterial color="#78caff" />
    </mesh>
  ))}
</group>


      
{/* Right solar panel with grid lines */}
<group position={[0.3, 0, 0]}>
  <mesh>
    <boxGeometry args={[0.38, 0.025, 0.2]} />
    <meshStandardMaterial
      color="#174c91"
      metalness={0.55}
      roughness={0.35}
      emissive="#103b76"
      emissiveIntensity={0.45}
    />
  </mesh>

  {/* Vertical cell divisions */}
  {[-0.12, -0.06, 0, 0.06, 0.12].map((x) => (
    <mesh key={`right-v-${x}`} position={[x, 0.014, 0]}>
      <boxGeometry args={[0.003, 0.002, 0.19]} />
      <meshBasicMaterial color="#78caff" />
    </mesh>
  ))}

  {/* Horizontal cell divisions */}
  {[-0.05, 0, 0.05].map((z) => (
    <mesh key={`right-h-${z}`} position={[0, 0.014, z]}>
      <boxGeometry args={[0.37, 0.002, 0.003]} />
      <meshBasicMaterial color="#78caff" />
    </mesh>
  ))}
</group>

      {/* Antenna */}
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
        <meshStandardMaterial color="#dbeafe" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Navigation light */}
      <pointLight color={color} intensity={0.45} distance={0.65} />
    </group>
  );
}


function DebrisModel
() {
  return (
    <group rotation={[0.4, 0.6, 0.2]} scale={0.72}>
      {/* Small irregular metallic fragment */}
      <mesh rotation={[0.25, 0.4, 0.15]}>
        <icosahedronGeometry args={[0.075, 0]} />
        <meshStandardMaterial
          color="#d5e0e9"
          metalness={0.92}
          roughness={0.2}
        />
      </mesh>

      {/* Thin broken metal shard */}
      <mesh
        position={[0.045, 0.025, 0.015]}
        rotation={[0.5, 0.2, 0.8]}
        scale={[1, 0.3, 0.22]}
      >
        <tetrahedronGeometry args={[0.065, 0]} />
        <meshStandardMaterial
         color="#e0c69a"
          metalness={0.88}
          roughness={0.36}
        />
      </mesh>

      {/* Tiny amber glint */}
      <pointLight
        color="#ffbd59"
        intensity={0.12}
        distance={0.25}
      />
      
      {/* Amber collision warning ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.14, 0.004, 8, 64]} />
        <meshBasicMaterial
          color="#ffbd59"
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Soft warning glow */}
      <pointLight
        color="#ff9f43"
        intensity={0.25}
        distance={0.6}
      />
       </group>
  );
}




function NebulaBackground() {
  const nebulaTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 512, 512);

    // Soft blue-purple nebula clouds
    const clouds = [
      { x: 110, y: 180, r: 175, color: "45, 100, 255", a: 0.24 },
      { x: 275, y: 230, r: 205, color: "135, 55, 210", a: 0.18 },
      { x: 385, y: 150, r: 155, color: "30, 155, 230", a: 0.17 },
      { x: 225, y: 355, r: 160, color: "90, 70, 200", a: 0.15 },
      { x: 95, y: 345, r: 115, color: "25, 85, 190", a: 0.13 },
    ];

    clouds.forEach(({ x, y, r, color, a }) => {
      const gradient = ctx.createRadialGradient(x, y, 2, x, y, r);
      gradient.addColorStop(0, `rgba(${color}, ${a})`);
      gradient.addColorStop(0.4, `rgba(${color}, ${a * 0.5})`);
      gradient.addColorStop(1, `rgba(${color}, 0)`);

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 512, 512);
    });

    // Fine soft wisps
    for (let i = 0; i < 40; i++) {
      const x = (i * 83 + 37) % 512;
      const y = (i * 137 + 61) % 512;
      const radius = 25 + (i % 4) * 14;

      const gradient = ctx.createRadialGradient(
        x, y, 1,
        x, y, radius
      );

      gradient.addColorStop(0, "rgba(100, 160, 255, 0.065)");
      gradient.addColorStop(1, "rgba(80, 80, 200, 0)");

      ctx.fillStyle = gradient;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    // Apply edge fading ONCE, after all clouds and wisps
    const edgeFade = ctx.createRadialGradient(
      256, 256, 70,
      256, 256, 310
    );

    edgeFade.addColorStop(0, "rgba(255, 255, 255, 1)");
    edgeFade.addColorStop(0.55, "rgba(255, 255, 255, 0.85)");
    edgeFade.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = edgeFade;
    ctx.fillRect(0, 0, 512, 512);
    ctx.globalCompositeOperation = "source-over";

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);

  return (
    <group>
      <mesh position={[-4, 1.5, -12]} scale={[11, 6, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={nebulaTexture}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      <mesh position={[5, -2, -14]} scale={[8, 6, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={nebulaTexture}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}



function SpaceSun() {
  return (
    <group position={[-5.5, 2.8, -6]}>
      {/* Soft outer glow */}
      <mesh>
        <sphereGeometry args={[0.72, 32, 32]} />
        <meshBasicMaterial
          color="#ff9b45"
          transparent
          opacity={0.07}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>


      {/* Additional soft golden corona */}
      <mesh scale={[1.35, 1.35, 1.35]}>
        <sphereGeometry args={[0.72, 32, 32]} />
        <meshBasicMaterial
          color="#ffb45c"
          transparent
          opacity={0.02}
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>


      {/* Bright solar core */}
      <mesh>
        <sphereGeometry args={[0.24, 32, 32]} />
        <meshBasicMaterial
          color="#fff0b0"
          toneMapped={false}
        />
      </mesh>

      {/* Warm solar halo */}
      <pointLight
        color="#ffb35c"
        intensity={2}
        distance={9}
        decay={2}
      />
    </group>
  );
}


function DistantPlanets() {
  return (
    <group>
      {/* Distant cratered moon */}
      <mesh position={[5.1, 2.5, -7.5]}>
        <sphereGeometry args={[0.38, 32, 32]} />
        <meshStandardMaterial
          color="#8b91a5"
          roughness={1}
          metalness={0}
          emissive="#151b2a"
          emissiveIntensity={0.15}
        />
      </mesh>

      {/* Distant reddish planet */}
      <mesh position={[5.5, -1.9, -8.5]}>
        <sphereGeometry args={[0.27, 32, 32]} />
        <meshStandardMaterial
          color="#b96e48"
          roughness={0.95}
          metalness={0}
          emissive="#35150e"
          emissiveIntensity={0.18}
        />
      </mesh>

      {/* Subtle illumination for distant planets */}
      <pointLight
        position={[4, 3, -5]}
        color="#8ebcff"
        intensity={0.45}
        distance={6}
        decay={2}
      />
    </group>
  );
}


function AsteroidField() {
  const beltRef = useRef();
  const asteroids = useMemo(() => {
    return Array.from({ length: 34 }, (_, i) => {
      const angle = i * 2.399;
      const radius = 4.0 + (i % 9) * 0.16;
      return {
        position: [
          Math.cos(angle) * radius,
          Math.sin(angle * 1.7) * 1.35,
          -4.5 - (i % 6) * 0.9,
        ],
        size: 0.03 + (i % 5) * 0.016,
        rotation: [angle * 0.7, angle, angle * 0.4],
        stretch: [
  0.7 + (i % 4) * 0.18,
  0.75 + (i % 3) * 0.2,
  0.8 + (i % 5) * 0.12,
],
      };
    });
  }, []);

  
  useFrame((_, delta) => {
    if (beltRef.current) {
      beltRef.current.rotation.y += delta * 0.035;
    }
  });

  
useFrame((_, delta) => {
  if (!beltRef.current) return;

  beltRef.current.children.forEach((asteroid, index) => {
    asteroid.rotation.x += delta * (0.08 + (index % 3) * 0.025);
    asteroid.rotation.z += delta * (0.05 + (index % 4) * 0.02);
  });
});


  return (
    <group>
      {asteroids.map((asteroid, index) => (
        <mesh
          key={index}
          ref={(el) => {
  if (el) el.userData.asteroidIndex = index;
}}
          position={asteroid.position}
          rotation={asteroid.rotation}
          scale={asteroid.stretch}
        >
          <icosahedronGeometry args={[asteroid.size, 1]} />
          
<meshStandardMaterial
  color={index % 3 === 0 ? "#a99b87" : "#7e8999"}
  roughness={1}
  metalness={0.05}
  flatShading
  emissive="#332d25"
  emissiveIntensity={0.08}
/>

        </mesh>
      ))}
    </group>
  );
}


function SceneContents() {
  const controlsRef = useRef(null);
  const satelliteRef = useRef(null);
  const debrisRef = useRef(null);
  const approachLineRef = useRef(null);
  const approachMarkerRef = useRef(null);


  const zoomCamera = (zoomIn) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const camera = controls.object;
    const target = controls.target;
    const offset = camera.position.clone().sub(target);
    const currentDistance = offset.length();

    const minDistance = 4.2;
    const maxDistance = 8;
    const nextDistance = zoomIn
      ? Math.max(minDistance, currentDistance * 0.8)
      : Math.min(maxDistance, currentDistance / 0.8);

    offset.setLength(nextDistance);
    camera.position.copy(target.clone().add(offset));
    controls.update();
  };


  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (satelliteRef.current) {
     satelliteRef.current.position.set(
     Math.cos(t * 0.3) * 1.85,
     Math.sin(t * 0.3) * 0.45,
     Math.sin(t * 0.3) * 1.65,
     );
    }

    if (debrisRef.current) {
      debrisRef.current.position.set(
        Math.cos(t * 0.24 + 2.1) * 2.05,
        Math.sin(t * 0.24 + 2.1) * 0.85,
        Math.sin(t * 0.24 + 2.1) * 1.4,
      );
    }
        // Update illustrative approach line
     if (
      satelliteRef.current &&
      debrisRef.current &&
      approachLineRef.current &&
      approachLineRef.current.geometry
    ) {
      const positions = new Float32Array([
        ...satelliteRef.current.position.toArray(),
        ...debrisRef.current.position.toArray(),
      ]);

      const midpoint = new THREE.Vector3()
       .addVectors(
         satelliteRef.current.position,
         debrisRef.current.position
   )
     .multiplyScalar(0.5);

      approachLineRef.current.geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
      );

      approachLineRef.current.geometry.computeBoundingSphere();
      // Update illustrative midpoint marker position
if (approachMarkerRef.current) {
  approachMarkerRef.current.position.copy(midpoint);
}
    }
  });

  return (
    <>
      <color attach="background" args={["#07101e"]} />
      
<ambientLight intensity={0.55} />

<pointLight
  position={[-8, 4, -6]}
  color="#ffbd78"
  intensity={1.2}
  distance={18}
  decay={2}
/>

<directionalLight
  position={[4, 3, 5]}
  intensity={3.0}
  color="#d5edff"
/>

<directionalLight
  position={[-3, 2, 4]}
  intensity={1.1}
  color="#8bcfff"
/>


<pointLight
  position={[-4, -2, -3]}
  intensity={0.65}
  color="#168bff"
/>
<Stars
        radius={45}
        depth={35}
        count={1100}
        factor={2.2}
        saturation={0.2}
        fade
        speed={0.15}
      />

      <NebulaBackground /> 
      <SpaceSun />
      <DistantPlanets />
      <AsteroidField />
      <Earth />

      <OrbitalRing radius={1.65} color="#60a5fa" rotation={[0.7, 0.2, 0.25]} />
      <OrbitalRing radius={2.05} color="#fbbf24" rotation={[1.05, -0.4, 0.45]} />
      <OrbitalRing radius={2.35} color="#284b70" rotation={[0.3, 0.8, -0.3]} />

      <group ref={satelliteRef}>
        <SatelliteModel color="#60a5fa" />
      </group>

      <group ref={debrisRef}>
       <DebrisModel />
      </group>
      
      {/* Illustrative satellite-to-debris separation line */}
<line ref={approachLineRef}>
  <bufferGeometry attach="geometry" />
  <lineBasicMaterial
    color="#ff8c42"
    transparent
    opacity={1}
  />
</line>

{/* Illustrative closest-separation midpoint marker */}
<mesh ref={approachMarkerRef}>
  <sphereGeometry args={[0.045, 16, 16]} />
  <meshBasicMaterial
    color="#ff8c42"
    toneMapped={false}
  />
</mesh>

<pointLight
  position={[0, 0, 0]}
  color="#ff8c42"
  intensity={0.35}
  distance={0.8}
/>


<Html fullscreen>
  <div className="earth-zoom-controls">
    <button
      type="button"
      className="earth-zoom-button"
      onClick={() => zoomCamera(true)}
      aria-label="Zoom in on Earth"
      title="Zoom in"
    >
      +
    </button>

    <button
      type="button"
      className="earth-zoom-button"
      onClick={() => zoomCamera(false)}
      aria-label="Zoom out from Earth"
      title="Zoom out"
    >
      −
    </button>
  </div>
</Html>



      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={4.2}
        maxDistance={8}
        enableDamping
        dampingFactor={0.06}
      />
    </>
  );
}

export default function OrbitalScene() {
  return (
    <div className="three-scene">
      <Canvas
        camera={{ position: [0, 0.5, 6.3], fov: 43 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: false }}
      >
        <SceneContents />
      </Canvas>

      <div className="three-scene-label">
        <span className="scene-live-dot" />
        3D SCHEMATIC · ILLUSTRATIVE MOTION
      </div>
    </div>
  );
}
