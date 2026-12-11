"use client";

import React, { useRef, useEffect } from "react";
import * as THREE from "three";

interface ParticleWaveProps {
  className?: string;
}

const PARTICLE_VERTEX = `
  attribute float scale;
  uniform float uTime;
  void main() {
    vec3 p = position;
    float s = scale;
    float swell = sin(p.x * 0.28 + uTime) * 0.65 + cos(p.z * 0.24 + uTime * 0.8) * 0.45;
    p.y += swell;
    p.x += sin(p.z * 0.18 + uTime * 0.6) * 0.35;
    s += swell * 0.9;
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = max(1.5, s * 14.0 * (1.0 / -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PARTICLE_FRAGMENT = `
  uniform vec3 uColor;
  void main() {
    gl_FragColor = vec4(uColor, 0.5);
  }
`;

const ParticleWave: React.FC<ParticleWaveProps> = ({ className = "" }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    particles: THREE.Points;
    particleMaterial: THREE.ShaderMaterial;
    animationId: number | null;
    mouse: THREE.Vector2;
  } | null>(null);

  const getCurrentTheme = () => {
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
  };

  const getBackgroundColor = (theme: string) => {
    return theme === "dark"
      ? new THREE.Color(0x07080a)
      : new THREE.Color(0xf8fafc);
  };

  const getParticleColor = (theme: string) => {
    return theme === "dark"
      ? new THREE.Vector3(0.92, 0.95, 0.98)
      : new THREE.Vector3(0.08, 0.1, 0.14);
  };

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const winWidth = window.innerWidth;
    const winHeight = window.innerHeight;
    const aspectRatio = winWidth / winHeight;

    const camera = new THREE.PerspectiveCamera(75, aspectRatio, 0.01, 1000);
    camera.position.set(0, 5.2, 6.0);

    const scene = new THREE.Scene();

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(winWidth, winHeight);

    const initialTheme = getCurrentTheme();
    renderer.setClearColor(getBackgroundColor(initialTheme));

    const gap = 0.28;
    const amountX = 240;
    const amountY = 240;
    const particleNum = amountX * amountY;
    const particlePositions = new Float32Array(particleNum * 3);
    const particleScales = new Float32Array(particleNum);

    let i = 0;
    let j = 0;
    for (let ix = 0; ix < amountX; ix++) {
      for (let iy = 0; iy < amountY; iy++) {
        particlePositions[i] = ix * gap - (amountX * gap) / 2;
        particlePositions[i + 1] = 0;
        particlePositions[i + 2] = iy * gap - (amountY * gap) / 2;
        particleScales[j] = 1;
        i += 3;
        j++;
      }
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );
    particleGeometry.setAttribute(
      "scale",
      new THREE.BufferAttribute(particleScales, 1)
    );

    const particleMaterial = new THREE.ShaderMaterial({
      transparent: true,
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: getParticleColor(initialTheme) },
      },
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    const mouse = new THREE.Vector2(-10, -10);

    sceneRef.current = {
      scene,
      camera,
      renderer,
      particles,
      particleMaterial,
      animationId: null,
      mouse,
    };

    const animate = () => {
      if (!sceneRef.current) return;

      const {
        scene: s,
        camera: c,
        renderer: r,
        particleMaterial: m,
        mouse: ms,
      } = sceneRef.current;

      m.uniforms.uTime.value += 0.008;

      const currentTheme = getCurrentTheme();
      m.uniforms.uColor.value = getParticleColor(currentTheme);
      r.setClearColor(getBackgroundColor(currentTheme));

      // Subtle camera response to pointer
      c.position.x += (ms.x * 0.6 - c.position.x) * 0.03;
      c.lookAt(s.position);
      r.render(s, c);

      sceneRef.current.animationId = requestAnimationFrame(animate);
    };

    animate();

    const handleResizeEvent = () => {
      if (!sceneRef.current) return;
      const { camera: c, renderer: r } = sceneRef.current;
      const w = window.innerWidth;
      const h = window.innerHeight;
      c.aspect = w / h;
      c.updateProjectionMatrix();
      r.setSize(w, h);
    };

    const handleMouseMoveEvent = (e: MouseEvent) => {
      if (!sceneRef.current) return;
      sceneRef.current.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      sceneRef.current.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener("resize", handleResizeEvent);
    window.addEventListener("mousemove", handleMouseMoveEvent);

    return () => {
      if (sceneRef.current?.animationId) {
        cancelAnimationFrame(sceneRef.current.animationId);
      }
      window.removeEventListener("resize", handleResizeEvent);
      window.removeEventListener("mousemove", handleMouseMoveEvent);

      if (sceneRef.current) {
        const { scene: s, renderer: r, particles: p } = sceneRef.current;
        s.remove(p);
        p.geometry?.dispose();
        if (Array.isArray(p.material)) {
          p.material.forEach((mat) => mat.dispose());
        } else {
          p.material?.dispose();
        }
        r.dispose();
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`block ${className}`}
      style={{
        width: "100%",
        height: "100%",
        margin: 0,
        overflow: "hidden",
      }}
    />
  );
};

export { ParticleWave };
