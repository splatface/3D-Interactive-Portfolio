
import { OrbitControls, useGLTF, Billboard } from "@react-three/drei";
import { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import gsap from "gsap";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { Suspense, useRef, useEffect, useState } from "react";
import GimbalModel from "./Gimbal";
import GimbalAnimation from "./GimbalAnimation";

//#region Camera Controller
// controls the camera
function CameraController({
  viewMode,
  controlsRef,
}: {
  viewMode: "room" | "table" | "gimbal";
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree(); // declares variable camera to house all Canvas objects (e.g. camera, scene, renderer, etc.)

  const originalPosition = useRef(new THREE.Vector3(10, 8, 12));
  const originalTarget = useRef(new THREE.Vector3(0, 1, 0));

  useEffect(() => { // after viewmode changes carry out this effect -> dependency array [viewMode]
    const controls = controlsRef.current;
    if (!controls) return;

    controls.enabled = false;

    // kills ongoing tweens 
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controls.target);

    const startPosition = camera.position.clone();
    const startTarget = controls.target.clone();

    // table calculations
    const tableTarget = new THREE.Vector3(-2, 0, -7);

    const angle = 0;
    const distance = 7;
    const elevation = THREE.MathUtils.degToRad(45);

    const horizontalDistance = distance * Math.cos(elevation);
    const verticalDistance = distance * Math.sin(elevation);

    const tablePosition = new THREE.Vector3(
      tableTarget.x + Math.sin(angle) * horizontalDistance,
      tableTarget.y + verticalDistance,
      tableTarget.z + Math.cos(angle) * horizontalDistance
    );

    // camera positions for gimbal
    const gimbalTarget = new THREE.Vector3(-2.5, 1, -7);
    const gimbalPosition = new THREE.Vector3(-2.5, 4, -2);

    // if viewMode is table set to tablePosition, else set to gimbal, and if not gimbalPosition then set to the original
    const endPosition =
      viewMode === "table"
        ? tablePosition
        : viewMode === "gimbal"
          ? gimbalPosition
          : originalPosition.current.clone();

    const endTarget =
      viewMode === "table"
        ? tableTarget
        : viewMode === "gimbal"
          ? gimbalTarget
          : originalTarget.current.clone();
  
    const progress = { value: 0 };

    const timeline = gsap.timeline({ // generates new timeline
      onComplete: () => { // callback function, when timeline is complete (finishes playing fully), runs this code
        controls.enabled = true; // allows user to move camera after timeline finishes playing (the animation to move to the table view)
        controls.update();
      },
    });

    // timeline running stuff
    timeline.to(progress, {
      value: 1,
      duration: 2.5,
      ease: "power3.inOut",

      // new camera position btwn start and end pos with progress measured using progress.value 
      onUpdate: () => {
      camera.position.lerpVectors( 
        startPosition,
        endPosition,
        progress.value
      );

      // fixes where the camera looks at
      controls.target.lerpVectors( 
        startTarget,
        endTarget,
        progress.value
      );

      camera.lookAt(controls.target);
    },
    });

    // cleanup function to kill timeline when component unmounts or viewMode changes
    return () => {
      timeline.kill();
    };
  }, [viewMode]);


  // runs every frame, restricts how far the user can pan
  useFrame(() => {
    const controls = controlsRef.current;

    if (!controls || (viewMode !== "table" && viewMode !== "gimbal") || !controls.enabled) return;

    // allowed values
    const minX = -3.5;
    const maxX = -0.5;
    const minZ = -8.5;
    const maxZ = -5.5;

    // limits for allowed panning
    const x = THREE.MathUtils.clamp(controls.target.x, minX, maxX);
    const z = THREE.MathUtils.clamp(controls.target.z, minZ, maxZ);

    // for repositioning when outside the allowed values; how much it needs to change
    const dx = x - controls.target.x; 
    const dz = z - controls.target.z;

    camera.position.x += dx;
    camera.position.z += dz;

    controls.target.x = x;
    controls.target.z = z;
  });

  return null;
}
//#endregion

//#region Colouring Environment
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
    else if (name.includes("circle")) {
      object.material = new THREE.MeshStandardMaterial({
        color: "#ff5151",
        metalness: 0.3,
        roughness: 0.7,
      });
    }
  })

  return <primitive object={scene} />;
}
//#endregion


