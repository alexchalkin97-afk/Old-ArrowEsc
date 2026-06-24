/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GameLevel } from '../types';

export const PREDEFINED_LEVELS: GameLevel[] = [
  // LEVEL 1: Tutorial
  {
    id: 1,
    difficulty: 'tutorial',
    gridWidth: 6,
    gridHeight: 6,
    arrows: [
      {
        id: 'L1_A',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 3, y: 4 },
          { x: 3, y: 2 } // Arrow pointing UP
        ]
      },
      {
        id: 'L1_B',
        direction: 'RIGHT',
        type: 'normal',
        points: [
          { x: 2, y: 1 },
          { x: 4, y: 1 } // Arrow pointing RIGHT, blocks UP arrow from sliding off since it intersects y=1
        ]
      }
    ]
  },
  // LEVEL 2: Three-Way Lock Tutorial
  {
    id: 2,
    difficulty: 'tutorial',
    gridWidth: 8,
    gridHeight: 8,
    arrows: [
      {
        id: 'L2_A',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 4, y: 5 },
          { x: 4, y: 4 }
        ]
      },
      {
        id: 'L2_B',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 6, y: 3 },
          { x: 3, y: 3 }
        ]
      },
      {
        id: 'L2_C',
        direction: 'DOWN',
        type: 'normal',
        points: [
          { x: 2, y: 1 },
          { x: 2, y: 4 }
        ]
      }
    ]
  },
  // LEVEL 3: Standard Untangling Tutorial
  {
    id: 3,
    difficulty: 'tutorial',
    gridWidth: 8,
    gridHeight: 8,
    arrows: [
      {
        id: 'L3_A',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 6, y: 4 },
          { x: 3, y: 4 }
        ]
      },
      {
        id: 'L3_B',
        direction: 'DOWN',
        type: 'normal',
        points: [
          { x: 2, y: 2 },
          { x: 2, y: 5 }
        ]
      },
      {
        id: 'L3_C',
        direction: 'RIGHT',
        type: 'normal',
        points: [
          { x: 1, y: 6 },
          { x: 4, y: 6 }
        ]
      }
    ]
  },
  // LEVEL 4: Multi-block Clearing Tutorial
  {
    id: 4,
    difficulty: 'tutorial',
    gridWidth: 12,
    gridHeight: 8,
    arrows: [
      {
        id: 'L4_A',
        direction: 'RIGHT',
        type: 'chain',
        points: [
          { x: 7, y: 4 },
          { x: 8, y: 4 }
        ]
      },
      {
        id: 'L4_B',
        direction: 'RIGHT',
        type: 'chain',
        points: [
          { x: 5, y: 4 },
          { x: 6, y: 4 }
        ]
      },
      {
        id: 'L4_C',
        direction: 'RIGHT',
        type: 'chain',
        points: [
          { x: 3, y: 4 },
          { x: 4, y: 4 }
        ]
      },
      {
        id: 'L4_D',
        direction: 'RIGHT',
        type: 'chain',
        points: [
          { x: 1, y: 4 },
          { x: 2, y: 4 }
        ]
      }
    ]
  },
  // LEVEL 5: Straight Sequence challenge (Straight lines only)
  {
    id: 5,
    difficulty: 'tutorial',
    gridWidth: 8,
    gridHeight: 8,
    arrows: [
      {
        id: 'L5_A',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 4, y: 5 },
          { x: 4, y: 3 }
        ]
      },
      {
        id: 'L5_B',
        direction: 'RIGHT',
        type: 'normal',
        points: [
          { x: 2, y: 2 },
          { x: 5, y: 2 }
        ]
      },
      {
        id: 'L5_C',
        direction: 'DOWN',
        type: 'normal',
        points: [
          { x: 6, y: 1 },
          { x: 6, y: 3 }
        ]
      }
    ]
  },
  // LEVEL 6: Symmetric Cross (Фигура Крест)
  {
    id: 6,
    difficulty: 'medium',
    gridWidth: 10,
    gridHeight: 10,
    arrows: [
      {
        id: 'L6_Top',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 5, y: 3 },
          { x: 5, y: 1 }
        ]
      },
      {
        id: 'L6_Bottom',
        direction: 'DOWN',
        type: 'normal',
        points: [
          { x: 5, y: 6 },
          { x: 5, y: 8 }
        ]
      },
      {
        id: 'L6_Left',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 3, y: 4 },
          { x: 1, y: 4 }
        ]
      },
      {
        id: 'L6_Right',
        direction: 'RIGHT',
        type: 'normal',
        points: [
          { x: 6, y: 4 },
          { x: 8, y: 4 }
        ]
      },
      {
        id: 'L6_Center',
        direction: 'RIGHT',
        type: 'normal',
        points: [
          { x: 4, y: 5 },
          { x: 5, y: 5 }
        ]
      },
      {
        id: 'L6_TopLeft',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 3, y: 3 },
          { x: 2, y: 3 },
          { x: 2, y: 2 }
        ]
      },
      {
        id: 'L6_TopRight',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 6, y: 3 },
          { x: 7, y: 3 },
          { x: 7, y: 2 }
        ]
      },
      {
        id: 'L6_BottomLeft',
        direction: 'DOWN',
        type: 'normal',
        points: [
          { x: 3, y: 6 },
          { x: 2, y: 6 },
          { x: 2, y: 7 }
        ]
      },
      {
        id: 'L6_BottomRight',
        direction: 'DOWN',
        type: 'normal',
        points: [
          { x: 6, y: 6 },
          { x: 7, y: 6 },
          { x: 7, y: 7 }
        ]
      }
    ]
  },
  // LEVEL 7: Simple Zigzag (Фигура Зигзаг)
  {
    id: 7,
    difficulty: 'medium',
    gridWidth: 10,
    gridHeight: 10,
    arrows: [
      {
        id: 'L7_Zig1',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 1, y: 1 },
          { x: 4, y: 1 },
          { x: 4, y: 3 },
          { x: 2, y: 3 }
        ]
      },
      {
        id: 'L7_Zig2',
        direction: 'RIGHT',
        type: 'normal',
        points: [
          { x: 8, y: 1 },
          { x: 5, y: 1 },
          { x: 5, y: 3 },
          { x: 7, y: 3 }
        ]
      },
      {
        id: 'L7_Zig3',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 1, y: 8 },
          { x: 4, y: 8 },
          { x: 4, y: 6 },
          { x: 2, y: 6 }
        ]
      },
      {
        id: 'L7_Zig4',
        direction: 'RIGHT',
        type: 'normal',
        points: [
          { x: 8, y: 8 },
          { x: 5, y: 8 },
          { x: 5, y: 6 },
          { x: 7, y: 6 }
        ]
      },
      {
        id: 'L7_Center',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 3, y: 4 },
          { x: 3, y: 5 },
          { x: 4, y: 5 },
          { x: 5, y: 5 },
          { x: 6, y: 5 },
          { x: 6, y: 4 }
        ]
      }
    ]
  },
  // LEVEL 8: Nested Frame (Фигура Рамка)
  {
    id: 8,
    difficulty: 'hard',
    gridWidth: 10,
    gridHeight: 10,
    arrows: [
      {
        id: 'L8_TopLeft',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 5, y: 1 },
          { x: 1, y: 1 }
        ]
      },
      {
        id: 'L8_TopRight',
        direction: 'DOWN',
        type: 'normal',
        points: [
          { x: 8, y: 1 },
          { x: 8, y: 5 }
        ]
      },
      {
        id: 'L8_BotRight',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 8, y: 8 },
          { x: 4, y: 8 }
        ]
      },
      {
        id: 'L8_BotLeft',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 1, y: 8 },
          { x: 1, y: 4 }
        ]
      },
      {
        id: 'L8_InnerTopRight',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 6, y: 3 },
          { x: 3, y: 3 }
        ]
      },
      {
        id: 'L8_InnerBotLeft',
        direction: 'RIGHT',
        type: 'normal',
        points: [
          { x: 3, y: 6 },
          { x: 6, y: 6 }
        ]
      },
      {
        id: 'L8_InnerLeft',
        direction: 'DOWN',
        type: 'normal',
        points: [
          { x: 3, y: 4 },
          { x: 3, y: 5 }
        ]
      },
      {
        id: 'L8_InnerRight',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 6, y: 5 },
          { x: 6, y: 4 }
        ]
      },
      {
        id: 'L8_Center',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 4, y: 4 },
          { x: 5, y: 4 },
          { x: 5, y: 5 },
          { x: 4, y: 5 }
        ]
      }
    ]
  },
  // LEVEL 9: Dense Block (Фигура Блок)
  {
    id: 9,
    difficulty: 'hard',
    gridWidth: 10,
    gridHeight: 10,
    arrows: [
      {
        id: 'L9_A',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 1, y: 4 },
          { x: 1, y: 1 }
        ]
      },
      {
        id: 'L9_B',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 4, y: 4 },
          { x: 2, y: 4 }
        ]
      },
      {
        id: 'L9_C',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 4, y: 3 },
          { x: 4, y: 1 }
        ]
      },
      {
        id: 'L9_D',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 3, y: 1 },
          { x: 2, y: 1 }
        ]
      },
      {
        id: 'L9_E',
        direction: 'RIGHT',
        type: 'normal',
        points: [
          { x: 5, y: 1 },
          { x: 8, y: 1 }
        ]
      },
      {
        id: 'L9_F',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 8, y: 4 },
          { x: 8, y: 2 }
        ]
      },
      {
        id: 'L9_G',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 7, y: 4 },
          { x: 5, y: 4 }
        ]
      },
      {
        id: 'L9_H',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 5, y: 3 },
          { x: 5, y: 2 }
        ]
      },
      {
        id: 'L9_I',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 1, y: 8 },
          { x: 1, y: 5 }
        ]
      },
      {
        id: 'L9_J',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 4, y: 5 },
          { x: 2, y: 5 }
        ]
      },
      {
        id: 'L9_K',
        direction: 'DOWN',
        type: 'normal',
        points: [
          { x: 4, y: 6 },
          { x: 4, y: 8 }
        ]
      },
      {
        id: 'L9_L',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 3, y: 8 },
          { x: 2, y: 8 }
        ]
      },
      {
        id: 'L9_M',
        direction: 'RIGHT',
        type: 'normal',
        points: [
          { x: 5, y: 8 },
          { x: 8, y: 8 }
        ]
      },
      {
        id: 'L9_N',
        direction: 'UP',
        type: 'normal',
        points: [
          { x: 8, y: 7 },
          { x: 8, y: 5 }
        ]
      },
      {
        id: 'L9_O',
        direction: 'LEFT',
        type: 'normal',
        points: [
          { x: 7, y: 5 },
          { x: 5, y: 5 }
        ]
      },
      {
        id: 'L9_P',
        direction: 'DOWN',
        type: 'normal',
        points: [
          { x: 5, y: 6 },
          { x: 5, y: 7 }
        ]
      }
    ]
  }
];
