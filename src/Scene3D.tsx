import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";

export interface CharacterColors {
  shirt_color: string;
  pants_color: string;
  hair_color: string;
  headband_color: string;
}

export interface SceneProps {
  scene: "rooftop" | "alley" | "dojo" | "classroom" | "portal_shrine" | "forest";
  pose: "idle" | "talk" | "point" | "walk" | "power_up" | "scared";
  camera: "wide" | "closeup" | "pan_left" | "pan_right" | "zoom_in";
  mood: "sunset" | "night" | "danger" | "calm";
  character: CharacterColors;
}

const MOOD_COLORS = {
  sunset: { sky: "#ff7e5f", fog: "#c05c7e", light: "#ffd1a9", ambient: 0.9 },
  night: { sky: "#0f172a", fog: "#1e293b", light: "#93c5fd", ambient: 0.6 },
  danger: { sky: "#2b0a0a", fog: "#5c1111", light: "#ff6b6b", ambient: 0.7 },
  calm: { sky: "#3b82f6", fog: "#93c5fd", light: "#ffffff", ambient: 1.0 },
};

const BlockCharacter: React.FC<{ pose: string; colors: CharacterColors; t: number }> = ({
  pose,
  colors,
  t,
}) => {
  const breathe = Math.sin(t * 3) * 0.03;
  const walkSwing = pose === "walk" ? Math.sin(t * 8) * 0.55 : 0;
  const talkBob = pose === "talk" ? Math.sin(t * 10) * 0.05 : 0;
  const powerAura = pose === "power_up";
  const rightArmX =
    pose === "point"
      ? -1.3
      : pose === "power_up"
      ? -2.6 + Math.sin(t * 12) * 0.1
      : pose === "scared"
      ? -2.2
      : walkSwing;
  const leftArmX = pose === "power_up" ? -2.6 : pose === "scared" ? -2.2 : -walkSwing;

  return (
    <group position={[0, breathe + (powerAura ? 0.15 : 0), 0]}>
      {/* Piernas */}
      <mesh position={[-0.28, 0.75, 0]} rotation={[walkSwing, 0, 0]} castShadow>
        <boxGeometry args={[0.48, 1.5, 0.48]} />
        <meshStandardMaterial color={colors.pants_color} roughness={0.6} />
      </mesh>
      <mesh position={[0.28, 0.75, 0]} rotation={[-walkSwing, 0, 0]} castShadow>
        <boxGeometry args={[0.48, 1.5, 0.48]} />
        <meshStandardMaterial color={colors.pants_color} roughness={0.6} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 2.25, 0]} castShadow>
        <boxGeometry args={[1.1, 1.5, 0.55]} />
        <meshStandardMaterial color={colors.shirt_color} roughness={0.5} />
      </mesh>

      {/* Brazos */}
      <mesh position={[-0.82, 2.25, 0]} rotation={[leftArmX, 0, 0]} castShadow>
        <boxGeometry args={[0.46, 1.45, 0.46]} />
        <meshStandardMaterial color={colors.shirt_color} roughness={0.5} />
      </mesh>
      <mesh position={[0.82, 2.25, 0]} rotation={[rightArmX, 0, 0]} castShadow>
        <boxGeometry args={[0.46, 1.45, 0.46]} />
        <meshStandardMaterial color={colors.shirt_color} roughness={0.5} />
      </mesh>

      {/* Cabeza */}
      <group position={[0, 3.45 + talkBob, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.92, 0.92, 0.92]} />
          <meshStandardMaterial color="#f5cba7" roughness={0.45} />
        </mesh>

        {/* Ojos y boca */}
        <mesh position={[-0.2, 0.08, 0.47]}>
          <boxGeometry args={[0.13, 0.16, 0.04]} />
          <meshBasicMaterial color="#111111" />
        </mesh>
        <mesh position={[0.2, 0.08, 0.47]}>
          <boxGeometry args={[0.13, 0.16, 0.04]} />
          <meshBasicMaterial color="#111111" />
        </mesh>
        <mesh position={[0, -0.2, 0.47]}>
          <boxGeometry args={[pose === "scared" ? 0.18 : 0.28, pose === "talk" || pose === "scared" ? 0.12 : 0.05, 0.04]} />
          <meshBasicMaterial color="#111111" />
        </mesh>

        {/* Cinta ninja / anime */}
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.97, 0.18, 0.97]} />
          <meshStandardMaterial color={colors.headband_color} roughness={0.4} />
        </mesh>

        {/* Pelo estilo anime */}
        <mesh position={[0, 0.56, -0.05]} castShadow>
          <boxGeometry args={[1.0, 0.38, 1.0]} />
          <meshStandardMaterial color={colors.hair_color} roughness={0.7} />
        </mesh>
        <mesh position={[-0.22, 0.78, 0.12]} rotation={[0.2, 0, 0.4]}>
          <coneGeometry args={[0.22, 0.55, 5]} />
          <meshStandardMaterial color={colors.hair_color} />
        </mesh>
        <mesh position={[0.22, 0.76, 0.08]} rotation={[-0.2, 0, -0.35]}>
          <coneGeometry args={[0.22, 0.55, 5]} />
          <meshStandardMaterial color={colors.hair_color} />
        </mesh>
      </group>

      {/* Aura de poder si está en power_up */}
      {powerAura && (
        <mesh position={[0, 2.2, 0]}>
          <cylinderGeometry args={[1.6 + Math.sin(t * 15) * 0.2, 1.2, 4.8, 16, 1, true]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.28} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};

const Environment: React.FC<{ scene: SceneProps["scene"] }> = ({ scene }) => {
  if (scene === "rooftop") {
    return (
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
        <mesh position={[0, 1.2, -5]}>
          <boxGeometry args={[24, 2.4, 0.2]} />
          <meshStandardMaterial color="#334155" wireframe />
        </mesh>
        <mesh position={[-6, 4, -10]}>
          <boxGeometry args={[3, 12, 3]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[6, 6, -12]}>
          <boxGeometry args={[4, 16, 4]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      </group>
    );
  }
  if (scene === "alley") {
    return (
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#1e293b" roughness={0.2} />
        </mesh>
        <mesh position={[-4.5, 5, -3]}>
          <boxGeometry args={[3, 10, 16]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[4.5, 5, -3]}>
          <boxGeometry args={[3, 10, 16]} />
          <meshStandardMaterial color="#172554" />
        </mesh>
        <mesh position={[-2.9, 4.5, -2]}>
          <boxGeometry args={[0.1, 1.8, 3]} />
          <meshBasicMaterial color="#ec4899" />
        </mesh>
        <mesh position={[2.9, 3.8, -4]}>
          <boxGeometry args={[0.1, 2.2, 2.4]} />
          <meshBasicMaterial color="#06b6d4" />
        </mesh>
      </group>
    );
  }
  if (scene === "dojo") {
    return (
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#d4a373" />
        </mesh>
        <mesh position={[-4.5, 4, -5]}>
          <cylinderGeometry args={[0.35, 0.35, 8, 12]} />
          <meshStandardMaterial color="#991b1b" />
        </mesh>
        <mesh position={[4.5, 4, -5]}>
          <cylinderGeometry args={[0.35, 0.35, 8, 12]} />
          <meshStandardMaterial color="#991b1b" />
        </mesh>
        <mesh position={[0, 6.5, -5]}>
          <boxGeometry args={[12, 0.8, 0.8]} />
          <meshStandardMaterial color="#7f1d1d" />
        </mesh>
      </group>
    );
  }
  if (scene === "classroom") {
    return (
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#bc8a5f" />
        </mesh>
        <mesh position={[0, 3.5, -6]}>
          <boxGeometry args={[14, 7, 0.4]} />
          <meshStandardMaterial color="#f1f5f9" />
        </mesh>
        <mesh position={[0, 3.8, -5.75]}>
          <boxGeometry args={[6.5, 2.8, 0.1]} />
          <meshStandardMaterial color="#14532d" />
        </mesh>
      </group>
    );
  }
  if (scene === "portal_shrine") {
    return (
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        {/* Arco Torii */}
        <mesh position={[-3.2, 3.5, -5]}>
          <cylinderGeometry args={[0.35, 0.4, 7, 12]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
        <mesh position={[3.2, 3.5, -5]}>
          <cylinderGeometry args={[0.35, 0.4, 7, 12]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
        <mesh position={[0, 6.8, -5]}>
          <boxGeometry args={[8.5, 0.65, 0.8]} />
          <meshStandardMaterial color="#b91c1c" />
        </mesh>
        {/* Orbe/portal */}
        <mesh position={[0, 3.8, -6.5]}>
          <torusGeometry args={[2.1, 0.25, 16, 48]} />
          <meshBasicMaterial color="#a855f7" />
        </mesh>
      </group>
    );
  }
  // forest
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#14532d" />
      </mesh>
      {[-6, -3.5, 3.5, 6].map((x, i) => (
        <group key={i} position={[x, 0, -5 - (i % 2) * 2.5]}>
          <mesh position={[0, 2, 0]}>
            <cylinderGeometry args={[0.35, 0.45, 4, 8]} />
            <meshStandardMaterial color="#451a03" />
          </mesh>
          <mesh position={[0, 5.2, 0]}>
            <coneGeometry args={[1.8, 4.2, 7]} />
            <meshStandardMaterial color="#166534" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export const Scene3D: React.FC<SceneProps> = ({ scene, pose, camera, mood, character }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const moodCfg = MOOD_COLORS[mood] || MOOD_COLORS.night;

  const camPos = useMemo<[number, number, number]>(() => {
    if (camera === "closeup") return [0, 3.3, 4.8];
    if (camera === "pan_left") return [-2.2 + Math.sin(t * 0.6) * 0.8, 3.0, 7.2];
    if (camera === "pan_right") return [2.2 - Math.sin(t * 0.6) * 0.8, 3.0, 7.2];
    if (camera === "zoom_in") return [0, 3.1, Math.max(4.5, 8.2 - t * 0.35)];
    return [0, 3.1, 7.8];
  }, [camera, t]);

  return (
    <>
      <color attach="background" args={[moodCfg.sky]} />
      <fogExp2 attach="fog" args={[moodCfg.fog, 0.045]} />
      <ambientLight intensity={moodCfg.ambient} />
      <directionalLight position={[5, 10, 7]} intensity={1.8} color={moodCfg.light} castShadow />
      <pointLight position={[-4, 5, 4]} intensity={1.0} color="#60a5fa" />

      <Environment scene={scene} />
      <BlockCharacter pose={pose} colors={character} t={t} />
      <primitive object={new THREE.Object3D()} position={camPos} />
    </>
  );
};
