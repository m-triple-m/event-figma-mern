import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, PerspectiveCamera, Sky, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

// ============================================
// CUSTOM MODEL LOADER
// ============================================

// Component for loading user-uploaded 3D models
const CustomModel = ({ url, position, scale, color }) => {
  const { scene } = useGLTF(url);

  useEffect(() => {
    if (scene && color) {
      // Apply color tint to all meshes in the model
      scene.traverse((child) => {
        if (child.isMesh && child.material) {
          // Clone material to avoid affecting other instances
          child.material = child.material.clone();
          child.material.color.set(color);
        }
      });
    }
  }, [scene, color]);

  if (!scene) return null;

  return (
    <primitive
      object={scene.clone()}
      position={position}
      scale={[scale, scale, scale]}
      castShadow
      receiveShadow
    />
  );
};

// ============================================
// STAGE COMPONENTS
// ============================================

// Main Stage Platform
const StagePlatform = ({ width = 20, depth = 15, color = '#4a4a4a' }) => {
  return (
    <group>
      {/* Floor */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[width, 0.5, depth]} />
        <meshStandardMaterial
          color={color}
          roughness={0.8}
          metalness={0.2}
        />
      </mesh>

      {/* Back Wall */}
      <mesh position={[0, 5, -depth / 2]} receiveShadow castShadow>
        <boxGeometry args={[width, 10, 0.3]} />
        <meshStandardMaterial
          color="#2a2a2a"
          roughness={0.9}
        />
      </mesh>
    </group>
  );
};

