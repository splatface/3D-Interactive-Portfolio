
import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import gsap from "gsap";

export default function GimbalAnimation() {
    const { scene } = useGLTF("/models/gimbalAnim.glb");

    const gimbalScene = useMemo(
        () => scene.clone(true),
        [scene]
    );

    const modelCenter = useMemo(() => {
        gimbalScene.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(gimbalScene);

        return box.getCenter(new THREE.Vector3());
    }, [gimbalScene]);

    // change colour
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
            color: "#303030",
            metalness: 0.3,
            roughness: 0.7,
            });
        }
        });
    }, [gimbalScene]);

    // for animation
    useEffect(() => {
        const animations: gsap.core.Tween[] = [];

        gimbalScene.traverse((object) => {
            const name = object.name.toLowerCase();

            console.log(
                object.name,
                object.type,
                object.parent?.name,
                object.position,
                object.rotation
            );

            if (name.includes("body3762") || name.includes("body3780")) {
                animations.push(
                    gsap.to(object.rotation, {
                        x: THREE.MathUtils.degToRad(-150),
                        duration: 2,
                        repeat: -1,
                        yoyo: true,
                        ease: "sine.inOut",
                    })
                );
                animations.push(
                    gsap.to(object.rotation, {
                        z: THREE.MathUtils.degToRad(10),
                        duration: 2,
                        repeat: -1,
                        yoyo: true,
                        ease: "sine.inOut",
                    })
                );
            }


            if (name.includes("outer_ring_2")) {
                animations.push(
                    gsap.to(object.rotation, {
                        z: THREE.MathUtils.degToRad(-160),
                        duration: 2,
                        repeat: -1,
                        yoyo: true,
                        ease: "sine.inOut",
                    })
                );
            }
            else if (name.includes("motor2") || (name.includes("10t"))) {
                const rotation = { angle: 0 };
                const initialRotation = object.rotation.z;


                animations.push(
                    gsap.to(rotation, {
                        angle: -Math.PI / 12,
                        duration: 2,
                        repeat: -1,
                        yoyo: true,
                        ease: "sine.inOut",
                        onUpdate: () => {
                            object.rotation.z = initialRotation - rotation.angle;
                        },
                    })
                );
            }

            else if (name.includes("motor1")) {
                const rotation = { angle: 0 };
                const initialRotation = object.rotation.z;


                animations.push(
                    gsap.to(rotation, {
                        angle: -Math.PI / 7,
                        duration: 2,
                        repeat: -1,
                        yoyo: true,
                        ease: "sine.inOut",
                        onUpdate: () => {
                            object.rotation.z = initialRotation - rotation.angle;
                        },
                    })
                );
            }
            
        });

        return () => {
            animations.forEach((animation) => animation.kill());
        };
    }, [gimbalScene]);

    return (
        <primitive
            object={gimbalScene}
            position={[
                -modelCenter.x,
                -modelCenter.y,
                -modelCenter.z,
            ]}
            scale={1}
        />
    );
}