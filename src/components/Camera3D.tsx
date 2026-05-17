import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, Text, Line, Float } from '@react-three/drei';
import * as THREE from 'three';

interface Camera3DProps {
  rotation: number;
  tilt: number;
  zoom: number;
  imageUrl?: string | null;
}

function Subject({ imageUrl }: { imageUrl?: string | null }) {
  const texture = useMemo(() => {
    if (!imageUrl) return null;
    return new THREE.TextureLoader().load(imageUrl);
  }, [imageUrl]);

  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 1.5, 0]}>
        <planeGeometry args={[3, 2]} />
        <meshBasicMaterial 
          map={texture} 
          color={imageUrl ? "#fff" : "#333"} 
          transparent 
          opacity={imageUrl ? 1 : 0.5} 
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Subject Base */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.1, 32]} />
        <meshStandardMaterial color="#444" />
      </mesh>
    </group>
  );
}

function InteractiveCamera({ rotation, tilt, zoom }: { rotation: number; tilt: number; zoom: number }) {
  const cameraRef = useRef<THREE.Group>(null);
  
  // Convert spherical coordinates to Cartesian
  // rotation follows horizontal arc
  // tilt follows vertical arc
  const phi = (90 - tilt) * (Math.PI / 180);
  const theta = (rotation + 90) * (Math.PI / 180);
  const radius = 10 - zoom;

  const x = radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return (
    <group ref={cameraRef} position={[x, y, z]}>
      {/* Visual Camera Body */}
      <mesh>
        <boxGeometry args={[0.6, 0.4, 0.4]} />
        <meshStandardMaterial color="#3b82f6" emissive="#1d4ed8" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.15, 0.15, 0.2, 16]} />
        <meshStandardMaterial color="#2563eb" />
      </mesh>
      <pointLight intensity={2} distance={2} color="#3b82f6" />
    </group>
  );
}

function CameraPath({ tilt, radius }: { tilt: number; radius: number }) {
  const points = useMemo(() => {
    const p = [];
    const segments = 64;
    const phi = (90 - tilt) * (Math.PI / 180);
    for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        const x = radius * Math.sin(phi) * Math.cos(theta);
        const y = radius * Math.cos(phi);
        const z = radius * Math.sin(phi) * Math.sin(theta);
        p.push(new THREE.Vector3(x, y, z));
    }
    return p;
  }, [tilt, radius]);

  return <Line points={points} color="#06b6d4" lineWidth={1} transparent opacity={0.3} />;
}

export default function Camera3D({ rotation, tilt, zoom, imageUrl }: Camera3DProps) {
  const radius = 10 - zoom;

  return (
    <div className="w-full h-full bg-[#0a0a0a] rounded-xl overflow-hidden border border-white/10 relative">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[12, 8, 12]} fov={40} />
        <OrbitControls enablePan={false} maxDistance={20} minDistance={5} />
        
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} castShadow />
        <Grid 
          infiniteGrid 
          fadeDistance={30} 
          fadeStrength={5} 
          sectionSize={1} 
          sectionColor="#333" 
          cellColor="#222" 
        />

        <Subject imageUrl={imageUrl} />
        <InteractiveCamera rotation={rotation} tilt={tilt} zoom={zoom} />
        
        <CameraPath tilt={tilt} radius={radius} />
        
        {/* Connection Line */}
        <Line 
            points={[new THREE.Vector3(0, 1.5, 0), new THREE.Vector3(
                radius * Math.sin((90 - tilt) * (Math.PI / 180)) * Math.cos((rotation + 90) * (Math.PI / 180)),
                radius * Math.cos((90 - tilt) * (Math.PI / 180)),
                radius * Math.sin((90 - tilt) * (Math.PI / 180)) * Math.sin((rotation + 90) * (Math.PI / 180))
            )]}
            color="#f59e0b"
            lineWidth={0.5}
            transparent
            opacity={0.5}
            dashed
        />

        <Text
          position={[0, -0.5, 3]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.2}
          color="#666"
          font="https://fonts.gstatic.com/s/jetbrainsmono/v13/t6X2o-9Olj8zTe65S06S8m5XN6A.woff"
        >
          {`POS: R:${rotation}° T:${tilt}° Z:${zoom}`}
        </Text>
      </Canvas>

      <div className="absolute bottom-4 left-4 p-2 bg-black/60 rounded border border-white/10 text-[10px] text-cyan-400 font-mono flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
        LIVE CAMERA FEED SIMULATION
      </div>
    </div>
  );
}