// 3D Backdrop Component
const Backdrop = ({ type, color, position, scale = 1, customModelUrl }) => {
  // Use custom model if provided
  if (customModelUrl) {
    return <CustomModel url={customModelUrl} position={position} scale={scale} color={color} />;
  }

  const getBackdrop = () => {
    switch (type) {
      case 'drape':
        return (
          <group>
            {[...Array(8)].map((_, i) => (
              <mesh key={i} position={[(i - 3.5) * 1.5, 0, 0]} castShadow>
                <cylinderGeometry args={[0.05, 0.05, 8, 16]} />
                <meshStandardMaterial color={color} roughness={0.7} />
              </mesh>
            ))}
            {[...Array(7)].map((_, i) => (
              <mesh key={`panel-${i}`} position={[(i - 3) * 1.5 + 0.75, 0, 0]} castShadow>
                <boxGeometry args={[1.2, 8, 0.1]} />
                <meshStandardMaterial color={color} roughness={0.6} side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        );

      case 'led-wall':
        return (
          <mesh castShadow>
            <boxGeometry args={[12, 6, 0.2]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.5}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        );

      case 'floral-wall':
        return (
          <group>
            <mesh castShadow>
              <boxGeometry args={[10, 6, 0.5]} />
              <meshStandardMaterial color="#1a3a1a" roughness={0.9} />
            </mesh>
            {[...Array(50)].map((_, i) => (
              <mesh
                key={i}
                position={[
                  (Math.random() - 0.5) * 9,
                  (Math.random() - 0.5) * 5.5,
                  0.3
                ]}
                castShadow
              >
                <sphereGeometry args={[0.15 + Math.random() * 0.1, 8, 8]} />
                <meshStandardMaterial color={color} roughness={0.4} />
              </mesh>
            ))}
          </group>
        );

      case 'balloon-wall':
        return (
          <group>
            {[...Array(60)].map((_, i) => (
              <mesh
                key={i}
                position={[
                  (Math.random() - 0.5) * 10,
                  (Math.random() - 0.5) * 6,
                  0.2
                ]}
                castShadow
              >
                <sphereGeometry args={[0.3 + Math.random() * 0.2, 16, 16]} />
                <meshStandardMaterial
                  color={i % 3 === 0 ? color : i % 3 === 1 ? '#ffffff' : '#ffd700'}
                  roughness={0.3}
                  metalness={0.1}
                />
              </mesh>
            ))}
          </group>
        );

      default:
        return null;
    }
  };

  return (
    <group position={position} scale={scale}>
      {getBackdrop()}
    </group>
  );
};

// 3D Lighting Fixture Component
const LightingFixture = ({ type, color, position, intensity = 1, customModelUrl }) => {
  // Use custom model if provided
  if (customModelUrl) {
    return <CustomModel url={customModelUrl} position={position} scale={1} color={color} />;
  }

  const getFixture = () => {
    switch (type) {
      case 'chandelier':
        return (
          <group>
            {/* Main body */}
            <mesh castShadow>
              <cylinderGeometry args={[0.3, 0.5, 1, 8]} />
              <meshStandardMaterial
                color="#ffd700"
                metalness={0.9}
                roughness={0.1}
              />
            </mesh>
            {/* Crystal drops */}
            {[...Array(12)].map((_, i) => {
              const angle = (i / 12) * Math.PI * 2;
              return (
                <mesh
                  key={i}
                  position={[
                    Math.cos(angle) * 0.4,
                    -0.8,
                    Math.sin(angle) * 0.4
                  ]}
                  castShadow
                >
                  <coneGeometry args={[0.05, 0.3, 8]} />
                  <meshPhysicalMaterial
                    color={color}
                    metalness={0.1}
                    roughness={0}
                    transmission={0.9}
                    thickness={0.5}
                  />
                </mesh>
              );
            })}
            <pointLight position={[0, 0, 0]} intensity={intensity} color={color} distance={10} />
          </group>
        );

      case 'spotlight':
        return (
          <group>
            <mesh rotation={[Math.PI / 4, 0, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.3, 0.5, 16]} />
              <meshStandardMaterial color="#2a2a2a" metalness={0.8} roughness={0.3} />
            </mesh>
            <spotLight
              position={[0, 0, 0]}
              angle={0.5}
              penumbra={0.5}
              intensity={intensity * 2}
              color={color}
              castShadow
            />
          </group>
        );

      case 'disco-ball':
        return (
          <group>
            <mesh castShadow>
              <sphereGeometry args={[0.5, 32, 32]} />
              <meshStandardMaterial
                color="#silver"
                metalness={1}
                roughness={0.1}
                envMapIntensity={1}
              />
            </mesh>
            <pointLight position={[0, 0, 0]} intensity={intensity} color={color} distance={15} />
          </group>
        );

      case 'led-strip':
        return (
          <group>
            <mesh castShadow>
              <boxGeometry args={[3, 0.1, 0.1]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={intensity}
              />
            </mesh>
            <pointLight position={[0, 0, 0]} intensity={intensity} color={color} distance={5} />
          </group>
        );

      default:
        return null;
    }
  };

  return (
    <group position={position}>
      {getFixture()}
    </group>
  );
};

// 3D Drape Component
const Drape = ({ type, color, position, scale = 1, customModelUrl }) => {
  // Use custom model if provided
  if (customModelUrl) {
    return <CustomModel url={customModelUrl} position={position} scale={scale} color={color} />;
  }

  const getDrape = () => {
    switch (type) {
      case 'swag':
        const points = [];
        for (let i = 0; i <= 20; i++) {
          const x = (i / 20) * 4 - 2;
          const y = -Math.pow(x, 2) * 0.3;
          points.push(new THREE.Vector3(x, y, 0));
        }
        const curve = new THREE.CatmullRomCurve3(points);

        return (
          <mesh castShadow>
            <tubeGeometry args={[curve, 20, 0.15, 8, false]} />
            <meshStandardMaterial color={color} roughness={0.6} />
          </mesh>
        );

      case 'straight':
        return (
          <mesh castShadow>
            <boxGeometry args={[2, 5, 0.1]} />
            <meshStandardMaterial color={color} roughness={0.7} side={THREE.DoubleSide} />
          </mesh>
        );

      case 'sheer':
        return (
          <mesh castShadow>
            <boxGeometry args={[2, 5, 0.05]} />
            <meshStandardMaterial
              color={color}
              transparent
              opacity={0.6}
              roughness={0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
        );

      default:
        return null;
    }
  };

  return (
    <group position={position} scale={scale}>
      {getDrape()}
    </group>
  );
};

// 3D Centerpiece Component
const Centerpiece = ({ type, color, position, scale = 1, customModelUrl }) => {
  // Use custom model if provided
  if (customModelUrl) {
    return <CustomModel url={customModelUrl} position={position} scale={scale} color={color} />;
  }

  const getCenterpiece = () => {
    switch (type) {
      case 'floral-tall':
        return (
          <group>
            {/* Vase */}
            <mesh position={[0, 0.5, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.3, 1, 16]} />
              <meshStandardMaterial color="#8B4513" roughness={0.4} metalness={0.2} />
            </mesh>
            {/* Flowers */}
            {[...Array(15)].map((_, i) => (
              <mesh
                key={i}
                position={[
                  (Math.random() - 0.5) * 0.6,
                  1 + Math.random() * 1.5,
                  (Math.random() - 0.5) * 0.6
                ]}
                castShadow
              >
                <sphereGeometry args={[0.15, 8, 8]} />
                <meshStandardMaterial color={color} roughness={0.5} />
              </mesh>
            ))}
          </group>
        );

      case 'candelabra':
        return (
          <group>
            {/* Base */}
            <mesh castShadow>
              <cylinderGeometry args={[0.3, 0.4, 0.2, 16]} />
              <meshStandardMaterial color="#FFD700" metalness={0.9} roughness={0.1} />
            </mesh>
            {/* Arms */}
            {[...Array(5)].map((_, i) => {
              const angle = (i / 5) * Math.PI * 2;
              return (
                <group key={i}>
                  <mesh
                    position={[
                      Math.cos(angle) * 0.4,
                      0.8,
                      Math.sin(angle) * 0.4
                    ]}
                    castShadow
                  >
                    <cylinderGeometry args={[0.05, 0.05, 0.4, 8]} />
                    <meshStandardMaterial color="#FFD700" metalness={0.9} roughness={0.1} />
                  </mesh>
                  {/* Candle flame */}
                  <pointLight
                    position={[
                      Math.cos(angle) * 0.4,
                      1.2,
                      Math.sin(angle) * 0.4
                    ]}
                    intensity={0.5}
                    color="#FFA500"
                    distance={3}
                  />
                </group>
              );
            })}
          </group>
        );

      case 'led-centerpiece':
        return (
          <group>
            <mesh castShadow>
              <cylinderGeometry args={[0.3, 0.3, 1.5, 16]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={0.8}
                transparent
                opacity={0.7}
              />
            </mesh>
            <pointLight position={[0, 0, 0]} intensity={1} color={color} distance={5} />
          </group>
        );

      default:
        return null;
    }
  };

  return (
    <group position={position} scale={scale}>
      {getCenterpiece()}
    </group>
  );
};

// 3D Prop Component
const Prop = ({ type, color, position, scale = 1, customModelUrl }) => {
  // Use custom model if provided
  if (customModelUrl) {
    return <CustomModel url={customModelUrl} position={position} scale={scale} color={color} />;
  }

  const getProp = () => {
    switch (type) {
      case 'arch':
        const archPoints = [];
        for (let i = 0; i <= 20; i++) {
          const angle = (i / 20) * Math.PI;
          archPoints.push(new THREE.Vector3(
            Math.cos(angle) * 2,
            Math.sin(angle) * 2 + 2,
            0
          ));
        }
        const archCurve = new THREE.CatmullRomCurve3(archPoints);

        return (
          <mesh castShadow>
            <tubeGeometry args={[archCurve, 20, 0.15, 16, false]} />
            <meshStandardMaterial color={color} roughness={0.5} />
          </mesh>
        );

      case 'pillar':
        return (
          <group>
            {/* Base */}
            <mesh position={[0, 0.2, 0]} castShadow>
              <cylinderGeometry args={[0.4, 0.5, 0.4, 8]} />
              <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} />
            </mesh>
            {/* Column */}
            <mesh position={[0, 2, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.3, 3.5, 16]} />
              <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} />
            </mesh>
            {/* Capital */}
            <mesh position={[0, 3.9, 0]} castShadow>
              <cylinderGeometry args={[0.5, 0.3, 0.3, 8]} />
              <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} />
            </mesh>
          </group>
        );

      case 'pedestal':
        return (
          <mesh castShadow>
            <cylinderGeometry args={[0.4, 0.5, 2, 8]} />
            <meshStandardMaterial color={color} roughness={0.4} metalness={0.3} />
          </mesh>
        );

      case 'signage':
        return (
          <group>
            <mesh position={[0, 1.5, 0]} castShadow>
              <boxGeometry args={[3, 2, 0.1]} />
              <meshStandardMaterial color={color} roughness={0.5} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0.5, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 1, 16]} />
              <meshStandardMaterial color="#2a2a2a" metalness={0.8} roughness={0.3} />
            </mesh>
          </group>
        );

      default:
        return null;
    }
  };

  return (
    <group position={position} scale={scale}>
      {getProp()}
    </group>
  );
};

// 3D Furniture Component
const Furniture = ({ type, color, position, scale = 1, customModelUrl }) => {
  // Use custom model if provided
  if (customModelUrl) {
    return <CustomModel url={customModelUrl} position={position} scale={scale} color={color} />;
  }

  const getFurniture = () => {
    switch (type) {
      case 'ceremonial-sofa':
        return (
          <group>
            {/* Seat base */}
            <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.5, 0.3, 1]} />
              <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Backrest */}
            <mesh position={[0, 1, -0.4]} castShadow receiveShadow>
              <boxGeometry args={[2.5, 1.2, 0.2]} />
              <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Decorative spheres on backrest */}
            {[...Array(7)].map((_, i) => (
              <mesh
                key={i}
                position={[(i - 3) * 0.4, 1.5, -0.3]}
                castShadow
              >
                <sphereGeometry args={[0.08, 16, 16]} />
                <meshStandardMaterial color={color} metalness={0.9} roughness={0.1} />
              </mesh>
            ))}
            {/* Left armrest */}
            <mesh position={[-1.1, 0.6, 0]} rotation={[0, 0, Math.PI / 6]} castShadow>
              <cylinderGeometry args={[0.12, 0.08, 0.8, 16]} />
              <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Right armrest */}
            <mesh position={[1.1, 0.6, 0]} rotation={[0, 0, -Math.PI / 6]} castShadow>
              <cylinderGeometry args={[0.12, 0.08, 0.8, 16]} />
              <meshStandardMaterial color={color} metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Cushions */}
            <mesh position={[-0.6, 0.6, 0]} castShadow>
              <boxGeometry args={[0.7, 0.2, 0.7]} />
              <meshStandardMaterial color="#f5f5dc" roughness={0.7} />
            </mesh>
            <mesh position={[0.6, 0.6, 0]} castShadow>
              <boxGeometry args={[0.7, 0.2, 0.7]} />
              <meshStandardMaterial color="#f5f5dc" roughness={0.7} />
            </mesh>
            {/* Legs */}
            {[[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]].map((pos, i) => (
              <mesh key={`leg-${i}`} position={[pos[0], 0.2, pos[1]]} castShadow>
                <cylinderGeometry args={[0.08, 0.06, 0.4, 8]} />
                <meshStandardMaterial color={color} metalness={0.8} roughness={0.3} />
              </mesh>
            ))}
          </group>
        );

      case 'chairs-pair':
        return (
          <group>
            {/* Left chair */}
            <group position={[-0.8, 0, 0]}>
              <mesh position={[0, 0.25, 0]} castShadow>
                <boxGeometry args={[0.6, 0.1, 0.6]} />
                <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.6, -0.25]} castShadow>
                <boxGeometry args={[0.6, 0.8, 0.1]} />
                <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
              </mesh>
              {/* Legs */}
              {[[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]].map((pos, i) => (
                <mesh key={i} position={[pos[0], 0.15, pos[1]]} castShadow>
                  <cylinderGeometry args={[0.04, 0.04, 0.3, 8]} />
                  <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
                </mesh>
              ))}
            </group>
            {/* Right chair */}
            <group position={[0.8, 0, 0]}>
              <mesh position={[0, 0.25, 0]} castShadow>
                <boxGeometry args={[0.6, 0.1, 0.6]} />
                <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.6, -0.25]} castShadow>
                <boxGeometry args={[0.6, 0.8, 0.1]} />
                <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
              </mesh>
              {/* Legs */}
              {[[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]].map((pos, i) => (
                <mesh key={i} position={[pos[0], 0.15, pos[1]]} castShadow>
                  <cylinderGeometry args={[0.04, 0.04, 0.3, 8]} />
                  <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
                </mesh>
              ))}
            </group>
          </group>
        );

      case 'table-round':
        return (
          <group>
            <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.8, 0.8, 0.05, 32]} />
              <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0.4, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.12, 0.8, 16]} />
              <meshStandardMaterial color={color} roughness={0.4} metalness={0.2} />
            </mesh>
          </group>
        );

      case 'table-rectangular':
        return (
          <group>
            <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
              <boxGeometry args={[2, 0.05, 1]} />
              <meshStandardMaterial color={color} roughness={0.3} metalness={0.2} />
            </mesh>
            {/* Legs */}
            {[[-0.9, -0.4], [0.9, -0.4], [-0.9, 0.4], [0.9, 0.4]].map((pos, i) => (
              <mesh key={i} position={[pos[0], 0.375, pos[1]]} castShadow>
                <boxGeometry args={[0.08, 0.75, 0.08]} />
                <meshStandardMaterial color={color} roughness={0.4} metalness={0.2} />
              </mesh>
            ))}
          </group>
        );

      default:
        return null;
    }
  };

  return (
    <group position={position} scale={scale}>
      {getFurniture()}
    </group>
  );
};

