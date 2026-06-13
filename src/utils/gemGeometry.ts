/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';

// Outline shape function that defines the 2D perimeter of each of the 10 classic cuts
export function getOutlineRadius(theta: number, styleId: string): number {
  // Normalize theta to -PI to PI
  const t = Math.atan2(Math.sin(theta), Math.cos(theta));
  const cos = Math.cos(t);
  const sin = Math.sin(t);

  switch (styleId) {
    case 'princess': {
      // Perfect square shape
      return 1.1 / Math.max(Math.abs(cos), Math.abs(sin));
    }
    case 'emerald':
    case 'asscher': {
      // Octagonal rectangle
      const rectR = 1.25 / Math.max(Math.abs(cos) * 0.8, Math.abs(sin) * 1.3);
      // Soft crop corners
      const cornerR = 1.25;
      return Math.min(rectR, cornerR);
    }
    case 'cushion': {
      // Curved cushion square
      const sq = 1.15 / Math.max(Math.abs(cos), Math.abs(sin));
      return 0.4 + sq * 0.6; // blended
    }
    case 'oval': {
      // 1.35x elongated ellipse
      return 1.0 / Math.sqrt(Math.pow(cos / 1.35, 2) + Math.pow(sin / 0.95, 2));
    }
    case 'pear': {
      // Teardrop shape (rotated -90 for standard alignment)
      const angle = t + Math.PI / 2;
      const x = Math.sin(angle) * 0.9;
      const y = Math.cos(angle) * (1.1 + Math.sin(angle) * 0.45);
      return Math.sqrt(x * x + y * y);
    }
    case 'marquise': {
      // Sharp boat-shape
      return 1.15 / (Math.abs(cos) * 1.6 + Math.abs(sin) * 0.5);
    }
    case 'heart': {
      // Classic romantic heart shape
      const angle = t + Math.PI / 2;
      const x = 16 * Math.pow(Math.sin(angle), 3);
      const y = 13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle);
      // Normalize size
      return (Math.sqrt(x * x + y * y) * 0.055) + 0.15;
    }
    case 'radiant': {
      // Square emerald-style with brilliant pavilions
      const rectR = 1.15 / Math.max(Math.abs(cos) * 1.0, Math.abs(sin) * 1.0);
      const cornerR = 1.15;
      return Math.min(rectR, cornerR);
    }
    case 'round':
    default: {
      // Perfect cylinder/sphere contour
      return 1.0;
    }
  }
}

