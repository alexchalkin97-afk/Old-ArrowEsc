/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Arrow, GameLevel, Vector2D, GameTheme, ArrowSkin, SoundPackName, ParticlePackName } from '../types';
import { arrowToSegments, findArrowBlocker, CollisionResult } from '../utils/collision';
import { playSound, triggerHaptic } from '../utils/audio';
import { t, Language } from '../utils/lang';
import { getUiStyle, isProfileBgLight } from '../utils/uiStyle';
import { getAccessibilityAdjustments } from '../utils/contrast';

interface MoveHistoryItem {
  arrowsState: Arrow[];
  addedCoins: number;
  comboCount: number;
}

interface GameBoardProps {
  key?: any;
  level: GameLevel;
  theme: GameTheme;
  skin: ArrowSkin;
  soundPack: SoundPackName;
  particlePack: ParticlePackName;
  onMoveSuccess: (bonusCoins?: number, comboSize?: number) => void;
  onUndoMove?: (refundCoins: number, comboSize?: number) => void;
  onMoveFailure: () => void;
  onLevelComplete: () => void;
  useHintTrigger: number; // Incrementing this triggers a hint
  language: Language;
  uiStyleClass?: string;
  isBgLight?: boolean;
  uiStyleId?: string;
  backgroundId?: string;
}

interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  rotation?: number;
  vRotation?: number;
  char?: string;
  shape?: string;
}

function getPointDist(p1: { x: number; y: number }, p2: { x: number; y: number }): number {
  return Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
}

function sampleTrack(
  trackPoints: { x: number; y: number }[],
  cumDist: number[],
  startD: number,
  endD: number
): { x: number; y: number }[] {
  const result: { x: number; y: number }[] = [];

  // 1. Get the interpolated start point at startD
  let startPt: { x: number; y: number } | null = null;
  for (let i = 0; i < trackPoints.length - 1; i++) {
    if (startD >= cumDist[i] && startD <= cumDist[i + 1]) {
      const segLen = cumDist[i + 1] - cumDist[i];
      const ratio = segLen > 0 ? (startD - cumDist[i]) / segLen : 0;
      startPt = {
        x: trackPoints[i].x + ratio * (trackPoints[i + 1].x - trackPoints[i].x),
        y: trackPoints[i].y + ratio * (trackPoints[i + 1].y - trackPoints[i].y),
      };
      break;
    }
  }
  if (startPt) result.push(startPt);

  // 2. Add all original vertices that lie strictly inside (startD, endD)
  for (let i = 0; i < trackPoints.length; i++) {
    if (cumDist[i] > startD && cumDist[i] < endD) {
      result.push(trackPoints[i]);
    }
  }

  // 3. Get the interpolated end point at endD
  let endPt: { x: number; y: number } | null = null;
  for (let i = 0; i < trackPoints.length - 1; i++) {
    if (endD >= cumDist[i] && endD <= cumDist[i + 1]) {
      const segLen = cumDist[i + 1] - cumDist[i];
      const ratio = segLen > 0 ? (endD - cumDist[i]) / segLen : 0;
      endPt = {
        x: trackPoints[i].x + ratio * (trackPoints[i + 1].x - trackPoints[i].x),
        y: trackPoints[i].y + ratio * (trackPoints[i + 1].y - trackPoints[i].y),
      };
      break;
    }
  }
  if (endPt) result.push(endPt);

  return result;
}

function getStarPoints(cx: number, cy: number, outerRadius: number, innerRadius: number): string {
  const spikes = 5;
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  const pts: string[] = [];
  
  for (let i = 0; i < spikes; i++) {
    let x = cx + Math.cos(rot) * outerRadius;
    let y = cy + Math.sin(rot) * outerRadius;
    pts.push(`${x},${y}`);
    rot += step;

    x = cx + Math.cos(rot) * innerRadius;
    y = cy + Math.sin(rot) * innerRadius;
    pts.push(`${x},${y}`);
    rot += step;
  }
  return pts.join(' ');
}

const GID_PADDING = 2.0; // Comfortably large visual margins of 2.0 empty grid units on all sides!

// UI Theme Styling Helpers - Redefined to make the outer board frame visually invisible
const getThemeBackground = (selectedTheme: GameTheme) => {
  return 'bg-transparent border-0 shadow-none outline-none';
};

const getGridColor = (selectedTheme: GameTheme) => {
  switch (selectedTheme) {
    case 'neon': return 'stroke-purple-500/25';
    case 'luxury': return 'stroke-amber-500/15';
    case 'ice': return 'stroke-sky-300/20';
    case 'lava': return 'stroke-red-500/20';
    case 'galaxy': return 'stroke-indigo-400/20';
    case 'cyberpunk': return 'stroke-pink-500/25';
    case 'forest': return 'stroke-emerald-400/15';
    case 'pastel': return 'stroke-pink-200/35';
    case 'steampunk': return 'stroke-amber-800/25';
    case 'terminal': return 'stroke-green-500/30';
    case 'royal': return 'stroke-purple-400/25';
    case 'autumn': return 'stroke-amber-600/20';
    case 'desert': return 'stroke-teal-650/25';
    case 'candy': return 'stroke-pink-300/30';
    case 'ocean': return 'stroke-sky-800/30';
    case 'haunted': return 'stroke-violet-850/30';
    case 'ancient': return 'stroke-stone-600/20';
    case 'chalkboard': return 'stroke-emerald-200/15';
    case 'vaporwave': return 'stroke-pink-400/25';
    default: return 'stroke-slate-700/20';
  }
};

const getThemeArrowColor = (selectedTheme: GameTheme, dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
  switch (selectedTheme) {
    case 'neon':
      switch (dir) {
        case 'UP': return '#facc15'; // Neon Yellow
        case 'DOWN': return '#10b981'; // Green
        case 'LEFT': return '#06b6d4'; // Cyan
        case 'RIGHT': return '#8b5cf6'; // Purple
      }
      break;
    case 'luxury':
      return '#d97706'; // Rich Amber/Bronze
    case 'forest':
      return '#10b981'; // Emerald Green
    case 'ice':
      return '#38bdf8'; // Sky Blue
    case 'lava':
      return '#f97316'; // Lava Orange
    case 'cyberpunk':
      switch (dir) {
        case 'UP': return '#d946ef'; // Neon Fuchsia
        case 'DOWN': return '#06b6d4'; // Cyan
        case 'LEFT': return '#10b981'; // Neon Lime Green
        case 'RIGHT': return '#a855f7'; // Purple
      }
      break;
    case 'galaxy':
      return '#8b5cf6'; // Violet
    case 'pastel':
      return '#f472b6'; // Coral Pink
    case 'steampunk':
      return '#b45309'; // Copper Brown
    case 'terminal':
      return '#22c55e'; // Matrices Neon Green
    case 'royal':
      return '#a855f7'; // Purple Velvet
    case 'autumn':
      return '#ea580c'; // Autumn Orange
    case 'desert':
      return '#14b8a6'; // Warm Turquoise
    case 'candy':
      return '#ec4899'; // Sugary Sweet Pink
    case 'ocean':
      return '#0284c7'; // Deep Ocean Blue
    case 'haunted':
      return '#f97316'; // Pumpkin Orange
    case 'ancient':
      return '#64748b'; // Weathered Stone Gray
    case 'chalkboard':
      return '#f8fafc'; // Chalk White
    case 'vaporwave':
      return '#ff007f'; // Synthwave Deep Pink
    case 'classic':
    default:
      return '#1e293b'; // Slate Charcoal for Classic
  }
};

const getSkinArrowClass = (selectedSkin: ArrowSkin, type: 'stroke' | 'fill', isBgLight: boolean = false) => {
  switch (selectedSkin) {
    case 'wood':
      return type === 'stroke' ? 'stroke-amber-800' : 'fill-amber-800';
    case 'neon':
      return type === 'stroke'
        ? 'stroke-pink-500 [filter:drop-shadow(0_0_3px_rgb(236,72,153))]'
        : 'fill-pink-500 [filter:drop-shadow(0_0_3px_rgb(236,72,153))]';
    case 'crystal':
      return type === 'stroke' ? 'stroke-cyan-300 opacity-90' : 'fill-cyan-300 opacity-90';
    case 'metal':
      return type === 'stroke' ? 'stroke-slate-400' : 'fill-slate-400';
    case 'cyber':
      return type === 'stroke'
        ? 'stroke-cyan-400 [filter:drop-shadow(0_0_3px_rgba(34,211,238,0.7))] animate-pulse'
        : 'fill-cyan-400 [filter:drop-shadow(0_0_3px_rgba(34,211,238,0.7))] animate-pulse';
    case 'obsidian':
      return type === 'stroke'
        ? 'stroke-neutral-950 [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.6))]'
        : 'fill-neutral-950 [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.6))]';
    case 'golden':
      return type === 'stroke'
        ? 'stroke-amber-400 [filter:drop-shadow(0_0_3px_rgba(251,191,36,0.4))]'
        : 'fill-amber-400 [filter:drop-shadow(0_0_3px_rgba(251,191,36,0.4))]';
    case 'prestige_gold':
      return type === 'stroke'
        ? 'stroke-yellow-400 [filter:drop-shadow(0_0_4px_rgba(234,179,8,0.75))]'
        : 'fill-yellow-400 [filter:drop-shadow(0_0_4px_rgba(234,179,8,0.75))]';
    case 'prestige_diamond':
      return type === 'stroke'
        ? 'stroke-sky-300 [filter:drop-shadow(0_0_4px_rgba(56,189,248,0.7))]'
        : 'fill-sky-300 [filter:drop-shadow(0_0_4px_rgba(56,189,248,0.7))]';
    case 'prestige_plasma':
      return type === 'stroke'
        ? 'stroke-rose-500 [filter:drop-shadow(0_0_4px_rgba(244,63,94,0.85))]'
        : 'fill-rose-500 [filter:drop-shadow(0_0_4px_rgba(244,63,94,0.85))]';
    case 'prestige_void':
      return type === 'stroke'
        ? 'stroke-violet-800 [filter:brightness(0.5)_drop-shadow(0_0_3px_rgba(0,0,0,0.85))]'
        : 'fill-violet-950 [filter:brightness(0.5)_drop-shadow(0_0_3px_rgba(0,0,0,0.85))]';
    case 'prestige_cosmic':
      return type === 'stroke'
        ? 'stroke-indigo-400 [filter:drop-shadow(0_0_4px_rgba(129,140,248,0.75))] animate-pulse'
        : 'fill-indigo-400 [filter:drop-shadow(0_0_4px_rgba(129,140,248,0.75))] animate-pulse';
    case 'feather':
      return type === 'stroke' ? 'stroke-emerald-400 opacity-80' : 'fill-emerald-300 opacity-85';
    case 'paper':
      return isBgLight
        ? (type === 'stroke' ? 'stroke-slate-700/90' : 'fill-slate-200/95')
        : (type === 'stroke' ? 'stroke-slate-300' : 'fill-slate-100');
    case 'laser':
      return type === 'stroke'
        ? 'stroke-red-600 [filter:drop-shadow(0_0_4px_rgba(220,38,38,0.85))]'
        : 'fill-red-500 [filter:drop-shadow(0_0_4px_rgba(220,38,38,0.85))]';
    case 'ghost':
      return type === 'stroke' ? 'stroke-slate-400/30' : 'fill-slate-300/30';
    case 'rainbow':
      return type === 'stroke'
        ? 'stroke-fuchsia-500 [filter:drop-shadow(0_0_3px_rgba(217,70,239,0.4))]'
        : 'fill-amber-400 [filter:drop-shadow(0_0_3px_rgba(245,158,11,0.4))]';
    case 'runestone':
      return type === 'stroke'
        ? 'stroke-teal-400 [filter:drop-shadow(0_0_3px_rgba(45,212,191,0.5))]'
        : 'fill-teal-500 [filter:drop-shadow(0_0_3px_rgba(45,212,191,0.5))]';
    case 'steampunk_gear':
      return type === 'stroke' ? 'stroke-amber-700' : 'fill-amber-600';
    case 'default':
    default:
      return '';
  }
};

const getDirectionVectorPure = (dir: string): Vector2D => {
  switch (dir) {
    case 'UP': return { x: 0, y: -1 };
    case 'DOWN': return { x: 0, y: 1 };
    case 'LEFT': return { x: -1, y: 0 };
    case 'RIGHT': return { x: 1, y: 0 };
  }
  return { x: 0, y: 0 };
};