//#region CADViewer
export default function CADViewer() {
  const [viewMode, setViewMode] =
    useState<"room" | "table" | "gimbal">("room");

  const controlsRef = useRef<OrbitControlsImpl>(null);

  return (
    <div className="cad-viewer">

      <Canvas
        camera={{
          position: [10, 8, 12],
          fov: 50,
          near: 0.1,
          far: 1000,
        }}
      >
        <ambientLight intensity={1.5} />

        <directionalLight
          position={[5, 10, 5]}
          intensity={2}
        />

        <Suspense fallback={null}>
          <Environment />
          <GimbalModel viewMode={viewMode} />

          {viewMode === "room" && (
            <TableHotspot
              onEnter={() => setViewMode("table")}
            />
          )}

          {viewMode === "table" && (
            <GimbalHotspot
              onEnter={() => setViewMode("gimbal")}
            />
          )}
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          makeDefault
          target={[0, 1, 0]}
          enablePan={true}
          enableZoom={true}
          enableRotate={viewMode === "room"}
          enableDamping
          dampingFactor={0.08}
          minDistance={viewMode === "table" ? 4 : 2}
          maxDistance={viewMode === "table" ? 9 : 50}
          minPolarAngle={viewMode === "table" ? Math.PI / 4 : 0.2}
          maxPolarAngle={viewMode === "table" ? Math.PI / 4 : Math.PI * 0.85}
        />

        <CameraController
          viewMode={viewMode}
          controlsRef={controlsRef}
        />
      </Canvas>

      {viewMode !== "room" && (
        <button
          className="back-button"
          onClick={() =>
            setViewMode(viewMode === "gimbal" ? "table" : "room")
          }
        >
          ← Back to {viewMode === "gimbal" ? "Table" : "Room"}
        </button>
      )}

      {viewMode === "gimbal" && (
        <>
        // gimbal information text
        <div className="gimbal-info">
          <h2>Thrust Vector Control Gimbal</h2>

          <p>
            A lightweight gimbal designed to be 3D-printed out of PLA. This gimbal allows for our model rocket to change its thrust direction when used with our self-made flight computer.
          </p>
        </div>

        // gimbal auto animation
        <div className="gimbal-animation-panel">
          <h2>MECHANISM DEMONSTRATION</h2>

          <div className="animation-window">
              <Canvas
                  camera={{
                      position: [0, 2, 5],
                      fov: 45,
                      near: 0.1,
                      far: 100,
                  }}
              >
                  <ambientLight intensity={1.5} />
                  <directionalLight
                      position={[5, 5, 5]}
                      intensity={2}
                  />

                  <Suspense fallback={null}>
                      <GimbalAnimation />
                  </Suspense>
              </Canvas>
          </div>

          <p>Two-axis rotational movement</p>
      </div>
      </>
      )}
    </div>
  );
}
//#endregion

// makes the circle click hotspot for the user to click on to enter the table view
function TableHotspot({
  onEnter,
}: {
  onEnter: () => void;
}) {
  return (
    <Billboard position={[-2, 1, -7]}>
      <mesh onClick={onEnter}>
        <circleGeometry args={[0.25, 64]} />
        <meshBasicMaterial
          color="#D58B42"
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
    </Billboard>
  );
}

function GimbalHotspot({ onEnter }: { onEnter: () => void }) {
  return (
    <Billboard position={[-2.7, 0, -6]}>
      <group onClick={onEnter}>
        {/* Black outline */}
        <mesh>
          <circleGeometry args={[0.15, 64]} />
          <meshBasicMaterial
            color="white"
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* White fill */}
        <mesh position={[0, 0, 0.001]}>
          <circleGeometry args={[0.13, 64]} />
          <meshBasicMaterial
            color="black"
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
    </Billboard>
  );
}