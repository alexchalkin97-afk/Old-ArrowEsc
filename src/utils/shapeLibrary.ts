/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Silhouette {
  id: number;
  key: string;
  nameEn: string;
  nameRu: string;
  category: string;
  difficultySuitability: ('tutorial' | 'medium' | 'hard' | 'expert')[];
  symmetryOptions: ('none' | 'horizontal' | 'vertical' | 'mirror' | 'radial4' | 'radial6' | 'radial8')[];
  densityOptions: ('sparse' | 'normal' | 'dense' | 'ultra')[];
  preferredPatterns: string[];
  family: string;
  params: number[];
}

export const CATEGORIES = [
  "Basic Geometry", "Rings", "Flowers", "Spirals", "Stars", "Snowflakes",
  "Trees", "Leaves", "Mountains", "Waves", "Rivers", "Fortresses", "Castles",
  "Bridges", "Islands", "Archipelagos", "Galaxies", "Nebulae", "Orbit Systems",
  "Symmetry Structures", "Hives", "Circuits", "Webs", "Labyrinths"
];

const RAW_SHAPES_BY_CATEGORY: Record<string, string[]> = {
  "Basic Geometry": [
    "circle|Circle|Круг|ellipse|1,1,0",
    "ellipse|Ellipse|Эллипс|ellipse|1,0.55,0",
    "square|Square|Квадрат|polygon|4,45,1",
    "triangle|Triangle|Треугольник|polygon|3,90,1",
    "hexagon|Hexagon|Шестиугольник|polygon|6,0,1",
    "pentagon|Pentagon|Пятиугольник|polygon|5,90,1",
    "octagon|Octagon|Восьмиугольник|polygon|8,22.5,1"
  ],
  "Rings": [
    "concentric|Concentric Rings|Концентрические кольца|rings|3,0.3,0.08",
    "hoop|Oval Hoop|Овальный обруч|ellipse_hollow|1,0.6,0.2",
    "double_hoop|Double Hoop|Двойной обруч|circles_offset|0.45,0,0",
    "quad_hoop|Quad Loops|Четыре петли|flower_nodes|4,0.48,0",
    "concentric_heavy|Heavy Ring|Толстое кольцо|rings|2,0.45,0.15",
    "solar_annulus|Annulus Ring|Солнечное кольцо|rings|1,0.85,0.1",
    "corona_hoop|Eclipse Corona|Затмение|concentric|2,0.65,0.12"
  ],
  "Flowers": [
    "flower_blossom|Blossom|Цветок|flower_nodes|5,0.35,0",
    "lotus_flower|Lotus|Лотос|flower_nodes|8,0.42,1",
    "rose_blossom|Rose Bud|Роза|flower_nodes|6,0.25,3",
    "tulip_spring|Spring Tulip|Тюльпан|flower_nodes|3,0.3,0",
    "daisy_meadow|Meadow Daisy|Ромашка|flower_nodes|12,0.2,0",
    "orchid_bloom|Orchid Bloom|Орхидея|flower_nodes|4,0.35,45",
    "sunflower_core|Sunflower|Подсолнух|flower_nodes|16,0.15,0"
  ],
  "Spirals": [
    "spiral_archimedes|Archimedean Spiral|Спираль Архимеда|spiral|2,1.2,1",
    "spiral_fibonacci|Fibonacci Spiral|Спираль Фибоначчи|spiral|1.5,1.5,0",
    "spiral_double|Dual Spiral|Двойная спираль|spiral|2.5,1.8,1",
    "spiral_square|Square Spiral|Квадратная спираль|spiral|4,1.2,0",
    "spiral_vortex|Cosmic Vortex|Портал|spiral|12,1.6,0",
    "spiral_drill|Auger Drill|Бур|spiral|1,6,0",
    "tornado_helix|Tornado Helix|Торнадо|spiral|1.8,2,0"
  ],
  "Stars": [
    "star_3pin|3-Point Star|Трехконечная звезда|star|3,0.35,90",
    "star_4pin|4-Point Star|Четырехконечная звезда|star|4,0.4,0",
    "star_8pin|8-Point Star|Восьмиконечная звезда|star|8,0.5,0",
    "star_12pin|12-Point Star|Двенадцатиконечная звезда|star|12,0.6,0",
    "pulsar_star|Pulsar|Пульсар|star|4,0.18,45",
    "starfish_sea|Marine Starfish|Морская звезда|star|5,0.5,18",
    "mariners_compass|Mariner Compass|Компас|compass_star|8,1,0"
  ],
  "Snowflakes": [
    "snowflake_winter|Snowflake|Снежинка|snowflake|6,0.5,0",
    "crystal_ice|Stellar Crystal|Ледяной кристалл|snowflake|8,0.45,0",
    "ice_needle|Ice Needle|Ледяная игла|cross_lines|0.1,0.8,0",
    "fluffy_snow|Fluffy Snow|Пушистый снег|snowflake|12,0.8,0",
    "frost_crystal|Frost Crystal|Кристалл инея|snowflake|4,0.6,0",
    "dendrite_snowflake|Dendrite Snowflake|Дендритная снежинка|snowflake|6,0.68,1",
    "geometric_ice|Geometric Ice|Геометрический лед|snowflake|3,0.5,0"
  ],
  "Trees": [
    "spruce_tree|Spruce Tree|Ель|tree_pine|1,0,0",
    "tall_pine|Tall Pine|Сосна|tree_pine|1.2,0,0",
    "palm_tree|Palm Tree|Пальма|palm_tree|1,0,0",
    "willow_tree|Willow Tree|Ива|tree_circular|0.9,0,0",
    "great_oak|Great Oak|Дуб|tree_circular|1.1,0,0",
    "zen_bonsai|Zen Bonsai|Бонсай|tree_circular|0.8,0,0",
    "forest_grove|Forest Grove|Роща|tree_pine|0.8,0,0"
  ],
  "Leaves": [
    "leaf_maple|Maple Leaf|Кленовый лист|flower_nodes|3,0.65,2",
    "clover_3leaf|Shamrock|Трилистник|clover|3,0.3,0",
    "four_leaf_clover|4-Leaf Clover|Четырехлистник|clover|4,0.4,0",
    "leaf_oak|Oak Leaf|Дубовый лист|leaf_shape|1,0.22,0",
    "fern_frond|Fern Frond|Папоротник|leaf_shape|0.8,0.15,0",
    "birch_leaf|Birch Leaf|Лист березы|leaf_shape|1.1,0.3,0",
    "ivy_leaf|Ivy Leaf|Лист плюща|leaf_shape|0.9,0.25,0"
  ],
  "Mountains": [
    "mountain_peak|Mountain Peak|Горный пик|steps|3,0.9,0",
    "volcano_cone|Volcano|Вулкан|steps|4,1.1,0",
    "double_peaks|Double Peaks|Два пика|steps|4,0.6,0",
    "mountain_ridge|Highland Ridge|Горный хребет|steps|8,0.3,0",
    "steep_canyon|Steep Canyon|Каньон|cross_vertical|0.2,0.5,0",
    "mesa_plateau|Mesa Plateau|Столовая гора|trapezoid|0.6,1.2,0.8",
    "snowy_summit|Snowy Summit|Снежная вершина|steps|3,0.5,0"
  ],
  "Waves": [
    "wave_crest_ocean|Ocean Wave|Волна|wave|0.5,0.78,1.4",
    "ripple_wave|Ripple Wave|Рябь|wave|0.6,0.45,1.5",
    "tidal_surge|Tidal Surge|Прилив|wave|1.2,0.4,1.8",
    "zigzag_wave|Zigzag Wave|Зигзаг|wave|0.8,0.25,0",
    "scurve_wave|S-Curve Wave|S-волна|wave|1.2,0.3,1.6",
    "double_wave_crests|Double Wave|Двойная волна|wave|0.4,0.8,2.0",
    "sine_ripple|Sine Ripple|Микрорябь|wave|0.2,0.2,0"
  ],
  "Rivers": [
    "winding_river|Winding River|Извилистая река|wave|0.6,0.3,0",
    "river_delta|River Delta|Дельта реки|wave|0.8,0.5,1",
    "forked_stream|Forked Stream|Разветвленный ручей|wave|1.0,0.6,1",
    "twin_channels|Twin Channels|Два канала|cross_lines|0.15,0.5,0",
    "meandering_current|Meander|Меандр|wave|1.4,0.2,0",
    "oxbow_lake|Oxbow Loop|Старица|rings|1,0.5,0",
    "estuary_mouth|Estuary Mouth|Устье|wave|0.5,0.5,0"
  ],
  "Fortresses": [
    "outer_bastion|Outer Bastion|Внешний бастион|castle|0.8,0,0",
    "ramparts_wall|Ramparts Wall|Каменная стена|castle|1.1,0,0",
    "heavy_barbican|Heavy Barbican|Широкий форт|cross|0.55,0,1",
    "redoubt_core|Redoubt Core|Форт-редут|castle|1,0,0",
    "perimeter_watch|Perimeter Watch|Периметр|cross|0.35,1,0",
    "shield_barrier|Shield Barrier|Щит-арка|shield_flat|1,1,0",
    "iron_redoubt|Iron Redoubt|Стальной редут|castle|0.9,0.1,1"
  ],
  "Castles": [
    "castle_keep|Castle Keep|Замок|castle|1,0,0",
    "palace_spires|Palace Spires|Башни дворца|cathedral|1,0,0",
    "citadelle_tower|Citadel|Цитадель|cathedral|0.8,0.5,0",
    "cathedral_gothic|Gothic Cathedral|Собор|cathedral|1,2,0",
    "watch_tower|Watch Tower|Башня|lighthouse|1,0,0",
    "royal_gatehouse|Royal Gatehouse|Королевские врата|torii|1,0,0",
    "castle_ramparts|Castle Ramparts|Крепостные стены|castle|0.7,0.3,0"
  ],
  "Bridges": [
    "arch_bridge|Arch Bridge|Арочный мост|bridge|1,0,0",
    "truss_bridge|Truss Bridge|Фермовый мост|bridge|1.2,0,0",
    "suspension_span|Suspension Span|Подвесной мост|bridge|0.8,1,0",
    "viaduct_arches|Roman Aqueduct|Акведук|bridge|1.4,0,0",
    "drawbridge_gap|Drawbridge|Разводной мост|bridge|1,0.5,0",
    "cable_stayed_bridge|Cable Stayed Bridge|Вантовый мост|bridge|1,1,0",
    "covered_wooden_bridge|Covered Bridge|Крытый мост|bridge|0.9,0,0"
  ],
  "Islands": [
    "island_atoll|Island Atoll|Атолл|rings|2,0.8,0.2",
    "lone_island|Lone Island|Одинокий остров|ellipse|0.8,0.8,0",
    "crescent_lagoon|Crescent Lagoon|Лагуна|crescent|1.1,0.72,0",
    "sandy_cay|Sandy Cay|Песчаная коса|ellipse|0.7,0.45,0",
    "rocky_skerry|Rocky Skerry|Скала|polygon|7,12,1",
    "volcanic_isle|Volcanic Isle|Вулканический остров|steps|3,0.8,0",
    "coral_reef|Coral Reef|Коралловый риф|rings|2,0.5,0.15"
  ],
  "Archipelagos": [
    "ring_archipelago|Ring Archipelago|Кольцевой архипелаг|rings|3,0.3,0.04",
    "chain_archipelago|Chain Archipelago|Цепь островов|cross_lines|0.1,0.8,0",
    "cluster_archipelago|Cluster Archipelago|Группа островов|rings|2,0.45,0.03",
    "scattered_reefs|Scattered Reefs|Рассыпанные рифы|circles_offset|0.4,0,0",
    "dual_atolls|Dual Atolls|Двойной атолл|circles_offset|0.35,0,0",
    "triangular_isles|Triangular Isles|Треугольные острова|polygon|3,45,1",
    "linear_spit|Spit|Песчаная коса|ellipse|0.9,0.2,0"
  ],
  "Galaxies": [
    "galaxy_whirlpool|Whirlpool Galaxy|Галактика Водоворот|spiral|2,1.2,1",
    "galaxy_barred|Barred Spiral|Спираль с перемычкой|spiral|2,1.5,1",
    "galaxy_ring|Ring Galaxy|Кольцевая галактика|rings|4,0.28,0.09",
    "galaxy_lenticular|Lenticular Galaxy|Лентикулярная галактика|ellipse|0.9,0.65,0",
    "galaxy_dwarf|Dwarf Irregular|Карликовая галактика|ellipse|0.8,0.45,0",
    "galaxy_nucleus|Stellar Nucleus|Ядро галактики|ellipse|0.7,0.7,0",
    "galaxy_pinwheel|Cosmic Pinwheel|Вертушка|spiral|3,1.3,0"
  ],
  "Nebulae": [
    "nebula_orion|Orion Cloud|Облако Ориона|cloud|1.2,0,0",
    "nebula_ring|Ring Nebula|Кольцевая туманность|rings|2,0.65,0.15",
    "nebula_pillars|Pillars of Creation|Столпы творения|cross_lines|0.2,0,0",
    "nebula_crab|Crab Nebula|Крабовидная туманность|cloud|1.4,0,0",
    "nebula_veil|Cosmic Veil|Вуаль|wave|0.5,0.5,0",
    "nebula_supernova|Supernova Core|Сверхновая|snowflake|12,0.8,0",
    "nebula_emission|Emission Region|Туманность|cloud|1,0,0"
  ],
  "Orbit Systems": [
    "saturnian_rings|Saturnian Rings|Кольца Сатурна|saturn|1,1,0",
    "solar_orbit_tracks|Planet Orbits|Орбиты планет|rings|3,0.3,0.04",
    "lunar_orbit_path|Lunar Orbit|Лунная орбита|ellipse|0.95,0.85,0",
    "binary_star_orbits|Binary Orbits|Двойная орбита|rings|2,0.5,0.1",
    "gyro_orbits|Gyro Rings|Кольца гироскопа|rings|3,0.22,0.02",
    "comet_flyby_tail|Comet Tail|Хвост кометы|comet|1.4,0,0",
    "satellite_orbit_mesh|Satellite Mesh|Сетка спутника|satellite|1,0,0"
  ],
  "Symmetry Structures": [
    "balanced_yin_yang|Balanced Yin-Yang|Баланс Инь-Янь|yin_yang|1,0,0",
    "infinity_bow|Infinity Loop|Бесконечный узел|infinity|1,0,0",
    "symmetric_butterfly|Butterfly Wings|Крылья бабочки|butterfly|1,0,0",
    "radial_compass|Radial Compass|Радиальный компас|compass_star|8,1,0",
    "celtic_knots_knot|Celtic Knot|Кельтский узел|clover|4,0.25,1",
    "peace_logo|Peace Symbol|Пацифик|peace_sign|1,0,0",
    "shinto_gate|Torii Gate|Ворота Тори|torii|1,0,0"
  ],
  "Hives": [
    "honeycomb_grid|Honeycomb Grid|Соты|grid_blocks|3,3,1",
    "hive_core|Hive Core|Ядро сот|ellipse|0.75,0.75,0",
    "hexagon_swarm|Hexagon Swarm|Шестиугольный рой|polygon|6,0,1",
    "wasp_nest|Wasp Nest|Гнездо ос|rings|4,0.2,0.05",
    "comb_structure|Comb Structure|Структура сот|grid_blocks|2,3,1",
    "swarm_cells|Swarm Cells|Ячейки роя|grid_blocks|4,4,0",
    "geometric_hive|Hive Cluster|Кластер сот|grid_blocks|3,0,0"
  ],
  "Circuits": [
    "microchip_node|Microchip Node|Микросхема|grid_blocks|4,4,0",
    "printed_circuit|Circuit Board|Печатная плата|cross_lines|0.1,0.8,0",
    "node_assembly|Node Grid|Сетка узлов|grid_blocks|3,3,0",
    "linear_wire_tracks|Wire Tracks|Провода|cross_lines|0.2,0,0",
    "logic_gate_array|Logic Array|Логическая матрица|grid_blocks|2,2,0",
    "concentric_loop_tracks|Concentric Tracks|Шлейф|rings|3,0.3,0.05",
    "branching_bus|Branching Bus|Шина данных|cross|0.2,0.8,1"
  ],
  "Webs": [
    "cobweb_network|Cobweb|Паутина|spider_web|8,0.7,0",
    "spiral_net|Spiral Net|Спиральная сеть|spiral|4,1.2,0",
    "grid_tangle|Grid Tangle|Сплетенная сетка|grid_blocks|3,0,0",
    "radial_web_spikes|Web Spikes|Радиальные нити|compass_star|8,1,0",
    "triangular_net|Triangular Net|Треугольная сеть|polygon_hollow|3,90,0.5",
    "concentric_web_rings|Web Rings|Сеть колец|rings|4,0.22,0.06",
    "tangled_web|Tangled Web|Сеть нитей|spider_web|6,0.55,0"
  ],
  "Labyrinths": [
    "circular_labyrinth|Circular Labyrinth|Полярный лабиринт|rings|3,0.3,0.12",
    "square_grid_maze|Square Maze|Квадратный лабиринт|grid_blocks|3,3,1",
    "linear_corridor|Linear Corridor|Коридор лабиринта|wave|0.6,0.45,1.5",
    "hexagonal_maze|Hexagonal Labyrinth|Шестиугольный лабиринт|rings|4,0.22,0.06",
    "spiral_labyrinth|Spiral Labyrinth|Спиральный лабиринт|spiral|1.5,1.5,0",
    "forked_labyrinth|Forked Labyrinth|Ветвящийся лабиринт|wave|1.2,0.4,1.8",
    "unsolvable_maze|Maze Vault|Хранилище лабиринта|rings|4,0.22,0.06"
  ]
};

