
"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MathUtils } from "three";
import { motion } from "framer-motion";
import * as THREE from "three";

function WavySphere({ progress }: { progress: number }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const materialRef = useRef<THREE.ShaderMaterial>(null!);

  // Custom shader for the gradient and wave effect
  const shaderMaterial = {
    uniforms: {
      time: { value: 0 },
      progress: { value: progress / 100 },
      colorA: { value: new THREE.Color("#3b28a0") },
      colorB: { value: new THREE.Color("#d13ba0") },
    },
    vertexShader: `
      uniform float time;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vPosition;

      // Simplex 3D Noise
      vec4 permute(vec4 x) {
        return mod(((x*34.0)+1.0)*x, 289.0);
      }
      vec4 taylorInvSqrt(vec4 r) {
        return 1.79284291400159 - 0.85373472095314 * r;
      }
      float snoise(vec3 v) {
        const vec2 C = vec2(1.0/6.0, 1.0/3.0);
        const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

        // First corner
        vec3 i  = floor(v + dot(v, C.yyy));
        vec3 x0 = v - i + dot(i, C.xxx);

        // Other corners
        vec3 g = step(x0.yzx, x0.xyz);
        vec3 l = 1.0 - g;
        vec3 i1 = min(g.xyz, l.zxy);
        vec3 i2 = max(g.xyz, l.zxy);

        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy;
        vec3 x3 = x0 - D.yyy;

        // Permutations
        i = mod(i, 289.0);
        vec4 p = permute(permute(permute(
                i.z + vec4(0.0, i1.z, i2.z, 1.0))
              + i.y + vec4(0.0, i1.y, i2.y, 1.0))
              + i.x + vec4(0.0, i1.x, i2.x, 1.0));

        // Gradients
        float n_ = 1.0/7.0;
        vec3 ns = n_ * D.wyz - D.xzx;

        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

        vec4 x_ = floor(j * ns.z);
        vec4 y_ = floor(j - 7.0 * x_);

        vec4 x = x_ *ns.x + ns.yyyy;
        vec4 y = y_ *ns.x + ns.yyyy;
        vec4 h = 1.0 - abs(x) - abs(y);

        vec4 b0 = vec4(x.xy, y.xy);
        vec4 b1 = vec4(x.zw, y.zw);

        vec4 s0 = floor(b0)*2.0 + 1.0;
        vec4 s1 = floor(b1)*2.0 + 1.0;
        vec4 sh = -step(h, vec4(0.0));

        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;

        vec3 p0 = vec3(a0.xy, h.x);
        vec3 p1 = vec3(a0.zw, h.y);
        vec3 p2 = vec3(a1.xy, h.z);
        vec3 p3 = vec3(a1.zw, h.w);

        // Normalise gradients
        vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
        p0 *= norm.x;
        p1 *= norm.y;
        p2 *= norm.z;
        p3 *= norm.w;

        // Mix final noise value
        vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
        m = m * m;
        return 42.0 * dot(m*m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
      }

      void main() {
        vUv = uv;
        vNormal = normal;
        vPosition = position;

        // Create wave effect
        float noise = snoise(vec3(position.x * 2.0, position.y * 2.0, position.z * 2.0 + time * 0.2));
        float displacement = noise * 0.15;

        // Add subtle vibration
        float vibration = sin(time * 10.0) * 0.003;

        // Apply displacement along normal
        vec3 newPosition = position + normal * (displacement + vibration);

        gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform float progress;
      uniform vec3 colorA;
      uniform vec3 colorB;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vPosition;

      void main() {
        // Create gradient based on position and normal
        vec3 viewDirection = normalize(cameraPosition - vPosition);
        float fresnel = dot(viewDirection, vNormal);
        fresnel = pow(1.0 - fresnel, 2.0);

        // Mix colors based on position and fresnel effect
        vec3 color = mix(colorA, colorB, fresnel * 0.7 + vUv.x * 0.3);

        // Add subtle highlight
        float highlight = pow(fresnel, 5.0) * 0.5;
        color += highlight;

        gl_FragColor = vec4(color, 1.0);
      }
    `,
  };

  useFrame((state) => {
    if (meshRef.current && materialRef.current) {
      // Update time uniform for animation
      materialRef.current.uniforms.time.value = state.clock.getElapsedTime();

      // Update progress uniform
      materialRef.current.uniforms.progress.value = progress / 100;

      // Subtle rotation
      meshRef.current.rotation.y = MathUtils.lerp(
        meshRef.current.rotation.y,
        meshRef.current.rotation.y + 0.002,
        0.1
      );
      meshRef.current.rotation.z = MathUtils.lerp(
        meshRef.current.rotation.z,
        Math.sin(state.clock.getElapsedTime() * 0.5) * 0.1,
        0.1
      );
    }
  });

  return (
    <mesh ref={meshRef} scale={[1.8, 1.8, 1.8]}>
      <sphereGeometry args={[1, 64, 64]} />
      <shaderMaterial
        ref={materialRef}
        attach="material"
        args={[shaderMaterial]}
      />
    </mesh>
  );
}

interface ThreeDLoadingAnimationProps {
  progress: number | undefined | null;
}

export default function ThreeDLoadingAnimation({
  progress,
}: ThreeDLoadingAnimationProps) {
  return (
    <div className="flex flex-col items-center justify-center fixed top-0 left-0 w-full h-full min-h-screen bg-[#0a061c] text-[#d1c4e9] p-4">
      <div className="relative w-full max-w-[280px] aspect-square mb-12">
        {/* 3D Canvas for the wavy sphere */}
        <div className="absolute inset-0">
          <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
            <WavySphere progress={progress ?? 0} />
          </Canvas>
        </div>

        {/* Percentage text overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.span
            className="text-6xl font-bold z-10"
            key={progress}
            initial={{ opacity: 0.8, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
          >
            {progress !== undefined && progress !== null
              ? `${Math.floor(progress)}%`
              : "0%"}
          </motion.span>
        </div>
      </div>

      {/* Status text */}
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-bold">Processing...</h2>
        <p className="text-xl text-gray-400 max-w-md mx-auto">
          AI is generating your avatar&apos;s appearance. This may take a few
          minutes.
        </p>
      </div>
    </div>
  );
}