interface SingleArrowProps {
  arrow: Arrow;
  isAnimating: boolean;
  isHint: boolean;
  progress: number;
  isColliding: boolean;
  customTrack: { points: Vector2D[] } | undefined;
  slideDirection: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | undefined;
  collisionDataVal: any;
  theme: GameTheme;
  skin: ArrowSkin;
  isBgLight: boolean;
  backgroundId: string | undefined;
  isOptimizedState: boolean;
  blockedArrowId: string | null;
  lastTappedArrowId: string | null;
  isTutHighlight: boolean;
  onTap: (arrow: Arrow) => void;
  gridWidth: number;
  gridHeight: number;
  levelId: number;
}

const SingleArrow = React.memo(({
  arrow,
  isAnimating,
  isHint,
  progress,
  isColliding,
  customTrack,
  slideDirection,
  collisionDataVal,
  theme,
  skin,
  isBgLight,
  backgroundId,
  isOptimizedState,
  blockedArrowId,
  lastTappedArrowId,
  isTutHighlight,
  onTap,
  gridWidth,
  gridHeight,
  levelId,
}: SingleArrowProps) => {

  // Cache static track coord math (keeps sum calculations strictly out of the raf loops)
  const staticTrack = React.useMemo(() => {
    let trackPoints: Vector2D[];
    if (customTrack) {
      trackPoints = customTrack.points;
    } else {
      const activeDir = slideDirection || arrow.direction;
      const dirVector = getDirectionVectorPure(activeDir);
      const headPt = arrow.points[arrow.points.length - 1];
      const exitPoint = {
        x: headPt.x + dirVector.x * 40,
        y: headPt.y + dirVector.y * 40,
      };
      trackPoints = [...arrow.points, exitPoint];
    }

    const cumDist: number[] = [0];
    let currentSum = 0;
    for (let i = 0; i < trackPoints.length - 1; i++) {
      const d = getPointDist(trackPoints[i], trackPoints[i + 1]);
      currentSum += d;
      cumDist.push(currentSum);
    }
    return { trackPoints, cumDist };
  }, [arrow.points, arrow.direction, customTrack, slideDirection]);

  // Cache static collision track math
  const collisionTrack = React.useMemo(() => {
    const maxDist = collisionDataVal ? collisionDataVal.distance : 0.25;
    const dirVector = getDirectionVectorPure(arrow.direction);
    const headPt = arrow.points[arrow.points.length - 1];
    const crashPoint = {
      x: headPt.x + dirVector.x * maxDist,
      y: headPt.y + dirVector.y * maxDist,
    };
    const trackPoints = [...arrow.points, crashPoint];

    const cumDist: number[] = [0];
    let currentSum = 0;
    for (let i = 0; i < trackPoints.length - 1; i++) {
      const d = getPointDist(trackPoints[i], trackPoints[i + 1]);
      currentSum += d;
      cumDist.push(currentSum);
    }
    return { trackPoints, cumDist };
  }, [arrow.points, arrow.direction, collisionDataVal]);

  const arrowGeom = React.useMemo(() => {
    const isExiting = isAnimating && !isColliding;
    let displayPoints = arrow.points;

    if (isExiting) {
      const { trackPoints, cumDist } = staticTrack;
      const totalLength = cumDist[arrow.points.length - 1];
      const startD = progress;
      const endD = totalLength + progress;
      displayPoints = sampleTrack(trackPoints, cumDist, startD, endD);
    } else if (isColliding) {
      const { trackPoints, cumDist } = collisionTrack;
      const totalLength = cumDist[arrow.points.length - 1];
      const startD = progress;
      const endD = totalLength + progress;
      displayPoints = sampleTrack(trackPoints, cumDist, startD, endD);
    }

    if (!displayPoints || displayPoints.length === 0) return null;

    // Offset all points by 0.5 to draw them completely centered inside the cell squares!
    const renderPoints = displayPoints.map((pt) => ({
      x: pt.x + 0.5,
      y: pt.y + 0.5,
    }));

    // Culling Optimization: Only render visible arrows
    const isMobileDevice = typeof navigator !== 'undefined' && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    const minVal = -GID_PADDING - 2.0;
    const maxXVal = gridWidth + GID_PADDING + 2.0;
    const maxYVal = gridHeight + GID_PADDING + 2.0;
    const isVisible = renderPoints.some(pt => pt.x >= minVal && pt.x <= maxXVal && pt.y >= minVal && pt.y <= maxYVal);
    if (!isVisible) return null;

    // Create SVG line path
    let pathD = '';
    renderPoints.forEach((pt, idx) => {
      if (idx === 0) {
        pathD += `M ${pt.x} ${pt.y}`;
      } else {
        pathD += ` L ${pt.x} ${pt.y}`;
      }
    });

    // Head Arrow properties
    const headPt = renderPoints[renderPoints.length - 1];
    const hx = headPt.x;
    const hy = headPt.y;

    // Use exact line segment mathematics to calculate a perfectly rotated arrowhead aligned with any slope/diagonal segment tangent!
    const maxGridDim = Math.max(gridWidth, gridHeight);
    let strokeW = maxGridDim <= 8 ? 0.25 : maxGridDim <= 14 ? 0.20 : maxGridDim <= 20 ? 0.16 : 0.14;
    let L = maxGridDim <= 8 ? 0.45 : maxGridDim <= 14 ? 0.35 : maxGridDim <= 20 ? 0.28 : 0.22;
    let W = maxGridDim <= 8 ? 0.18 : maxGridDim <= 14 ? 0.15 : maxGridDim <= 20 ? 0.12 : 0.10;

    if (levelId > 10) {
      strokeW = 0.20;
      L = 0.35;
      W = 0.15;
    }

    let angle = 0;
    let hasAngle = false;

    if (displayPoints.length >= 2) {
      const pt1 = displayPoints[displayPoints.length - 2];
      const pt2 = displayPoints[displayPoints.length - 1];
      const dx = pt2.x - pt1.x;
      const dy = pt2.y - pt1.y;
      if (dx !== 0 || dy !== 0) {
        angle = Math.atan2(dy, dx);
        hasAngle = true;
      }
    }

    if (!hasAngle) {
      const activeDir = slideDirection || arrow.direction;
      if (activeDir === 'UP') angle = -Math.PI / 2;
      else if (activeDir === 'DOWN') angle = Math.PI / 2;
      else if (activeDir === 'LEFT') angle = Math.PI;
      else angle = 0;
    }

    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Tip of the arrowhead extends forward from the line end point
    const tipX = hx + L * cosA;
    const tipY = hy + L * sinA;
    const tx = tipX;
    const ty = tipY;

    // Base side-corners of the arrowhead are perpendicular offsets from the line end point
    const p1x = hx - W * sinA;
    const p1y = hy + W * cosA;
    const p2x = hx + W * sinA;
    const p2y = hy - W * cosA;

    const headPoints = `${tipX},${tipY} ${p1x},${p1y} ${p2x},${p2y}`;

    // Theme arrow color with custom overrides
    let arrowColor = getThemeArrowColor(theme, arrow.direction);
    if (theme === 'classic' && skin === 'default') {
      arrowColor = '#121212';
    }

    const skinStrokeClass = getSkinArrowClass(skin, 'stroke', isBgLight);
    const skinFillClass = getSkinArrowClass(skin, 'fill', isBgLight);

    const accessAdj = getAccessibilityAdjustments(skin, backgroundId);
    const activeSkinStrokeClass = accessAdj.useCorrection ? accessAdj.strokeClass : skinStrokeClass;
    const activeSkinFillClass = accessAdj.useCorrection ? accessAdj.fillClass : skinFillClass;

    const stripFilters = (cls: string) => cls.replace(/\[filter:[^\]]+\]/g, '');
    // OPTIMIZATION: Always strip SVG drop-shadow filters on mobile to achieve stable 60 FPS
    const finalSkinStrokeClass = (isOptimizedState || isMobileDevice) ? stripFilters(activeSkinStrokeClass) : activeSkinStrokeClass;
    const finalSkinFillClass = (isOptimizedState || isMobileDevice) ? stripFilters(activeSkinFillClass) : activeSkinFillClass;

    let strokeOverride = arrow.type === 'chain' ? '#ff2a5f' : (skin === 'default' ? arrowColor : undefined);
    let fillOverride = arrow.type === 'chain' ? '#ff2a5f' : (skin === 'default' ? arrowColor : undefined);

    if (arrow.id === blockedArrowId) {
      strokeOverride = '#f43f5e';
      fillOverride = '#f43f5e';
    } else if (arrow.id === lastTappedArrowId && isAnimating) {
      strokeOverride = '#06b6d4';
      fillOverride = '#06b6d4';
    } else if (isHint) {
      strokeOverride = '#22c55e';
      fillOverride = '#22c55e';
    }

    return {
      renderPoints,
      pathD,
      headPoints,
      tx,
      ty,
      strokeW,
      finalSkinStrokeClass,
      finalSkinFillClass,
      strokeOverride,
      fillOverride,
      isMobileDevice
    };
  }, [
    staticTrack,
    collisionTrack,
    arrow.points,
    arrow.direction,
    arrow.type,
    arrow.id,
    isAnimating,
    progress,
    isColliding,
    theme,
    skin,
    isBgLight,
    backgroundId,
    isOptimizedState,
    blockedArrowId,
    lastTappedArrowId,
    isHint,
    gridWidth,
    gridHeight,
    levelId
  ]);

  if (!arrowGeom) return null;

  const {
    renderPoints,
    pathD,
    headPoints,
    tx,
    ty,
    strokeW,
    finalSkinStrokeClass,
    finalSkinFillClass,
    strokeOverride,
    fillOverride,
    isMobileDevice
  } = arrowGeom;

  return (
    <g
      onClick={() => onTap(arrow)}
      className="cursor-pointer group select-none animate-fade-in"
    >
      {/* Gold pulsing beacon for active tutorial target step */}
      {isTutHighlight && renderPoints && renderPoints.length > 0 && (
        <g style={{ transformOrigin: `${tx}px ${ty}px` }}>
          <circle
            cx={tx}
            cy={ty}
            r="0.45"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="0.04"
            className="animate-pulse"
            style={{ transformOrigin: `${tx}px ${ty}px` }}
          />
          <circle
            cx={tx}
            cy={ty}
            r="0.32"
            fill="#f59e0b"
            fillOpacity="0.25"
            stroke="#f59e0b"
            strokeWidth="0.02"
            style={{ transformOrigin: `${tx}px ${ty}px` }}
          />
        </g>
      )}

      {/* Thick invisible interaction target path for easy hit boxes on mobile */}
      <path
        d={pathD}
        stroke="transparent"
        strokeWidth="0.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Visual background shadow trail */}
      <path
        d={pathD}
        stroke={strokeOverride}
        className={`transition-all duration-100 ${arrow.type === 'chain' || isHint ? '' : finalSkinStrokeClass} ${isHint ? 'animate-pulse stroke-green-500' : ''}`}
        strokeWidth={isHint ? (strokeW * 1.8) : strokeW}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        style={{
          transition: isAnimating ? 'none' : 'stroke 0.3s, stroke-width 0.3s',
          filter: (isMobileDevice || isOptimizedState) ? undefined : (isHint ? 'drop-shadow(0 0 6px #22c55e)' : (((theme === 'cyberpunk' || theme === 'neon') && arrow.type === 'chain') ? 'drop-shadow(0 0 0.05px #ff2a5f) drop-shadow(0 0 0.1px #ff2a5f)' : undefined)),
        }}
      />

      <polygon
        points={headPoints}
        stroke={strokeOverride}
        strokeWidth={strokeW}
        strokeLinejoin="round"
        strokeLinecap="round"
        fill={fillOverride}
        className={`transition-all duration-100 ${arrow.type === 'chain' || isHint ? '' : finalSkinFillClass} ${isHint ? 'animate-pulse fill-green-500 stroke-green-600' : ''}`}
        style={{
          transition: isAnimating ? 'none' : 'fill 0.3s, stroke 0.3s',
          filter: (isMobileDevice || isOptimizedState) ? undefined : (isHint ? 'drop-shadow(0 0 6px #22c55e)' : (((theme === 'cyberpunk' || theme === 'neon') && arrow.type === 'chain') ? 'drop-shadow(0 0 0.05px #ff2a5f)' : undefined)),
        }}
      />

      {/* Pulser for chain blocks */}
      {arrow.type === 'chain' && (
        <g style={{ transformOrigin: `${tx}px ${ty}px` }}>
          <circle
            cx={tx}
            cy={ty}
            r="0.10"
            fill="none"
            stroke="#ff2a5f"
            strokeWidth="0.025"
            className="chain-ring-pulse"
            style={{ transformOrigin: `${tx}px ${ty}px` }}
          />
          <circle
            cx={tx}
            cy={ty}
            r="0.045"
            fill="#ff2a5f"
            className="chain-dot-pulse"
            style={{ transformOrigin: `${tx}px ${ty}px` }}
          />
        </g>
      )}
    </g>
  );
});

