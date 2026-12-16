"use client";

import { useEffect, useRef } from "react";

/** A decorative WebGL accent. It loads Three.js only in the browser and is silent to assistive tech. */
export default function VaultScene() {
  const hostRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let renderer;
    let resizeObserver;
    let cleanupScene = () => {};

    async function start() {
      const THREE = await import("three");
      if (cancelled || !hostRef.current) return;

      const host = hostRef.current;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
      camera.position.set(0, 0, 8.8);

      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: window.devicePixelRatio < 2 });
      } catch {
        host.dataset.webgl = "unavailable";
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.className = "vault-scene-canvas";
      host.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xc8f57a, 1.6));
      const keyLight = new THREE.PointLight(0xd9ff9b, 38, 18);
      keyLight.position.set(3, 3, 5);
      scene.add(keyLight);
      const rimLight = new THREE.PointLight(0x8f7cff, 30, 16);
      rimLight.position.set(-4, -1, 2);
      scene.add(rimLight);

      const crystal = new THREE.Group();
      scene.add(crystal);
      const geometry = new THREE.IcosahedronGeometry(1.22, 1);
      const material = new THREE.MeshPhysicalMaterial({
        color: 0x9eea53,
        emissive: 0x254817,
        emissiveIntensity: 0.62,
        metalness: 0.45,
        roughness: 0.2,
        clearcoat: 0.9,
        clearcoatRoughness: 0.18,
        flatShading: true,
      });
      const core = new THREE.Mesh(geometry, material);
      crystal.add(core);
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geometry),
        new THREE.LineBasicMaterial({ color: 0xe3ffbd, transparent: true, opacity: 0.68 }),
      );
      edges.scale.setScalar(1.012);
      crystal.add(edges);

      const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xc8f57a, transparent: true, opacity: 0.38 });
      const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.009, 6, 140), ringMaterial);
      ringA.rotation.set(0.72, 0.32, -0.42);
      scene.add(ringA);
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(2.14, 0.006, 6, 160), new THREE.MeshBasicMaterial({ color: 0x9b8cff, transparent: true, opacity: 0.36 }));
      ringB.rotation.set(-0.36, 0.82, 0.3);
      scene.add(ringB);

      const count = window.innerWidth < 640 ? 260 : 480;
      const positions = new Float32Array(count * 3);
      const random = (seed) => { let x = seed; return () => { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296; }; };
      const rand = random(4207);
      for (let i = 0; i < count; i += 1) {
        positions[i * 3] = (rand() - 0.5) * 8.2;
        positions[i * 3 + 1] = (rand() - 0.5) * 6.4;
        positions[i * 3 + 2] = (rand() - 0.5) * 3.2 - 1.3;
      }
      const starsGeometry = new THREE.BufferGeometry();
      starsGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const starsMaterial = new THREE.PointsMaterial({ color: 0xd5edc2, size: 0.022, transparent: true, opacity: 0.68, sizeAttenuation: true });
      const stars = new THREE.Points(starsGeometry, starsMaterial);
      scene.add(stars);

      const pointer = { x: 0, y: 0 };
      const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
      let reducedMotion = motionPreference.matches;
      const onMotionPreferenceChange = (event) => {
        reducedMotion = event.matches;
      };
      motionPreference.addEventListener?.("change", onMotionPreferenceChange);
      const resize = () => {
        const width = Math.max(host.clientWidth, 1);
        const height = Math.max(host.clientHeight, 1);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.position.z = width < 600 ? 10 : 8.8;
        camera.updateProjectionMatrix();
      };
      const onPointer = (event) => {
        const bounds = host.getBoundingClientRect();
        pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.36;
        pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.26;
      };
      resize();
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      host.addEventListener("pointermove", onPointer, { passive: true });
      const render = (time = 0) => {
        const t = time * 0.001;
        // Keep the scene alive when the OS asks for reduced motion, but slow
        // its movement substantially instead of freezing the 3D render.
        const motionScale = reducedMotion ? 0.5 : 1;
        crystal.rotation.y = t * 0.72 * motionScale + pointer.x;
        crystal.rotation.x = Math.sin(t * 0.58 * motionScale) * 0.16 - pointer.y;
        crystal.position.y = Math.sin(t * 0.9 * motionScale) * 0.09;
        ringA.rotation.z = -0.42 + t * 0.26 * motionScale;
        ringB.rotation.x = -0.36 + t * 0.18 * motionScale;
        stars.rotation.y = t * 0.055 * motionScale;
        material.emissiveIntensity = 0.58 + Math.sin(t * 1.3 * motionScale) * 0.1;
        renderer.render(scene, camera);
      };
      renderer.setAnimationLoop(render);

      cleanupScene = () => {
        host.removeEventListener("pointermove", onPointer);
        motionPreference.removeEventListener?.("change", onMotionPreferenceChange);
        scene.traverse((object) => {
          object.geometry?.dispose();
          if (Array.isArray(object.material)) object.material.forEach((item) => item.dispose());
          else object.material?.dispose();
        });
        renderer.setAnimationLoop(null);
        renderer.dispose();
        renderer.domElement.remove();
      };
    }

    start().catch((error) => {
      console.error("Prompt Vault Three.js scene failed to start:", error);
      if (hostRef.current) hostRef.current.dataset.webgl = "unavailable";
    });
    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      cleanupScene();
    };
  }, []);

  return <div ref={hostRef} className="vault-scene" aria-hidden="true" />;
}
