"use client";

import React, { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid } from "@react-three/drei";
import * as THREE from "three";

interface Szafka3DProps {
    width: number;
    height: number;
    depth: number;
    isFullTop?: boolean;
    bodyColor?: string;
}

// Reusable Leg Component matching the reference image
// Structure: Top Plate + Cylinder Shaft + Bottom Foot
function CabinetLeg({ position, material }: { position: [number, number, number]; material: THREE.Material }) {
    const HEIGHT = 60;
    const SHAFT_RADIUS = 12; // 24mm diameter shaft
    const CAP_RADIUS = 22;   // 44mm diameter caps
    const CAP_HEIGHT = 5;    // 5mm thick caps

    // Shaft height is total minus caps
    const SHAFT_HEIGHT = HEIGHT - (CAP_HEIGHT * 2);

    return (
        <group position={position}>
            {/* Top Plate */}
            <mesh position={[0, HEIGHT / 2 - CAP_HEIGHT / 2, 0]} castShadow receiveShadow material={material}>
                <cylinderGeometry args={[CAP_RADIUS, CAP_RADIUS, CAP_HEIGHT, 32]} />
            </mesh>

            {/* Central Shaft */}
            <mesh position={[0, 0, 0]} castShadow receiveShadow material={material}>
                <cylinderGeometry args={[SHAFT_RADIUS, SHAFT_RADIUS, SHAFT_HEIGHT, 32]} />
            </mesh>

            {/* Bottom Foot */}
            <mesh position={[0, -HEIGHT / 2 + CAP_HEIGHT / 2, 0]} castShadow receiveShadow material={material}>
                <cylinderGeometry args={[CAP_RADIUS, CAP_RADIUS, CAP_HEIGHT, 32]} />
            </mesh>
        </group>
    );
}