// Generates vertices, normals, and indices for the 3D cut gemstone
export function generateGemGeometry(
  styleId: string,
  crownAngle: number,
  pavilionAngle: number,
  tablePct: number,
  girdlePct: number,
  cuttingPlaneEnabled: boolean,
  cuttingPlaneElevation: number
): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  
  const segments = styleId === 'emerald' || styleId === 'asscher' || styleId === 'radiant' ? 8 : 16;
  const tableRadius = (tablePct / 100) * 0.55;
  const girdleThickness = girdlePct * 0.015;

  // Calculate height constants based on physically sound cut definitions
  const crownAngRad = (crownAngle * Math.PI) / 180;
  const pavAngRad = (pavilionAngle * Math.PI) / 180;

  const crownHeight = (1.0 - tableRadius) * Math.tan(crownAngRad);
  const pavilionHeight = 1.0 * Math.tan(pavAngRad);

  const yGirdleUpper = girdleThickness / 2;
  const yGirdleLower = -girdleThickness / 2;
  const yTable = yGirdleUpper + crownHeight;
  const yCulet = yGirdleLower - pavilionHeight;

  const vertices: number[] = [];
  const indices: number[] = [];

  // Level 1: Table Center (vertex index 0)
  vertices.push(0, yTable, 0);

  // Level 2: Table Outer vertices (indices 1 to segments)
  for (let i = 0; i < segments; i++) {
    const angle = (i * Math.PI * 2) / segments;
    const r = getOutlineRadius(angle, styleId) * tableRadius;
    vertices.push(r * Math.cos(angle), yTable, r * Math.sin(angle));
  }

  // Level 3: Star Facets (indices segments + 1 to 2 * segments)
  const starHeight = yGirdleUpper + crownHeight * 0.5;
  const starRadius = tableRadius + (1.0 - tableRadius) * 0.45;
  for (let i = 0; i < segments; i++) {
    const angle = ((i + 0.5) * Math.PI * 2) / segments;
    const r = getOutlineRadius(angle, styleId) * starRadius;
    vertices.push(r * Math.cos(angle), starHeight, r * Math.sin(angle));
  }

  // Level 4: Girdle Upper (indices 2 * segments + 1 to 3 * segments)
  for (let i = 0; i < segments; i++) {
    const angle = (i * Math.PI * 2) / segments;
    const r = getOutlineRadius(angle, styleId);
    vertices.push(r * Math.cos(angle), yGirdleUpper, r * Math.sin(angle));
  }

  // Level 5: Girdle Lower (indices 3 * segments + 1 to 4 * segments)
  for (let i = 0; i < segments; i++) {
    const angle = (i * Math.PI * 2) / segments;
    const r = getOutlineRadius(angle, styleId);
    vertices.push(r * Math.cos(angle), yGirdleLower, r * Math.sin(angle));
  }

  // Level 6: Pavilion Mid Star Vertices (indices 4 * segments + 1 to 5 * segments)
  const pavMidHeight = yGirdleLower - pavilionHeight * 0.45;
  const pavMidRadius = 0.5;
  for (let i = 0; i < segments; i++) {
    const angle = ((i + 0.5) * Math.PI * 2) / segments;
    const r = getOutlineRadius(angle, styleId) * pavMidRadius;
    vertices.push(r * Math.cos(angle), pavMidHeight, r * Math.sin(angle));
  }

  // Level 7: Culet (vertex index 5 * segments + 1)
  const culetIndex = 5 * segments + 1;
  vertices.push(0, yCulet, 0);

  // Apply optional plane slice of CAD tool locally to vertices
  if (cuttingPlaneEnabled) {
    const cutY = cuttingPlaneElevation * 0.55; // mapping elevation
    for (let i = 0; i < vertices.length; i += 3) {
      if (vertices[i + 1] > cutY) {
        // Shave off vertex down to plane
        vertices[i + 1] = cutY;
      }
    }
  }

  // Triangulation: Building individual facets for a professional polyhedron
  // Table Facet (top fan)
  for (let i = 0; i < segments; i++) {
    const next = ((i + 1) % segments) + 1;
    indices.push(0, next, i + 1);
  }

  // Star / Crown Upper Facets
  // Connect outer table ring with star ring
  for (let i = 0; i < segments; i++) {
    const tCurrent = i + 1;
    const tNext = ((i + 1) % segments) + 1;
    const sCurrent = segments + 1 + i;
    const sPrev = segments + 1 + ((i - 1 + segments) % segments);

    indices.push(tCurrent, sCurrent, tNext);
    indices.push(tCurrent, sPrev, sCurrent);
  }

  // Crown Lower / Bezel Facets
  // Connect star ring with girdle upper ring
  for (let i = 0; i < segments; i++) {
    const sCurrent = segments + 1 + i;
    const sNext = segments + 1 + ((i + 1) % segments);
    const gUpperCurrent = 2 * segments + 1 + i;
    const gUpperNext = 2 * segments + 1 + ((i + 1) % segments);

    indices.push(sCurrent, gUpperCurrent, gUpperNext);
    indices.push(sCurrent, gUpperNext, sNext);
  }

  // Girdle side facets (band)
  for (let i = 0; i < segments; i++) {
    const guSelf = 2 * segments + 1 + i;
    const guNext = 2 * segments + 1 + ((i + 1) % segments);
    const glSelf = 3 * segments + 1 + i;
    const glNext = 3 * segments + 1 + ((i + 1) % segments);

    indices.push(guSelf, glSelf, glNext);
    indices.push(guSelf, glNext, guNext);
  }

  // Pavilion Upper Facets
  // Girdle lower ring to pavilion mid ring
  for (let i = 0; i < segments; i++) {
    const glSelf = 3 * segments + 1 + i;
    const glNext = 3 * segments + 1 + ((i + 1) % segments);
    const pMid = 4 * segments + 1 + i;
    const pMidPrev = 4 * segments + 1 + ((i - 1 + segments) % segments);

    indices.push(glSelf, pMid, glNext);
    indices.push(glSelf, pMidPrev, pMid);
  }

  // Pavilion Bottom Facets
  // Pavilion mid ring to culet
  for (let i = 0; i < segments; i++) {
    const pMid = 4 * segments + 1 + i;
    const pMidNext = 4 * segments + 1 + ((i + 1) % segments);
    indices.push(pMid, culetIndex, pMidNext);
  }

  // Setup vertex and index attributes
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