// Carpet Component
const Carpet = ({ type, color, position, scale = 1, customModelUrl }) => {
  // Use custom model if provided
  if (customModelUrl) {
    return <CustomModel url={customModelUrl} position={position} scale={scale} color={color} />;
  }

  const getCarpet = () => {
    switch (type) {
      case 'persian-red':
        return (
          <group>
            {/* Main carpet */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[6, 4]} />
              <meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide} />
            </mesh>
            {/* Border pattern */}
            {[...Array(10)].map((_, i) => (
              <mesh
                key={i}
                position={[(i - 4.5) * 0.5, 0.01, -1.8]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <circleGeometry args={[0.08, 8]} />
                <meshStandardMaterial color="#ffd700" roughness={0.7} />
              </mesh>
            ))}
          </group>
        );

      case 'persian-white':
        return (
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[6, 4]} />
            <meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
        );

      case 'modern-plain':
        return (
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[5, 3.5]} />
            <meshStandardMaterial color={color} roughness={0.85} side={THREE.DoubleSide} />
          </mesh>
        );

      case 'runner':
        return (
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[8, 1.5]} />
            <meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
        );

      default:
        return null;
    }
  };

  return (
    <group position={position} scale={scale}>
      {getCarpet()}
    </group>
  );
};

// Hanging Floral Component
const HangingFloral = ({ type, color, position, scale = 1, customModelUrl }) => {
  // Use custom model if provided
  if (customModelUrl) {
    return <CustomModel url={customModelUrl} position={position} scale={scale} color={color} />;
  }

  const length = 3 * scale;

  const getHanging = () => {
    switch (type) {
      case 'flower-garland':
        return (
          <group>
            {/* String */}
            <mesh position={[0, -length / 2, 0]} castShadow>
              <cylinderGeometry args={[0.01, 0.01, length, 8]} />
              <meshStandardMaterial color="#654321" />
            </mesh>
            {/* Flowers */}
            {[...Array(Math.floor(length * 4))].map((_, i) => (
              <mesh
                key={i}
                position={[
                  (Math.random() - 0.5) * 0.15,
                  -(i / (length * 4)) * length,
                  (Math.random() - 0.5) * 0.15
                ]}
                castShadow
              >
                <sphereGeometry args={[0.06 + Math.random() * 0.03, 8, 8]} />
                <meshStandardMaterial color={color} roughness={0.4} />
              </mesh>
            ))}
          </group>
        );

      case 'beaded-strings':
        return (
          <group>
            {/* String */}
            <mesh position={[0, -length / 2, 0]} castShadow>
              <cylinderGeometry args={[0.005, 0.005, length, 8]} />
              <meshStandardMaterial color="#333333" />
            </mesh>
            {/* Beads */}
            {[...Array(Math.floor(length * 6))].map((_, i) => (
              <mesh
                key={i}
                position={[0, -(i / (length * 6)) * length, 0]}
                castShadow
              >
                <sphereGeometry args={[0.04, 12, 12]} />
                <meshStandardMaterial
                  color={color}
                  metalness={0.7}
                  roughness={0.2}
                />
              </mesh>
            ))}
          </group>
        );

      case 'fairy-lights':
        return (
          <group>
            {/* Wire */}
            <mesh position={[0, -length / 2, 0]}>
              <cylinderGeometry args={[0.008, 0.008, length, 8]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
            {/* Lights */}
            {[...Array(Math.floor(length * 3))].map((_, i) => (
              <group key={i} position={[0, -(i / (length * 3)) * length, 0]}>
                <mesh castShadow>
                  <sphereGeometry args={[0.05, 12, 12]} />
                  <meshStandardMaterial
                    color={color}
                    emissive={color}
                    emissiveIntensity={0.8}
                  />
                </mesh>
                <pointLight
                  color={color}
                  intensity={0.3}
                  distance={1}
                />
              </group>
            ))}
          </group>
        );

      case 'fabric-streamers':
        return (
          <group>
            {[...Array(3)].map((_, i) => (
              <mesh
                key={i}
                position={[(i - 1) * 0.1, -length / 2, 0]}
                castShadow
              >
                <boxGeometry args={[0.15, length, 0.01]} />
                <meshStandardMaterial
                  color={color}
                  roughness={0.6}
                  transparent
                  opacity={0.8}
                  side={THREE.DoubleSide}
                />
              </mesh>
            ))}
          </group>
        );

      default:
        return null;
    }
  };

  return (
    <group position={position}>
      {getHanging()}
    </group>
  );
};

// Scene Component
const Scene = ({ stageConfig, decorations, selectedId, onSelect, customModels }) => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[15, 10, 15]} fov={60} />
      <OrbitControls
        enableZoom={true}
        enablePan={true}
        minPolarAngle={0}
        maxPolarAngle={Math.PI / 2}
        minDistance={8}
        maxDistance={40}
      />

      <ambientLight intensity={0.4} />
      <directionalLight
        position={[10, 15, 10]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      <pointLight position={[-10, 10, -10]} intensity={0.6} color="#4a90e2" />
      <pointLight position={[10, 5, 10]} intensity={0.4} color="#ff6b6b" />

      <StagePlatform color={stageConfig.color} />

      {decorations.map((dec) => {
        const isSelected = dec.id === selectedId;
        return (
          <group
            key={dec.id}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(dec.id);
            }}
          >
            {dec.category === 'backdrop' && (
              <Backdrop
                type={dec.type}
                color={dec.color}
                position={dec.position}
                scale={dec.scale}
                customModelUrl={customModels[dec.type]}
              />
            )}
            {dec.category === 'lighting' && (
              <LightingFixture
                type={dec.type}
                color={dec.color}
                position={dec.position}
                intensity={dec.intensity || 1}
                customModelUrl={customModels[dec.type]}
              />
            )}
            {dec.category === 'drape' && (
              <Drape
                type={dec.type}
                color={dec.color}
                position={dec.position}
                scale={dec.scale}
                customModelUrl={customModels[dec.type]}
              />
            )}
            {dec.category === 'centerpiece' && (
              <Centerpiece
                type={dec.type}
                color={dec.color}
                position={dec.position}
                scale={dec.scale}
                customModelUrl={customModels[dec.type]}
              />
            )}
            {dec.category === 'prop' && (
              <Prop
                type={dec.type}
                color={dec.color}
                position={dec.position}
                scale={dec.scale}
                customModelUrl={customModels[dec.type]}
              />
            )}
            {dec.category === 'furniture' && (
              <Furniture
                type={dec.type}
                color={dec.color}
                position={dec.position}
                scale={dec.scale}
                customModelUrl={customModels[dec.type]}
              />
            )}
            {dec.category === 'carpet' && (
              <Carpet
                type={dec.type}
                color={dec.color}
                position={dec.position}
                scale={dec.scale}
                customModelUrl={customModels[dec.type]}
              />
            )}
            {dec.category === 'hanging' && (
              <HangingFloral
                type={dec.type}
                color={dec.color}
                position={dec.position}
                scale={dec.scale}
                customModelUrl={customModels[dec.type]}
              />
            )}

            {isSelected && (
              <mesh position={dec.position}>
                <boxGeometry args={[1.5, 1.5, 1.5]} />
                <meshBasicMaterial
                  color="#ffd700"
                  wireframe
                  transparent
                  opacity={0.5}
                />
              </mesh>
            )}
          </group>
        );
      })}

      <ContactShadows
        position={[0, 0.1, 0]}
        opacity={0.5}
        scale={50}
        blur={2}
        far={10}
      />
      <Environment preset="sunset" />
      <Sky sunPosition={[100, 20, 100]} />
    </>
  );
};