export default function GameBoard({
  level,
  theme,
  skin,
  soundPack,
  particlePack,
  onMoveSuccess,
  onUndoMove,
  onMoveFailure,
  onLevelComplete,
  useHintTrigger,
  language,
  uiStyleClass = '',
  isBgLight = false,
  uiStyleId = 'ui_classic',
  backgroundId = 'bg_slate',
}: GameBoardProps) {
  const [arrows, setArrows] = useState<Arrow[]>(() => {
    try {
      return JSON.parse(JSON.stringify(level.arrows));
    } catch (e) {
      return [];
    }
  });
  // Records the translation offset for each arrow { [id]: { x, y } }
  const [offsets, setOffsets] = useState<{ [id: string]: Vector2D }>({});
  const [slideProgresses, setSlideProgresses] = useState<{ [id: string]: number }>({});
  const [animatingIds, setAnimatingIds] = useState<Set<string>>(new Set());
  const [collidingIds, setCollidingIds] = useState<Set<string>>(new Set());
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const particlesRef = React.useRef<Particle[]>([]);
  const [moveHistory, setMoveHistory] = useState<MoveHistoryItem[]>([]);
  const [hintArrowId, setHintArrowId] = useState<string | null>(null);
  const [showGuides, setShowGuides] = useState<boolean>(false);
  const [collisionData, setCollisionData] = useState<Record<string, { distance: number }>>({});
  const [isCleared, setIsCleared] = useState<boolean>(false);
  
  // Chain Reaction Arrow Combo States
  const [comboCount, setComboCount] = useState<number>(0);
  const [comboMessage, setComboMessage] = useState<string>('');
  const [comboVisible, setComboVisible] = useState<boolean>(false);
  const [shakeActive, setShakeActive] = useState<boolean>(false);
  const [slideDirections, setSlideDirections] = useState<Record<string, 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'>>({});
  const [customTracks, setCustomTracks] = useState<Record<string, { points: Vector2D[]; exitDir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' }>>({});

  // Camera Zoom & Pan States
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<Vector2D>({ x: 0, y: 0 });
  const [isTracking, setIsTracking] = useState<boolean>(false);
  const [hasUserInteractedWithCamera, setHasUserInteractedWithCamera] = useState<boolean>(false);
  const [hasZoomedIn, setHasZoomedIn] = useState<boolean>(false);
  const [hasZoomedOut, setHasZoomedOut] = useState<boolean>(false);

  // Track if zoom/pan changed specifically on Level 3
  useEffect(() => {
    if (level.id === 3) {
      if (!hasZoomedIn && zoom > 1.15) {
        setHasZoomedIn(true);
      } else if (hasZoomedIn && !hasZoomedOut && zoom < 1.05) {
        setHasZoomedOut(true);
        setHasUserInteractedWithCamera(true);
      }
    }
  }, [zoom, level.id, hasZoomedIn, hasZoomedOut]);

  // Find all cell coordinates initially occupied by the level arrows
  const occupiedCells = React.useMemo(() => {
    const cells = new Set<string>();
    if (!level.arrows) return cells;
    for (const arrow of level.arrows) {
      if (!arrow.points || arrow.points.length === 0) continue;
      for (let i = 0; i < arrow.points.length - 1; i++) {
        const p1 = arrow.points[i];
        const p2 = arrow.points[i + 1];
        const minX = Math.min(p1.x, p2.x);
        const maxX = Math.max(p1.x, p2.x);
        const minY = Math.min(p1.y, p2.y);
        const maxY = Math.max(p1.y, p2.y);
        for (let x = minX; x <= maxX; x++) {
          for (let y = minY; y <= maxY; y++) {
            cells.add(`${x},${y}`);
          }
        }
      }
      if (arrow.points.length === 1) {
        cells.add(`${arrow.points[0].x},${arrow.points[0].y}`);
      }
    }
    return cells;
  }, [level.arrows]);

  // Caching static grid lines - return null to completely remove cell line grid divisions!
  const gridLinesJSX = React.useMemo(() => {
    return null;
  }, []);

  // Caching dots background to completely avoid rebuilding 196+ DOM nodes on every frame transition!
  const bgDotsJSX = React.useMemo(() => {
    const dotsArray: React.ReactNode[] = [];
    const width = level.gridWidth;
    const height = level.gridHeight;

    const obstacleSet = new Set<string>();
    if (level.obstacles) {
      for (const obs of level.obstacles) {
        obstacleSet.add(`${obs.x},${obs.y}`);
      }
    }

    // Adaptive dots colors depending on the background (light or dark)
    const activeDotColor = isBgLight ? '#3b82f6' : '#90cdf4';
    const activeDotOpacity = isBgLight ? 0.35 : 0.50;

    for (let col = 0; col < width; col++) {
      for (let row = 0; row < height; row++) {
        if (!occupiedCells.has(`${col},${row}`)) continue;

        dotsArray.push(
          <circle
            key={`dot-${col}-${row}`}
            cx={col + 0.5}
            cy={row + 0.5}
            r="0.08"
            fill={activeDotColor}
            style={{
              opacity: activeDotOpacity,
            }}
          />
        );
      }
    }
    return <g id="board-bg-dots">{dotsArray}</g>;
  }, [level.gridWidth, level.gridHeight, level.obstacles, occupiedCells, isBgLight]);

  // Caching grid block obstacles for aesthetic style rendering
  const obstaclesJSX = React.useMemo(() => {
    if (!level.obstacles || level.obstacles.length === 0) return null;
    return (
      <g id="grid-obstacles" className="pointer-events-none">
        {level.obstacles.map((obs, idx) => {
          const styleFill = theme === 'neon'
            ? 'fill-purple-950/80 stroke-purple-500/40'
            : theme === 'luxury'
              ? 'fill-stone-900/90 stroke-amber-500/40 shadow-[0_0_8px_rgba(245,158,11,0.15)]'
              : 'fill-slate-800/90 stroke-slate-600/30';
          return (
            <g key={`obs-g-${idx}`} style={{ transformOrigin: `${obs.x + 0.5}px ${obs.y + 0.5}px` }}>
              <rect
                x={obs.x + 0.05}
                y={obs.y + 0.05}
                width={0.9}
                height={0.9}
                rx={0.16}
                className={`${styleFill} transition-all`}
                strokeWidth={0.035}
              />
              <line
                x1={obs.x + 0.28}
                y1={obs.y + 0.28}
                x2={obs.x + 0.72}
                y2={obs.y + 0.72}
                className={theme === 'neon' ? 'stroke-purple-500/30' : theme === 'luxury' ? 'stroke-amber-500/30' : 'stroke-slate-500/30'}
                strokeWidth={0.04}
              />
              <line
                x1={obs.x + 0.72}
                y1={obs.y + 0.28}
                x2={obs.x + 0.28}
                y2={obs.y + 0.72}
                className={theme === 'neon' ? 'stroke-purple-500/30' : theme === 'luxury' ? 'stroke-amber-500/30' : 'stroke-slate-500/30'}
                strokeWidth={0.04}
              />
            </g>
          );
        })}
      </g>
    );
  }, [level.obstacles, theme]);

  // Pressed and blocked/collision highlighting states
  const [lastTappedArrowId, setLastTappedArrowId] = useState<string | null>(null);
  const [blockedArrowId, setBlockedArrowId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const zoomLayerRef = useRef<HTMLDivElement>(null);
  const wheelTimeoutRef = useRef<any>(null);
  const activatedIdsRef = useRef<Set<string>>(new Set());

  const zoomRef = useRef<number>(1);
  const panRef = useRef<Vector2D>({ x: 0, y: 0 });
  const containerRectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null);

  // Keep refs synchronized on state change (e.g. restarts or buttons resets)
  useEffect(() => {
    zoomRef.current = zoom;
    panRef.current = pan;
    if (zoomLayerRef.current) {
      zoomLayerRef.current.style.transform = `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`;
    }
  }, [zoom, pan]);

  const pointerRef = useRef({
    isDown: false,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    hasDragged: false,
    lastTouchDist: 0,
    lastDoubleTapTime: 0,
    activeTouchCount: 0,
  });

  // Mobile native touch listeners to secure pinch-to-zoom and bypass passive event interference
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleNativeTouchStart = (e: TouchEvent) => {
      pointerRef.current.activeTouchCount = e.touches.length;
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        containerRectRef.current = {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        };
      }
      if (e.touches.length >= 2) {
        setIsTracking(true);
        const rect = containerRectRef.current;
        if (rect) {
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          pointerRef.current.lastTouchDist = d;
        }
        if (e.cancelable) e.preventDefault();
      }
    };

    const handleNativeTouchMove = (e: TouchEvent) => {
      pointerRef.current.activeTouchCount = e.touches.length;
      if (e.touches.length >= 2 && pointerRef.current.lastTouchDist > 0) {
        if (e.cancelable) e.preventDefault();
        
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        
        const ratio = d / pointerRef.current.lastTouchDist;
        const newZoom = Math.min(5, Math.max(0.4, zoomRef.current * ratio));
        
        if (Math.abs(newZoom - zoomRef.current) > 0.001) {
          const rect = containerRectRef.current;
          if (rect) {
            const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
            const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top;
            
            const newPanX = limitPanX(panRef.current.x * (newZoom / zoomRef.current) + midX * (1 - newZoom / zoomRef.current), newZoom);
            const newPanY = limitPanY(panRef.current.y * (newZoom / zoomRef.current) + midY * (1 - newZoom / zoomRef.current), newZoom);
            
            zoomRef.current = newZoom;
            panRef.current = { x: newPanX, y: newPanY };
            
            if (zoomLayerRef.current) {
              zoomLayerRef.current.style.transform = `translate(${newPanX}px, ${newPanY}px) scale(${newZoom})`;
            }
          }
        }
        pointerRef.current.lastTouchDist = d;
      }
    };

    const handleNativeTouchEnd = (e: TouchEvent) => {
      pointerRef.current.activeTouchCount = e.touches.length;
      if (e.touches.length < 2) {
        pointerRef.current.lastTouchDist = 0;
        setZoom(zoomRef.current);
        setPan({ ...panRef.current });
      }
      if (e.touches.length === 0) {
        setIsTracking(false);
        containerRectRef.current = null;
      }
    };

    container.addEventListener('touchstart', handleNativeTouchStart, { passive: false });
    container.addEventListener('touchmove', handleNativeTouchMove, { passive: false });
    container.addEventListener('touchend', handleNativeTouchEnd, { passive: false });

    return () => {
      container.removeEventListener('touchstart', handleNativeTouchStart);
      container.removeEventListener('touchmove', handleNativeTouchMove);
      container.removeEventListener('touchend', handleNativeTouchEnd);
    };
  }, [level]);

  const limitPanX = (x: number, currentZoom: number) => {
    const parentWidth = containerRef.current?.clientWidth || 340;
    // Permit generous panning boundaries around the board at any zoom level
    const minX = -parentWidth * currentZoom * 1.5;
    const maxX = parentWidth * 1.5;
    return Math.min(maxX, Math.max(minX, x));
  };

  const limitPanY = (y: number, currentZoom: number) => {
    const parentHeight = containerRef.current?.clientHeight || 450;
    // Permit generous panning boundaries around the board at any zoom level
    const minY = -parentHeight * currentZoom * 1.5;
    const maxY = parentHeight * 1.5;
    return Math.min(maxY, Math.max(minY, y));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (pointerRef.current.activeTouchCount > 1) return;
    
    setIsTracking(true);
    pointerRef.current.isDown = true;
    pointerRef.current.startX = e.clientX;
    pointerRef.current.startY = e.clientY;
    pointerRef.current.startPanX = panRef.current.x;
    pointerRef.current.startPanY = panRef.current.y;
    pointerRef.current.hasDragged = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerRef.current.activeTouchCount > 1) return;
    if (!pointerRef.current.isDown) return;
    
    const dx = e.clientX - pointerRef.current.startX;
    const dy = e.clientY - pointerRef.current.startY;
    
    if (!pointerRef.current.hasDragged && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      pointerRef.current.hasDragged = true;
      // Capture the pointer only once dragging has officially begun
      try {
        containerRef.current?.setPointerCapture(e.pointerId);
      } catch (err) {}
    }
    
    if (pointerRef.current.hasDragged) {
      // Smooth camera panning with drag delta
      const targetPanX = limitPanX(pointerRef.current.startPanX + dx, zoomRef.current);
      const targetPanY = limitPanY(pointerRef.current.startPanY + dy, zoomRef.current);
      
      panRef.current = { x: targetPanX, y: targetPanY };
      
      // Hardware-accelerated direct GPU styling (completely bypassing React re-renders during active drag!)
      if (zoomLayerRef.current) {
        zoomLayerRef.current.style.transform = `translate(${targetPanX}px, ${targetPanY}px) scale(${zoomRef.current})`;
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerRef.current.isDown) return;
    pointerRef.current.isDown = false;
    
    try {
      containerRef.current?.releasePointerCapture(e.pointerId);
    } catch (err) {}
    
    if (pointerRef.current.hasDragged) {
      // Flow final state onto React state when gesture finishes
      setPan({ ...panRef.current });
    }
    setIsTracking(false);
    
    setTimeout(() => {
      pointerRef.current.hasDragged = false;
    }, 50);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const zoomFactor = 1.1;
    let newZoom = zoomRef.current;
    if (e.deltaY < 0) {
      newZoom = Math.min(5, zoomRef.current * zoomFactor);
    } else {
      newZoom = Math.max(0.4, zoomRef.current / zoomFactor);
    }

    if (newZoom !== zoomRef.current) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        const Mx = e.clientX - rect.left;
        const My = e.clientY - rect.top;
        
        const newPanX = limitPanX(panRef.current.x * (newZoom / zoomRef.current) + Mx * (1 - newZoom / zoomRef.current), newZoom);
        const newPanY = limitPanY(panRef.current.y * (newZoom / zoomRef.current) + My * (1 - newZoom / zoomRef.current), newZoom);

        zoomRef.current = newZoom;
        panRef.current = { x: newPanX, y: newPanY };
        
        if (zoomLayerRef.current) {
          zoomLayerRef.current.style.transform = `translate(${newPanX}px, ${newPanY}px) scale(${newZoom})`;
        }

        // Debounce React state synchronisation to completely eliminate lag in browser scroll repaint loops
        if (wheelTimeoutRef.current) {
          clearTimeout(wheelTimeoutRef.current);
        }
        setIsTracking(true);
        wheelTimeoutRef.current = setTimeout(() => {
          setZoom(newZoom);
          setPan({ x: newPanX, y: newPanY });
          setIsTracking(false);
        }, 120);
      }
    }
  };

  // Initialize board and reset camera
  useEffect(() => {
    // Clone level arrows
    setArrows(JSON.parse(JSON.stringify(level.arrows)));
    setOffsets({});
    setSlideProgresses({});
    setAnimatingIds(new Set());
    setCollidingIds(new Set());
    setCollisionData({});
    setMoveHistory([]);
    setHintArrowId(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setIsTracking(false);
    setBlockedArrowId(null);
    setLastTappedArrowId(null);
    setHasUserInteractedWithCamera(false);
    setHasZoomedIn(false);
    setHasZoomedOut(false);
    setIsCleared(false);
  }, [level]);

  const lastHintTriggerRef = useRef<number>(0);

  // Handle Hints
  useEffect(() => {
    if (useHintTrigger > lastHintTriggerRef.current) {
      lastHintTriggerRef.current = useHintTrigger;
      const activePlayArrows = arrows.filter((a) => !animatingIds.has(a.id) || collidingIds.has(a.id));
      // Find an arrow that is completely unblocked
      const freeArrow = activePlayArrows.find((arrow) => {
        const blocker = findArrowBlocker(arrow.id, arrow.direction, activePlayArrows, level.obstacles);
        return !blocker;
      });

      if (freeArrow) {
        setHintArrowId(freeArrow.id);
        playSound('unlock', soundPack);
        setTimeout(() => setHintArrowId(null), 3000); // Clear highlight after 3s
      }
    }
  }, [useHintTrigger, arrows, animatingIds, collidingIds, soundPack]);

  // Synchronous HTML5 canvas particle loop
  useEffect(() => {
    let animId: number;

    const renderLoop = () => {
      // Step 1: Update Physics of particles
      const active = particlesRef.current.map((p) => ({
        ...p,
        x: p.x + p.vx,
        y: p.y + p.vy,
        rotation: p.rotation !== undefined ? p.rotation + (p.vRotation || 0) : p.rotation,
        alpha: p.alpha - (p.shape === 'matrix' ? 0.03 : 0.045),
      })).filter((p) => p.alpha > 0);

      particlesRef.current = active;

      // Step 2: Draw on Canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Clear with perfect transparency
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          if (active.length > 0) {
            // Get proper scale factor from canvas size relative to grid coordinate bounds
            const totalXUnits = level.gridWidth + 2 * GID_PADDING;
            const totalYUnits = level.gridHeight + 2 * GID_PADDING;
            const scaleX = canvas.width / totalXUnits;
            const scaleY = canvas.height / totalYUnits;

            for (const p of active) {
              const cx = (p.x + GID_PADDING) * scaleX;
              const cy = (p.y + GID_PADDING) * scaleY;
              const pSize = p.size * scaleX;
              const rRad = ((p.rotation || 0) * Math.PI) / 180;

              ctx.save();
              ctx.globalAlpha = p.alpha;
              ctx.fillStyle = p.color;
              ctx.strokeStyle = p.color;

              switch (p.shape) {
                case 'star': {
                  ctx.beginPath();
                  let rot = (Math.PI / 2) * 3 + rRad;
                  const spikes = 5;
                  const step = Math.PI / spikes;
                  const outerR = pSize;
                  const innerR = pSize / 2;
                  for (let j = 0; j < spikes; j++) {
                    let sx = cx + Math.cos(rot) * outerR;
                    let sy = cy + Math.sin(rot) * outerR;
                    if (j === 0) ctx.moveTo(sx, sy);
                    else ctx.lineTo(sx, sy);
                    rot += step;

                    sx = cx + Math.cos(rot) * innerR;
                    let syInner = cy + Math.sin(rot) * innerR;
                    ctx.lineTo(sx, syInner);
                    rot += step;
                  }
                  ctx.closePath();
                  ctx.fill();
                  break;
                }
                case 'spark': {
                  ctx.translate(cx, cy);
                  ctx.rotate(rRad);
                  ctx.beginPath();
                  ctx.moveTo(0, -pSize * 1.5);
                  ctx.lineTo(pSize / 2, 0);
                  ctx.lineTo(0, pSize * 1.5);
                  ctx.lineTo(-pSize / 2, 0);
                  ctx.closePath();
                  ctx.fill();
                  break;
                }
                case 'supernova': {
                  ctx.translate(cx, cy);
                  ctx.rotate(rRad);
                  ctx.beginPath();
                  ctx.arc(0, 0, pSize, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.beginPath();
                  ctx.lineWidth = Math.max(1, pSize / 4);
                  ctx.moveTo(-pSize * 2.2, 0);
                  ctx.lineTo(pSize * 2.2, 0);
                  ctx.moveTo(0, -pSize * 2.2);
                  ctx.lineTo(0, pSize * 2.2);
                  ctx.stroke();
                  break;
                }
                case 'aurora': {
                  ctx.translate(cx, cy);
                  ctx.rotate(rRad);
                  ctx.beginPath();
                  ctx.ellipse(0, 0, pSize * 1.5, pSize * 0.45, 0, 0, Math.PI * 2);
                  ctx.globalAlpha = p.alpha * 0.45;
                  ctx.fill();
                  break;
                }
                case 'bubble': {
                  ctx.beginPath();
                  ctx.arc(cx, cy, pSize, 0, Math.PI * 2);
                  ctx.lineWidth = 1.5;
                  ctx.stroke();
                  ctx.beginPath();
                  ctx.fillStyle = '#ffffff';
                  ctx.globalAlpha = p.alpha * 0.6;
                  ctx.arc(cx - pSize * 0.3, cy - pSize * 0.3, pSize * 0.25, 0, Math.PI * 2);
                  ctx.fill();
                  break;
                }
                case 'leaf': {
                  ctx.translate(cx, cy);
                  ctx.rotate(rRad);
                  ctx.beginPath();
                  ctx.moveTo(0, -pSize);
                  ctx.bezierCurveTo(pSize * 1.25, -pSize * 0.35, pSize * 0.75, pSize * 0.75, 0, pSize);
                  ctx.bezierCurveTo(-pSize * 0.75, pSize * 0.75, -pSize * 1.25, -pSize * 0.35, 0, -pSize);
                  ctx.closePath();
                  ctx.fill();
                  break;
                }
                case 'snow': {
                  ctx.translate(cx, cy);
                  ctx.rotate(rRad);
                  ctx.beginPath();
                  ctx.lineWidth = 1.2;
                  ctx.moveTo(-pSize, 0); ctx.lineTo(pSize, 0);
                  ctx.moveTo(0, -pSize); ctx.lineTo(0, pSize);
                  ctx.stroke();
                  ctx.beginPath();
                  ctx.lineWidth = 0.8;
                  ctx.moveTo(-pSize * 0.7, -pSize * 0.7); ctx.lineTo(pSize * 0.7, pSize * 0.7);
                  ctx.moveTo(pSize * 0.7, -pSize * 0.7); ctx.lineTo(-pSize * 0.7, pSize * 0.7);
                  ctx.stroke();
                  break;
                }
                case 'pixel': {
                  ctx.fillRect(cx - pSize / 2, cy - pSize / 2, pSize, pSize);
                  break;
                }
                case 'pixie': {
                  ctx.beginPath();
                  ctx.arc(cx, cy, pSize, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.beginPath();
                  ctx.fillStyle = '#ffffff';
                  ctx.globalAlpha = p.alpha * 0.3;
                  ctx.arc(cx, cy, pSize * 1.8, 0, Math.PI * 2);
                  ctx.fill();
                  break;
                }
                case 'plasma': {
                  ctx.beginPath();
                  ctx.globalAlpha = p.alpha * 0.75;
                  ctx.arc(cx, cy, pSize, 0, Math.PI * 2);
                  ctx.fill();
                  break;
                }
                case 'heart': {
                  ctx.translate(cx, cy);
                  ctx.rotate(rRad);
                  ctx.beginPath();
                  ctx.moveTo(0, pSize * 0.5);
                  ctx.bezierCurveTo(-pSize * 1.1, -pSize * 0.7, -pSize * 1.1, -pSize * 1.7, 0, -pSize * 0.9);
                  ctx.bezierCurveTo(pSize * 1.1, -pSize * 1.7, pSize * 1.1, -pSize * 0.7, 0, pSize * 0.5);
                  ctx.closePath();
                  ctx.fill();
                  break;
                }
                case 'matrix': {
                  ctx.font = `900 ${Math.max(10, Math.floor(pSize * 1.5))}px monospace`;
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'middle';
                  ctx.fillText(p.char || '1', cx, cy);
                  break;
                }
                case 'coin': {
                  ctx.translate(cx, cy);
                  ctx.rotate(rRad);
                  ctx.beginPath();
                  ctx.fillStyle = '#eab308';
                  ctx.strokeStyle = '#ca8a04';
                  ctx.lineWidth = 1.2;
                  ctx.arc(0, 0, pSize, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.stroke();
                  ctx.beginPath();
                  ctx.strokeStyle = '#fef08a';
                  ctx.lineWidth = 0.8;
                  ctx.arc(0, 0, pSize * 0.7, 0, Math.PI * 2);
                  ctx.stroke();
                  ctx.font = `bold ${Math.max(10, Math.floor(pSize * 1.3))}px sans-serif`;
                  ctx.fillStyle = '#451a03';
                  ctx.textAlign = 'center';
                  ctx.textBaseline = 'middle';
                  ctx.fillText('$', 0, 0);
                  break;
                }
                case 'circle':
                default: {
                  ctx.beginPath();
                  ctx.arc(cx, cy, pSize, 0, Math.PI * 2);
                  ctx.fill();
                  break;
                }
              }

              ctx.restore();
            }
          }
        }
      }

      animId = requestAnimationFrame(renderLoop);
    };

    // Auto resize canvas element to match the layout client sizing exactly
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas && canvas.parentElement) {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
      }
    };

    handleResize();
    const resizeObserver = new ResizeObserver(() => handleResize());
    if (canvasRef.current && canvasRef.current.parentElement) {
      resizeObserver.observe(canvasRef.current.parentElement);
    }

    animId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
    };
  }, [level.gridWidth, level.gridHeight]);

  const spawnParticlesAt = (x: number, y: number, color: string, dir: string) => {
    const isMobile = typeof navigator !== 'undefined' && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    const freshParticles: Particle[] = [];
    
    let count = 6;
    if (particlePack === 'glitter') count = 12;
    else if (particlePack === 'supernova') count = 14;
    else if (particlePack === 'aurora') count = 4;
    else if (particlePack === 'hearts') count = 6;
    else if (particlePack === 'matrix') count = 8;
    else if (particlePack === 'gold_coins') count = 8;

    if (isMobile) {
      count = Math.max(2, Math.floor(count / 2)); // Halve particle counts on mobile to eliminate lagging
    }

    const angleMap = {
      UP: -Math.PI / 2,
      DOWN: Math.PI / 2,
      LEFT: Math.PI,
      RIGHT: 0,
    };

    const baseAngle = angleMap[dir as keyof typeof angleMap] || 0;

    for (let i = 0; i < count; i++) {
      let speed = 0.03 + Math.random() * 0.07;
      let spread = (Math.random() - 0.5) * 1.5;
      let angle = baseAngle + spread;
      let pColor = color;
      let rotation = 0;
      let vRotation = 0;
      let char = '';
      let shape = 'circle';
      let size = 0.07 + Math.random() * 0.11;

      // Customize physics / colors per particlePack ID
      if (particlePack === 'sparks') {
        pColor = '#f59e0b'; // Amber Sparkle
        shape = 'spark';
      } else if (particlePack === 'stars') {
        pColor = '#fcd34d'; // Tiny yellow star
        shape = 'star';
        rotation = Math.random() * 360;
        vRotation = (Math.random() - 0.5) * 8;
      } else if (particlePack === 'glitter') {
        pColor = `hsl(${Math.random() * 360}, 95%, 70%)`; // Rainbow HSL
        rotation = Math.random() * 360;
        vRotation = (Math.random() - 0.5) * 15;
      } else if (particlePack === 'supernova') {
        // Supernova expands radially fast
        angle = Math.random() * Math.PI * 2;
        speed = 0.06 + Math.random() * 0.12;
        pColor = i % 2 === 0 ? '#ec4899' : '#06b6d4'; // magenta + cyan
        shape = 'supernova';
        size = 0.05 + Math.random() * 0.09;
      } else if (particlePack === 'aurora') {
        // Broad glowing atmospheric wisps
        angle = baseAngle + (Math.random() - 0.5) * 0.6;
        speed = 0.01 + Math.random() * 0.03;
        pColor = i % 2 === 0 ? '#10b981' : '#34d399'; // Emerald-mint plasma glow
        shape = 'aurora';
        size = 0.3 + Math.random() * 0.3; // Very wide glow size
      } else if (particlePack === 'bubbles') {
        pColor = '#38bdf8'; // Crystal blue bubbles
        shape = 'bubble';
        size = 0.06 + Math.random() * 0.08;
        // bubbles float upward regardless of exit direction
        angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.0;
        speed = 0.02 + Math.random() * 0.04;
      } else if (particlePack === 'leaves') {
        pColor = i % 2 === 0 ? '#ea580c' : '#f59e0b'; // crimson & amber autumn leaves
        shape = 'leaf';
        rotation = Math.random() * 360;
        vRotation = (Math.random() - 0.5) * 6;
        size = 0.08 + Math.random() * 0.08;
      } else if (particlePack === 'snow') {
        pColor = '#e2e8f0'; // Crystalline snow
        shape = 'snow';
        rotation = Math.random() * 360;
        vRotation = (Math.random() - 0.5) * 4;
        size = 0.07 + Math.random() * 0.08;
      } else if (particlePack === 'cyber_pop') {
        pColor = i % 2 === 0 ? '#f43f5e' : '#a855f7'; // Cyberpunk neon pink/violet
        shape = 'pixel';
        size = 0.05 + Math.random() * 0.08;
      } else if (particlePack === 'pixie') {
        pColor = `hsl(47, 100%, ${70 + Math.random() * 25}%)`; // Golden glitter fairy dust
        shape = 'pixie';
        size = 0.04 + Math.random() * 0.06;
      } else if (particlePack === 'plasma_fire') {
        pColor = i % 2 === 0 ? '#ef4444' : '#f97316'; // Sun flaring orange/red
        shape = 'plasma';
        size = 0.12 + Math.random() * 0.12; // massive billowy plasma
      } else if (particlePack === 'hearts') {
        pColor = i % 2 === 0 ? '#ec4899' : '#f43f5e'; // lovely pink/rose hearts
        shape = 'heart';
        rotation = Math.random() * 30 - 15;
        vRotation = (Math.random() - 0.5) * 2;
        size = 0.09 + Math.random() * 0.09;
        // hearts drift upwards slightly
        angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.8;
        speed = 0.02 + Math.random() * 0.04;
      } else if (particlePack === 'matrix') {
        pColor = '#22c55e'; // Green matrix falling code
        shape = 'matrix';
        char = Math.random() > 0.5 ? '1' : '0';
        size = 0.12 + Math.random() * 0.08;
        // matrix code falls down
        angle = Math.PI / 2 + (Math.random() - 0.5) * 0.2; // straight down falling
        speed = 0.03 + Math.random() * 0.05;
      } else if (particlePack === 'gold_coins') {
        pColor = '#fbbf24'; // coin color
        shape = 'coin';
        rotation = Math.random() * 360;
        vRotation = (Math.random() - 0.5) * 10;
        size = 0.09 + Math.random() * 0.09;
      }

      freshParticles.push({
        id: Math.random().toString(),
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size,
        color: pColor,
        alpha: 1,
        rotation,
        vRotation,
        char,
        shape,
      });
    }

    const combined = [...particlesRef.current, ...freshParticles];
    const maxAllowed = isMobile ? 30 : 60;
    particlesRef.current = combined.slice(-maxAllowed);
  };

  // Undo last successful move
  const handleUndo = () => {
    if (moveHistory.length === 0) return;
    playSound('unlock', soundPack);
    const lastItem = moveHistory[moveHistory.length - 1];
    setArrows(lastItem.arrowsState);
    setOffsets({});
    setMoveHistory((prev) => prev.slice(0, -1));

    // Reset active combo states on undo so it doesn't spill over
    setComboCount(0);
    setComboVisible(false);

    // Call callback to deduct coins and revert stats
    if (onUndoMove) {
      onUndoMove(lastItem.addedCoins, lastItem.comboCount);
    }
  };

  // Check board clear status
  useEffect(() => {
    if (arrows.length === 0 && level.arrows.length > 0) {
      setIsCleared(true);
      playSound('win', soundPack);
      
      const timer = setTimeout(() => {
        onLevelComplete();
      }, 1500); // 1.5s transition for smooth dots fade out and centered level name display
      
      return () => clearTimeout(timer);
    }
  }, [arrows, level.arrows.length]);

  // Combo calculation and finishing handler
  useEffect(() => {
    if (animatingIds.size === 0) {
      // Clear loop protection activation history when board is fully stable
      activatedIdsRef.current.clear();

      if (comboCount > 0) {
        let bonusCoins = 0;
        let title = '';
        if (comboCount >= 15) {
          bonusCoins = comboCount * 5;
          title = language === 'ru' ? `🌟 БОЖЕСТВЕННОЕ КОМБО x${comboCount}! +${bonusCoins} 🪙` : `🌟 ABSOLUTE COMBO x${comboCount}! +${bonusCoins} 🪙`;
        } else if (comboCount >= 8) {
          bonusCoins = comboCount * 4;
          title = language === 'ru' ? `🔥 МЕГА КОМБО x${comboCount}! +${bonusCoins} 🪙` : `🔥 MEGA COMBO x${comboCount}! +${bonusCoins} 🪙`;
        } else if (comboCount >= 3) {
          bonusCoins = comboCount * 3;
          title = `${language === 'ru' ? 'Комбо-цепь' : 'Combo Chain'} x${comboCount}! +${bonusCoins} 🪙`;
        } else {
          // Generous x2 multiplier for small x1/x2 combos to keep things motivating, but without clutter overlays
          bonusCoins = comboCount * 2;
        }

        if (bonusCoins > 0) {
          if (comboCount >= 3) {
            setComboMessage(title);
            setComboVisible(true);
          }
          onMoveSuccess(bonusCoins, comboCount);
          playSound('unlock', soundPack);

          // Update the history item of the current move with the awarded stats
          const awardedCoins = bonusCoins;
          const awardedCombo = comboCount;
          setMoveHistory((prev) => {
            if (prev.length === 0) return prev;
            const updated = [...prev];
            const idx = updated.length - 1;
            updated[idx] = {
              ...updated[idx],
              addedCoins: awardedCoins,
              comboCount: awardedCombo,
            };
            return updated;
          });
          
          if (comboCount >= 3) {
            const timer = setTimeout(() => {
              setComboVisible(false);
              setComboCount(0);
            }, 2500);
            return () => clearTimeout(timer);
          } else {
            setComboCount(0);
          }
        } else {
          setComboCount(0);
        }
      }
    }
  }, [animatingIds, comboCount]);

  const getChainBlockersSequence = (startArrow: Arrow, currentArrows: Arrow[]): Arrow[] | null => {
    const sequence: Arrow[] = [startArrow];
    let curr = startArrow;
    while (curr) {
      const blockerInfo = findArrowBlocker(curr.id, curr.direction, currentArrows, level.obstacles);
      if (!blockerInfo) break;
      
      const blockerArrow = currentArrows.find(a => a.id === blockerInfo.blockedByArrowId);
      if (!blockerArrow) break;
      
      if (sequence.some(a => a.id === blockerArrow.id)) {
        return null; // Deadlock/cycle loop
      }
      sequence.push(blockerArrow);
      curr = blockerArrow;
    }
    return sequence;
  };

  const slideArrowDirectly = (
    arrow: Arrow, 
    slideDir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT', 
    onFinish?: () => void,
    customTrackPoints?: Vector2D[]
  ) => {
    if (animatingIds.has(arrow.id)) return;

    activatedIdsRef.current.add(arrow.id);
    playSound('slide', soundPack);

    // Track combo increment
    setComboCount((prev) => {
      const next = prev + 1;
      if (next >= 3) {
        setShakeActive(true);
        setTimeout(() => setShakeActive(false), 300);
      }
      return next;
    });

    setAnimatingIds((prev) => {
      const updated = new Set(prev);
      updated.add(arrow.id);
      return updated;
    });

    // Record history
    setMoveHistory((prev) => {
      const newItem: MoveHistoryItem = {
        arrowsState: JSON.parse(JSON.stringify(arrows)),
        addedCoins: 0,
        comboCount: 0,
      };
      const nextHist = [...prev, newItem];
      if (nextHist.length > 3) {
        return nextHist.slice(nextHist.length - 3);
      }
      return nextHist;
    });

    // Prepare track
    let trackPoints = customTrackPoints;
    if (!trackPoints) {
      const dirVector = getDirectionVector(slideDir);
      const headPt = arrow.points[arrow.points.length - 1];
      const exitPoint = {
        x: headPt.x + dirVector.x * 40,
        y: headPt.y + dirVector.y * 40,
      };
      trackPoints = [...arrow.points, exitPoint];
    } else {
      setCustomTracks((prev) => ({
        ...prev,
        [arrow.id]: { points: trackPoints!, exitDir: slideDir }
      }));
    }

    // Cumulative distances
    const cumDist: number[] = [0];
    let totalTrackLength = 0;
    for (let i = 0; i < trackPoints.length - 1; i++) {
      const d = getPointDist(trackPoints[i], trackPoints[i + 1]);
      totalTrackLength += d;
      cumDist.push(totalTrackLength);
    }

    const startTime = performance.now();
    // Keep exact speeds coordinated for combo leaders and followers
    const CONSTANT_SPEED = 0.03333; // grid units per millisecond
    const duration = totalTrackLength / CONSTANT_SPEED;

    const headPt = arrow.points[arrow.points.length - 1];
    let themeColor = '#ff2a5f'; 

    const animSlide = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / duration);
      // Use linear progress for perfect sub-pixel spacing along complex tracks
      const progress = ratio * totalTrackLength;

      setSlideProgresses((prev) => ({
        ...prev,
        [arrow.id]: progress,
      }));

      if (ratio < 1) {
        requestAnimationFrame(animSlide);
      } else {
        // Fade out
        setSlideProgresses((prev) => ({
          ...prev,
          [arrow.id]: totalTrackLength,
        }));
        
        setTimeout(() => {
          setArrows((prev) => prev.filter((a) => a.id !== arrow.id));
          setSlideProgresses((prev) => {
            const next = { ...prev };
            delete next[arrow.id];
            return next;
          });
          setAnimatingIds((prev) => {
            const updated = new Set(prev);
            updated.delete(arrow.id);
            return updated;
          });
          setSlideDirections((prev) => {
            const next = { ...prev };
            delete next[arrow.id];
            return next;
          });
          setCustomTracks((prev) => {
            const next = { ...prev };
            delete next[arrow.id];
            return next;
          });

          onMoveSuccess();
          if (onFinish) onFinish();
        }, 100);
      }
    };

    const px = headPt.x + 0.5;
    const py = headPt.y + 0.5;
    spawnParticlesAt(px, py, themeColor, slideDir);

    requestAnimationFrame(animSlide);
  };

  const startChainReactionGroupPlay = (sequence: Arrow[]) => {
    // Reversed sequence goes from leader (A1) to tapped arrow (An)
    const ordered = [...sequence].reverse();
    const leader = ordered[0];
    const masterDir = leader.direction;

    const masterDirVector = getDirectionVector(masterDir);
    const headPt = leader.points[leader.points.length - 1];
    const exitPt = {
      x: headPt.x + masterDirVector.x * 40,
      y: headPt.y + masterDirVector.y * 40,
    };

    const tracks: Record<string, Vector2D[]> = {};
    const cleanConcat = (pts1: Vector2D[], pts2: Vector2D[]): Vector2D[] => {
      const result = [...pts1];
      for (const pt of pts2) {
        if (result.length > 0) {
          const last = result[result.length - 1];
          if (Math.abs(last.x - pt.x) < 0.01 && Math.abs(last.y - pt.y) < 0.01) {
            continue;
          }
        }
        result.push(pt);
      }
      return result;
    };

    const getFollowerTrack = (followerPoints: Vector2D[], parentTrack: Vector2D[]): Vector2D[] => {
      const headPt = followerPoints[followerPoints.length - 1];
      let closestIdx = 0;
      let minDistance = Infinity;
      for (let j = 0; j < parentTrack.length; j++) {
        const dx = parentTrack[j].x - headPt.x;
        const dy = parentTrack[j].y - headPt.y;
        let dist = Math.sqrt(dx * dx + dy * dy);
        // Add robust priority to orthogonal alignments to prevent diagonal drifting segment selection
        if (Math.abs(dx) > 0.01 && Math.abs(dy) > 0.01) {
          dist += 10.0;
        }
        if (dist < minDistance) {
          minDistance = dist;
          closestIdx = j;
        }
      }
      
      const targetPt = parentTrack[closestIdx];
      const parentRemainder = parentTrack.slice(closestIdx);
      const dx = targetPt.x - headPt.x;
      const dy = targetPt.y - headPt.y;

      // Force strictly orthogonal transitions in custom tracks
      if (Math.abs(dx) > 0.01 && Math.abs(dy) > 0.01) {
        let bridgePt: Vector2D;
        if (followerPoints.length >= 2) {
          const prevPt = followerPoints[followerPoints.length - 2];
          const isLastSegmentHorizontal = Math.abs(headPt.y - prevPt.y) < 0.01;
          if (isLastSegmentHorizontal) {
            bridgePt = { x: targetPt.x, y: headPt.y };
          } else {
            bridgePt = { x: headPt.x, y: targetPt.y };
          }
        } else {
          bridgePt = { x: targetPt.x, y: headPt.y };
        }
        return cleanConcat(followerPoints, [bridgePt, ...parentRemainder]);
      }
      
      return cleanConcat(followerPoints, parentRemainder);
    };

    // Leader track
    tracks[leader.id] = cleanConcat(leader.points, [exitPt]);

    // Followers track construction
    for (let i = 1; i < ordered.length; i++) {
      const follower = ordered[i];
      const parentTrack = tracks[ordered[i - 1].id];
      tracks[follower.id] = getFollowerTrack(follower.points, parentTrack);
    }

    const nextDirs = { ...slideDirections };
    ordered.forEach((a) => {
      nextDirs[a.id] = a.direction;
    });
    setSlideDirections(nextDirs);

    // Simultaneously trigger all arrows to slide elegantly with zero-drift synchronization!
    ordered.forEach((arrow) => {
      slideArrowDirectly(arrow, arrow.direction, undefined, tracks[arrow.id]);
    });
  };

  const startArrowSlide = (arrow: Arrow) => {
    if (animatingIds.has(arrow.id) || activatedIdsRef.current.has(arrow.id)) return;

    // Sync guard activation state to prevent parallel/recurse triggering
    activatedIdsRef.current.add(arrow.id);

    // Normal slide logic
    const activePlayArrows = arrows.filter((a) => !animatingIds.has(a.id) || collidingIds.has(a.id));
    const blocker = findArrowBlocker(arrow.id, arrow.direction, activePlayArrows, level.obstacles);

    if (blocker) {
      activatedIdsRef.current.delete(arrow.id);
      handleBlockCollision(arrow, blocker);
    } else {
      // CLEAR! Smooth slide and fade off-screen
      playSound('slide', soundPack);
      
      // If a chain arrow slides, or a chain reaction is actively running, track combo
      if (arrow.type === 'chain' || comboCount > 0) {
        setComboCount((prev) => {
          const next = prev + 1;
          if (next >= 3) {
            setShakeActive(true);
            setTimeout(() => setShakeActive(false), 300);
          }
          return next;
        });
      }

      setAnimatingIds((prev) => {
        const updated = new Set(prev);
        updated.add(arrow.id);
        return updated;
      });

      // Record history (capped to maximum of 3 undoable moves)
      setMoveHistory((prev) => {
        const newItem: MoveHistoryItem = {
          arrowsState: JSON.parse(JSON.stringify(arrows)),
          addedCoins: 0,
          comboCount: 0,
        };
        const nextHist = [...prev, newItem];
        if (nextHist.length > 3) {
          return nextHist.slice(nextHist.length - 3);
        }
        return nextHist;
      });

      const dirVector = getDirectionVector(arrow.direction);
      const startTime = performance.now();
      const duration = 800; // Standardized and slightly slower for all arrows
      const totalDist = 20; // Ensure it leaves the screen completely

      const headPt = arrow.points[arrow.points.length - 1];
      
      // Theme arrow color with custom overrides
      let themeColor = arrow.type === 'chain' ? '#ff2a5f' : getThemeArrowColor(theme, arrow.direction);
      if (theme === 'classic' && skin === 'default' && arrow.type !== 'chain') {
        themeColor = '#121212';
      }

      const animSlide = (now: number) => {
        const elapsed = now - startTime;
        const ratio = Math.min(1, elapsed / duration);
        // Softer Ease-In: smoother start, then constant movement
        const easeRatio = ratio * ratio;
        const progress = easeRatio * totalDist;

        setSlideProgresses((prev) => ({
          ...prev,
          [arrow.id]: progress,
        }));

        // While sliding, if this is a chain arrow, check if its head touches any other chain arrow
        if (arrow.type === 'chain') {
          const currentHeadX = headPt.x + dirVector.x * progress;
          const currentHeadY = headPt.y + dirVector.y * progress;

          // Check for touching another arrow in its physical path
          arrows.forEach((other) => {
            if (other.id !== arrow.id && !animatingIds.has(other.id) && !activatedIdsRef.current.has(other.id)) {
              other.points.forEach((pt) => {
                const dx = pt.x - currentHeadX;
                const dy = pt.y - currentHeadY;
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist < 0.40) {
                  // Touch! Trigger it deterministically if its chain can exit
                  const sequence = getChainBlockersSequence(other, arrows);
                  if (sequence && sequence.length > 1) {
                    startChainReactionGroupPlay(sequence);
                  } else if (sequence && sequence.length === 1) {
                    startArrowSlide(other);
                  }
                }
              });
            }
          });
        }

        if (ratio < 1) {
          requestAnimationFrame(animSlide);
        } else {
          // Fade out before removal
          setSlideProgresses((prev) => ({
            ...prev,
            [arrow.id]: totalDist,
          }));
          
          setTimeout(() => {
            setArrows((prev) => prev.filter((a) => a.id !== arrow.id));
            setSlideProgresses((prev) => {
              const next = { ...prev };
              delete next[arrow.id];
              return next;
            });
            setAnimatingIds((prev) => {
              const updated = new Set(prev);
              updated.delete(arrow.id);
              return updated;
            });
  
            onMoveSuccess();
          }, 150); // Small fade buffer
        }
      };

      const px = headPt.x + 0.5;
      const py = headPt.y + 0.5;
      spawnParticlesAt(px, py, themeColor, arrow.direction);

      requestAnimationFrame(animSlide);
    }
  };

  const handleArrowTap = (arrow: Arrow) => {
    if (animatingIds.has(arrow.id)) return;
    if (pointerRef.current.hasDragged) return;

    if (showGuides) {
      setShowGuides(false);
    }

    setBlockedArrowId(null);
    setLastTappedArrowId(arrow.id);

    if (arrow.type === 'chain') {
      const sequence = getChainBlockersSequence(arrow, arrows);
      
      // If we clicked an arrow in a chain, we only trigger it and the arrows
      // that are 'blocked' by it (the ones in front, which are the earlier ones),
      // effectively making the clicked one the 'end' of the reaction chain
      // that moves the front part of the arrow line.
      if (sequence && sequence.length > 1) {
        startChainReactionGroupPlay(sequence);
        return;
      }
    }

    startArrowSlide(arrow);
  };

  const handleBlockCollision = (arrow: Arrow, blocker: CollisionResult) => {
    let hitTriggered = false;

    setBlockedArrowId(arrow.id);

    setCollisionData((prev) => ({
      ...prev,
      [arrow.id]: { distance: blocker.distance },
    }));

    setAnimatingIds((prev) => {
      const updated = new Set(prev);
      updated.add(arrow.id);
      return updated;
    });
    setCollidingIds((prev) => {
      const updated = new Set(prev);
      updated.add(arrow.id);
      return updated;
    });

    const startTime = performance.now();
    const duration = 400; // ms snappy duration for crash slide & backup

    const animBounce = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / duration);
      
      let progress = 0;

      // 1. Slide and Crash forward stage (0% to 35% of duration)
      if (ratio <= 0.35) {
        const forwardRatio = ratio / 0.35;
        // Ease-In to crash point
        progress = (forwardRatio * forwardRatio) * blocker.distance;
      } 
      // 2. Bounce back retreat stage (35% to 100% of duration)
      else {
        const retreatRatio = (ratio - 0.35) / 0.65;
        
        // Triggers once exactly on transition impact frame!
        if (!hitTriggered) {
          hitTriggered = true;
          
          playSound('hit', soundPack);
          triggerHaptic();
          onMoveFailure(); // Subtracts 1 life/heart
          
          // Spawn collision spark particles precisely on impact coordinates
          const headPt = arrow.points[arrow.points.length - 1];
          const dirVec = getDirectionVector(arrow.direction);
          const colX = headPt.x + dirVec.x * blocker.distance + 0.5;
          const colY = headPt.y + dirVec.y * blocker.distance + 0.5;
          spawnParticlesAt(colX, colY, '#f43f5e', arrow.direction);
        }

        // Return smoothly from collision point to starting spot (0)
        // Cosine ease-out for a bouncy rubber-band recoil feel!
        const easeOutRetreat = Math.sin((1 - retreatRatio) * Math.PI / 2);
        progress = easeOutRetreat * blocker.distance;
      }

      setSlideProgresses((prev) => ({
        ...prev,
        [arrow.id]: progress,
      }));

      if (ratio < 1) {
        requestAnimationFrame(animBounce);
      } else {
        setSlideProgresses((prev) => {
          const next = { ...prev };
          delete next[arrow.id];
          return next;
        });
        setAnimatingIds((prev) => {
          const updated = new Set(prev);
          updated.delete(arrow.id);
          return updated;
        });
        setCollidingIds((prev) => {
          const updated = new Set(prev);
          updated.delete(arrow.id);
          return updated;
        });
        setCollisionData((prev) => {
          const next = { ...prev };
          delete next[arrow.id];
          return next;
        });
      }
    };

    requestAnimationFrame(animBounce);
  };

  const getDirectionVector = (dir: string): Vector2D => {
    switch (dir) {
      case 'UP': return { x: 0, y: -1 };
      case 'DOWN': return { x: 0, y: 1 };
      case 'LEFT': return { x: -1, y: 0 };
      case 'RIGHT': return { x: 1, y: 0 };
    }
    return { x: 0, y: 0 };
  };

  const aspectW = level.gridWidth + 2 * GID_PADDING;
  const aspectH = level.gridHeight + 2 * GID_PADDING;
  const boardRatio = aspectW / aspectH;

  const getTutorialInfo = () => {
    const isRu = language === 'ru';
    const isEndless = level.id > 100000;
    const displayId = isEndless ? (level.id - 100000) : level.id;

    if (displayId > 5) return null;
    
    switch (displayId) {
      case 1: {
        const hasB = arrows.some(a => a.id === 'L1_B');
        if (hasB) {
          return {
            title: isRu ? 'ШАГ 1 ИЗ 2' : 'STEP 1 OF 2',
            text: isRu 
              ? 'Нажмите на подсвеченную стрелку ВПРАВО.' 
              : 'Tap the highlighted RIGHT arrow.',
            highlightId: 'L1_B'
          };
        } else {
          return {
            title: isRu ? 'ШАГ 2 ИЗ 2' : 'STEP 2 OF 2',
            text: isRu 
              ? 'Теперь нажмите на стрелку ВВЕРХ.' 
              : 'Now tap the UP arrow.',
            highlightId: 'L1_A'
          };
        }
      }
      case 2: {
        const hasC = arrows.some(a => a.id === 'L2_C');
        const hasB = arrows.some(a => a.id === 'L2_B');
        if (hasC) {
          return {
            title: isRu ? 'ШАГ 1 ИЗ 3' : 'STEP 1 OF 3',
            text: isRu 
              ? 'Они блокируют друг друга. Сдвиньте ВНИЗ.' 
              : 'They block each other. Slide DOWN.',
            highlightId: 'L2_C'
          };
        } else if (hasB) {
          return {
            title: isRu ? 'ШАГ 2 ИЗ 3' : 'STEP 2 OF 3',
            text: isRu 
              ? 'Теперь нажмите на стрелку ВЛЕВО.' 
              : 'Now tap the LEFT arrow.',
            highlightId: 'L2_B'
          };
        } else {
          return {
            title: isRu ? 'ШАГ 3 ИЗ 3' : 'STEP 3 OF 3',
            text: isRu 
              ? 'Запустите последнюю стрелку ВВЕРХ.' 
              : 'Launch the last UP arrow.',
            highlightId: 'L2_A'
          };
        }
      }
      case 3: {
        const hasC = arrows.some(a => a.id === 'L3_C');
        const hasB = arrows.some(a => a.id === 'L3_B');
        if (!hasUserInteractedWithCamera) {
          if (!hasZoomedIn) {
            return {
              title: isRu ? 'КАМЕРА: УВЕЛИЧЕНИЕ' : 'CAMERA: ZOOM IN',
              text: isRu 
                ? 'Разведите два пальца, чтобы приблизить игровое поле.' 
                : 'Spread two fingers to zoom in on the game board.',
              highlightId: null,
              showZoomDemo: true,
              zoomType: 'in'
            };
          } else {
            return {
              title: isRu ? 'КАМЕРА: ОТДАЛЕНИЕ' : 'CAMERA: ZOOM OUT',
              text: isRu 
                ? 'Теперь сведите пальцы, чтобы отдалить игровое поле.' 
                : 'Now pinch your fingers to zoom out the game board.',
              highlightId: null,
              showZoomDemo: true,
              zoomType: 'out'
            };
          }
        } else if (hasC) {
          return {
            title: isRu ? 'ШАГ 1 ИЗ 3' : 'STEP 1 OF 3',
            text: isRu 
              ? 'Нажмите на свободную стрелку ВПРАВО.' 
              : 'Tap the free RIGHT arrow.',
            highlightId: 'L3_C',
            showZoomDemo: false
          };
        } else if (hasB) {
          return {
            title: isRu ? 'ШАГ 2 ИЗ 3' : 'STEP 2 OF 3',
            text: isRu 
              ? 'Сдвиньте стрелку ВНИЗ.' 
              : 'Slide the DOWN arrow.',
            highlightId: 'L3_B',
            showZoomDemo: false
          };
        } else {
          return {
            title: isRu ? 'ШАГ 3 ИЗ 3' : 'STEP 3 OF 3',
            text: isRu 
              ? 'Запустите последнюю стрелку ВЛЕВО.' 
              : 'Launch the last LEFT arrow.',
            highlightId: 'L3_A',
            showZoomDemo: false
          };
        }
      }
      case 4: {
        const hasAny = arrows.some(a => a.id === 'L4_A' || a.id === 'L4_B' || a.id === 'L4_C' || a.id === 'L4_D');
        if (hasAny) {
          return {
            title: isRu ? 'ЦЕПОЧКА КОМБО' : 'COMBO CHAIN',
            text: isRu 
              ? 'Нажмите на любую стрелку из цепочки, чтобы запустить КОМБО-эффект!' 
              : 'Tap any arrow in the chain to trigger a COMBO chain reaction!',
            highlightId: 'L4_D'
          };
        }
        return null;
      }
      case 5: {
        const hasC = arrows.some(a => a.id === 'L5_C');
        const hasB = arrows.some(a => a.id === 'L5_B');
        if (hasC) {
          return {
            title: isRu ? 'ШАГ 1 ИЗ 3' : 'STEP 1 OF 3',
            text: isRu 
              ? 'Спланируйте порядок ходов. Запустите сначала свободную стрелку ВНИЗ!' 
              : 'Plan the sequence of moves. Start with the free DOWN arrow!',
            highlightId: 'L5_C'
          };
        } else if (hasB) {
          return {
            title: isRu ? 'ШАГ 2 ИЗ 3' : 'STEP 2 OF 3',
            text: isRu 
              ? 'Отлично! Теперь освободите вторую стрелку ВПРАВО.' 
              : 'Great job! Now slide the unblocked RIGHT arrow.',
            highlightId: 'L5_B'
          };
        } else {
          return {
            title: isRu ? 'ШАГ 3 ИЗ 3' : 'STEP 3 OF 3',
            text: isRu 
              ? 'И наконец запустите последнюю стрелку ВВЕРХ!' 
              : 'And finally launch the last UP arrow!',
            highlightId: 'L5_A'
          };
        }
      }
      default:
        return null;
    }
  };

  const tutorialInfo = getTutorialInfo();

  return (
    <div className="flex-1 flex flex-col items-center justify-center w-full max-w-lg md:max-w-2xl mx-auto select-none transition-all duration-300 min-h-[280px]">
      {/* Game board viewport frame */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        style={{
          width: '100%',
          height: '100%',
          flex: '1 1 auto',
          minHeight: '280px',
          maxHeight: 'min(76vh, 670px)',
        }}
        className={`relative w-full mx-auto overflow-hidden cursor-grab active:cursor-grabbing touch-none select-none transition-all duration-300 ${shakeActive ? 'animate-shake' : ''} ${getThemeBackground(theme)} ${uiStyleClass || 'rounded-2xl border border-slate-200 bg-transparent'}`}
      >

        {/* GPU-Accelerated Zoomable and Pannable Board Layer */}
        <div
          ref={zoomLayerRef}
          style={{
            transform: `translate(${panRef.current.x}px, ${panRef.current.y}px) scale(${zoomRef.current})`,
            transformOrigin: '0 0',
            width: '100%',
            height: '100%',
            position: 'absolute',
            top: 0,
            left: 0,
            transition: isTracking ? 'none' : 'transform 0.3s cubic-bezier(0.25, 1, 0.5, 1)',
          }}
          className="absolute inset-0 select-none"
        >
          {/* High-performance canvas overlays for game graphics */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none z-20"
            style={{ mixBlendMode: 'screen' }}
          />

          {/* Vector SVG Grid for drawing arrows */}
          <svg
            id="arrow-grid-svg"
            viewBox={`-${GID_PADDING} -${GID_PADDING} ${level.gridWidth + 2 * GID_PADDING} ${level.gridHeight + 2 * GID_PADDING}`}
            className="absolute inset-0 w-full h-full overflow-visible z-10"
          >

          {/* Subtle grid background */}
          <g>
            <style dangerouslySetInnerHTML={{ __html: `
              @keyframes dotClearFadeDark {
                0% {
                  opacity: 0.50;
                }
                30% {
                  opacity: 0.95;
                }
                100% {
                  opacity: 0;
                }
              }
              @keyframes dotClearFadeLight {
                0% {
                  opacity: 0.35;
                }
                30% {
                  opacity: 0.85;
                }
                100% {
                  opacity: 0;
                }
              }
            `}} />

            {/* Dots background - with a smooth container-wide opacity transition for level clearance */}
            <g style={{
              opacity: isCleared ? 0 : 1,
              transition: 'opacity 0.6s cubic-bezier(0.25, 1, 0.5, 1)',
            }}>
              {bgDotsJSX}
            </g>

            {/* Static obstacles layer */}
            {obstaclesJSX}
            
            {/* Existing lines grid */}
            {gridLinesJSX}
          </g>

          {/* Render individual arrows */}
          {arrows.map((arrow) => {
            const isAnimating = animatingIds.has(arrow.id);
            const isHint = hintArrowId === arrow.id;
            const progress = slideProgresses[arrow.id] || 0;
            const isColliding = collidingIds.has(arrow.id);
            const tutInfo = getTutorialInfo();
            const isTutHighlight = tutInfo && tutInfo.highlightId === arrow.id;

            return (
              <SingleArrow
                key={arrow.id}
                arrow={arrow}
                isAnimating={isAnimating}
                isHint={isHint}
                progress={progress}
                isColliding={isColliding}
                customTrack={customTracks[arrow.id]}
                slideDirection={slideDirections[arrow.id]}
                collisionDataVal={collisionData[arrow.id]}
                theme={theme}
                skin={skin}
                isBgLight={isBgLight ?? false}
                backgroundId={backgroundId}
                isOptimizedState={isTracking || animatingIds.size > 0}
                blockedArrowId={blockedArrowId}
                lastTappedArrowId={lastTappedArrowId}
                isTutHighlight={!!isTutHighlight}
                onTap={handleArrowTap}
                gridWidth={level.gridWidth}
                gridHeight={level.gridHeight}
                levelId={level.id}
              />
            );
          })}

          {/* direction guides HUD lines underneath arrows */}
          {showGuides && !isTracking && arrows.map((arrow) => {
            const hx = arrow.points[arrow.points.length - 1].x + 0.5;
            const hy = arrow.points[arrow.points.length - 1].y + 0.5;

            const activePlayArrows = arrows.filter((a) => !animatingIds.has(a.id) || collidingIds.has(a.id));
            const blocker = findArrowBlocker(arrow.id, arrow.direction, activePlayArrows, level.obstacles);
            const dirVec = getDirectionVector(arrow.direction);

            let gx = hx;
            let gy = hy;
            let isBlocked = false;

            if (blocker) {
              isBlocked = true;
              gx = hx + dirVec.x * blocker.distance;
              gy = hy + dirVec.y * blocker.distance;
            } else {
              if (arrow.direction === 'UP') gy = 0;
              else if (arrow.direction === 'DOWN') gy = level.gridHeight;
              else if (arrow.direction === 'LEFT') gx = 0;
              else if (arrow.direction === 'RIGHT') gx = level.gridWidth;
            }

            let gxExtended = gx;
            let gyExtended = gy;
            if (!isBlocked) {
              if (arrow.direction === 'UP') gyExtended = -120;
              else if (arrow.direction === 'DOWN') gyExtended = level.gridHeight + 120;
              else if (arrow.direction === 'LEFT') gxExtended = -120;
              else if (arrow.direction === 'RIGHT') gxExtended = level.gridWidth + 120;
            }

            // Thicker, uniform, highly visible adaptive path color
            const guideColor = isBgLight ? '#1d4ed8' : '#38bdf8';
            const guideOpacity = isBgLight ? 0.35 : 0.55;

            return (
              <g key={`guide-group-${arrow.id}`} className="pointer-events-none">
                {/* Ray line */}
                <line
                  x1={hx}
                  y1={hy}
                  x2={gxExtended}
                  y2={gyExtended}
                  stroke={guideColor}
                  strokeWidth="0.12"
                  className="transition-all duration-300"
                  style={{ opacity: guideOpacity }}
                />

                {/* Visual anchor elements at ray endpoints */}
                {isBlocked ? (
                  // Blocker target: draw a delicate stop-ring where collision is triggered
                  <circle
                    cx={gx}
                    cy={gy}
                    r="0.05"
                    fill="none"
                    stroke={guideColor}
                    strokeWidth="0.015"
                    className="opacity-70 animate-pulse"
                  />
                ) : (
                  // Clear target: draw a tiny subtle guide chevron pointing off-board
                  <polygon
                    points={
                      arrow.direction === 'UP' ? `${gx},${gy+0.05} ${gx-0.05},${gy+0.12} ${gx+0.05},${gy+0.12}` :
                      arrow.direction === 'DOWN' ? `${gx},${gy-0.05} ${gx-0.05},${gy-0.12} ${gx+0.05},${gy-0.12}` :
                      arrow.direction === 'LEFT' ? `${gx+0.05},${gy} ${gx+0.12},${gy-0.05} ${gx+0.12},${gy+0.05}` :
                      `${gx-0.05},${gy} ${gx-0.12},${gy-0.05} ${gx-0.12},${gy+0.05}`
                    }
                    fill={guideColor}
                    className="opacity-60"
                  />
                )}
              </g>
            );
          })}

          {/* The visual particle layers are now offloaded entirely to high-performance Canvas rendering */}
          </svg>
        </div> {/* End of Zoom & Pan Inner Layer */}

        {/* Pinch-to-Zoom Animated Demo Overlay */}
        {tutorialInfo && (tutorialInfo as any).showZoomDemo && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-transparent pointer-events-none select-none">
            <style dangerouslySetInnerHTML={{__html: `
              @keyframes pinch-finger-1-out {
                0% { transform: translate(-15px, -15px); opacity: 0.1; }
                20% { opacity: 0.95; }
                80% { transform: translate(-55px, -55px); opacity: 0.95; }
                100% { transform: translate(-55px, -55px); opacity: 0; }
              }
              @keyframes pinch-finger-2-out {
                0% { transform: translate(15px, 15px); opacity: 0.1; }
                20% { opacity: 0.95; }
                80% { transform: translate(55px, 55px); opacity: 0.95; }
                100% { transform: translate(55px, 55px); opacity: 0; }
              }
              @keyframes pinch-finger-1-in {
                0% { transform: translate(-55px, -55px); opacity: 0.1; }
                20% { opacity: 0.95; }
                80% { transform: translate(-15px, -15px); opacity: 0.95; }
                100% { transform: translate(-15px, -15px); opacity: 0; }
              }
              @keyframes pinch-finger-2-in {
                0% { transform: translate(55px, 55px); opacity: 0.1; }
                20% { opacity: 0.95; }
                80% { transform: translate(15px, 15px); opacity: 0.95; }
                100% { transform: translate(15px, 15px); opacity: 0; }
              }
              @keyframes pulse-ring {
                0% { transform: scale(0.9); opacity: 0.3; }
                50% { transform: scale(1.1); opacity: 0.6; }
                100% { transform: scale(0.9); opacity: 0.3; }
              }
              .animate-finger-1 {
                animation: ${(tutorialInfo as any).zoomType === 'out' ? 'pinch-finger-1-in' : 'pinch-finger-1-out'} 2.0s cubic-bezier(0.25, 1, 0.5, 1) infinite;
              }
              .animate-finger-2 {
                animation: ${(tutorialInfo as any).zoomType === 'out' ? 'pinch-finger-2-in' : 'pinch-finger-2-out'} 2.0s cubic-bezier(0.25, 1, 0.5, 1) infinite;
              }
              .animate-pulse-ring {
                animation: pulse-ring 1.8s ease-in-out infinite;
              }
            `}} />
            
            {/* Overlay Icon Container */}
            <div className="relative w-40 h-40 flex items-center justify-center">
              {/* Central connection expand line */}
              <div className="absolute w-[80px] h-[80px] rounded-full animate-pulse-ring" style={{ border: '2px dashed rgba(245,158,11,0.5)' }} />
              
              {/* Drag instruction arrows */}
              <svg className="absolute inset-0 w-full h-full text-amber-500 opacity-80" viewBox="0 0 100 100">
                {(tutorialInfo as any).zoomType === 'out' ? (
                  <>
                    <path d="M 28,28 L 44,44" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3,3" />
                    <path d="M 72,72 L 56,56" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3,3" />
                    {/* Arrowheads pointing inward */}
                    <polygon points="44,44 37,44 44,37" fill="currentColor" />
                    <polygon points="56,56 63,56 56,63" fill="currentColor" />
                  </>
                ) : (
                  <>
                    <path d="M 44,44 L 28,28" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3,3" />
                    <path d="M 56,56 L 72,72" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3,3" />
                    {/* Arrowheads pointing outward */}
                    <polygon points="28,28 35,28 28,35" fill="currentColor" />
                    <polygon points="72,72 65,72 72,65" fill="currentColor" />
                  </>
                )}
              </svg>

              {/* Simulated Finger 1 */}
              <div className="absolute top-1/2 left-1/2 -mt-5 -ml-5 w-10 h-10 rounded-full border-2 border-amber-400 bg-amber-500/25 shadow-lg shadow-amber-500/50 backdrop-blur-[1px] animate-finger-1 flex items-center justify-center">
                <div className="w-3.5 h-3.5 rounded-full bg-amber-400 shadow-inner" />
              </div>

              {/* Simulated Finger 2 */}
              <div className="absolute top-1/2 left-1/2 -mt-5 -ml-5 w-10 h-10 rounded-full border-2 border-amber-400 bg-amber-500/25 shadow-lg shadow-amber-500/50 backdrop-blur-[1px] animate-finger-2 flex items-center justify-center">
                <div className="w-3.5 h-3.5 rounded-full bg-amber-400 shadow-inner" />
              </div>
            </div>

            {/* Gesture text label */}
            <div className="mt-1 bg-amber-500/90 backdrop-blur-sm text-slate-950 text-[10px] sm:text-xs font-bold px-3 py-1.5 rounded-full tracking-wider uppercase shadow-md flex items-center gap-1.5 animate-bounce">
              <span className="flex w-2 h-2 rounded-full bg-slate-950 animate-ping" />
              {(tutorialInfo as any).zoomType === 'out' 
                ? (language === 'ru' ? 'Сведите два пальца!' : 'PINCH TWO FINGERS!') 
                : (language === 'ru' ? 'Разведите два пальца!' : 'SPREAD TWO FINGERS!')}
            </div>
          </div>
        )}

        {/* Tutorial Floating Overlay HUD Card */}
        {tutorialInfo && (
          <div className="absolute top-2 left-2 right-2 z-40 animate-fade-in pointer-events-none select-none">
            <div className={`p-3 rounded-xl border shadow-md backdrop-blur-md ${
              isBgLight 
                ? 'bg-amber-500/10 border-amber-500/20 text-slate-900' 
                : 'bg-amber-500/15 border-amber-500/30 text-amber-100'
            }`}>
              <div className="flex items-center gap-1.5 mb-1">
                <span className="flex-shrink-0 w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                <h4 className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider ${
                  isBgLight ? 'text-amber-600' : 'text-amber-400'
                }`}>
                  {tutorialInfo.title}
                </h4>
              </div>
              <p className={`text-[11px] sm:text-[13px] leading-relaxed font-semibold ${
                isBgLight ? 'text-slate-800' : 'text-slate-200'
              }`}>
                {tutorialInfo.text}
              </p>
            </div>
          </div>
        )}



        {/* Live Active Chain Combo Counter in Corner */}
        {comboCount >= 2 && !comboVisible && (
          <div className="absolute top-4 right-4 z-40 bg-slate-950/85 md:bg-slate-950/90 border border-emerald-500/35 px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-md pointer-events-none select-none scroll-m-1 transition-all">
            <span className="animate-ping w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
            <span className="text-[10px] sm:text-xs font-extrabold uppercase text-emerald-400 tracking-widest">
              Combo x{comboCount}
            </span>
          </div>
        )}

        {/* Combo HUD Overlay - Small, lightweight, top-center notification */}
        {comboVisible && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 pointer-events-none select-none transition-all duration-300">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-950/90 border border-emerald-500/30 rounded-full shadow-lg backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold text-white tracking-wide">
                {comboMessage}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Board Utility Buttons (Hint, Guides & Reset) */}
      <div className="grid grid-cols-3 w-full mt-4 px-1 gap-2">
        {/* Undo Move */}
        <button
          id="btn-undo-move"
          onClick={handleUndo}
          disabled={moveHistory.length === 0}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 h-[58px] xs:h-[64px] sm:h-11 w-full rounded-xl text-center text-[9px] xs:text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider border shadow-sm transition active:scale-95 ${
            uiStyleId === 'ui_neumorph'
              ? moveHistory.length > 0
                ? 'bg-[#e2e8f0] text-slate-800 shadow-[2px_2px_4px_#cbd5e1,-2px_-2px_4px_#ffffff] hover:shadow-[inset_1px_1px_3px_#cbd5e1,inset_-1px_-1px_3px_#ffffff] border-slate-150/40 text-slate-800'
                : 'bg-[#e2e8f0]/40 text-slate-400 [box-shadow:inset_1.5px_1.5px_3.5px_#cbd5e1,inset_-1.5px_-1.5px_3.5px_#ffffff] border-transparent cursor-not-allowed'
              : moveHistory.length > 0
                ? isBgLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                  : 'bg-white/10 hover:bg-white/15 border-white/15 hover:border-white/20 text-white'
                : isBgLight
                  ? 'bg-slate-50 text-slate-400 border-slate-100 cursor-not-allowed'
                  : 'bg-white/5 text-white/30 border-transparent cursor-not-allowed'
          }`}
        >
          <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 transition-transform ml-1 sm:ml-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
          </svg>
          <span className="whitespace-normal leading-tight text-center px-0.5">{t('btnUndo', language)}</span>
        </button>

        {/* Direction Toggle */}
        <button
          id="btn-direction-toggle"
          onClick={() => {
            playSound('tap', soundPack);
            setShowGuides(!showGuides);
          }}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 h-[58px] xs:h-[64px] sm:h-11 w-full rounded-xl text-center text-[9px] xs:text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider border shadow-sm transition active:scale-95 ${
            showGuides
              ? uiStyleId === 'ui_neumorph'
                ? 'bg-[#e2e8f0] text-emerald-600 [box-shadow:inset_2px_2px_4px_#cbd5e1,inset_-2px_-2px_4px_#ffffff] border-slate-200/40 font-bold'
                : 'bg-emerald-500 text-white border-emerald-600 shadow-inner'
              : uiStyleId === 'ui_neumorph'
                ? 'bg-[#e2e8f0] text-slate-800 shadow-[2px_2px_4px_#cbd5e1,-2px_-2px_4px_#ffffff] hover:shadow-[inset_1px_1px_3px_#cbd5e1,inset_-1px_-1px_3px_#ffffff] border-slate-150/40 text-slate-800'
                : isBgLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                  : 'bg-white/10 hover:bg-white/15 border-white/15 hover:border-white/20 text-white'
          }`}
        >
          <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 transition-transform ml-1 sm:ml-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <span className="whitespace-normal leading-tight text-center px-0.5">
            {showGuides ? t('btnHideHUD', language) : t('btnShowHUD', language)}
          </span>
        </button>

        {/* Recenter Camera Button */}
        <button
          id="btn-recenter-camera"
          onClick={() => {
            playSound('tap', soundPack);
            setIsTracking(false);
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
          disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 h-[58px] xs:h-[64px] sm:h-11 w-full rounded-xl text-center text-[9px] xs:text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider border shadow-sm transition active:scale-95 ${
            uiStyleId === 'ui_neumorph'
              ? (zoom !== 1 || pan.x !== 0 || pan.y !== 0)
                ? 'bg-[#e2e8f0] text-slate-800 shadow-[2px_2px_4px_#cbd5e1,-2px_-2px_4px_#ffffff] hover:shadow-[inset_1px_1px_3px_#cbd5e1,inset_-1px_-1px_3px_#ffffff] border-slate-150/40 text-slate-800'
                : 'bg-[#e2e8f0]/40 text-slate-400 [box-shadow:inset_1.5px_1.5px_3.5px_#cbd5e1,inset_-1.5px_-1.5px_3.5px_#ffffff] border-transparent cursor-not-allowed'
              : (zoom !== 1 || pan.x !== 0 || pan.y !== 0)
                ? isBgLight
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                  : 'bg-white/10 hover:bg-white/15 border-white/15 hover:border-white/20 text-white'
                : isBgLight
                  ? 'bg-slate-50 text-slate-400 border-slate-100 cursor-not-allowed'
                  : 'bg-white/5 text-white/30 border-transparent cursor-not-allowed'
          }`}
        >
          <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 transition-transform ml-1 sm:ml-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <circle cx="12" cy="12" r="1.5" fill="currentColor" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 8V4m0 0h4M20 8V4m0 0h-4M4 16v4m0 0h4M20 16v4m0 0h-4" />
          </svg>
          <span className="whitespace-normal leading-tight text-center px-0.5">{t('btnRecenter', language)}</span>
        </button>
      </div>
    </div>
  );
}
