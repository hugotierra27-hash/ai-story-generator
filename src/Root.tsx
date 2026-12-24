import React from "react";
import { AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CharacterColors, Scene3D } from "./Scene3D";

interface WordItem {
  word: string;
  start: number;
  end: number;
}

interface SceneItem {
  scene: "rooftop" | "alley" | "dojo" | "classroom" | "portal_shrine" | "forest";
  pose: "idle" | "talk" | "point" | "walk" | "power_up" | "scared";
  camera: "wide" | "closeup" | "pan_left" | "pan_right" | "zoom_in";
  mood: "sunset" | "night" | "danger" | "calm";
  text: string;
}

export interface VideoProps {
  audioFile: string;
  words: WordItem[];
  scenes: SceneItem[];
  character: CharacterColors;
  choiceA: string;
  choiceB: string;
  durationInSeconds: number;
}

const StoryVideo: React.FC<VideoProps> = ({
  audioFile,
  words,
  scenes,
  character,
  choiceA,
  choiceB,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const currentTime = frame / fps;
  const totalSec = durationInFrames / fps;

  // Escena actual según el progreso
  const sceneIdx = Math.min(
    scenes.length - 1,
    Math.floor((currentTime / Math.max(totalSec - 3.5, 1)) * scenes.length)
  );
  const activeScene = scenes[Math.max(0, sceneIdx)];

  // Palabra actual (1 sola palabra amarilla pasando rápido)
  const activeWord = words.find((w) => currentTime >= w.start && currentTime <= w.end + 0.08);

  // Pantalla final A/B en los últimos 3.5 segundos (solo si hay opciones)
  const showChoices = Boolean(choiceA && choiceB) && currentTime >= totalSec - 3.5;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a" }}>
      <Audio src={staticFile(audioFile)} />

      <ThreeCanvas width={width} height={height} camera={{ fov: 45, position: [0, 3.1, 7.6] }}>
        <Scene3D
          scene={activeScene.scene}
          pose={activeScene.pose}
          camera={activeScene.camera}
          mood={activeScene.mood}
          character={character}
        />
      </ThreeCanvas>

      {/* Subtítulo amarillo de 1 sola palabra */}
      {!showChoices && activeWord && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontFamily: "Impact, 'Arial Black', sans-serif",
              fontSize: 112,
              fontWeight: 900,
              color: "#FFE600",
              textTransform: "uppercase",
              WebkitTextStroke: "7px #000000",
              textShadow: "0 10px 24px rgba(0,0,0,0.85)",
              letterSpacing: 2,
              textAlign: "center",
              padding: "0 40px",
            }}
          >
            {activeWord.word}
          </div>
        </AbsoluteFill>
      )}

      {/* Dos botones grandes A / B al final de Partes 1 y 2 */}
      {showChoices && (
        <AbsoluteFill
          style={{
            backgroundColor: "rgba(0,0,0,0.55)",
            justifyContent: "center",
            alignItems: "center",
            gap: 48,
            padding: "0 60px",
          }}
        >
          <div
            style={{
              fontFamily: "Impact, 'Arial Black', sans-serif",
              fontSize: 70,
              color: "#FFFFFF",
              WebkitTextStroke: "4px #000000",
              textAlign: "center",
            }}
          >
            COMMENT YOUR CHOICE
          </div>
          <div
            style={{
              width: "100%",
              padding: "42px 36px",
              borderRadius: 32,
              backgroundColor: "#e63946",
              border: "8px solid #000000",
              color: "#FFFFFF",
              fontFamily: "Arial Black, sans-serif",
              fontSize: 54,
              textAlign: "center",
              boxShadow: "0 14px 0 #000000",
            }}
          >
            A: {choiceA}
          </div>
          <div
            style={{
              width: "100%",
              padding: "42px 36px",
              borderRadius: 32,
              backgroundColor: "#2563eb",
              border: "8px solid #000000",
              color: "#FFFFFF",
              fontFamily: "Arial Black, sans-serif",
              fontSize: 54,
              textAlign: "center",
              boxShadow: "0 14px 0 #000000",
            }}
          >
            B: {choiceB}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="StoryVideo"
      component={StoryVideo}
      durationInFrames={30 * 40}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{
        audioFile: "voice_part1.mp3",
        words: [],
        scenes: [
          {
            scene: "rooftop",
            pose: "power_up",
            camera: "wide",
            mood: "sunset",
            text: "In this town...",
          },
        ],
        character: {
          shirt_color: "#e63946",
          pants_color: "#1d3557",
          hair_color: "#2b1d14",
          headband_color: "#f4a261",
        },
        choiceA: "Enter the portal",
        choiceB: "Run away",
        durationInSeconds: 40,
      }}
      calculateMetadata={({ props }) => ({
        durationInFrames: Math.max(90, Math.ceil((props.durationInSeconds + 1.5) * 30)),
      })}
    />
  );
};