// ============================================
// DECORATION LIBRARY DATA
// ============================================

const decorationLibrary = {
  backdrop: [
    { type: 'drape', name: 'Fabric Drape', icon: '🎭', defaultColor: '#8b4789' },
    { type: 'led-wall', name: 'LED Wall', icon: '📺', defaultColor: '#4a90e2' },
    { type: 'floral-wall', name: 'Floral Wall', icon: '🌸', defaultColor: '#ff1493' },
    { type: 'balloon-wall', name: 'Balloon Wall', icon: '🎈', defaultColor: '#ff6b6b' },
  ],
  lighting: [
    { type: 'chandelier', name: 'Chandelier', icon: '💎', defaultColor: '#ffffff' },
    { type: 'spotlight', name: 'Spotlight', icon: '💡', defaultColor: '#ffeb3b' },
    { type: 'disco-ball', name: 'Disco Ball', icon: '✨', defaultColor: '#ffffff' },
    { type: 'led-strip', name: 'LED Strip', icon: '💡', defaultColor: '#00ffff' },
  ],
  drape: [
    { type: 'swag', name: 'Swag Drape', icon: '〰️', defaultColor: '#ffd700' },
    { type: 'straight', name: 'Straight Curtain', icon: '▌', defaultColor: '#c0392b' },
    { type: 'sheer', name: 'Sheer Curtain', icon: '▐', defaultColor: '#ecf0f1' },
  ],
  centerpiece: [
    { type: 'floral-tall', name: 'Tall Floral', icon: '💐', defaultColor: '#ff69b4' },
    { type: 'candelabra', name: 'Candelabra', icon: '🕯️', defaultColor: '#ffd700' },
    { type: 'led-centerpiece', name: 'LED Centerpiece', icon: '💠', defaultColor: '#00bcd4' },
  ],
  prop: [
    { type: 'arch', name: 'Decorative Arch', icon: '🌉', defaultColor: '#ffffff' },
    { type: 'pillar', name: 'Pillar', icon: '🏛️', defaultColor: '#ecf0f1' },
    { type: 'pedestal', name: 'Pedestal', icon: '🗿', defaultColor: '#95a5a6' },
    { type: 'signage', name: 'Signage Board', icon: '📋', defaultColor: '#34495e' },
  ],
  furniture: [
    { type: 'ceremonial-sofa', name: 'Ceremonial Sofa', icon: '🛋️', defaultColor: '#d4af37' },
    { type: 'chairs-pair', name: 'Chair Pair', icon: '🪑', defaultColor: '#d4af37' },
    { type: 'table-round', name: 'Round Table', icon: '⭕', defaultColor: '#ffffff' },
    { type: 'table-rectangular', name: 'Rect Table', icon: '▭', defaultColor: '#ffffff' },
  ],
  carpet: [
    { type: 'persian-red', name: 'Persian Red', icon: '🔴', defaultColor: '#8b0000' },
    { type: 'persian-white', name: 'Persian White', icon: '⬜', defaultColor: '#f5f5dc' },
    { type: 'modern-plain', name: 'Modern Plain', icon: '▢', defaultColor: '#708090' },
    { type: 'runner', name: 'Carpet Runner', icon: '▬', defaultColor: '#8b0000' },
  ],
  hanging: [
    { type: 'flower-garland', name: 'Flower Garland', icon: '🌺', defaultColor: '#ff1493' },
    { type: 'beaded-strings', name: 'Bead Strings', icon: '📿', defaultColor: '#ffd700' },
    { type: 'fairy-lights', name: 'Fairy Lights', icon: '✨', defaultColor: '#ffeb3b' },
    { type: 'fabric-streamers', name: 'Streamers', icon: '🎀', defaultColor: '#ff69b4' },
  ],
};

