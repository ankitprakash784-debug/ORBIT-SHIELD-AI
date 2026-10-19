
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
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
          roughness={0.92}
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



function SceneContents() {
  const satelliteRef = useRef(null);
  const debrisRef = useRef(null);
  const approachLineRef = useRef(null);
  const approachMarkerRef = useRef(null);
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

      <OrbitControls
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
