
import { useGLTF } from "@react-three/drei";
import { useRef, useEffect, useMemo } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { useThree } from "@react-three/fiber";

export default function GimbalModel({
    viewMode,
}: {
    viewMode: "room" | "table" | "gimbal";
}) {
    const { scene } = useGLTF("/models/gimbal.glb");
    const gimbalScene = useMemo(
        () => scene.clone(true),
        [scene]
    );
    const gimbalRef = useRef<THREE.Group>(null);

    // calculating the center of the gimbal
    const boundingBox = new THREE.Box3().setFromObject(gimbalScene);
    const center = boundingBox.getCenter(new THREE.Vector3());
    gimbalScene.updateMatrixWorld(true);
    const localCenter = gimbalScene.worldToLocal(center.clone());

    const { gl } = useThree();
    const isDragging = useRef(false);
    const previousPointer = useRef({ x: 0, y: 0 });

    // rotational motion
    const pivotRef = useRef<THREE.Group>(null);
    
    // for bringing the gimbal back to its original position when exiting view
    const originalRotation = useRef<THREE.Euler | null>(null);
    const originalPosition = useRef<THREE.Vector3 | null>(null);

    // when viewmode or gl changes, will start tracking pointer mouse movements
    useEffect(() => {
        const handlePointerMove = (e: PointerEvent) => {
            if (!isDragging.current || viewMode !== "gimbal") return;

            const deltaX = e.clientX - previousPointer.current.x;
            const deltaY = e.clientY - previousPointer.current.y;

            if (pivotRef.current) {
                pivotRef.current.rotation.y += deltaX * 0.01;
                pivotRef.current.rotation.x += deltaY * 0.01;
            }

            previousPointer.current = {
                x: e.clientX,
                y: e.clientY,
            };
        };

        const handlePointerUp = () => {
            isDragging.current = false;
            gl.domElement.style.cursor = "auto";
        };

        window.addEventListener("pointermove", handlePointerMove);
        window.addEventListener("pointerup", handlePointerUp);
        window.addEventListener("pointercancel", handlePointerUp);

        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            window.removeEventListener("pointerup", handlePointerUp);
            window.removeEventListener("pointercancel", handlePointerUp);
        };
    }, [viewMode, gl]);

    // Change the materials of the gimbal components, when scene changes
    useEffect(() => {
        gimbalScene.traverse((object) => {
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
    }, [gimbalScene]);

    // when viewmode changes
    useEffect(() => {
        const gimbal = gimbalRef.current;
        const pivot = pivotRef.current;

        if (!gimbal || !pivot) return;

        // Remember the initial position and rotation
        if (originalPosition.current === null) {
            originalPosition.current = gimbal.position.clone();
        }

        if (originalRotation.current === null) {
            originalRotation.current = pivot.rotation.clone();
        }

        // Stop previous animations
        gsap.killTweensOf(gimbal.position);
        gsap.killTweensOf(pivot.rotation);

        // If exiting gimbal view, reset rotation
        if (viewMode !== "gimbal") {
            isDragging.current = false;

            gsap.to(pivot.rotation, {
                x: originalRotation.current.x,
                y: originalRotation.current.y,
                z: originalRotation.current.z,
                duration: 1,
                ease: "power3.inOut",
            });
        }

        if (viewMode === "room") return;

        // Animate gimbal position
        const targetPosition =
            viewMode === "gimbal"
                ? originalPosition.current.clone().add(new THREE.Vector3(0, 2, 0))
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
        >
            <group ref={pivotRef} position={localCenter}>
                <primitive
                    object={gimbalScene}
                    position={[
                        -localCenter.x,
                        -localCenter.y,
                        -localCenter.z,
                    ]}
                />
            </group>
        </group>
    );
}