export default function Szafka3D({ width, height, depth, isFullTop = false, bodyColor = "#fefdf5" }: Szafka3DProps) {
    const THICKNESS = 18;
    const GAP = 0.1; // 0.1mm gap
    const LEG_HEIGHT = 60; // 60mm legs

    // --- Materials ---

    // 1. Body: Warm White (User requested)
    const bodyMaterial = useMemo(
        () =>
            new THREE.MeshStandardMaterial({
                color: bodyColor,
                roughness: 0.5,
                metalness: 0.1,
            }),
        [bodyColor]
    );

    // 2. Wood: Natural Oak (For visible gaps and outer back)
    const woodMaterial = useMemo(
        () =>
            new THREE.MeshStandardMaterial({
                color: "#d4a373",
                roughness: 0.6,
                metalness: 0.1,
            }),
        []
    );

    // 3. Inner Back: Slightly lighter gray than body (or distinct)
    const innerBackMaterial = useMemo(
        () =>
            new THREE.MeshStandardMaterial({
                color: "#f3f4f6", // Lighter gray
                roughness: 0.5,
                metalness: 0.1,
            }),
        []
    );

    // 4. Edge Veneer:
    // - For White: Distinct Gray (#c0c0c0)
    // - For Cashmere/Anthracite: Match Body Color
    const edgeColor = useMemo(() => {
        if (bodyColor === '#d1c9bf' || bodyColor === '#383838') return bodyColor;
        return "#c0c0c0";
    }, [bodyColor]);

    const edgeMaterial = useMemo(
        () =>
            new THREE.MeshStandardMaterial({
                color: edgeColor,
                roughness: 0.8,
                metalness: 0.0,
            }),
        [edgeColor]
    );

    // 5. Legs: Matte Black (as per image)
    const legMaterial = useMemo(
        () =>
            new THREE.MeshStandardMaterial({
                color: "#202020", // Matte Black
                roughness: 0.7,   // Less shiny, more matte plastic/metal
                metalness: 0.2,
            }),
        []
    );

    // --- Material Assignments (Multi-Material Meshes) ---
    const sideMaterials = useMemo(
        () => [
            bodyMaterial, // Right
            bodyMaterial, // Left
            bodyMaterial, // Top
            bodyMaterial, // Bottom
            edgeMaterial, // Front (Veneer)
            bodyMaterial, // Back
        ],
        [bodyMaterial, edgeMaterial]
    );

    const rimMaterials = useMemo(
        () => [
            woodMaterial, // Right
            woodMaterial, // Left
            bodyMaterial, // Top
            bodyMaterial, // Bottom
            edgeMaterial, // Front
            bodyMaterial, // Back
        ],
        [bodyMaterial, woodMaterial, edgeMaterial]
    );

    const backPanelMaterials = useMemo(
        () => [
            woodMaterial, // Right
            woodMaterial, // Left
            woodMaterial, // Top
            woodMaterial, // Bottom
            innerBackMaterial, // Front
            woodMaterial, // Back
        ],
        [woodMaterial, innerBackMaterial]
    );

    // --- Geometry & Positioning ---

    const sideGeoArgs: [number, number, number] = [THICKNESS, height, depth];
    const leftSidePos: [number, number, number] = [-width / 2 + THICKNESS / 2, 0, 0];
    const rightSidePos: [number, number, number] = [width / 2 - THICKNESS / 2, 0, 0];

    const rimWidth = width - 2 * THICKNESS - 2 * GAP;

    const bottomRimDepth = Math.max(10, depth - 20);
    const bottomRimGeoArgs: [number, number, number] = [rimWidth, THICKNESS, bottomRimDepth];
    const bottomRimPos: [number, number, number] = [0, -height / 2 + THICKNESS / 2, -depth / 2 + 20 + bottomRimDepth / 2];

    // Full Top Rim
    const topRimFullGeoArgs: [number, number, number] = [rimWidth, THICKNESS, bottomRimDepth]; // Same depth as bottom (recessed for back)
    const topRimFullPos: [number, number, number] = [0, height / 2 - THICKNESS / 2, -depth / 2 + 20 + bottomRimDepth / 2];

    const topRimDepth = 100;
    const topRimGeoArgs: [number, number, number] = [rimWidth, THICKNESS, topRimDepth];
    const topRimFrontPos: [number, number, number] = [0, height / 2 - THICKNESS / 2, depth / 2 - 50];
    const topRimBackPos: [number, number, number] = [0, height / 2 - THICKNESS / 2, -depth / 2 + 70];

    const BACK_THICKNESS = 3;
    const backPanelWidth = width - 2 * THICKNESS - 2 * GAP;
    const backPanelGeoArgs: [number, number, number] = [backPanelWidth, height - 2 * GAP, BACK_THICKNESS];
    const backPanelPos: [number, number, number] = [0, 0, -depth / 2 + 20 - BACK_THICKNESS / 2];

    // Leg Positioning Logic
    // User Request:
    // - < 240mm: 2 Legs (Center)
    // - >= 240mm && < 851mm: 4 Legs (Corners)
    // - >= 851mm: 6 Legs (Corners + Center)
    // Offsets: Side 30mm, Front/Back 50mm.

    const LEG_RADIUS = 22;
    const DIST_SIDE = 30;
    const DIST_FRONT_BACK = 50;

    const legY = -height / 2 - LEG_HEIGHT / 2;

    // Z Positions (Common for all)
    const legZ_Front = depth / 2 - DIST_FRONT_BACK - LEG_RADIUS;
    const legZ_Back = -depth / 2 + DIST_FRONT_BACK + LEG_RADIUS;

    // Leg Array
    const legs = [];

    if (width < 240) {
        // 2 Legs (Centered X)
        legs.push(
            [0, legY, legZ_Front], // Front Center
            [0, legY, legZ_Back]   // Back Center
        );
    } else {
        // Corner Legs positions
        const legX = width / 2 - DIST_SIDE - LEG_RADIUS;

        // Add 4 Corners
        legs.push(
            [-legX, legY, legZ_Front], // Front Left
            [legX, legY, legZ_Front],  // Front Right
            [-legX, legY, legZ_Back],  // Back Left
            [legX, legY, legZ_Back]    // Back Right
        );

        // Add Middle Legs if Width >= 851mm
        if (width >= 851) {
            legs.push(
                [0, legY, legZ_Front], // Front Center
                [0, legY, legZ_Back]   // Back Center
            );
        }
    }

    return (
        <div
            style={{
                width: "100%",
                height: "100%",
                minHeight: "400px",
                background: "#f5f5f5",
                borderRadius: "8px",
                overflow: "hidden",
            }}
        >
            <Canvas
                shadows
                camera={{
                    fov: 50,
                    near: 1,
                    far: 20000,
                    position: [width * 2.5, height * 2 + LEG_HEIGHT, depth * 2.5],
                }}
            >
                <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 1.5} />

                <ambientLight intensity={1.0} />
                <directionalLight
                    position={[500, 3000, 1000]}
                    intensity={2.8}
                    castShadow
                    shadow-mapSize={[4096, 4096]}
                    shadow-bias={-0.00005}
                />
                <directionalLight position={[-500, 1000, -500]} intensity={1.2} />

                {/* Cabinet + Legs Group */}
                <group position={[0, LEG_HEIGHT / 2, 0]}>
                    {/* Sides */}
                    <mesh position={leftSidePos} castShadow receiveShadow material={sideMaterials}>
                        <boxGeometry args={sideGeoArgs} />
                    </mesh>
                    <mesh position={rightSidePos} castShadow receiveShadow material={sideMaterials}>
                        <boxGeometry args={sideGeoArgs} />
                    </mesh>

                    {/* Bottom Rim */}
                    <mesh position={bottomRimPos} castShadow receiveShadow material={rimMaterials}>
                        <boxGeometry args={bottomRimGeoArgs} />
                    </mesh>

                    {/* Top Rim(s) */}
                    {isFullTop ? (
                        <mesh position={topRimFullPos} castShadow receiveShadow material={rimMaterials}>
                            <boxGeometry args={topRimFullGeoArgs} />
                        </mesh>
                    ) : (
                        <>
                            <mesh position={topRimFrontPos} castShadow receiveShadow material={rimMaterials}>
                                <boxGeometry args={topRimGeoArgs} />
                            </mesh>
                            <mesh position={topRimBackPos} castShadow receiveShadow material={rimMaterials}>
                                <boxGeometry args={topRimGeoArgs} />
                            </mesh>
                        </>
                    )}

                    {/* Back Panel */}
                    <mesh position={backPanelPos} castShadow receiveShadow material={backPanelMaterials}>
                        <boxGeometry args={backPanelGeoArgs} />
                    </mesh>

                    {/* Legs */}
                    {legs.map((pos, index) => (
                        <CabinetLeg key={index} position={pos as [number, number, number]} material={legMaterial} />
                    ))}
                </group>
            </Canvas>
        </div>
    );
}