// Generate the raw rough crystal geometry overlay (Diamond Octahedron)
export function generateRawStoneGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.OctahedronGeometry(1.23, 1);
  // Flatten it slightly horizontally and stretch vertically to look like raw rough octahedrons
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Deform oct
    pos.setXYZ(i, x * 0.95, y * 1.05, z * 0.95);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// Optical Simulated Ray Paths
export interface RayPath {
  vertices: THREE.Vector3[];
  color: string;
  isLeaked: boolean;
}

export function simulateRayPaths(
  ri: number,
  crownAngle: number,
  pavilionAngle: number
): RayPath[] {
  const result: RayPath[] = [];
  const rayColors = ['#2563EB', '#60A5FA', '#3B82F6', '#1D4ED8']; // technical shades of blue

  const crownHeight = 0.38;
  const pavilionHeight = 0.65;
  const girdleR = 1.0;

  // We simulate 6 parallel vertical entry rays striking different areas of the crown table
  const offsets = [-0.6, -0.3, -0.1, 0.1, 0.3, 0.6];
  
  offsets.forEach((offsetX, rayIdx) => {
    const path: THREE.Vector3[] = [];
    
    // 1. Ray entry starting above the gem
    const p0 = new THREE.Vector3(offsetX, 1.2, 0);
    path.push(p0);

    // 2. Incident strike on Crown Table or bezel facet
    const isTable = Math.abs(offsetX) < 0.45;
    const p1 = new THREE.Vector3(
      offsetX,
      isTable ? crownHeight : crownHeight - (Math.abs(offsetX) - 0.45) * 0.8,
      0
    );
    path.push(p1);

    // 3. First Refraction
    // Base normal of table is (0, 1, 0), side crown is angled
    const normal1 = isTable 
      ? new THREE.Vector3(0, 1, 0) 
      : new THREE.Vector3(Math.sign(offsetX) * Math.sin(crownAngle * Math.PI / 180), Math.cos(crownAngle * Math.PI / 180), 0).normalize();

    const incident1 = new THREE.Vector3(0, -1, 0); // straight down
    
    // Snell's refraction ratio: n_air / n_gem = 1 / ri
    const eta1 = 1.0 / ri;
    const dot1 = incident1.dot(normal1);
    const k1 = 1.0 - eta1 * eta1 * (1.0 - dot1 * dot1);

    let refractedDir = new THREE.Vector3(0, -1, 0);
    if (k1 >= 0) {
      refractedDir.copy(incident1).multiplyScalar(eta1).sub(normal1.clone().multiplyScalar(eta1 * dot1 + Math.sqrt(k1))).normalize();
    }

    // Hit bottom pavilion facet
    // Pavilion is modeled as cone: y = -pavilionHeight * (1 - r) => r = 1 + y/pavHeight
    // Let's solve intersection of Ray (p1 + t*dir) with Pavilion wall
    // Simplified: find intersection with plane of facet
    const pavSignX = Math.sign(refractedDir.x || offsetX || 1);
    const pavAngRad = (pavilionAngle * Math.PI) / 180;
    const normalPav1 = new THREE.Vector3(
      pavSignX * Math.cos(pavAngRad),
      Math.sin(pavAngRad),
      0
    ).normalize();

    // Plane equation: (p - pavPoint).dot(normal) = 0
    const pavPoint = new THREE.Vector3(pavSignX * girdleR, 0, 0);
    const denom1 = refractedDir.dot(normalPav1);
    let t1 = 0;
    if (Math.abs(denom1) > 0.001) {
      t1 = pavPoint.clone().sub(p1).dot(normalPav1) / denom1;
    }
    if (t1 <= 0) t1 = 0.6; // fallback depth

    const p2 = p1.clone().add(refractedDir.clone().multiplyScalar(t1));
    path.push(p2);

    // 4. First Inter reflection check (Total Internal Reflection vs Leakage)
    const incidentPav1 = refractedDir;
    // Angle of incidence with pavilion normal
    // If cos(angle) > critical angle (or sin(angle) < critical_sin)
    const cosIncidence = Math.abs(incidentPav1.dot(normalPav1));
    const criticalAngleSin = 1.0 / ri;
    const incidenceSin = Math.sqrt(1.0 - cosIncidence * cosIncidence);

    const checkTIR1 = incidenceSin > criticalAngleSin; // True is Total Internal Reflection!

    if (checkTIR1) {
      // Perfect reflection: dirRec = dirIn - 2 * (dirIn.dot(normal)) * normal
      const reflectPav1 = incidentPav1.clone().sub(normalPav1.clone().multiplyScalar(2 * incidentPav1.dot(normalPav1))).normalize();
      
      // Target other pavilion facet (opposite side)
      const normalPav2 = new THREE.Vector3(
        -pavSignX * Math.cos(pavAngRad),
        Math.sin(pavAngRad),
        0
      ).normalize();
      const pavPoint2 = new THREE.Vector3(-pavSignX * girdleR, 0, 0);
      const denom2 = reflectPav1.dot(normalPav2);
      let t2 = 0;
      if (Math.abs(denom2) > 0.001) {
        t2 = pavPoint2.clone().sub(p2).dot(normalPav2) / denom2;
      }
      if (t2 <= 0) t2 = 0.5;

      const p3 = p2.clone().add(reflectPav1.clone().multiplyScalar(t2));
      path.push(p3);

      // Reflect again or refract out the top
      // Heading back up! Strike of crown facet or table
      const pExitValY = crownHeight;
      const tExit = (pExitValY - p3.y) / reflectPav1.y;
      
      if (tExit > 0 && tExit < 2.0) {
        const p4 = p3.clone().add(reflectPav1.clone().multiplyScalar(tExit));
        path.push(p4);

        // Retract/Refract out to air
        const normalExit = new THREE.Vector3(0, 1, 0);
        const etaExit = ri; // from dense to thin
        const dotExit = reflectPav1.dot(normalExit);
        const kExit = 1.0 - etaExit * etaExit * (1.0 - dotExit * dotExit);
        
        let exitDir = new THREE.Vector3(0, 1, 0);
        if (kExit >= 0) {
          exitDir.copy(reflectPav1).multiplyScalar(etaExit).sub(normalExit.clone().multiplyScalar(etaExit * dotExit + Math.sqrt(kExit))).normalize();
        } else {
          // Total reflection downward again (double lock)
          exitDir.set(0, -1, 0);
        }

        const p5 = p4.clone().add(exitDir.multiplyScalar(0.45));
        path.push(p5);

        result.push({
          vertices: path,
          color: rayColors[rayIdx % rayColors.length],
          isLeaked: false
        });
      } else {
        // Leaked sideways
        result.push({
          vertices: path,
          color: '#3A3A3A', // dark grey leaky indicators
          isLeaked: true
        });
      }
    } else {
      // Refracted/Leaked out directly from bottom (Optical Leakage/Nailhead loss effect)
      const etaLeakG = ri; 
      const dotLeak = incidentPav1.dot(normalPav1);
      const kLeak = 1.0 - etaLeakG * etaLeakG * (1.0 - dotLeak * dotLeak);
      
      let leakDir = incidentPav1;
      if (kLeak >= 0) {
        leakDir = incidentPav1.clone().multiplyScalar(etaLeakG).sub(normalPav1.clone().multiplyScalar(etaLeakG * dotLeak + Math.sqrt(kLeak))).normalize();
      }
      const p3_leak = p2.clone().add(leakDir.multiplyScalar(0.4));
      path.push(p3_leak);

      result.push({
        vertices: path,
        color: '#DC2626', // Red warning for leakage!
        isLeaked: true
      });
    }
  });

  return result;
}
