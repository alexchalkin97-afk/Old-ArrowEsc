/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Vector2D, Segment } from '../types';

// Convert series of points to list of segments
export function arrowToSegments(points: Vector2D[]): Segment[] {
  const segments: Segment[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    segments.push({
      x1: points[i].x,
      y1: points[i].y,
      x2: points[i + 1].x,
      y2: points[i + 1].y,
    });
  }
  return segments;
}

// Ray-segment collision check for snake path
export function findRaySegmentIntersection(
  hx: number,
  hy: number,
  direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT',
  s: Segment
): number | null {
  const xmin = Math.min(s.x1, s.x2);
  const xmax = Math.max(s.x1, s.x2);
  const ymin = Math.min(s.y1, s.y2);
  const ymax = Math.max(s.y1, s.y2);

  const dx = s.x2 - s.x1;
  const dy = s.y2 - s.y1;

  if (direction === 'UP' || direction === 'DOWN') {
    // Ray: X = hx, dy = -1 (UP) or 1 (DOWN)
    if (Math.abs(dx) < 0.001) {
      // s is vertical segment
      if (Math.abs(s.x1 - hx) < 0.05) {
        if (direction === 'UP') {
          if (hy >= ymin + 0.05 && hy <= ymax - 0.05) return 0; // Overlapping
          if (ymax <= hy - 0.05) return hy - ymax;
        } else {
          if (hy >= ymin + 0.05 && hy <= ymax - 0.05) return 0; // Overlapping
          if (ymin >= hy + 0.05) return ymin - hy;
        }
      }
    } else {
      // s is horizontal or diagonal segment
      // x1 + s_t * dx = hx => s_t = (hx - x1) / dx
      const s_t = (hx - s.x1) / dx;
      if (s_t >= -0.01 && s_t <= 1.01) {
        const y_intersect = s.y1 + s_t * dy;
        if (direction === 'UP') {
          if (y_intersect <= hy - 0.05) {
            return hy - y_intersect;
          }
        } else {
          if (y_intersect >= hy + 0.05) {
            return y_intersect - hy;
          }
        }
      }
    }
  } else {
    // Ray: Y = hy, dx = -1 (LEFT) or 1 (RIGHT)
    if (Math.abs(dy) < 0.001) {
      // s is horizontal segment
      if (Math.abs(s.y1 - hy) < 0.05) {
        if (direction === 'LEFT') {
          if (hx >= xmin + 0.05 && hx <= xmax - 0.05) return 0; // Overlapping
          if (xmax <= hx - 0.05) return hx - xmax;
        } else {
          if (hx >= xmin + 0.05 && hx <= xmax - 0.05) return 0; // Overlapping
          if (xmin >= hx + 0.05) return xmin - hx;
        }
      }
    } else {
      // s is vertical or diagonal segment
      // y1 + s_t * dy = hy => s_t = (hy - s.y1) / dy
      const s_t = (hy - s.y1) / dy;
      if (s_t >= -0.01 && s_t <= 1.01) {
        const x_intersect = s.x1 + s_t * dx;
        if (direction === 'LEFT') {
          if (x_intersect <= hx - 0.05) {
            return hx - x_intersect;
          }
        } else {
          if (x_intersect >= hx + 0.05) {
            return x_intersect - hx;
          }
        }
      }
    }
  }

  return null;
}

// Check if moving s1 in direction vector collides with s2
export function checkSegmentCollision(
  s1: Segment,
  s2: Segment,
  direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'
): number | null {
  // Backwards compatibility or alternative check:
  // Since s1 is a segment of the moving arrow and we move it along direction,
  // we can treat s1's leading edge as a ray and check intersection with s2.
  // Generally, checking ray from the head is the single source of truth.
  // For segment-by-segment check:
  const isHorizontal = Math.abs(s1.y1 - s1.y2) < 0.01;
  const isVertical = Math.abs(s1.x1 - s1.x2) < 0.01;
  let hx = s1.x2;
  let hy = s1.y2;
  
  if (direction === 'UP' || direction === 'DOWN') {
    hx = isHorizontal ? (s1.x1 + s1.x2) / 2 : s1.x2;
  } else {
    hy = isVertical ? (s1.y1 + s1.y2) / 2 : s1.y2;
  }
  return findRaySegmentIntersection(hx, hy, direction, s2);
}

