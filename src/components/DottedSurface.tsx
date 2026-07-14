// src/components/DottedSurface.tsx
"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export function DottedSurface({ className, ...props }: React.ComponentProps<"div">) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    particles: THREE.Points[];
    animationId: number;
    count: number;
  } | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const SEPARATION = 150;
    const AMOUNTX = 40;
    const AMOUNTY = 60;

    const container = containerRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 500;

    // Scene setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x07080e, 2000, 10000);

    const camera = new THREE.PerspectiveCamera(
      60,
      width / height,
      1,
      10000
    );
    // Set position and target dynamically based on aspect ratio
    const aspect = width / height;
    if (aspect < 1) {
      camera.position.set(0, 280, 1000);
      camera.lookAt(0, -150, 0);
    } else {
      camera.position.set(0, 180, 900);
      camera.lookAt(0, -100, 0);
    }

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
    });
    renderer.setPixelRatio(typeof window !== "undefined" ? window.devicePixelRatio : 1);
    renderer.setSize(width, height);
    renderer.setClearColor(scene.fog.color, 0);

    container.appendChild(renderer.domElement);

    // Create particles
    const positions: number[] = [];
    const colors: number[] = [];

    // Create geometry for all particles
    const geometry = new THREE.BufferGeometry();

    for (let ix = 0; ix < AMOUNTX; ix++) {
      for (let iy = 0; iy < AMOUNTY; iy++) {
        const x = ix * SEPARATION - (AMOUNTX * SEPARATION) / 2;
        const y = 0; // Will be animated
        const z = iy * SEPARATION - (AMOUNTY * SEPARATION) / 2;

        positions.push(x, y, z);
        // Premium silver-gray particles matching the reference image
        colors.push(0.75, 0.75, 0.78);
      }
    }

    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3)
    );
    geometry.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(colors, 3)
    );

    // Create material
    const material = new THREE.PointsMaterial({
      size: 9,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
    });

    // Create points object
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    let count = 0;
    let animationId = 0;

    // Animation function
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      // Dynamically sync WebGL canvas resolution to layout container size
      const currentWidth = container.clientWidth || (typeof window !== "undefined" ? window.innerWidth : 1200);
      const currentHeight = container.clientHeight || 750;
      if (
        currentWidth !== renderer.domElement.width ||
        currentHeight !== renderer.domElement.height
      ) {
        const asp = currentWidth / currentHeight;
        camera.aspect = asp;
        if (asp < 1) {
          camera.position.set(0, 280, 1000);
          camera.lookAt(0, -150, 0);
        } else {
          camera.position.set(0, 180, 900);
          camera.lookAt(0, -100, 0);
        }
        camera.updateProjectionMatrix();
        renderer.setSize(currentWidth, currentHeight);
      }

      const positionAttribute = geometry.attributes.position;
      const posArray = positionAttribute.array as Float32Array;

      let i = 0;
      for (let ix = 0; ix < AMOUNTX; ix++) {
        for (let iy = 0; iy < AMOUNTY; iy++) {
          const index = i * 3;

          // Animate Y position with sine waves
          posArray[index + 1] =
            Math.sin((ix + count) * 0.3) * 50 +
            Math.sin((iy + count) * 0.5) * 50;

          i++;
        }
      }

      positionAttribute.needsUpdate = true;

      renderer.render(scene, camera);
      count += 0.05;
    };

    // Handle window resize
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      const asp = w / h;
      camera.aspect = asp;
      if (asp < 1) {
        camera.position.set(0, 280, 1000);
        camera.lookAt(0, -150, 0);
      } else {
        camera.position.set(0, 180, 900);
        camera.lookAt(0, -100, 0);
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    // Start animation
    animate();

    // Store references
    sceneRef.current = {
      scene,
      camera,
      renderer,
      particles: [points],
      animationId,
      count,
    };

    // Cleanup function
    return () => {
      window.removeEventListener("resize", handleResize);

      if (sceneRef.current) {
        cancelAnimationFrame(sceneRef.current.animationId);

        // Clean up Three.js objects
        sceneRef.current.scene.traverse((object) => {
          if (object instanceof THREE.Points) {
            object.geometry.dispose();
            if (Array.isArray(object.material)) {
              object.material.forEach((mat) => mat.dispose());
            } else {
              object.material.dispose();
            }
          }
        });

        sceneRef.current.renderer.dispose();

        if (container && sceneRef.current.renderer.domElement) {
          try {
            container.removeChild(sceneRef.current.renderer.domElement);
          } catch (e) {
            // Ignore if already removed
          }
        }
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className || ""}`}
      style={{ opacity: 0.8, zIndex: 1 }}
      {...props}
    />
  );
}