export function buildShapeLibrary(): Silhouette[] {
  const result: Silhouette[] = [];
  let idCounter = 1;

  for (const cat of CATEGORIES) {
    const list = RAW_SHAPES_BY_CATEGORY[cat] || [];
    for (const raw of list) {
      const parts = raw.split('|');
      const key = parts[0];
      const nameEn = parts[1];
      const nameRu = parts[2];
      const family = parts[3];
      const params = parts[4].split(',').map(Number);

      // Determine level difficulty suitability based on the template ID or category progression
      let difficultySuitability: Silhouette['difficultySuitability'] = ['medium'];
      if (cat === 'Basic Geometry') {
        difficultySuitability = ['tutorial', 'medium'];
      } else if (idCounter <= 50) {
        difficultySuitability = ['medium', 'hard'];
      } else if (idCounter <= 120) {
        difficultySuitability = ['hard', 'expert'];
      } else {
        difficultySuitability = ['expert'];
      }

      // Predefined elegant symmetry options
      let symmetryOptions: Silhouette['symmetryOptions'] = ['none'];
      if (family === 'ellipse' || family === 'polygon' || family === 'star' || family === 'rings' || family === 'concentric') {
        symmetryOptions = ['none', 'horizontal', 'vertical', 'mirror', 'radial4'];
      } else if (family === 'cross' || family === 'cross_lines') {
        symmetryOptions = ['none', 'horizontal', 'vertical', 'mirror', 'radial4'];
      } else {
        symmetryOptions = ['none', 'mirror'];
      }

      // Predefined elegant density options
      let densityOptions: Silhouette['densityOptions'] = ['normal'];
      if (cat === 'Basic Geometry') {
        densityOptions = ['sparse', 'normal'];
      } else if (idCounter <= 60) {
        densityOptions = ['normal', 'dense'];
      } else {
        densityOptions = ['dense', 'ultra'];
      }

      const preferredPatterns = [
        'Corridor Escape', 'Outside-In', 'Domino Collapse',
        'Split Zones', 'Chain Reaction', 'Orbit',
        'Onion Layers', 'Symmetric Resolution', 'Spiral Resolution'
      ];
      const ptrIdx = idCounter % preferredPatterns.length;
      const patterns = [preferredPatterns[ptrIdx], preferredPatterns[(ptrIdx + 1) % preferredPatterns.length]];

      result.push({
        id: idCounter,
        key,
        nameEn,
        nameRu,
        category: cat,
        difficultySuitability,
        symmetryOptions,
        densityOptions,
        preferredPatterns: patterns,
        family,
        params
      });

      idCounter++;
    }
  }

  return result;
}

