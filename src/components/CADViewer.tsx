
import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";

function Environment() {
  const { scene } = useGLTF("/models/environment.glb");

  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;

    const name = object.name.toLowerCase();

    if (name.includes("floor") || name.includes("wall") || name.includes("ceiling")) {
      object.material = new THREE.MeshStandardMaterial({
        color: "#555555",
        metalness: 0.3,
        roughness: 0.7,
      });
    }
  })

  return <primitive object={scene} />;
}

export default function CADViewer() {
  return (
    <div className="cad-viewer">
      <Canvas
        camera={{
          position: [10, 8, 12],
          fov: 50,
          near: 0.1,
          far: 1000,
        }}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.5} />

        <directionalLight
          position={[5, 10, 5]}
          intensity={2}
        />

        <Suspense fallback={null}>
          <Environment />
        </Suspense>

        <OrbitControls
          makeDefault
          target={[4, 2, 0]} // point the camera moves around

          enableRotate
          enableZoom
          enablePan={false} // can't move around the room

          enableDamping
          dampingFactor={0.08}

          // zoom limits
          minDistance={2}
          maxDistance={10}

          minPolarAngle={0.2}
          maxPolarAngle={Math.PI*0.8}
        />
      </Canvas>
    </div>
  );
}
