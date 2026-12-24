
import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import gsap from "gsap";

export default function GimbalAnimation() {
    const { scene } = useGLTF("/models/gimbal.glb");

    const gimbalScene = useMemo(
        () => scene.clone(true),
        [scene]
    );

    useEffect(() => {
        const animations: gsap.core.Tween[] = [];

        scene.traverse((object) => {
            if (!(object instanceof THREE.Mesh)) return;

            const name = object.name.toLowerCase();

            if (name.includes("outer_ring_2")) {
                animations.push(
                    gsap.to(object.rotation, {
                        y: THREE.MathUtils.degToRad(25),
                        duration: 2,
                        repeat: -1,
                        yoyo: true,
                        ease: "sine.inOut",
                    })
                );
            }
        });

        return () => {
            animations.forEach((animation) => animation.kill());
        };
    }, [gimbalScene]);

    return <primitive object={gimbalScene} />;
}
