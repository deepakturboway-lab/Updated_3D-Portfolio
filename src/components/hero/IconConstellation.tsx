"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { BRAND_ICONS } from "@/content/icon-paths";
import { heroIcons, type HeroIcon } from "@/content/site";
import { useTheme } from "@/lib/theme";
import { pointer } from "@/lib/pointer";

/** Draws the brand glyph, centred on a transparent 256² canvas. */
function makeLogoTile(item: HeroIcon) {
  const icon = BRAND_ICONS[item.id];
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (g && icon) {
    const glyph = 150;
    const s = glyph / 24;
    g.clearRect(0, 0, size, size);
    g.setTransform(s, 0, 0, s, (size - glyph) / 2, (size - glyph) / 2);
    g.fillStyle = item.logo;
    g.fill(new Path2D(icon.path));
    // soft top highlight so the mark feels printed under glass
    const hi = g.createLinearGradient(0, 0, 0, 24);
    hi.addColorStop(0, "rgba(255,255,255,0.28)");
    hi.addColorStop(0.55, "rgba(255,255,255,0)");
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = hi;
    g.fillRect(0, 0, 24, 24);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function IconTile({ item, index }: { item: HeroIcon; index: number }) {
  const group = useRef<THREE.Group>(null);
  const logo = useMemo(() => makeLogoTile(item), [item]);
  const seed = index * 1.73 + 0.4;

  useEffect(() => {
    return () => {
      logo.dispose();
    };
  }, [logo]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const px = pointer.active ? pointer.nx : 0;
    const py = pointer.active ? pointer.ny : 0;

    // Every tile drifts on its own sine track — no global spin.
    const floatY = Math.sin(t * (0.52 + index * 0.06) + seed) * 0.13;
    const floatX = Math.cos(t * (0.4 + index * 0.05) + seed * 1.3) * 0.045;
    const targetX = item.pos[0] + floatX + px * 0.07;
    const targetY = item.pos[1] + floatY - py * 0.05;
    g.position.x = THREE.MathUtils.damp(g.position.x, targetX, 2.6, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, targetY, 2.6, dt);
    g.position.z = item.pos[2] + Math.sin(t * 0.45 + seed) * 0.08;

    const rotX = item.rot[0] + Math.sin(t * 0.62 + seed * 0.7) * 0.13 - py * 0.22;
    const rotY = item.rot[1] + Math.sin(t * 0.5 + seed) * 0.26 + px * 0.3;
    const rotZ = item.rot[2] + Math.cos(t * 0.4 + seed) * 0.07;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, rotX, 3, dt);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, rotY, 3, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, rotZ, 3, dt);

    const s = 1 + Math.sin(t * 0.9 + seed * 1.1) * 0.018;
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, s, 3, dt));
  });

  return (
    <group ref={group} position={item.pos} rotation={item.rot}>
      <RoundedBox args={[0.82, 0.82, 0.24]} radius={0.115} smoothness={5} creaseAngle={0.5}>
        <meshPhysicalMaterial
          color={item.tile}
          roughness={0.28}
          metalness={0.04}
          clearcoat={0.9}
          clearcoatRoughness={0.22}
          envMapIntensity={1.15}
        />
      </RoundedBox>

      {/* Front glyph */}
      <mesh position={[0, 0, 0.123]}>
        <planeGeometry args={[0.52, 0.52]} />
        <meshBasicMaterial map={logo} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {/* Back glyph so the tile still reads when it turns around */}
      <mesh position={[0, 0, -0.123]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.52, 0.52]} />
        <meshBasicMaterial map={logo} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {/* Candy-glass highlight streak */}
      <mesh position={[-0.19, 0.285, 0.124]} rotation={[0, 0, -0.38]}>
        <planeGeometry args={[0.26, 0.045]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.38} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Scene({ theme }: { theme: "light" | "dark" }) {
  const warm = theme === "dark" ? "#cfe2ff" : "#fff0d2";
  const cool = theme === "dark" ? "#6f9dff" : "#7fd4ff";
  const side = theme === "dark" ? "#7c9dff" : "#ffc98a";

  return (
    <>
      <ambientLight intensity={theme === "dark" ? 0.55 : 0.85} />
      <directionalLight position={[-3.2, 4.4, 5.5]} intensity={2.4} color={warm} />
      <directionalLight position={[4.2, -1.5, 4]} intensity={1.05} color={cool} />
      <directionalLight position={[0, 2, -6]} intensity={1.4} color={side} />

      {/* Procedural studio environment — no external HDR fetch */}
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.4} color={warm} position={[0, 4, 4]} scale={[7, 4, 1]} />
        <Lightformer form="rect" intensity={2.1} color={cool} position={[-5, 1, 2]} scale={[3, 6, 1]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={2.2} color={side} position={[5, -1, 2]} scale={[3, 6, 1]} rotation={[0, -Math.PI / 2, 0]} />
        <Lightformer form="ring" intensity={1.5} color="#ffffff" position={[0, 0, 7]} scale={2.4} />
      </Environment>

      <group>
        {heroIcons.map((item, index) => (
          <IconTile key={item.id} item={item} index={index} />
        ))}
      </group>
    </>
  );
}

/**
 * True-3D hero constellation (React Three Fiber).
 * Six real tool tiles drift around the glass portrait card, lit by a
 * procedural Lightformer environment with a clearcoat candy-glass finish.
 * Loaded client-side only on desktop devices with fine pointers; mobile and
 * reduced-motion visitors get the lightweight CSS tile fallback instead.
 */
export default function IconConstellation() {
  const { theme, mounted } = useTheme();
  const current: "light" | "dark" = mounted && theme === "dark" ? "dark" : "light";

  // Work around first-frame canvas sizing (300×150) by nudging R3F after mount.
  useEffect(() => {
    const fire = () => window.dispatchEvent(new Event("resize"));
    const t1 = window.setTimeout(fire, 70);
    const t2 = window.setTimeout(fire, 320);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  return (
    <div className="icon-stage" aria-hidden="true">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 9.6], fov: 38, near: 0.1, far: 40 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        style={{ background: "transparent", pointerEvents: "none" }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
      >
        <Scene theme={current} />
      </Canvas>
    </div>
  );
}
