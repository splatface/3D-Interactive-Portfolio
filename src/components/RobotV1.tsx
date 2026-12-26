import { Canvas } from "@react-three/fiber"
import { useRef, Suspense } from "react";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { OrbitControls as OrbitControlsImpl } from "three-stdlib";

function RobotV1({filename}:{filename:string})
{
    const { scene } = useGLTF("/models/" + filename + ".glb");

    return <primitive object={scene} />;
}


export default function ShowRobot({
    filename, 
    zoom
}:{
    filename:string, 
    zoom:boolean
})
{
    const controlsRef = useRef<OrbitControlsImpl>(null);

    return (
        <div className = "robotV1">
            <Canvas
                camera={{
                    position: [120, 0, -120],
                    fov: 30,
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
                    <RobotV1 filename={filename}/>
                </Suspense>
            
                <OrbitControls
                          ref={controlsRef}
                          makeDefault
                          target={[-5, 3, 2]}
                          enablePan={true}
                          enableZoom={true}
                          enableRotate={true}
                          enableDamping
                          dampingFactor={0.08}
                          minDistance={zoom==true ? 20 : 100}
                          maxDistance={zoom==true ? 60 : 200}
                          minPolarAngle={0}
                          maxPolarAngle={4}
                />

            </Canvas>

        </div>
    );

}