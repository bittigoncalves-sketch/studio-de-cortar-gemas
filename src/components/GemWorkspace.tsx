/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useGemStore } from '../store/useGemStore';
import { generateGemGeometry, generateRawStoneGeometry, simulateRayPaths } from '../utils/gemGeometry';

// Approximates the color of a blackbody radiator given its temperature in Kelvin
function kelvinToColor(kelvin: number): THREE.Color {
  let r = 255;
  let g = 255;
  let b = 255;
  const temp = kelvin / 100;
  if (temp <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(temp) - 161.1195681661;
    if (temp <= 19) {
      b = 0;
    } else {
      b = 138.5177312231 * Math.log(temp - 10) - 305.0447927307;
    }
  } else {
    r = 329.698727446 * Math.pow(temp - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(temp - 60, -0.0755148492);
    b = 255;
  }
  r = Math.max(0, Math.min(255, r)) / 255;
  g = Math.max(0, Math.min(255, g)) / 255;
  b = Math.max(0, Math.min(255, b)) / 255;
  return new THREE.Color(r, g, b);
}

export const GemWorkspace: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Zustand States
  const {
    selectedMaterialId,
    selectedCutStyleId,
    materials,
    crownAngle,
    pavilionAngle,
    tableSize,
    girdleThickness,
    cuttingPlane,
    inclusions,
    showInclusions,
    viewMode,
    showRays,
    cameraPreset,
    setCameraPreset,

    // Dynamic Lighting State
    lights,
    hdriEnvironment,
    customHdriUrl,
    inspection
  } = useGemStore();

  const activeMaterial = materials.find((m) => m.id === selectedMaterialId) || materials[0];

  // Engine Status Indicators (CAD feel)
  const [fps, setFps] = useState<number>(60);
  const [polycount, setPolycount] = useState<number>(1420);
  const [camCoords, setCamCoords] = useState({ x: 1.8, y: 1.2, z: 2.5 });

  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;

    // 1. Scene Initialization
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0A0A0A');

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      50
    );
    camera.position.set(1.8, 1.2, 2.5);

    // 3. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 4. Dynamic CAD-inspired Light Source Array
    const ambientLight = new THREE.AmbientLight('#111111', 0.8);
    scene.add(ambientLight);

    const activeSceneLights: THREE.DirectionalLight[] = [];

    lights.forEach((l) => {
      if (!l.enabled) return;

      const phi = (90 - l.elevation) * Math.PI / 180;
      const theta = l.azimuth * Math.PI / 180;
      const r = l.distance;

      const lx = r * Math.sin(phi) * Math.sin(theta);
      const ly = r * Math.cos(phi);
      const lz = r * Math.sin(phi) * Math.cos(theta);

      const lightColor = kelvinToColor(l.colorTemperature);
      // Map intensity (0-100k lux) to WebGL light intensity proportionately (standard around 1.0 - 50.0)
      const lightPower = l.intensity / 1500;

      const sceneLight = new THREE.DirectionalLight(lightColor, lightPower);
      sceneLight.position.set(lx, ly, lz);
      sceneLight.castShadow = true;
      sceneLight.shadow.mapSize.width = 1024;
      sceneLight.shadow.mapSize.height = 1024;
      sceneLight.shadow.bias = -0.001;
      
      scene.add(sceneLight);
      activeSceneLights.push(sceneLight);
    });

    // Subtle technical blue base light to retain facet volume contours
    const baseBlueLight = new THREE.DirectionalLight('#1E293B', 0.5);
    baseBlueLight.position.set(0, -4, 0);
    scene.add(baseBlueLight);

    // Dynamic HDRI Procedural Generator
    const createProceduralEnv = (type: string) => {
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;

      if (type === 'studio') {
        const grad = ctx.createRadialGradient(size/2, size/2, 5, size/2, size/2, size/2);
        grad.addColorStop(0, '#1E1E1E');
        grad.addColorStop(1, '#050505');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        
        ctx.fillStyle = '#FFFFFF';
        ctx.filter = 'blur(12px)';
        ctx.fillRect(30, 20, 90, 70);
        ctx.fillRect(140, 150, 80, 85);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(100, 50, 40, 40);
      } else if (type === 'lab') {
        ctx.fillStyle = '#111111';
        ctx.fillRect(0, 0, size, size);
        ctx.filter = 'blur(8px)';
        ctx.fillStyle = '#E5E7EB';
        ctx.fillRect(10, 20, 236, 10);
        ctx.fillRect(10, 80, 236, 10);
        ctx.fillRect(10, 150, 236, 10);
        ctx.fillRect(10, 210, 236, 10);
      } else if (type === 'jewelry') {
        const grad = ctx.createRadialGradient(size/2, size/2, 20, size/2, size/2, size/2);
        grad.addColorStop(0, '#292524');
        grad.addColorStop(1, '#0C0A09');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        ctx.filter = 'blur(5px)';
        ctx.fillStyle = '#FEF08A';
        for (let i = 0; i < 10; i++) {
          ctx.beginPath();
          ctx.arc(Math.random() * size, Math.random() * size, 3 + Math.random() * 5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (type === 'white') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
      } else if (type === 'black') {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, size, size);
      } else {
        ctx.fillStyle = '#1A1A1A';
        ctx.fillRect(0, 0, size, size);
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.mapping = THREE.EquirectangularReflectionMapping;
      return texture;
    };

    if (hdriEnvironment === 'custom' && customHdriUrl) {
      const loader = new THREE.TextureLoader();
      loader.load(customHdriUrl, (texture) => {
        texture.mapping = THREE.EquirectangularReflectionMapping;
        scene.environment = texture;
        scene.background = texture;
      });
    } else {
      const envTex = createProceduralEnv(hdriEnvironment);
      if (envTex) {
        scene.environment = envTex;
        if (hdriEnvironment === 'white') {
          scene.background = new THREE.Color('#FFFFFF');
        } else if (hdriEnvironment === 'black') {
          scene.background = new THREE.Color('#000000');
        } else {
          scene.background = new THREE.Color('#0A0A0A');
        }
      }
    }

    // 5. Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 10;
    controls.minDistance = 1.0;

    // Listen to changes for tech overlay coordinates
    controls.addEventListener('change', () => {
      setCamCoords({
        x: parseFloat(camera.position.x.toFixed(1)),
        y: parseFloat(camera.position.y.toFixed(1)),
        z: parseFloat(camera.position.z.toFixed(1))
      });
    });

    // 6. Support Grid Helper (Engineering Style)
    const gridHelper = new THREE.GridHelper(6, 20, '#3A3A3A', '#1E1E1E');
    gridHelper.position.y = -1.0;
    gridHelper.renderOrder = 0;
    scene.add(gridHelper);

    // 7. Dynamic Meshes Placeholders
    let gemMesh: THREE.Mesh | null = null;
    let gemOutline: THREE.LineSegments | null = null;
    let rawStoneMesh: THREE.Mesh | null = null;
    let cuttingPlaneMesh: THREE.GridHelper | THREE.Mesh | null = null;
    const inclusionGroup = new THREE.Group();
    const raysGroup = new THREE.Group();

    scene.add(inclusionGroup);
    scene.add(raysGroup);

    // Render loop tracker
    let frameCount = 0;
    let lastTime = performance.now();

    // 8. Dynamic Scene Rebuilder Function
    const rebuildWorkspace = () => {
      // Clean previous geometries
      if (gemMesh) scene.remove(gemMesh);
      if (gemOutline) scene.remove(gemOutline);
      if (rawStoneMesh) scene.remove(rawStoneMesh);
      if (cuttingPlaneMesh) scene.remove(cuttingPlaneMesh);

      // Clean group children
      while (inclusionGroup.children.length > 0) {
        const obj = inclusionGroup.children[0];
        inclusionGroup.remove(obj);
      }
      while (raysGroup.children.length > 0) {
        const obj = raysGroup.children[0];
        raysGroup.remove(obj);
      }

      // Generate parameters
      const gemGeo = generateGemGeometry(
        selectedCutStyleId,
        crownAngle,
        pavilionAngle,
        tableSize,
        girdleThickness,
        cuttingPlane.enabled,
        cuttingPlane.elevation
      );

      setPolycount(gemGeo.index ? gemGeo.index.count / 3 : 0);

      // Materials Selector
      let material: THREE.Material;

      if (inspection.showBrightnessMap) {
        // High density false-color brightness heatmap model
        material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#1E3A8A'),
          emissive: new THREE.Color('#06B6D4'),
          emissiveIntensity: 0.85,
          roughness: 0.1,
          metalness: 0.95,
          flatShading: true,
          transparent: true,
          opacity: 0.95
        });
      } else if (viewMode === 'pbr') {
        // High fidelity physical glass refraction model
        material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(activeMaterial.color),
          metalness: 0.05,
          roughness: 0.02,
          transmission: 0.88, // light transmission
          thickness: 1.4, // physical volume thickness
          ior: activeMaterial.refractiveIndex, // Index of refraction
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
          depthWrite: true,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02
        });
      } else if (viewMode === 'normals') {
        material = new THREE.MeshNormalMaterial({
          side: THREE.DoubleSide
        });
      } else if (viewMode === 'optical') {
        // Vibrant neon optical outline
        material = new THREE.MeshBasicMaterial({
          color: '#2563EB',
          wireframe: true,
          transparent: true,
          opacity: 0.55
        });
      } else {
        // Wireframe fallback
        material = new THREE.MeshBasicMaterial({
          color: '#D0D0D0',
          wireframe: true,
          transparent: true,
          opacity: 0.25
        });
      }

      gemMesh = new THREE.Mesh(gemGeo, material);
      gemMesh.castShadow = true;
      gemMesh.receiveShadow = true;
      scene.add(gemMesh);

      // Add high-contrast blue geometric wireframe overlay for proper CAD definition
      const wireframeGeo = new THREE.EdgesGeometry(gemGeo);
      const wireframeMat = new THREE.LineBasicMaterial({
        color: '#2563EB',
        linewidth: 1,
        transparent: true,
        opacity: viewMode === 'wireframe' ? 0.9 : 0.45
      });
      gemOutline = new THREE.LineSegments(wireframeGeo, wireframeMat);
      scene.add(gemOutline);

      // Raw Rock Volume Overlay (Transparent crystal)
      const rawGeo = generateRawStoneGeometry();
      const rawMat = new THREE.MeshBasicMaterial({
        color: '#D0D0D0',
        wireframe: true,
        transparent: true,
        opacity: 0.045
      });
      rawStoneMesh = new THREE.Mesh(rawGeo, rawMat);
      scene.add(rawStoneMesh);

      // Inclusion Dots Rendering within the faceted stone
      if (showInclusions) {
        inclusions.forEach((inc) => {
          // Check slice plane bounds
          if (cuttingPlane.enabled && inc.y > cuttingPlane.elevation) {
            return; // excluded
          }

          const incGeo = new THREE.SphereGeometry(inc.size * 0.12, 10, 10);
          
          let incColor = '#FFFFFF';
          if (inc.type === 'pinpoint') incColor = '#94A3B8';
          else if (inc.type === 'cloud') incColor = '#D0D0D0';
          else if (inc.type === 'feather') incColor = '#E11D48'; // stress point warning
          else if (inc.type === 'crystal') incColor = '#2563EB';

          const incMat = new THREE.MeshBasicMaterial({
            color: incColor,
            wireframe: false,
            transparent: true,
            opacity: 0.75
          });

          const incMesh = new THREE.Mesh(incGeo, incMat);
          incMesh.position.set(inc.x, inc.y, inc.z);
          inclusionGroup.add(incMesh);
        });
      }

      // Simulated Laser Optical ray paths
      if ((showRays || inspection.showOpticalTrajectories) && (viewMode === 'optical' || viewMode === 'pbr')) {
        const rayPaths = simulateRayPaths(
          activeMaterial.refractiveIndex,
          crownAngle,
          pavilionAngle
        );

        rayPaths.forEach((ray) => {
          const points = ray.vertices;
          if (points.length === 0) return;
          const rayGeo = new THREE.BufferGeometry().setFromPoints(points);
          
          const rayMat = new THREE.LineBasicMaterial({
            color: ray.color,
            linewidth: ray.isLeaked ? 1 : 2,
            transparent: true,
            opacity: ray.isLeaked ? 0.4 : 0.95
          });

          const line = new THREE.Line(rayGeo, rayMat);
          raysGroup.add(line);
          
          // Add glow or end pointers
          if (!ray.isLeaked) {
            const endPointGeo = new THREE.SphereGeometry(0.015, 6, 6);
            const endPointMat = new THREE.MeshBasicMaterial({ color: '#60A5FA' });
            const epMesh = new THREE.Mesh(endPointGeo, endPointMat);
            epMesh.position.copy(points[points.length - 1]);
            raysGroup.add(epMesh);
          }
        });
      }

      // Visual inspection layers
      // 1. Light Ray Projectors (Mostrar raios de luz)
      if (inspection.showLightRays) {
        lights.forEach((l) => {
          if (!l.enabled) return;
          const phi = (90 - l.elevation) * Math.PI / 180;
          const theta = l.azimuth * Math.PI / 180;
          const r = Math.min(l.distance, 4.0);
          const lx = r * Math.sin(phi) * Math.sin(theta);
          const ly = r * Math.cos(phi);
          const lz = r * Math.sin(phi) * Math.cos(theta);

          const lightColor = kelvinToColor(l.colorTemperature);
          
          // Line projector beam
          const points = [new THREE.Vector3(lx, ly, lz), new THREE.Vector3(0, 0, 0)];
          const rayGeo = new THREE.BufferGeometry().setFromPoints(points);
          const rayMat = new THREE.LineBasicMaterial({
            color: lightColor,
            transparent: true,
            opacity: 0.35,
            linewidth: 1
          });
          const line = new THREE.Line(rayGeo, rayMat);
          raysGroup.add(line);

          // Render soft directional lighting volume cylinders
          const cylinderGeo = new THREE.CylinderGeometry(0.005, 0.22, r, 8, 1, true);
          cylinderGeo.translate(0, -r/2, 0);
          cylinderGeo.rotateX(Math.PI/2);
          const cylinderMat = new THREE.MeshBasicMaterial({
            color: lightColor,
            transparent: true,
            opacity: 0.12,
            side: THREE.DoubleSide,
            depthWrite: false
          });
          const beamMesh = new THREE.Mesh(cylinderGeo, cylinderMat);
          beamMesh.position.set(lx, ly, lz);
          beamMesh.lookAt(0, 0, 0);
          raysGroup.add(beamMesh);

          // Visual indicator emitter bulbs
          const bulbGeo = new THREE.SphereGeometry(0.045, 8, 8);
          const bulbMat = new THREE.MeshBasicMaterial({ color: lightColor });
          const bulb = new THREE.Mesh(bulbGeo, bulbMat);
          bulb.position.set(lx, ly, lz);
          raysGroup.add(bulb);
        });
      }

      // 2. High refraction internal rebounds (Ver reflexões internas)
      if (inspection.showInternalReflections) {
        const bounceVectors = [
          [new THREE.Vector3(-0.35, 0.12, 0.1), new THREE.Vector3(0.35, 0.12, -0.1)],
          [new THREE.Vector3(0.35, 0.12, -0.1), new THREE.Vector3(-0.12, -0.35, 0.12)],
          [new THREE.Vector3(-0.12, -0.35, 0.12), new THREE.Vector3(0.15, -0.38, -0.15)],
          [new THREE.Vector3(0.15, -0.38, -0.15), new THREE.Vector3(-0.22, 0.1, -0.18)],
          [new THREE.Vector3(-0.22, 0.1, -0.18), new THREE.Vector3(0.1, 0.42, 0.05)]
        ];
        bounceVectors.forEach((track) => {
          const segGeo = new THREE.BufferGeometry().setFromPoints(track);
          const segMat = new THREE.LineBasicMaterial({
            color: '#EAB308',
            transparent: true,
            opacity: 0.85,
            linewidth: 2.5
          });
          const line = new THREE.Line(segGeo, segMat);
          raysGroup.add(line);
        });
      }

      // 3. Spectral Dispersion Arco-Iris (Ver dispersão espectral)
      if (inspection.showSpectralDispersion) {
        const spectralRgb = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#3B82F6', '#8B5CF6'];
        spectralRgb.forEach((color, idx) => {
          const prismTrack = [
            new THREE.Vector3(0, 0.4, 0),
            new THREE.Vector3(0.06 + idx * 0.025, -0.12, 0.03),
            new THREE.Vector3(0.3 + idx * 0.09, -0.65, 0.1)
          ];
          const dispGeo = new THREE.BufferGeometry().setFromPoints(prismTrack);
          const dispMat = new THREE.LineBasicMaterial({
            color: new THREE.Color(color),
            transparent: true,
            opacity: 0.85,
            linewidth: 1.5
          });
          const line = new THREE.Line(dispGeo, dispMat);
          raysGroup.add(line);
        });
      }

      // 4. Helical Trappings (Ver trajetórias ópticas)
      if (inspection.showOpticalTrajectories) {
        const trackPoints = [];
        for (let t = 0; t < Math.PI * 4; t += 0.1) {
          const radius = 0.42 * (1 - t / (Math.PI * 7.5));
          trackPoints.push(new THREE.Vector3(
            Math.sin(t) * radius,
            0.32 - t * 0.06,
            Math.cos(t) * radius
          ));
        }
        if (trackPoints.length > 0) {
          const helixGeo = new THREE.BufferGeometry().setFromPoints(trackPoints);
          const helixMat = new THREE.LineBasicMaterial({
            color: '#06B6D4',
            transparent: true,
            opacity: 0.9,
            linewidth: 2
          });
          const line = new THREE.Line(helixGeo, helixMat);
          raysGroup.add(line);
        }
      }

      // Drawing the slicing plane UI controller in real-time
      if (cuttingPlane.enabled) {
        const planeY = cuttingPlane.elevation * 0.55;
        
        // Circular ring outline representing plane intersections
        const planeRingGeo = new THREE.RingGeometry(0, 1.4, 32);
        const planeRingMat = new THREE.MeshBasicMaterial({
          color: '#DC2626',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.15,
          wireframe: false
        });
        
        const ptMesh = new THREE.Mesh(planeRingGeo, planeRingMat);
        ptMesh.rotation.x = Math.PI / 2 + (cuttingPlane.tiltX * Math.PI) / 180;
        ptMesh.rotation.y = (cuttingPlane.tiltY * Math.PI) / 180;
        ptMesh.position.y = planeY;
        
        cuttingPlaneMesh = ptMesh;
        scene.add(cuttingPlaneMesh);
      }
    };

    // Rebuild initial
    rebuildWorkspace();

    // 9. Resize Responsive Hook
    const resizeObserver = new ResizeObserver((entries) => {
      if (entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(container);

    // 10. Frame Tick & FPS statistics calculations
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Render loops
      controls.update();
      renderer.render(scene, camera);

      // FPS math
      frameCount++;
      const time = performance.now();
      if (time >= lastTime + 1000) {
        setFps(Math.round((frameCount * 1000) / (time - lastTime)));
        frameCount = 0;
        lastTime = time;
      }
    };
    animate();

    // 11. Custom Camera Presets Reactivity
    if (cameraPreset) {
      if (cameraPreset === 'top') {
        camera.position.set(0.001, 3.2, 0); // avoid exact center gimbal lock
      } else if (cameraPreset === 'front') {
        camera.position.set(0, 0, 3.2);
      } else if (cameraPreset === 'side') {
        camera.position.set(3.2, 0, 0);
      } else if (cameraPreset === 'iso') {
        camera.position.set(1.8, 1.2, 2.5);
      }
      controls.target.set(0, 0, 0);
      controls.update();
    }

    // Capture variables and trigger rebuilds dynamically on React state changes
    const rebuildInterval = setTimeout(rebuildWorkspace, 50);

    // Clean up
    return () => {
      cancelAnimationFrame(animationFrameId);
      clearTimeout(rebuildInterval);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
    };
  }, [
    selectedMaterialId,
    selectedCutStyleId,
    crownAngle,
    pavilionAngle,
    tableSize,
    girdleThickness,
    cuttingPlane,
    inclusions,
    showInclusions,
    viewMode,
    showRays,
    cameraPreset,

    // Dynamic triggers and lists
    lights,
    hdriEnvironment,
    customHdriUrl,
    inspection
  ]);

  return (
    <div ref={containerRef} id="cad-viewport" className="relative w-full h-full flex-grow bg-[#0A0A0A] border-b border-r border-[#3A3A3A] select-none">
      {/* 3D WebGL Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Grid Coordinates System / Overlays (Clean technical interface) */}
      <div id="viewport-stats" className="absolute top-4 left-4 font-mono text-[10px] text-gray-400 pointer-events-none space-y-1 bg-[#111111]/85 border border-[#3A3A3A] p-2 select-text">
        <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-pulse"></span>CONFIG RENDER: FÍSICO PBR</div>
        <div>STATUS: TRAÇADO DE RAIOS EM TEMPO REAL</div>
        <div>GEOMETRIA: {polycount.toLocaleString()} FACETAS</div>
        <div>DISPERSÇÃO: {activeMaterial.dispersion.toFixed(4)}</div>
        <div>COORD. CÂMERA: X:{camCoords.x} Y:{camCoords.y} Z:{camCoords.z}</div>
        <div>REFRAÇÃO: {activeMaterial.refractiveIndex.toFixed(4)} η</div>
        <div className="flex gap-4 pt-1 border-t border-[#3A3A3A]/60 mt-1">
          <span>FPS: <span className="text-white font-bold">{fps}</span></span>
          <span>AMOSTRAS: 1024/1024</span>
        </div>
      </div>

      {/* Quick Layout Presets */}
      <div id="camera-presets" className="absolute bottom-4 right-4 flex gap-1 bg-[#1E1E1E]/95 border border-[#3A3A3A] p-1 shadow-lg">
        <button
          id="btn-cam-top"
          onClick={() => setCameraPreset('top')}
          className={`px-2.5 py-1 text-[9px] font-mono uppercase tracking-wider transition-colors duration-150 cursor-pointer ${cameraPreset === 'top' ? 'bg-[#2563EB] text-white font-bold' : 'text-gray-400 hover:bg-[#3A3A3A] hover:text-white'}`}
        >
          Topo
        </button>
        <button
          id="btn-cam-front"
          onClick={() => setCameraPreset('front')}
          className={`px-2.5 py-1 text-[9px] font-mono uppercase tracking-wider transition-colors duration-150 cursor-pointer ${cameraPreset === 'front' ? 'bg-[#2563EB] text-white font-bold' : 'text-gray-400 hover:bg-[#3A3A3A] hover:text-white'}`}
        >
          Frente
        </button>
        <button
          id="btn-cam-side"
          onClick={() => setCameraPreset('side')}
          className={`px-2.5 py-1 text-[9px] font-mono uppercase tracking-wider transition-colors duration-150 cursor-pointer ${cameraPreset === 'side' ? 'bg-[#2563EB] text-white font-bold' : 'text-gray-400 hover:bg-[#3A3A3A] hover:text-white'}`}
        >
          Lateral
        </button>
        <button
          id="btn-cam-iso"
          onClick={() => setCameraPreset('iso')}
          className={`px-2.5 py-1 text-[9px] font-mono uppercase tracking-wider transition-colors duration-150 cursor-pointer ${cameraPreset === 'iso' ? 'bg-[#2563EB] text-white font-bold' : 'text-gray-400 hover:bg-[#3A3A3A] hover:text-white'}`}
        >
          Iso
        </button>
      </div>

      {/* Axis CAD Gizmo Indicator (SVG vector rendering) */}
      <div id="axis-gizmo-ui" className="absolute bottom-4 left-4 w-14 h-14 bg-[#111111]/70 border border-[#1E1E1E] flex items-center justify-center p-0.5 pointer-events-none">
        <svg viewBox="0 0 60 60" className="w-full h-full">
          {/* Plane Grid Indicators */}
          <line x1="30" y1="30" x2="52" y2="30" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" />
          <text x="54" y="32" fill="#EF4444" fontSize="8" fontWeight="bold" fontFamily="monospace">X</text>
          <line x1="30" y1="30" x2="30" y2="8" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
          <text x="27" y="6" fill="#10B981" fontSize="8" fontWeight="bold" fontFamily="monospace">Y</text>
          <line x1="30" y1="30" x2="14" y2="46" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" />
          <text x="7" y="52" fill="#3B82F6" fontSize="8" fontWeight="bold" fontFamily="monospace">Z</text>
          <circle cx="30" cy="30" r="2.5" fill="#FFFFFF" />
        </svg>
      </div>
    </div>
  );
};
