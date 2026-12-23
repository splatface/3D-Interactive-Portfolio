
import { useGLTF } from "@react-three/drei";
import { useRef, useEffect } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { useThree } from "@react-three/fiber";

export default function GimbalModel({
    viewMode,
}: {
    viewMode: "room" | "table" | "gimbal";
}) {
    const { scene } = useGLTF("/models/gimbal.glb");
    const gimbalRef = useRef<THREE.Group>(null);

    const { gl } = useThree();
    const isDragging = useRef(false);
    const previousPointer = useRef({ x: 0, y: 0 });
    const pivotRef = useRef<THREE.Group>(null);
    const pivotPoint = new THREE.Vector3(-2.7, 0, -6);

    // for gimbal rotation around the pivotPoint
    useEffect(() => {
        if (!pivotRef.current) return;

        pivotRef.current.position.copy(pivotPoint);
    }, [scene]);

    // Change the materials of the gimbal components, when scene changes
    useEffect(() => {
        scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;

        const name = object.name.toLowerCase();

        if (name.includes("structure_2") || name.includes("65t")) {
            object.material = new THREE.MeshStandardMaterial({
            color: "#837575",
            metalness: 0.3,
            roughness: 0.7,
            });
        } else if (name.includes("outer_ring_2") || name.includes("10t")) {
            object.material = new THREE.MeshStandardMaterial({
            color: "#635959",
            metalness: 0.3,
            roughness: 0.7,
            });
        } else if (name.includes("servo")) {
            object.material = new THREE.MeshStandardMaterial({
            color: "#000000",
            metalness: 0.3,
            roughness: 0.7,
            });
        } else if (
            name.includes("body3780") ||
            name.includes("body3762")
        ) {
            object.material = new THREE.MeshStandardMaterial({
            color: "#161616",
            metalness: 0.3,
            roughness: 0.7,
            });
        }
        });
    }, [scene]);

        // Stores the group's starting position
    const originalPosition = useRef<THREE.Vector3 | null>(null);

    // when viewmode changes
    useEffect(() => {
        const gimbal = gimbalRef.current;
        if (!gimbal) return;

        // Remember the initial position only once
        if (originalPosition.current === null) {
        originalPosition.current = gimbal.position.clone();
        }

        // Don't animate while in room view
        if (viewMode === "room") return;

        // Stop any previous animation
        gsap.killTweensOf(gimbal.position);

        // Move up and towards the camera in gimbal view
        const targetPosition =
        viewMode === "gimbal"
            ? originalPosition.current.clone().add(new THREE.Vector3(0,2,0))
            : originalPosition.current.clone();

        gsap.to(gimbal.position, {
        x: targetPosition.x,
        y: targetPosition.y,
        z: targetPosition.z,
        duration: 2,
        ease: "power3.inOut",
        });
    }, [viewMode]);


    return (
        <group
            ref={gimbalRef}
            onPointerDown={(e) => {
                if (viewMode !== "gimbal") return;

                e.stopPropagation();
                isDragging.current = true;

                previousPointer.current = {
                    x: e.clientX,
                    y: e.clientY,
                };

                gl.domElement.style.cursor = "grabbing";
            }}
            onPointerUp={(e) => {
                e.stopPropagation();
                isDragging.current = false;
                gl.domElement.style.cursor = "auto";
            }}
            onPointerMove={(e) => {
                if (!isDragging.current || viewMode !== "gimbal") return;

                e.stopPropagation();

                const deltaX = e.clientX - previousPointer.current.x;
                const deltaY = e.clientY - previousPointer.current.y;

                pivotRef.current!.rotation.y += deltaX * 0.01;
                pivotRef.current!.rotation.x += deltaY * 0.01;

                previousPointer.current = {
                    x: e.clientX,
                    y: e.clientY,
                };
            }}
        >
            {/* Rotation pivot */}
            <group ref={pivotRef} position={pivotPoint}>
                <primitive
                    object={scene}
                    position={[
                        -pivotPoint.x,
                        -pivotPoint.y,
                        -pivotPoint.z,
                    ]}
                />
            </group>
        </group>
    );
}