export const SHAPES_LIBRARY: Silhouette[] = buildShapeLibrary();

/**
 * Checks if a specific grid cell is occupied by the procedural silhouette using adjustable center-scale zoom.
 */
export function isCellSelectedInShape(
  x: number, y: number,
  width: number, height: number,
  key: string,
  zoom: number = 1.0
): boolean {
  const cx = (width - 1) / 2;
  const cy = (height - 1) / 2;
  const dx = (x - cx) / zoom;
  const dy = (y - cy) / zoom;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const R = Math.min(cx, cy);

  if (R <= 1.2) return true; // Safe fallback base

  const sil = SHAPES_LIBRARY.find(s => s.key === key);
  if (!sil) return dist <= R + 0.5;

  const family = sil.family;
  const p = sil.params;

  switch (family) {
    case 'ellipse': {
      const rx = p[0];
      const ry = p[1];
      return (dx * dx) / (R * R * rx * rx) + (dy * dy) / (R * R * ry * ry) <= 1.05;
    }

    case 'ellipse_hollow': {
      const rx = p[0];
      const ry = p[1];
      const thin = p[2] || 0.25;
      const term = (dx * dx) / (R * R * rx * rx) + (dy * dy) / (R * R * ry * ry);
      return term <= 1.05 && term >= 1.05 - thin;
    }

    case 'half_ellipse': {
      const rx = p[0];
      const ry = p[1];
      const isTop = p[2] > 0;
      const inEllipse = (dx * dx) / (R * R * rx * rx) + (dy * dy) / (R * R * ry * ry) <= 1.05;
      return inEllipse && (isTop ? dy <= 0.3 * R : dy >= -0.3 * R);
    }

    case 'polygon': {
      const sides = p[0];
      const rotDeg = p[1];
      const a = Math.atan2(dy, dx) - (rotDeg * Math.PI) / 180;
      const pAngle = (2 * Math.PI) / sides;
      const polyDist = dist * Math.cos(Math.abs(((a + Math.PI) % pAngle) - pAngle / 2));
      return polyDist <= R * 1.05;
    }

    case 'polygon_hollow': {
      const sides = p[0];
      const rotDeg = p[1];
      const hollowRatio = p[2];
      const a = Math.atan2(dy, dx) - (rotDeg * Math.PI) / 180;
      const pAngle = (2 * Math.PI) / sides;
      const polyDist = dist * Math.cos(Math.abs(((a + Math.PI) % pAngle) - pAngle / 2));
      return polyDist <= R * 1.05 && polyDist >= R * hollowRatio;
    }

    case 'star': {
      const points = p[0] || 5;
      const innerRatio = Math.max(0.52, p[1] || 0.4);
      const rot = (p[2] * Math.PI) / 180;
      const a = Math.atan2(dy, dx) - rot;
      const sector = Math.PI / points;
      const relAngle = Math.abs(((a + Math.PI) % (2 * sector)) - sector);
      const rFactor = innerRatio + (1 - innerRatio) * Math.cos(relAngle);
      const isCore = dist <= R * 0.45;
      const isPoints = dist <= R * rFactor * 1.08;
      return isCore || isPoints;
    }

    case 'rings': {
      const count = p[0];
      const spacing = p[1];
      const thick = p[2];
      const normDist = dist / R;
      for (let i = 1; i <= count; i++) {
         const radius = i * spacing;
         if (Math.abs(normDist - radius) <= thick) return true;
      }
      return dist <= R * 0.15;
    }

    case 'concentric': {
      const rings = p[0];
      const outerRatio = p[1];
      const thick = p[2];
      const normDist = dist / R;
      for (let i = 1; i <= rings; i++) {
        const rVal = (i / rings) * outerRatio;
        if (Math.abs(normDist - rVal) <= thick) return true;
      }
      return false;
    }

    case 'wave': {
      const freq = p[0];
      const amp = p[1];
      const isLoop = p[2] > 1;
      const targetY = isLoop 
        ? Math.sin(dx * freq) * R * amp * (1.1 - Math.abs(dx)/R)
        : Math.sin(dx * freq) * R * amp;
      return Math.abs(dy - targetY) <= 3.2 && dist <= R * 1.08;
    }

    case 'cross': {
      const thick = p[0];
      const isBox = p[2] > 0;
      const inCross = Math.abs(dx) <= R * thick || Math.abs(dy) <= R * thick;
      if (isBox) {
        return inCross || (Math.max(Math.abs(dx), Math.abs(dy)) <= R && Math.abs(dx) >= R * 0.5 && Math.abs(dy) >= R * 0.5);
      }
      return inCross;
    }

    case 'cross_vertical': {
      const hThick = p[0];
      const vThick = p[1];
      const inVerticalStem = Math.abs(dx) <= R * hThick && dy >= -R * 0.9 && dy <= R * 0.9;
      const inHorizontalCross = Math.abs(dy + R * 0.25) <= R * vThick && Math.abs(dx) <= R * 0.8;
      return inVerticalStem || inHorizontalCross;
    }

    case 'cross_lines': {
      const thick = p[0];
      const horiz = Math.abs(dy) <= R * thick;
      const diag1 = Math.abs(dx - dy) <= R * thick * 1.5 && dist <= R;
      const diag2 = Math.abs(dx + dy) <= R * thick * 1.5 && dist <= R;
      return horiz || diag1 || diag2;
    }

    case 'heart': {
      const scale = p[0] || 1;
      const nx = dx / (R * 1.05 * scale);
      const ny = -(dy + R * 0.08) / (R * 1.05 * scale);
      const x2 = nx * nx;
      const y2 = ny * ny;
      const term = x2 + y2 - 0.95;
      return (term * term * term - x2 * ny * y2 <= 0.1) && (dy <= R * 0.95);
    }

    case 'infinity': {
      const nx = dx / (R * 0.95);
      const ny = dy / (R * 0.65);
      const dSq = nx * nx + ny * ny;
      const val = dSq * dSq - 2 * (nx * nx - ny * ny);
      return val <= 0.65;
    }

    case 'spiral': {
      const arms = p[0] || 2;
      const winding = p[1] || 1.15;
      const angle = Math.atan2(dy, dx);
      const isHub = dist <= R * 0.28;
      
      const armWidth = 0.35 * R;
      let inArm = false;
      for (let i = 0; i < arms; i++) {
        const offset = (i * 2 * Math.PI) / arms;
        const A = R / (winding * 2 * Math.PI);
        const theta_target = dist / A + offset;
        const angleDiff = Math.abs(((angle - theta_target + Math.PI) % (2 * Math.PI)) - Math.PI);
        if (angleDiff <= (armWidth / (dist + 1))) {
          inArm = true;
          break;
        }
      }
      return isHub || (inArm && dist <= R * 1.15);
    }

    case 'bridge': {
      return Math.abs(dx) <= 3.4 || (Math.abs(dy) <= 2.2 && Math.abs(dx) <= R);
    }

    case 'grid_blocks': {
      const spacing = p[0];
      const skip = p[1];
      if (skip > 0) {
        return (Math.round(x) % spacing !== 1 && Math.round(y) % spacing !== 1) && dist <= R;
      }
      return (Math.round(x) % spacing === 0 || Math.round(y) % spacing === 0) && dist <= R;
    }

    case 'butterfly': {
      const thick = p[0];
      return Math.abs(dx) <= R && Math.abs(dy) <= Math.abs(dx) * thick + 0.34;
    }

    case 'chevron': {
      const peakY = p[0];
      const hThick = p[1];
      const chevronCenterY = Math.abs(dx) * peakY;
      return Math.abs(dy - chevronCenterY) <= R * hThick && Math.abs(dx) <= R;
    }

    case 'steps': {
      const tiers = p[0];
      const outerScale = p[1];
      const mD = Math.max(Math.abs(dx), Math.abs(dy));
      const tierVal = Math.ceil((mD / R) * tiers);
      const cellInFloor = Math.round(x + y) % 2 === 0;
      return mD <= R * outerScale && (tierVal % 2 === 1 || cellInFloor);
    }

    case 'trapezoid': {
      const baseTop = p[0];
      const baseBottom = p[1];
      const hLimit = p[2];
      if (dy < -R * hLimit || dy > R * hLimit) return false;
      const pct = (dy - (-R * hLimit)) / (R * hLimit * 2);
      const allowedHalfWidth = (baseTop * (1 - pct) + baseBottom * pct) * R;
      return Math.abs(dx) <= allowedHalfWidth;
    }

    case 'parallelogram': {
      const slant = p[0];
      const hLimit = p[1];
      if (dy < -R * hLimit || dy > R * hLimit) return false;
      const shiftedDx = dx - dy * slant;
      return Math.abs(shiftedDx) <= R * 0.72;
    }

    case 'yin_yang': {
      if (dist > R + 0.5) return false;
      const isS = dy > Math.sin((dx / R) * Math.PI) * R * 0.35;
      return isS || dist <= R * 0.28;
    }

    case 'peace_sign': {
      if (dist > R + 0.5) return false;
      const isRing = dist >= R * 0.8 && dist <= R * 1.05;
      const isStem = Math.abs(dx) <= R * 0.15 && Math.abs(dy) <= R;
      const isAngleSlash = Math.abs(Math.abs(dx) - dy) <= R * 0.15 && dy >= 0;
      return isRing || isStem || isAngleSlash;
    }

    case 'key_shaft': {
      const headThick = p[0];
      const isHeadRing = dist <= R * 0.45 && dist >= R * headThick;
      const isStem = Math.abs(dy - R * 0.4) <= R * 0.12 && dx >= -R * 0.1 && dx <= R * 0.95;
      const isTeeth = dx >= R * 0.7 && dx <= R * 0.9 && dy >= R * 0.35 && dy <= R * 0.8 && Math.round(dx) % 2 === 0;
      return isHeadRing || isStem || isTeeth;
    }

    case 'gear': {
      const teeth = p[0];
      const toothHeight = p[1];
      const isHub = dist <= R * 0.45;
      const isSpoke = dist <= R && Math.abs(Math.sin(Math.atan2(dy, dx) * 4)) < 0.25;
      const baseR = R * 0.78;
      const a = Math.atan2(dy, dx);
      const toothOuter = baseR + Math.sin(a * teeth) * R * toothHeight;
      const isOuterRing = dist >= baseR - 1.5 && dist <= toothOuter;
      return isHub || isSpoke || isOuterRing;
    }

    case 'shield_flat': {
      const widthScale = p[0];
      if (dy < -R * 0.8 || dy > R * 1.0) return false;
      if (Math.abs(dx) > R * widthScale) return false;
      if (dy > 0) {
        const remainingY = (R - dy) / R;
        return Math.abs(dx) <= R * widthScale * Math.sqrt(remainingY) * 1.1;
      }
      return true;
    }

    case 'bell_dome': {
      const isBellBase = dy >= R * 0.6 && dy <= R * 0.9 && Math.abs(dx) <= R;
      const isDome = dy < R * 0.6 && dy >= -R * 0.9 && Math.abs(dx) <= R * 0.8 * Math.cos(((dy - 0.2) / (R * 1.7)) * Math.PI);
      return isBellBase || isDome;
    }

    case 'swords': {
      const d1 = Math.abs(dx - dy) <= 1.5 && dist <= R * 1.1;
      const d2 = Math.abs(dx + dy) <= 1.5 && dist <= R * 1.1;
      const guards = dist <= R * 0.35 && (Math.abs(dx) <= 2.8 || Math.abs(dy) <= 2.8);
      return d1 || d2 || guards;
    }

    case 'lightning_bolt': {
      const isSeg1 = dy < 0 && dy >= -R * 0.9 && dx >= dy * 0.5 && dx <= dy * 0.5 + R * 0.45;
      const isSeg2 = dy >= 0 && dy <= R * 0.9 && dx <= dy * 0.5 && dx >= dy * 0.5 - R * 0.45;
      const isMidCross = Math.abs(dy) <= R * 0.15 && Math.abs(dx) <= R * 0.65;
      return isSeg1 || isSeg2 || isMidCross;
    }

    case 'clover': {
      const lobes = p[0];
      const innerThick = p[1];
      const a = Math.atan2(dy, dx);
      const petal = Math.abs(Math.sin(a * (lobes / 2)));
      return dist <= R * (innerThick + 0.65 * Math.pow(petal, 1.4)) || (Math.abs(dx) <= 1.5 && dy >= 0);
    }

    case 'trophy': {
      const bowlScale = p[0];
      const isBowl = dy < -R * 0.1 && dy >= -R * 0.85 && Math.abs(dx) <= R * bowlScale;
      const isStem = Math.abs(dx) <= 2.2 && dy >= -R * 0.15 && dy <= R * 0.5;
      const isBase = dy >= R * 0.5 && dy <= R * 0.9 && Math.abs(dx) <= R * 0.65;
      const isHandles = Math.abs(dx) >= R * bowlScale * 0.8 && Math.abs(dx) <= R * (bowlScale + 0.28) && dy >= -R * 0.7 && dy <= -R * 0.2 && Math.round(dy) % 2 === 0;
      return isBowl || isStem || isBase || isHandles;
    }

    case 'compass_star': {
      const a = Math.atan2(dy, dx);
      const isSpike = Math.abs(Math.sin(a * 4)) < 0.15 && dist <= R * 1.1;
      const isSubSpike = Math.abs(Math.sin(a * 4 - Math.PI / 4)) < 0.08 && dist <= R * 0.72;
      return isSpike || isSubSpike || dist <= R * 0.25;
    }

    case 'crescent': {
      const dOuter = dist <= R * 1.05;
      const offsetDx = dx - R * 0.35;
      const dInner = Math.sqrt(offsetDx * offsetDx + dy * dy) <= R * 0.78;
      const isStar = p[2] > 0 && Math.sqrt((dx + R * 0.55) * (dx + R * 0.55) + dy * dy) <= R * 0.35 && Math.abs(Math.sin(Math.atan2(dy, dx + R * 0.55) * 5)) > 0.45;
      return (dOuter && !dInner) || isStar;
    }

    case 'tree_pine': {
      const isTrunk = Math.abs(dx) <= R * 0.18 && dy >= 0 && dy <= R * 0.9;
      const isTier1 = dy >= -R * 0.9 && dy < -R * 0.35 && Math.abs(dx) <= (R * 0.5) * (1 - (dy + R * 0.9) / (R * 0.55));
      const isTier2 = dy >= -R * 0.45 && dy < 0.15 * R && Math.abs(dx) <= (R * 0.72) * (1 - (dy + R * 0.45) / (R * 0.6));
      const isTier3 = dy >= 0 && dy < 0.6 * R && Math.abs(dx) <= (R * 0.95) * (1 - dy / (0.6 * R));
      return isTrunk || isTier1 || isTier2 || isTier3;
    }

    case 'flower_nodes': {
      const lobes = p[0] || 5;
      const a = Math.atan2(dy, dx);
      const petal = 0.65 + 0.32 * Math.cos(a * lobes);
      const isPetal = dist <= R * petal * 1.1;
      const isCenter = dist <= R * 0.4;
      return isPetal || isCenter;
    }

    case 'snowflake': {
      const arms = p[0] || 6;
      const a = Math.atan2(dy, dx);
      const isCore = dist <= R * 0.45;
      const angleStep = (2 * Math.PI) / arms;
      const relAngle = Math.abs(((a + Math.PI) % angleStep) - angleStep / 2);
      const inPrimaryRay = relAngle <= 0.18 && dist <= R * 1.05;
      const branchDist = dist / R;
      const inBranch = branchDist >= 0.5 && branchDist <= 0.85 && relAngle <= 0.55 && Math.abs(relAngle - 0.38) <= 0.12;
      return isCore || inPrimaryRay || inBranch;
    }

    case 'mushroom': {
      const isStem = Math.abs(dx) <= 2.6 && dy >= -R * 0.1 && dy <= R * 0.85;
      const isCap = dy < -R * 0.1 && dy >= -R * 0.95 && Math.abs(dx) <= R * 1.02 * Math.sqrt(Math.abs(-R * 0.1 - dy) / R) * 1.6;
      return isStem || isCap;
    }

    case 'apple': {
      const isBody = dist <= R * 0.88 && Math.abs(dx) >= R * 0.15;
      const isLeaf = dx >= 0 && dx <= R * 0.55 && dy <= -R * 0.6 && dy >= -R * 1.0 && Math.abs(dx - (-dy - R * 0.6) * 0.5) <= 1.8;
      return isBody || isLeaf;
    }

    case 'cactus': {
      const isTrunk = Math.abs(dx) <= 3.2 && dy >= -R * 0.85 && dy <= R * 0.85;
      const isLeftArm = dx < -R * 0.2 && dx >= -R * 0.85 && ((dy >= -R * 0.35 && dy <= -R * 0.12 && Math.abs(dx) >= R * 0.35) || (Math.abs(dx + R * 0.72) <= 2.2 && dy >= -R * 0.72 && dy <= -R * 0.15));
      const isRightArm = dx > R * 0.2 && dx <= R * 0.85 && ((dy >= R * 0.12 && dy <= R * 0.35 && dx >= R * 0.35) || (Math.abs(dx - R * 0.72) <= 2.2 && dy >= -R * 0.35 && dy <= R * 0.35));
      return isTrunk || isLeftArm || isRightArm;
    }

    case 'cloud': {
      const stem1 = Math.sqrt((dx + R * 0.4) * (dx + R * 0.4) + (dy + R * 0.15) * (dy + R * 0.15)) <= R * 0.55;
      const stem2 = Math.sqrt(dx * dx + (dy + R * 0.3) * (dy + R * 0.3)) <= R * 0.65;
      const stem3 = Math.sqrt((dx - R * 0.5) * (dx - R * 0.5) + (dy + R * 0.1) * (dy + R * 0.1)) <= R * 0.45;
      const baseBox = dy >= -R * 0.1 && dy <= R * 0.65 && Math.abs(dx) <= R * 0.95;
      return stem1 || stem2 || stem3 || baseBox;
    }

    case 'saturn': {
      const isPlanet = dist <= R * 0.68;
      const isRing = Math.abs(dy - dx * 0.28) <= R * 0.14 && dist <= R * 1.15 && dist >= R * 0.5;
      return isPlanet || isRing;
    }

    case 'rocket': {
      const bodyRatio = p[1];
      const isBody = Math.abs(dx) <= R * 0.32 && dy >= -R * 0.65 && dy <= R * 0.45;
      const isDome = dy < -R * 0.65 && dy >= -R * 0.98 && Math.abs(dx) <= (R * 0.32 - (dy + R * 0.65) * 0.38);
      const isWings = dy >= R * 0.1 && dy <= R * 0.65 && Math.abs(dx) <= R * 0.75 && Math.abs(dx) >= R * 0.28;
      const isThruster = bodyRatio > 1 && Math.abs(dx) <= R * 0.18 && dy >= R * 0.45 && dy <= R * 0.75;
      return isBody || isDome || isWings || isThruster;
    }

    case 'ufo': {
      const isDome = dy < -R * 0.12 && dy >= -R * 0.82 && Math.sqrt(dx * dx + (dy + R * 0.12) * (dy + R * 0.12)) <= R * 0.55;
      const isRim = Math.abs(dy) <= R * 0.25 && Math.abs(dx) <= R * 1.1 && ((dx * dx) / (R * R * 1.1 * 1.1) + (dy * dy) / (R * R * 0.25 * 0.25) <= 1.05);
      const isBeams = dy >= R * 0.25 && dy <= R * 0.85 && Math.abs(dx) <= R * 0.38 * (dy / R);
      return isDome || isRim || isBeams;
    }

    case 'comet': {
      const body = dist <= R * 0.45;
      const scale = p[0];
      const isTail = dx >= 0 && Math.abs(dy - dx * 0.25) <= R * 0.32 * Math.sqrt(dx/R) && dx <= R * scale;
      return body || isTail;
    }

    case 'satellite': {
      const isCore = Math.max(Math.abs(dx), Math.abs(dy)) <= R * 0.35;
      const isLeftPanel = dx < -R * 0.32 && dx >= -R * 1.05 && Math.abs(dy) <= R * 0.22;
      const isRightPanel = dx > R * 0.32 && dx <= R * 1.05 && Math.abs(dy) <= R * 0.22;
      return isCore || isLeftPanel || isRightPanel;
    }

    case 'alien': {
      const head = dist <= R * 0.8 && dy <= R * 0.35 && (dx * dx) / (R * R * 0.8 * 0.8) + (dy * dy) / (R * R * 0.7 * 0.7) <= 1;
      const chin = dy > R * 0.18 && dy <= R * 0.95 && Math.abs(dx) <= R * 0.45 * (1.1 - dy / R);
      return head || chin;
    }

    case 'temple': {
      const steps = Math.abs(dx) <= R && dy >= R * 0.55 && dy <= R * 0.85;
      const lintel = Math.abs(dx) <= R * 0.92 && dy >= -R * 0.85 && dy <= -R * 0.58;
      const pillarCount = p[0];
      let isPillar = false;
      const spacingVal = (R * 1.6) / pillarCount;
      for (let i = 0; i < pillarCount; i++) {
        const pXCenter = -R * 0.8 + i * spacingVal;
        if (Math.abs(dx - pXCenter) <= 1.5 && dy >= -R * 0.58 && dy <= R * 0.55) {
          isPillar = true;
          break;
        }
      }
      return steps || lintel || isPillar;
    }

    case 'eiffel': {
      const taper = Math.abs(dx) <= R * 0.15 + (dy + R) * 0.3 && Math.abs(dy) <= R;
      const deck1 = Math.abs(dx) <= R * 0.52 && Math.abs(dy - R * 0.15) <= 1.5;
      const deck2 = Math.abs(dx) <= R * 0.28 && Math.abs(dy + R * 0.45) <= 1.5;
      return taper || deck1 || deck2;
    }

    case 'lighthouse': {
      const tower = Math.abs(dx) <= R * 0.35 * (1.15 - (dy + R)/(R*2)) && dy >= -R * 0.45 && dy <= R * 0.9;
      const base = dy >= R * 0.82 && dy <= R * 1.0 && Math.abs(dx) <= R * 0.65;
      const beacon = dy < -R * 0.45 && dy >= -R * 0.88 && Math.abs(dx) <= R * 0.25;
      const cap = dy < -R * 0.88 && dy >= -R * 1.02 && Math.abs(dx) <= R * 0.35 * Math.cos(((dy + R * 0.88)/ (R * 0.2)) * Math.PI / 2);
      return tower || base || beacon || cap;
    }

    case 'pagoda': {
      const floors = p[0];
      let inPagoda = false;
      for (let f = 0; f < floors; f++) {
        const fTopY = -R * 0.8 + f * (R * 0.55);
        const fBotY = fTopY + R * 0.45;
        if (dy >= fTopY && dy <= fBotY) {
          const widthScale = 0.38 + f * 0.24;
          const allowedX = (fBotY - dy) * widthScale + R * widthScale * 0.4;
          if (Math.abs(dx) <= allowedX) {
            inPagoda = true;
            break;
          }
        }
      }
      return inPagoda || (Math.abs(dx) <= 1.6 && dy >= -R && dy <= R);
    }

    case 'arch': {
      const scale = p[0];
      const isThickRing = dist <= R * 1.05 && dist >= R * scale;
      const isUnderSky = dy <= 0.15 * R;
      const isBaseTowers = dy >= 0 && Math.abs(dx) >= R * scale && Math.abs(dx) <= R * 1.05 && dy <= R * 0.95;
      return (isThickRing && isUnderSky) || isBaseTowers;
    }

    case 'house': {
      const scale = p[0];
      const wall = Math.abs(dx) <= R * 0.75 * scale && dy >= -R * 0.1 && dy <= R * 0.85;
      const roof = dy < -R * 0.1 && dy >= -R * 0.85 && Math.abs(dx) <= R * (1 - (dy + R * 0.1) / (-R * 0.75)) * 0.75 * scale;
      return wall || roof;
    }

    case 'cathedral': {
      const isDome = dy < R * 0.1 && dy >= -R * 0.62 && dist <= R * 0.65;
      const isBase = dy >= R * 0.1 && dy <= R * 0.9 && Math.abs(dx) <= R * 0.75;
      const isSpire = Math.abs(dx) <= 1.8 && dy >= -R * 1.05 && dy <= -R * 0.62;
      return isDome || isBase || isSpire;
    }

    case 'torii': {
      const lintel1 = dy >= -R * 0.8 && dy <= -R * 0.62 && Math.abs(dx) <= R * 1.05;
      const lintel2 = dy >= -R * 0.55 && dy <= -R * 0.45 && Math.abs(dx) <= R * 0.85;
      const pillars = Math.abs(Math.abs(dx) - R * 0.45) <= 2.2 && dy >= -R * 0.62 && dy <= R * 0.95;
      return lintel1 || lintel2 || pillars;
    }

    case 'circles_offset': {
      const scale = p[0];
      const inC1 = Math.sqrt((dx + R * 0.3) * (dx + R * 0.3) + dy * dy) <= R * scale;
      const inC2 = Math.sqrt((dx - R * 0.3) * (dx - R * 0.3) + dy * dy) <= R * scale;
      return inC1 || inC2;
    }

    case 'vault': {
      const s = SHAPES_LIBRARY.find(sh => sh.key === 'hexagon');
      const outerHex = s ? isCellSelectedInShape(x, y, width, height, 'hexagon', zoom) : false;
      const innerRings = dist <= R * 0.68 && dist >= R * 0.45;
      const gearTicks = dist <= R * 0.82 && dist >= R * 0.62 && Math.abs(Math.sin(Math.atan2(dy, dx) * 6)) > 0.48;
      return outerHex && (innerRings || gearTicks || dist <= R * 0.22);
    }

    case 'wrench': {
      const ringHead = dist <= R * 0.52;
      const shaft = dx >= -R * 0.1 && dx <= R * 1.05 && Math.abs(dy) <= R * 0.18;
      const handleBack = dx >= R * 0.85 && dx <= R * 1.05 && Math.abs(dy) <= R * 0.28;
      const jawCut = ringHead && (dx <= -R * 0.15 && Math.abs(dy) <= R * 0.22);
      return (ringHead || shaft || handleBack) && !jawCut;
    }

    case 'screw': {
      const head = Math.abs(dx + R * 0.48) <= R * 0.32 && Math.abs(dy) <= R * 0.65;
      const shaft = dx >= -R * 0.16 && dx <= R * 0.95 && Math.abs(dy) <= R * 0.22;
      const threadTicks = dx >= -R * 0.16 && dx <= R * 0.85 && Math.abs(dy) <= R * 0.35 && Math.round(dx * 2) % 2 === 0;
      return head || shaft || threadTicks;
    }

    case 'anvil': {
      const body = Math.abs(dx) <= R * 0.55 && dy >= -R * 0.35 && dy <= R * 0.35;
      const hornLeft = dy >= -R * 0.35 && dy <= -R * 0.05 && dx < -R * 0.48 && dx >= -R * 1.02 && Math.abs(dy + R * 0.05) <= (dx + R * 0.48) * -0.45;
      const base = dy >= R * 0.35 && dy <= R * 0.85 && Math.abs(dx) <= R * (0.55 + (dy - R * 0.35)/(R*0.5) * 0.32);
      return body || hornLeft || base;
    }

    case 'wings': {
      const spread = p[0];
      const scaleY = p[1];
      const isSpurred = p[2] > 0;
      const a = Math.atan2(dy * scaleY, dx);
      const isWingMesh = Math.max(Math.abs(dx), Math.abs(dy)) <= R * spread && Math.abs(Math.sin(a * 4)) > 0.38 && dist <= R * 1.15;
      const isBody = dist <= R * 0.22 || (Math.abs(dx) <= 1.8 && Math.abs(dy) <= R);
      return isWingMesh || isBody;
    }

    case 'witch_hat': {
      const brim = dy >= R * 0.45 && dy <= R * 0.8 && Math.abs(dx) <= R * 1.15;
      const cone = dy < R * 0.55 && dy >= -R * 1.02 && Math.abs(dx) <= R * 0.42 * (1 - (dy + R * 0.45)/(R * 1.45));
      return brim || cone;
    }

    case 'potion': {
      const bulb = dist <= R * 0.66;
      const neck = Math.abs(dx) <= R * 0.18 && dy >= -R * 0.85 && dy <= -R * 0.5;
      const lip = Math.abs(dx) <= R * 0.28 && Math.abs(dy + R * 0.85) <= 2;
      return bulb || neck || lip;
    }

    case 'tree_circular': {
      const isTrunk = Math.abs(dx) <= R * 0.18 && dy >= 0 && dy <= R * 0.9;
      const isCanopy = Math.sqrt(dx * dx + (dy + R * 0.2) * (dy + R * 0.2)) <= R * 0.8;
      return isTrunk || isCanopy;
    }

    case 'horns': {
      const dXNorm = Math.abs(dx);
      const inHornCurve = dXNorm >= R * 0.12 && dXNorm <= R * 0.88 && Math.abs(dy - Math.sqrt(Math.abs(dXNorm - R*0.12)) * R * -0.85) <= 3.2;
      return inHornCurve || dist <= R * 0.28;
    }

    case 'egg_shape': {
      const taper = p[0];
      const shiftCurve = dy < 0 ? (1 - Math.abs(dy)/(R * 2.2) * taper) : 1;
      return (dx * dx) / (R * R * shiftCurve * shiftCurve) + (dy * dy) / (R * R * 0.82 * 0.82) <= 1.05;
    }

    case 'trident': {
      const shaft = Math.abs(dx) <= 1.5 && dy >= -R * 0.9 && dy <= R * 0.95;
      const crossbar = dy >= -R * 0.35 && dy <= -R * 0.22 && Math.abs(dx) <= R * 0.75;
      const prongs = dy < -R * 0.32 && dy >= -R * 0.92 && (Math.abs(dx) <= 1.5 || Math.abs(Math.abs(dx) - R * 0.68) <= 1.5);
      return shaft || crossbar || prongs;
    }

    case 'vortex': {
      const a = Math.atan2(dy, dx) - dist * 0.45;
      const sector = Math.abs(Math.sin(a * 4));
      return (sector > 0.42 && dist <= R * 1.05) || dist <= R * 0.25;
    }

    case 'ribbon_shape': {
      const capA = Math.sqrt(dx * dx + (dy + R * 0.35) * (dy + R * 0.35)) <= R * 0.45 && Math.sqrt(dx * dx + (dy + R * 0.35) * (dy + R * 0.35)) >= R * 0.22 && dy <= -R * 0.35;
      const legLeft = dx < 0 && Math.abs(dx - dy * 0.5 - R * 0.1) <= R * 0.15 && dy >= -R * 0.35 && dy <= R * 0.85;
      const legRight = dx > 0 && Math.abs(dx + dy * 0.5 - R * 0.1) <= R * 0.15 && dy >= -R * 0.35 && dy <= R * 0.85;
      return capA || legLeft || legRight;
    }

    case 'dna': {
      const a = dy * 0.5;
      const inS1 = Math.abs(dx - Math.sin(a) * R * 0.5) <= 1.8 && dist <= R;
      const inS2 = Math.abs(dx + Math.sin(a) * R * 0.5) <= 1.8 && dist <= R;
      const inConnectors = Math.abs(dx) <= R * 0.5 && Math.round(dy * 1.5) % 3 === 0;
      return inS1 || inS2 || inConnectors;
    }

    case 'invader': {
      const dXNorm = Math.abs(dx);
      const isBodyBox = dXNorm <= R * 0.75 && Math.abs(dy) <= R * 0.45;
      const isAntenna = dXNorm >= R * 0.38 && dXNorm <= R * 0.48 && dy >= -R * 0.75 && dy <= -R * 0.45;
      const isFeet = dXNorm >= R * 0.48 && dXNorm <= R * 0.68 && dy >= R * 0.45 && dy <= R * 0.82;
      return isBodyBox || isAntenna || isFeet;
    }

    case 'spider_web': {
      const radialSpikes = p[0];
      const a = Math.atan2(dy, dx);
      const isSectorCheck = Math.abs(Math.sin(a * (radialSpikes / 2))) < 0.12 && dist <= R * 1.1;
      const isRingRing = dist <= R && Math.abs(dist - R * 0.4) <= 1.8 || Math.abs(dist - R * 0.75) <= 1.8;
      return isSectorCheck || isRingRing || dist <= 3.2;
    }

    case 'castle': {
       const wall = Math.abs(dx) <= R * 0.8 && dy >= -R * 0.3 && dy <= R * 0.8;
       const towers = Math.abs(Math.abs(dx) - R * 0.65) <= R * 0.15 && dy >= -R * 0.7 && dy <= R * 0.8;
       const crenels = dy >= -R * 0.45 && dy <= -R * 0.3 && Math.abs(dx) <= R * 0.8 && Math.round(dx * 2) % 2 === 0;
       return wall || towers || crenels;
    }

    case 'crown_peak': {
      const isBase = dy >= R * 0.3 && dy <= R * 0.85 && Math.abs(dx) <= R * 0.85;
      const centerPeakHeight = -R * 0.8 + Math.abs(dx) * 1.25;
      const sidePeakHeight = -R * 0.52 + Math.abs(Math.abs(dx) - R * 0.65) * 1.25;
      const peakLimit = Math.min(centerPeakHeight, sidePeakHeight);
      const inCrownBody = dy >= peakLimit && dy <= R * 0.85 && Math.abs(dx) <= R * 0.85;
      
      const distToCenterJewel = Math.sqrt(dx * dx + (dy - (-R * 0.8)) * (dy - (-R * 0.8)));
      const distToSideJewel = Math.sqrt((Math.abs(dx) - R * 0.65) * (Math.abs(dx) - R * 0.65) + (dy - (-R * 0.52)) * (dy - (-R * 0.52)));
      const isJewel = distToCenterJewel <= R * 0.12 || distToSideJewel <= R * 0.1;
      
      return isBase || inCrownBody || isJewel;
    }

    case 'leaf_shape': {
      const peakX = p[1] || 0.22;
      const inLeaf = dist <= R && Math.abs(dy) <= Math.abs(dx) * 0.75 + R * peakX;
      return inLeaf;
    }

    case 'palm_tree': {
      const isTrunk = Math.abs(dx) <= R * 0.15 && dy >= -R * 0.2 && dy <= R * 0.9;
      const isFronds = dy < -R * 0.1 && dist <= R * 1.1 && Math.abs(Math.sin(Math.atan2(dy, dx) * 5)) > 0.45;
      return isTrunk || isFronds;
    }

    default:
      return dist <= R + 0.5;
  }
}

/**
 * Returns the exact zoom factor that scales a shape template so that it occupies between 60% and 85% of grid cells.
 */
export function calibrateZoomFactor(gridWidth: number, gridHeight: number, key: string): number {
  let bestZoom = 1.0;
  let closestDistToMid = Infinity;

  // Try different scaling factors to find the one that lands perfectly in the 60%-85% occupancy window
  for (let z = 0.6; z <= 1.8; z += 0.1) {
    let activeCells = 0;
    for (let x = 0; x < gridWidth; x++) {
      for (let y = 0; y < gridHeight; y++) {
        if (isCellSelectedInShape(x, y, gridWidth, gridHeight, key, z)) {
          activeCells++;
        }
      }
    }
    const ratio = activeCells / (gridWidth * gridHeight);
    if (ratio >= 0.60 && ratio <= 0.85) {
      return z; // Perfect match found!
    }
    const distToMid = Math.abs(ratio - 0.725);
    if (distToMid < closestDistToMid) {
      closestDistToMid = distToMid;
      bestZoom = z;
    }
  }

  return bestZoom;
}
