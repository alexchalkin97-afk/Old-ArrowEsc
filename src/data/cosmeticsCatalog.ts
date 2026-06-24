import { ShopItem, UserProfile } from '../types';

export function getCosmeticsCatalog(lang: 'en' | 'ru', profile: UserProfile): ShopItem[] {
  const isEn = lang === 'en';

  const themes: Omit<ShopItem, 'unlocked' | 'value'>[] = [
    { id: 'theme_classic', name: isEn ? 'Classic Slate' : 'Классический Металл', type: 'theme', cost: 0, currency: 'gems', description: isEn ? 'High-contrast minimalist default canvas' : 'Классическая высококонтрастная темная тема', requiredLevel: 1, rarity: 'common' },
    { id: 'theme_neon', name: isEn ? 'Neon Cyberpunk' : 'Киберпанк Неон', type: 'theme', cost: 12, currency: 'gems', description: isEn ? 'Dark futuristic glowing grids and purple lines' : 'Яркие неоновые оттенки и декоративная сетка', requiredLevel: 5, rarity: 'rare' },
    { id: 'theme_forest', name: isEn ? 'Emerald Forest' : 'Смарагдовый Лес', type: 'theme', cost: 2400, currency: 'coins', description: isEn ? 'Deep green environment with smooth woodland tones' : 'Органическая зеленая листва и мягкий мох', requiredLevel: 10, rarity: 'rare' },
    { id: 'theme_luxury', name: isEn ? 'Golden Luxury' : 'Золотая Роскошь', type: 'theme', cost: 45, currency: 'gems', description: isEn ? 'Elegant obsidian canvas with high-gloss metallic gold' : 'Глубокие золотые элементы на темном фоне', requiredLevel: 15, rarity: 'epic' },
    { id: 'theme_ice', name: isEn ? 'Glacial Ice' : 'Ледниковый Антарктик', type: 'theme', cost: 55, currency: 'gems', description: isEn ? 'Sub-zero canvas with crystalline frost highlights' : 'Морозные ветра и хрустальный лед', requiredLevel: 15, rarity: 'epic' },
    { id: 'theme_lava', name: isEn ? 'Volcanic Lava' : 'Вулканическая Лава', type: 'theme', cost: 90, currency: 'gems', description: isEn ? 'Igneous glowing chambers and liquid magma borders' : 'Расплавленный камень и обжигающее пламя', requiredLevel: 20, rarity: 'legendary' },
    { id: 'theme_cyberpunk', name: isEn ? 'Neo-Tokyo Cyber' : 'Неоновый Сити-8', type: 'theme', cost: 100, currency: 'gems', description: isEn ? 'Synthetic future dystopia with hot neon lasers' : 'Полноценный ночной мегаполис будущего', requiredLevel: 25, rarity: 'legendary' },
    { id: 'theme_galaxy', name: isEn ? 'Spiral Galaxy' : 'Сверхновая Галактика', type: 'theme', cost: 150, currency: 'gems', description: isEn ? 'Ultimate cosmic space with interstellar nebulas' : 'Космическая бездна и сияющие созвездия', requiredLevel: 30, rarity: 'mythic' },
    { id: 'theme_pastel', name: isEn ? 'Pastel Dream' : 'Пастельная Мечта', type: 'theme', cost: 600, currency: 'coins', description: isEn ? 'Soft warm peach and lavender color tones' : 'Мягкие теплые оттенки персика и нежной лаванды', requiredLevel: 3, rarity: 'common' },
    { id: 'theme_steampunk', name: isEn ? 'Steampunk Copper' : 'Стимпанк Медь', type: 'theme', cost: 4500, currency: 'coins', description: isEn ? 'Brass components and clockwork metallic gears' : 'Латунные шестеренки и медный металлический налет', requiredLevel: 12, rarity: 'epic' },
    { id: 'theme_terminal', name: isEn ? 'Retro Terminal' : 'Ретро Терминал', type: 'theme', cost: 40, currency: 'gems', description: isEn ? 'Monochrome green matrix hacking screen' : 'Зеленый монохромный интерфейс хакерского терминала', requiredLevel: 8, rarity: 'epic' },
    { id: 'theme_royal', name: isEn ? 'Royal Purple' : 'Королевский Пурпур', type: 'theme', cost: 20, currency: 'gems', description: isEn ? 'Majestic deep purple velvet with gold trimmings' : 'Величественный темно-пурпурный бархат с золотом', requiredLevel: 14, rarity: 'rare' },
    { id: 'theme_autumn', name: isEn ? 'Autumn Orchard' : 'Осенний Сад', type: 'theme', cost: 1800, currency: 'coins', description: isEn ? 'Warm orange leaves and maple tree aesthetics' : 'Теплое золото опадающих листьев клена', requiredLevel: 7, rarity: 'rare' },
    { id: 'theme_desert', name: isEn ? 'Desert Oasis' : 'Пустынный Оазис', type: 'theme', cost: 800, currency: 'coins', description: isEn ? 'Sandy beige plates and deep turquoise wells' : 'Песчаный бежевый фон и глубокая бирюза', requiredLevel: 6, rarity: 'common' },
    { id: 'theme_candy', name: isEn ? 'Candy Land' : 'Карамельный Рай', type: 'theme', cost: 1200, currency: 'coins', description: isEn ? 'Bright sugary pinks and sweet blue stripes' : 'Яркие зефирные тона и карамельные трости', requiredLevel: 9, rarity: 'rare' },
    { id: 'theme_ocean', name: isEn ? 'Deep Ocean' : 'Морская Бездна', type: 'theme', cost: 35, currency: 'gems', description: isEn ? 'Abyssal navy currents and coral pink accents' : 'Глубинные темно-синие течения и коралловый риф', requiredLevel: 11, rarity: 'epic' },
    { id: 'theme_haunted', name: isEn ? 'Spooky Haunted' : 'Призрачный Замок', type: 'theme', cost: 32, currency: 'gems', description: isEn ? 'Eerie purple mists and pumpkin orange nodes' : 'Мрачные фиолетовые туманы и тыквенные огни', requiredLevel: 13, rarity: 'epic' },
    { id: 'theme_ancient', name: isEn ? 'Ancient Temple' : 'Древний Храм', type: 'theme', cost: 18, currency: 'gems', description: isEn ? 'Mossy weathered gray stone brick grids' : 'Заросший мхом выветренный серый песчаник', requiredLevel: 16, rarity: 'rare' },
    { id: 'theme_chalkboard', name: isEn ? 'Chalk Minimalist' : 'Школьная Доска', type: 'theme', cost: 500, currency: 'coins', description: isEn ? 'Chalk drawings on a clean school board text' : 'Следы цветного мела на матовой школьной доске', requiredLevel: 2, rarity: 'common' },
    { id: 'theme_vaporwave', name: isEn ? 'Vaporwave Sunset' : 'Вайб Стенки-80', type: 'theme', cost: 80, currency: 'gems', description: isEn ? 'Retro 1980s synth sunset grid and wireframes' : 'Аналоговый ретро-кибер закат 80-х годов', requiredLevel: 18, rarity: 'legendary' }
  ];

  const skins: Omit<ShopItem, 'unlocked' | 'value'>[] = [
    { id: 'skin_default', name: isEn ? 'Default Aero' : 'Стандартные Aero', type: 'skin', cost: 0, currency: 'gems', description: isEn ? 'Classic styling matching the selected theme' : 'Стандартные стрелки, меняющие цвет под тему', requiredLevel: 1, rarity: 'common' },
    { id: 'skin_wood', name: isEn ? 'Warm Oak Wood' : 'Деревянные Rustic', type: 'skin', cost: 500, currency: 'coins', description: isEn ? 'Rich organic wood textures with bark grain' : 'Экологичные текстуры отполированного дерева', requiredLevel: 1, rarity: 'common' },
    { id: 'skin_neon', name: isEn ? 'Hot Plasma Neon' : 'Неоновые Lightwave', type: 'skin', cost: 12, currency: 'gems', description: isEn ? 'Electric glowing outline vectors with neon blooms' : 'Светящиеся пульсирующие неоновые лампы', requiredLevel: 5, rarity: 'rare' },
    { id: 'skin_crystal', name: isEn ? 'Diamond Crystal' : 'Хрустальные Crystalline', type: 'skin', cost: 35, currency: 'gems', description: isEn ? 'Facet cut translucent crystalline glass diamonds' : 'Блестящие грани прозрачного хрусталя', requiredLevel: 10, rarity: 'epic' },
    { id: 'skin_metal', name: isEn ? 'Titanium Alloy' : 'Стальные Металлические', type: 'skin', cost: 45, currency: 'gems', description: isEn ? 'Brushed metal with carbon fiber elements' : 'Прочная шлифованная сталь с заклепками', requiredLevel: 15, rarity: 'epic' },
    { id: 'skin_cyber', name: isEn ? 'Cybernetic Vector' : 'Кибер Сетка', type: 'skin', cost: 100, currency: 'gems', description: isEn ? 'Laser projection holograms with matrix grid lines' : 'Голографические лазерные векторные указатели', requiredLevel: 20, rarity: 'legendary' },
    { id: 'skin_obsidian', name: isEn ? 'Dark Obsidian' : 'Реактивный Обсидиан', type: 'skin', cost: 120, currency: 'gems', description: isEn ? 'Glossy deep black volcanic glass shard arrows' : 'Глянцевое темно-черное вулканическое стекло', requiredLevel: 25, rarity: 'legendary' },
    { id: 'skin_golden', name: isEn ? 'Imperial Gold' : 'Императорское Золото', type: 'skin', cost: 250, currency: 'gems', description: isEn ? 'Chased 24k gold leaf layout for royalty' : 'Роскошная позолота с алмазной гравировкой', requiredLevel: 30, rarity: 'mythic' },
    { id: 'skin_prestige_gold', name: isEn ? '👑 Golden Arrows' : '👑 Золотые Стрелы Престижа', type: 'skin', cost: 300, currency: 'gems', description: isEn ? 'Prestige: Solid stars gold alloy' : 'Престиж: Слитки чистейшего звездного золота', requiredLevel: 40, rarity: 'mythic' },
    { id: 'skin_prestige_diamond', name: isEn ? '💎 Diamond Arrows' : '💎 Алмазные Стрелы Престижа', type: 'skin', cost: 400, currency: 'gems', description: isEn ? 'Prestige: Gleaming interstellar diamonds' : 'Престиж: Искрящиеся чистые алмазы бесконечности', requiredLevel: 45, rarity: 'mythic' },
    { id: 'skin_prestige_plasma', name: isEn ? '🔥 Plasma Arrows' : '🔥 Плазменные Стрелы Престижа', type: 'skin', cost: 500, currency: 'gems', description: isEn ? 'Prestige: Superheated ionic plasma jets' : 'Престиж: Раскаленный поток ионизированной плазмы', requiredLevel: 50, rarity: 'mythic' },
    { id: 'skin_prestige_void', name: isEn ? '🌌 Void Arrows' : '🌌 Стрелы Пустоты Престижа', type: 'skin', cost: 600, currency: 'gems', description: isEn ? 'Prestige: Singularities absorbing all light' : 'Престиж: Черные дыры, всасывающие весь свет', requiredLevel: 50, rarity: 'mythic' },
    { id: 'skin_prestige_cosmic', name: isEn ? '✨ Cosmic Arrows' : '✨ Космические Стрелы Престижа', type: 'skin', cost: 1000, currency: 'gems', description: isEn ? 'Prestige: Absolute mastery of space-time contours' : 'Престиж: Абсолютный контроль над тканью космоса', requiredLevel: 50, rarity: 'mythic' },
    { id: 'skin_feather', name: isEn ? 'Feather Arrow' : 'Перо Сирина', type: 'skin', cost: 750, currency: 'coins', description: isEn ? 'Delicate avian feathers crafted for elegant glide' : 'Легкие скользящие птичьи перья', requiredLevel: 2, rarity: 'common' },
    { id: 'skin_paper', name: isEn ? 'Paper Airplane' : 'Бумажный Самолетик', type: 'skin', cost: 1000, currency: 'coins', description: isEn ? 'Folded loose leaf origami airplane glider' : 'Простой сложенный бумажная фигурка оригами', requiredLevel: 4, rarity: 'common' },
    { id: 'skin_laser', name: isEn ? 'Crimson Laser' : 'Рубиновый Лазер', type: 'skin', cost: 2200, currency: 'coins', description: isEn ? 'Concentrated optical beam line pointers' : 'Сконцентрированный красный луч оптического лазера', requiredLevel: 8, rarity: 'rare' },
    { id: 'skin_ghost', name: isEn ? 'Ethereal Ghost' : 'Иллюзорный Призрак', type: 'skin', cost: 2800, currency: 'coins', description: isEn ? 'Semi-transparent hazy phantasm outlines' : 'Полупрозрачные зыбкие спектральные полосы', requiredLevel: 12, rarity: 'rare' },
    { id: 'skin_rainbow', name: isEn ? 'Rainbow Ribbon' : 'Радужная Лента', type: 'skin', cost: 40, currency: 'gems', description: isEn ? 'Vibrant seven-color scrolling neon streams' : 'Красочно переливающийся шелковый спектр', requiredLevel: 16, rarity: 'epic' },
    { id: 'skin_runestone', name: isEn ? 'Rune Engravings' : 'Письменность Рун', type: 'skin', cost: 42, currency: 'gems', description: isEn ? 'Celtic runestone markings glowing with mana' : 'Кельтские узоры, светящиеся магической энергией', requiredLevel: 18, rarity: 'epic' },
    { id: 'skin_steampunk_gear', name: isEn ? 'Steampunk Cog' : 'Шестерни Стимпанка', type: 'skin', cost: 6000, currency: 'coins', description: isEn ? 'Chubby brass rods and dynamic mechanical teeth' : 'Латунные зубчатые колеса и заклепки', requiredLevel: 22, rarity: 'epic' }
  ];

  const sounds: Omit<ShopItem, 'unlocked' | 'value'>[] = [
    { id: 'sound_classic', name: isEn ? 'Clean Acoustic' : 'Классическое аудио', type: 'sound', cost: 0, currency: 'gems', description: isEn ? 'Standard organic clicks and clean tone arcs' : 'Приятные классические щелчки и мягкий звук', requiredLevel: 1, rarity: 'common' },
    { id: 'sound_retro', name: isEn ? '8-Bit Retro' : '8-Битро Ретро', type: 'sound', cost: 500, currency: 'coins', description: isEn ? 'Classic square wave chiptunes of retro arcades' : 'Аркадный квадратный синтезатор старых консолей', requiredLevel: 1, rarity: 'common' },
    { id: 'sound_arcade', name: isEn ? 'Vibrant Arcade' : 'Драйвовый Аркада', type: 'sound', cost: 800, currency: 'coins', description: isEn ? 'Double coin pops and bubbly winning alerts' : 'Звон монет и веселый тембр выигрыша', requiredLevel: 4, rarity: 'common' },
    { id: 'sound_scifi', name: isEn ? 'Frequency Sci-Fi' : 'Научная Фантастика', type: 'sound', cost: 18, currency: 'gems', description: isEn ? 'Interplanetary sweeps and electromagnetic hums' : 'Импульсы электромага развертки и космос', requiredLevel: 8, rarity: 'rare' },
    { id: 'sound_orchestral', name: isEn ? 'Epic Orchestral' : 'Эпичный Оркестр', type: 'sound', cost: 35, currency: 'gems', description: isEn ? 'Majestic brass sirens and dramatic cello slides' : 'Величественные фанфары духовых и смычки', requiredLevel: 12, rarity: 'epic' },
    { id: 'sound_synthwave', name: isEn ? 'Synthwave Dream' : 'Синтвейв Мечта', type: 'sound', cost: 80, currency: 'gems', description: isEn ? 'Warm vintage analog synth chords and retro sweeps' : 'Аналоговые басовые сиквенсы с драм-машиной', requiredLevel: 16, rarity: 'legendary' },
    { id: 'sound_asmr', name: isEn ? 'ASMR Paper' : 'Шорох Бумаги (ASMR)', type: 'sound', cost: 600, currency: 'coins', description: isEn ? 'Soft crisp paper folding and crinkling trigger clicks' : 'Мягкий шелест переворачиваемых страниц', requiredLevel: 2, rarity: 'common' },
    { id: 'sound_glass', name: isEn ? 'Glass Taps' : 'Стеклянный Перезвон', type: 'sound', cost: 12, currency: 'gems', description: isEn ? 'Crystalline chime hits and high-frequency clinks' : 'Нежные щелчки тонкого хрустального бокала', requiredLevel: 6, rarity: 'rare' },
    { id: 'sound_keyboard', name: isEn ? 'Mechanical Clacks' : 'Механическая Выемка', type: 'sound', cost: 1000, currency: 'coins', description: isEn ? 'Heavy satisfying tactile mechanical keyboard clicks' : 'Громкий стук кликающих механических синих свичей', requiredLevel: 3, rarity: 'common' },
    { id: 'sound_bubble', name: isEn ? 'Bubble Pops' : 'Пузырчатый Панель', type: 'sound', cost: 1200, currency: 'coins', description: isEn ? 'Juicy bubbles pop popping under your finger' : 'Лопающиеся воздушные шарики упаковочной пленки', requiredLevel: 5, rarity: 'common' },
    { id: 'sound_bass', name: isEn ? 'Sub Bass Drop' : 'Мощный Саб-Бас', type: 'sound', cost: 3200, currency: 'coins', description: isEn ? 'Chest-rattling low electronic bass drops on moves' : 'Вибрация ультра-низкого электронного сабвуфера', requiredLevel: 10, rarity: 'rare' },
    { id: 'sound_portal', name: isEn ? 'Quantum Portal' : 'Врата Квантума', type: 'sound', cost: 40, currency: 'gems', description: isEn ? 'Swirling phase vortex warp triggers and deep whines' : 'Крутящийся фазовый вортекс искривления звука', requiredLevel: 14, rarity: 'epic' },
    { id: 'sound_nature', name: isEn ? 'Forest Whispers' : 'Шорох Ветвей', type: 'sound', cost: 2500, currency: 'coins', description: isEn ? 'Gentle wind rustles and fluting bird call melodies' : 'Дуновение лесного бриза со свистом певчих птиц', requiredLevel: 7, rarity: 'rare' },
    { id: 'sound_metal_chords', name: isEn ? 'Heavy Guitar Riffs' : 'Гитарный Дисторшн', type: 'sound', cost: 45, currency: 'gems', description: isEn ? 'Crunchy distorted heavy metal guitar chords on exit' : 'Скрежещущие перегруженные роковые соло риффы', requiredLevel: 18, rarity: 'epic' },
    { id: 'sound_beatbox', name: isEn ? 'Art Beats' : 'Битбокс Труппа', type: 'sound', cost: 100, currency: 'gems', description: isEn ? 'Human mouth sibilant vocalized kicks and hi-hats' : 'Имитация перкуссии и ударных голосом артиста', requiredLevel: 25, rarity: 'legendary' }
  ];

  const particles: Omit<ShopItem, 'unlocked' | 'value'>[] = [
    { id: 'particle_classic', name: isEn ? 'Standard Dust' : 'Стандартный след', type: 'particle', cost: 0, currency: 'gems', description: isEn ? 'Light physical smoke clouds drifting away' : 'Простые серые клубы физического тумана при сборке', requiredLevel: 1, rarity: 'common' },
    { id: 'particle_stars', name: isEn ? 'Cosmic Stars' : 'Космические Звезды', type: 'particle', cost: 550, currency: 'coins', description: isEn ? 'Tiny twinkling dynamic yellow sparkling star nodes' : 'Следы крошечных сверкающих желтых звезд', requiredLevel: 2, rarity: 'common' },
    { id: 'particle_sparks', name: isEn ? 'Amber Sparks' : 'Каскад Искр', type: 'particle', cost: 2000, currency: 'coins', description: isEn ? 'Glowing molten thermal embers spraying outward' : 'Жаркие вылетающие крупицы сварочной смеси', requiredLevel: 6, rarity: 'rare' },
    { id: 'particle_glitter', name: isEn ? 'Rainbow Glitter' : 'Радужные Блестки', type: 'particle', cost: 30, currency: 'gems', description: isEn ? 'Chromatic multi-colored high contrast sequins' : 'Разноцветная россыпь радужного глиттера', requiredLevel: 11, rarity: 'epic' },
    { id: 'particle_supernova', name: isEn ? 'Supernova Blast' : 'Космическая Сверхновая', type: 'particle', cost: 90, currency: 'gems', description: isEn ? 'Radial high velocity compression rings of stellar gas' : 'Кольца звездного газа, расходящиеся при клике', requiredLevel: 18, rarity: 'legendary' },
    { id: 'particle_aurora', name: isEn ? 'Aurora Borealis' : 'Северное Сияние', type: 'particle', cost: 150, currency: 'gems', description: isEn ? 'Dancing atmospheric curtains of shifting green plasma' : 'Волнистые танцующие занавесы полярного свечения', requiredLevel: 28, rarity: 'mythic' },
    { id: 'particle_bubbles', name: isEn ? 'Water Bubbles' : 'Водные Пузырьки', type: 'particle', cost: 700, currency: 'coins', description: isEn ? 'Rising transparent water droplets popping flatly' : 'Взлетающие водяные бульки разных диаметметров', requiredLevel: 3, rarity: 'common' },
    { id: 'particle_leaves', name: isEn ? 'Swirling Leaves' : 'Листопад Осени', type: 'particle', cost: 900, currency: 'coins', description: isEn ? 'Crimson and gold leaves float blowing and twirling' : 'Красивые красные и рыжие кружащиеся листья', requiredLevel: 5, rarity: 'common' },
    { id: 'particle_snow', name: isEn ? 'Snow Flurry' : 'Снежный Буран', type: 'particle', cost: 2200, currency: 'coins', description: isEn ? 'Cold frozen snow geometric crystals swirling out' : 'Красивые резные шестиугольные белые снежинки', requiredLevel: 8, rarity: 'rare' },
    { id: 'particle_cyber_pop', name: isEn ? 'Cyber Grid Pops' : 'Вспышки Пикселей', type: 'particle', cost: 2800, currency: 'coins', description: isEn ? 'Square neon digital chunks that fade aggressively' : 'Квадратные неоновые кубики пиксельной пыли', requiredLevel: 10, rarity: 'rare' },
    { id: 'particle_pixie', name: isEn ? 'Pixie Stardust' : 'Волшебная Пыльца', type: 'particle', cost: 35, currency: 'gems', description: isEn ? 'Magical golden shimmering sparkles floating gracefully' : 'Сияющая золотом сказочная пыльца фей', requiredLevel: 14, rarity: 'epic' },
    { id: 'particle_plasma_fire', name: isEn ? 'Solar Plasma' : 'Протуберанцы Солнца', type: 'particle', cost: 40, currency: 'gems', description: isEn ? 'Hot flaring red ionic solar flares expanding heavy' : 'Сгустки бурлящего огня и ослепительной плазмы', requiredLevel: 16, rarity: 'epic' },
    { id: 'particle_hearts', name: isEn ? 'Hearts Overflow' : 'Святыня Сердец', type: 'particle', cost: 80, currency: 'gems', description: isEn ? 'Sweet tiny pink romantic hearts drifting upward' : 'Красные и розовые валентинки, улетающие вверх', requiredLevel: 20, rarity: 'legendary' },
    { id: 'particle_matrix', name: isEn ? 'Digital Rain' : 'Код Матрицы', type: 'particle', cost: 100, currency: 'gems', description: isEn ? 'Vertical columns of falling binary green neon digits' : 'Ниспадающие струи зеленых двоичных символов', requiredLevel: 25, rarity: 'legendary' },
    { id: 'particle_gold_coins', name: isEn ? 'Coin Fountain' : 'Фонтан Монеток', type: 'particle', cost: 250, currency: 'gems', description: isEn ? 'Prestige: Literal golden coins splashing and tumbling' : 'Престиж: Искрящиеся золотые монетки во все стороны', requiredLevel: 35, rarity: 'mythic' }
  ];

  const backgrounds: Omit<ShopItem, 'unlocked' | 'value'>[] = [
    { id: 'bg_slate', name: isEn ? 'Solid Night Slate' : 'Сланцевая Полночь', type: 'background', cost: 0, currency: 'gems', description: isEn ? 'Classic solid dark slate visual styling' : 'Стандартный залитый сплошной глубокий сланец', requiredLevel: 1, rarity: 'common' },
    { id: 'bg_cosmos', name: isEn ? 'Starry Nebula' : 'Звездная Туманность', type: 'background', cost: 15, currency: 'gems', description: isEn ? 'Glimmering space dust with rotating vortex clusters' : 'Звездная космическая бездна с мерцающей пылью', requiredLevel: 4, rarity: 'rare' },
    { id: 'bg_matrix', name: isEn ? 'Falling Digits' : 'Бинарный Занавес', type: 'background', cost: 20, currency: 'gems', description: isEn ? 'Grid lines streaming synthetic codes terminal screen' : 'Колонки падающих символов кода терминала', requiredLevel: 8, rarity: 'rare' },
    { id: 'bg_cafe', name: isEn ? 'Cozy Coffee Shop' : 'Уютная Кофейня', type: 'background', cost: 1500, currency: 'coins', description: isEn ? 'Comfortable wooden panel with ambient soft blur' : 'Панель теплого дерева со светящимися лампами', requiredLevel: 6, rarity: 'common' },
    { id: 'bg_grid', name: isEn ? 'Cyber Grid lines' : 'Кибернетическая Сетка', type: 'background', cost: 35, currency: 'gems', description: isEn ? 'Vaporwave glowing blueprints and horizon rays' : 'Инженерные чертежи с неоновыми лучами заката', requiredLevel: 11, rarity: 'epic' },
    { id: 'bg_meadow', name: isEn ? 'Sunny Meadow' : 'Солнечная Поляна', type: 'background', cost: 2000, currency: 'coins', description: isEn ? 'Warm organic grassy greens with warm lighting blobs' : 'Свежая изумрудная трава и мягкие блики солнца', requiredLevel: 5, rarity: 'common' },
    { id: 'bg_bamboo', name: isEn ? 'Zen Bamboo' : 'Бамбуковый Дзен', type: 'background', cost: 3000, currency: 'coins', description: isEn ? 'Soothed bamboo stems silhouettes filtering soft moon' : 'Успокаивающие стебли бамбука под полной луной', requiredLevel: 10, rarity: 'rare' },
    { id: 'bg_parchment', name: isEn ? 'Ancient Library' : 'Винтажный Пергамент', type: 'background', cost: 40, currency: 'gems', description: isEn ? 'Cracked aged leather texture with faded lines' : 'Старый пожелтевший пергамент с трещинками', requiredLevel: 15, rarity: 'epic' },
    { id: 'bg_aurora', name: isEn ? 'Chilled Aurora Sky' : 'Полярный Зенит', type: 'background', cost: 90, currency: 'gems', description: isEn ? 'Glacial mountain peaks with flowing auroras backdrop' : 'Ледяные вершины на фоне пульсирующего сияния', requiredLevel: 22, rarity: 'legendary' },
    { id: 'bg_lava_ash', name: isEn ? 'Sulfuric Caldera' : 'Серная Кальдера', type: 'background', cost: 120, currency: 'gems', description: isEn ? 'Cracked heavy volcanic soils with core magma leaks' : 'Треснувшая корка лавы с огненными разломами', requiredLevel: 28, rarity: 'legendary' }
  ];

  const uistyles: Omit<ShopItem, 'unlocked' | 'value'>[] = [
    { id: 'ui_classic', name: isEn ? 'Classic Rounded UI' : 'Классический Скругленный', type: 'uistyle', cost: 0, currency: 'gems', description: isEn ? 'Modern smooth curves and clean light layout aesthetics' : 'Скругленные углы и аккуратный светлый дизайн', requiredLevel: 1, rarity: 'common' },
    { id: 'ui_sharp', name: isEn ? 'Sleek Sharp UI' : 'Строгие Острые Углы', type: 'uistyle', cost: 1200, currency: 'coins', description: isEn ? 'Brutalist angular boxes with technical text displays' : 'Массивные угловатые контейнеры и монохромный вид', requiredLevel: 3, rarity: 'common' },
    { id: 'ui_neumorph', name: isEn ? 'Neumorphic Softness' : 'Неоморфический Софт', type: 'uistyle', cost: 2500, currency: 'coins', description: isEn ? 'Extruded plastic card buttons with organic shadows' : 'Выдавленный белый пластик с матовыми тенями', requiredLevel: 7, rarity: 'rare' },
    { id: 'ui_chrome', name: isEn ? 'Liquid Polished Chrome' : 'Жидкий Хромированный', type: 'uistyle', cost: 35, currency: 'gems', description: isEn ? 'High gloss liquid metal edges with reflection shine' : 'Зеркальные жидкие панели со стальным блеском', requiredLevel: 12, rarity: 'epic' },
    { id: 'ui_golden_dust', name: isEn ? 'Royal Gold Frame' : 'Королевская Позолота', type: 'uistyle', cost: 45, currency: 'gems', description: isEn ? 'Fine elegant gold trimmings and diamond studs borders' : 'Изящный золотой ободок с мелкими рубинами в карточках', requiredLevel: 18, rarity: 'epic' },
    { id: 'ui_retro_invader', name: isEn ? 'Pixelated LCD Retro' : 'Игровой Автомат 1980', type: 'uistyle', cost: 20, currency: 'gems', description: isEn ? 'Old school greenish scanline monitors typography' : 'ЭЛТ телевизор с разверткой строк и пикселями', requiredLevel: 9, rarity: 'rare' },
    { id: 'ui_minimal_slate', name: isEn ? 'Minimalist Slate' : 'Абсолютный Дзен', type: 'uistyle', cost: 800, currency: 'coins', description: isEn ? 'Ultra lightweight invisible boundaries clean gray borders' : 'Почти невидимые тонкие контуры без лишних теней', requiredLevel: 2, rarity: 'common' },
    { id: 'ui_bio_slime', name: isEn ? 'Radioactive Biopunk' : 'Биопанк Мутаген', type: 'uistyle', cost: 50, currency: 'gems', description: isEn ? 'Chemical toxic green fluid border leaks cyber style' : 'Стекающий ядовитый неоновый мутаген по границам', requiredLevel: 14, rarity: 'epic' },
    { id: 'ui_brass_punk', name: isEn ? 'Clockwork Brass' : 'Латунный Завод', type: 'uistyle', cost: 100, currency: 'gems', description: isEn ? 'Riveted sheet metals with pressure gauge steam meters' : 'Стыки медных листов с манометрами и трубками', requiredLevel: 20, rarity: 'legendary' },
    { id: 'ui_magma_melt', name: isEn ? 'Prestige Obsidian Gold' : 'Престиж Обсидиан и Пламя', type: 'uistyle', cost: 250, currency: 'gems', description: isEn ? 'Melted liquid gold channels cut in glossy basalt' : 'Каналы жидкого золота, прорезанные в базальте', requiredLevel: 35, rarity: 'mythic' }
  ];

  // Helper function to check if item is unlocked in user profile
  const isUnlocked = (item: Omit<ShopItem, 'unlocked' | 'value'>): boolean => {
    switch (item.type) {
      case 'theme': {
        const val = item.id.replace('theme_', '');
        return profile.unlockedThemes?.includes(val) || false;
      }
      case 'skin': {
        const val = item.id.replace('skin_', '');
        return profile.unlockedSkins?.includes(val) || false;
      }
      case 'sound': {
        const val = item.id.replace('sound_', '');
        return profile.unlockedSoundPacks?.includes(val) || false;
      }
      case 'particle': {
        const val = item.id.replace('particle_', '');
        return profile.unlockedParticlePacks?.includes(val) || false;
      }
      case 'background':
        return profile.unlockedBackgrounds?.includes(item.id) || false;
      case 'uistyle':
        return profile.unlockedUiStyles?.includes(item.id) || false;
      default:
        return false;
    }
  };

  // Compile full array
  const fullList: ShopItem[] = [
    ...themes.map(t => ({ ...t, value: t.id.replace('theme_', ''), unlocked: isUnlocked(t) })),
    ...skins.map(s => ({ ...s, value: s.id.replace('skin_', ''), unlocked: isUnlocked(s) })),
    ...sounds.map(snd => ({ ...snd, value: snd.id.replace('sound_', ''), unlocked: isUnlocked(snd) })),
    ...particles.map(p => ({ ...p, value: p.id.replace('particle_', ''), unlocked: isUnlocked(p) })),
    ...backgrounds.map(b => ({ ...b, value: b.id, unlocked: isUnlocked(b) })),
    ...uistyles.map(u => ({ ...u, value: u.id, unlocked: isUnlocked(u) }))
  ];

  return fullList;
}