const colorPresets = [
  { name: 'Ruby Red', value: '#e74c3c' },
  { name: 'Sapphire Blue', value: '#3498db' },
  { name: 'Emerald Green', value: '#27ae60' },
  { name: 'Amethyst Purple', value: '#9b59b6' },
  { name: 'Gold', value: '#f39c12' },
  { name: 'Rose Pink', value: '#ff69b4' },
  { name: 'Ivory', value: '#ecf0f1' },
  { name: 'Charcoal', value: '#34495e' },
  { name: 'Turquoise', value: '#1abc9c' },
  { name: 'Coral', value: '#ff6b6b' },
];

// ============================================
// MAIN APP COMPONENT
// ============================================

const StageDesigner = () => {
  const [activeCategory, setActiveCategory] = useState('backdrop');
  const [stageConfig, setStageConfig] = useState({ color: '#4a4a4a' });
  const [decorations, setDecorations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [nextId, setNextId] = useState(1);
  const [customModels, setCustomModels] = useState({}); // {decorationType: dataURL}

  const selectedDecoration = decorations.find(d => d.id === selectedId);

  const addDecoration = (category, type, defaultColor) => {
    // Set default position based on category
    let defaultPosition = [0, 3, -6]; // Default for most items

    if (category === 'furniture') {
      defaultPosition = [0, 0.5, -3]; // On stage floor
    } else if (category === 'carpet') {
      defaultPosition = [0, 0.01, 0]; // Just above stage floor, centered
    } else if (category === 'hanging') {
      defaultPosition = [0, 8, -5]; // Hanging from top
    } else if (category === 'centerpiece') {
      defaultPosition = [0, 0.5, -2]; // Table height
    }

    const newDecoration = {
      id: nextId,
      category,
      type,
      color: defaultColor,
      position: defaultPosition,
      scale: 1,
      intensity: 1,
    };
    setDecorations([...decorations, newDecoration]);
    setSelectedId(nextId);
    setNextId(nextId + 1);
  };

  const updateSelectedDecoration = (updates) => {
    setDecorations(decorations.map(d =>
      d.id === selectedId ? { ...d, ...updates } : d
    ));
  };

  const deleteSelected = () => {
    setDecorations(decorations.filter(d => d.id !== selectedId));
    setSelectedId(null);
  };

  const clearAll = () => {
    setDecorations([]);
    setSelectedId(null);
  };

  // Handle model file upload
  const handleModelUpload = (file, decorationType) => {
    if (!file || (!file.name.endsWith('.glb') && !file.name.endsWith('.gltf'))) {
      alert('Please upload a .glb or .gltf file!');
      return;
    }

    // Read file as data URL for storage
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      setCustomModels(prev => ({
        ...prev,
        [decorationType]: dataUrl
      }));
      alert(`Model uploaded for ${decorationType}!`);
    };
    reader.onerror = () => {
      alert('Error reading file!');
    };
    reader.readAsDataURL(file);
  };

  // Remove custom model for a decoration type
  const removeCustomModel = (decorationType) => {
    setCustomModels(prev => {
      const updated = { ...prev };
      delete updated[decorationType];
      return updated;
    });
  };


  const saveDesign = () => {
    const design = {
      stageConfig,
      decorations,
      customModels, // Include uploaded models
      timestamp: new Date().toISOString()
    };
    localStorage.setItem('stageDesign', JSON.stringify(design));
    alert('Design saved successfully!');
  };

  const loadDesign = () => {
    const saved = localStorage.getItem('stageDesign');
    if (saved) {
      const design = JSON.parse(saved);
      setStageConfig(design.stageConfig);
      setDecorations(design.decorations);
      setCustomModels(design.customModels || {}); // Load custom models
      setNextId(Math.max(...design.decorations.map(d => d.id), 0) + 1);
      alert('Design loaded successfully!');
    } else {
      alert('No saved design found!');
    }
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      fontFamily: '"Inter", "Segoe UI", sans-serif',
      color: '#fff',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700;900&display=swap');
        
        @keyframes slideIn {
          from { transform: translateX(-20px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        .category-btn {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .category-btn:hover {
          transform: translateX(5px);
          background: rgba(74, 144, 226, 0.2) !important;
        }
        
        .decoration-card {
          transition: all 0.3s ease;
          cursor: pointer;
        }
        
        .decoration-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(0,0,0,0.3);
        }
        
        .color-swatch {
          transition: all 0.2s ease;
          cursor: pointer;
        }
        
        .color-swatch:hover {
          transform: scale(1.15);
        }
        
        ::-webkit-scrollbar {
          width: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.05);
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(74, 144, 226, 0.3);
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(74, 144, 226, 0.5);
        }
      `}</style>

      {/* Header */}
      <header style={{
        padding: '1.5rem 3rem',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        backdropFilter: 'blur(10px)',
        background: 'rgba(0,0,0,0.3)',
        animation: 'fadeIn 0.5s ease'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{
              fontSize: '2.5rem',
              fontWeight: 900,
              margin: 0,
              background: 'linear-gradient(135deg, #4a90e2 0%, #ff6b6b 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-1px'
            }}>
              STAGE DESIGNER
            </h1>
            <p style={{
              fontSize: '0.85rem',
              margin: '0.25rem 0 0 0',
              color: 'rgba(255,255,255,0.6)',
              letterSpacing: '2px',
              textTransform: 'uppercase'
            }}>
              Create Your Perfect Event Stage
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={clearAll}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'rgba(231, 76, 60, 0.2)',
                border: '1px solid #e74c3c',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(231, 76, 60, 0.4)'}
              onMouseLeave={(e) => e.target.style.background = 'rgba(231, 76, 60, 0.2)'}
            >
              Clear All
            </button>
            <button
              onClick={loadDesign}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'rgba(74, 144, 226, 0.2)',
                border: '1px solid #4a90e2',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(74, 144, 226, 0.4)'}
              onMouseLeave={(e) => e.target.style.background = 'rgba(74, 144, 226, 0.2)'}
            >
              📂 Load
            </button>
            <button
              onClick={saveDesign}
              style={{
                padding: '0.75rem 2rem',
                background: 'linear-gradient(135deg, #4a90e2 0%, #357abd 100%)',
                border: 'none',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(74, 144, 226, 0.3)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 20px rgba(74, 144, 226, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 15px rgba(74, 144, 226, 0.3)';
              }}
            >
              💾 Save Design
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* Left Sidebar - Categories */}
        <div style={{
          width: '250px',
          background: 'rgba(0,0,0,0.4)',
          backdropFilter: 'blur(20px)',
          borderRight: '1px solid rgba(255,255,255,0.1)',
          padding: '2rem 1rem',
          overflowY: 'auto',
          animation: 'slideIn 0.6s ease'
        }}>
          <h3 style={{
            fontSize: '0.8rem',
            fontWeight: 700,
            letterSpacing: '2px',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.5)',
            marginBottom: '1rem'
          }}>
            Categories
          </h3>

          {Object.keys(decorationLibrary).map((category) => (
            <button
              key={category}
              className="category-btn"
              onClick={() => setActiveCategory(category)}
              style={{
                width: '100%',
                padding: '1rem',
                marginBottom: '0.5rem',
                background: activeCategory === category
                  ? 'rgba(74, 144, 226, 0.3)'
                  : 'rgba(255,255,255,0.05)',
                border: activeCategory === category
                  ? '1px solid #4a90e2'
                  : '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '0.9rem',
                fontWeight: 600,
                textAlign: 'left',
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {category === 'backdrop' && '🎭 '}
              {category === 'lighting' && '💡 '}
              {category === 'drape' && '〰️ '}
              {category === 'centerpiece' && '💐 '}
              {category === 'prop' && '🏛️ '}
              {category === 'furniture' && '🛋️ '}
              {category === 'carpet' && '🔴 '}
              {category === 'hanging' && '🌺 '}
              {category.replace('-', ' ')}
            </button>
          ))}

          <div style={{
            marginTop: '2rem',
            padding: '1rem',
            background: 'rgba(74, 144, 226, 0.1)',
            borderRadius: '8px',
            border: '1px solid rgba(74, 144, 226, 0.3)'
          }}>
            <p style={{
              fontSize: '0.75rem',
              color: 'rgba(255,255,255,0.7)',
              margin: 0,
              lineHeight: '1.6'
            }}>
              <strong>💡 Tips:</strong><br />
              • Click to add decorations<br />
              • Click in 3D to select<br />
              • Use controls to customize<br />
              • Save/load your designs
            </p>
          </div>
        </div>

        {/* Center - 3D Canvas */}
        <div style={{
          flex: 1,
          position: 'relative',
          animation: 'fadeIn 0.8s ease'
        }}>
          <Canvas
            shadows
            style={{ background: 'transparent' }}
          >
            <Scene
              stageConfig={stageConfig}
              decorations={decorations}
              selectedId={selectedId}
              onSelect={setSelectedId}
              customModels={customModels}
            />
          </Canvas>

          {/* Info Overlay */}
          <div style={{
            position: 'absolute',
            bottom: '2rem',
            left: '2rem',
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(10px)',
            padding: '1rem 1.5rem',
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <p style={{
              fontSize: '0.75rem',
              margin: 0,
              color: 'rgba(255,255,255,0.6)',
              letterSpacing: '1px',
              textTransform: 'uppercase'
            }}>
              Decorations: {decorations.length}
            </p>
          </div>
        </div>

        {/* Right Sidebar - Decoration Library & Controls */}
        <div style={{
          width: '350px',
          background: 'rgba(0,0,0,0.4)',
          backdropFilter: 'blur(20px)',
          borderLeft: '1px solid rgba(255,255,255,0.1)',
          padding: '2rem',
          overflowY: 'auto',
          animation: 'slideIn 0.6s ease 0.2s backwards'
        }}>

          {!selectedId ? (
            <>
              <h3 style={{
                fontSize: '1.2rem',
                fontWeight: 700,
                marginBottom: '1.5rem',
                textTransform: 'capitalize'
              }}>
                {activeCategory} Library
              </h3>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '1rem'
              }}>
                {decorationLibrary[activeCategory].map((item) => (
                  <div
                    key={item.type}
                    className="decoration-card"
                    onClick={() => addDecoration(activeCategory, item.type, item.defaultColor)}
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '12px',
                      padding: '1.5rem 1rem',
                      textAlign: 'center'
                    }}
                  >
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
                      {item.icon}
                    </div>
                    <p style={{
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      margin: 0
                    }}>
                      {item.name}
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2rem'
              }}>
                <h3 style={{
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  margin: 0
                }}>
                  Edit Decoration
                </h3>
                <button
                  onClick={deleteSelected}
                  style={{
                    padding: '0.5rem 1rem',
                    background: 'rgba(231, 76, 60, 0.2)',
                    border: '1px solid #e74c3c',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                >
                  🗑️ Delete
                </button>
              </div>

              {/* Color Picker */}
              <div style={{ marginBottom: '2rem' }}>
                <label style={{
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: 'rgba(255,255,255,0.7)',
                  display: 'block',
                  marginBottom: '1rem',
                  letterSpacing: '1px',
                  textTransform: 'uppercase'
                }}>
                  Color
                </label>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  gap: '0.75rem'
                }}>
                  {colorPresets.map((preset) => (
                    <div
                      key={preset.value}
                      className="color-swatch"
                      onClick={() => updateSelectedDecoration({ color: preset.value })}
                      style={{
                        width: '100%',
                        aspectRatio: '1',
                        background: preset.value,
                        borderRadius: '8px',
                        border: selectedDecoration?.color === preset.value
                          ? '3px solid #fff'
                          : '2px solid rgba(255,255,255,0.2)',
                        boxShadow: selectedDecoration?.color === preset.value
                          ? '0 0 15px rgba(255,255,255,0.5)'
                          : 'none'
                      }}
                      title={preset.name}
                    />
                  ))}
                </div>
              </div>

              {/* Scale Control */}
              <div style={{ marginBottom: '2rem' }}>
                <label style={{
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: 'rgba(255,255,255,0.7)',
                  display: 'block',
                  marginBottom: '1rem',
                  letterSpacing: '1px',
                  textTransform: 'uppercase'
                }}>
                  Scale: {selectedDecoration?.scale.toFixed(1)}x
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={selectedDecoration?.scale || 1}
                  onChange={(e) => updateSelectedDecoration({ scale: parseFloat(e.target.value) })}
                  style={{
                    width: '100%',
                    accentColor: '#4a90e2'
                  }}
                />
              </div>

              {/* Position Controls */}
              <div style={{ marginBottom: '2rem' }}>
                <label style={{
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: 'rgba(255,255,255,0.7)',
                  display: 'block',
                  marginBottom: '1rem',
                  letterSpacing: '1px',
                  textTransform: 'uppercase'
                }}>
                  Position
                </label>

                {['X', 'Y', 'Z'].map((axis, index) => (
                  <div key={axis} style={{ marginBottom: '1rem' }}>
                    <label style={{
                      fontSize: '0.75rem',
                      color: 'rgba(255,255,255,0.5)',
                      display: 'block',
                      marginBottom: '0.5rem'
                    }}>
                      {axis}: {selectedDecoration?.position[index].toFixed(1)}
                    </label>
                    <input
                      type="range"
                      min={axis === 'Y' ? 0 : -10}
                      max={10}
                      step="0.5"
                      value={selectedDecoration?.position[index] || 0}
                      onChange={(e) => {
                        const newPos = [...selectedDecoration.position];
                        newPos[index] = parseFloat(e.target.value);
                        updateSelectedDecoration({ position: newPos });
                      }}
                      style={{
                        width: '100%',
                        accentColor: '#4a90e2'
                      }}
                    />
                  </div>
                ))}
              </div>

              {/* Intensity Control (for lights) */}
              {selectedDecoration?.category === 'lighting' && (
                <div style={{ marginBottom: '2rem' }}>
                  <label style={{
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: 'rgba(255,255,255,0.7)',
                    display: 'block',
                    marginBottom: '1rem',
                    letterSpacing: '1px',
                    textTransform: 'uppercase'
                  }}>
                    Intensity: {selectedDecoration?.intensity.toFixed(1)}
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="3"
                    step="0.1"
                    value={selectedDecoration?.intensity || 1}
                    onChange={(e) => updateSelectedDecoration({ intensity: parseFloat(e.target.value) })}
                    style={{
                      width: '100%',
                      accentColor: '#4a90e2'
                    }}
                  />
                </div>
              )}

              <button
                onClick={() => setSelectedId(null)}
                style={{
                  width: '100%',
                  padding: '1rem',
                  background: 'rgba(74, 144, 226, 0.2)',
                  border: '1px solid #4a90e2',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => e.target.style.background = 'rgba(74, 144, 226, 0.3)'}
                onMouseLeave={(e) => e.target.style.background = 'rgba(74, 144, 226, 0.2)'}
              >
                ← Back to Library
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default StageDesigner;