// Checks if translating arrow "movingArrow" in its direction collides with "staticArrow"
export function checkArrowCollision(
  movingArrow: Segment[],
  staticArrow: Segment[],
  direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'
): number | null {
  // Check collision from the perspective of the head of the moving arrow (last segment's end point)
  if (movingArrow.length === 0) return null;
  const lastSeg = movingArrow[movingArrow.length - 1];
  const hx = lastSeg.x2;
  const hy = lastSeg.y2;

  let minT = Infinity;
  for (const s2 of staticArrow) {
    const t = findRaySegmentIntersection(hx, hy, direction, s2);
    if (t !== null && t < minT) {
      minT = t;
    }
  }

  return minT === Infinity ? null : minT;
}

// Check if an arrow is completely clear and can be removed
export interface CollisionResult {
  blockedByArrowId: string;
  distance: number;
}

export function findArrowBlocker(
  targetId: string,
  direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT',
  allArrows: { id: string; points: Vector2D[] }[],
  obstacles?: Vector2D[]
): CollisionResult | null {
  const targetArrowObj = allArrows.find((a) => a.id === targetId);
  if (!targetArrowObj) return null;

  const headPt = targetArrowObj.points[targetArrowObj.points.length - 1];
  let closestBlocker: CollisionResult | null = null;

  // 1. Check collisions with other arrows
  for (const other of allArrows) {
    if (other.id === targetId) continue;

    const otherSegments = arrowToSegments(other.points);
    let minT = Infinity;

    for (const segment of otherSegments) {
      const t = findRaySegmentIntersection(headPt.x, headPt.y, direction, segment);
      if (t !== null && t < minT) {
        minT = t;
      }
    }

    if (minT !== Infinity) {
      if (closestBlocker === null || minT < closestBlocker.distance) {
        closestBlocker = {
          blockedByArrowId: other.id,
          distance: minT,
        };
      }
    }
  }

  // 2. Check collisions with static obstacles
  if (obstacles && obstacles.length > 0) {
    for (const obs of obstacles) {
      const segments = [
        { x1: obs.x, y1: obs.y, x2: obs.x + 1, y2: obs.y },
        { x1: obs.x + 1, y1: obs.y, x2: obs.x + 1, y2: obs.y + 1 },
        { x1: obs.x + 1, y1: obs.y + 1, x2: obs.x, y2: obs.y + 1 },
        { x1: obs.x, y1: obs.y + 1, x2: obs.x, y2: obs.y }
      ];
      for (const segment of segments) {
        const t = findRaySegmentIntersection(headPt.x, headPt.y, direction, segment);
        if (t !== null && t < Infinity) {
          if (closestBlocker === null || t < closestBlocker.distance) {
            closestBlocker = {
              blockedByArrowId: 'static_obstacle',
              distance: t,
            };
          }
        }
      }
    }
  }

  return closestBlocker;
}

// Simple test solver to check if level is solvable
export function checkLevelSolvability(
  arrows: { id: string; points: Vector2D[]; direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' }[],
  obstacles?: Vector2D[]
): boolean {
  // We can greedily remove any arrows that have no blockers
  const remaining = [...arrows];
  let removedAny = true;

  while (removedAny && remaining.length > 0) {
    removedAny = false;
    for (let i = 0; i < remaining.length; i++) {
      const arrow = remaining[i];
      const blocker = findArrowBlocker(arrow.id, arrow.direction, remaining, obstacles);
      if (!blocker) {
        remaining.splice(i, 1);
        removedAny = true;
        break; // break loop to restart check with updated remaining list
      }
    }
  }

  return remaining.length === 0;
}
