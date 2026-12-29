// ==========================================

// DCARD V28 — МОДУЛЬ ДАНИХ (js/data.js)

// Рідкості, назви, SVG-ілюстрації, Кодекс, Арени та Статуси

// ==========================================

const R = [
 { n: "Зелена", c: "#3e9b5f", w: 34, d: 12, h: 10 },
 { n: "Синя", c: "#3b82c4", w: 28, d: 18, h: 15 },
 { n: "Фіолетова", c: "#9461c9", w: 20, d: 25, h: 22 },
 { n: "Червона", c: "#c4453f", w: 12, d: 35, h: 30 },
 { n: "Легендарна", c: "#e0b02c", w: 6, d: 50, h: 45 }
];

const NAMES = {
 d: ["Кремінь","Кинджал","Тризуб","Серп Ареса","Меч Титана"],
 h: ["Оливка","Амфора","Амброзія","Нектар","Золоте руно"],
 p: ["Цикута","Жовч","Іхор Гідри","Кров Ехідни","Гідра Лерни"],
 g: ["Мирт","Лотос","Дар Гігеї","Мед Богів","Ікор богів"],
 s: "Егіда",
 v: "Сатаня",
 f: "Гефест",
 m: "Щит Персея",
 z: "Громовиця",
 x: "Танатос",
 u: "Хускад",
 w: "Дивна угода",
 k: "Сковорода",
 b: "Барабан",
 r: "Блад",
 i: "Крижаний Щит",
 o: "Мйольнір",
 a: "Аґнеястра",
 t: "Шип рози",
 e: "Преферанс",
 n: "Благословення Ра",
 q: "Око Медузи",
 y: "Крижана голка",
 j: "Ікло Фафніра",
 l: "Кайдани Фантома",
 c: "Мімікрія",
 H: "Хвиля прибою",
 D: "Праща Давида",
 A: "Смола Аїда",
 C: "Лезо Хаоса",
 S: "Камінь Сизифа",
 P: "Жало Скорпіона",
 F: "Фіал Асклепія",
 T: "Панцир Черепахи",
 W: "Батіг Фурії",
 G: "Колісниця Геліоса",
 L: "Спис Ахілла",
 E: "Прокляття Ереба",
 B: "Чаша Геби",
 K: "Кров Титана",
 N: "Терези Немезиди",
 I: "Палиця", J: "Ніж", M: "Сокира", O: "Кастет", Q: "Дротик", R: "Арбалет", U: "Лук", V: "Булава", X: "Молот", Y: "Подвійний клинок", Z: "Пробійник",
 1: "Яблуко", 2: "Хліб", 3: "Трави", 4: "Молоко", 5: "Настоянка", 6: "Аптечка",
 7: "Вихор Харибди", 8: "Лоза Діоніса",
 9: "Дестрояр", 0: "Рука Мідаса",
 α: "Праща Мисливця", β: "Клевок Гарпії", γ: "Удар Праці", δ: "Дротик Пельтаста", ε: "Шрам Найманця",
 ζ: "Клинок Борея", η: "Стріла Аполлона",
 θ: "Клеймо Мойр", ι: "Вихор Скілли",
 κ: "Гнів Ареса", λ: "Молот Тіфону", μ: "Удар Горгони", ν: "Кара Вогню",
 ξ: "Длань Зевса", ω: "Кара Харона",
 π: "Ячмінь", ρ: "Ромашка", σ: "Корінь Женьшеню",
 τ: "Ключ Джерела", υ: "Крила Зефіра",
 φ: "Дзеркало Нікти", χ: "Іскра Гестії", ψ: "Квітка Персефони", Γ: "Ехо Аркадії",
 Δ: "Жертовний Кубок", Φ: "Кров Саламандри",
 Ω: "Дерево Життя",
 Σ: "Дзеркало Нарциса",
 Θ: "Кайдани Кроноса",
 Λ: "Нить Аріадни",
 Ψ: "Скипетр Аїда",
 Π: "Колесо Фортуни",
 Б: "Бронзовий Спис",
 Д: "Стріла Артеміди",
 Г: "Удар Гопліта",
 П: "Праща Пастуха",
 Ц: "Укус Цербера",
 Ж: "Іскра Гефеста",
 Ш: "Хвиля Посейдона",
 Ю: "Вітер Борея",
 Ф: "Прах Фенікса",
 Й: "Кров Горгони",
 И: "Гнів Немезиди",
 Ч: "Кості Долі",
 Щ: "Мінос",
 Я: "Попіл Трої",
 Ї: "Спис Афіни",
 Л: "Лабіринт Дедала",
 Є: "Пандора",
 Н: "Спис Немезиди",
 е: "Келих переливу",
 А: "Печатка Аїда",
 Т: "Терези Феміди",
 Ґ: "Геліос",
 Ξ: "Тінь Гермеса",
 Υ: "Пісня Сирен",
 Χ: "Паща Цербера",
 б: "Подорожник",
 г: "Бинт легіонера",
 д: "Фляга мандрівника",
 ж: "Медовий пряник",
 з: "Джерельна роса",
 и: "Амулет Скарабея",
 й: "Лісовий мох",
 л: "Поцілунок Валькірії",
 м: "Папороть-квітка",
 п: "Серце Голема",
 ф: "Кров Дракона",
 ц: "Благословення Перуна",
 ч: "Яблука Ідунн",
 ш: "Філософський камінь",
 щ: "Джерело Вічної Молодості"
};


// ===== КАСТОМНІ ВЕКТОРНІ ІКОНКИ ІНТЕРФЕЙСУ (БЕЗ СИСТЕМНИХ ЕМОДЗІ) =====
const UI_IC = {
 gear: `<svg class="ui-svg ui-lg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v2.4M12 19.6V22M4.93 4.93l1.7 1.7M17.37 17.37l1.7 1.7M2 12h2.4M19.6 12H22M4.93 19.07l1.7-1.7M17.37 6.63l1.7-1.7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="7.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="3 2.5"/></svg>`,
 book: `<svg class="ui-svg ui-lg" viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16z" fill="#fbbf24" fill-opacity="0.22" stroke="#fde047" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" fill="none" stroke="#fde047" stroke-width="1.6"/><line x1="9" y1="7.5" x2="16" y2="7.5" stroke="#fef08a" stroke-width="1.6" stroke-linecap="round"/><line x1="9" y1="11" x2="14.5" y2="11" stroke="#fde047" stroke-width="1.4" stroke-linecap="round"/></svg>`,
 mirror: `<svg class="ui-svg" viewBox="0 0 24 24"><ellipse cx="12" cy="11" rx="6.5" ry="8.5" fill="#1e293b" stroke="#f8fafc" stroke-width="1.8"/><path d="M9 6.5L14 14M11.5 5.5L15 11" stroke="#cbd5e1" stroke-width="1.3" stroke-linecap="round"/><path d="M9.5 19.5h5M12 19.5v2" stroke="#cbd5e1" stroke-width="1.8" stroke-linecap="round"/></svg>`,
 menu: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
 sndOn: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
 sndOff: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" opacity=".6"/><path d="M16 9l5 6M21 9l-5 6" stroke="#f87171" stroke-width="2.2" stroke-linecap="round"/></svg>`,
 trophy: `<svg class="ui-svg ui-lg" viewBox="0 0 24 24"><path d="M7 4h10v6a5 5 0 0 1-10 0V4z" fill="#facc15" stroke="#fef08a" stroke-width="1.2"/><path d="M7 6H4a2 2 0 0 0 0 4h3M17 6h3a2 2 0 0 1 0 4h-3" fill="none" stroke="#fbbf24" stroke-width="1.6"/><path d="M12 15v4M8 20h8" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/></svg>`,
 play: `<svg class="ui-svg ui-lg" viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20" fill="currentColor"/></svg>`,
 swords: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M5 19L19 5M15 5h4v4M19 19L5 5M9 5H5v4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 crown: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M3 18h18l-1.5-10-4.5 4-3-6-3 6-4.5-4L3 18z" fill="#facc15" stroke="#fef08a" stroke-width="1"/></svg>`,
 timer: `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9v4l2.5 2M9 3h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
 hourglass: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M7 3h10M7 21h10M8 3c0 5 4 6 4 9s-4 4-4 9M16 3c0 5-4 6-4 9s4 4 4 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><polygon points="10,18 14,18 12,14" fill="currentColor"/></svg>`,
 sun: `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" fill="#fde047"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2.2 2.2M16.8 16.8L19 19M19 5l-2.2 2.2M7.2 16.8L5 19" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/></svg>`,
 skull: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 3a7 7 0 0 0-7 7c0 2.5 1.3 4.6 3.2 5.8V19h7.6v-3.2A7 7 0 0 0 19 10a7 7 0 0 0-7-7z" fill="#a3e635" stroke="#365314" stroke-width="1.2"/><circle cx="9.5" cy="10.5" r="1.5" fill="#1a2e05"/><circle cx="14.5" cy="10.5" r="1.5" fill="#1a2e05"/><path d="M10 16v3M14 16v3" stroke="#1a2e05" stroke-width="1.4"/></svg>`,
 fire: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 2c2 4-2 6 0 10 2-1.5 3-4 3-4 3 3 4 7 1 11-2.5 3-8 3-10.5 0-2.5-3-1.5-8 2-11 0 2.5 2 3.5 2 3.5-1.5-3.5 0-7 2.5-9.5z" fill="#fb923c" stroke="#fef08a" stroke-width="1"/></svg>`,
 rose: `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="10" r="5" fill="#e11d48" stroke="#fecdd3" stroke-width="1.2"/><path d="M12 15v6M12 18l-3-2M12 17l3-2" stroke="#4ade80" stroke-width="2" stroke-linecap="round"/></svg>`,
 heart: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 20s-8-5-8-10.5C4 6.4 6.5 4 9.3 4c1.7 0 3.1.9 2.7 2.2C11.6 4.9 13 4 14.7 4 17.5 4 20 6.4 20 9.5 20 15 12 20 12 20z" fill="#f87171" stroke="#fecaca" stroke-width="1"/></svg>`,
 brokenHeart: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 20s-8-5-8-10.5C4 6.4 6.5 4 9.3 4c1.7 0 3.1.9 2.7 2.2C12 4.9 13 4 14.7 4 17.5 4 20 6.4 20 9.5 20 15 12 20 12 20z" fill="#be123c" stroke="#fda4af" stroke-width="1"/><path d="M12 6l-2 4 3 3-2 5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 shield: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 3L4 6.5v6c0 5.5 3.4 9.2 8 10.5 4.6-1.3 8-5 8-10.5v-6L12 3z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.3"/></svg>`,
 snow: `<svg class="ui-svg" viewBox="0 0 24 24"><g stroke="#bae6fd" stroke-width="1.8" stroke-linecap="round"><path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10"/><circle cx="12" cy="12" r="2.2" fill="#e0f2fe" stroke="none"/></g></svg>`,
 chain: `<svg class="ui-svg" viewBox="0 0 24 24"><g fill="none" stroke="#5eead4" stroke-width="2.1" stroke-linecap="round"><rect x="3" y="9" width="8" height="6" rx="3"/><rect x="13" y="9" width="8" height="6" rx="3"/><line x1="9" y1="12" x2="15" y2="12"/></g></svg>`,
 bolt: `<svg class="ui-svg" viewBox="0 0 24 24"><polygon points="13,2 5,14 11,14 10,22 19,10 13,10" fill="#facc15" stroke="#fef9c3" stroke-width="1"/></svg>`,
 plus: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="#4ade80" stroke-width="2.6" stroke-linecap="round"/></svg>`,
 sparkle: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z" fill="#fde047"/></svg>`,
 scale: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 4v16M7 20h10M5 8h14M5 8l-2 5h4l-2-5zM19 8l-2 5h4l-2-5z" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 stone: `<svg class="ui-svg" viewBox="0 0 24 24"><polygon points="12,3 20,8 19,18 12,21 5,18 4,8" fill="#64748b" stroke="#cbd5e1" stroke-width="1.4"/><path d="M9 9l4 3-2 4" fill="none" stroke="#1e293b" stroke-width="1.5" stroke-linecap="round"/></svg>`,
 wave: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M3 16c3-3 5-7 10-8 4-.8 7 1 7 3.5 0 2-2 3-3.5 2-1.5-1-1-3 .5-3.2-2.5-.5-5 1.5-5.5 4.2-.5 2.5 2 4 5.5 3.5 2.5-.4 4-1.5 4-1.5v4.5H3V16z" fill="#38bdf8" stroke="#bae6fd" stroke-width="1"/></svg>`,
 blood: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 3C8.5 8.5 6 11.5 6 15a6 6 0 0 0 12 0c0-3.5-2.5-6.5-6-12z" fill="#e11d48" stroke="#fecdd3" stroke-width="1.2"/></svg>`,
 pillar: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M5 5h14M6 8h12M7 8v10M12 8v10M17 8v10M5 19h14" fill="none" stroke="#e2b86b" stroke-width="1.8" stroke-linecap="round"/></svg>`,
 forest: `<svg class="ui-svg" viewBox="0 0 24 24"><polygon points="12,3 6,12 10,12 5,18 19,18 14,12 18,12" fill="#2dd4bf" stroke="#ccfbf1" stroke-width="1"/><line x1="12" y1="18" x2="12" y2="21" stroke="#5eead4" stroke-width="2"/></svg>`,
 mystery: `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#5eead4" stroke-width="1.8"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.8.8c0 1.7-2.3 2.2-2.3 3.7" fill="none" stroke="#ccfbf1" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1.2" fill="#ccfbf1"/></svg>`,
 star: `<svg class="ui-svg" viewBox="0 0 24 24"><polygon points="12,2 14.9,8.5 22,9.2 16.6,13.9 18.2,21 12,17.2 5.8,21 7.4,13.9 2,9.2 9.1,8.5" fill="#fde047" stroke="#f59e0b" stroke-width="1"/></svg>`,
 anvil: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M4 11h13l3-2v4c0 2-2 3-5 3h-2l1.5 3v2H7.5v-2L9 16H7c-2 0-3-1-3-3v-2z" fill="#fb923c" stroke="#fed7aa" stroke-width="1.3"/><path d="M13 3l5 3-1.5 2.5-5-3z" fill="#e2e8f0"/></svg>`,
 eclipse: `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="10" cy="12" r="6.5" fill="#fbbf24"/><path d="M15.5 6.5a6.5 6.5 0 1 0 0 11 5.2 5.2 0 1 1 0-11z" fill="#a78bfa"/></svg>`,
 astral: `<svg class="ui-svg" viewBox="0 0 24 24"><defs><linearGradient id="astGr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#34d399"/><stop offset="25%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#c084fc"/><stop offset="75%" stop-color="#fb7185"/><stop offset="100%" stop-color="#fde047"/></linearGradient></defs><polygon points="12,2 14.8,9.2 22,12 14.8,14.8 12,22 9.2,14.8 2,12 9.2,9.2" fill="url(#astGr)" stroke="#ffffff" stroke-width="1"/><circle cx="12" cy="12" r="2.4" fill="#fff"/></svg>`,
 card: `<svg class="ui-svg" viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="2" fill="rgba(212,162,74,0.16)" stroke="currentColor" stroke-width="1.8"/><polygon points="12,8 14.6,12 12,16 9.4,12" fill="currentColor"/></svg>`,
 lock: `<svg class="ui-svg" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="rgba(15,23,42,0.5)" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16" r="1.4" fill="currentColor"/></svg>`,
 chest: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M4 9.5C4 7.5 6.5 6 12 6s8 1.5 8 3.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19V9.5z" fill="rgba(251,191,36,0.18)" stroke="#fbbf24" stroke-width="1.7"/><path d="M4 12.5h16" stroke="#fde047" stroke-width="1.6"/><rect x="10.2" y="11" width="3.6" height="4" rx="0.8" fill="#fde047"/></svg>`,
 urn: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M9 3h6l-1 3c2.5 1.2 4 3.5 4 6.5 0 3.5-2 6-3.5 7.5h-5C8 18.5 6 16 6 12.5 6 9.5 7.5 7.2 10 6L9 3z" fill="rgba(245,158,11,0.2)" stroke="#fbbf24" stroke-width="1.7" stroke-linejoin="round"/><path d="M7.5 11.5h9M8.5 14.5h7" stroke="#fde047" stroke-width="1.3"/></svg>`,
 eye: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M2 12C5 6.8 8.5 4.5 12 4.5S19 6.8 22 12c-3 5.2-6.5 7.5-10 7.5S5 17.2 2 12z" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>`,
 exit: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M14 4H6a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 6 20h8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M11 12h9.5M17 8.5L20.5 12 17 15.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 skip: `<svg class="ui-svg" viewBox="0 0 24 24"><polygon points="4,5 12.5,12 4,19" fill="currentColor"/><polygon points="12.5,5 21,12 12.5,19" fill="currentColor"/></svg>`,
 palette: `<svg class="ui-svg" viewBox="0 0 24 24"><polygon points="12,2.5 21,12 12,21.5 3,12" fill="rgba(212,162,74,0.14)" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/><path d="M12 2.5V6.5M12 17.5V21.5M3 12H7M17 12H21" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
 gamepad: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M6.5 7.5h11l3 6.5-2.8 4.5h-2.8l-1.9-2.8h-2l-1.9 2.8H6.3L3.5 14l3-6.5z" fill="rgba(212,162,74,0.12)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 11v3M7 12.5h3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor"/><circle cx="17.2" cy="13.2" r="1" fill="currentColor"/></svg>`,
 eco: `<svg class="ui-svg" viewBox="0 0 24 24"><rect x="3" y="7" width="15" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M20 10v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="6" y="9.8" width="4" height="4.4" rx="0.6" fill="currentColor"/></svg>`,
 sliders: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><polygon points="9,4.5 11.5,7 9,9.5 6.5,7" fill="currentColor"/><polygon points="15,9.5 17.5,12 15,14.5 12.5,12" fill="currentColor"/><polygon points="10,14.5 12.5,17 10,19.5 7.5,17" fill="currentColor"/></svg>`,
 camera: `<svg class="ui-svg" viewBox="0 0 24 24"><rect x="3" y="6.5" width="13" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><polygon points="16,10 21,7 21,17 16,14" fill="currentColor"/></svg>`,
 wrench: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M14.7 6.3a4.5 4.5 0 0 0-5.8 5.8L4 17l3 3 4.9-4.9a4.5 4.5 0 0 0 5.8-5.8l-2.6 2.6-2.8-2.8 2.4-2.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
 search: `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.8 15.8L20.5 20.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>`,
 chart: `<svg class="ui-svg" viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1.2" fill="currentColor" opacity="0.9"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" fill="currentColor" opacity="0.65"/></svg>`,
 scroll: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M6 4h11a2.5 2.5 0 0 1 2.5 2.5V8H17v11.5a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 19V6.5A2.5 2.5 0 0 1 6 4z" fill="rgba(212,162,74,0.14)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 9h6M8 13h6M8 17h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
 map: `<svg class="ui-svg" viewBox="0 0 24 24"><polygon points="3,6 9,4 15,6 21,4 21,18 15,20 9,18 3,20" fill="rgba(52,211,153,0.14)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 4v14M15 6v14" stroke="currentColor" stroke-width="1.5"/></svg>`,
 moon: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M18.5 14.5A7.5 7.5 0 0 1 9.5 5.5a7.5 7.5 0 1 0 9 9z" fill="#c4b5fd" stroke="#a78bfa" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
 compass: `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><polygon points="15.5,8.5 13.2,13.2 8.5,15.5 10.8,10.8" fill="currentColor"/></svg>`,
 bulb: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.8c.6.5 1 1.2 1 2.2h5c0-1 .4-1.7 1-2.2A6 6 0 0 0 12 3z" fill="rgba(253,224,71,0.18)" stroke="#fde047" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 dice: `<svg class="ui-svg" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="3" fill="rgba(212,162,74,0.15)" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/><circle cx="15" cy="9" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="9" cy="15" r="1.3" fill="currentColor"/><circle cx="15" cy="15" r="1.3" fill="currentColor"/></svg>`,
 chalice: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M6 4h12v4a6 6 0 0 1-12 0V4z" fill="rgba(225,29,72,0.25)" stroke="#fb7185" stroke-width="1.8"/><path d="M12 14v6M8 20h8" stroke="#fb7185" stroke-width="1.8" stroke-linecap="round"/></svg>`,
 mask: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M4 6c4-2 12-2 16 0v5.5c0 4.8-3.4 8.2-8 9.5-4.6-1.3-8-4.7-8-9.5V6z" fill="rgba(212,162,74,0.14)" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 10.5l2 1-2 1M15.5 10.5l-2 1 2 1M9.5 15.5c1.5 1 3.5 1 5 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
 heartGreen: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 20s-8-5-8-10.5C4 6.4 6.5 4 9.3 4c1.7 0 3.1.9 2.7 2.2C11.6 4.9 13 4 14.7 4 17.5 4 20 6.4 20 9.5 20 15 12 20 12 20z" fill="#34d399" stroke="#a7f3d0" stroke-width="1.2"/></svg>`,
 close: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
 check: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M5 12.5l4.8 4.8L19 7.5" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 diamond: `<svg class="ui-svg ui-orn" viewBox="0 0 24 24"><polygon points="12,3 15.2,8.8 21,12 15.2,15.2 12,21 8.8,15.2 3,12 8.8,8.8" fill="currentColor"/></svg>`,
 pen: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M4 20l4.2-1.1L19 8.1 15.9 5 5.1 15.8 4 20z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>`,
 back: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 target: `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
 suitSpade: `<svg class="ui-svg ui-suit" viewBox="0 0 24 24"><path d="M12 2.5C8 8 4 10.5 4 14a4.2 4.2 0 0 0 6.8 3.2L9.2 21h5.6l-1.6-3.8A4.2 4.2 0 0 0 20 14c0-3.5-4-6-8-11.5z" fill="#a78bfa" stroke="#ede9fe" stroke-width="0.9"/></svg>`,
 suitHeart: `<svg class="ui-svg ui-suit" viewBox="0 0 24 24"><path d="M12 20.5s-8-5.2-8-10.7C4 6.6 6.5 4.2 9.3 4.2c1.6 0 2.7.8 2.7 2.1 0-1.3 1.1-2.1 2.7-2.1 2.8 0 5.3 2.4 5.3 5.6 0 5.5-8 10.7-8 10.7z" fill="#fb7185" stroke="#ffe4e6" stroke-width="0.9"/></svg>`,
 suitDiamond: `<svg class="ui-svg ui-suit" viewBox="0 0 24 24"><polygon points="12,2.5 19.5,12 12,21.5 4.5,12" fill="#fbbf24" stroke="#fef3c7" stroke-width="0.9"/></svg>`,
 suitClub: `<svg class="ui-svg ui-suit" viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="3.8" fill="#34d399"/><circle cx="7.5" cy="13.2" r="3.8" fill="#34d399"/><circle cx="16.5" cy="13.2" r="3.8" fill="#34d399"/><polygon points="12,13 9.2,21 14.8,21" fill="#34d399"/></svg>`,
 orbGreen: `<svg class="ui-svg ui-orb" viewBox="0 0 16 16"><polygon points="8,1.5 14.5,8 8,14.5 1.5,8" fill="#3e9b5f" stroke="#a7f3d0" stroke-width="1.2"/></svg>`,
 orbBlue: `<svg class="ui-svg ui-orb" viewBox="0 0 16 16"><polygon points="8,1.5 14.5,8 8,14.5 1.5,8" fill="#3b82c4" stroke="#bae6fd" stroke-width="1.2"/></svg>`,
 orbPurple: `<svg class="ui-svg ui-orb" viewBox="0 0 16 16"><polygon points="8,1.5 14.5,8 8,14.5 1.5,8" fill="#9461c9" stroke="#e9d5ff" stroke-width="1.2"/></svg>`,
 orbRed: `<svg class="ui-svg ui-orb" viewBox="0 0 16 16"><polygon points="8,1.5 14.5,8 8,14.5 1.5,8" fill="#c4453f" stroke="#fecaca" stroke-width="1.2"/></svg>`,
 orbGold: `<svg class="ui-svg ui-orb" viewBox="0 0 16 16"><polygon points="8,1.5 14.5,8 8,14.5 1.5,8" fill="#e0b02c" stroke="#fef08a" stroke-width="1.2"/></svg>`,
 note: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.6" fill="currentColor"/><circle cx="17.5" cy="16" r="2.6" fill="currentColor"/></svg>`
,
 globe: `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><ellipse cx="12" cy="12" rx="4.2" ry="9" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3.5 9h17M3.5 15h17" stroke="currentColor" stroke-width="1.4"/></svg>`,
 users: `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="9" cy="8.5" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 19c.6-3.2 2.8-4.8 5.5-4.8s4.9 1.6 5.5 4.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16.5" cy="9.5" r="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 14.5c2.2.2 3.9 1.6 4.5 4.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
 cloud: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M7 18h10.5a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.6 8.4 4.5 4.5 0 0 0 7 18z" fill="rgba(56,189,248,0.16)" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
 google: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M20.5 12.2c0-.7-.1-1.3-.2-2H12v3.8h4.8c-.2 1.1-.8 2.1-1.8 2.8v2.3h2.9c1.7-1.6 2.6-3.9 2.6-6.9z" fill="#60a5fa"/><path d="M12 21c2.4 0 4.4-.8 5.9-2.2l-2.9-2.3c-.8.5-1.8.9-3 .9-2.3 0-4.3-1.6-5-3.7H4v2.4C5.5 19 8.5 21 12 21z" fill="#34d399"/><path d="M7 13.7c-.2-.5-.3-1.1-.3-1.7s.1-1.2.3-1.7V7.9H4A9 9 0 0 0 3 12c0 1.5.4 2.9 1 4.1l3-2.4z" fill="#fbbf24"/><path d="M12 6.6c1.3 0 2.5.4 3.4 1.3l2.6-2.6C16.4 3.8 14.4 3 12 3 8.5 3 5.5 5 4 7.9l3 2.4c.7-2.1 2.7-3.7 5-3.7z" fill="#f87171"/></svg>`,
 copy: `<svg class="ui-svg" viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`,
 history: `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5M4 4v4.5h4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 7.5v4.8l3.2 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`

};


UI_IC.spade = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 3C8 8 4 11 4 14.5A4.5 4.5 0 0 0 10.5 18L9.5 21h5l-1-3A4.5 4.5 0 0 0 20 14.5C20 11 16 8 12 3z" fill="#a78bfa"/></svg>`;
UI_IC.club = `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="7.5" r="4" fill="#34d399"/><circle cx="7.5" cy="13.5" r="4" fill="#34d399"/><circle cx="16.5" cy="13.5" r="4" fill="#34d399"/><path d="M10.5 15L9.5 21h5l-1-6z" fill="#34d399"/></svg>`;
UI_IC.diamond = `<svg class="ui-svg" viewBox="0 0 24 24"><polygon points="12,2 20,12 12,22 4,12" fill="#fbbf24"/></svg>`;
UI_IC.vortex = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 1-8.5 12M12 6a6 6 0 1 1-5.4 8.5M12 9a3 3 0 1 1-2.5 4.5" fill="none" stroke="#c084fc" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="1.6" fill="#f5d0fe"/></svg>`;
UI_IC.wind = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M3 9h11a3 3 0 1 0-2.8-4M3 13h15a2.5 2.5 0 1 1-2.3 3.5M4 17h7" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/></svg>`;
UI_IC.lyre = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M7 5c-2 4-1 10 5 12 6-2 7-8 5-12M7 7h10M10 7v10M14 7v10M9 20h6" fill="none" stroke="#d8b4fe" stroke-width="1.8" stroke-linecap="round"/></svg>`;
UI_IC.fireShield = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 3L5 6v6c0 5 3 8.2 7 9.5 4-1.3 7-4.5 7-9.5V6L12 3z" fill="#ea580c" fill-opacity=".3" stroke="#fdba74" stroke-width="1.6"/><path d="M12 7c1.4 2.4-1 3.8 0 6.2 1.2-.8 1.8-2 1.8-2 1.6 1.8 2 4 .2 5.6-1.4 1.3-4.2 1.3-5.4-.2-1.2-1.6-.6-4.2 1.2-5.8 0 1.4 1 2 1 2-.6-1.8 0-3.8 1.2-5.8z" fill="#fb923c"/></svg>`;
UI_IC.tree = `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="9" r="6" fill="#facc15" fill-opacity=".35" stroke="#fef08a" stroke-width="1.5"/><path d="M12 9v11M12 13l-3-2.5M12 12l3-2M9 21c1.5-1.2 4.5-1.2 6 0" fill="none" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/></svg>`;
UI_IC.chalice = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M6 4h12c0 5.5-2.5 9-6 9S6 9.5 6 4z" fill="#dc2626" stroke="#fecaca" stroke-width="1.4"/><path d="M12 13v6M8 20h8" stroke="#fca5a5" stroke-width="1.8" stroke-linecap="round"/></svg>`;
UI_IC.chrono = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M7 3h10M7 21h10M8 3c0 5 4 6 4 9s-4 4-4 9M16 3c0 5-4 6-4 9s4 4 4 9" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="2" fill="#e0f2fe"/></svg>`;
UI_IC.thread = `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="10" cy="13" r="6" fill="none" stroke="#fde047" stroke-width="1.8"/><path d="M6.5 10.5c2.5 1.5 5 1.5 7 0M6.5 15.5c2.5-1.5 5-1.5 7 0M15.5 10.5c3-2 5.5-.5 5 2.5-.4 2.5-3.2 3-4.5 1" fill="none" stroke="#facc15" stroke-width="1.6" stroke-linecap="round"/></svg>`;
UI_IC.scepter = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 21V9M9 4l1.5 5h3L15 4" fill="none" stroke="#c084fc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><polygon points="12,5 14.2,8.5 12,11 9.8,8.5" fill="#f43f5e" stroke="#f5d0fe" stroke-width="0.9"/></svg>`;
UI_IC.wheel = `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="#facc15" stroke-width="1.9"/><path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6L6 18" stroke="#fde047" stroke-width="1.2"/><circle cx="12" cy="12" r="2.2" fill="#fffbeb"/></svg>`;
UI_IC.maze = `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="18 5"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#fde047" stroke-width="1.6" stroke-dasharray="12 4"/><circle cx="12" cy="12" r="2.2" fill="#ef4444"/></svg>`;
UI_IC.moiraiDraft = `<svg class="ui-svg" viewBox="0 0 36 36"><defs><linearGradient id="moiCardL" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2dd4bf"/><stop offset="55%" stop-color="#0f766e"/><stop offset="100%" stop-color="#042f2e"/></linearGradient><linearGradient id="moiCardR" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#d97706"/><stop offset="100%" stop-color="#451a03"/></linearGradient></defs><g transform="rotate(-16 14 19)"><rect x="6.5" y="7" width="14" height="21" rx="2.4" fill="url(#moiCardL)" stroke="#99f6e4" stroke-width="1.4"/><polygon points="13.5,13 16.5,17.5 13.5,22 10.5,17.5" fill="#ccfbf1" opacity="0.85"/></g><g transform="rotate(16 22 19)"><rect x="15.5" y="7" width="14" height="21" rx="2.4" fill="url(#moiCardR)" stroke="#fef08a" stroke-width="1.4"/><polygon points="22.5,13 25.5,17.5 22.5,22 19.5,17.5" fill="#fffbeb" opacity="0.9"/></g><path d="M4.5 24.5C10.5 29.5 25.5 28.5 31.5 11.5M5.5 11.5C12.5 17.5 23.5 19.5 31 25" fill="none" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/><circle cx="18" cy="18.2" r="2.4" fill="#fffbeb" stroke="#f59e0b" stroke-width="1.1"/></svg>`;
UI_IC.arrowRight = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
UI_IC.arrowLeft = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
UI_IC.wing = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M4 18C6 10 12 5 20 4c-2 4-4.5 6.2-7.5 7.4 2.8 0 5 .5 6.8 1.5-3 2.5-6 3.5-9.5 3.6 2 .5 3.6 1.2 5 2.1-3.4 2-7 2.4-10.8-.6z" fill="#c084fc" stroke="#fde047" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
UI_IC.fangs = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M4 6l3 10 2.5-6.5L12 18l2.5-8.5L17 16l3-10" fill="none" stroke="#f43f5e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><polygon points="5,6 8,14 9.5,7.5" fill="#fff1f2"/><polygon points="10,7 12,16.5 14,7" fill="#fff1f2"/><polygon points="14.5,7.5 16,14 19,6" fill="#fff1f2"/></svg>`;
UI_IC.upArrow = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 19V5M6.5 10.5L12 5l5.5 5.5" fill="none" stroke="#e879f9" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
UI_IC.alch = `<svg class="ui-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="#fbbf24" stroke-width="1.6"/><polygon points="12,4.5 18.5,16 5.5,16" fill="none" stroke="#f43f5e" stroke-width="1.5" stroke-linejoin="round"/><polygon points="12,8.5 15,12 12,15.5 9,12" fill="#fde047"/></svg>`;
UI_IC.flask = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M9.5 3h5M10.5 3v4.8L5.6 16a3 3 0 0 0 2.6 4.5h7.6a3 3 0 0 0 2.6-4.5l-4.9-8.2V3" fill="rgba(52,211,153,0.28)" stroke="#6ee7b7" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.8 14.8h8.4" stroke="#34d399" stroke-width="1.6"/></svg>`;
UI_IC.leaf = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M19 5C10 5 5 10 5 19c9 0 14-5 14-14z" fill="#34d399" stroke="#a7f3d0" stroke-width="1.3"/><path d="M6 18L16 8" stroke="#064e3b" stroke-width="1.6" stroke-linecap="round"/></svg>`;
UI_IC.fountain = `<svg class="ui-svg" viewBox="0 0 24 24"><path d="M12 4v8M12 7c-2.5-2.5-5.5-1.5-5.5 1.5M12 7c2.5-2.5 5.5-1.5 5.5 1.5" fill="none" stroke="#6ee7b7" stroke-width="1.7" stroke-linecap="round"/><path d="M5 13h14c0 3.5-2.5 5.5-7 5.5S5 16.5 5 13z" fill="#fbbf24" fill-opacity=".35" stroke="#fde047" stroke-width="1.5"/><path d="M8 20.5h8" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/></svg>`;
UI_IC.firstPriority = `<svg class="ui-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4L4.2 5.8v5.8c0 5.1 3.3 8.8 7.8 10 4.5-1.2 7.8-4.9 7.8-10V5.8L12 2.4z" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="1.65" stroke-linejoin="round"/><polygon points="13.2,5.6 8.3,12.5 11.7,12.5 10.6,18.2 15.8,11.1 12.4,11.1" fill="#fde047" stroke="#fffbeb" stroke-width="0.7" stroke-linejoin="round"/></svg>`;

// ===== ВЕКТОРНІ SVG-ГЕРБИ 5 ЛІГ («ДОРОГА ОЛІМПУ») =====
UI_IC.leagueBronze = `<svg class="ui-svg league-svg" viewBox="0 0 40 40"><defs><linearGradient id="lgBr1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f6c18b"/><stop offset="50%" stop-color="#b4632c"/><stop offset="100%" stop-color="#5a290c"/></linearGradient></defs><path d="M20 3L34 8.5V20c0 8.5-5.8 14.3-14 17C11.8 34.3 6 28.5 6 20V8.5L20 3z" fill="url(#lgBr1)" stroke="#fde2c4" stroke-width="1.6"/><path d="M20 7.5L30 11.4V20c0 6.2-4.1 10.6-10 12.7-5.9-2.1-10-6.5-10-12.7v-8.6L20 7.5z" fill="#2b1205" fill-opacity=".48" stroke="#d98a4e" stroke-width="1"/><path d="M13 15h14M15 17.5v8M20 17.5v8M25 17.5v8M13 26.5h14" stroke="#fde2c4" stroke-width="1.7" stroke-linecap="round"/></svg>`;
UI_IC.leagueSilver = `<svg class="ui-svg league-svg" viewBox="0 0 40 40"><defs><linearGradient id="lgSl1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="48%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#334155"/></linearGradient></defs><path d="M20 3L34 8.5V20c0 8.8-5.8 14.5-14 17C11.8 34.5 6 28.8 6 20V8.5L20 3z" fill="url(#lgSl1)" stroke="#f1f5f9" stroke-width="1.7"/><path d="M20 7L30.5 11.2V20c0 6.5-4.3 11-10.5 13.1C13.8 31 9.5 26.5 9.5 20v-8.8L20 7z" fill="#0f172a" fill-opacity=".5" stroke="#cbd5e1" stroke-width="1.1"/><path d="M20 11v17M13.5 18.5L20 12l6.5 6.5M14.5 24h11" fill="none" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
UI_IC.leagueGold = `<svg class="ui-svg league-svg" viewBox="0 0 40 40"><defs><linearGradient id="lgGd1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="45%" stop-color="#eab308"/><stop offset="100%" stop-color="#854d0e"/></linearGradient></defs><path d="M20 2.5L34.5 8.5V20c0 9-6 14.8-14.5 17.5C11.5 34.8 5.5 29 5.5 20V8.5L20 2.5z" fill="url(#lgGd1)" stroke="#fef08a" stroke-width="1.7"/><circle cx="20" cy="19.5" r="8.5" fill="#422006" fill-opacity=".52" stroke="#fde047" stroke-width="1.2"/><path d="M13 24c-2-3.5-1.6-8.5 1.5-11.5M27 24c2-3.5 1.6-8.5-1.5-11.5" fill="none" stroke="#fef08a" stroke-width="1.7" stroke-linecap="round"/><polygon points="20,12 22.1,16.8 27,17.4 23.3,20.8 24.4,25.6 20,23 15.6,25.6 16.7,20.8 13,17.4 17.9,16.8" fill="#fef08a"/></svg>`;
UI_IC.leagueAmethyst = `<svg class="ui-svg league-svg" viewBox="0 0 40 40"><defs><linearGradient id="lgAm1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5d0fe"/><stop offset="48%" stop-color="#9333ea"/><stop offset="100%" stop-color="#3b0764"/></linearGradient></defs><polygon points="20,2 35,10 33,26 20,38 7,26 5,10" fill="url(#lgAm1)" stroke="#f5d0fe" stroke-width="1.6" stroke-linejoin="round"/><polygon points="20,7 30,13 28.5,24 20,32.5 11.5,24 10,13" fill="#1e0638" fill-opacity=".58" stroke="#d8b4fe" stroke-width="1.1"/><polygon points="20,10.5 26,19.5 20,28.5 14,19.5" fill="#e879f9" stroke="#ffffff" stroke-width="1.2"/><line x1="20" y1="10.5" x2="20" y2="28.5" stroke="#fae8ff" stroke-width="1"/></svg>`;
UI_IC.leagueTitan = `<svg class="ui-svg league-svg" viewBox="0 0 40 40"><defs><linearGradient id="lgTi1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="30%" stop-color="#fbbf24"/><stop offset="65%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#4c1d95"/></linearGradient></defs><polygon points="20,2 36,9 34,26.5 20,38 6,26.5 4,9" fill="url(#lgTi1)" stroke="#fef08a" stroke-width="1.8" stroke-linejoin="round"/><polygon points="20,6.5 31.5,12 30,24.5 20,33.5 10,24.5 8.5,12" fill="#090714" fill-opacity=".68" stroke="#fde047" stroke-width="1.1"/><path d="M12.5 23.5h15l1.5-9-4.5 3.6L20 11l-4.5 7.1-4.5-3.6 1.5 9z" fill="#fde047" stroke="#fffbeb" stroke-width="1" stroke-linejoin="round"/><circle cx="20" cy="20" r="2" fill="#f43f5e"/></svg>`;

const DCARD_POISON_TICK = [7, 10, 10, 13, 14];
const DCARD_REGEN_TICK = [6, 9, 9, 12, 14];
const DUR = [2, 2, 3, 3, 4];
const BASE = { p: "d", g: "h" };
const cardName = c => { const v = NAMES[c.t] || NAMES[BASE[c.t]]; return Array.isArray(v) ? v[c.r] : v; };

// НОВІ ДЕТАЛІЗОВАНІ SVG ІКОНКИ (ШЛЯХЕТНИЙ МЕЧ ТА АРТЕФАКТИ)
const SVG_IC = {
 d: `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcTitanEdgeA" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <linearGradient id="dcTitanEdgeB" x2=".65" y2="1"><stop offset="0%" stop-color="#969bad"/><stop offset="33%" stop-color="#454559"/><stop offset="67%" stop-color="#191928"/><stop offset="100%" stop-color="#080814"/></linearGradient>
 <radialGradient id="dcTitanEdgeHalo"><stop stop-color="#fbbf24" stop-opacity=".76"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcTitanEdgeHalo)"/>
 <path d="M4 32L13 23" fill="none" stroke="#632d16" stroke-width="4"/>
 <path d="M4 32L13 23" fill="none" stroke="#dea15c" stroke-width="2.5"/>
 <path d="M7 18L23 4 32 3 31 13 18 29Z" fill="url(#dcTitanEdgeA)" stroke="#fbe2ac" stroke-width="1.3"/>
 <path d="M10 19L31 4 16 24Z" fill="url(#dcTitanEdgeB)"/>
 <path d="M14 22L31 4 30 13 17 27Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M15 19L17 17 18 19 19 16M21 13L23 15M21 15L23 12M25 11L27 9" fill="none" stroke="#fff4ad" stroke-width="1.1"/>
 <path d="M3 14L14 19 17 22 22 33 11 25Z" fill="url(#dcTitanEdgeA)" stroke="#ffe3a0" stroke-width="1.3"/>
 <path d="M6 17L14 21 18 27" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(31 4) scale(1.3)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`,
 h: `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcOliveA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffedab"/><stop offset="33%" stop-color="#ec8c34"/><stop offset="67%" stop-color="#b23714"/><stop offset="100%" stop-color="#571717"/></linearGradient>
 <linearGradient id="dcOliveB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <radialGradient id="dcOliveC" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffff93"/><stop offset="50%" stop-color="#34eaa1"/><stop offset="100%" stop-color="#047857"/></radialGradient>
 <radialGradient id="dcOliveHalo"><stop stop-color="#ec8c34" stop-opacity=".76"/><stop offset="1" stop-color="#ec8c34" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcOliveHalo)"/>
 <g transform="rotate(-14 18 18)"><path d="M15 10C2 2 4 18 10 19" fill="none" stroke="#ffe18a" stroke-width="3.6"/>
 <path d="M15 10C2 2 4 18 10 19" fill="none" stroke="#9f431c" stroke-width="2.1"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M15 10C2 2 4 18 10 19" fill="none" stroke="#ffe18a" stroke-width="3.6"/>
 <path d="M15 10C2 2 4 18 10 19" fill="none" stroke="#9f431c" stroke-width="2.1"/></g><path d="M14 6H22V11C32 14 27 25 21 29L23 32H13L15 29C9 25 4 14 14 11Z" fill="url(#dcOliveA)" stroke="#ffe4ae" stroke-width="1.3"/>
 <path d="M22 12Q33 16 20 29H17Q24 24 22 12" fill="#0f172a" fill-opacity=".4"/>
 <path d="M9 16Q18 18 27 16L26 22Q18 24 10 22Z" fill="#512219"/>
 <path d="M10 18H14V21H12V20M16 19H20V22H18V21M22 18H26V21H24V20" fill="none" stroke="#ffda71" stroke-width="1"/>
 <path d="M11 15L15 12M12 24L15 27" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M12 4H24V7H12Z" fill="url(#dcOliveB)" stroke="#ffed9f" stroke-width="1.3"/></g><path d="M9 7C18 1 23 4 22 7Q19 5 13 8C7 10 9 17 4 17Q3 10 9 7Z" fill="url(#dcOliveC)" stroke="#eaff94" stroke-width="1.3"/>
 <path d="M18 32Q31 27 31 13" fill="none" stroke="#ffe58e" stroke-width="1.5"/>
 <path d="M30 20Q22 17 26 12Q31 14 30 20M27 26Q30 19 34 21Q34 25 27 26Z" fill="url(#dcOliveC)" stroke="#baffac" stroke-width="0.8"/>
 <ellipse cx="26" cy="23" rx="2" ry="2.9" fill="url(#dcOliveC)" stroke="#faf089" stroke-width="0.8"/>
 <ellipse cx="30" cy="28" rx="2" ry="2.6" fill="url(#dcOliveC)" stroke="#faf089" stroke-width="0.8"/>
</g></svg>`,
  p: `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcHydra2A" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#c7ffb1"/><stop offset="50%" stop-color="#22c55e"/><stop offset="100%" stop-color="#11533b"/></radialGradient>
 <linearGradient id="dcHydra2B" x2=".65" y2="1"><stop offset="0%" stop-color="#f5eaff"/><stop offset="33%" stop-color="#c084fc"/><stop offset="67%" stop-color="#7128ac"/><stop offset="100%" stop-color="#280740"/></linearGradient>
 <linearGradient id="dcHydra2C" x2=".65" y2="1"><stop offset="0%" stop-color="#e3ff98"/><stop offset="33%" stop-color="#77cd44"/><stop offset="67%" stop-color="#16835a"/><stop offset="100%" stop-color="#063932"/></linearGradient>
 <radialGradient id="dcHydra2Halo"><stop stop-color="#22c55e" stop-opacity=".76"/><stop offset="1" stop-color="#22c55e" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcHydra2Halo)"/>
 <path d="M13 4H23L21 10C22 16 30 17 28 26Q26 33 18 33Q7 33 7 24C7 17 15 14 15 10Z" fill="url(#dcHydra2A)" stroke="#dbffc4" stroke-width="1.3"/>
 <path d="M9 23Q15 19 19 23T27 22Q28 31 18 31Q9 31 9 23Z" fill="url(#dcHydra2B)"/>
 <path d="M11 27Q22 31 26 20Q30 28 19 32Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M13 18L11 21M14 6H22M12 26L14 28" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#133226" stroke-width="3.6"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#abe750" stroke-width="2.1"/>
 <path d="M13 10L9 6 3 9 4 12 11 12Z" fill="url(#dcHydra2C)" stroke="#ddffae" stroke-width="1"/>
 <ellipse cx="7" cy="9" rx="1" ry="1" fill="#180c28"/>
 <path d="M4 12H7L6 15Z" fill="#fff"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 14Q5 19 9 10" fill="none" stroke="#133226" stroke-width="3.6"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#abe750" stroke-width="2.1"/>
 <path d="M13 10L9 6 3 9 4 12 11 12Z" fill="url(#dcHydra2C)" stroke="#ddffae" stroke-width="1"/>
 <ellipse cx="7" cy="9" rx="1" ry="1" fill="#180c28"/>
 <path d="M4 12H7L6 15Z" fill="#fff"/></g><g class="ic-drip"><path d="M5 15Q1 21 5 21T5 15" fill="url(#dcHydra2C)" stroke="#adff64" stroke-width="0.9"/></g><g transform="translate(18 24) scale(1)"><path d="M0 -4L3 0 0 4 -3 0Z" fill="url(#dcHydra2C)" stroke="#fff5d5" stroke-width="0.85"/>
 <path d="M-1 0L0 -2" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g>
</g></svg>`,
  g: `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcNectar1A" x2=".65" y2="1"><stop offset="0%" stop-color="#e3ff98"/><stop offset="33%" stop-color="#77cd44"/><stop offset="67%" stop-color="#16835a"/><stop offset="100%" stop-color="#063932"/></linearGradient>
 <linearGradient id="dcNectar1B" x2=".65" y2="1"><stop offset="0%" stop-color="#fff3de"/><stop offset="50%" stop-color="#ffaacb"/><stop offset="100%" stop-color="#b63169"/></linearGradient>
 <radialGradient id="dcNectar1C" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#fde047"/><stop offset="100%" stop-color="#d56607"/></radialGradient>
 <radialGradient id="dcNectar1Halo"><stop stop-color="#77cd44" stop-opacity=".76"/><stop offset="1" stop-color="#77cd44" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcNectar1Halo)"/>
 <path d="M18 26Q5 31 2 17Q14 17 18 26M18 27Q13 33 5 29Q10 24 18 27Z" fill="url(#dcNectar1A)" stroke="#acffce" stroke-width="1.3"/>
 <path d="M5 20L11 24" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 26Q5 31 2 17Q14 17 18 26M18 27Q13 33 5 29Q10 24 18 27Z" fill="url(#dcNectar1A)" stroke="#acffce" stroke-width="1.3"/>
 <path d="M5 20L11 24" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M18 23Q8 16 18 6Q28 16 18 23Z" fill="url(#dcNectar1B)" stroke="#fff6d7" stroke-width="1.3"/>
 <path d="M18 25Q6 25 5 10Q16 11 18 25Z" fill="url(#dcNectar1B)" stroke="#ffedbe" stroke-width="1.3"/>
 <path d="M6 11L18 24Q9 25 6 11" fill="#0f172a" fill-opacity=".4"/>
 <path d="M8 12L13 16" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 25Q6 25 5 10Q16 11 18 25Z" fill="url(#dcNectar1B)" stroke="#ffedbe" stroke-width="1.3"/>
 <path d="M6 11L18 24Q9 25 6 11" fill="#0f172a" fill-opacity=".4"/>
 <path d="M8 12L13 16" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M10 19Q18 22 26 19Q23 26 20 26L22 29H14L16 26Q12 25 10 19Z" fill="url(#dcNectar1C)" stroke="#fff9cf" stroke-width="1.3"/>
 <g class="ic-pulse"><path d="M18 11C17 14 11 19 18 20C25 19 19 14 18 11Z" fill="url(#dcNectar1C)" stroke="#fff7aa" stroke-width="1.3"/></g><g transform="translate(11 7) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(19 4) scale(0.75)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(26 8) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`,
 s: `<svg viewBox="0 0 36 36"><path d="M18 4L6 9v9c0 8.5 5.1 15.8 12 18 6.9-2.2 12-9.5 12-18V9L18 4z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.8"/><path d="M18 8v21" stroke="#fff" stroke-width="1.5" opacity=".6"/></svg>`,
 v: `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true">
 <defs>
  <radialGradient id="dcDreadAura" cx=".5" cy=".48" r=".53"><stop offset="0%" stop-color="#ff2838"/><stop offset="56%" stop-color="#ef4444"/><stop offset="82%" stop-color="#7f1d1d" stop-opacity="0.78"/><stop offset="100%" stop-color="#dc1424" stop-opacity="0"/></radialGradient>
  <linearGradient id="dcDreadCoal" x1="0" y1="0" x2=".18" y2="1"><stop offset="0%" stop-color="#54545c"/><stop offset="20%" stop-color="#3f3f46"/><stop offset="49%" stop-color="#18181b"/><stop offset="73%" stop-color="#09090b"/><stop offset="100%" stop-color="#050507"/></linearGradient>
  <linearGradient id="dcDreadEdge" x2=".21" y2="1"><stop offset="0%" stop-color="#86868f"/><stop offset="22%" stop-color="#404049"/><stop offset="57%" stop-color="#202025"/><stop offset="100%" stop-color="#08080a"/></linearGradient>
  <radialGradient id="dcDreadEye" cx=".5" cy=".53" r=".58"><stop offset="0%" stop-color="#fecaca"/><stop offset="12%" stop-color="#fecaca"/><stop offset="34%" stop-color="#ef4444"/><stop offset="62%" stop-color="#ff0919"/><stop offset="100%" stop-color="#991b1b"/></radialGradient>
 </defs>
 <g stroke-linejoin="miter" stroke-miterlimit="3">
  <path d="M0 0H36V36H0Z" fill="url(#dcDreadAura)"/>
  <path d="M1 2L10 7 9 1 18 5 27 1 26 7 35 2 32 13 36 10 33 18 36 26 30 23 31 33 22 29 18 36 14 29 5 33 6 23 0 26 3 18 0 10 4 13Z" fill="#c80f22" opacity=".76"/>
  <path d="M1.5 4L8 10 4.5 12ZM34.5 4L28 10 31.5 12ZM.5 23L4.5 14 5 21ZM35.5 23L31.5 14 31 21ZM4 31L7.5 22 10 27ZM32 31L28.5 22 26 27Z" fill="#ff2c3a"/>
  <path d="M18 1.9L27 4 33.1 9.6 30.8 16.5 32.3 21 27.3 24.7 25.4 29.4 18 34 10.6 29.4 8.7 24.7 3.7 21 5.2 16.5 2.9 9.6 9 4Z" fill="url(#dcDreadCoal)" stroke="#fa464f" stroke-width="1.05"/>
  <path d="M18 2L14 11 9 4ZM18 2L27 4 22 11ZM5.2 16.5L6 10 17 15 15 20 8 18ZM30.8 16.5L30 10 19 15 21 20 28 18Z" fill="#050507"/>
  <path d="M10 4.2L18 2 26 4.2 18 13.5Z" fill="url(#dcDreadEdge)"/>
  <path d="M18 2L26 4.2 18 13.5Z" fill="#0a090e" opacity=".65"/>
  <path d="M3 9.7L8.5 4.4 16.8 14.6 6.4 10.8 5.2 16.5ZM33 9.7L27.5 4.4 19.2 14.6 29.6 10.8 30.8 16.5Z" fill="url(#dcDreadEdge)"/>
  <path d="M3 9.7L8.5 4.4 6.4 8.8 16.8 14.6 6.4 10.8ZM33 9.7L27.5 4.4 29.6 8.8 19.2 14.6 29.6 10.8Z" fill="#6c6b73" opacity=".66"/>
  <path d="M5.9 11.5L16.9 15.6 15 18.4 9 17.6ZM30.1 11.5L19.1 15.6 21 18.4 27 17.6Z" fill="#81000f"/>
  <path d="M6.9 12.4L16.1 15.8 13.9 17 10 16.3ZM29.1 12.4L19.9 15.8 22.1 17 26 16.3Z" fill="#ff0a14"/>
  <g class="ic-pulse" fill="url(#dcDreadEye)">
   <path d="M7.3 12.6L16.1 15.8 13.9 17 10 16.3Z"/>
   <path d="M28.7 12.6L19.9 15.8 22.1 17 26 16.3Z"/>
  </g>
  <path d="M9.5 13.9L14.6 15.9 11 15.6ZM26.5 13.9L21.4 15.9 25 15.6Z" fill="#ffe3e3"/>
  <path d="M3.8 21L7.1 16.5 14.6 19.5 9 24.3ZM32.2 21L28.9 16.5 21.4 19.5 27 24.3ZM14.7 22L18 13.5 21.3 22 18 20.4Z" fill="url(#dcDreadEdge)"/>
  <path d="M4 21L14.6 19.5 8.8 24.5ZM32 21L21.4 19.5 27.2 24.5ZM18 13.5L21.3 22 18 20.4Z" fill="#100e13"/>
  <path d="M8.8 24.7L14.6 19.5 11.6 25.8 14.6 31.6 10.6 29.4ZM27.2 24.7L21.4 19.5 24.4 25.8 21.4 31.6 25.4 29.4ZM12.8 25L18 22.3 23.2 25 18 34Z" fill="url(#dcDreadCoal)"/>
  <path d="M13 25L15.6 24 15.4 30ZM16.7 23.8L19.3 23.8 18 32ZM20.4 24L23 25 20.6 30Z" fill="#020204"/>
  <path d="M4.2 20.7L7.3 17.1 12 19M31.8 20.7L28.7 17.1 24 19M11.2 4.4L17.9 2.6M13 25L18 22.5 23 25" fill="none" stroke="#a5a4af" stroke-width=".57" opacity=".75"/>
  <path d="M12.4 3.4L16 6.4 15.1 7.5 18 11M31.5 20.8L26.2 21.2 27.3 22.3 25 24.2" stroke="#c72531" stroke-width=".66" fill="none"/>
  <path d="M3 9.7L8.5 4.4M33 9.7L27.5 4.4M4 21L8.7 24.7M32 21L27.3 24.7M14 31.5L18 34 22 31.5" fill="none" stroke="#ff8c93" stroke-width=".72"/>
 </g>
</svg>`,
 f: `<svg viewBox="0 0 36 36"><path d="M19 3c2 6-3 9-1 14 3-2 4-6 4-6 5 4 7 10 3 16-3 5-11 6-15 1-4-5-2-12 3-17 0 4 3 5 3 5-2-5 0-10 3-13z" fill="#fb923c" stroke="#fef08a" stroke-width="1.4"/></svg>`,
 m: `<svg viewBox="0 0 36 36"><ellipse cx="18" cy="18" rx="11" ry="14" fill="#c084fc" stroke="#fae8ff" stroke-width="2"/><path d="M13 10l8 16M16 8l7 14" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`,
 z: `<svg viewBox="0 0 36 36"><defs><radialGradient id="dc_z_au" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.72"/><stop offset="55%" stop-color="#38bdf8" stop-opacity="0.28"/><stop offset="100%" stop-color="#1e3a8a" stop-opacity="0"/></radialGradient><linearGradient id="dc_z_bt" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#fde047"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><circle class="ic-pulse" cx="18" cy="18" r="15.5" fill="url(#dc_z_au)"/><circle cx="18" cy="18" r="13.2" fill="none" stroke="#7dd3fc" stroke-width="1.35" stroke-dasharray="6 4" opacity="0.78"/><polygon class="ic-bolt" points="22.4,2.2 8.2,19.4 16.6,19.4 13.4,33.8 28,15.2 19.6,15.2" fill="url(#dc_z_bt)" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round"/><path d="M20.4 5.6L12.4 17.2H18.4L16 28.4" fill="none" stroke="#ffffff" stroke-width="1.15" stroke-linecap="round" opacity="0.9"/><g class="ic-spark" stroke="#7dd3fc" stroke-width="1.4" stroke-linecap="round"><path d="M5.4 10.6L8.8 12.2M30.6 25.4L27.2 23.8M27.8 6.4L29.6 9"/></g></svg>`,
 u: `<svg data-card-art="true" viewBox="0 0 36 36" aria-hidden="true">
 <defs>
  <radialGradient id="dcHuskadBlast"><stop stop-color="#fde047"/><stop offset=".58" stop-color="#ef4444" stop-opacity=".9"/><stop offset="1" stop-color="#7f1d1d" stop-opacity="0"/></radialGradient>
  <linearGradient id="dcHuskadBlade" x2=".4" y2="1"><stop stop-color="#fef08a"/><stop offset=".32" stop-color="#fde047"/><stop offset=".6" stop-color="#ea580c"/><stop offset="1" stop-color="#7f1d1d"/></linearGradient>
  <radialGradient id="dcHuskadCore"><stop stop-color="#ffffff"/><stop offset=".47" stop-color="#ffffff"/><stop offset=".72" stop-color="#fde047"/><stop offset="1" stop-color="#ea580c"/></radialGradient>
 </defs>
 <circle cx="18" cy="18" r="18" fill="url(#dcHuskadBlast)"/>
 <path d="M2 16A16 16 0 0 1 11 3M22 2A16 16 0 0 1 33 12M34 22A16 16 0 0 1 25 33M13 34A16 16 0 0 1 3 25" fill="none" stroke="#ef4444" stroke-width="1.4"/>
 <g class="ic-spin" stroke-linejoin="bevel">
  <g transform="rotate(0 18 18)">
   <path d="M18 1.2L13 8 14 12 20 14 14 20 7 15 8 9Z" fill="url(#dcHuskadBlade)" stroke="#fef08a" stroke-width="1.15"/>
   <path d="M18 1.2L12 9 14 12 18 14 14 19 7 15 8 9Z" fill="#7f1d1d"/>
   <path d="M7 15L8 9 18 1.2 10 10Z" fill="#fef08a"/>
   <path d="M17 12L21 6 27 5 23 8 22 14Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1"/>
   <path d="M17 12L21 6 27 5 22 7Z" fill="#fde047"/>
  </g>
  <g transform="rotate(90 18 18)">
   <path d="M18 1.2L13 8 14 12 20 14 14 20 7 15 8 9Z" fill="url(#dcHuskadBlade)" stroke="#fef08a" stroke-width="1.15"/>
   <path d="M18 1.2L12 9 14 12 18 14 14 19 7 15 8 9Z" fill="#7f1d1d"/>
   <path d="M7 15L8 9 18 1.2 10 10Z" fill="#fef08a"/>
   <path d="M17 12L21 6 27 5 23 8 22 14Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1"/>
   <path d="M17 12L21 6 27 5 22 7Z" fill="#fde047"/>
  </g>
  <g transform="rotate(180 18 18)">
   <path d="M18 1.2L13 8 14 12 20 14 14 20 7 15 8 9Z" fill="url(#dcHuskadBlade)" stroke="#fef08a" stroke-width="1.15"/>
   <path d="M18 1.2L12 9 14 12 18 14 14 19 7 15 8 9Z" fill="#7f1d1d"/>
   <path d="M7 15L8 9 18 1.2 10 10Z" fill="#fef08a"/>
   <path d="M17 12L21 6 27 5 23 8 22 14Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1"/>
   <path d="M17 12L21 6 27 5 22 7Z" fill="#fde047"/>
  </g>
  <g transform="rotate(270 18 18)">
   <path d="M18 1.2L13 8 14 12 20 14 14 20 7 15 8 9Z" fill="url(#dcHuskadBlade)" stroke="#fef08a" stroke-width="1.15"/>
   <path d="M18 1.2L12 9 14 12 18 14 14 19 7 15 8 9Z" fill="#7f1d1d"/>
   <path d="M7 15L8 9 18 1.2 10 10Z" fill="#fef08a"/>
   <path d="M17 12L21 6 27 5 23 8 22 14Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="1"/>
   <path d="M17 12L21 6 27 5 22 7Z" fill="#fde047"/>
  </g>
 </g>
 <circle cx="18" cy="18" r="7.5" fill="#450a0a" stroke="#ea580c" stroke-width="1.3"/>
 <path d="M12 14L14 12 17 11M21 11L24 14M25 19L23 23M19 25L15 24M11 21L11 18" stroke="#fef08a" stroke-width="1" fill="none"/>
 <g class="ic-pulse">
  <path d="M18 5L20 14 28 10 22 17 27 20 21 20 20 29 17 22 8 27 14 19 6 15 16 15Z" fill="#fff" stroke="#fde047" stroke-width="1.2" stroke-linejoin="bevel"/>
  <path d="M17 12L22 14 24 19 20 23 15 23 12 18Z" fill="url(#dcHuskadCore)"/>
  <path d="M18 10L19 17 24 15 20 19 18 23 17 20 13 21 16 17Z" fill="#fff"/>
 </g>
 <path class="ic-spark" fill="#fef08a" d="M2 10L8 3 6 8ZM27 2L34 8 29 6ZM34 26L29 33 30 28ZM10 34L2 28 8 30Z"/>
 <path class="ic-spark s2" fill="#ef4444" d="M2 4L6 1 4 5ZM32 1L35 6 31 4ZM32 31L35 29 33 35ZM1 30L5 34 2 33Z"/>
</svg>`,
 w: `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true">
 <defs>
  <radialGradient id="dcParleyHalo" cx=".5" cy=".5" r=".5"><stop offset="0%" stop-color="#fde047" stop-opacity=".94"/><stop offset="14%" stop-color="#f59e0b" stop-opacity=".5"/><stop offset="43%" stop-color="#1e1b4b" stop-opacity=".72"/><stop offset="68%" stop-color="#6d28d9" stop-opacity=".3"/><stop offset="100%" stop-color="#9333ea" stop-opacity="0"/></radialGradient>
  <linearGradient id="dcParleySun" x1=".2" y1="0" x2=".58" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="21%" stop-color="#fff2b0"/><stop offset="43%" stop-color="#fbc345"/><stop offset="64%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#a3450c"/></linearGradient>
  <linearGradient id="dcParleyMoon" x1=".24" y1="0" x2=".62" y2="1"><stop offset="0%" stop-color="#fff4ff"/><stop offset="21%" stop-color="#f5d0fe"/><stop offset="42%" stop-color="#d696ff"/><stop offset="65%" stop-color="#9333ea"/><stop offset="100%" stop-color="#4b1485"/></linearGradient>
  <radialGradient id="dcParleyStar" cx=".32" cy=".25" r=".76"><stop offset="0%" stop-color="#ffffff"/><stop offset="41%" stop-color="#fde047"/><stop offset="71%" stop-color="#fa9326"/><stop offset="100%" stop-color="#bd5624"/></radialGradient>
 </defs>
 <g stroke-linecap="round" stroke-linejoin="round">
  <circle cx="18" cy="18" r="17" fill="url(#dcParleyHalo)"/>
  <g class="ic-swap">
   <path d="M3.1 19C4.6 8 14.9 2 25.6 7.1L27 2.8 33.1 15.5 18.6 15 22.7 11.8C15.8 8.9 8.5 11.7 3.1 19Z" fill="url(#dcParleySun)" stroke="#c47b2e" stroke-width=".85"/>
   <path d="M3.1 19Q9.8 4 24 10L22.7 11.8C15.8 8.9 8.5 11.7 3.1 19ZM18.6 15L25.2 10.1 33.1 15.5Z" fill="#993d11"/>
   <path d="M27 2.8L25.2 10.1 33.1 15.5Z" fill="#ffc53f"/>
   <path d="M5.4 13Q13 2 25.6 7.1L27 2.8 32.6 14.5M20.5 14.9L30.3 15.3" stroke="#fffbeb" stroke-width=".73" fill="none"/>
   <path d="M6.8 12.1C11.2 7.3 18.6 5 24 8.5Q14.7 6 6.8 12.1" fill="#ffffef" opacity=".76"/>
   <g transform="rotate(180 18 18)">
    <path d="M3.1 19C4.6 8 14.9 2 25.6 7.1L27 2.8 33.1 15.5 18.6 15 22.7 11.8C15.8 8.9 8.5 11.7 3.1 19Z" fill="url(#dcParleyMoon)" stroke="#b678f6" stroke-width=".85"/>
    <path d="M3.1 19Q9.8 4 24 10L22.7 11.8C15.8 8.9 8.5 11.7 3.1 19ZM18.6 15L25.2 10.1 33.1 15.5Z" fill="#562088"/>
    <path d="M27 2.8L25.2 10.1 33.1 15.5Z" fill="#bc76ff"/>
    <path d="M5.4 13Q13 2 25.6 7.1L27 2.8 32.6 14.5M20.5 14.9L30.3 15.3" stroke="#fae8ff" stroke-width=".73" fill="none"/>
    <path d="M6.8 12.1C11.2 7.3 18.6 5 24 8.5Q14.7 6 6.8 12.1" fill="#fff" opacity=".7"/>
   </g>
  </g>
  <path d="M18 15.2L18.7 17.3 20.9 18 18.7 18.7 18 20.8 17.3 18.7 15.1 18 17.3 17.3Z" fill="url(#dcParleyStar)"/>
  <path class="ic-spark" fill="#ffefac" d="M7 3L7.5 5 9.5 5.6 7.5 6 7 8 6.5 6 4.5 5.6 6.5 5Z"/>
  <path class="ic-spark s2" fill="#f5d0fe" d="M29 28L29.6 30 31.5 30.5 29.6 31 29 33 28.4 31 26.5 30.5 28.4 30Z"/>
 </g>
</svg>`
};

// ===== ІКОНКИ: назва карти = малюнок на карті =====
SVG_IC.s = `<svg viewBox="0 0 36 36"><defs><linearGradient id="aegBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="48%" stop-color="#0369a1"/><stop offset="100%" stop-color="#0b1f3a"/></linearGradient><linearGradient id="aegGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><path d="M18 2.2L30 7.2V16.8C30 24.4 24.8 30.2 18 33.8C11.2 30.2 6 24.4 6 16.8V7.2Z" fill="url(#aegBody)" stroke="url(#aegGold)" stroke-width="1.8" stroke-linejoin="round"/><path d="M18 3.6L7.5 8V16.8C7.5 23.4 12 28.6 18 32Z" fill="#ffffff" fill-opacity="0.12"/><path d="M18 6L26.8 9.7V16.8C26.8 22.6 22.8 27.1 18 30C13.2 27.1 9.2 22.6 9.2 16.8V9.7Z" fill="#071529" fill-opacity="0.45" stroke="#fde047" stroke-width="0.9" stroke-opacity="0.7" stroke-linejoin="round"/><path d="M12.5 9.2L18 6.4L23.5 9.2" fill="none" stroke="#fef08a" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 6.5V11.2M18 23.6V29.8M10.4 17.4H13.4M22.6 17.4H25.6" fill="none" stroke="#facc15" stroke-width="1.15" stroke-linecap="round"/><path d="M12.8 12.6L15 14.8M23.2 12.6L21 14.8M12.8 22.2L15 20M23.2 22.2L21 20" fill="none" stroke="#7dd3fc" stroke-width="1" stroke-linecap="round" opacity="0.85"/><circle cx="18" cy="17.4" r="5.2" fill="none" stroke="#fde047" stroke-width="1.1"/><polygon class="ic-pulse" points="18,11.6 22.4,17.4 18,23.2 13.6,17.4" fill="#38bdf8" stroke="#fef9c3" stroke-width="1.05" stroke-linejoin="round"/><polygon points="18,14 20.4,17.4 18,20.8 15.6,17.4" fill="#e0f2fe"/><circle class="ic-pulse" cx="18" cy="17.4" r="1.25" fill="#ffffff"/><polygon points="18,30.2 19.6,32.2 18,33.6 16.4,32.2" fill="#fde047"/></svg>`;
SVG_IC.f = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_hep_an" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#cbd5e1"/><stop offset="48%" stop-color="#475569"/><stop offset="100%" stop-color="#0f172a"/></linearGradient><linearGradient id="dc_hep_mg" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#dc2626"/><stop offset="48%" stop-color="#fb923c"/><stop offset="100%" stop-color="#fef08a"/></linearGradient><linearGradient id="dc_hep_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="55%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/></linearGradient></defs><path d="M3 20.8H29.4C29.4 24.4 26.8 26.4 22.8 26.4H21.2L23.4 29.8V33.2H10.6V29.8L12.8 26.4H10.4C6.2 26.4 3 24.6 3 20.8Z" fill="url(#dc_hep_an)" stroke="#e2e8f0" stroke-width="1.35" stroke-linejoin="round"/><path d="M6.4 22.4H27.4" stroke="#f8fafc" stroke-width="1.1" opacity="0.5" stroke-linecap="round"/><path d="M11.6 31.6H22.4" stroke="#f59e0b" stroke-width="1.3" stroke-linecap="round"/><rect class="ic-pulse" x="7.8" y="17.6" width="16.8" height="3.4" rx="1.2" fill="url(#dc_hep_mg)" stroke="#fffbeb" stroke-width="0.75"/><g transform="rotate(-38 24.5 11.5)"><rect x="23" y="7.2" width="3.4" height="16.4" rx="1.3" fill="url(#dc_hep_gd)" stroke="#451a03" stroke-width="0.7"/><rect x="16.2" y="2.4" width="17" height="7.4" rx="1.6" fill="url(#dc_hep_an)" stroke="#fde68a" stroke-width="1.15"/><rect x="17.4" y="3.4" width="14.6" height="2.4" rx="0.8" fill="#ffffff" fill-opacity="0.3"/></g><g class="ic-spark" stroke="#fde047" stroke-width="1.55" stroke-linecap="round"><path d="M10.8 14.6L7.6 10.6M15.8 13.6V8.6M5.4 15.8L2.6 13.8"/></g><circle class="ic-spark s2" cx="14" cy="16.8" r="1.45" fill="#fffbeb"/></svg>`;
SVG_IC.m = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_m_rm" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="50%" stop-color="#d97706"/><stop offset="100%" stop-color="#581c87"/></linearGradient><radialGradient id="dc_m_gl" cx="35%" cy="30%" r="78%"><stop offset="0%" stop-color="#ffffff"/><stop offset="44%" stop-color="#d8b4fe"/><stop offset="100%" stop-color="#581c87"/></radialGradient><linearGradient id="dc_m_sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0"/><stop offset="48%" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></linearGradient><clipPath id="dc_m_cl"><circle cx="18" cy="18" r="11.6"/></clipPath></defs><circle cx="18" cy="18" r="15.2" fill="#3b0764" stroke="url(#dc_m_rm)" stroke-width="2"/><circle cx="18" cy="18" r="11.6" fill="url(#dc_m_gl)" stroke="#fae8ff" stroke-width="1.15"/><g clip-path="url(#dc_m_cl)"><rect class="ic-glint" x="-6" y="-6" width="13" height="48" transform="rotate(28 18 18)" fill="url(#dc_m_sh)"/></g><path d="M9.6 24.8L22.6 8.8" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.72"/><path d="M13.6 27.6L26.6 12.6" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.58"/><g class="ic-spin" fill="none" stroke="#581c87" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M23.8 25.8a8 8 0 0 0 3.2-7.8"/><path d="M26 20.8L27 17.4L23.6 18.2"/></g><circle cx="18" cy="18" r="2.5" fill="url(#dc_m_rm)" stroke="#ffffff" stroke-width="0.8"/><g fill="#fde047"><circle cx="18" cy="4.4" r="1"/><circle cx="18" cy="31.6" r="1"/><circle cx="4.4" cy="18" r="1"/><circle cx="31.6" cy="18" r="1"/></g></svg>`;
SVG_IC.x = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true">
 <defs>
  <linearGradient id="dcReaperMoon" x1=".08" y1=".14" x2=".64" y2=".85"><stop offset="0%" stop-color="#ffffff"/><stop offset="20%" stop-color="#cbd5e1"/><stop offset="42%" stop-color="#64748b"/><stop offset="60%" stop-color="#334155"/><stop offset="100%" stop-color="#0c162a"/></linearGradient>
  <linearGradient id="dcReaperInlay" x2=".78" y2=".79"><stop offset="0%" stop-color="#152535"/><stop offset="28%" stop-color="#c6e5f2"/><stop offset="40%" stop-color="#496f91"/><stop offset="67%" stop-color="#1c3147"/><stop offset="100%" stop-color="#090f1e"/></linearGradient>
  <radialGradient id="dcReaperMist" cx=".5" cy=".5" r=".5"><stop offset="0%" stop-color="#a5fff9" stop-opacity=".95"/><stop offset="32%" stop-color="#38bdf8" stop-opacity=".82"/><stop offset="74%" stop-color="#1e3a8a" stop-opacity=".46"/><stop offset="100%" stop-color="#1e3a8a" stop-opacity="0"/></radialGradient>
  <linearGradient id="dcReaperFrost" x1=".04" y1=".9" x2=".93" y2=".1"><stop offset="0%" stop-color="#22eefa" stop-opacity="0"/><stop offset="33%" stop-color="#7dfff8" stop-opacity=".94"/><stop offset="65%" stop-color="#38bdf8" stop-opacity=".8"/><stop offset="100%" stop-color="#1e3a8a" stop-opacity="0"/></linearGradient>
 </defs>
 <g stroke-linecap="round" stroke-linejoin="round">
  <ellipse cx="17.2" cy="16.8" rx="17" ry="15" fill="url(#dcReaperMist)" opacity=".73"/>
  <g class="ic-smoke" fill="url(#dcReaperFrost)">
   <path d="M1 21Q7 2 19 6C25 7 28 2 32 4Q27 4 25 9C18 13 10 5 1 21Z"/>
   <path d="M4 34C2 26 24 27 19 19Q27 19 23 12C32 22 4 27 13 31Q8 32 9 28Q5 29 4 34Z"/>
  </g>
  <path d="M5.4 31.7C11 23 18.6 21.6 20.1 14.3Q21.4 8.3 27 3.6L29.2 6C25.9 9.4 24.3 12.2 23.5 15.5C21.1 23.4 14.3 23.7 7.2 33.7L5.1 33Z" fill="url(#dcReaperInlay)" stroke="#779eb5" stroke-width=".9"/>
  <path d="M6.8 32.4C11 25.6 20.8 22.5 21.6 15Q23 10 27.7 6" fill="none" stroke="#091826" stroke-width="1.05"/>
  <path d="M7.6 28.8L10 30.6M9 27.2L11.4 29M10.4 26L12.7 27.6M20.2 15.4L23 16.2" fill="none" stroke="#91cddd" stroke-width=".72"/>
  <path d="M2.4 26.7C1.5 10.4 11.7 -.4 26.8 6.5L23 12.5C14.6 8.4 6.8 14.4 2.4 26.7Z" fill="url(#dcReaperMoon)" stroke="#a3d1e6" stroke-width=".87"/>
  <path d="M2.4 26.7C3 11.2 14.8 3.8 25.1 8.2L23 12.5C14.6 8.4 6.8 14.4 2.4 26.7Z" fill="#17253d"/>
  <path d="M2.4 26.7C4.3 12.3 13.9 5.7 24.2 9.9L23 12.5C14.6 8.4 6.8 14.4 2.4 26.7Z" fill="url(#dcReaperMoon)"/>
  <path d="M2.4 26.7C6.1 13.3 14.6 7 23.6 11L23 12.5C14.6 8.4 6.8 14.4 2.4 26.7Z" fill="#ecfeff"/>
  <path d="M5.1 12.8C8.9 5.4 16.4 2.4 24.5 5.8" fill="none" stroke="#fff" stroke-width=".61"/>
  <path d="M21.1 12L25.1 4.6 29.6 3.1 28.6 9 24.6 14.2Z" fill="url(#dcReaperInlay)" stroke="#b6eafa" stroke-width=".92"/>
  <path d="M23.3 11.4L26.1 6.4 28 5.7 26.8 9Z" fill="#74f7fe"/>
  <path d="M23.3 11.4L26.1 6.4 28 5.7Z" fill="#eeffff"/>
  <path d="M3 27Q9 9 20 13C14 13 9 19 9 23Q11 20 15 21C9 22 9 28 5 30Q7 27 6 24Z" fill="url(#dcReaperFrost)" opacity=".46"/>
  <path d="M15.7 29C19.5 22.8 32 25 28.6 13C35.6 25 20.7 23.4 15.7 29Z" fill="url(#dcReaperFrost)" class="ic-smoke"/>
  <path d="M5 22Q9 13 16 12.9M23.1 14L25.3 15M6.5 30.6L8.6 32.2" stroke="#7ddfff" stroke-width=".64" fill="none"/>
 </g>
</svg>`;
SVG_IC.i = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_i_sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0f9ff"/><stop offset="48%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0c4a6e"/></linearGradient><linearGradient id="dc_i_rm" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="52%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs><path d="M18 2.4L5.2 7.8V18C5.2 26.2 10.6 31.8 18 34.4C25.4 31.8 30.8 26.2 30.8 18V7.8Z" fill="url(#dc_i_sh)" stroke="url(#dc_i_rm)" stroke-width="1.8" stroke-linejoin="round"/><path d="M18 3.6L6.6 8.6V18C6.6 21 7.2 23.6 8.4 25.6L18 18Z" fill="#ffffff" fill-opacity="0.28"/><path d="M18 6L27.4 10V18C27.4 24.2 23.2 28.6 18 31C12.8 28.6 8.6 24.2 8.6 18V10Z" fill="#082f49" fill-opacity="0.32" stroke="#e0f2fe" stroke-width="0.85" stroke-linejoin="round"/><g class="ic-spin" stroke="#ffffff" stroke-width="1.65" stroke-linecap="round" fill="none"><path d="M18 9.2V26.8M10.4 13.6L25.6 22.4M25.6 13.6L10.4 22.4"/><path d="M16 11L18 12.6L20 11M16 25L18 23.4L20 25M11.2 16.2L13.6 16.4L13 14M24.8 19.8L22.4 19.6L23 22M11.2 19.8L13.6 19.6L13 22M24.8 16.2L22.4 16.4L23 14"/></g><polygon class="ic-pulse" points="18,14.8 20.6,18 18,21.2 15.4,18" fill="#ffffff" stroke="#7dd3fc" stroke-width="0.8" stroke-linejoin="round"/></svg>`;
SVG_IC.r = `<svg class="ic-float" viewBox="0 0 36 36"><defs><linearGradient id="dc_bld_gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fda4af"/><stop offset="46%" stop-color="#dc2626"/><stop offset="100%" stop-color="#450a0a"/></linearGradient><linearGradient id="dc_bld_fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff1f2"/><stop offset="50%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#881337"/></linearGradient><linearGradient id="dc_bld_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><path d="M18 2.4C12.8 11.2 6.8 16.4 6.8 23A11.2 11.2 0 0 0 29.2 23C29.2 16.4 23.2 11.2 18 2.4Z" fill="url(#dc_bld_gm)" stroke="#fef08a" stroke-width="1.5" stroke-linejoin="round"/><polygon class="ic-pulse" points="18,4.6 12.2,16.2 18,22.8 23.8,16.2" fill="url(#dc_bld_fl)" fill-opacity="0.92" stroke="#fecdd3" stroke-width="0.75" stroke-linejoin="round"/><path d="M12.2 16.2L7.2 22.8M23.8 16.2L28.8 22.8M12.2 16.2L18 33.4M23.8 16.2L18 33.4M12.2 16.2H23.8" fill="none" stroke="#fecdd3" stroke-width="0.85" opacity="0.68"/><path d="M11 21.8C10.2 24.8 11.2 27.6 13.4 29.2" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/><path d="M13.6 10.6L18 7.8L22.4 10.6" fill="none" stroke="url(#dc_bld_gd)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle class="ic-spark" cx="18" cy="14.6" r="1.45" fill="#fffbeb"/><circle class="ic-spark s2" cx="28.6" cy="11.6" r="1.25" fill="#fde047"/></svg>`;

// Сковорода: чавун, клепаний держак, блиск, яєчня і пара
const panSvg = (egg) => { const p = egg ? "dc_pan" : "dc_pan0"; return `<svg viewBox="0 0 36 36"><defs><radialGradient id="${p}_bd" cx="38%" cy="32%" r="72%"><stop offset="0%" stop-color="#94a3b8"/><stop offset="52%" stop-color="#1e293b"/><stop offset="100%" stop-color="#090d16"/></radialGradient><linearGradient id="${p}_hd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="52%" stop-color="#d97706"/><stop offset="100%" stop-color="#5c2d0c"/></linearGradient><radialGradient id="${p}_yk" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#fef9c3"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></radialGradient></defs><path d="M21 21L33.2 8.8" stroke="#1c1108" stroke-width="6.4" stroke-linecap="round"/><path d="M21 21L33.2 8.8" stroke="url(#${p}_hd)" stroke-width="4.4" stroke-linecap="round"/><path d="M20.4 21.6l4.2-4.2" stroke="#cbd5e1" stroke-width="5.2" stroke-linecap="round"/><circle cx="26.4" cy="15.6" r="1.05" fill="#fffbeb"/><circle cx="29.6" cy="12.4" r="1.05" fill="#fffbeb"/><circle cx="14" cy="22" r="12.2" fill="url(#${p}_bd)" stroke="#fde68a" stroke-width="2"/><circle cx="14" cy="22" r="9.4" fill="#0b1018" stroke="#475569" stroke-width="1"/><circle class="pn-heat" cx="14" cy="22" r="8" fill="none" stroke="#fb923c" stroke-width="1.35" opacity="0.72"/>${egg ? `<path d="M8.6 22.4c-.8-3.8 2.8-6 6-5 3.8-.8 6.2 2.6 4.2 5.8-1 3-5 4.2-8 3-1.2-.7-2-2-2.2-3.8z" fill="#fffbeb" stroke="#fde68a" stroke-width="0.6"/><circle cx="14.2" cy="21.6" r="3" fill="url(#${p}_yk)" stroke="#fef08a" stroke-width="0.65"/><circle cx="13.2" cy="20.6" r="1" fill="#ffffff" opacity="0.92"/>` : ``}<path class="pn-sh" d="M4.8 17.4A10.2 10.2 0 0 1 12 11.8" stroke="#ffffff" stroke-width="2.1" fill="none" stroke-linecap="round" opacity="0.72"/>${egg ? `<g fill="none" stroke="#fef3c7" stroke-width="1.45" stroke-linecap="round"><path class="pn-st" d="M9 9.2c-2-2 2-3 0-5"/><path class="pn-st s2" d="M14 8.2c-2-2 2-3 0-5"/><path class="pn-st s3" d="M19 9.2c-2-2 2-3 0-5"/></g>` : ``}</svg>`; };
SVG_IC.k = panSvg(true);
const PAN_SVG = panSvg(false);

// Барабан: червоний корпус, шнурівка, обручі, паличка-пара
const drumSvg = (sticks) => { const p = sticks ? "dc_drm" : "dc_drm0"; return `<svg viewBox="0 0 36 36"><defs><linearGradient id="${p}_bd" x1="0" x2="1"><stop offset="0%" stop-color="#7f1d1d"/><stop offset="48%" stop-color="#ef4444"/><stop offset="100%" stop-color="#450a0a"/></linearGradient><radialGradient id="${p}_hd" cx="40%" cy="35%" r="72%"><stop offset="0%" stop-color="#fffdf5"/><stop offset="65%" stop-color="#fde68a"/><stop offset="100%" stop-color="#d97706"/></radialGradient><linearGradient id="${p}_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><path d="M4.6 16.2v10.8c0 3.2 6 5.2 13.4 5.2s13.4-2 13.4-5.2V16.2z" fill="url(#${p}_bd)" stroke="#fecaca" stroke-width="1.25"/><path d="M4.6 27c0 3.2 6 5.2 13.4 5.2s13.4-2 13.4-5.2" stroke="url(#${p}_gd)" stroke-width="2.4" fill="none"/><path d="M6.2 17.8l4 12.4 4.2-11.8 4.2 12.4 4.2-11.8 4.2 12.4 2.8-9.6" stroke="#fef08a" stroke-width="1.4" fill="none" stroke-linejoin="round"/><g fill="#fffbeb"><circle cx="6.2" cy="17.6" r="1.05"/><circle cx="12.1" cy="18" r="1.05"/><circle cx="18" cy="18.2" r="1.05"/><circle cx="23.9" cy="18" r="1.05"/><circle cx="29.8" cy="17.6" r="1.05"/></g><ellipse cx="18" cy="16.2" rx="13.8" ry="5.4" fill="url(#${p}_hd)" stroke="url(#${p}_gd)" stroke-width="2.2"/><ellipse class="dr-hd" cx="18" cy="16.2" rx="10.2" ry="3.4" fill="none" stroke="#f59e0b" stroke-width="1"/><ellipse class="dr-rp" cx="18" cy="16.2" rx="7.8" ry="2.5" fill="none" stroke="#dc2626" stroke-width="1.5"/>${sticks ? `<g class="dr-sl"><path d="M7 2.6l10.8 11.4" stroke="#451a03" stroke-width="3.6" stroke-linecap="round"/><path d="M7 2.6l10.8 11.4" stroke="url(#${p}_gd)" stroke-width="2.2" stroke-linecap="round"/><circle cx="18.4" cy="14.4" r="2.2" fill="#fffbeb" stroke="#d97706" stroke-width="0.7"/></g><g class="dr-sr"><path d="M29 2.6L18.2 14" stroke="#451a03" stroke-width="3.6" stroke-linecap="round"/><path d="M29 2.6L18.2 14" stroke="url(#${p}_gd)" stroke-width="2.2" stroke-linecap="round"/><circle cx="17.6" cy="14.4" r="2.2" fill="#fffbeb" stroke="#d97706" stroke-width="0.7"/></g>` : ``}</svg>`; };
SVG_IC.b = drumSvg(true);
const DRUM_SVG = drumSvg(false);

// 20 унікальних малюнків: [шкода, здоров'я, отрута, відновлення] × 5 рідкостей
const ART = {
 d: [
 /* Кремінь */ `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcChertA" x2=".65" y2="1"><stop offset="0%" stop-color="#969bad"/><stop offset="33%" stop-color="#454559"/><stop offset="67%" stop-color="#191928"/><stop offset="100%" stop-color="#080814"/></linearGradient>
 <linearGradient id="dcChertB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffda99"/><stop offset="33%" stop-color="#c47a40"/><stop offset="67%" stop-color="#763920"/><stop offset="100%" stop-color="#28151a"/></linearGradient>
 <radialGradient id="dcChertHalo"><stop stop-color="#454559" stop-opacity=".76"/><stop offset="1" stop-color="#454559" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcChertHalo)"/>
 <path d="M5 31L18 18" fill="none" stroke="#632d16" stroke-width="4"/>
 <path d="M5 31L18 18" fill="none" stroke="#dea15c" stroke-width="2.5"/>
 <path d="M9 13L16 8 20 9 30 3 29 16 25 17 21 24 13 22Z" fill="url(#dcChertA)" stroke="#cdd5e6" stroke-width="1.3"/>
 <path d="M12 15L29 4 23 15 21 23Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M10 13L17 10 19 12 27 7M19 12L17 17 23 15 25 17" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M8 19L17 25 12 16 9 22 15 26" fill="none" stroke="#d4aa6a" stroke-width="2"/>
 <g transform="translate(6 10) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(11 5) scale(0.7)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`,
 /* Кинджал */ `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_d1_bl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient><linearGradient id="dc_d1_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="52%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient><linearGradient id="dc_d1_sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0"/><stop offset="50%" stop-color="#e0f2fe" stop-opacity="0.92"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></linearGradient><clipPath id="dc_d1_cl"><path d="M18 1.8L22.6 8.6L20.8 21.4H15.2L13.4 8.6Z"/></clipPath></defs><g transform="rotate(30 18 18)"><path d="M18 1.8L22.6 8.6L20.8 21.4H15.2L13.4 8.6Z" fill="url(#dc_d1_bl)" stroke="#f8fafc" stroke-width="1.15" stroke-linejoin="round"/><path d="M18 2.6V20.8" fill="none" stroke="#38bdf8" stroke-width="1.15" opacity="0.85"/><g clip-path="url(#dc_d1_cl)"><rect class="ic-glint" x="-6" y="-6" width="13" height="48" transform="rotate(28 18 18)" fill="url(#dc_d1_sh)"/></g><path d="M8.8 21Q18 24.4 27.2 21L26 24.4Q18 26.8 10 24.4Z" fill="url(#dc_d1_gd)" stroke="#fef9c3" stroke-width="0.95" stroke-linejoin="round"/><rect x="15.9" y="24.6" width="4.2" height="6.8" rx="1.4" fill="#1e3a8a" stroke="#7dd3fc" stroke-width="0.75"/><path d="M16 26.8H20M16 29H20" stroke="#fde047" stroke-width="0.8"/><polygon class="ic-pulse" points="18,21.2 19.8,23.2 18,25.2 16.2,23.2" fill="#38bdf8" stroke="#e0f2fe" stroke-width="0.65"/><circle cx="18" cy="33" r="2.2" fill="url(#dc_d1_gd)" stroke="#fef9c3" stroke-width="0.75"/></g></svg>`,
 /* Тризуб */ `<svg viewBox="0 0 36 36"><defs><linearGradient id="tridGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient><linearGradient id="tridSea" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="52%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></linearGradient></defs><path d="M8 10V15.5C8 20.4 12.2 22.8 18 22.8C23.8 22.8 28 20.4 28 15.5V10M18 9V33.2" fill="none" stroke="#451a03" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 10V15.5C8 20.4 12.2 22.8 18 22.8C23.8 22.8 28 20.4 28 15.5V10M18 9V33.2" fill="none" stroke="url(#tridGold)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 10V31.5" fill="none" stroke="#fffbeb" stroke-width="0.9" stroke-linecap="round" opacity="0.85"/><polygon points="18,1.8 21.8,9.4 18,11.8 14.2,9.4" fill="url(#tridGold)" stroke="#fffbeb" stroke-width="1" stroke-linejoin="round"/><polygon points="8,3.6 11,10.2 8,11.6 5.2,9.4" fill="url(#tridGold)" stroke="#fffbeb" stroke-width="1" stroke-linejoin="round"/><polygon points="28,3.6 30.8,9.4 28,11.6 25,10.2" fill="url(#tridGold)" stroke="#fffbeb" stroke-width="1" stroke-linejoin="round"/><polygon points="13.6,21.2 22.4,21.2 20.8,24.4 15.2,24.4" fill="url(#tridGold)" stroke="#fef08a" stroke-width="0.9" stroke-linejoin="round"/><polygon class="ic-pulse" points="18,19.8 20.4,22.8 18,25.8 15.6,22.8" fill="url(#tridSea)" stroke="#f0f9ff" stroke-width="0.9" stroke-linejoin="round"/><path d="M5 17.5Q7 19 9.5 18M31 17.5Q29 19 26.5 18" fill="none" stroke="#7dd3fc" stroke-width="1.1" stroke-linecap="round"/><polygon points="18,31 20,33.2 18,34.8 16,33.2" fill="#fde047"/><circle class="ic-spark" cx="18" cy="22.8" r="1.05" fill="#ffffff"/></svg>`,
 /* Серп Ареса */ `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_d3_bl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffe4e6"/><stop offset="46%" stop-color="#e11d48"/><stop offset="100%" stop-color="#4c0519"/></linearGradient><linearGradient id="dc_d3_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="52%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient><linearGradient id="dc_d3_sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0"/><stop offset="50%" stop-color="#fff1f2" stop-opacity="0.9"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></linearGradient><clipPath id="dc_d3_cl"><path d="M13.2 21.4C6.4 11 13.8 1.8 27.6 3.2C31.2 3.6 33.6 5.6 33.6 5.6C24.2 6.4 20.4 12.2 20.8 21.4Z"/></clipPath></defs><path d="M5.6 33.2L16.2 19.2" fill="none" stroke="#3b0712" stroke-width="5.6" stroke-linecap="round"/><path d="M5.6 33.2L16.2 19.2" fill="none" stroke="url(#dc_d3_gd)" stroke-width="3.2" stroke-linecap="round"/><path d="M7.6 30.2L11.2 28.8M10.8 26.2L14.4 24.8" fill="none" stroke="#fef08a" stroke-width="1" stroke-linecap="round"/><path d="M13.2 21.4C6.4 11 13.8 1.8 27.6 3.2C31.2 3.6 33.6 5.6 33.6 5.6C24.2 6.4 20.4 12.2 20.8 21.4Z" fill="url(#dc_d3_bl)" stroke="#fecdd3" stroke-width="1.35" stroke-linejoin="round"/><g clip-path="url(#dc_d3_cl)"><rect class="ic-glint" x="-6" y="-6" width="13" height="48" transform="rotate(28 18 18)" fill="url(#dc_d3_sh)"/></g><path d="M32.6 5.8C23.8 7 20.8 12.2 21.2 19.4" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" opacity="0.92"/><rect x="12.2" y="19.2" width="9.4" height="3.4" rx="1.2" transform="rotate(-38 16.9 20.9)" fill="url(#dc_d3_gd)" stroke="#fef9c3" stroke-width="0.85"/><circle cx="5.2" cy="33.4" r="2" fill="url(#dc_d3_gd)" stroke="#fef08a" stroke-width="0.75"/></svg>`,
 /* Меч Титана */ SVG_IC.d
 ],
 h: [
 /* Оливка */ `<svg class="ic-sway" viewBox="0 0 36 36"><defs><linearGradient id="dc_h0_lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bbf7d0"/><stop offset="52%" stop-color="#22c55e"/><stop offset="100%" stop-color="#14532d"/></linearGradient><radialGradient id="dc_h0_ol" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#bef264"/><stop offset="48%" stop-color="#4d7c0f"/><stop offset="100%" stop-color="#1a2e05"/></radialGradient><linearGradient id="dc_h0_st" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#78350f"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><path d="M4.2 31.8C12.2 25.4 21.8 16.6 31.4 5.2" fill="none" stroke="url(#dc_h0_st)" stroke-width="2.4" stroke-linecap="round"/><g fill="url(#dc_h0_lf)" stroke="#dcfce7" stroke-width="0.95" stroke-linejoin="round"><path d="M8 27.6C5.6 21.4 8.2 16.4 13.8 15.2C15.4 20.6 13 25.2 8 27.6Z"/><path d="M13.6 21.6C13.2 15.2 17.2 11 23.6 11.4C22.8 17.6 19 21.4 13.6 21.6Z"/><path d="M20.4 14.8C19.6 9.4 22.8 5.4 28.4 5.4C29.4 10.6 26 14.2 20.4 14.8Z"/><path d="M11.6 25.6C15.2 29.8 20.6 29.8 24.4 25.6C20.2 24 15.8 24 11.6 25.6Z"/></g><ellipse cx="22.8" cy="25.6" rx="4.2" ry="5.6" transform="rotate(-18 22.8 25.6)" fill="url(#dc_h0_ol)" stroke="#d9f99d" stroke-width="1.15"/><ellipse cx="29.4" cy="18.2" rx="3.4" ry="4.6" transform="rotate(-18 29.4 18.2)" fill="url(#dc_h0_ol)" stroke="#d9f99d" stroke-width="1.1"/><path d="M21 23.2C20.4 24.8 20.8 26.6 21.8 27.4" fill="none" stroke="#f7fee7" stroke-width="1.2" stroke-linecap="round" opacity="0.82"/><path d="M28 16.2C27.6 17.4 27.9 18.8 28.7 19.4" fill="none" stroke="#f7fee7" stroke-width="1" stroke-linecap="round" opacity="0.8"/><polygon class="ic-spark" points="8.6,8.2 9.8,10.6 12.2,11.8 9.8,13 8.6,15.4 7.4,13 5,11.8 7.4,10.6" fill="#fef08a"/></svg>`,
 /* Амфора */ SVG_IC.h,
 /* Амброзія */ `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_h2_cp" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="48%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient><radialGradient id="dc_h2_fr" cx="35%" cy="32%" r="68%"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="#facc15"/><stop offset="100%" stop-color="#b45309"/></radialGradient><radialGradient id="dc_h2_gl" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.72"/><stop offset="60%" stop-color="#a855f7" stop-opacity="0.28"/><stop offset="100%" stop-color="#a855f7" stop-opacity="0"/></radialGradient></defs><circle class="ic-pulse" cx="18" cy="13.5" r="13.5" fill="url(#dc_h2_gl)"/><circle cx="12.2" cy="14.6" r="4.8" fill="url(#dc_h2_fr)" stroke="#fffbeb" stroke-width="1.15"/><circle cx="23.8" cy="14.6" r="4.8" fill="url(#dc_h2_fr)" stroke="#fffbeb" stroke-width="1.15"/><circle cx="18" cy="10.2" r="5.3" fill="url(#dc_h2_fr)" stroke="#ffffff" stroke-width="1.2"/><path d="M18 4.8C18.4 2.8 19.8 2 21.8 1.8" fill="none" stroke="#34d399" stroke-width="1.5" stroke-linecap="round"/><path d="M5.4 16.8H30.6C30 23.2 25.4 27.2 18 27.2C10.6 27.2 6 23.2 5.4 16.8Z" fill="url(#dc_h2_cp)" stroke="#fffbeb" stroke-width="1.4" stroke-linejoin="round"/><path d="M8.6 19.8H27.4" fill="none" stroke="#fef9c3" stroke-width="1" opacity="0.75" stroke-linecap="round"/><polygon class="ic-pulse" points="18,20.2 20.2,22.8 18,25.4 15.8,22.8" fill="#c084fc" stroke="#f5d0fe" stroke-width="0.75" stroke-linejoin="round"/><rect x="15.8" y="27.2" width="4.4" height="4" fill="url(#dc_h2_cp)" stroke="#fef08a" stroke-width="0.8"/><path d="M10.4 31.4H25.6L24.2 33.8H11.8Z" fill="url(#dc_h2_cp)" stroke="#fffbeb" stroke-width="0.9" stroke-linejoin="round"/><g fill="#fffbeb"><path class="ic-spark" d="M30.2 5.2L31 7.2L33 8L31 8.8L30.2 10.8L29.4 8.8L27.4 8L29.4 7.2Z"/><path class="ic-spark s2" d="M5.6 5.6L6.2 7.1L7.7 7.7L6.2 8.3L5.6 9.8L5 8.3L3.5 7.7L5 7.1Z"/></g></svg>`,
 /* Нектар */ `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_h3_lq" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="50%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#881337"/></linearGradient><linearGradient id="dc_h3_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><path d="M7.6 6.2H28.4C28 15.6 24.4 21 18 21C11.6 21 8 15.6 7.6 6.2Z" fill="#fce7f3" fill-opacity="0.2" stroke="#fff1f2" stroke-width="1.55" stroke-linejoin="round"/><path d="M9 10.6C12 9.2 15 11.8 18 10.6C21 9.4 24 9.4 27 10.6C26.2 16.4 23.2 19.6 18 19.6C12.8 19.6 9.8 16.4 9 10.6Z" fill="url(#dc_h3_lq)" stroke="#fecdd3" stroke-width="0.75"/><path class="ic-wave" d="M9.4 10.6C12.2 9.4 15.2 11.8 18 10.6C20.8 9.4 23.8 9.4 26.6 10.6" fill="none" stroke="#ffffff" stroke-width="1.15" opacity="0.82" stroke-linecap="round"/><rect x="16.4" y="21" width="3.2" height="8" fill="url(#dc_h3_gd)" stroke="#fef08a" stroke-width="0.75"/><path d="M10.6 33.2C11 30.2 13.8 28.6 18 28.6C22.2 28.6 25 30.2 25.4 33.2Z" fill="url(#dc_h3_gd)" stroke="#fffbeb" stroke-width="0.95" stroke-linejoin="round"/><path d="M11.2 8.6C11.4 12.6 12.2 15.6 13.8 17" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/><path class="ic-drip" d="M31.2 1.8C33 4.6 34 5.8 34 7.4A2.8 2.8 0 0 1 28.4 7.4C28.4 5.8 29.4 4.6 31.2 1.8Z" fill="#fbbf24" stroke="#fffbeb" stroke-width="0.85"/></svg>`,
 /* Золоте руно */ `<svg viewBox="0 0 36 36"><defs><radialGradient id="dc_h4_au" cx="50%" cy="48%" r="52%"><stop offset="0%" stop-color="#fef9c3" stop-opacity="0.65"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></radialGradient><radialGradient id="dc_h4_fl" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#fffbeb"/><stop offset="48%" stop-color="#facc15"/><stop offset="100%" stop-color="#b45309"/></radialGradient><linearGradient id="dc_h4_gd" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#92400e"/><stop offset="50%" stop-color="#fde047"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><circle class="ic-pulse" cx="18" cy="18.5" r="15.5" fill="url(#dc_h4_au)"/><path d="M4.4 6.2H31.6" stroke="#451a03" stroke-width="4.4" stroke-linecap="round"/><path d="M4.4 6.2H31.6" stroke="url(#dc_h4_gd)" stroke-width="2.4" stroke-linecap="round"/><circle cx="4.6" cy="6.2" r="2.1" fill="#fde047" stroke="#78350f" stroke-width="0.75"/><circle cx="31.4" cy="6.2" r="2.1" fill="#fde047" stroke="#78350f" stroke-width="0.75"/><path class="ic-sway-top" d="M9.2 7.2C7.8 11.4 9.2 14.2 6.8 16.8C4.8 19.2 6.2 22.4 8.4 23.4C7.8 26.6 10.4 28.4 13 27.8C14.4 30.8 18.2 31.4 20.4 28.8C22.8 30.6 26.4 29.6 26.8 26.4C29.8 26.4 31.2 23.4 29.8 21C32 19.4 31.8 16.2 29.6 15C29.2 14.2 28.2 10.2 26.8 7.2Z" fill="url(#dc_h4_fl)" stroke="#fffbeb" stroke-width="1.35" stroke-linejoin="round"/><g fill="none" stroke="#92400e" stroke-width="1.15" stroke-linecap="round" opacity="0.78"><path d="M11.6 12.8C13.2 11 15.2 11.8 14.8 13.8"/><path d="M19 11.8C20.6 10 22.6 10.8 22.2 12.8"/><path d="M13.6 19.8C15.2 18 17.2 18.8 16.8 20.8"/><path d="M21.4 18.8C23 17 25 17.8 24.6 19.8"/><path d="M16.8 25.8C18.4 24 20.4 24.8 20 26.8"/></g><g fill="#ffffff"><path class="ic-spark" d="M30.4 10.8L31.2 12.8L33.2 13.6L31.2 14.4L30.4 16.4L29.6 14.4L27.6 13.6L29.6 12.8Z"/><path class="ic-spark s2" d="M5.4 23.2L6.1 24.8L7.7 25.5L6.1 26.2L5.4 27.8L4.7 26.2L3.1 25.5L4.7 24.8Z"/></g></svg>`
 ],
 p: [
 /* Цикута */ `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcHydra0A" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#f6ffab"/><stop offset="50%" stop-color="#8aca26"/><stop offset="100%" stop-color="#103419"/></radialGradient>
 <linearGradient id="dcHydra0B" x2=".65" y2="1"><stop offset="0%" stop-color="#f5eaff"/><stop offset="33%" stop-color="#c084fc"/><stop offset="67%" stop-color="#7128ac"/><stop offset="100%" stop-color="#280740"/></linearGradient>
 <linearGradient id="dcHydra0C" x2=".65" y2="1"><stop offset="0%" stop-color="#e3ff98"/><stop offset="33%" stop-color="#77cd44"/><stop offset="67%" stop-color="#16835a"/><stop offset="100%" stop-color="#063932"/></linearGradient>
 <radialGradient id="dcHydra0Halo"><stop stop-color="#8aca26" stop-opacity=".76"/><stop offset="1" stop-color="#8aca26" stop-opacity="0"/></radialGradient>
</defs><g transform="rotate(-13 18 18)"><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcHydra0Halo)"/>
 <path d="M13 4H23L21 13 27 26Q28 32 18 32Q7 32 9 25L15 13Z" fill="url(#dcHydra0A)" stroke="#dbffc4" stroke-width="1.3"/>
 <path d="M9 23Q15 19 19 23T27 22Q28 31 18 31Q9 31 9 23Z" fill="url(#dcHydra0B)"/>
 <path d="M11 27Q22 31 26 20Q30 28 19 32Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M13 18L11 21M14 6H22M12 26L14 28" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#133226" stroke-width="3.6"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#abe750" stroke-width="2.1"/>
 <path d="M13 10L9 6 3 9 4 12 11 12Z" fill="url(#dcHydra0C)" stroke="#ddffae" stroke-width="1"/>
 <ellipse cx="7" cy="9" rx="1" ry="1" fill="#180c28"/>
 <path d="M4 12H7L6 15Z" fill="#fff"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 14Q5 19 9 10" fill="none" stroke="#133226" stroke-width="3.6"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#abe750" stroke-width="2.1"/>
 <path d="M13 10L9 6 3 9 4 12 11 12Z" fill="url(#dcHydra0C)" stroke="#ddffae" stroke-width="1"/>
 <ellipse cx="7" cy="9" rx="1" ry="1" fill="#180c28"/>
 <path d="M4 12H7L6 15Z" fill="#fff"/></g><g class="ic-drip"><path d="M5 15Q1 21 5 21T5 15" fill="url(#dcHydra0C)" stroke="#adff64" stroke-width="0.9"/></g><ellipse cx="19" cy="26" rx="2" ry="2" fill="url(#dcHydra0C)"/>
</g></g></svg>`,
 /* Жовч */ `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcHydra1A" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffffa4"/><stop offset="50%" stop-color="#b6e418"/><stop offset="100%" stop-color="#4a6121"/></radialGradient>
 <linearGradient id="dcHydra1B" x2=".65" y2="1"><stop offset="0%" stop-color="#f5eaff"/><stop offset="33%" stop-color="#c084fc"/><stop offset="67%" stop-color="#7128ac"/><stop offset="100%" stop-color="#280740"/></linearGradient>
 <linearGradient id="dcHydra1C" x2=".65" y2="1"><stop offset="0%" stop-color="#e3ff98"/><stop offset="33%" stop-color="#77cd44"/><stop offset="67%" stop-color="#16835a"/><stop offset="100%" stop-color="#063932"/></linearGradient>
 <radialGradient id="dcHydra1Halo"><stop stop-color="#b6e418" stop-opacity=".76"/><stop offset="1" stop-color="#b6e418" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcHydra1Halo)"/>
 <path d="M12 4H24L21 12C38 15 33 33 18 33S-2 14 15 12Z" fill="url(#dcHydra1A)" stroke="#dbffc4" stroke-width="1.3"/>
 <path d="M6 20Q14 18 19 22T30 20Q30 31 18 31Q6 31 6 20Z" fill="url(#dcHydra1B)"/>
 <path d="M11 27Q22 31 26 20Q30 28 19 32Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M13 18L11 21M14 6H22M12 26L14 28" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#133226" stroke-width="3.6"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#abe750" stroke-width="2.1"/>
 <path d="M13 10L9 6 3 9 4 12 11 12Z" fill="url(#dcHydra1C)" stroke="#ddffae" stroke-width="1"/>
 <ellipse cx="7" cy="9" rx="1" ry="1" fill="#180c28"/>
 <path d="M4 12H7L6 15Z" fill="#fff"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 14Q5 19 9 10" fill="none" stroke="#133226" stroke-width="3.6"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#abe750" stroke-width="2.1"/>
 <path d="M13 10L9 6 3 9 4 12 11 12Z" fill="url(#dcHydra1C)" stroke="#ddffae" stroke-width="1"/>
 <ellipse cx="7" cy="9" rx="1" ry="1" fill="#180c28"/>
 <path d="M4 12H7L6 15Z" fill="#fff"/></g><g class="ic-drip"><path d="M5 15Q1 21 5 21T5 15" fill="url(#dcHydra1C)" stroke="#adff64" stroke-width="0.9"/></g><path d="M14 23L23 27" fill="none" stroke="#f3f28c" stroke-width="2"/>
</g></svg>`,
 /* Іхор Гідри */ SVG_IC.p,
 /* Кров Ехідни */ `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcHydra3A" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffb4bd"/><stop offset="50%" stop-color="#dc124b"/><stop offset="100%" stop-color="#53041f"/></radialGradient>
 <linearGradient id="dcHydra3B" x2=".65" y2="1"><stop offset="0%" stop-color="#f5eaff"/><stop offset="33%" stop-color="#c084fc"/><stop offset="67%" stop-color="#7128ac"/><stop offset="100%" stop-color="#280740"/></linearGradient>
 <linearGradient id="dcHydra3C" x2=".65" y2="1"><stop offset="0%" stop-color="#e3ff98"/><stop offset="33%" stop-color="#77cd44"/><stop offset="67%" stop-color="#16835a"/><stop offset="100%" stop-color="#063932"/></linearGradient>
 <radialGradient id="dcHydra3Halo"><stop stop-color="#dc124b" stop-opacity=".76"/><stop offset="1" stop-color="#dc124b" stop-opacity="0"/></radialGradient>
</defs><g transform="rotate(15 18 18)"><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcHydra3Halo)"/>
 <path d="M13 4H23L21 11 29 21 25 30 18 34 10 30 6 21 15 11Z" fill="url(#dcHydra3A)" stroke="#dbffc4" stroke-width="1.3"/>
 <path d="M9 23Q15 19 19 23T27 22Q28 31 18 31Q9 31 9 23Z" fill="url(#dcHydra3B)"/>
 <path d="M11 27Q22 31 26 20Q30 28 19 32Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M13 18L11 21M14 6H22M12 26L14 28" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#133226" stroke-width="3.6"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#abe750" stroke-width="2.1"/>
 <path d="M13 10L9 6 3 9 4 12 11 12Z" fill="url(#dcHydra3C)" stroke="#ddffae" stroke-width="1"/>
 <ellipse cx="7" cy="9" rx="1" ry="1" fill="#180c28"/>
 <path d="M4 12H7L6 15Z" fill="#fff"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 14Q5 19 9 10" fill="none" stroke="#133226" stroke-width="3.6"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#abe750" stroke-width="2.1"/>
 <path d="M13 10L9 6 3 9 4 12 11 12Z" fill="url(#dcHydra3C)" stroke="#ddffae" stroke-width="1"/>
 <ellipse cx="7" cy="9" rx="1" ry="1" fill="#180c28"/>
 <path d="M4 12H7L6 15Z" fill="#fff"/></g><g class="ic-drip"><path d="M5 15Q1 21 5 21T5 15" fill="url(#dcHydra3C)" stroke="#adff64" stroke-width="0.9"/></g><path d="M18 18Q10 29 18 29T18 18" fill="#ff426d" stroke="#ffdac0" stroke-width="1.3"/>
</g></g></svg>`,
 /* Гідра Лерни */ `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcHydra4A" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#e1ff72"/><stop offset="50%" stop-color="#42eb57"/><stop offset="100%" stop-color="#053521"/></radialGradient>
 <linearGradient id="dcHydra4B" x2=".65" y2="1"><stop offset="0%" stop-color="#f5eaff"/><stop offset="33%" stop-color="#c084fc"/><stop offset="67%" stop-color="#7128ac"/><stop offset="100%" stop-color="#280740"/></linearGradient>
 <linearGradient id="dcHydra4C" x2=".65" y2="1"><stop offset="0%" stop-color="#e3ff98"/><stop offset="33%" stop-color="#77cd44"/><stop offset="67%" stop-color="#16835a"/><stop offset="100%" stop-color="#063932"/></linearGradient>
 <radialGradient id="dcHydra4Halo"><stop stop-color="#42eb57" stop-opacity=".76"/><stop offset="1" stop-color="#42eb57" stop-opacity="0"/></radialGradient>
</defs><path d="M11 29L2 27 6 24 1 21 10 17 18 19 26 17 35 21 30 24 34 27 25 29Z" fill="#327d39" stroke="#c3ff65" stroke-width="1.2"/><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcHydra4Halo)"/>
 <path d="M13 4H23L21 10C22 16 30 17 28 26Q26 33 18 33Q7 33 7 24C7 17 15 14 15 10Z" fill="url(#dcHydra4A)" stroke="#dbffc4" stroke-width="1.3"/>
 <path d="M9 23Q15 19 19 23T27 22Q28 31 18 31Q9 31 9 23Z" fill="url(#dcHydra4B)"/>
 <path d="M11 27Q22 31 26 20Q30 28 19 32Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M13 18L11 21M14 6H22M12 26L14 28" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#133226" stroke-width="3.6"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#abe750" stroke-width="2.1"/>
 <path d="M13 10L9 6 3 9 4 12 11 12Z" fill="url(#dcHydra4C)" stroke="#ddffae" stroke-width="1"/>
 <ellipse cx="7" cy="9" rx="1" ry="1" fill="#180c28"/>
 <path d="M4 12H7L6 15Z" fill="#fff"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 14Q5 19 9 10" fill="none" stroke="#133226" stroke-width="3.6"/>
 <path d="M18 14Q5 19 9 10" fill="none" stroke="#abe750" stroke-width="2.1"/>
 <path d="M13 10L9 6 3 9 4 12 11 12Z" fill="url(#dcHydra4C)" stroke="#ddffae" stroke-width="1"/>
 <ellipse cx="7" cy="9" rx="1" ry="1" fill="#180c28"/>
 <path d="M4 12H7L6 15Z" fill="#fff"/></g><g class="ic-drip"><path d="M5 15Q1 21 5 21T5 15" fill="url(#dcHydra4C)" stroke="#adff64" stroke-width="0.9"/></g><path d="M14 26L12 19 17 22 18 17 20 22 25 19 22 27Z" fill="url(#dcHydra4C)" stroke="#ffef91" stroke-width="1.3"/>
</g></svg>`
 ],
 g: [
 /* Мирт */ `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcNectar0A" x2=".65" y2="1"><stop offset="0%" stop-color="#e3ff98"/><stop offset="33%" stop-color="#77cd44"/><stop offset="67%" stop-color="#16835a"/><stop offset="100%" stop-color="#063932"/></linearGradient>
 <linearGradient id="dcNectar0B" x2=".65" y2="1"><stop offset="0%" stop-color="#fffdf3"/><stop offset="50%" stop-color="#e5f3d7"/><stop offset="100%" stop-color="#9ed3ba"/></linearGradient>
 <radialGradient id="dcNectar0C" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#fde047"/><stop offset="100%" stop-color="#d56607"/></radialGradient>
 <radialGradient id="dcNectar0Halo"><stop stop-color="#77cd44" stop-opacity=".76"/><stop offset="1" stop-color="#77cd44" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcNectar0Halo)"/>
 <path d="M18 26Q5 31 2 17Q14 17 18 26M18 27Q13 33 5 29Q10 24 18 27Z" fill="url(#dcNectar0A)" stroke="#acffce" stroke-width="1.3"/>
 <path d="M5 20L11 24" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 26Q5 31 2 17Q14 17 18 26M18 27Q13 33 5 29Q10 24 18 27Z" fill="url(#dcNectar0A)" stroke="#acffce" stroke-width="1.3"/>
 <path d="M5 20L11 24" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M18 23C-2 14 10 3 18 10C26 3 38 14 18 23Z" fill="url(#dcNectar0B)" stroke="#fff6d7" stroke-width="1.3"/>
 <path d="M18 25C0 30 1 4 13 15Z" fill="url(#dcNectar0B)" stroke="#ffedbe" stroke-width="1.3"/>
 <path d="M6 11L18 24Q9 25 6 11" fill="#0f172a" fill-opacity=".4"/>
 <path d="M8 12L13 16" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 25C0 30 1 4 13 15Z" fill="url(#dcNectar0B)" stroke="#ffedbe" stroke-width="1.3"/>
 <path d="M6 11L18 24Q9 25 6 11" fill="#0f172a" fill-opacity=".4"/>
 <path d="M8 12L13 16" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M10 19Q18 22 26 19Q23 26 20 26L22 29H14L16 26Q12 25 10 19Z" fill="url(#dcNectar0C)" stroke="#fff9cf" stroke-width="1.3"/>
 <g class="ic-pulse"><path d="M18 11C17 14 11 19 18 20C25 19 19 14 18 11Z" fill="url(#dcNectar0C)" stroke="#fff7aa" stroke-width="1.3"/></g><g transform="translate(11 7) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(19 4) scale(0.75)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(26 8) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`,
 /* Лотос */ SVG_IC.g,
 /* Дар Гігеї */ `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcNectar2A" x2=".65" y2="1"><stop offset="0%" stop-color="#e3ff98"/><stop offset="33%" stop-color="#77cd44"/><stop offset="67%" stop-color="#16835a"/><stop offset="100%" stop-color="#063932"/></linearGradient>
 <linearGradient id="dcNectar2B" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#8fdcff"/><stop offset="100%" stop-color="#7259c8"/></linearGradient>
 <radialGradient id="dcNectar2C" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#fde047"/><stop offset="100%" stop-color="#d56607"/></radialGradient>
 <radialGradient id="dcNectar2Halo"><stop stop-color="#77cd44" stop-opacity=".76"/><stop offset="1" stop-color="#77cd44" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcNectar2Halo)"/>
 <path d="M18 26Q5 31 2 17Q14 17 18 26M18 27Q13 33 5 29Q10 24 18 27Z" fill="url(#dcNectar2A)" stroke="#acffce" stroke-width="1.3"/>
 <path d="M5 20L11 24" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 26Q5 31 2 17Q14 17 18 26M18 27Q13 33 5 29Q10 24 18 27Z" fill="url(#dcNectar2A)" stroke="#acffce" stroke-width="1.3"/>
 <path d="M5 20L11 24" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M18 23Q8 16 18 6Q28 16 18 23Z" fill="url(#dcNectar2B)" stroke="#fff6d7" stroke-width="1.3"/>
 <path d="M18 25Q6 25 5 10Q16 11 18 25Z" fill="url(#dcNectar2B)" stroke="#ffedbe" stroke-width="1.3"/>
 <path d="M6 11L18 24Q9 25 6 11" fill="#0f172a" fill-opacity=".4"/>
 <path d="M8 12L13 16" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 25Q6 25 5 10Q16 11 18 25Z" fill="url(#dcNectar2B)" stroke="#ffedbe" stroke-width="1.3"/>
 <path d="M6 11L18 24Q9 25 6 11" fill="#0f172a" fill-opacity=".4"/>
 <path d="M8 12L13 16" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M10 19Q18 22 26 19Q23 26 20 26L22 29H14L16 26Q12 25 10 19Z" fill="url(#dcNectar2C)" stroke="#fff9cf" stroke-width="1.3"/>
 <g class="ic-pulse"><path d="M18 11C17 14 11 19 18 20C25 19 19 14 18 11Z" fill="url(#dcNectar2C)" stroke="#fff7aa" stroke-width="1.3"/></g><g transform="translate(11 7) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(19 4) scale(0.75)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(26 8) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`,
 /* Мед Богів */ `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcNectar3A" x2=".65" y2="1"><stop offset="0%" stop-color="#e3ff98"/><stop offset="33%" stop-color="#77cd44"/><stop offset="67%" stop-color="#16835a"/><stop offset="100%" stop-color="#063932"/></linearGradient>
 <linearGradient id="dcNectar3B" x2=".65" y2="1"><stop offset="0%" stop-color="#fffbbe"/><stop offset="50%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#b44717"/></linearGradient>
 <radialGradient id="dcNectar3C" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#fde047"/><stop offset="100%" stop-color="#d56607"/></radialGradient>
 <radialGradient id="dcNectar3Halo"><stop stop-color="#77cd44" stop-opacity=".76"/><stop offset="1" stop-color="#77cd44" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcNectar3Halo)"/>
 <path d="M18 26Q5 31 2 17Q14 17 18 26M18 27Q13 33 5 29Q10 24 18 27Z" fill="url(#dcNectar3A)" stroke="#acffce" stroke-width="1.3"/>
 <path d="M5 20L11 24" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 26Q5 31 2 17Q14 17 18 26M18 27Q13 33 5 29Q10 24 18 27Z" fill="url(#dcNectar3A)" stroke="#acffce" stroke-width="1.3"/>
 <path d="M5 20L11 24" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M18 23Q8 16 18 6Q28 16 18 23Z" fill="url(#dcNectar3B)" stroke="#fff6d7" stroke-width="1.3"/>
 <path d="M18 25Q6 25 5 10Q16 11 18 25Z" fill="url(#dcNectar3B)" stroke="#ffedbe" stroke-width="1.3"/>
 <path d="M6 11L18 24Q9 25 6 11" fill="#0f172a" fill-opacity=".4"/>
 <path d="M8 12L13 16" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 25Q6 25 5 10Q16 11 18 25Z" fill="url(#dcNectar3B)" stroke="#ffedbe" stroke-width="1.3"/>
 <path d="M6 11L18 24Q9 25 6 11" fill="#0f172a" fill-opacity=".4"/>
 <path d="M8 12L13 16" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M5 18Q18 21 31 18Q25 28 20 26L25 31H11L16 26Q10 26 5 18Z" fill="url(#dcNectar3C)" stroke="#fff9cf" stroke-width="1.3"/>
 <g class="ic-pulse"><path d="M18 5C16 10 7 18 18 21C29 18 20 10 18 5Z" fill="url(#dcNectar3C)" stroke="#fff7aa" stroke-width="1.3"/></g><g transform="translate(11 7) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(19 4) scale(0.75)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(26 8) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`,
 /* Ікор богів */ `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcNectar4A" x2=".65" y2="1"><stop offset="0%" stop-color="#e3ff98"/><stop offset="33%" stop-color="#77cd44"/><stop offset="67%" stop-color="#16835a"/><stop offset="100%" stop-color="#063932"/></linearGradient>
 <linearGradient id="dcNectar4B" x2=".65" y2="1"><stop offset="0%" stop-color="#fffdf8"/><stop offset="50%" stop-color="#ffba8b"/><stop offset="100%" stop-color="#d84d49"/></linearGradient>
 <radialGradient id="dcNectar4C" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#fde047"/><stop offset="100%" stop-color="#d56607"/></radialGradient>
 <radialGradient id="dcNectar4Halo"><stop stop-color="#77cd44" stop-opacity=".76"/><stop offset="1" stop-color="#77cd44" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcNectar4Halo)"/>
 <path d="M18 26Q5 31 2 17Q14 17 18 26M18 27Q13 33 5 29Q10 24 18 27Z" fill="url(#dcNectar4A)" stroke="#acffce" stroke-width="1.3"/>
 <path d="M5 20L11 24" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 26Q5 31 2 17Q14 17 18 26M18 27Q13 33 5 29Q10 24 18 27Z" fill="url(#dcNectar4A)" stroke="#acffce" stroke-width="1.3"/>
 <path d="M5 20L11 24" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M18 23Q8 16 18 6Q28 16 18 23Z" fill="url(#dcNectar4B)" stroke="#fff6d7" stroke-width="1.3"/>
 <path d="M18 25Q6 25 5 10Q16 11 18 25Z" fill="url(#dcNectar4B)" stroke="#ffedbe" stroke-width="1.3"/>
 <path d="M6 11L18 24Q9 25 6 11" fill="#0f172a" fill-opacity=".4"/>
 <path d="M8 12L13 16" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 25Q6 25 5 10Q16 11 18 25Z" fill="url(#dcNectar4B)" stroke="#ffedbe" stroke-width="1.3"/>
 <path d="M6 11L18 24Q9 25 6 11" fill="#0f172a" fill-opacity=".4"/>
 <path d="M8 12L13 16" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M10 19Q18 22 26 19Q23 26 20 26L22 29H14L16 26Q12 25 10 19Z" fill="url(#dcNectar4C)" stroke="#fff9cf" stroke-width="1.3"/>
 <g class="ic-pulse"><path d="M18 11C17 14 11 19 18 20C25 19 19 14 18 11Z" fill="url(#dcNectar4C)" stroke="#fff7aa" stroke-width="1.3"/></g><g transform="translate(11 7) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(19 4) scale(0.75)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(26 8) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><path d="M3 13L4 22 12 29" fill="none" stroke="#ffd753" stroke-width="1.4"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M3 13L4 22 12 29" fill="none" stroke="#ffd753" stroke-width="1.4"/></g>
</g></svg>`
 ]
};
// ===== ВЕКТОРНІ SVG-ІКОНКИ (j, l, A, C, W, q) =====
SVG_IC.j = `<svg viewBox="0 0 36 36"><defs><linearGradient id="fafBone" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#334155"/></linearGradient><linearGradient id="fafCrest" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e9d5ff"/><stop offset="52%" stop-color="#9333ea"/><stop offset="100%" stop-color="#2e1065"/></linearGradient></defs><path d="M15.5 5.2C24.5 9.2 30.2 18 30.6 31.6C21.4 26.8 13.8 20 8.8 14.2Z" fill="url(#fafBone)" stroke="#f8fafc" stroke-width="1.35" stroke-linejoin="round"/><path d="M12 13.8C17.5 18.8 23.6 24.4 30.2 31.2C22 26.4 14.4 20.2 9.2 14.4Z" fill="#0f172a" fill-opacity="0.34"/><path class="ic-pulse" d="M14.2 10.6C20 14.2 24.8 19.6 27.6 26.8" fill="none" stroke="#c084fc" stroke-width="1.65" stroke-linecap="round"/><path d="M16.2 7.8C22.4 11.4 26.8 17.8 28.8 26.5" fill="none" stroke="#ffffff" stroke-width="1.05" stroke-linecap="round" opacity="0.85"/><polygon points="5.2,9.2 11.2,3.4 17.6,5.8 9.2,15.6 4.4,13" fill="url(#fafCrest)" stroke="#f5d0fe" stroke-width="1.2" stroke-linejoin="round"/><path d="M7.8 8.2L13.4 5.8M6.6 11.6L12.8 9" fill="none" stroke="#fde047" stroke-width="1.1" stroke-linecap="round"/><polygon points="9.8,10.2 11.6,11.6 9.8,13 8,11.6" fill="#fde047"/><path d="M20.5 4.2C26.4 7 30.8 12.2 32.4 18.5" fill="none" stroke="#a855f7" stroke-width="1.15" stroke-dasharray="3.5 2.5" stroke-linecap="round"/><polygon class="ic-drip" points="30.6,31.2 32.2,33.6 30.6,35 29,33.6" fill="#e879f9" stroke="#fae8ff" stroke-width="0.65" stroke-linejoin="round"/><circle class="ic-spark" cx="23.5" cy="14.2" r="1.2" fill="#fef08a"/></svg>`;
SVG_IC.l = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcWraithA" x2=".65" y2="1"><stop offset="0%" stop-color="#e0ffff"/><stop offset="50%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#3b47bf"/></linearGradient>
 <linearGradient id="dcWraithB" x2=".65" y2="1"><stop offset="0%" stop-color="#f5ddff"/><stop offset="50%" stop-color="#b586ff"/><stop offset="100%" stop-color="#632ca3"/></linearGradient>
 <radialGradient id="dcWraithHalo"><stop stop-color="#22d3ee" stop-opacity=".76"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcWraithHalo)"/>
 <g class="ic-smoke"><path d="M4 31C-4 15 20 17 11 3C26 15 2 20 4 31Z" fill="url(#dcWraithA)" fill-opacity=".55"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M4 31C-4 15 20 17 11 3C26 15 2 20 4 31Z" fill="url(#dcWraithA)" fill-opacity=".55"/></g></g><g opacity=".88"><g transform="translate(8 28) rotate(-42)"><ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="#0b4b6c" stroke-width="3.8"/>
 <ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="url(#dcWraithA)" stroke-width="2.4"/>
 <path d="M-4 -1Q-3 -3 0 -3" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><g transform="translate(15 21) rotate(-42)"><ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="#381955" stroke-width="3.8"/>
 <ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="url(#dcWraithB)" stroke-width="2.4"/>
 <path d="M-4 -1Q-3 -3 0 -3" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><g transform="translate(22 14) rotate(-42)"><ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="#0b4b6c" stroke-width="3.8"/>
 <ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="url(#dcWraithA)" stroke-width="2.4"/>
 <path d="M-4 -1Q-3 -3 0 -3" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><g transform="translate(29 7) rotate(-42)"><ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="#381955" stroke-width="3.8"/>
 <ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="url(#dcWraithB)" stroke-width="2.4"/>
 <path d="M-4 -1Q-3 -3 0 -3" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g></g><path d="M10 26L13 23M17 19L20 16M24 12L27 9" fill="none" stroke="#d6ffff" stroke-width="2"/>
 <g transform="translate(13 16) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(27 19) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;
SVG_IC.A = `<svg viewBox="0 0 36 36"><defs><linearGradient id="tarBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#581c87"/><stop offset="52%" stop-color="#18181b"/><stop offset="100%" stop-color="#09090b"/></linearGradient><linearGradient id="tarGlow" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5d0fe"/><stop offset="55%" stop-color="#a855f7"/><stop offset="100%" stop-color="#4c1d95"/></linearGradient></defs><path class="ic-smoke" d="M11.2 10.5C9.4 7.8 12.6 5.6 11 3.2M18 7.8C16.4 5.4 19.6 3.6 18 1.6M24.8 10.5C26.6 7.8 23.4 5.6 25 3.2" fill="none" stroke="#c084fc" stroke-width="1.35" stroke-linecap="round" opacity="0.88"/><path d="M5.5 29.8C5.5 27.6 11.2 26.2 18 26.2C24.8 26.2 30.5 27.6 30.5 29.8C30.5 32.2 24.8 33.8 18 33.8C11.2 33.8 5.5 32.2 5.5 29.8Z" fill="#1e1b4b" stroke="#9333ea" stroke-width="1.15"/><path d="M18 7.2C13.6 13.8 9.2 18.2 9.2 23.6A8.8 8.8 0 0 0 26.8 23.6C26.8 18.2 22.4 13.8 18 7.2Z" fill="url(#tarBody)" stroke="url(#tarGlow)" stroke-width="1.6" stroke-linejoin="round"/><path d="M12.6 20.6C11.8 23.4 12.8 26.2 15.2 27.6" fill="none" stroke="#e9d5ff" stroke-width="1.45" stroke-linecap="round" opacity="0.82"/><polygon class="ic-pulse" points="15.2,19 20.8,19 18,23 20.8,27 15.2,27 18,23" fill="#a855f7" fill-opacity="0.35" stroke="#e9d5ff" stroke-width="1" stroke-linejoin="round"/><circle class="ic-pulse" cx="18" cy="23" r="1.25" fill="#f5d0fe"/><path d="M10.2 26.4C9 28.4 8.8 30.2 10.6 31" fill="none" stroke="#7e22ce" stroke-width="1.6" stroke-linecap="round"/><circle cx="28.6" cy="24.2" r="1.8" fill="#18181b" stroke="#c084fc" stroke-width="1"/><circle cx="15.2" cy="16.4" r="0.95" fill="#f5d0fe" opacity="0.85"/></svg>`;
SVG_IC.C = `<svg class="chaos-svg" viewBox="0 0 36 36"><defs><linearGradient id="chBlade" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5d0fe"/><stop offset="48%" stop-color="#7e22ce"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient><linearGradient id="chVort" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#e11d48"/><stop offset="55%" stop-color="#a855f7"/><stop offset="100%" stop-color="#f5d0fe"/></linearGradient></defs><path d="M8.5 14A11.5 11.5 0 0 1 23 6.5M27.5 22A11.5 11.5 0 0 1 13 29.5" fill="none" stroke="url(#chVort)" stroke-width="1.6" stroke-linecap="round" opacity="0.88"/><path d="M11 21.5A8.5 8.5 0 0 1 15.5 9.5M25 14.5A8.5 8.5 0 0 1 20.5 26.5" fill="none" stroke="#f43f5e" stroke-width="1.15" stroke-linecap="round" opacity="0.72"/><g class="ch-top"><polygon points="31.5,4.5 22.2,8.4 24.4,13.6 29.2,11.6" fill="url(#chBlade)" stroke="#f5d0fe" stroke-width="1.2" stroke-linejoin="round"/><path d="M30.2 5.8L24.5 11" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity="0.85"/></g><g class="ch-mid"><polygon points="21.4,11.2 14.2,17.2 17.8,21.6 24.2,15.6" fill="url(#chBlade)" stroke="#e9d5ff" stroke-width="1.2" stroke-linejoin="round"/><path d="M21 13L16.5 18.2" stroke="#f43f5e" stroke-width="1.1" stroke-linecap="round"/></g><g class="ch-bot"><polygon points="13.4,19.2 9.4,23.2 12.8,26.6 16.4,22.6" fill="url(#chBlade)" stroke="#c084fc" stroke-width="1.15" stroke-linejoin="round"/><path d="M6.8 21.8L14.2 29.2" stroke="#f5d0fe" stroke-width="2.2" stroke-linecap="round"/><path d="M9.6 26.4L5.2 30.8" stroke="#6b21a8" stroke-width="2.6" stroke-linecap="round"/><circle cx="5" cy="31" r="1.8" fill="#f43f5e" stroke="#f5d0fe" stroke-width="0.8"/></g><g class="ch-arc"><path d="M20.5 10L22.6 12.2L20.4 13.8M13.5 17.6L15.8 19.6L13.8 21.2" fill="none" stroke="#fde047" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/><circle cx="27.2" cy="15.8" r="1.1" fill="#f43f5e"/><circle cx="10.2" cy="15.2" r="1" fill="#f5d0fe"/></g></svg>`;
SVG_IC.W = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcFuriesA" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <linearGradient id="dcFuriesB" x2=".65" y2="1"><stop offset="0%" stop-color="#f5eaff"/><stop offset="33%" stop-color="#c084fc"/><stop offset="67%" stop-color="#7128ac"/><stop offset="100%" stop-color="#280740"/></linearGradient>
 <linearGradient id="dcFuriesC" x2=".65" y2="1"><stop offset="0%" stop-color="#fff1ce"/><stop offset="33%" stop-color="#fb4256"/><stop offset="67%" stop-color="#b30731"/><stop offset="100%" stop-color="#470825"/></linearGradient>
 <radialGradient id="dcFuriesHalo"><stop stop-color="#fbbf24" stop-opacity=".76"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcFuriesHalo)"/>
 <g class="ic-sway"><path d="M12 24C-2 8 8 5 17 6M12 24Q14 8 28 10M12 24C18 28 21 15 30 21" fill="none" stroke="#b19cb9" stroke-width="3.7"/>
 <path d="M12 24C-2 8 8 5 17 6M12 24Q14 8 28 10M12 24C18 28 21 15 30 21" fill="none" stroke="#1a111c" stroke-width="2.2"/>
 <path d="M12 3L22 6 13 10 15 6ZM25 17L34 23 24 25 28 21Z" fill="url(#dcFuriesC)" stroke="#ffbc76" stroke-width="1.3"/>
 <path d="M24 6L33 9 24 14 26 10Z" fill="url(#dcFuriesB)" stroke="#ebdaff" stroke-width="1.3"/></g><path d="M3 30L9 22 7 17 13 21 17 20 15 26 6 33Z" fill="url(#dcFuriesA)" stroke="#ffe29b" stroke-width="1.3"/>
 <path d="M5 30L11 24" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
</g></svg>`;
SVG_IC.q = `<svg viewBox="0 0 36 36"><defs><linearGradient id="medIris" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a7f3d0"/><stop offset="50%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/></linearGradient><linearGradient id="medRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#cbd5e1"/><stop offset="52%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs><path d="M18 4.2V7.2M18 28.8V31.8M11.2 6.4L13 8.8M24.8 6.4L23 8.8M11.2 29.6L13 27.2M24.8 29.6L23 27.2" fill="none" stroke="#34d399" stroke-width="1.2" stroke-linecap="round" opacity="0.82"/><path d="M3 18C8.4 10 13.4 8.2 18 8.2C22.6 8.2 27.6 10 33 18C27.6 26 22.6 27.8 18 27.8C13.4 27.8 8.4 26 3 18Z" fill="url(#medRim)" stroke="#a7f3d0" stroke-width="1.5" stroke-linejoin="round"/><path d="M6.6 18C10.8 12.4 14.5 11.2 18 11.2C21.5 11.2 25.2 12.4 29.4 18C25.2 23.6 21.5 24.8 18 24.8C14.5 24.8 10.8 23.6 6.6 18Z" fill="#022c22" stroke="#10b981" stroke-width="0.9" stroke-linejoin="round"/><circle cx="18" cy="18" r="6.4" fill="url(#medIris)" stroke="#d1fae5" stroke-width="1.05"/><circle cx="18" cy="18" r="4.1" fill="none" stroke="#065f46" stroke-width="0.85" stroke-dasharray="2.4 1.6"/><polygon class="ic-pupil" points="18,12 19.9,18 18,24 16.1,18" fill="#021410" stroke="#6ee7b7" stroke-width="0.65" stroke-linejoin="round"/><circle cx="15.8" cy="15.4" r="1.25" fill="#ffffff" opacity="0.92"/><path d="M3.2 15.2C5.2 11.2 8.2 9.4 10.8 9.2M32.8 15.2C30.8 11.2 27.8 9.4 25.2 9.2" fill="none" stroke="#6ee7b7" stroke-width="1.25" stroke-linecap="round"/><path d="M6.4 22.8L9.6 25M29.6 22.8L26.4 25" fill="none" stroke="#94a3b8" stroke-width="1.1" stroke-linecap="round"/><polygon class="ic-pulse" points="18,5.2 19.6,7.6 18,9.4 16.4,7.6" fill="#6ee7b7"/><polygon points="18,26.6 19.6,28.4 18,30.8 16.4,28.4" fill="#34d399"/></svg>`;

// ===== 10 ЗЕЛЕНИХ КАРТ ШКОДИ (Антична серія V78) =====
SVG_IC["Б"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcPeltaA" x2=".65" y2="1"><stop offset="0%" stop-color="#f4a261"/><stop offset="50%" stop-color="#c97c3b"/><stop offset="100%" stop-color="#7c2d12"/></linearGradient>
 <linearGradient id="dcPeltaB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef9b0"/><stop offset="33%" stop-color="#2dd4bf"/><stop offset="67%" stop-color="#059669"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>
 <radialGradient id="dcPeltaHalo"><stop stop-color="#c97c3b" stop-opacity=".76"/><stop offset="1" stop-color="#c97c3b" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcPeltaHalo)"/>
 <path d="M4 32L19 17" fill="none" stroke="#632d16" stroke-width="4"/>
 <path d="M4 32L19 17" fill="none" stroke="#dea15c" stroke-width="2.5"/>
 <path d="M12 16Q12 6 32 3Q30 23 20 24L17 22 15 24 11 20 14 18Z" fill="url(#dcPeltaA)" stroke="#ffdc98" stroke-width="1.3"/>
 <path d="M17 20L32 3Q30 23 20 23Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M14 15L15 11 22 7 18 12 20 12ZM21 21L27 15 25 20Z" fill="url(#dcPeltaB)"/>
 <path d="M16 20L30 5M14 17L19 22" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M7 26L12 30 11 23 16 26M7 30L11 23M11 29L15 22" fill="none" stroke="#ffca84" stroke-width="1.3"/>
</g></svg>`;
SVG_IC["Д"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcHuntressA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <linearGradient id="dcHuntressB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef9b0"/><stop offset="33%" stop-color="#2dd4bf"/><stop offset="67%" stop-color="#059669"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>
 <radialGradient id="dcHuntressHalo"><stop stop-color="#bae6fd" stop-opacity=".76"/><stop offset="1" stop-color="#bae6fd" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcHuntressHalo)"/>
 <path d="M4 23Q3 7 23 5" fill="none" stroke="#91e8ff" stroke-width="1.4"/>
 <path d="M5 31L26 10" fill="none" stroke="#14698e" stroke-width="3.6"/>
 <path d="M5 31L26 10" fill="none" stroke="#fff" stroke-width="2.1"/>
 <path d="M4 32L3 23 11 16 10 23 20 24 12 31Z" fill="url(#dcHuntressB)" stroke="#f0ffff" stroke-width="1.3"/>
 <path d="M5 30L13 22M7 22V26L12 27" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M12 7Q29 14 29 26Q33 14 29 9L33 3 25 6Q19 4 12 7Z" fill="url(#dcHuntressA)" stroke="#d7ffff" stroke-width="1.3"/>
 <path d="M14 7L29 9 29 22Q25 12 14 7" fill="#0f172a" fill-opacity=".4"/>
 <g transform="translate(9 12) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(16 5) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(24 26) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;
SVG_IC["Г"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="gHopBrz" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f4a261"/><stop offset="52%" stop-color="#b45309"/><stop offset="100%" stop-color="#3b1606"/></linearGradient></defs><path d="M7.6 6.8C3.8 12.8 3.8 23.2 7.6 29.2" fill="none" stroke="#2a9d8f" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/><path d="M9.6 4.8C17.6 5.6 22.8 11.2 22.8 18C22.8 24.8 17.6 30.4 9.6 31.2C6.8 27.2 5.6 22.8 5.6 18C5.6 13.2 6.8 8.8 9.6 4.8Z" fill="url(#gHopBrz)" stroke="#f4a261" stroke-width="1.6" stroke-linejoin="round"/><path d="M10.4 9.4C15.6 10.2 18.8 13.6 18.8 18C18.8 22.4 15.6 25.8 10.4 26.6" fill="none" stroke="#fef3c7" stroke-width="1.5" stroke-linecap="round"/><path d="M25.2 8.2L28.6 13.4L25.6 18L28.6 22.6L25.2 27.8" fill="none" stroke="#e63946" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 10.8L32.8 14.8L30.4 18L32.8 21.2L30 25.2" fill="none" stroke="#f4a261" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
SVG_IC["П"] = `<svg data-card-art="true" viewBox="0 0 36 36"><defs><linearGradient id="dc_sh_tr" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#f59e0b" stop-opacity="0"/><stop offset="55%" stop-color="#fb923c" stop-opacity="0.45"/><stop offset="100%" stop-color="#fde047" stop-opacity="0.9"/></linearGradient><linearGradient id="dc_sh_lt" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="50%" stop-color="#9a3412"/><stop offset="100%" stop-color="#3b1206"/></linearGradient><linearGradient id="dc_sh_cp" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d97706"/><stop offset="55%" stop-color="#78350f"/><stop offset="100%" stop-color="#271004"/></linearGradient><linearGradient id="dc_sh_rk" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="42%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs><path d="M5.4 26.8A15.2 15.2 0 0 1 20.6 4.4" fill="none" stroke="url(#dc_sh_tr)" stroke-width="2.4" stroke-linecap="round"/><path d="M8.8 30.8A16.5 16.5 0 0 0 29.8 18.6" fill="none" stroke="#4ade80" stroke-width="1.05" stroke-dasharray="3.2 2.4" stroke-linecap="round" opacity="0.68"/><path d="M7.8 29.4C3.6 21.8 7.2 12 16.8 9.2" fill="none" stroke="#291207" stroke-width="4.4" stroke-linecap="round"/><path d="M7.8 29.4C3.6 21.8 7.2 12 16.8 9.2" fill="none" stroke="url(#dc_sh_lt)" stroke-width="2.3" stroke-linecap="round"/><path d="M7.8 29.4C14.6 31.4 22.8 25.8 25.2 16.8" fill="none" stroke="#291207" stroke-width="4.2" stroke-linecap="round"/><path d="M7.8 29.4C14.6 31.4 22.8 25.8 25.2 16.8" fill="none" stroke="url(#dc_sh_lt)" stroke-width="2.1" stroke-linecap="round"/><circle cx="7.6" cy="29.4" r="2.7" fill="none" stroke="#fde68a" stroke-width="1.35"/><path d="M12.6 8.2C14.8 4.4 22.4 4 27.6 8.8C24.8 13.8 18.2 14.6 13.8 12.2Z" fill="url(#dc_sh_cp)" stroke="#fde68a" stroke-width="1.25" stroke-linejoin="round"/><path d="M14.8 9.8C17.8 11.4 21.8 11 24.8 9.4" fill="none" stroke="#fbbf24" stroke-width="0.9" opacity="0.8"/><circle cx="15.2" cy="9.4" r="0.9" fill="#fef08a"/><circle cx="25.6" cy="9.2" r="0.9" fill="#fef08a"/><polygon points="24.2,5.6 30.8,7.2 33.2,12.8 28.8,18.2 22.4,16.8 20.6,10.8" fill="url(#dc_sh_rk)" stroke="#e2e8f0" stroke-width="1.3" stroke-linejoin="round"/><polygon points="24.2,5.6 30.8,7.2 27.4,11.6 20.6,10.8" fill="#ffffff" fill-opacity="0.34"/><polygon points="27.4,11.6 33.2,12.8 28.8,18.2 22.4,16.8" fill="#0f172a" fill-opacity="0.44"/><path d="M21.4 10.8L27.4 11.6L30.2 7.6M27.4 11.6L28.6 17.6" fill="none" stroke="#f8fafc" stroke-width="0.95" opacity="0.82" stroke-linejoin="round"/><polygon class="ic-spark" points="31.2,2.8 32.1,4.8 34.1,5.7 32.1,6.6 31.2,8.6 30.3,6.6 28.3,5.7 30.3,4.8" fill="#fde047"/><path d="M7.8 29.4C3.6 21.8 7.2 12 16.8 9.2M7.8 29.4C14.6 31.4 22.8 25.8 25.2 16.8" fill="none" stroke="#ffdb91" stroke-width="1" stroke-dasharray="1 2.4" stroke-linecap="round"/></svg>`;
SVG_IC["Ц"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="gCerFang" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="55%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#334155"/></linearGradient><linearGradient id="gCerBld" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e63946"/><stop offset="100%" stop-color="#7f1d1d"/></linearGradient></defs><path d="M4.5 9.6C10.5 5.2 25.5 5.2 31.5 9.6L27.6 17.4L23.2 11.4L18 18.4L12.8 11.4L8.4 17.4Z" fill="url(#gCerFang)" stroke="#2a9d8f" stroke-width="1.25" stroke-linejoin="round"/><path d="M6.5 25C12 28.2 24 28.2 29.5 25L25.6 18.6L21.2 23.4L18 19.2L14.8 23.4L10.4 18.6Z" fill="url(#gCerFang)" stroke="#f4a261" stroke-width="1.2" stroke-linejoin="round"/><path d="M7.2 18.2H28.8" fill="none" stroke="#e63946" stroke-width="1.6" stroke-linecap="round" opacity="0.88"/><path d="M18 26.2C16.2 29 15.6 30.4 15.6 31.8A2.4 2.4 0 0 0 20.4 31.8C20.4 30.4 19.8 29 18 26.2ZM11.2 27.6C10 29.4 9.6 30.4 9.6 31.2A1.6 1.6 0 0 0 12.8 31.2C12.8 30.4 12.4 29.4 11.2 27.6ZM24.8 27.6C23.6 29.4 23.2 30.4 23.2 31.2A1.6 1.6 0 0 0 26.4 31.2C26.4 30.4 26 29.4 24.8 27.6Z" fill="url(#gCerBld)" stroke="#fda4af" stroke-width="0.65" stroke-linejoin="round"/></svg>`;
SVG_IC.P = `<svg class="scorp-svg" viewBox="0 0 36 36"><defs><linearGradient id="gScpBrz" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#291509"/><stop offset="52%" stop-color="#92400e"/><stop offset="100%" stop-color="#f4a261"/></linearGradient><linearGradient id="gScpVen" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bef264"/><stop offset="55%" stop-color="#4ade80"/><stop offset="100%" stop-color="#15803d"/></linearGradient></defs><g class="sc-tail"><path d="M8.5 31.5C4.2 25.2 5.4 15 12.2 10.2C18.2 6 25.8 7 27.6 11.8" fill="none" stroke="url(#gScpBrz)" stroke-width="5.2" stroke-linecap="round"/><path d="M6.2 23.5L10.2 22.8M7.6 15.8L11.4 17.6M15.4 8.2L17.2 12.2" fill="none" stroke="#1c0f06" stroke-width="1.4" stroke-linecap="round"/><path d="M24 10.8C27.2 9.4 30.4 11.6 31.6 15.2C27.6 15.4 24.2 14 23 12.2Z" fill="#e63946" stroke="#fde68a" stroke-width="1.15" stroke-linejoin="round"/></g><path class="sc-drop" d="M30.4 18.2C28.4 21.6 27.4 23.4 27.4 25.2A3 3 0 0 0 33.4 25.2C33.4 23.4 32.4 21.6 30.4 18.2Z" fill="url(#gScpVen)" stroke="#dcfce7" stroke-width="1" stroke-linejoin="round"/></svg>`;
SVG_IC["Ж"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcHephaestusA" x2=".65" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="33%" stop-color="#728298"/><stop offset="67%" stop-color="#313747"/><stop offset="100%" stop-color="#0b101c"/></linearGradient>
 <linearGradient id="dcHephaestusB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#facc15"/><stop offset="67%" stop-color="#ea580c"/><stop offset="100%" stop-color="#b91c1c"/></linearGradient>
 <radialGradient id="dcHephaestusHalo"><stop stop-color="#728298" stop-opacity=".76"/><stop offset="1" stop-color="#728298" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcHephaestusHalo)"/>
 <path d="M2 17H31V22L23 24 22 28 28 32H9L14 28 13 24Q4 23 2 17Z" fill="url(#dcHephaestusA)" stroke="#d1d8e4" stroke-width="1.3"/>
 <path d="M6 21H30L22 24 20 29H15L13 24Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M4 16L19 13 32 15V18H8Z" fill="url(#dcHephaestusB)" stroke="#ffda80" stroke-width="1.3"/>
 <path d="M14 6L32 11" fill="none" stroke="#632d16" stroke-width="4"/>
 <path d="M14 6L32 11" fill="none" stroke="#dea15c" stroke-width="2.5"/>
 <path d="M10 2L21 5 18 14 7 11Z" fill="url(#dcHephaestusB)" stroke="#ffe199" stroke-width="1.3"/>
 <path d="M9 10L17 12M8 19H22" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(5 8) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(24 11) scale(0.8)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(28 4) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;
SVG_IC.S = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcSisyphusA" x2=".65" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="33%" stop-color="#728298"/><stop offset="67%" stop-color="#313747"/><stop offset="100%" stop-color="#0b101c"/></linearGradient>
 <linearGradient id="dcSisyphusB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <radialGradient id="dcSisyphusHalo"><stop stop-color="#728298" stop-opacity=".76"/><stop offset="1" stop-color="#728298" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcSisyphusHalo)"/>
 <path d="M2 32L32 14 34 33Z" fill="url(#dcSisyphusA)" stroke="#aab4cd" stroke-width="1.3"/>
 <path d="M3 32L31 20 23 31Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M7 12L14 4 24 3 30 10 27 19 18 24 9 21Z" fill="url(#dcSisyphusA)" stroke="#efdebc" stroke-width="1.3"/>
 <path d="M9 19L21 12 29 10 27 19 18 24Z" fill="#0f172a" fill-opacity=".4"/>
 <g class="ic-pulse"><path d="M15 4L18 10 14 14 20 16 18 23M15 14L9 13M19 16L26 10" fill="none" stroke="#ffdc59" stroke-width="1.5"/></g><path d="M10 11L15 6H20" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M2 23L9 19 8 22 2 26ZM7 27L15 23 13 26Z" fill="url(#dcSisyphusB)"/>
</g></svg>`;
SVG_IC["Ш"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcPoseidonA" x2=".65" y2="1"><stop offset="0%" stop-color="#bae6fd"/><stop offset="33%" stop-color="#2563eb"/><stop offset="67%" stop-color="#102d83"/><stop offset="100%" stop-color="#070935"/></linearGradient>
 <linearGradient id="dcPoseidonB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <radialGradient id="dcPoseidonHalo"><stop stop-color="#2563eb" stop-opacity=".76"/><stop offset="1" stop-color="#2563eb" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcPoseidonHalo)"/>
 <path d="M3 11C8 2 21 5 25 14Q30 24 33 25L30 25 33 31Q24 28 17 31Q6 34 3 23Q7 26 12 24Q20 17 11 13Q8 12 8 18Q2 17 3 11Z" fill="url(#dcPoseidonA)" stroke="#95d9ff" stroke-width="1.3"/>
 <path d="M9 10Q27 15 14 29Q22 26 31 28L26 22Q22 9 9 10" fill="#0f172a" fill-opacity=".4"/>
 <path d="M5 12Q7 6 14 8M9 27Q15 28 18 21" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="rotate(25 18 18)"><path d="M17 26V16Q11 15 10 10L8 11 10 4 14 10 12 9Q13 13 17 13V7H15L18 1 21 7H19V13Q23 13 24 9L22 10 26 4 28 11 26 10Q25 15 19 16V26Z" fill="url(#dcPoseidonB)" stroke="#ffed95" stroke-width="1"/></g><path d="M7 29Q18 29 23 21Q27 28 33 30Q25 28 20 31Z" fill="url(#dcPoseidonA)" stroke="#8bcaff" stroke-width="1"/>
 <g transform="translate(21 12) scale(0.7)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;
SVG_IC["Ю"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="gBorIce" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#0369a1"/><stop offset="52%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#ffffff"/></linearGradient></defs><path d="M24.2 21.8H27.4V25H30.6V28.2H27.4V31.4H24.2V28.2H21V25H24.2Z" fill="#2a9d8f" fill-opacity="0.45" stroke="#4ade80" stroke-width="1.2" stroke-linejoin="round"/><path d="M6.5 14.2C14.5 9.2 23 6.2 32 4.8C25.2 9.4 17.4 13.4 9.2 17.2Z" fill="url(#gBorIce)" stroke="#e0f2fe" stroke-width="1" stroke-linejoin="round"/><path d="M4.2 24.6C13.2 18.2 22.8 13.8 32.8 11.4C24.8 17.6 16.2 22.4 6.8 27.4Z" fill="url(#gBorIce)" stroke="#ffffff" stroke-width="1.15" stroke-linejoin="round"/><path d="M11.4 31.2C18.6 26.8 25.4 23.6 32.6 21.2C26.4 26.2 20.4 29.8 14 33Z" fill="url(#gBorIce)" stroke="#7dd3fc" stroke-width="1" stroke-linejoin="round"/><polygon class="ic-spark" points="25.8,23.2 27.6,26.6 25.8,30 24,26.6" fill="#e0f2fe" stroke="#e63946" stroke-width="0.9" stroke-linejoin="round"/></svg>`;

// ===== 10 НОВИХ КАРТ ШКОДИ РІЗНИХ РІДКОСТЕЙ (V81) =====
// 1. Прах Фенікса (Ф, Синя): антична бронзова урна + 1 вогняно-помаранчеве перо + 2 золоті іскри
SVG_IC["Ф"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="n10PhUrn" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d97706"/><stop offset="52%" stop-color="#78350f"/><stop offset="100%" stop-color="#291509"/></linearGradient><linearGradient id="n10PhFea" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#dc2626"/><stop offset="55%" stop-color="#f97316"/><stop offset="100%" stop-color="#fef08a"/></linearGradient></defs><path class="ic-sway" d="M18 19.5C15.5 13 18.5 6.5 26 3.5C24.2 9.5 23.2 14.5 18 19.5Z" fill="url(#n10PhFea)" stroke="#fef08a" stroke-width="1.15" stroke-linejoin="round"/><path d="M18 18.5C19.6 13.6 21.8 9.2 24.8 5.2" fill="none" stroke="#fffbeb" stroke-width="1.1" stroke-linecap="round"/><path d="M12.5 16.5H23.5L22 19.8C25.2 21.4 26.2 25.4 23.6 29.2L21.5 32.5H14.5L12.4 29.2C9.8 25.4 10.8 21.4 14 19.8Z" fill="url(#n10PhUrn)" stroke="#f59e0b" stroke-width="1.35" stroke-linejoin="round"/><path d="M11.6 24.4H24.4" fill="none" stroke="#fbbf24" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/><circle class="ic-spark" cx="10.2" cy="11.2" r="1.6" fill="#fde047"/><circle class="ic-spark s2" cx="28.4" cy="14.6" r="1.35" fill="#fb923c"/></svg>`;

// 2. Кров Горгони (Й, Фіолетова): скляна крапля-ампула з кислотно-багряною рідиною + силует змії на горлечку
SVG_IC["Й"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcMedusaA" x2=".65" y2="1"><stop offset="0%" stop-color="#fef9b0"/><stop offset="33%" stop-color="#2dd4bf"/><stop offset="67%" stop-color="#059669"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>
 <linearGradient id="dcMedusaB" x2=".65" y2="1"><stop offset="0%" stop-color="#fff1ce"/><stop offset="33%" stop-color="#fb4256"/><stop offset="67%" stop-color="#b30731"/><stop offset="100%" stop-color="#470825"/></linearGradient>
 <linearGradient id="dcMedusaC" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <radialGradient id="dcMedusaHalo"><stop stop-color="#2dd4bf" stop-opacity=".76"/><stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcMedusaHalo)"/>
 <path d="M12 4H24L22 11Q32 25 26 30L18 33 10 30Q4 25 14 11Z" fill="url(#dcMedusaC)" stroke="#e0ffff" stroke-width="1.3"/>
 <path d="M17 10V31Q2 28 15 12Z" fill="url(#dcMedusaA)"/>
 <path d="M19 10V31Q34 28 21 12Z" fill="url(#dcMedusaB)"/>
 <path d="M9 24L18 29 27 24 25 29 18 32 11 29Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M12 7H24" fill="none" stroke="#ffe394" stroke-width="2"/>
 <path d="M11 22L14 16M19 13V23" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M6 29C1 16 34 29 29 15Q27 10 13 13" fill="none" stroke="#341732" stroke-width="3.6"/>
 <path d="M6 29C1 16 34 29 29 15Q27 10 13 13" fill="none" stroke="#c6a250" stroke-width="2.1"/>
 <path d="M17 12L11 10 5 14 12 16Z" fill="url(#dcMedusaA)" stroke="#d8ff89" stroke-width="1.3"/>
 <ellipse cx="11" cy="13" rx="1" ry="1" fill="#281115"/>
 <path d="M7 15L4 18" fill="none" stroke="#ff4545" stroke-width="1"/>
</g></svg>`;

// 3. Гнів Немезиди (И, Фіолетова): бронзові терези з палаючою багряною чашею, що переважує, + гострий клинок
SVG_IC["И"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcIreA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffda99"/><stop offset="33%" stop-color="#c47a40"/><stop offset="67%" stop-color="#763920"/><stop offset="100%" stop-color="#28151a"/></linearGradient>
 <linearGradient id="dcIreB" x2=".65" y2="1"><stop offset="0%" stop-color="#fff1ce"/><stop offset="33%" stop-color="#fb4256"/><stop offset="67%" stop-color="#b30731"/><stop offset="100%" stop-color="#470825"/></linearGradient>
 <linearGradient id="dcIreC" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <radialGradient id="dcIreHalo"><stop stop-color="#c47a40" stop-opacity=".76"/><stop offset="1" stop-color="#c47a40" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcIreHalo)"/>
 <path d="M4 5L17 8 32 17 28 19 5 9Z" fill="url(#dcIreA)" stroke="#f9bb79" stroke-width="1.3"/>
 <path d="M2 17L7 8 13 17M22 27L28 17 33 27" fill="none" stroke="#ffa971" stroke-width="1"/>
 <path d="M2 16H13Q7 25 2 16M21 26H34Q27 37 21 26" fill="url(#dcIreA)" stroke="#ffb56c" stroke-width="1.3"/>
 <g class="ic-pulse"><path d="M25 27Q20 23 25 16L26 21 30 12Q37 26 25 27Z" fill="url(#dcIreB)" stroke="#ff8160" stroke-width="1.3"/></g><path d="M16 3H20V10L24 12 20 14 18 33 15 15 12 11 16 10Z" fill="url(#dcIreC)" stroke="#ffddb0" stroke-width="1.3"/>
 <path d="M18 10L20 14 18 32Z" fill="#0f172a" fill-opacity=".4"/>
 <g transform="translate(18 12) scale(1)"><path d="M0 -4L3 0 0 4 -3 0Z" fill="url(#dcIreB)" stroke="#fff5d5" stroke-width="0.85"/>
 <path d="M-1 0L0 -2" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g>
</g></svg>`;

// 4. Кості Долі (Ч, Фіолетова): два геометричні античні кубики у польоті (золотий і фіолетовий)
SVG_IC["Ч"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcDiceA" x2=".65" y2="1"><stop offset="0%" stop-color="#f5eaff"/><stop offset="33%" stop-color="#c084fc"/><stop offset="67%" stop-color="#7128ac"/><stop offset="100%" stop-color="#280740"/></linearGradient>
 <linearGradient id="dcDiceB" x2=".65" y2="1"><stop offset="0%" stop-color="#fffdf3"/><stop offset="50%" stop-color="#e9dbbc"/><stop offset="100%" stop-color="#9f7e63"/></linearGradient>
 <linearGradient id="dcDiceC" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <radialGradient id="dcDiceHalo"><stop stop-color="#c084fc" stop-opacity=".76"/><stop offset="1" stop-color="#c084fc" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcDiceHalo)"/>
 <g transform="translate(0 0)"><path d="M2 8L10 3 19 7 18 17 10 22 2 18Z" fill="url(#dcDiceB)" stroke="#ffe5b0" stroke-width="1.3"/>
 <path d="M10 12L19 7 18 17 10 22Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M3 8L10 12 18 7M10 12V21" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <ellipse cx="10" cy="7" rx="1.2" ry="1.2" fill="url(#dcDiceC)" stroke="#76490d" stroke-width="0.5"/>
 <ellipse cx="6" cy="13" rx="1.2" ry="1.2" fill="url(#dcDiceC)" stroke="#76490d" stroke-width="0.5"/>
 <ellipse cx="6" cy="17" rx="1.2" ry="1.2" fill="url(#dcDiceC)" stroke="#76490d" stroke-width="0.5"/>
 <ellipse cx="14" cy="15" rx="1.2" ry="1.2" fill="url(#dcDiceC)" stroke="#76490d" stroke-width="0.5"/>
 <ellipse cx="16" cy="11" rx="1.2" ry="1.2" fill="url(#dcDiceC)" stroke="#76490d" stroke-width="0.5"/></g><g transform="translate(14 10)"><path d="M2 8L10 3 19 7 18 17 10 22 2 18Z" fill="url(#dcDiceA)" stroke="#ffe5b0" stroke-width="1.3"/>
 <path d="M10 12L19 7 18 17 10 22Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M3 8L10 12 18 7M10 12V21" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <ellipse cx="10" cy="7" rx="1.2" ry="1.2" fill="url(#dcDiceC)" stroke="#76490d" stroke-width="0.5"/>
 <ellipse cx="6" cy="13" rx="1.2" ry="1.2" fill="url(#dcDiceC)" stroke="#76490d" stroke-width="0.5"/>
 <ellipse cx="6" cy="17" rx="1.2" ry="1.2" fill="url(#dcDiceC)" stroke="#76490d" stroke-width="0.5"/>
 <ellipse cx="14" cy="15" rx="1.2" ry="1.2" fill="url(#dcDiceC)" stroke="#76490d" stroke-width="0.5"/>
 <ellipse cx="16" cy="11" rx="1.2" ry="1.2" fill="url(#dcDiceC)" stroke="#76490d" stroke-width="0.5"/></g><path d="M25 5C42 2 7 39 3 26Q2 23 8 23" fill="none" stroke="#ffda74" stroke-width="1.5"/>
 <g transform="translate(28 6) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;

// 5. Мінос (Щ, Червона): масивна золота маска-корона царя Міноса з рогами бика і суворим багряним поглядом
SVG_IC["Щ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcMinosA" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <linearGradient id="dcMinosB" x2=".65" y2="1"><stop offset="0%" stop-color="#fff1ce"/><stop offset="33%" stop-color="#fb4256"/><stop offset="67%" stop-color="#b30731"/><stop offset="100%" stop-color="#470825"/></linearGradient>
 <radialGradient id="dcMinosHalo"><stop stop-color="#fbbf24" stop-opacity=".76"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcMinosHalo)"/>
 <path d="M14 11Q5 14 3 3Q-1 18 11 19L13 25 18 33V8L15 4Z" fill="url(#dcMinosA)" stroke="#ffe392" stroke-width="1.3"/>
 <path d="M3 8Q4 17 13 14L17 28 10 18Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M5 13L10 16 14 13M12 20L14 25" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g class="ic-pulse"><path d="M10 17L16 19 16 22 12 21Z" fill="url(#dcMinosB)" stroke="#ff9483" stroke-width="0.8"/></g><g transform="translate(36 0) scale(-1 1)"><path d="M14 11Q5 14 3 3Q-1 18 11 19L13 25 18 33V8L15 4Z" fill="url(#dcMinosA)" stroke="#ffe392" stroke-width="1.3"/>
 <path d="M3 8Q4 17 13 14L17 28 10 18Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M5 13L10 16 14 13M12 20L14 25" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g class="ic-pulse"><path d="M10 17L16 19 16 22 12 21Z" fill="url(#dcMinosB)" stroke="#ff9483" stroke-width="0.8"/></g></g><path d="M18 2L21 12 18 24 15 12Z" fill="url(#dcMinosA)" stroke="#fff7cb" stroke-width="1.3"/>
 <path d="M21 8L19 12 21 14M14 27L18 25 22 27" fill="none" stroke="#502312" stroke-width="1.3"/>
</g></svg>`;

// 6. Попіл Трої (Я, Червона): палаюча антична колона, що розсипається на тліючий попіл і іскри
SVG_IC["Я"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcTroyA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <linearGradient id="dcTroyB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#facc15"/><stop offset="67%" stop-color="#ea580c"/><stop offset="100%" stop-color="#b91c1c"/></linearGradient>
 <radialGradient id="dcTroyHalo"><stop stop-color="#bae6fd" stop-opacity=".76"/><stop offset="1" stop-color="#bae6fd" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcTroyHalo)"/>
 <g class="ic-smoke"><path d="M14 15C4 6 29 14 23 3M20 13Q17 7 32 5" fill="none" stroke="#5b5b69" stroke-width="5"/>
 <path d="M14 15C4 6 29 14 23 3M20 13Q17 7 32 5" fill="none" stroke="#161522" stroke-width="3.5"/></g><path d="M9 12L15 10 17 15 23 11 26 28H8Z" fill="url(#dcTroyA)" stroke="#f1e9df" stroke-width="1.3"/>
 <path d="M20 14L23 11 26 28H18Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M12 14L11 26M16 17V26M21 16L22 25" fill="none" stroke="#465265" stroke-width="1.4"/>
 <path d="M4 32L6 24 11 28 15 23 19 28 25 25 31 32Z" fill="url(#dcTroyB)" stroke="#ff8d4d" stroke-width="1.3"/>
 <path d="M9 30L15 27 19 31" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(27 10) scale(0.6)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(10 6) scale(0.7)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;

// 7. Спис Афіни (Ї, Червона): гострий золотисто-сталевий спис, що пронизує синє всевидюче око
SVG_IC["Ї"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcOwlFeatherA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <linearGradient id="dcOwlFeatherB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#92eeff"/><stop offset="67%" stop-color="#388cec"/><stop offset="100%" stop-color="#193062"/></linearGradient>
 <linearGradient id="dcOwlFeatherC" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <radialGradient id="dcOwlFeatherHalo"><stop stop-color="#bae6fd" stop-opacity=".76"/><stop offset="1" stop-color="#bae6fd" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcOwlFeatherHalo)"/>
 <ellipse cx="18" cy="18" rx="14" ry="14" fill="none" stroke="#76dfff" stroke-width="1.3"/>
 <g transform="rotate(12 18 18)"><path d="M18 32V10" fill="none" stroke="#699df3" stroke-width="4"/>
 <path d="M18 32V10" fill="none" stroke="#fff" stroke-width="2.5"/>
 <path d="M18 2Q8 10 14 16L12 16 18 20 25 13 22 13Q26 8 18 2Z" fill="url(#dcOwlFeatherA)" stroke="#dffaff" stroke-width="1.3"/>
 <path d="M18 3L23 9 20 16 18 17Z" fill="#0f172a" fill-opacity=".4"/>
 <g transform="translate(18 11) scale(1)"><path d="M0 -4L3 0 0 4 -3 0Z" fill="url(#dcOwlFeatherB)" stroke="#fff5d5" stroke-width="0.85"/>
 <path d="M-1 0L0 -2" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M8 16L18 14 28 16Q28 26 18 31Q8 26 8 16Z" fill="url(#dcOwlFeatherB)" stroke="#ecfeff" stroke-width="1.3"/>
 <path d="M11 17L18 20 25 17 23 24 18 28 13 24Z" fill="url(#dcOwlFeatherA)" stroke="#fff" stroke-width="0.9"/>
 <ellipse cx="15" cy="22" rx="2" ry="2" fill="#173359" stroke="#97ffff" stroke-width="1"/>
 <ellipse cx="21" cy="22" rx="2" ry="2" fill="#173359" stroke="#97ffff" stroke-width="1"/>
 <path d="M16 23H20L18 26Z" fill="url(#dcOwlFeatherC)"/></g><g transform="translate(29 8) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;

// 8. Лабіринт Дедала (Л, Червона): круглий золотий лабіринт із багряним центром і обірваною ниткою
SVG_IC["Л"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="n10LabGld" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><circle cx="18" cy="18" r="14" fill="#180a0f" fill-opacity="0.58" stroke="url(#n10LabGld)" stroke-width="2.2" stroke-dasharray="28 6.5" stroke-linecap="round"/><circle cx="18" cy="18" r="9.4" fill="none" stroke="#fde047" stroke-width="2" stroke-dasharray="19 5.5" stroke-dashoffset="7" stroke-linecap="round"/><circle cx="18" cy="18" r="5" fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="11 4" stroke-dashoffset="4" stroke-linecap="round"/><circle class="ic-pulse" cx="18" cy="18" r="2.6" fill="#ef4444" stroke="#fecaca" stroke-width="0.9"/><path d="M18 18C22 18 23.5 14 27 12.2C29 11.2 31 11.6 32.5 10" fill="none" stroke="#f43f5e" stroke-width="1.65" stroke-dasharray="3.2 2" stroke-linecap="round"/></svg>`;

// 9. Пандора (Є, Легендарна): антична інкрустована скринька з прочиненою кришкою та різнобарвним вихором хаосу
SVG_IC["Є"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="n10PanBox" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="50%" stop-color="#92400e"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient><linearGradient id="n10PanVrt" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#f43f5e"/><stop offset="50%" stop-color="#c084fc"/><stop offset="100%" stop-color="#2dd4bf"/></linearGradient></defs><path class="ic-sway" d="M18 18C12 14 11 7.2 18 3.6C25 7.2 24 14 18 18Z" fill="url(#n10PanVrt)" fill-opacity="0.88" stroke="#f5d0fe" stroke-width="1.15" stroke-linejoin="round"/><path d="M9.5 14.5L26 9.2L28.5 13.4L12 18.8Z" fill="url(#n10PanBox)" stroke="#fef08a" stroke-width="1.25" stroke-linejoin="round"/><rect x="7.5" y="18.2" width="21" height="13.5" rx="2" fill="url(#n10PanBox)" stroke="#fde047" stroke-width="1.45"/><path d="M15.2 22.2H20.8V26.6H15.2Z" fill="#0f172a" stroke="#fef08a" stroke-width="1.1"/><circle class="ic-spark" cx="9.6" cy="8.2" r="1.6" fill="#2dd4bf"/><circle class="ic-spark s2" cx="27.2" cy="6.8" r="1.5" fill="#f43f5e"/></svg>`;

// 10. Геліос (Ґ, Легендарна): сяюча золота сонячна корона-диск із 8 гострими лезоподібними променями
SVG_IC["Ґ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcSolarA" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#facc15"/><stop offset="100%" stop-color="#ea580c"/></radialGradient>
 <linearGradient id="dcSolarB" x2=".65" y2="1"><stop offset="0%" stop-color="#fff9c4"/><stop offset="50%" stop-color="#ffb31a"/><stop offset="100%" stop-color="#ea360c"/></linearGradient>
 <radialGradient id="dcSolarHalo"><stop stop-color="#facc15" stop-opacity=".76"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcSolarHalo)"/>
 <g transform="rotate(0 18 18)"><path d="M15 10L18 2 21 10Q23 9 23 5Q26 9 23 12Z" fill="url(#dcSolarB)" stroke="#ffcd48" stroke-width="1"/></g><g transform="rotate(60 18 18)"><path d="M15 10L18 2 21 10Q23 9 23 5Q26 9 23 12Z" fill="url(#dcSolarB)" stroke="#ffcd48" stroke-width="1"/></g><g transform="rotate(120 18 18)"><path d="M15 10L18 2 21 10Q23 9 23 5Q26 9 23 12Z" fill="url(#dcSolarB)" stroke="#ffcd48" stroke-width="1"/></g><g transform="rotate(180 18 18)"><path d="M15 10L18 2 21 10Q23 9 23 5Q26 9 23 12Z" fill="url(#dcSolarB)" stroke="#ffcd48" stroke-width="1"/></g><g transform="rotate(240 18 18)"><path d="M15 10L18 2 21 10Q23 9 23 5Q26 9 23 12Z" fill="url(#dcSolarB)" stroke="#ffcd48" stroke-width="1"/></g><g transform="rotate(300 18 18)"><path d="M15 10L18 2 21 10Q23 9 23 5Q26 9 23 12Z" fill="url(#dcSolarB)" stroke="#ffcd48" stroke-width="1"/></g><ellipse cx="18" cy="18" rx="10" ry="10" fill="url(#dcSolarA)" stroke="#fff1a7" stroke-width="1.4"/>
 <g class="ic-pulse"><g transform="rotate(0 18 18)"><path d="M8 14C5 9 12 5 16 8" fill="none" stroke="#ff8917" stroke-width="1.5"/></g><g transform="rotate(120 18 18)"><path d="M8 14C5 9 12 5 16 8" fill="none" stroke="#ff8917" stroke-width="1.5"/></g><g transform="rotate(240 18 18)"><path d="M8 14C5 9 12 5 16 8" fill="none" stroke="#ff8917" stroke-width="1.5"/></g></g><path d="M9 18Q18 10 27 18Q18 30 9 18Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M9 16Q18 20 27 16Q18 27 9 16Z" fill="#fffbc7" stroke="#8b2807" stroke-width="1.3"/>
 <ellipse cx="18" cy="19" rx="2.7" ry="2.7" fill="#771309"/>
 <path d="M17 18L18 18M12 12Q15 9 19 10" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
</g></svg>`;

SVG_IC.Н = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcSentenceA" x2=".65" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="33%" stop-color="#728298"/><stop offset="67%" stop-color="#313747"/><stop offset="100%" stop-color="#0b101c"/></linearGradient>
 <linearGradient id="dcSentenceB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <linearGradient id="dcSentenceC" x2=".65" y2="1"><stop offset="0%" stop-color="#fff1ce"/><stop offset="33%" stop-color="#fb4256"/><stop offset="67%" stop-color="#b30731"/><stop offset="100%" stop-color="#470825"/></linearGradient>
 <radialGradient id="dcSentenceHalo"><stop stop-color="#728298" stop-opacity=".76"/><stop offset="1" stop-color="#728298" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcSentenceHalo)"/>
 <path d="M18 3V19" fill="none" stroke="#ffc459" stroke-width="4"/>
 <path d="M18 3V19" fill="none" stroke="#692534" stroke-width="2.5"/>
 <path d="M7 12L17 16 28 11 25 25 21 19 18 33 13 23 12 29Z" fill="url(#dcSentenceA)" stroke="#cbd5e1" stroke-width="1.3"/>
 <path d="M18 17L28 11 24 23 21 18 18 32Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M11 16L12 23M18 20V28M23 16L26 14" fill="none" stroke="#e11d48" stroke-width="1.6"/>
 <path d="M8 13L17 17 27 12M14 19L17 28" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M8 3C5 10 26 5 22 15Q31 7 14 6L17 3Z" fill="url(#dcSentenceB)" stroke="#ffe092" stroke-width="0.9"/>
 <path d="M4 13L9 6 14 13" fill="none" stroke="#ffdb82" stroke-width="1"/>
 <path d="M3 12H15Q9 20 3 12" fill="url(#dcSentenceB)" stroke="#fff3c0" stroke-width="1.3"/>
 <g transform="translate(18 16) scale(1)"><path d="M0 -4L3 0 0 4 -3 0Z" fill="url(#dcSentenceC)" stroke="#fff5d5" stroke-width="0.85"/>
 <path d="M-1 0L0 -2" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g>
</g></svg>`;
SVG_IC.е = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcCascadeA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <linearGradient id="dcCascadeB" x2=".65" y2="1"><stop offset="0%" stop-color="#edfffe"/><stop offset="50%" stop-color="#2dd4bf"/><stop offset="100%" stop-color="#006e82"/></linearGradient>
 <linearGradient id="dcCascadeC" x2=".65" y2="1"><stop offset="0%" stop-color="#fffdec"/><stop offset="50%" stop-color="#fde047"/><stop offset="100%" stop-color="#f97316"/></linearGradient>
 <radialGradient id="dcCascadeHalo"><stop stop-color="#bae6fd" stop-opacity=".76"/><stop offset="1" stop-color="#bae6fd" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcCascadeHalo)"/>
 <path d="M16 19H20L19 26Q19 29 26 31L25 33H11L10 31Q17 29 17 26Z" fill="url(#dcCascadeA)" stroke="#dafaff" stroke-width="1.3"/>
 <ellipse cx="18" cy="25" rx="2" ry="2" fill="url(#dcCascadeA)" stroke="#fff" stroke-width="1"/>
 <path d="M8 7H28C27 15 25 22 18 22S9 15 8 7Z" fill="url(#dcCascadeA)" stroke="#fff" stroke-width="1.3"/>
 <path d="M12 10H27Q25 21 18 21Z" fill="#0f172a" fill-opacity=".4"/>
 <ellipse cx="18" cy="7" rx="10" ry="3" fill="url(#dcCascadeB)" stroke="#fff" stroke-width="1.3"/>
 <path d="M4 18C1 4 12 4 20 9Q31 13 16 19L13 16Q30 12 12 9Q6 8 4 18Z" fill="url(#dcCascadeB)" stroke="#affff3" stroke-width="0.9"/>
 <path d="M31 15C35 4 23 3 14 10Q5 16 23 18L25 15Q4 14 24 8Q30 6 31 15Z" fill="url(#dcCascadeC)" stroke="#fff8bf" stroke-width="0.85"/>
 <path d="M10 9Q11 16 15 19M13 31H20" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(27 6) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;
SVG_IC.А = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcTartarusA" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#818cf8"/><stop offset="33%" stop-color="#38366e"/><stop offset="67%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#09090b"/></radialGradient>
 <linearGradient id="dcTartarusB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <linearGradient id="dcTartarusC" x2=".65" y2="1"><stop offset="0%" stop-color="#ede9fe"/><stop offset="50%" stop-color="#818cf8"/><stop offset="100%" stop-color="#7139ce"/></linearGradient>
 <radialGradient id="dcTartarusHalo"><stop stop-color="#38366e" stop-opacity=".76"/><stop offset="1" stop-color="#38366e" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcTartarusHalo)"/>
 <path d="M6 10Q6 5 12 6Q18 0 23 5L29 7 30 12Q36 16 32 21L32 26 27 28Q24 34 19 32Q14 35 10 30L5 29 5 24Q0 21 4 15Z" fill="url(#dcTartarusA)" stroke="#a5b4fc" stroke-width="1.3"/>
 <ellipse cx="18" cy="18" rx="11" ry="11" fill="url(#dcTartarusA)" stroke="#09090b" stroke-width="2"/>
 <path d="M8 14A11 11 0 0 1 21 7.5" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g class="ic-pulse"><path d="M4 15L10 18 8 21 14 23M30 10L25 14 27 16 23 19M13 32L15 27 12 26" fill="none" stroke="#818cf8" stroke-width="1.6"/></g><path d="M10 17L15 21 17 27 21 26 24 16Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M12 10L16 15H14Q18 21 22 15H20L24 10V17L20 21 19 27H17L16 21 12 17Z" fill="url(#dcTartarusB)" stroke="#dedaff" stroke-width="1.3"/>
 <path d="M18 11L20 14 18 17 16 14Z" fill="url(#dcTartarusC)"/>
 <g class="ic-smoke"><path d="M8 27C-4 19 11 15 4 6Q11 9 6 18" fill="none" stroke="#c4b5fd" stroke-width="0.95"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M8 27C-4 19 11 15 4 6Q11 9 6 18" fill="none" stroke="#c4b5fd" stroke-width="0.95"/></g></g>
</g></svg>`;
SVG_IC.Т = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcThemisA" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <linearGradient id="dcThemisB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <radialGradient id="dcThemisC" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#d97706"/></radialGradient>
 <radialGradient id="dcThemisHalo"><stop stop-color="#fbbf24" stop-opacity=".76"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcThemisHalo)"/>
 <ellipse cx="18" cy="17" rx="12" ry="12" fill="none" stroke="#ffdf73" stroke-width="0.9"/>
 <path d="M18 2L21 8 19 26H17L15 8Z" fill="url(#dcThemisB)" stroke="#fff9dd" stroke-width="1.3"/>
 <path d="M18 3L21 8 18 26Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M11 23L18 21 25 23 19 24 20 29 26 32H10L16 29 17 24Z" fill="url(#dcThemisA)" stroke="#ffedb1" stroke-width="1.3"/>
 <path d="M3 21L8 10 13 21M8 10V21" fill="none" stroke="#ffe7a7" stroke-width="1"/>
 <path d="M2 21H14Q8 31 2 21Z" fill="url(#dcThemisA)" stroke="#fff3c7" stroke-width="1.3"/>
 <path d="M4 22H9" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M3 21L8 10 13 21M8 10V21" fill="none" stroke="#ffe7a7" stroke-width="1"/>
 <path d="M2 21H14Q8 31 2 21Z" fill="url(#dcThemisA)" stroke="#fff3c7" stroke-width="1.3"/>
 <path d="M4 22H9" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M5 8L8 10Q18 5 28 10L31 8 29 12Q18 9 7 12Z" fill="url(#dcThemisA)" stroke="#ffe49e" stroke-width="1.3"/>
 <ellipse cx="18" cy="10" rx="2" ry="2" fill="url(#dcThemisC)" stroke="#fff" stroke-width="1"/>
 <ellipse cx="8" cy="18" rx="3" ry="3" fill="url(#dcThemisC)"/>
 <g transform="translate(8 17) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><path d="M24 20L25 16 29 15 32 20Z" fill="#272038" stroke="#bfaad4" stroke-width="1"/>
 <path d="M25 19L27 16H29" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
</g></svg>`;

SVG_IC.L = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true">
 <defs>
  <linearGradient id="dcAchillesAshPlatinum" x1=".2" y1="0" x2=".6" y2="1"><stop offset="0%" stop-color="#cbd5e1"/><stop offset="39%" stop-color="#ffffff"/><stop offset="65%" stop-color="#9eb7cb"/><stop offset="87%" stop-color="#41516d"/><stop offset="100%" stop-color="#f8fafc"/></linearGradient>
  <linearGradient id="dcAchillesAshWings" x1=".2" y1="0" x2=".54" y2=".9"><stop offset="0%" stop-color="#ffffde"/><stop offset="23%" stop-color="#ffe08a"/><stop offset="45%" stop-color="#fbbf24"/><stop offset="72%" stop-color="#b45309"/><stop offset="100%" stop-color="#f7b949"/></linearGradient>
  <linearGradient id="dcAchillesAshAsh" x2="1" y2="0"><stop offset="0%" stop-color="#351911"/><stop offset="28%" stop-color="#ac7146"/><stop offset="53%" stop-color="#583420"/><stop offset="100%" stop-color="#231318"/></linearGradient>
  <radialGradient id="dcAchillesAshSun" cx=".5" cy=".5" r=".5"><stop offset="0%" stop-color="#fffbeb"/><stop offset="17%" stop-color="#fff29c"/><stop offset="45%" stop-color="#fbbf24" stop-opacity=".58"/><stop offset="100%" stop-color="#e68c11" stop-opacity="0"/></radialGradient>
 </defs>
 <g stroke-linejoin="round" stroke-linecap="round">
  <circle cx="26" cy="10" r="10" fill="url(#dcAchillesAshSun)" opacity=".82"/>
  <g transform="translate(18 18) rotate(45)">
   <path d="M-1.15 -5H1.15L1 17.4 1.55 18.5 0 21.6 -1.55 18.5 -1 17.4Z" fill="url(#dcAchillesAshAsh)" stroke="#e8a64c" stroke-width=".86"/>
   <path d="M-1.6 18L0 21.6 1.6 18 0 16.8Z" fill="url(#dcAchillesAshWings)"/>
   <path d="M-1.4 4H1.4V6.1H-1.4ZM-1.45 13.2H1.45V14.8H-1.45ZM-1.3 15.6H1.3V16.4H-1.3Z" fill="url(#dcAchillesAshWings)"/>
   <path d="M-1 7H1M-1 9L1 9.7M-1 11L1 11.7" stroke="#f4b959" stroke-width=".56"/>
   <path d="M-1 2.8Q-6.6 1.9 -9 -2Q-6 -1.8 -5.1 -1.8Q-9 -4 -10.5 -10.3Q-6 -5 -1.1 -4.7ZM1 2.8Q6.6 1.9 9 -2Q6 -1.8 5.1 -1.8Q9 -4 10.5 -10.3Q6 -5 1.1 -4.7Z" fill="url(#dcAchillesAshWings)" stroke="#c2822d" stroke-width=".82"/>
   <path d="M-1 1Q-5 -.4 -8 -6Q-4 -3 -1 -3ZM1 1Q5 -.4 8 -6Q4 -3 1 -3Z" fill="#833e12"/>
   <path d="M-10 -9.5Q-6.3 -5 -1 -4.5M10 -9.5Q6.3 -5 1 -4.5M-6 -1.8L-2 0M6 -1.8L2 0" stroke="#ffecab" stroke-width=".74" fill="none"/>
   <path d="M0 -21.5L3.3 -9.1 1.3 -5.5H-1.3L-3.3 -9.1Z" fill="url(#dcAchillesAshPlatinum)" stroke="#916535" stroke-width=".88"/>
   <path d="M0 -21.5L3.3 -9.1 1.3 -5.5 0 -6.8Z" fill="#435571"/>
   <path d="M0 -21.5L3.3 -9.1 1.3 -5.5 2.2 -9.2Z" fill="#f8fafc"/>
   <path d="M0 -20.6V-6.6M-2.8 -9L-1.1 -6.6" stroke="#fff" fill="none" stroke-width=".73"/>
   <path d="M-2.1 -6.5H2.1L1.5 .7 0 2 -1.5 .7Z" fill="url(#dcAchillesAshWings)" stroke="#8e4a12" stroke-width=".82"/>
   <path d="M-1.4 -5.6H1.5M-1.2 -1.3H1.2" stroke="#fff3c7" stroke-width=".64"/>
   <path d="M-1.5 6Q-6.7 4.6 -7 1.4Q-3.8 2 -1.5 6ZM-2.4 7.4Q-6 9.3 -8.1 6.7Q-5.1 5.4 -2.4 7.4ZM1.5 6Q6.7 4.6 7 1.4Q3.8 2 1.5 6ZM2.4 7.4Q6 9.3 8.1 6.7Q5.1 5.4 2.4 7.4Z" fill="url(#dcAchillesAshWings)"/>
  </g>
  <path class="ic-spark" d="M30 1.1L30.7 4.6 34.8 5.4 30.7 6 30 9.7 29.4 6 25.7 5.4 29.4 4.7Z" fill="#fff9d8"/>
  <path class="ic-spark s2" d="M17 3L17.35 5 19.4 5.4 17.35 5.8 17 7.6 16.65 5.8 14.6 5.4 16.65 5Z" fill="#ffe07c"/>
 </g>
</svg>`;
SVG_IC.D = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcDavidA" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#fffacb"/><stop offset="50%" stop-color="#eab858"/><stop offset="100%" stop-color="#9b5020"/></radialGradient>
 <linearGradient id="dcDavidB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffda99"/><stop offset="33%" stop-color="#c47a40"/><stop offset="67%" stop-color="#763920"/><stop offset="100%" stop-color="#28151a"/></linearGradient>
 <radialGradient id="dcDavidHalo"><stop stop-color="#eab858" stop-opacity=".76"/><stop offset="1" stop-color="#eab858" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcDavidHalo)"/>
 <path d="M6 27A15 15 0 1 1 32 21" fill="none" stroke="#ffca58" stroke-width="1.5"/>
 <path d="M4 18A14 14 0 0 1 21 5M31 24L28 28" fill="none" stroke="#fff6bc" stroke-width="1"/>
 <path d="M6 31Q8 21 12 15M7 31Q20 30 26 19" fill="none" stroke="#6b3915" stroke-width="3.2"/>
 <path d="M6 31Q8 21 12 15M7 31Q20 30 26 19" fill="none" stroke="#f8ce80" stroke-width="1.7000000000000002"/>
 <ellipse cx="6" cy="31" rx="2" ry="2" fill="none" stroke="#ffe7aa" stroke-width="1.5"/>
 <path d="M10 13Q8 27 24 25L27 18Z" fill="url(#dcDavidB)" stroke="#ffc572" stroke-width="1.3"/>
 <ellipse cx="18" cy="17" rx="8" ry="6.4" fill="url(#dcDavidA)" stroke="#fff9c2" stroke-width="1.3"/>
 <path d="M11 19Q21 24 26 15Q26 22 19 23Q13 23 11 19" fill="#0f172a" fill-opacity=".4"/>
 <path d="M12 16Q14 12 18 13" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(26 9) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;
SVG_IC.B = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcHebeA" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <radialGradient id="dcHebeB" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#fda4af"/><stop offset="100%" stop-color="#e13164"/></radialGradient>
 <radialGradient id="dcHebeHalo"><stop stop-color="#fbbf24" stop-opacity=".76"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcHebeHalo)"/>
 <path d="M9 13C-1 7 1 19 11 18" fill="none" stroke="#ffeba2" stroke-width="3"/>
 <path d="M9 13C-1 7 1 19 11 18" fill="none" stroke="#c27c26" stroke-width="1.5"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M9 13C-1 7 1 19 11 18" fill="none" stroke="#ffeba2" stroke-width="3"/>
 <path d="M9 13C-1 7 1 19 11 18" fill="none" stroke="#c27c26" stroke-width="1.5"/></g><path d="M16 19H20Q18 26 26 27L27 29H9L10 27Q18 26 16 19" fill="url(#dcHebeA)" stroke="#fff4be" stroke-width="1.3"/>
 <path d="M6 12H30Q28 23 18 23T6 12Z" fill="url(#dcHebeA)" stroke="#fff3bf" stroke-width="1.3"/>
 <path d="M8 16Q18 22 28 16Q23 26 13 21Z" fill="#0f172a" fill-opacity=".4"/>
 <ellipse cx="18" cy="12" rx="12" ry="4" fill="url(#dcHebeB)" stroke="#fff4bb" stroke-width="1.4"/>
 <path d="M10 12Q14 10 19 11M13 28H18" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M11 18L14 20 18 18 22 20 25 18" fill="none" stroke="#ffde81" stroke-width="1"/>
 <g transform="translate(22 7) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(12 6) scale(0.55)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;
SVG_IC.F = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcAsclepiusA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <linearGradient id="dcAsclepiusB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <linearGradient id="dcAsclepiusC" x2=".65" y2="1"><stop offset="0%" stop-color="#fef9b0"/><stop offset="33%" stop-color="#2dd4bf"/><stop offset="67%" stop-color="#059669"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>
 <radialGradient id="dcAsclepiusHalo"><stop stop-color="#bae6fd" stop-opacity=".76"/><stop offset="1" stop-color="#bae6fd" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcAsclepiusHalo)"/>
 <g transform="rotate(15 18 18)"><path d="M12 7H24V10H22V28A4 4 0 0 1 14 28V10H12Z" fill="url(#dcAsclepiusA)" stroke="#ecfeff" stroke-width="1.3"/>
 <path d="M15 14Q18 16 21 14V28Q18 34 15 28Z" fill="url(#dcAsclepiusC)"/>
 <path d="M19 10H22V27L19 30Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M14 3H22L21 7H15Z" fill="url(#dcAsclepiusB)" stroke="#ffe4a8" stroke-width="1.3"/>
 <path d="M11 30L11 7" fill="none" stroke="#693804" stroke-width="3.4"/>
 <path d="M11 30L11 7" fill="none" stroke="#ffdb65" stroke-width="1.9"/>
 <ellipse cx="11" cy="7" rx="2" ry="2" fill="url(#dcAsclepiusB)" stroke="#fffaac" stroke-width="1"/>
 <path d="M10 31C-2 20 32 27 24 20S5 20 8 13Q9 11 19 12" fill="none" stroke="#854c12" stroke-width="3.8"/>
 <path d="M10 31C-2 20 32 27 24 20S5 20 8 13Q9 11 19 12" fill="none" stroke="#ffcd38" stroke-width="2.3"/>
 <path d="M17 12Q21 6 27 12L24 14H19Z" fill="url(#dcAsclepiusB)" stroke="#ffed89" stroke-width="1.3"/>
 <ellipse cx="23" cy="11" rx="1" ry="1" fill="#281506"/>
 <path d="M16 16V20M16 25V28M14 21L20 20" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g>
</g></svg>`;
SVG_IC.N = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcRetributionA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffda99"/><stop offset="33%" stop-color="#c47a40"/><stop offset="67%" stop-color="#763920"/><stop offset="100%" stop-color="#28151a"/></linearGradient>
 <linearGradient id="dcRetributionB" x2=".65" y2="1"><stop offset="0%" stop-color="#fff1ce"/><stop offset="33%" stop-color="#fb4256"/><stop offset="67%" stop-color="#b30731"/><stop offset="100%" stop-color="#470825"/></linearGradient>
 <linearGradient id="dcRetributionC" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <radialGradient id="dcRetributionHalo"><stop stop-color="#c47a40" stop-opacity=".76"/><stop offset="1" stop-color="#c47a40" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcRetributionHalo)"/>
 <path d="M16 10H20L21 24 18 33 15 24Z" fill="url(#dcRetributionC)" stroke="#fda4af" stroke-width="1.3"/>
 <path d="M18 11L21 24 18 33Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M3 4L18 8 32 16 28 17 18 12 6 8Z" fill="url(#dcRetributionA)" stroke="#ffd092" stroke-width="1.3"/>
 <path d="M2 16L7 7 13 16M22 27L28 16 34 27" fill="none" stroke="#efb473" stroke-width="1.15"/>
 <path d="M2 16H13Q7 26 2 16M22 27H34Q28 37 22 27" fill="url(#dcRetributionA)" stroke="#ffcd89" stroke-width="1.3"/>
 <path d="M18 3L22 10 18 15 14 10ZM28 19Q20 28 28 27T28 19" fill="url(#dcRetributionB)" stroke="#ff8b8b" stroke-width="1.3"/>
 <path d="M16 10L18 6M4 17H8M25 25L27 22" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
</g></svg>`;
SVG_IC.H = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcSurfA" x2=".65" y2="1"><stop offset="0%" stop-color="#edffff"/><stop offset="33%" stop-color="#2dd4bf"/><stop offset="67%" stop-color="#0891b2"/><stop offset="100%" stop-color="#155e75"/></linearGradient>
 <linearGradient id="dcSurfB" x2=".65" y2="1"><stop offset="0%" stop-color="#e0ffff"/><stop offset="33%" stop-color="#38bdf8"/><stop offset="67%" stop-color="#2552b5"/><stop offset="100%" stop-color="#111745"/></linearGradient>
 <radialGradient id="dcSurfHalo"><stop stop-color="#2dd4bf" stop-opacity=".76"/><stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcSurfHalo)"/>
 <path d="M2 27C12 25 10 7 23 7C34 7 34 18 27 18Q29 13 24 14C15 22 25 30 33 24Q27 34 14 29Q8 31 2 27Z" fill="url(#dcSurfA)" stroke="#cbffff" stroke-width="1.3"/>
 <path d="M6 27Q15 25 19 14Q15 25 25 29L15 27Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M6 28Q12 28 19 20Q18 26 28 29L16 28Z" fill="url(#dcSurfB)"/>
 <path d="M9 21Q14 15 13 12L16 13Q16 7 21 8Q27 3 30 10Q35 13 29 17L30 14 26 15Q24 10 20 14L19 12Z" fill="#fff"/>
 <path d="M5 27Q12 26 16 20M16 26Q19 30 27 30" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g class="ic-spark"><ellipse cx="9" cy="13" rx="1.6" ry="1.6" fill="#fff"/>
 <ellipse cx="13" cy="7" rx="1" ry="1" fill="#fff"/>
 <ellipse cx="28" cy="21" rx="1.4" ry="1.4" fill="#fff"/></g>
</g></svg>`;
SVG_IC.K = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcTitanA" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffaf86"/><stop offset="33%" stop-color="#f52243"/><stop offset="67%" stop-color="#900321"/><stop offset="100%" stop-color="#45031c"/></radialGradient>
 <linearGradient id="dcTitanB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <radialGradient id="dcTitanHalo"><stop stop-color="#f52243" stop-opacity=".76"/><stop offset="1" stop-color="#f52243" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcTitanHalo)"/>
 <path d="M4 19L11 16H25L32 19 28 26 22 29 25 32H11L14 29 8 26Z" fill="url(#dcTitanB)" stroke="#d3d8df" stroke-width="1.3"/>
 <ellipse cx="18" cy="19" rx="13" ry="3" fill="#39081b" stroke="#ffa68c" stroke-width="1"/>
 <path d="M18 2C15 7 6 14 12 19Q18 24 24 19C30 13 20 8 18 2Z" fill="url(#dcTitanA)" stroke="#ff9898" stroke-width="1.3"/>
 <path d="M11 17Q22 21 21 8Q31 20 18 21ZM6 22L31 20 27 26 20 29 13 28Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M14 15L17 10M5 20L12 22" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g class="ic-pulse"><path d="M10 23L12 26 13 23M16 25L18 23 20 25 18 28ZM23 23V26L26 23" fill="none" stroke="#ffb39a" stroke-width="1.1"/></g>
</g></svg>`;

SVG_IC.E = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcErebusA" x2=".65" y2="1"><stop offset="0%" stop-color="#f5eaff"/><stop offset="33%" stop-color="#c084fc"/><stop offset="67%" stop-color="#7128ac"/><stop offset="100%" stop-color="#280740"/></linearGradient>
 <linearGradient id="dcErebusB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <radialGradient id="dcErebusHalo"><stop stop-color="#c084fc" stop-opacity=".76"/><stop offset="1" stop-color="#c084fc" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcErebusHalo)"/>
 <path d="M2 16Q16 -5 34 16Q19 34 2 16Z" fill="url(#dcErebusA)" stroke="#dcadff" stroke-width="1.3"/>
 <ellipse cx="18" cy="16" rx="10" ry="10" fill="#080619" stroke="#6b2799" stroke-width="1"/>
 <path d="M18 26C-2 13 14 7 18 14C24 5 37 14 18 26Z" fill="url(#dcErebusB)" stroke="#fff5b6" stroke-width="1.3"/>
 <path d="M18 11L14 17 20 19 17 25" fill="none" stroke="#220c37" stroke-width="1.8"/>
 <g class="ic-smoke"><path d="M4 30C3 15 27 27 28 9M33 26Q31 31 20 21T6 11" fill="none" stroke="#a976ee" stroke-width="3.7"/>
 <path d="M4 30C3 15 27 27 28 9M33 26Q31 31 20 21T6 11" fill="none" stroke="#200830" stroke-width="2.2"/></g><g transform="translate(16 8) scale(0.55)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;
SVG_IC.n = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcRaA" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <linearGradient id="dcRaB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#92eeff"/><stop offset="67%" stop-color="#388cec"/><stop offset="100%" stop-color="#193062"/></linearGradient>
 <radialGradient id="dcRaHalo"><stop stop-color="#fbbf24" stop-opacity=".76"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcRaHalo)"/>
 <path d="M17 12L2 6 4 14 8 15 5 18 13 23 17 20Z" fill="url(#dcRaA)" stroke="#fff2b5" stroke-width="1.3"/>
 <path d="M5 12L15 16 12 21Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M4 10L11 14M7 17L11 19M13 23L8 30" fill="none" stroke="#fff4ad" stroke-width="1.1"/>
 <path d="M14 19Q7 14 12 9L13 12" fill="none" stroke="#72ffff" stroke-width="1.6"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M17 12L2 6 4 14 8 15 5 18 13 23 17 20Z" fill="url(#dcRaA)" stroke="#fff2b5" stroke-width="1.3"/>
 <path d="M5 12L15 16 12 21Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M4 10L11 14M7 17L11 19M13 23L8 30" fill="none" stroke="#fff4ad" stroke-width="1.1"/>
 <path d="M14 19Q7 14 12 9L13 12" fill="none" stroke="#72ffff" stroke-width="1.6"/></g><g class="ic-pulse"><ellipse cx="18" cy="14" rx="7" ry="7" fill="url(#dcRaA)" stroke="#fff4ab" stroke-width="1.6"/>
 <path d="M16 22H20L18 33Z" fill="url(#dcRaB)" stroke="#ffe997" stroke-width="1.3"/>
 <g transform="translate(18 13) scale(1.4)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g></g><path d="M14 12L16 10" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
</g></svg>`;

function cardArtwork(t,r) {
  return ART[t]?.[r] || SVG_IC[t] || SVG_IC[BASE[t] || t] || "";
}
function engravedIcon(t,r) {
  const svg = cardArtwork(t,r);
  return window.DCARD_RELICS?.engrave(t,r,svg) || svg;
}
const iconFor = c => {
  if (!c) return "";
  if (window.SVG_CACHE) return window.SVG_CACHE.getIcon(c.t,c.r,engravedIcon);
  return engravedIcon(c.t,c.r);
};

SVG_IC.o = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcThundererA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#92eeff"/><stop offset="67%" stop-color="#388cec"/><stop offset="100%" stop-color="#193062"/></linearGradient>
 <linearGradient id="dcThundererB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffda99"/><stop offset="33%" stop-color="#c47a40"/><stop offset="67%" stop-color="#763920"/><stop offset="100%" stop-color="#28151a"/></linearGradient>
 <radialGradient id="dcThundererHalo"><stop stop-color="#92eeff" stop-opacity=".76"/><stop offset="1" stop-color="#92eeff" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcThundererHalo)"/>
 <g class="ic-pulse"><path d="M3 22L8 17 4 15 8 4 5 6M31 4L28 12 33 13 29 23 29 18M12 9L15 3 18 5 24 2" fill="none" stroke="#7dd3fc" stroke-width="2.6"/>
 <path d="M3 22L8 17 4 15 8 4M31 4L28 12 33 13 29 23M12 9L15 3 18 5 24 2" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><g transform="rotate(-13 18 18)"><path d="M15 14H21V28H15Z" fill="url(#dcThundererB)" stroke="#ffcc9b" stroke-width="1.3"/>
 <path d="M15 20L21 22M15 24L21 26" fill="none" stroke="#522415" stroke-width="1.5"/>
 <ellipse cx="18" cy="29" rx="3.5" ry="3.5" fill="none" stroke="#c3f1ff" stroke-width="2"/>
 <path d="M5 7H12L15 9H21L24 7H31V19H24L21 17H15L12 19H5Z" fill="url(#dcThundererA)" stroke="#fff" stroke-width="1.3"/>
 <path d="M5 12H31V18H24L21 17H15L12 18H5Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M10 9V16L13 13 10 11M18 10V16M15 13L18 10 21 13M26 9V16L23 13 26 11" fill="none" stroke="#edffff" stroke-width="1.4"/></g>
</g></svg>`;
SVG_IC.a = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_ag_fl" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#7f1d1d"/><stop offset="46%" stop-color="#f97316"/><stop offset="100%" stop-color="#fef08a"/></linearGradient><linearGradient id="dc_ag_sh" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#78350f"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#fffbeb"/></linearGradient><linearGradient id="dc_ag_hd" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#ea580c"/><stop offset="48%" stop-color="#fde047"/><stop offset="100%" stop-color="#ffffff"/></linearGradient></defs><path class="ic-sway" d="M3 33C2.6 23.6 7.8 16.2 15.2 13.6C14 17 15.6 18.8 18 17.4C19.8 11.4 23.6 7.4 29.8 5.2C27.6 11.6 24.4 16.4 19.4 19.6C22.4 19.6 23.8 22.2 21.4 25.4C16.8 30.2 10.2 33 3 33Z" fill="url(#dc_ag_fl)" stroke="#fed7aa" stroke-width="1.2" stroke-linejoin="round"/><path d="M5.6 24.6L11.2 19.2L7.4 27.6ZM11.4 30.4L16.8 24.8L8.4 28.6Z" fill="#dc2626" stroke="#fb923c" stroke-width="0.9" stroke-linejoin="round"/><path d="M5.8 30.2L24.8 11.2" fill="none" stroke="#451a03" stroke-width="4.6" stroke-linecap="round"/><path d="M5.8 30.2L24.8 11.2" fill="none" stroke="url(#dc_ag_sh)" stroke-width="2.4" stroke-linecap="round"/><path d="M18.6 13.6L22.4 17.4" fill="none" stroke="#fde047" stroke-width="2.6" stroke-linecap="round"/><path d="M33.4 2.6L19.4 7.8L23.4 11.6L19.8 13.4L22.6 16.2L24.4 12.6L28.2 16.6Z" fill="url(#dc_ag_hd)" stroke="#fffbeb" stroke-width="1.2" stroke-linejoin="round"/><path d="M31.4 4.6L23.2 12.8" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round"/><circle class="ic-pulse" cx="24.2" cy="11.8" r="1.4" fill="#ef4444" stroke="#fffbeb" stroke-width="0.65"/><circle class="ic-spark" cx="9.2" cy="11.2" r="1.4" fill="#fde047"/><circle class="ic-spark s2" cx="25.6" cy="24.6" r="1.25" fill="#fb923c"/></svg>`;
SVG_IC.t = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_rse_sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3f3f46"/><stop offset="52%" stop-color="#18181b"/><stop offset="100%" stop-color="#09090b"/></linearGradient><radialGradient id="dc_rse_rs" cx="38%" cy="34%" r="68%"><stop offset="0%" stop-color="#fda4af"/><stop offset="48%" stop-color="#e11d48"/><stop offset="100%" stop-color="#881337"/></radialGradient><linearGradient id="dc_rse_vn" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#065f46"/><stop offset="100%" stop-color="#4ade80"/></linearGradient></defs><path d="M18 2.8L30.2 8.4L27.4 25.4L18 33.4L8.6 25.4L5.8 8.4Z" fill="url(#dc_rse_sh)" stroke="#fb7185" stroke-width="1.65" stroke-linejoin="round"/><path d="M18 5.4L27.4 9.8L25.2 24.2L18 30.4L10.8 24.2L8.6 9.8Z" fill="none" stroke="#9f1239" stroke-width="0.95" opacity="0.8"/><path d="M8.4 29.4C12.2 23.6 10.6 18.2 16.4 13M27.6 29.4C23.8 23.6 25.4 18.2 19.6 13" fill="none" stroke="url(#dc_rse_vn)" stroke-width="2.2" stroke-linecap="round"/><g class="ic-rose"><circle cx="18" cy="15.8" r="6.8" fill="url(#dc_rse_rs)" stroke="#fecdd3" stroke-width="1.25"/><path d="M14.2 14.4C15.6 12.2 20.4 12.2 21.8 14.8C22.4 17.6 19.4 19.6 16.8 18.6C15.2 17.8 15.6 15.4 17.6 15.2" fill="none" stroke="#ffe4e6" stroke-width="1.15" stroke-linecap="round"/><circle cx="18" cy="15.8" r="1.9" fill="#9f1239" stroke="#fda4af" stroke-width="0.7"/></g><g class="ic-pulse" fill="#4ade80" stroke="#dcfce7" stroke-width="0.65" stroke-linejoin="round"><polygon points="4.6,23.6 10.6,21.2 9.4,25.2"/><polygon points="31.4,23.6 25.4,21.2 26.6,25.2"/><polygon points="18,34.4 16.2,29.6 19.8,29.6"/></g></svg>`;
SVG_IC.e = `<svg viewBox="0 0 36 36"><defs><radialGradient id="dc_prf_bg" cx="42%" cy="36%" r="65%"><stop offset="0%" stop-color="#10b981"/><stop offset="55%" stop-color="#065f46"/><stop offset="100%" stop-color="#022c22"/></radialGradient><linearGradient id="dc_prf_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><circle cx="18" cy="18" r="15.4" fill="url(#dc_prf_bg)" stroke="url(#dc_prf_gd)" stroke-width="2.2"/><circle cx="18" cy="18" r="12.8" fill="none" stroke="#fde047" stroke-width="0.7" opacity="0.55" stroke-dasharray="2.4 2.2"/><g><animateTransform attributeName="transform" type="rotate" from="0 18 18" to="360 18 18" dur="8s" repeatCount="indefinite"/><circle cx="18" cy="18" r="9.4" fill="none" stroke="#fbbf24" stroke-width="0.8" opacity="0.45"/><path d="M18 5C16.2 7.2 14.8 8.3 14.8 9.8a1.8 1.8 0 0 0 2.8 1.4L17 12.6h2l-.6-1.4a1.8 1.8 0 0 0 2.8-1.4c0-1.5-1.4-2.6-3.2-4.8z" fill="#c084fc" stroke="#f5d0fe" stroke-width="0.55"/><path d="M27.2 21.2s-3.2-2-3.2-4.1c0-1.2 1-2.1 2-2.1.7 0 1.2.4 1.2 1 0-.6.5-1 1.2-1 1 0 2 .9 2 2.1 0 2.1-3.2 4.1-3.2 4.1z" fill="#fb7185" stroke="#ffe4e6" stroke-width="0.55"/><polygon points="18,23.6 21,27.4 18,31.2 15,27.4" fill="#fde047" stroke="#fffbeb" stroke-width="0.6" stroke-linejoin="round"/><g fill="#34d399" stroke="#d1fae5" stroke-width="0.45"><circle cx="8.8" cy="15.8" r="1.65"/><circle cx="7" cy="18.2" r="1.65"/><circle cx="10.6" cy="18.2" r="1.65"/><polygon points="8.8,18.2 7.6,21.2 10,21.2"/></g></g><polygon class="ic-pulse" points="18,15.2 20.4,18 18,20.8 15.6,18" fill="url(#dc_prf_gd)" stroke="#fffbeb" stroke-width="0.7" stroke-linejoin="round"/></svg>`;

// ===== ІКОНКИ НОВИХ КАРТ (V28) =====
SVG_IC["I"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_I_wd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="52%" stop-color="#92400e"/><stop offset="100%" stop-color="#3b1606"/></linearGradient><linearGradient id="dc_I_ir" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e2e8f0"/><stop offset="55%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs><path d="M5.6 30.8L16.2 19.6" fill="none" stroke="#451a03" stroke-width="5" stroke-linecap="round"/><path d="M5.6 30.8L16.2 19.6" fill="none" stroke="url(#dc_I_wd)" stroke-width="3" stroke-linecap="round"/><path d="M13.6 18.4C14.8 11.4 20.6 5.2 28.8 4.4C31.8 11 26.8 19.6 18.2 23Z" fill="url(#dc_I_wd)" stroke="#fde68a" stroke-width="1.35" stroke-linejoin="round"/><path d="M16.2 17.6C18.4 12.6 22.6 8.2 27.8 6.4" fill="none" stroke="#fef3c7" stroke-width="1.05" opacity="0.72" stroke-linecap="round"/><path d="M16.4 13.4L22.6 19.6M20.8 8.4L27.4 15" fill="none" stroke="url(#dc_I_ir)" stroke-width="2.4" stroke-linecap="round"/><g fill="#fde047" stroke="#451a03" stroke-width="0.65"><circle cx="21.4" cy="11.2" r="1.45"/><circle cx="25.2" cy="15" r="1.45"/><circle cx="17.8" cy="15.4" r="1.3"/></g><circle cx="5.4" cy="31" r="2.1" fill="#b45309" stroke="#fde68a" stroke-width="0.8"/></svg>`;
SVG_IC["J"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_J_bl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="52%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient><linearGradient id="dc_J_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><path d="M30.8 4.6C31.2 10.6 27.6 17.4 20.4 22.2L15.4 17.2C20.2 10.2 25.2 6.4 30.8 4.6Z" fill="url(#dc_J_bl)" stroke="#f8fafc" stroke-width="1.3" stroke-linejoin="round"/><path d="M29.4 6.2L18 18.6" fill="none" stroke="#64748b" stroke-width="1" stroke-linecap="round"/><path d="M29.6 6.4C26.4 9.6 22.8 13.6 19.2 17.4" fill="none" stroke="#ffffff" stroke-width="1.15" opacity="0.85" stroke-linecap="round"/><path d="M12.4 15.6L21.8 25" fill="none" stroke="url(#dc_J_gd)" stroke-width="3.2" stroke-linecap="round"/><path d="M15.8 21.6L7.4 30" fill="none" stroke="#5c2d0c" stroke-width="4.4" stroke-linecap="round"/><path d="M13.6 23.8L9.6 27.8" fill="none" stroke="#d97706" stroke-width="1.4" stroke-dasharray="1.8 1.6" stroke-linecap="round"/><circle cx="6.2" cy="31.2" r="2.2" fill="url(#dc_J_gd)" stroke="#fef9c3" stroke-width="0.8"/></svg>`;
SVG_IC["M"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_M_bl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="52%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#334155"/></linearGradient><linearGradient id="dc_M_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="55%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/></linearGradient></defs><path d="M6.8 31.8L24.8 7.8" fill="none" stroke="#451a03" stroke-width="4.8" stroke-linecap="round"/><path d="M6.8 31.8L24.8 7.8" fill="none" stroke="url(#dc_M_gd)" stroke-width="2.6" stroke-linecap="round"/><path d="M20.2 6.8C26 4.4 31.8 7.4 32.6 13.8C28.8 18.8 23.6 21.4 17.2 19.6C18.6 15.6 19.6 11.4 20.2 6.8Z" fill="url(#dc_M_bl)" stroke="#f8fafc" stroke-width="1.35" stroke-linejoin="round"/><path d="M27.4 7.4C30.4 9.2 31.6 12.2 30.8 14.8C28 17.6 24.4 19.2 20.2 18.4" fill="none" stroke="#ffffff" stroke-width="1.25" stroke-linecap="round" opacity="0.85"/><path d="M18.4 11.2L22.8 14.6" fill="none" stroke="url(#dc_M_gd)" stroke-width="2.4" stroke-linecap="round"/><circle cx="6.4" cy="32.2" r="2" fill="url(#dc_M_gd)" stroke="#fde68a" stroke-width="0.75"/></svg>`;
SVG_IC["O"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_O_br" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient><linearGradient id="dc_O_sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#451a03"/></linearGradient></defs><path d="M5.4 13.5L9.2 9.2H26.8L30.6 13.5L31.4 21.2C31.4 24.2 28.8 26.2 25.6 26.2H11.4C8.2 26.2 5.6 24.2 5.6 21.2Z" fill="url(#dc_O_br)" stroke="#fef9c3" stroke-width="1.4" stroke-linejoin="round"/><path d="M8.4 26.2V30.4H24.6V26.2" fill="none" stroke="url(#dc_O_sh)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><g fill="#1c1917" stroke="#fef08a" stroke-width="1.15"><circle cx="9.6" cy="18.2" r="2.4"/><circle cx="15.2" cy="18.2" r="2.4"/><circle cx="20.8" cy="18.2" r="2.4"/><circle cx="26.4" cy="18.2" r="2.4"/></g><g fill="#fef9c3" stroke="#92400e" stroke-width="0.65"><polygon points="9.6,7.2 11.4,11 7.8,11"/><polygon points="15.2,6.4 17,10.6 13.4,10.6"/><polygon points="20.8,6.4 22.6,10.6 19,10.6"/><polygon points="26.4,7.2 28.2,11 24.6,11"/></g><path d="M9.8 12.6H26.2" fill="none" stroke="#fffbeb" stroke-width="1" opacity="0.8" stroke-linecap="round"/></svg>`;
SVG_IC["Q"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_Q_bl" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#38bdf8"/><stop offset="52%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#ffffff"/></linearGradient><linearGradient id="dc_Q_vn" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fda4af"/><stop offset="55%" stop-color="#e11d48"/><stop offset="100%" stop-color="#881337"/></linearGradient></defs><path d="M5.6 30.4L26.8 9.2" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><path d="M5.6 30.4L26.8 9.2" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/><polygon points="32.6,3.4 21.8,7.4 25.2,10.8 28.6,14.2" fill="url(#dc_Q_bl)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/><path d="M31 5L24.2 11.8" fill="none" stroke="#38bdf8" stroke-width="1.2" stroke-linecap="round"/><path d="M4.6 31.4L7.4 22.8L13.2 28.6ZM9.6 26.4L11.6 20.2L15.8 24.4Z" fill="url(#dc_Q_vn)" stroke="#fecdd3" stroke-width="0.95" stroke-linejoin="round"/><circle class="ic-spark" cx="27.8" cy="14.6" r="1.35" fill="#7dd3fc"/></svg>`;
SVG_IC["R"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcArbalestA" x2=".65" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="33%" stop-color="#728298"/><stop offset="67%" stop-color="#313747"/><stop offset="100%" stop-color="#0b101c"/></linearGradient>
 <linearGradient id="dcArbalestB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffda99"/><stop offset="33%" stop-color="#c47a40"/><stop offset="67%" stop-color="#763920"/><stop offset="100%" stop-color="#28151a"/></linearGradient>
 <linearGradient id="dcArbalestC" x2=".65" y2="1"><stop offset="0%" stop-color="#fff1ce"/><stop offset="33%" stop-color="#fb4256"/><stop offset="67%" stop-color="#b30731"/><stop offset="100%" stop-color="#470825"/></linearGradient>
 <radialGradient id="dcArbalestHalo"><stop stop-color="#728298" stop-opacity=".76"/><stop offset="1" stop-color="#728298" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcArbalestHalo)"/>
 <g transform="rotate(28 18 18)"><path d="M15 4H21L22 31 15 33 13 30 16 20Z" fill="url(#dcArbalestB)" stroke="#ffcc80" stroke-width="1.3"/>
 <path d="M3 18L18 26 33 18" fill="none" stroke="#e7f4ff" stroke-width="1.3"/>
 <path d="M2 18Q4 5 18 9Q32 5 34 18L27 13 18 15 9 13Z" fill="url(#dcArbalestA)" stroke="#d0e9ff" stroke-width="1.3"/>
 <path d="M3 17L14 10 28 10 33 17 26 13 18 15 9 13Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M18 23V5" fill="none" stroke="#16192b" stroke-width="3"/>
 <path d="M18 23V5" fill="none" stroke="#eefaff" stroke-width="1.5"/>
 <path d="M14 9L18 1 22 9Z" fill="url(#dcArbalestA)" stroke="#fff" stroke-width="1.3"/>
 <path d="M14 18L18 21 22 18 22 25 18 23 14 25Z" fill="url(#dcArbalestC)" stroke="#ffc2bf" stroke-width="0.8"/>
 <path d="M5 13L9 10 14 10" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g>
</g></svg>`;
SVG_IC["U"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcRecurveA" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <linearGradient id="dcRecurveB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef9b0"/><stop offset="33%" stop-color="#2dd4bf"/><stop offset="67%" stop-color="#059669"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>
 <radialGradient id="dcRecurveHalo"><stop stop-color="#fbbf24" stop-opacity=".76"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcRecurveHalo)"/>
 <path d="M3 13Q10 6 21 10M11 27Q19 32 29 23" fill="none" stroke="#7efdfa" stroke-width="1"/>
 <g transform="rotate(-24 18 18)"><path d="M8 5L4 18 8 31" fill="none" stroke="#ffeed2" stroke-width="1"/>
 <path d="M5 3Q12 8 15 7Q23 8 19 18Q23 28 15 29Q8 28 5 33L9 26Q19 25 15 18Q19 10 9 10Z" fill="url(#dcRecurveA)" stroke="#fff1b0" stroke-width="1.3"/>
 <path d="M14 8Q22 12 17 18Q21 27 13 27L15 18Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M4 18H30" fill="none" stroke="#59ffd4" stroke-width="2.8"/>
 <path d="M4 18H30" fill="none" stroke="#fff" stroke-width="1.2999999999999998"/>
 <path d="M24 14L33 18 24 22 27 18Z" fill="url(#dcRecurveB)" stroke="#fff" stroke-width="1.3"/>
 <g transform="translate(29 17) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g></g>
</g></svg>`;
SVG_IC["V"] = `<svg viewBox="0 0 36 36"><defs><radialGradient id="dc_V_hd" cx="38%" cy="32%" r="68%"><stop offset="0%" stop-color="#f8fafc"/><stop offset="52%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></radialGradient><linearGradient id="dc_V_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/></linearGradient></defs><path d="M6.2 31.4L18.4 19.2" fill="none" stroke="#451a03" stroke-width="5.2" stroke-linecap="round"/><path d="M6.2 31.4L18.4 19.2" fill="none" stroke="url(#dc_V_gd)" stroke-width="2.8" stroke-linecap="round"/><g fill="#e2e8f0" stroke="#7dd3fc" stroke-width="0.9" stroke-linejoin="round"><polygon points="23.4,2.2 25.6,7.4 21.2,7.4"/><polygon points="33.8,12.6 28.6,14.8 28.6,10.4"/><polygon points="23.4,23 21.2,17.8 25.6,17.8"/><polygon points="13,12.6 18.2,10.4 18.2,14.8"/><polygon points="30.8,5.2 28.4,9.6 26.2,7.4"/><polygon points="16,5.2 20.4,7.4 18.2,9.6"/><polygon points="30.8,20 26.2,17.8 28.4,15.6"/></g><circle cx="23.4" cy="12.6" r="6.8" fill="url(#dc_V_hd)" stroke="#e2e8f0" stroke-width="1.35"/><polygon class="ic-pulse" points="23.4,9.2 26.2,12.6 23.4,16 20.6,12.6" fill="#38bdf8" stroke="#e0f2fe" stroke-width="0.8"/><circle cx="5.8" cy="31.8" r="2.1" fill="url(#dc_V_gd)" stroke="#fef08a" stroke-width="0.8"/></svg>`;
SVG_IC["X"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcSmithA" x2=".65" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="33%" stop-color="#728298"/><stop offset="67%" stop-color="#313747"/><stop offset="100%" stop-color="#0b101c"/></linearGradient>
 <linearGradient id="dcSmithB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffda99"/><stop offset="33%" stop-color="#c47a40"/><stop offset="67%" stop-color="#763920"/><stop offset="100%" stop-color="#28151a"/></linearGradient>
 <radialGradient id="dcSmithHalo"><stop stop-color="#728298" stop-opacity=".76"/><stop offset="1" stop-color="#728298" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcSmithHalo)"/>
 <g transform="rotate(30 18 18)"><path d="M15 10H21L20 33H16Z" fill="url(#dcSmithB)" stroke="#e3a571" stroke-width="1.3"/>
 <path d="M4 7L10 5 25 6 31 9V17L23 18 11 16 4 18Z" fill="url(#dcSmithA)" stroke="#d7e3ee" stroke-width="1.3"/>
 <path d="M5 14L29 12 31 17 23 18 12 16 5 18Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M6 8L10 7H24M10 6V15M25 8V16M17 20V30" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <ellipse cx="14" cy="11" rx="1.5" ry="1.5" fill="url(#dcSmithA)" stroke="#d1e1ec" stroke-width="1"/>
 <ellipse cx="21" cy="11" rx="1.5" ry="1.5" fill="url(#dcSmithA)" stroke="#d1e1ec" stroke-width="1"/></g><path d="M23 31L26 26 32 27 34 31Z" fill="url(#dcSmithA)" stroke="#c8ccde" stroke-width="1.3"/>
 <g transform="translate(28 23) scale(0.8)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(32 20) scale(0.45)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;
SVG_IC["Y"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dblSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="50%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#64748b"/></linearGradient><linearGradient id="dblGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><polygon points="5.2,4.4 10.2,5.6 25.4,20.8 22,24.2 6.8,9" fill="url(#dblSteel)" stroke="#e2e8f0" stroke-width="1.05" stroke-linejoin="round"/><polygon points="30.8,4.4 29.2,9 14,24.2 10.6,20.8 25.8,5.6" fill="url(#dblSteel)" stroke="#ffffff" stroke-width="1.05" stroke-linejoin="round"/><path d="M7.5 6.8L22.5 21.8" stroke="#64748b" stroke-width="0.9" stroke-linecap="round"/><path d="M28.5 6.8L13.5 21.8" stroke="#94a3b8" stroke-width="0.9" stroke-linecap="round"/><path d="M20.6 26L27.2 19.4" stroke="url(#dblGold)" stroke-width="2.6" stroke-linecap="round"/><path d="M15.4 26L8.8 19.4" stroke="url(#dblGold)" stroke-width="2.6" stroke-linecap="round"/><path d="M24.4 23.2L29.6 28.4" stroke="#581c87" stroke-width="2.8" stroke-linecap="round"/><path d="M11.6 23.2L6.4 28.4" stroke="#581c87" stroke-width="2.8" stroke-linecap="round"/><circle cx="30.2" cy="29" r="2" fill="url(#dblGold)" stroke="#fef9c3" stroke-width="0.7"/><circle cx="5.8" cy="29" r="2" fill="url(#dblGold)" stroke="#fef9c3" stroke-width="0.7"/><polygon class="ic-pulse" points="18,11.6 20.4,14.8 18,18 15.6,14.8" fill="#c084fc" stroke="#fef08a" stroke-width="0.9" stroke-linejoin="round"/><path class="ic-spark" d="M11.5 3.4Q18 1.6 24.5 3.4" fill="none" stroke="#e9d5ff" stroke-width="1.15" stroke-linecap="round"/></svg>`;
SVG_IC["Z"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true">
 <defs>
  <linearGradient id="dcPiercerBronze" x1=".28" y1="0" x2=".83" y2=".93"><stop offset="0%" stop-color="#ffe3a6"/><stop offset="26%" stop-color="#d9974d"/><stop offset="50%" stop-color="#874427"/><stop offset="78%" stop-color="#422824"/><stop offset="100%" stop-color="#dc9e59"/></linearGradient>
  <radialGradient id="dcPiercerShield" cx=".38" cy=".25" r=".78"><stop offset="0%" stop-color="#b3c4ce"/><stop offset="30%" stop-color="#5d7486"/><stop offset="62%" stop-color="#364555"/><stop offset="89%" stop-color="#121827"/><stop offset="100%" stop-color="#445667"/></radialGradient>
  <linearGradient id="dcPiercerSteel" x1=".18" y1=".04" x2=".67" y2=".98"><stop offset="0%" stop-color="#ffffff"/><stop offset="24%" stop-color="#94a3b8"/><stop offset="49%" stop-color="#ffffff"/><stop offset="70%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
  <radialGradient id="dcPiercerImpact" cx=".5" cy=".5" r=".5"><stop offset="0%" stop-color="#ffffff"/><stop offset="17%" stop-color="#fffbe6"/><stop offset="39%" stop-color="#ffc56b" stop-opacity=".84"/><stop offset="100%" stop-color="#f37621" stop-opacity="0"/></radialGradient>
 </defs>
 <g stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 6.1A13.3 13.3 0 0 0 16 31L19 26 16.6 22 18 17 13.6 13 15.1 10ZM15 5.1A13.3 13.3 0 0 1 30.6 13.7L25.2 14.1 23.9 16.7 18 17 14.8 13 16.4 10ZM31.2 16A13.3 13.3 0 0 1 18.2 31.3L20.4 26 18 22 18 17 24 18 26.4 15.9Z" fill="url(#dcPiercerBronze)" stroke="#bc8853" stroke-width=".9"/>
  <path d="M13.5 8.8A10.4 10.4 0 0 0 17.2 28.3L19 26 16.6 22 18 17 13.6 13 15.1 10ZM16.5 7.7A10.4 10.4 0 0 1 27.6 14L25.2 14.1 23.9 16.7 18 17 14.8 13 16.4 10ZM28.2 16A10.4 10.4 0 0 1 19.6 28.3L20.4 26 18 22 18 17 24 18 26.4 15.9Z" fill="url(#dcPiercerShield)" stroke="#56331d" stroke-width=".8"/>
  <path d="M12 6.1L15.1 10 13.6 13 18 17M31 16L26.4 15.9 24 18 18 17M18 22L20.4 26 18.2 31.3M7.6 18A10.4 10.4 0 0 1 13.5 8.8" fill="none" stroke="#ffdda1" stroke-width=".62"/>
  <path d="M6 19L10 18.2 11 16.3 17 18M18 17L23 21 25.5 21.2 28 25M23 21L22.4 24.4M14.6 13L10 12.2" fill="none" stroke="#161a25" stroke-width=".65"/>
  <path d="M4.3 11L2.2 5.8 7.4 8.8ZM10.8 5.7L6.2 3 11 2.5ZM30.8 11.2L31.9 6.6 34.5 9.8ZM31 23L34.3 19.5 33.6 24.8Z" class="ic-spark" fill="url(#dcPiercerBronze)" stroke="#ffce90" stroke-width=".57"/>
  <path d="M6.7 14A12 12 0 0 1 10.9 8.3M8.8 25.2A12 12 0 0 0 13.5 28.8M28.8 21L27.5 23.5M23.1 7.2L26.1 9" stroke="#ffd699" stroke-width=".53" fill="none"/>
  <g fill="url(#dcPiercerBronze)" stroke="#623721" stroke-width=".54">
   <circle cx="6.45" cy="15.6" r=".86"/><circle cx="10.4" cy="26.9" r=".86"/>
   <circle cx="27.5" cy="10.9" r=".86"/><circle cx="24.2" cy="28" r=".86"/>
  </g>
  <circle class="ic-pulse" cx="18" cy="17.8" r="8.5" fill="url(#dcPiercerImpact)"/>
  <path d="M18 14L20 17 28.5 19 20 19 18.5 21 16 18.9 8.8 16 16 16.5Z" fill="#fff7da"/>
  <g transform="translate(18 18) rotate(24)">
   <path d="M-1.5 8H1.5L1.2 14.5 2 16.2 0 17.8 -2 16.2 -1.2 14.5Z" fill="url(#dcPiercerSteel)" stroke="#202939" stroke-width=".94"/>
   <path d="M-1.4 9.2H1.4L1.1 14.5H-1.1Z" fill="#152231"/>
   <path d="M-1.4 11.2L1.2 10.3M-1.4 13.4L1.2 12.5" stroke="#abbaca" stroke-width=".65"/>
   <path d="M0 -18.3L2.9 4.9 1.9 8H-1.9L-2.9 4.9Z" fill="url(#dcPiercerSteel)" stroke="#263345" stroke-width=".9"/>
   <path d="M0 -18.3L2.9 4.9 0 2.3Z" fill="#354969"/>
   <path d="M0 -18.3L-2.9 4.9 -1.7 2.2Z" fill="#fff"/>
   <path d="M0 2.3L2.9 4.9 1.9 8H0Z" fill="#a9c8de"/>
   <path d="M0 2.3L-2.9 4.9 -1.9 8H0Z" fill="#455669"/>
   <path d="M0 -18.3L.8 -14.1 1.55 -5Z" fill="#c1d9ec"/>
   <path d="M0 -16.5V2.3L2.7 4.7M-.1 2.4L-2.7 4.7" stroke="#fff" fill="none" stroke-width=".61"/>
   <path d="M-6.9 5.5L-2 6.8 0 5.6 2 6.8 6.9 5.5 6.1 8 1.7 9 0 10 -1.7 9 -6.1 8Z" fill="url(#dcPiercerSteel)" stroke="#19253b" stroke-width=".92"/>
   <path d="M-6 6.2L-2 7.4 0 6.3 2 7.4 6 6.2" stroke="#f0fcff" stroke-width=".65" fill="none"/>
  </g>
 </g>
</svg>`;
SVG_IC["1"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcOrchardA" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffb594"/><stop offset="33%" stop-color="#ff393b"/><stop offset="67%" stop-color="#c30b24"/><stop offset="100%" stop-color="#790d23"/></radialGradient>
 <linearGradient id="dcOrchardB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef9b0"/><stop offset="33%" stop-color="#2dd4bf"/><stop offset="67%" stop-color="#059669"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>
 <radialGradient id="dcOrchardHalo"><stop stop-color="#ff393b" stop-opacity=".76"/><stop offset="1" stop-color="#ff393b" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcOrchardHalo)"/>
 <path d="M18 12C5 4 1 19 9 29Q13 34 18 31Q25 35 29 24C34 9 25 8 18 12Z" fill="url(#dcOrchardA)" stroke="#ffdbaf" stroke-width="1.3"/>
 <path d="M9 27Q23 32 29 15Q30 31 21 31L18 30 14 31Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M9 19Q9 14 14 14" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M15 13Q18 15 21 13M18 13Q18 6 14 4" fill="none" stroke="#693119" stroke-width="1.6"/>
 <path d="M18 9Q19 1 30 4Q27 12 18 9Z" fill="url(#dcOrchardB)" stroke="#b5ed82" stroke-width="1.3"/>
 <path d="M19 9L25 6" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <ellipse cx="10" cy="22" rx="1" ry="1" fill="#fff4ce"/>
</g></svg>`;
SVG_IC["2"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcLoafA" x2=".65" y2="1"><stop offset="0%" stop-color="#fff5bb"/><stop offset="50%" stop-color="#f5b740"/><stop offset="100%" stop-color="#9b490c"/></linearGradient>
 <radialGradient id="dcLoafB" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#fff1b3"/><stop offset="50%" stop-color="#e19541"/><stop offset="100%" stop-color="#a03f15"/></radialGradient>
 <radialGradient id="dcLoafHalo"><stop stop-color="#f5b740" stop-opacity=".76"/><stop offset="1" stop-color="#f5b740" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcLoafHalo)"/>
 <g transform="rotate(-31 18 18)"><path d="M18 5V31M15 9L14 3M21 9L22 3M18 9V2" fill="none" stroke="#ffdb7c" stroke-width="1"/>
 <g transform="translate(0 7)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 11)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 15)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 19)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/></g></g></g><g transform="rotate(33 18 18)"><path d="M18 5V31M15 9L14 3M21 9L22 3M18 9V2" fill="none" stroke="#ffdb7c" stroke-width="1"/>
 <g transform="translate(0 7)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 11)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 15)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 19)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcLoafA)" stroke="#ffde80" stroke-width="0.75"/></g></g></g><path d="M3 23C3 8 33 7 33 23C33 34 3 34 3 23Z" fill="url(#dcLoafB)" stroke="#ffe7a8" stroke-width="1.3"/>
 <path d="M4 24Q18 30 32 23C32 33 5 35 4 24" fill="#0f172a" fill-opacity=".4"/>
 <path d="M12 14L8 21M19 13L14 21M25 15L21 22" fill="none" stroke="#883a19" stroke-width="2.4"/>
 <path d="M13 14L9 21M20 13L16 20M26 15L23 21" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <ellipse cx="25" cy="24" rx="1" ry="1" fill="#fff7d6"/>
 <ellipse cx="28" cy="21" rx="0.7" ry="0.7" fill="#fff"/>
</g></svg>`;
SVG_IC["3"] = `<svg class="ic-sway" viewBox="0 0 36 36"><defs><linearGradient id="dc_3_lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#bbf7d0"/><stop offset="52%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/></linearGradient><linearGradient id="dc_3_gd" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><path d="M18 33.2V10.4M18 28L12.5 14M18 28L23.5 14" fill="none" stroke="#166534" stroke-width="2" stroke-linecap="round"/><g fill="url(#dc_3_lf)" stroke="#a7f3d0" stroke-width="1" stroke-linejoin="round"><path d="M18 14.5C11.2 13.4 8 8.4 9.4 3.8C14.8 4 18 8.2 18 14.5Z"/><path d="M18 14.5C24.8 13.4 28 8.4 26.6 3.8C21.2 4 18 8.2 18 14.5Z"/><path d="M17.6 24.4C10.8 24.2 7.2 19.8 7.8 15C13.4 15.2 16.8 18.8 17.6 24.4Z"/><path d="M18.4 24.4C25.2 24.2 28.8 19.8 28.2 15C22.6 15.2 19.2 18.8 18.4 24.4Z"/></g><rect x="13.2" y="27.8" width="9.6" height="3.6" rx="1.6" fill="url(#dc_3_gd)" stroke="#fffbeb" stroke-width="0.9"/><circle class="ic-spark" cx="18" cy="7.2" r="1.5" fill="#7dd3fc"/><circle class="ic-spark s2" cx="27.6" cy="11.2" r="1.2" fill="#fef08a"/></svg>`;
SVG_IC["4"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_4_jg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="52%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#64748b"/></linearGradient><linearGradient id="dc_4_bd" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#0284c7"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient></defs><path d="M24 10.6C29.6 11.4 30.8 18.4 26 21.8" fill="none" stroke="#bae6fd" stroke-width="2.5" stroke-linecap="round"/><path d="M13.6 5.4H22.4V9.8L26.8 16.2V29.8C26.8 31.8 25.2 33.2 23.2 33.2H12.8C10.8 33.2 9.2 31.8 9.2 29.8V16.2L13.6 9.8Z" fill="url(#dc_4_jg)" stroke="#f0f9ff" stroke-width="1.45" stroke-linejoin="round"/><rect x="9.6" y="18.2" width="16.8" height="4.4" fill="url(#dc_4_bd)" stroke="#bae6fd" stroke-width="0.7"/><rect x="12.6" y="2.4" width="10.8" height="3.6" rx="1.4" fill="url(#dc_4_bd)" stroke="#e0f2fe" stroke-width="0.95"/><path d="M12.6 16.8V29.2" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" opacity="0.88"/><polygon class="ic-pulse" points="18,18.9 19.8,20.4 18,21.9 16.2,20.4" fill="#fef08a"/></svg>`;
SVG_IC["5"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcElixirA" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#fffacc"/><stop offset="50%" stop-color="#6fb587"/><stop offset="100%" stop-color="#103b37"/></radialGradient>
 <linearGradient id="dcElixirB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffda99"/><stop offset="33%" stop-color="#c47a40"/><stop offset="67%" stop-color="#763920"/><stop offset="100%" stop-color="#28151a"/></linearGradient>
 <linearGradient id="dcElixirC" x2=".65" y2="1"><stop offset="0%" stop-color="#fff1ce"/><stop offset="33%" stop-color="#fb4256"/><stop offset="67%" stop-color="#b30731"/><stop offset="100%" stop-color="#470825"/></linearGradient>
 <radialGradient id="dcElixirHalo"><stop stop-color="#6fb587" stop-opacity=".76"/><stop offset="1" stop-color="#6fb587" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcElixirHalo)"/>
 <path d="M13 8H23V12C35 16 32 33 20 33H16C4 33 1 16 13 12Z" fill="url(#dcElixirA)" stroke="#cbffe2" stroke-width="1.3"/>
 <path d="M13 3H23L22 9H14Z" fill="url(#dcElixirB)" stroke="#ffe5b0" stroke-width="1.3"/>
 <path d="M12 9H24" fill="none" stroke="#caffeb" stroke-width="3"/>
 <path d="M7 18Q14 15 20 18T29 17Q33 32 18 32Q5 32 7 18" fill="#0f172a" fill-opacity=".4"/>
 <path d="M19 19Q11 21 10 15Q18 13 19 19Q19 13 24 14Q23 19 19 19M15 30Q10 31 10 26Q15 26 15 30" fill="#d2fc73"/>
 <ellipse cx="24" cy="18" rx="2" ry="2" fill="url(#dcElixirC)" stroke="#ffa295" stroke-width="1"/>
 <ellipse cx="21" cy="28" rx="2.4" ry="2.4" fill="url(#dcElixirC)" stroke="#ffa295" stroke-width="1"/>
 <ellipse cx="25" cy="26" rx="1.8" ry="1.8" fill="url(#dcElixirC)"/>
 <path d="M8 19Q18 21 28 19L27 25Q18 27 9 25Z" fill="#ffe0a3" stroke="#96522b" stroke-width="1.3"/>
 <path d="M13 22H16M20 22H23M18 22V24" fill="none" stroke="#78350f" stroke-width="1"/>
 <path d="M9 18L12 15M13 10H17M9 26L11 28" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
</g></svg>`;
SVG_IC["6"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_6_bx" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="52%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#0f172a"/></linearGradient><linearGradient id="dc_6_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient><linearGradient id="dc_6_cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bbf7d0"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs><path d="M12.6 10.2V7.2A3.2 3.2 0 0 1 15.8 4H20.2A3.2 3.2 0 0 1 23.4 7.2V10.2" fill="none" stroke="url(#dc_6_gd)" stroke-width="2.4" stroke-linecap="round"/><rect x="4.4" y="9.8" width="27.2" height="21.4" rx="3.8" fill="url(#dc_6_bx)" stroke="url(#dc_6_gd)" stroke-width="1.7"/><path d="M4.8 15.6H31.2" fill="none" stroke="url(#dc_6_gd)" stroke-width="1.35"/><path d="M6.4 11.4H29.6" fill="none" stroke="#bae6fd" stroke-width="1" opacity="0.55" stroke-linecap="round"/><circle cx="18" cy="22.8" r="6.6" fill="#06283d" stroke="#fde047" stroke-width="1.1"/><path class="ic-pulse" d="M18 18.2V27.4M13.4 22.8H22.6" fill="none" stroke="url(#dc_6_cr)" stroke-width="3.2" stroke-linecap="round"/><rect x="16" y="13.8" width="4" height="3.4" rx="0.9" fill="#fde047" stroke="#78350f" stroke-width="0.7"/></svg>`;
SVG_IC["7"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcMaelstromA" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#020617"/><stop offset="33%" stop-color="#071133"/><stop offset="67%" stop-color="#075985"/><stop offset="100%" stop-color="#22d3ee"/></radialGradient>
 <linearGradient id="dcMaelstromB" x2=".65" y2="1"><stop offset="0%" stop-color="#e0ffff"/><stop offset="33%" stop-color="#38bdf8"/><stop offset="67%" stop-color="#2552b5"/><stop offset="100%" stop-color="#111745"/></linearGradient>
 <linearGradient id="dcMaelstromC" x2=".65" y2="1"><stop offset="0%" stop-color="#ffda99"/><stop offset="33%" stop-color="#c47a40"/><stop offset="67%" stop-color="#763920"/><stop offset="100%" stop-color="#28151a"/></linearGradient>
 <radialGradient id="dcMaelstromHalo"><stop stop-color="#071133" stop-opacity=".76"/><stop offset="1" stop-color="#071133" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcMaelstromHalo)"/>
 <ellipse cx="18" cy="18" rx="15" ry="15" fill="url(#dcMaelstromA)" stroke="#a5f3fc" stroke-width="1.3"/>
 <ellipse cx="18" cy="18" rx="6" ry="6" fill="#03071e"/>
 <g transform="rotate(0 18 18)"><path d="M4 13Q15 -5 30 10C19 3 9 13 16 20Q9 18 11 10Z" fill="url(#dcMaelstromB)" stroke="#67e8f9" stroke-width="0.9"/>
 <path d="M9 10Q13 6 21 6Q11 8 12 14Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M7 11Q11 6 18 5" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><g transform="rotate(120 18 18)"><path d="M4 13Q15 -5 30 10C19 3 9 13 16 20Q9 18 11 10Z" fill="url(#dcMaelstromB)" stroke="#67e8f9" stroke-width="0.9"/>
 <path d="M9 10Q13 6 21 6Q11 8 12 14Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M7 11Q11 6 18 5" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><g transform="rotate(240 18 18)"><path d="M4 13Q15 -5 30 10C19 3 9 13 16 20Q9 18 11 10Z" fill="url(#dcMaelstromB)" stroke="#67e8f9" stroke-width="0.9"/>
 <path d="M9 10Q13 6 21 6Q11 8 12 14Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M7 11Q11 6 18 5" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M5 18L11 23 8 25ZM20 9L27 11 24 13ZM19 22L22 19 22 22Z" fill="url(#dcMaelstromC)" stroke="#fed7aa" stroke-width="0.8"/>
</g></svg>`;
SVG_IC["8"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_8_cp" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="48%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient><radialGradient id="dc_8_gr" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#f5d0fe"/><stop offset="50%" stop-color="#9333ea"/><stop offset="100%" stop-color="#3b0764"/></radialGradient><linearGradient id="dc_8_vn" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#065f46"/><stop offset="55%" stop-color="#34d399"/><stop offset="100%" stop-color="#bbf7d0"/></linearGradient></defs><path d="M9.4 7.8H26.6C26.2 15.2 22.8 19.8 18 19.8C13.2 19.8 9.8 15.2 9.4 7.8Z" fill="url(#dc_8_cp)" stroke="#fffbeb" stroke-width="1.35" stroke-linejoin="round"/><ellipse cx="18" cy="7.8" rx="8.6" ry="2.2" fill="#581c87" stroke="#fef08a" stroke-width="1"/><rect x="16.4" y="19.8" width="3.2" height="8.6" fill="url(#dc_8_cp)" stroke="#fef08a" stroke-width="0.7"/><path d="M11 31.4H25L23.2 28.4H12.8Z" fill="url(#dc_8_cp)" stroke="#fffbeb" stroke-width="0.95" stroke-linejoin="round"/><path class="ic-sway" d="M5.4 28.6C7.6 19.2 13.8 15 22 13C27 11.8 30.2 8.8 31.6 5.4" fill="none" stroke="url(#dc_8_vn)" stroke-width="2.5" stroke-linecap="round"/><path d="M12.4 10.6C8.8 8.4 5.4 10.6 6.8 14C9.2 15.2 11.6 13.8 12.4 10.6ZM24.2 8.8C26.6 5.6 30 6.8 29.8 10.2C27.4 12.2 25 11.2 24.2 8.8Z" fill="url(#dc_8_vn)" stroke="#dcfce7" stroke-width="0.85" stroke-linejoin="round"/><g class="ic-pulse" fill="url(#dc_8_gr)" stroke="#f5d0fe" stroke-width="0.75"><circle cx="24" cy="16.2" r="2.6"/><circle cx="28.4" cy="16.2" r="2.6"/><circle cx="26.2" cy="19.8" r="2.6"/><circle cx="23" cy="20" r="2.3"/><circle cx="25.8" cy="23.6" r="2.4"/></g><circle class="ic-spark" cx="12.8" cy="12.6" r="1.2" fill="#fef9c3"/></svg>`;
SVG_IC["9"] = `<svg class="ic-destroyer" viewBox="0 0 36 36"><defs><linearGradient id="desGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient><radialGradient id="desGlow" cx="50%" cy="52%" r="48%"><stop offset="0%" stop-color="#fffbeb" stop-opacity="1"/><stop offset="55%" stop-color="#fde047" stop-opacity="0.72"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></radialGradient></defs><circle cx="18" cy="18" r="13.5" fill="url(#desGlow)" opacity="0.58"/><g class="des-orbit"><polygon class="des-sh1" points="18,1.5 20.8,6.2 15.2,6.2" fill="#fde047" stroke="#fffbeb" stroke-width="0.6"/><polygon class="des-sh2" points="30.8,8 33.4,13 28.2,12" fill="#f59e0b" stroke="#fde047" stroke-width="0.6"/><polygon class="des-sh3" points="5.2,8 7.8,12 2.6,13" fill="#f59e0b" stroke="#fde047" stroke-width="0.6"/><polygon class="des-sh4" points="31.6,24.8 27.6,23.2 29.8,27.8" fill="#fde047" stroke="#78350f" stroke-width="0.6"/><polygon class="des-sh5" points="4.4,24.8 6.2,27.8 8.4,23.2" fill="#fde047" stroke="#78350f" stroke-width="0.6"/></g><g class="des-helm"><path d="M10.2 16.5C10.2 10.4 13.7 7.2 18 7.2s7.8 3.2 7.8 9.3v10.4l-4.7 3.5v-8.9h-6.2v8.9l-4.7-3.5V16.5z" fill="url(#desGold)" stroke="#fffbeb" stroke-width="1.15" stroke-linejoin="round"/><path d="M12.6 15.4h10.8v2.7h-4v8.4h-2.8v-8.4h-4z" fill="#451a03"/><path class="des-eye" d="M13.3 16.1h9.4v1.35h-4v6.7h-1.4v-6.7h-4z" fill="#fffbeb"/><path d="M11.4 12.2l2.6 1.8M24.6 12.2l-2.6 1.8M18 7.4v4.4" stroke="#fffbeb" stroke-width="0.9" stroke-linecap="round" opacity="0.88"/></g></svg>`;

// ===== 15 АНТИЧНО-МІФОЛОГІЧНИХ КАРТ АТАКИ (V62) =====
SVG_IC["α"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcHunterA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffda99"/><stop offset="33%" stop-color="#c47a40"/><stop offset="67%" stop-color="#763920"/><stop offset="100%" stop-color="#28151a"/></linearGradient>
 <radialGradient id="dcHunterB" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#eef5ff"/><stop offset="50%" stop-color="#9ab2ce"/><stop offset="100%" stop-color="#273248"/></radialGradient>
 <radialGradient id="dcHunterHalo"><stop stop-color="#c47a40" stop-opacity=".76"/><stop offset="1" stop-color="#c47a40" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcHunterHalo)"/>
 <g transform="rotate(12 18 18)"><path d="M18 31V21Q9 17 7 7M18 21Q27 17 29 7" fill="none" stroke="#fbc684" stroke-width="5"/>
 <path d="M18 31V21Q9 17 7 7M18 21Q27 17 29 7" fill="none" stroke="#8c4321" stroke-width="3.5"/>
 <path d="M16 20L20 22 20 31H17Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M7 7L18 12 29 7" fill="none" stroke="#482317" stroke-width="3.4"/>
 <path d="M7 7L18 12 29 7" fill="none" stroke="#e79b55" stroke-width="1.9"/>
 <path d="M13 11Q18 3 23 11Q23 19 14 15Z" fill="url(#dcHunterB)" stroke="#f1f5ff" stroke-width="1.3"/>
 <path d="M15 23L21 25M15 26L21 28M5 10L10 8M26 8L31 10" fill="none" stroke="#ffe2a2" stroke-width="1.5"/>
 <path d="M11 18Q5 20 6 29L10 26 9 25 12 24Z" fill="url(#dcHunterA)" stroke="#ffeac9" stroke-width="1.3"/>
 <path d="M16 10L18 9M9 21L7 26M21 19L25 16" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g>
</g></svg>`;
SVG_IC["β"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_be_wg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a7f3d0"/><stop offset="52%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/></linearGradient><linearGradient id="dc_be_cl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><path d="M4.8 12.2C9.6 5.6 18.2 4.2 24.4 7.8C19.6 9.2 17 11.4 15.8 13.8C12.2 12.6 8.4 12.4 4.8 12.2Z" fill="url(#dc_be_wg)" stroke="#a7f3d0" stroke-width="1.1" stroke-linejoin="round"/><path d="M4.2 19.6L11.8 15.2L9.2 22.8Z" fill="url(#dc_be_wg)" stroke="#6ee7b7" stroke-width="1" stroke-linejoin="round"/><path d="M7.6 16.2C12.8 9.8 23 9.2 32.4 17.8C26.4 18.8 21.4 21.6 18 29.2C15.6 24.2 12.4 20.6 7.6 16.2Z" fill="url(#dc_be_cl)" stroke="#fef9c3" stroke-width="1.35" stroke-linejoin="round"/><path d="M16.2 15.6C21.4 15.2 26.2 16 30.8 17.6C25.6 18.8 21.6 20.8 18.4 24.8" fill="#ffffff" fill-opacity="0.22"/><circle class="ic-pulse" cx="14.2" cy="14.8" r="1.75" fill="#064e3b" stroke="#6ee7b7" stroke-width="0.9"/><path class="ic-spark" d="M24.2 25.4L31.4 22.6M22.4 29.2L29.2 27.4" fill="none" stroke="#fde047" stroke-width="1.25" stroke-linecap="round"/></svg>`;
SVG_IC["γ"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_ga_st" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#cbd5e1"/><stop offset="52%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient><linearGradient id="dc_ga_wd" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#451a03"/><stop offset="55%" stop-color="#b45309"/><stop offset="100%" stop-color="#fde68a"/></linearGradient></defs><path d="M7.2 32L19.4 17" fill="none" stroke="#291509" stroke-width="5.2" stroke-linecap="round"/><path d="M7.2 32L19.4 17" fill="none" stroke="url(#dc_ga_wd)" stroke-width="2.8" stroke-linecap="round"/><g transform="rotate(-36 22 14)"><rect x="10.2" y="6.4" width="22.6" height="13.2" rx="2.4" fill="url(#dc_ga_st)" stroke="#e2e8f0" stroke-width="1.4"/><rect x="11.4" y="7.6" width="20.2" height="3.2" rx="1" fill="#ffffff" fill-opacity="0.24"/><path d="M14.2 6.4V19.6M28.8 6.4V19.6" fill="none" stroke="#d97706" stroke-width="1.7"/><path class="ic-pulse" d="M18.6 8.8L21.4 13L19.2 17.4M24.6 9.4L22.6 13.8L25 17" fill="none" stroke="#4ade80" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></g><circle cx="6.8" cy="32.4" r="2" fill="url(#dc_ga_wd)" stroke="#fde68a" stroke-width="0.75"/></svg>`;
SVG_IC["δ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcAmentumA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffda99"/><stop offset="33%" stop-color="#c47a40"/><stop offset="67%" stop-color="#763920"/><stop offset="100%" stop-color="#28151a"/></linearGradient>
 <linearGradient id="dcAmentumB" x2=".65" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="33%" stop-color="#728298"/><stop offset="67%" stop-color="#313747"/><stop offset="100%" stop-color="#0b101c"/></linearGradient>
 <radialGradient id="dcAmentumHalo"><stop stop-color="#c47a40" stop-opacity=".76"/><stop offset="1" stop-color="#c47a40" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcAmentumHalo)"/>
 <path d="M5 7Q18 16 31 7Q33 27 18 30Q3 27 5 7" fill="url(#dcAmentumA)" stroke="#f7c185" stroke-width="1.3"/>
 <path d="M9 13L16 25 20 15 24 22 27 13M9 16L26 16M12 21H23" fill="none" stroke="#eab575" stroke-width="1"/>
 <path d="M4 22L23 16" fill="none" stroke="#391a11" stroke-width="6"/>
 <path d="M4 22L23 16" fill="none" stroke="#cf8444" stroke-width="4.5"/>
 <path d="M19 11L33 12 25 23 24 18 20 20Z" fill="url(#dcAmentumB)" stroke="#ecf7ff" stroke-width="1.3"/>
 <path d="M19 16L33 12 25 22 24 18 20 20Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M21 14L30 13" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M12 16C9 25 19 36 22 26Q22 23 14 16" fill="none" stroke="#652b10" stroke-width="2.9"/>
 <path d="M12 16C9 25 19 36 22 26Q22 23 14 16" fill="none" stroke="#ffcb86" stroke-width="1.4"/>
</g></svg>`;
SVG_IC["ε"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_ep_bl" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#475569"/><stop offset="52%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#ffffff"/></linearGradient><linearGradient id="dc_ep_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="55%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/></linearGradient></defs><path d="M6.2 30.2L12.6 23.8" fill="none" stroke="#3b1606" stroke-width="4.6" stroke-linecap="round"/><path d="M6.2 30.2L12.6 23.8" fill="none" stroke="url(#dc_ep_gd)" stroke-width="2.4" stroke-linecap="round"/><path d="M10.4 20.6L15.4 25.6" fill="none" stroke="url(#dc_ep_gd)" stroke-width="2.8" stroke-linecap="round"/><path d="M12.6 22.4C15.2 13.4 21 7.2 31 4.4C29.8 12.6 26 18.8 19.2 22.8L17.4 20.2L15 22.6Z" fill="url(#dc_ep_bl)" stroke="#f8fafc" stroke-width="1.3" stroke-linejoin="round"/><path d="M15.4 19.6C18.4 13.8 22.8 9.4 28.4 6.6" fill="none" stroke="#4ade80" stroke-width="1.2" stroke-linecap="round" opacity="0.88"/><path d="M21 14.8L24.2 17.2" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/><circle cx="5.8" cy="30.6" r="1.9" fill="url(#dc_ep_gd)" stroke="#fef08a" stroke-width="0.7"/></svg>`;
SVG_IC["ζ"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_ze_bl" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#0369a1"/><stop offset="48%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#ffffff"/></linearGradient><linearGradient id="dc_ze_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="55%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient></defs><path d="M6.2 30.6L12.6 24.2" fill="none" stroke="#0c4a6e" stroke-width="4.8" stroke-linecap="round"/><path d="M6.2 30.6L12.6 24.2" fill="none" stroke="url(#dc_ze_gd)" stroke-width="2.4" stroke-linecap="round"/><polygon points="9.2,20 16,26.8 14,28.8 7.2,22" fill="url(#dc_ze_gd)" stroke="#e0f2fe" stroke-width="0.95" stroke-linejoin="round"/><path d="M12.6 22.6L28.6 3.6L32 5.2L26.8 14.2L29.4 16L22.8 21.6L24 23.6L15.4 25.4Z" fill="url(#dc_ze_bl)" stroke="#f0f9ff" stroke-width="1.3" stroke-linejoin="round"/><path d="M15.4 21L28.2 6" fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" opacity="0.95"/><circle cx="5.8" cy="31" r="2" fill="#7dd3fc" stroke="#ffffff" stroke-width="0.75"/><g class="ic-spark" stroke="#bae6fd" stroke-width="1.3" stroke-linecap="round"><path d="M7.5 10.5H12.5M10 8V13M26.5 22.5H31.5M29 20V25"/></g></svg>`;
SVG_IC["η"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_et_gd" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#b45309"/><stop offset="52%" stop-color="#facc15"/><stop offset="100%" stop-color="#fffbeb"/></linearGradient><radialGradient id="dc_et_gl" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.78"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></radialGradient><linearGradient id="dc_et_fl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#99f6e4"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs><circle class="ic-pulse" cx="27.2" cy="8.8" r="8.2" fill="url(#dc_et_gl)"/><path d="M5.4 30.6L27.4 8.6" fill="none" stroke="#78350f" stroke-width="4.2" stroke-linecap="round"/><path d="M5.4 30.6L27.4 8.6" fill="none" stroke="url(#dc_et_gd)" stroke-width="2.4" stroke-linecap="round"/><polygon points="33,3 21.4,6.8 25.2,10.8 29.2,14.6" fill="url(#dc_et_gd)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/><path d="M31.2 4.8L24.6 11.4" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round"/><path d="M4.4 31.6L7.2 22.8L13.2 28.8ZM9 27L11 20.6L15.4 25Z" fill="url(#dc_et_fl)" stroke="#e0f2fe" stroke-width="0.95" stroke-linejoin="round"/><g class="ic-spark" stroke="#fef08a" stroke-width="1.25" stroke-linecap="round"><path d="M27 1.6V4M32.4 9H34.8"/></g></svg>`;
SVG_IC["θ"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="moiBlade" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="52%" stop-color="#c084fc"/><stop offset="100%" stop-color="#4c1d95"/></linearGradient><linearGradient id="moiGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><polygon points="18,3.2 31.2,18 18,32.8 4.8,18" fill="none" stroke="#a855f7" stroke-width="1.2" stroke-dasharray="4 2.2" opacity="0.82"/><path d="M3.2 21.4C8.4 17.2 12.2 16.4 15.6 17.2M20.4 17.2C23.8 18 27.6 17 32.8 12.6" fill="none" stroke="url(#moiGold)" stroke-width="1.9" stroke-linecap="round"/><polygon points="9.2,6.4 12.6,6.4 22.8,22.8 20.2,24.4" fill="url(#moiBlade)" stroke="#faf5ff" stroke-width="1" stroke-linejoin="round"/><polygon points="26.8,6.4 23.4,6.4 13.2,22.8 15.8,24.4" fill="url(#moiBlade)" stroke="#faf5ff" stroke-width="1" stroke-linejoin="round"/><circle cx="11.4" cy="28.2" r="3.4" fill="#1e1b4b" stroke="url(#moiGold)" stroke-width="1.6"/><circle cx="24.6" cy="28.2" r="3.4" fill="#1e1b4b" stroke="url(#moiGold)" stroke-width="1.6"/><circle cx="18" cy="17.2" r="1.9" fill="#fde047" stroke="#4c1d95" stroke-width="0.7"/><polygon class="ic-pulse" points="18,12.4 19.3,15.9 22.8,17.2 19.3,18.5 18,22 16.7,18.5 13.2,17.2 16.7,15.9" fill="#fef08a" opacity="0.9"/><path d="M14.2 6.2L18 3L21.8 6.2" fill="none" stroke="#fde047" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/><circle class="ic-spark" cx="28.2" cy="14.2" r="1.15" fill="#fde047"/></svg>`;
SVG_IC["ι"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcScyllaA" x2=".65" y2="1"><stop offset="0%" stop-color="#e0ffff"/><stop offset="33%" stop-color="#38bdf8"/><stop offset="67%" stop-color="#2552b5"/><stop offset="100%" stop-color="#111745"/></linearGradient>
 <linearGradient id="dcScyllaB" x2=".65" y2="1"><stop offset="0%" stop-color="#b5ffe5"/><stop offset="50%" stop-color="#25878e"/><stop offset="100%" stop-color="#122342"/></linearGradient>
 <radialGradient id="dcScyllaHalo"><stop stop-color="#38bdf8" stop-opacity=".76"/><stop offset="1" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcScyllaHalo)"/>
 <g transform="translate(-11 6) rotate(-12 18 9)"><path d="M15 23C24 15 10 14 14 6L13 2 17 5 20 4 24 9 20 10 17 9C17 13 27 15 20 24Z" fill="url(#dcScyllaB)" stroke="#91efff" stroke-width="1.3"/>
 <path d="M18 10L19 13 20 10 22 12 23 9" fill="#fff"/>
 <ellipse cx="18" cy="7" rx="1" ry="1" fill="#fef08a"/>
 <path d="M15 9L16 12" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><g transform="translate(0 1) rotate(0 18 9)"><path d="M15 23C24 15 10 14 14 6L13 2 17 5 20 4 24 9 20 10 17 9C17 13 27 15 20 24Z" fill="url(#dcScyllaB)" stroke="#91efff" stroke-width="1.3"/>
 <path d="M18 10L19 13 20 10 22 12 23 9" fill="#fff"/>
 <ellipse cx="18" cy="7" rx="1" ry="1" fill="#fef08a"/>
 <path d="M15 9L16 12" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><g transform="translate(11 5) rotate(16 18 9)"><path d="M15 23C24 15 10 14 14 6L13 2 17 5 20 4 24 9 20 10 17 9C17 13 27 15 20 24Z" fill="url(#dcScyllaB)" stroke="#91efff" stroke-width="1.3"/>
 <path d="M18 10L19 13 20 10 22 12 23 9" fill="#fff"/>
 <ellipse cx="18" cy="7" rx="1" ry="1" fill="#fef08a"/>
 <path d="M15 9L16 12" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M3 21Q8 24 12 20Q18 25 25 20L33 20Q31 24 26 26L29 28 18 33 10 28 12 26Z" fill="url(#dcScyllaA)" stroke="#e0ffff" stroke-width="1.3"/>
 <path d="M8 24L27 25 16 28Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M7 23Q13 26 24 23M14 28H22" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <ellipse cx="4" cy="17" rx="1.3" ry="1.3" fill="#fff"/>
 <ellipse cx="30" cy="18" rx="1" ry="1" fill="#fff"/>
</g></svg>`;
SVG_IC["κ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true">
 <defs>
  <linearGradient id="dcSpartaSteel" x1="0" y1="0" x2=".7" y2="1"><stop offset="0%" stop-color="#384457"/><stop offset="27%" stop-color="#c2cddd"/><stop offset="43%" stop-color="#f5faff"/><stop offset="62%" stop-color="#8994a9"/><stop offset="100%" stop-color="#293044"/></linearGradient>
  <linearGradient id="dcSpartaBlood" x1=".2" x2=".74" y2="1"><stop offset="0%" stop-color="#ff6c70"/><stop offset="24%" stop-color="#d01a37"/><stop offset="50%" stop-color="#5e0827"/><stop offset="78%" stop-color="#2a0c1a"/><stop offset="100%" stop-color="#991b1b"/></linearGradient>
  <linearGradient id="dcSpartaBronze" x2=".1" y2="1"><stop offset="0%" stop-color="#fff1b7"/><stop offset="25%" stop-color="#e69c59"/><stop offset="49%" stop-color="#9b3e22"/><stop offset="77%" stop-color="#4b1820"/><stop offset="100%" stop-color="#d4643d"/></linearGradient>
  <radialGradient id="dcSpartaRage" cx=".42" cy=".45" r=".62"><stop offset="0%" stop-color="#ff9797"/><stop offset="43%" stop-color="#ef4444"/><stop offset="70%" stop-color="#cb0a2d"/><stop offset="100%" stop-color="#7f1d1d"/></radialGradient>
 </defs>
 <g stroke-linejoin="round" stroke-linecap="round">
  <path d="M1.8 26.4C1 14 10 2 30 2.9C16.2 5.7 11 11.6 7.5 19L10 17Z" fill="url(#dcSpartaRage)"/>
  <path d="M2.7 28.6Q6 19 14 14L10 21ZM4.6 16.7Q10.3 6 23.9 4Q9 5 4.6 16.7Z" fill="#ff8587"/>
  <path d="M10 33Q30 28.7 34 9Q33 20 27 25L30 24Q22 32.6 10 33Z" fill="url(#dcSpartaRage)"/>
  <path d="M18 31.2Q29 27.8 32.2 17" fill="none" stroke="#ff8876" stroke-width=".6"/>
  <path class="ic-spark" d="M4 10L9 3 7 8ZM13 4L19 1 16 4ZM26 32L31 28 30 31ZM31 14L35 8 34 13Z" fill="#ff4f48"/>
  <g transform="translate(18 18) rotate(43)">
   <path d="M-1.6 8H1.6L1.45 17.4 2.4 18.3 1.8 20.2 0 21.3 -1.8 20.2 -2.4 18.3 -1.45 17.4Z" fill="url(#dcSpartaBronze)" stroke="#5b1c1a" stroke-width=".85"/>
   <path d="M-1.6 10H1.6V17.4H-1.6Z" fill="#461220"/>
   <path d="M-1.3 12.4L1.3 11.4M-1.3 14.6L1.3 13.6M-1.3 16.8L1.3 15.8" stroke="#e1875e" stroke-width=".65"/>
   <path d="M0 -21.6L3.7 -13.3 3.4 1.8 2.25 1 3.6 5 2.4 4.2 3.3 8H-3.3L-2.4 4.2 -3.6 5 -2.25 1 -3.4 1.8 -3.7 -13.3Z" fill="url(#dcSpartaSteel)" stroke="#882337" stroke-width=".9"/>
   <path d="M0 -21.6L3.7 -13.3 3.4 1.8 2.25 1 3.6 5 2.4 4.2 3.3 8H0Z" fill="url(#dcSpartaBlood)"/>
   <path d="M0 -21.6L-3.7 -13.3 -3.4 1.8 -2.4 -.8 -2.5 -12.6Z" fill="#fff" opacity=".76"/>
   <path d="M0 -21.6L3.7 -13.3 3.4 1.8 2.4 -.8 2.5 -12.6Z" fill="#f53c55"/>
   <path d="M0 -18.4V5.7" stroke="#ffd5c6" stroke-width=".62"/>
   <path d="M-8.6 3.6L-4.8 6.5 -2.7 6.6 0 5 2.7 6.6 4.8 6.5 8.6 3.6 7 9.2 3.1 9.2 0 12.3 -3.1 9.2 -7 9.2Z" fill="url(#dcSpartaBronze)" stroke="#742526" stroke-width=".95"/>
   <path d="M-8.2 4.3L-6.2 8H-2.7L0 11.8 2.7 8H6.2L8.2 4.3 7 9.2H3.1L0 12.3 -3.1 9.2H-7Z" fill="#51131a"/>
   <path d="M-8.1 4.4L-5 6.9H-2.5M2.5 6.9H5L8.1 4.4M-1.6 18.6H1.6" fill="none" stroke="#ffcb8e" stroke-width=".72"/>
   <path d="M0 5L2.1 7.5 0 10.6 -2.1 7.5Z" fill="url(#dcSpartaRage)" stroke="#ffb468" stroke-width=".72"/>
  </g>
 </g>
</svg>`;
SVG_IC["λ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true">
 <defs>
  <linearGradient id="dcTyphonStone" x2=".3" y2="1"><stop offset="0%" stop-color="#595762"/><stop offset="30%" stop-color="#27272a"/><stop offset="67%" stop-color="#19191f"/><stop offset="100%" stop-color="#09090b"/></linearGradient>
  <linearGradient id="dcTyphonIron" x2="1" y2=".12"><stop offset="0%" stop-color="#201f29"/><stop offset="22%" stop-color="#9698a6"/><stop offset="44%" stop-color="#454450"/><stop offset="74%" stop-color="#13121b"/><stop offset="100%" stop-color="#663428"/></linearGradient>
  <linearGradient id="dcTyphonMagma" x2=".25" y2="1"><stop offset="0%" stop-color="#fff6aa"/><stop offset="26%" stop-color="#fde047"/><stop offset="62%" stop-color="#f97316"/><stop offset="100%" stop-color="#dc2626"/></linearGradient>
  <radialGradient id="dcTyphonFire" cx=".5" cy=".5" r=".5"><stop offset="0%" stop-color="#f97316" stop-opacity=".95"/><stop offset="45%" stop-color="#ea4112" stop-opacity=".67"/><stop offset="100%" stop-color="#dc2626" stop-opacity="0"/></radialGradient>
 </defs>
 <g stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="22" cy="14" rx="14" ry="14" fill="url(#dcTyphonFire)" opacity=".78"/>
  <g transform="translate(21.3 12.5) rotate(38)">
   <path d="M-1.9 4H1.9L1.35 21.8 2 23 1.7 25H-1.7L-2 23 -1.35 21.8Z" fill="url(#dcTyphonIron)" stroke="#b49b8c" stroke-width=".85"/>
   <path d="M-1.45 11H1.55V19.8H-1.45Z" fill="#261d21" opacity=".58"/>
   <path d="M-1.4 11H1.4M-1.4 13L1.4 13.8M-1.4 15.6L1.4 16.4M-1.4 18.2L1.4 19M-1.4 20H1.4M-1.6 22H1.6" fill="none" stroke="#e6a363" stroke-width=".59"/>
   <path d="M-3.6 4H3.6L2.5 8 0 10 -2.5 8Z" fill="url(#dcTyphonIron)" stroke="#18131a" stroke-width=".9"/>
   <path d="M-2.4 7L0 8.8 2.4 7" fill="none" stroke="#ff853b" stroke-width=".75"/>
   <path d="M-11 -4L-7.8 -7H11L13 -5V4L10 6.5H-10L-12 4V-2Z" fill="url(#dcTyphonStone)" stroke="#cb9b86" stroke-width=".9"/>
   <path d="M-11.6 -2.4L-7.8 -7H11L8.6 -3.8H-9Z" fill="#656371"/>
   <path d="M-8.7 -4.2L-6.8 -6.4H9.6L8.1 -4.2Z" fill="#3e3c48"/>
   <path d="M-12 -2L-9 -3.8 -8.8 4.7 -10 6.5 -12 4Z" fill="url(#dcTyphonIron)"/>
   <path d="M-9 4.7H8.5L10 6.5H-10Z" fill="#09090b"/>
   <path d="M8.6 -3.8L11 -7 13 -5V4L10 6.5 8.5 4.7Z" fill="url(#dcTyphonIron)"/>
   <path d="M9.8 -3L12 -5 12 3.4 10 5Z" fill="#29232c"/>
   <path d="M-11.6 -2.4L-9 -3.8H-4.8M-.6 -3.8H4.3M8.6 -3.8L11 -6.7M-8.9 -3.4V2.5" fill="none" stroke="#c0bacb" stroke-width=".51"/>
   <path d="M-5.5 -6.7L-3.4 -4 -4.7 -.9 -2.2 .2 -.6 .6 -2.3 4.8 -1.3 6.4M7.8 -6.8L5 -3.8 6 -.8 3.2 1.5 4 4.6" fill="none" stroke="url(#dcTyphonMagma)" stroke-width=".95"/>
   <path d="M-4.7 -.9L-7.5 1.3 -7 3.5M-.6 .6L1 -1.2 3.3 -1.8M6 -.8L9.5 .6 12 -1.3" fill="none" stroke="#ff6724" stroke-width=".8"/>
   <path d="M-3.4 -3.7L-4.6 -.9 -1.4 .3M5 -3.8L5.7 -1.7" fill="none" stroke="#fff3a6" stroke-width=".5"/>
  </g>
  <path d="M27 23C32 19 27.7 16 29.2 12.3Q30 16 31.5 15C34 12 28 8 31 4C31 10 36 10 34 17Q33 21 27 23" fill="#ff5a0c" opacity=".48"/>
  <g class="ic-pulse">
   <path d="M28 23C35 20 31 15 32 11Q34 14 34 17C36 11 31 10 30 5C28 11 33 12 31 17Q30 15 29 15Q32 18 28 23Z" fill="url(#dcTyphonMagma)" opacity=".94"/>
   <path d="M28 23Q33.5 18 32.5 15Q35 19 28 23" fill="#ffdf75"/>
  </g>
  <path class="ic-spark" d="M27 6L26 2 28 5ZM33 9L33 6 34 8Z" fill="#ff9952"/>
 </g>
</svg>`;
SVG_IC["μ"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_mu_lq" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb7185"/><stop offset="48%" stop-color="#e11d48"/><stop offset="100%" stop-color="#4c0519"/></linearGradient><linearGradient id="dc_mu_fg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#64748b"/></linearGradient></defs><path d="M14 4.4H22V9.2L28.2 21A9.2 9.2 0 0 1 20 33.4H16A9.2 9.2 0 0 1 7.8 21L14 9.2Z" fill="#2a0715" fill-opacity="0.78" stroke="#fda4af" stroke-width="1.5" stroke-linejoin="round"/><path d="M10.2 22C13.2 20 15.6 23.8 18 22C20.4 20.2 22.8 20.2 25.8 22A7.4 7.4 0 0 1 19.2 31.8H16.8A7.4 7.4 0 0 1 10.2 22Z" fill="url(#dc_mu_lq)" stroke="#fecdd3" stroke-width="0.8"/><rect x="13" y="2" width="10" height="3.2" rx="1.2" fill="#92400e" stroke="#fde047" stroke-width="0.85"/><polygon points="15.4,12.2 20.6,12.2 18,24.6" fill="url(#dc_mu_fg)" stroke="#ffffff" stroke-width="0.85" stroke-linejoin="round"/><path d="M18 13.4V22.8" fill="none" stroke="#a3e635" stroke-width="1" stroke-linecap="round"/><path class="ic-drip" d="M29.8 8.8C31.4 11.4 32.2 12.6 32.2 14A2.4 2.4 0 0 1 27.4 14C27.4 12.6 28.2 11.4 29.8 8.8Z" fill="#a3e635" stroke="#ecfccb" stroke-width="0.8"/><circle class="ic-bub" cx="14.8" cy="27.2" r="1.45" fill="#bef264"/><circle class="ic-bub b2" cx="21.4" cy="25.8" r="1.15" fill="#a3e635"/></svg>`;
SVG_IC["ν"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcJudgementA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#facc15"/><stop offset="67%" stop-color="#ea580c"/><stop offset="100%" stop-color="#b91c1c"/></linearGradient>
 <linearGradient id="dcJudgementB" x2=".65" y2="1"><stop offset="0%" stop-color="#fff1ce"/><stop offset="33%" stop-color="#fb4256"/><stop offset="67%" stop-color="#b30731"/><stop offset="100%" stop-color="#470825"/></linearGradient>
 <radialGradient id="dcJudgementHalo"><stop stop-color="#facc15" stop-opacity=".76"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcJudgementHalo)"/>
 <path d="M3 17L12 24 8 14 18 26 29 13 25 24 34 18 28 30 19 33 9 30Z" fill="url(#dcJudgementB)" stroke="#ffbc59" stroke-width="1.3"/>
 <path d="M10 2L15 8 18 2 21 10 26 3 23 18 20 17 18 30 12 13Z" fill="url(#dcJudgementA)" stroke="#ffca52" stroke-width="1.3"/>
 <path d="M18 28L22 12 24 9 23 18 20 18Z" fill="#0f172a" fill-opacity=".4"/>
 <g class="ic-pulse"><path d="M15 11L18 15 20 9 18 28Z" fill="#fff"/>
 <path d="M4 30L14 29 9 24M31 29L23 29 28 24" fill="none" stroke="#fff4ad" stroke-width="1.1"/></g><g transform="translate(5 9) scale(0.8)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(29 24) scale(0.65)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(24 30) scale(0.45)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;
SVG_IC["ξ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcOlympianA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <linearGradient id="dcOlympianB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <radialGradient id="dcOlympianHalo"><stop stop-color="#bae6fd" stop-opacity=".76"/><stop offset="1" stop-color="#bae6fd" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcOlympianHalo)"/>
 <path d="M2 15Q0 6 9 8Q13 0 21 6Q32 3 34 14L29 18H6Z" fill="url(#dcOlympianA)" stroke="#e1f3ff" stroke-width="1.3"/>
 <g class="ic-pulse"><g transform="translate(0 0)"><path d="M12 7L4 22H9L3 33 16 18H11L17 7Z" fill="url(#dcOlympianB)" stroke="#fffbb3" stroke-width="1.3"/></g><g transform="translate(7 0)"><path d="M12 7L4 22H9L3 33 16 18H11L17 7Z" fill="url(#dcOlympianB)" stroke="#fffbb3" stroke-width="1.3"/></g><g transform="translate(14 0)"><path d="M12 7L4 22H9L3 33 16 18H11L17 7Z" fill="url(#dcOlympianB)" stroke="#fffbb3" stroke-width="1.3"/></g></g><path d="M9 10L14 7 18 9 22 8 29 13 26 22 18 24 8 18Z" fill="url(#dcOlympianA)" stroke="#ffc44d" stroke-width="1.3"/>
 <path d="M10 16L20 20 28 15 25 22 17 23Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M15 9L13 15 16 17 19 10M19 18L23 11M23 19L27 13" fill="none" stroke="#52576a" stroke-width="1.4"/>
 <path d="M9 13L12 10M10 17L17 21" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
</g></svg>`;
SVG_IC["ω"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="chFlame" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#0e7490"/><stop offset="52%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#ecfeff"/></linearGradient><linearGradient id="chBronze" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="52%" stop-color="#ca8a04"/><stop offset="100%" stop-color="#422006"/></linearGradient></defs><path class="ic-pulse" d="M14.5 14.5C15.2 9.2 19.6 5.4 25.5 4.2C23.8 7.4 25 8.8 27.6 8.2C31.2 11.4 30.2 17.5 25 20.5C21.5 22.5 17 21 14.5 14.5Z" fill="url(#chFlame)" fill-opacity="0.38" stroke="#67e8f9" stroke-width="1" stroke-linejoin="round"/><path d="M9.5 20.5C10.5 16.5 13 14 16.2 12.8M18.2 22.6C15.4 24.4 13.4 27 12.5 29.8" fill="none" stroke="#22d3ee" stroke-width="1.2" stroke-linecap="round" opacity="0.82"/><path d="M6.2 29.8L22.5 13.5" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/><path d="M6.2 29.8L22.5 13.5" stroke="url(#chBronze)" stroke-width="2.1" stroke-linecap="round"/><polygon points="31.2,4.8 21.8,8.4 17.8,14.8 21.2,18.2 27.6,14.2" fill="#0c2a3a" stroke="url(#chBronze)" stroke-width="1.45" stroke-linejoin="round"/><path d="M28.2 7.8L20.8 15.2" stroke="#67e8f9" stroke-width="1.6" stroke-linecap="round"/><path d="M16.4 16.2L19.8 19.6" stroke="#fef08a" stroke-width="1.8" stroke-linecap="round"/><circle cx="5.8" cy="30.2" r="2" fill="url(#chBronze)" stroke="#fef9c3" stroke-width="0.8"/><circle cx="25.8" cy="25.6" r="6.2" fill="#18181b" stroke="url(#chBronze)" stroke-width="1.6"/><circle cx="25.8" cy="25.6" r="4.1" fill="#083344" stroke="#22d3ee" stroke-width="0.9"/><polygon class="ic-pulse" points="25.8,22.5 28.1,25.6 25.8,28.7 23.5,25.6" fill="#67e8f9" stroke="#ecfeff" stroke-width="0.65" stroke-linejoin="round"/><circle class="ic-float" cx="12.6" cy="9.4" r="1.35" fill="#a5f3fc"/></svg>`;
SVG_IC["0"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcMidasA" x2=".65" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient>
 <radialGradient id="dcMidasB" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#fef08a"/><stop offset="100%" stop-color="#f59e0b"/></radialGradient>
 <radialGradient id="dcMidasHalo"><stop stop-color="#f59e0b" stop-opacity=".76"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcMidasHalo)"/>
 <g transform="rotate(11 18 18)"><path d="M13 32C13 28 9 28 7 24L2.5 20Q.8 17 4 17Q6 17 9 20Q11 21 11 17L8 7Q8 4 10.6 5L15 14 14.4 3.8Q16 1 17.5 4L19 13 21 4.7Q23 2 24 5L22.8 15 27 9Q30 7.5 29.5 11L26 19Q25 26 22 28L22 32Q18 34 13 32Z" fill="url(#dcMidasA)" stroke="#fff0a2" stroke-width="1.3"/>
 <path d="M22 16L28 10 25 19Q24 26 21 27L21 31 15 32Q21 26 22 16M9 7L14 14 13 16M16 5L18 14 17 15M23 5L22 14 21 15" fill="#0f172a" fill-opacity=".4"/>
 <path d="M3 18Q5 18 8 21M9.5 6L11 10M16 4L16.5 9M22.5 5L21.5 10M28 10L26 13M13 18Q17 15 22 16" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M10 21Q14 22 14 26M15 28L20 27M11 11L12 10.5M16 10H17M21 11L22 11.4" fill="none" stroke="#98400b" stroke-width="0.85"/>
 <g class="ic-pulse"><ellipse cx="17.5" cy="21" rx="4.6" ry="4.6" fill="url(#dcMidasB)" stroke="#ffea69" stroke-width="1"/>
 <path d="M14 23L17.5 17 21 23ZM15 21H20" fill="none" stroke="#9c4107" stroke-width="1.1"/></g></g><g class="ic-drip"><path d="M6 5C6 7 2 11 6 11S6 7 6 5M32 14C32 16 28 20 32 20S32 16 32 14" fill="url(#dcMidasB)" stroke="#ffeb81" stroke-width="0.8"/></g><g transform="translate(25 5) scale(0.75)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;

// ===== 12 АНТИЧНО-МІФОЛОГІЧНИХ КАРТ ЗДОРОВ'Я (V63) =====
// 1. Ячмінь (π): золотистий колосок із вусами та смарагдовим акцентом
SVG_IC["π"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcGrainA" x2=".65" y2="1"><stop offset="0%" stop-color="#fff5bb"/><stop offset="50%" stop-color="#f5b740"/><stop offset="100%" stop-color="#9b490c"/></linearGradient>
 <linearGradient id="dcGrainB" x2=".65" y2="1"><stop offset="0%" stop-color="#e3ff98"/><stop offset="33%" stop-color="#77cd44"/><stop offset="67%" stop-color="#16835a"/><stop offset="100%" stop-color="#063932"/></linearGradient>
 <radialGradient id="dcGrainHalo"><stop stop-color="#f5b740" stop-opacity=".76"/><stop offset="1" stop-color="#f5b740" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcGrainHalo)"/>
 <g transform="rotate(-38 18 26)"><path d="M18 5V31M15 9L14 3M21 9L22 3M18 9V2" fill="none" stroke="#ffdb7c" stroke-width="1"/>
 <g transform="translate(0 7)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 11)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 15)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 19)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g></g><g transform="rotate(38 18 26)"><path d="M18 5V31M15 9L14 3M21 9L22 3M18 9V2" fill="none" stroke="#ffdb7c" stroke-width="1"/>
 <g transform="translate(0 7)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 11)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 15)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 19)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g></g><g transform="rotate(-20 18 26)"><path d="M18 5V31M15 9L14 3M21 9L22 3M18 9V2" fill="none" stroke="#ffdb7c" stroke-width="1"/>
 <g transform="translate(0 7)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 11)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 15)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 19)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g></g><g transform="rotate(20 18 26)"><path d="M18 5V31M15 9L14 3M21 9L22 3M18 9V2" fill="none" stroke="#ffdb7c" stroke-width="1"/>
 <g transform="translate(0 7)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 11)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 15)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 19)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g></g><g transform="rotate(0 18 26)"><path d="M18 5V31M15 9L14 3M21 9L22 3M18 9V2" fill="none" stroke="#ffdb7c" stroke-width="1"/>
 <g transform="translate(0 7)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 11)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 15)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g><g transform="translate(0 19)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 6Q13 5 14 0Q18 1 18 6Z" fill="url(#dcGrainA)" stroke="#ffde80" stroke-width="0.75"/></g></g></g><path d="M12 22L23 24 24 27 19 27 26 32 18 30 11 33 16 27 12 26Z" fill="url(#dcGrainB)" stroke="#b8fc90" stroke-width="1.3"/>
 <path d="M14 24L19 25" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
</g></svg>`;

// 2. Ромашка (ρ): біла польова квітка з жовтою серцевиною та листочками
SVG_IC["ρ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcDaisyA" x2=".65" y2="1"><stop offset="0%" stop-color="#fffef5"/><stop offset="50%" stop-color="#fff3d9"/><stop offset="100%" stop-color="#c8a88e"/></linearGradient>
 <radialGradient id="dcDaisyB" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#fff7bd"/><stop offset="50%" stop-color="#facb31"/><stop offset="100%" stop-color="#d46a09"/></radialGradient>
 <linearGradient id="dcDaisyC" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#92eeff"/><stop offset="67%" stop-color="#388cec"/><stop offset="100%" stop-color="#193062"/></linearGradient>
 <radialGradient id="dcDaisyHalo"><stop stop-color="#fff3d9" stop-opacity=".76"/><stop offset="1" stop-color="#fff3d9" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcDaisyHalo)"/>
 <g transform="translate(0 2) scale(1 .88)"><g transform="rotate(0 18 18)"><path d="M18 18C8 -2 28 -2 18 18Z" fill="url(#dcDaisyA)" stroke="#fff" stroke-width="0.95"/>
 <path d="M18 18L16 8 20 15Z" fill="#0f172a" fill-opacity=".4"/></g><g transform="rotate(32.72727272727273 18 18)"><path d="M18 18C8 -2 28 -2 18 18Z" fill="url(#dcDaisyA)" stroke="#fff" stroke-width="0.95"/>
 <path d="M18 18L16 8 20 15Z" fill="#0f172a" fill-opacity=".4"/></g><g transform="rotate(65.45454545454545 18 18)"><path d="M18 18C8 -2 28 -2 18 18Z" fill="url(#dcDaisyA)" stroke="#fff" stroke-width="0.95"/>
 <path d="M18 18L16 8 20 15Z" fill="#0f172a" fill-opacity=".4"/></g><g transform="rotate(98.18181818181819 18 18)"><path d="M18 18C8 -2 28 -2 18 18Z" fill="url(#dcDaisyA)" stroke="#fff" stroke-width="0.95"/>
 <path d="M18 18L16 8 20 15Z" fill="#0f172a" fill-opacity=".4"/></g><g transform="rotate(130.9090909090909 18 18)"><path d="M18 18C8 -2 28 -2 18 18Z" fill="url(#dcDaisyA)" stroke="#fff" stroke-width="0.95"/>
 <path d="M18 18L16 8 20 15Z" fill="#0f172a" fill-opacity=".4"/></g><g transform="rotate(163.63636363636363 18 18)"><path d="M18 18C8 -2 28 -2 18 18Z" fill="url(#dcDaisyA)" stroke="#fff" stroke-width="0.95"/>
 <path d="M18 18L16 8 20 15Z" fill="#0f172a" fill-opacity=".4"/></g><g transform="rotate(196.36363636363637 18 18)"><path d="M18 18C8 -2 28 -2 18 18Z" fill="url(#dcDaisyA)" stroke="#fff" stroke-width="0.95"/>
 <path d="M18 18L16 8 20 15Z" fill="#0f172a" fill-opacity=".4"/></g><g transform="rotate(229.0909090909091 18 18)"><path d="M18 18C8 -2 28 -2 18 18Z" fill="url(#dcDaisyA)" stroke="#fff" stroke-width="0.95"/>
 <path d="M18 18L16 8 20 15Z" fill="#0f172a" fill-opacity=".4"/></g><g transform="rotate(261.8181818181818 18 18)"><path d="M18 18C8 -2 28 -2 18 18Z" fill="url(#dcDaisyA)" stroke="#fff" stroke-width="0.95"/>
 <path d="M18 18L16 8 20 15Z" fill="#0f172a" fill-opacity=".4"/></g><g transform="rotate(294.54545454545456 18 18)"><path d="M18 18C8 -2 28 -2 18 18Z" fill="url(#dcDaisyA)" stroke="#fff" stroke-width="0.95"/>
 <path d="M18 18L16 8 20 15Z" fill="#0f172a" fill-opacity=".4"/></g><g transform="rotate(327.27272727272725 18 18)"><path d="M18 18C8 -2 28 -2 18 18Z" fill="url(#dcDaisyA)" stroke="#fff" stroke-width="0.95"/>
 <path d="M18 18L16 8 20 15Z" fill="#0f172a" fill-opacity=".4"/></g><ellipse cx="18" cy="18" rx="6" ry="6" fill="url(#dcDaisyB)" stroke="#fef3aa" stroke-width="1.3"/>
 <path d="M15 16L17 14M20 16H21M16 19H17" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><ellipse cx="8" cy="25" rx="2" ry="2" fill="url(#dcDaisyC)" stroke="#fff" stroke-width="1"/>
 <ellipse cx="28" cy="11" rx="1.5" ry="1.5" fill="url(#dcDaisyC)" stroke="#fff" stroke-width="1"/>
</g></svg>`;

// 3. Корінь Женьшеню (σ): гіллястий бежевий корінь із зеленим пагінцем угорі
SVG_IC["σ"] = `<svg class="ic-ginseng" viewBox="0 0 36 36"><defs><linearGradient id="ginG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f5e6cc"/><stop offset="55%" stop-color="#d6b48a"/><stop offset="100%" stop-color="#8c6239"/></linearGradient></defs><g class="hl-breathe"><path d="M16 11h4c2 3.5 2.4 7.5 1.4 11 1.6 3 4.2 5.2 6.8 6.4-2.8.8-5.4-.4-7.4-2.4-.5 2.6-.2 5 1 7.2-2.2-.8-3.6-2.8-3.8-5.6-1.2 2.4-2.8 4.6-5.2 5.8.6-2.4 1-4.8 1.8-7.2-2.2 1.2-4.6 1.6-7 1 2.6-1.8 4.8-4.2 6.4-7.2-.8-3-.2-6.2 2-9z" fill="url(#ginG)" stroke="#fef3c7" stroke-width="1" stroke-linejoin="round"/><path d="M15.6 15h4.8M15.4 18.6h5.2M16.2 22h3.6" stroke="#78350f" stroke-width=".85" stroke-linecap="round" opacity=".55"/></g><g class="hl-sprout"><path d="M18 11.2V5.8" stroke="#16a34a" stroke-width="1.8" stroke-linecap="round"/><path d="M18 8C14.2 7.5 11.6 5.2 11.4 2.4c3.4-.2 5.8 1.6 6.6 5.6zM18 7.6c3.8-.5 6.4-2.8 6.6-5.6-3.4-.2-5.8 1.6-6.6 5.6z" fill="#4ade80" stroke="#dcfce7" stroke-width=".8" stroke-linejoin="round"/></g></svg>`;

// 4. Ключ Джерела (τ): блакитний водяний ключ/водоворот зі сріблястим кільцем
SVG_IC["τ"] = `<svg class="ic-springkey" viewBox="0 0 36 36"><defs><radialGradient id="spW" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="48%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/></radialGradient></defs><circle cx="18" cy="18" r="14.5" fill="url(#spW)" fill-opacity=".28" stroke="#7dd3fc" stroke-width="1.1"/><g class="hl-vortex-spin" fill="none" stroke-linecap="round"><path d="M18 4.5A13.5 13.5 0 0 1 31 15.5M18 31.5A13.5 13.5 0 0 1 5 20.5" stroke="#38bdf8" stroke-width="2.4"/><path d="M18 8.2A9.8 9.8 0 0 1 27.6 17M18 27.8A9.8 9.8 0 0 1 8.4 19" stroke="#bae6fd" stroke-width="1.8"/></g><g class="hl-silver-ring"><circle cx="18" cy="14" r="5.6" fill="#0c4a6e" fill-opacity=".65" stroke="#f8fafc" stroke-width="2"/><circle cx="18" cy="14" r="2.4" fill="#7dd3fc"/><path d="M18 19.6V30.5M18 25.5h4M18 29h3" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/></g><circle class="ic-spark" cx="27.5" cy="9.5" r="1.4" fill="#ffffff"/></svg>`;

// 5. Крила Зефіра (υ): легке блакитне крило з повітряними вихорами
SVG_IC["υ"] = `<svg class="ic-zephyr" viewBox="0 0 36 36"><defs><linearGradient id="zepW" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#bae6fd"/><stop offset="100%" stop-color="#0284c7"/></linearGradient></defs><g class="hl-wind-flow" fill="none" stroke="#7dd3fc" stroke-width="1.5" stroke-linecap="round"><path d="M3.5 11.5c4.5-3 9-2.2 12 .2"/><path d="M4.5 26.5c5.5 2.4 11 1.6 16-2"/><path d="M23 30c3.6 1 7.2-.2 9.2-2.8"/></g><g class="hl-wing-flutter"><path d="M7 27C8 14 17 5.5 31.5 4.5c-2.6 5.2-6.2 8.2-10.5 9.6 3.8-.2 7.2.2 10 1.4-4 3.4-8.2 4.6-13 4.8 3 .6 5.6 1.4 8 2.6-4.8 3.2-11.2 4.8-19 4.1z" fill="url(#zepW)" stroke="#f0f9ff" stroke-width="1.15" stroke-linejoin="round"/><path d="M10.5 24c4.8-6.4 10.6-11.8 18-16.2" fill="none" stroke="#38bdf8" stroke-width="1.15" stroke-linecap="round" opacity=".8"/></g><circle class="ic-spark s2" cx="28" cy="11" r="1.2" fill="#e0f2fe"/></svg>`;

// 6. Дзеркало Нікти (φ): фіолетове овальне дзеркало в темній срібній оправі з місячним відблиском
SVG_IC["φ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcNyxA" x2=".65" y2="1"><stop offset="0%" stop-color="#a5b4fc"/><stop offset="33%" stop-color="#433872"/><stop offset="67%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#09090b"/></linearGradient>
 <radialGradient id="dcNyxB" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#bd95ff"/><stop offset="33%" stop-color="#61339b"/><stop offset="67%" stop-color="#23124b"/><stop offset="100%" stop-color="#080b24"/></radialGradient>
 <radialGradient id="dcNyxHalo"><stop stop-color="#433872" stop-opacity=".76"/><stop offset="1" stop-color="#433872" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcNyxHalo)"/>
 <path d="M12 14Q5 11 2 5Q1 15 5 18L2 16Q3 23 7 24L4 23Q5 30 13 31Z" fill="url(#dcNyxA)" stroke="#a5b4fc" stroke-width="1.3"/>
 <path d="M4 12L9 17M5 19L9 22" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M12 14Q5 11 2 5Q1 15 5 18L2 16Q3 23 7 24L4 23Q5 30 13 31Z" fill="url(#dcNyxA)" stroke="#a5b4fc" stroke-width="1.3"/>
 <path d="M4 12L9 17M5 19L9 22" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M13 4H23L29 11V23L18 33 7 23V11Z" fill="url(#dcNyxA)" stroke="#c4b5fd" stroke-width="1.3"/>
 <path d="M14 6H22L27 12V22L22 27H14L9 22V12Z" fill="url(#dcNyxB)" stroke="#8b86fe" stroke-width="1.3"/>
 <path d="M10 22L26 13 27 22 21 27H14Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M19 9Q11 17 22 18C12 25 7 10 19 9" fill="#ede9fe"/>
 <path d="M25 9L20 16 23 19 18 22 19 30M22 20L26 21" fill="none" stroke="#dbccff" stroke-width="1"/>
 <g class="ic-smoke"><path d="M14 26C10 21 28 25 23 16M12 23Q15 21 18 22" fill="none" stroke="#ae9aff" stroke-width="1.6"/></g><g transform="translate(21 11) scale(0.55)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g><g transform="translate(13 20) scale(0.45)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;

// 7. Іскра Гестії (χ): фіолетово-бурштинове вогнище у чаші з трьома язиками полум'я
SVG_IC["χ"] = `<svg class="ic-hestia" viewBox="0 0 36 36"><defs><linearGradient id="hesFl" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#7e22ce"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#fef08a"/></linearGradient><linearGradient id="hesBowl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c084fc"/><stop offset="55%" stop-color="#581c87"/><stop offset="100%" stop-color="#1e1b4b"/></linearGradient></defs><g class="hl-flame-dance"><path d="M11 22c-2.6-3.8-2-8.2 1.4-11.2-.2 2.6 1 4.2 2.2 4.6-1-4.6 1-8.8 3.4-12.2 2.4 3.4 4.4 7.6 3.4 12.2 1.2-.4 2.4-2 2.2-4.6 3.4 3 4 7.4 1.4 11.2z" fill="url(#hesFl)" stroke="#fde68a" stroke-width="1" stroke-linejoin="round"/><path d="M15.2 21.5c-.8-2.6.4-5.4 2.8-8.2 2.4 2.8 3.6 5.6 2.8 8.2z" fill="#fffbeb" opacity=".88"/></g><path d="M7.5 21.5h21c-1 5.4-4.8 8.5-10.5 8.5S8.5 26.9 7.5 21.5z" fill="url(#hesBowl)" stroke="#e9d5ff" stroke-width="1.3" stroke-linejoin="round"/><path d="M13 32.5h10l-1.5-2.5h-7z" fill="#7e22ce" stroke="#fde047" stroke-width=".8"/><circle class="ic-bub" cx="12" cy="7.5" r="1.15" fill="#fde047"/><circle class="ic-bub b2" cx="24" cy="8.5" r="1.05" fill="#fb923c"/></svg>`;

// 8. Квітка Персефони (ψ): темно-фіолетовий гранатовий цвіт із золотою тичинкою та листям підземелля
SVG_IC["ψ"] = `<svg class="ic-persephone" viewBox="0 0 36 36"><defs><linearGradient id="perP" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e879f9"/><stop offset="55%" stop-color="#7e22ce"/><stop offset="100%" stop-color="#3b0764"/></linearGradient></defs><path d="M6 27c5-2.5 8.5-1.5 12 2.5 3.5-4 7-5 12-2.5-3.5 5-8 6.5-12 6.5S9.5 32 6 27z" fill="#1e1b4b" stroke="#6ee7b7" stroke-width="1" stroke-linejoin="round"/><g class="hl-bud-pulse"><path d="M6 17c5.5.4 9.6 3.8 12 10.5-6.8 1.2-11.2-2.6-12-10.5zM30 17c-5.5.4-9.6 3.8-12 10.5 6.8 1.2 11.2-2.6 12-10.5z" fill="url(#perP)" stroke="#f5d0fe" stroke-width="1" stroke-linejoin="round"/><path d="M10.5 9c5.2 2 8 7.5 7.5 18.5-6.6-2.2-10-8.8-7.5-18.5zM25.5 9c-5.2 2-8 7.5-7.5 18.5 6.6-2.2 10-8.8 7.5-18.5z" fill="url(#perP)" stroke="#f5d0fe" stroke-width="1" stroke-linejoin="round"/><path d="M18 3.5c4.6 5.5 5.4 13.5 0 23.5-5.4-10-4.6-18 0-23.5z" fill="#a855f7" stroke="#fae8ff" stroke-width="1.1" stroke-linejoin="round"/></g><g class="hl-stamen"><line x1="18" y1="23" x2="18" y2="11" stroke="#fde047" stroke-width="1.4" stroke-linecap="round"/><circle cx="18" cy="10.2" r="2.2" fill="#fde047" stroke="#fffbeb" stroke-width=".7"/><circle cx="14.8" cy="13.2" r="1.2" fill="#facc15"/><circle cx="21.2" cy="13.2" r="1.2" fill="#facc15"/></g></svg>`;

// 9. Ехо Аркадії (Γ): фіолетова ліра/сопілка з концентричними звуковими хвилями
SVG_IC["Γ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcArcadiaA" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <linearGradient id="dcArcadiaB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef9b0"/><stop offset="33%" stop-color="#2dd4bf"/><stop offset="67%" stop-color="#059669"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>
 <radialGradient id="dcArcadiaHalo"><stop stop-color="#fbbf24" stop-opacity=".76"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcArcadiaHalo)"/>
 <path d="M2 29L9 19 17 23 23 16 34 29Z" fill="url(#dcArcadiaB)" stroke="#65dcd9" stroke-width="1.3"/>
 <path d="M7 6Q0 14 7 22M10 9Q5 14 10 19" fill="none" stroke="#5eead4" stroke-width="1.4"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M7 6Q0 14 7 22M10 9Q5 14 10 19" fill="none" stroke="#5eead4" stroke-width="1.4"/></g><path d="M14 12V24M18 12V25M22 12V24M11 11H25" fill="none" stroke="#fff5a7" stroke-width="1.2"/>
 <path d="M17 6Q7 0 9 16Q10 22 16 26L11 31H18V23Q11 20 13 9L17 10Z" fill="url(#dcArcadiaA)" stroke="#ffdf88" stroke-width="1.3"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M17 6Q7 0 9 16Q10 22 16 26L11 31H18V23Q11 20 13 9L17 10Z" fill="url(#dcArcadiaA)" stroke="#ffdf88" stroke-width="1.3"/></g><g transform="translate(18 10) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;

// 10. Жертовний Кубок (Δ): багряний кубок із краплею крові та гострими шипами по краях
SVG_IC["Δ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcClawCupA" x2=".65" y2="1"><stop offset="0%" stop-color="#969bad"/><stop offset="33%" stop-color="#454559"/><stop offset="67%" stop-color="#191928"/><stop offset="100%" stop-color="#080814"/></linearGradient>
 <linearGradient id="dcClawCupB" x2=".65" y2="1"><stop offset="0%" stop-color="#fff1ce"/><stop offset="33%" stop-color="#fb4256"/><stop offset="67%" stop-color="#b30731"/><stop offset="100%" stop-color="#470825"/></linearGradient>
 <linearGradient id="dcClawCupC" x2=".65" y2="1"><stop offset="0%" stop-color="#fff7dc"/><stop offset="50%" stop-color="#d9c0a0"/><stop offset="100%" stop-color="#846458"/></linearGradient>
 <radialGradient id="dcClawCupHalo"><stop stop-color="#454559" stop-opacity=".76"/><stop offset="1" stop-color="#454559" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcClawCupHalo)"/>
 <path d="M6 8H30Q28 21 20 23L21 29 27 32H9L15 29 16 23Q8 21 6 8Z" fill="url(#dcClawCupA)" stroke="#ffe2bf" stroke-width="1.3"/>
 <path d="M5 12L13 18 18 24 15 30 7 32 12 27 14 23 9 20Z" fill="url(#dcClawCupC)" stroke="#edd4ae" stroke-width="1"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M5 12L13 18 18 24 15 30 7 32 12 27 14 23 9 20Z" fill="url(#dcClawCupC)" stroke="#edd4ae" stroke-width="1"/></g><ellipse cx="18" cy="8" rx="12" ry="4" fill="url(#dcClawCupB)" stroke="#ffe6cd" stroke-width="1.4"/>
 <g class="ic-drip"><path d="M8 9Q15 11 27 9L25 16Q22 20 22 12H14L13 18Q10 20 10 13Z" fill="url(#dcClawCupB)" stroke="#ff4165" stroke-width="0.85"/></g><g transform="translate(18 20) scale(1.2)"><path d="M0 -4L3 0 0 4 -3 0Z" fill="url(#dcClawCupB)" stroke="#fff5d5" stroke-width="0.85"/>
 <path d="M-1 0L0 -2" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M11 7L16 6" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
</g></svg>`;

// 11. Кров Саламандри (Φ): червоно-оранжева саламандра кільцем навколо вогняного ядра
SVG_IC["Φ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcSalamanderA" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#facc15"/><stop offset="67%" stop-color="#ea580c"/><stop offset="100%" stop-color="#c51707"/></radialGradient>
 <linearGradient id="dcSalamanderB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#facc15"/><stop offset="67%" stop-color="#ea580c"/><stop offset="100%" stop-color="#b91c1c"/></linearGradient>
 <radialGradient id="dcSalamanderHalo"><stop stop-color="#facc15" stop-opacity=".76"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcSalamanderHalo)"/>
 <path d="M18 33Q2 30 5 12L10 18Q8 10 18 2Q19 11 24 14L26 7Q35 20 28 28Z" fill="url(#dcSalamanderB)" stroke="#ffae49" stroke-width="1.3"/>
 <path d="M18 8C16 13 4 25 17 31C34 29 23 14 18 8Z" fill="url(#dcSalamanderA)" stroke="#ffec7e" stroke-width="1.3"/>
 <path d="M18 32Q28 27 24 17Q34 29 18 32" fill="#0f172a" fill-opacity=".4"/>
 <path d="M20 12Q27 12 22 18L20 19C15 26 28 22 22 28C19 31 13 28 13 26Q18 30 21 26C8 25 19 17 19 16Z" fill="#55181b"/>
 <path d="M18 18L14 17 14 14M19 19L23 20 25 18M17 22L12 21 11 24M19 24L23 24 24 26" fill="none" stroke="#55181b" stroke-width="1.5"/>
 <path d="M10 20L13 14M21 14H22" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
</g></svg>`;

// ===== 5 НОВИХ СПЕЦКАРТ (V64) =====
// 1. Дзеркало Нарциса (Σ): витончене сріблясто-золоте дзеркало в орнаменті зі смарагдово-золотим відблиском
SVG_IC["Σ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcNarcissusA" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <linearGradient id="dcNarcissusB" x2=".65" y2="1"><stop offset="0%" stop-color="#e0faff"/><stop offset="50%" stop-color="#45cfe8"/><stop offset="100%" stop-color="#265392"/></linearGradient>
 <radialGradient id="dcNarcissusHalo"><stop stop-color="#fbbf24" stop-opacity=".76"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcNarcissusHalo)"/>
 <g transform="rotate(18 18 18)"><path d="M16 23H20L21 31 18 34 15 31Z" fill="url(#dcNarcissusA)" stroke="#fff6ae" stroke-width="1.3"/>
 <ellipse cx="18" cy="14" rx="11" ry="12" fill="url(#dcNarcissusA)" stroke="#fff4d6" stroke-width="1.3"/>
 <ellipse cx="18" cy="14" rx="8.8" ry="10" fill="url(#dcNarcissusB)" stroke="#874b14" stroke-width="1"/>
 <path d="M10 17Q17 22 26 16Q20 30 10 17" fill="#0f172a" fill-opacity=".4"/>
 <ellipse cx="18" cy="17" rx="7" ry="2" fill="none" stroke="#fff" stroke-width="0.9"/>
 <ellipse cx="18" cy="19" rx="5" ry="2" fill="none" stroke="#a5f3fc" stroke-width="0.8"/>
 <path d="M12 13Q13 8 17 7M17 27V30" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(0 -5)"><g transform="rotate(0 18 18)"><ellipse cx="18" cy="14.7" rx="1.75" ry="2.9" fill="#fffef6" stroke="#ffeca0" stroke-width="0.75"/></g><g transform="rotate(60 18 18)"><ellipse cx="18" cy="14.7" rx="1.75" ry="2.9" fill="#fffef6" stroke="#ffeca0" stroke-width="0.75"/></g><g transform="rotate(120 18 18)"><ellipse cx="18" cy="14.7" rx="1.75" ry="2.9" fill="#fffef6" stroke="#ffeca0" stroke-width="0.75"/></g><g transform="rotate(180 18 18)"><ellipse cx="18" cy="14.7" rx="1.75" ry="2.9" fill="#fffef6" stroke="#ffeca0" stroke-width="0.75"/></g><g transform="rotate(240 18 18)"><ellipse cx="18" cy="14.7" rx="1.75" ry="2.9" fill="#fffef6" stroke="#ffeca0" stroke-width="0.75"/></g><g transform="rotate(300 18 18)"><ellipse cx="18" cy="14.7" rx="1.75" ry="2.9" fill="#fffef6" stroke="#ffeca0" stroke-width="0.75"/></g><ellipse cx="18" cy="18" rx="2.3" ry="2.3" fill="url(#dcNarcissusA)" stroke="#fff" stroke-width="1"/></g><g transform="translate(25 6) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g></g>
</g></svg>`;

// 2. Кайдани Кроноса (Θ): два перехрещені сталево-блакитні ланцюги з крижаним пісочним годинником у центрі
SVG_IC["Θ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcEpochA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffda99"/><stop offset="33%" stop-color="#c47a40"/><stop offset="67%" stop-color="#763920"/><stop offset="100%" stop-color="#28151a"/></linearGradient>
 <linearGradient id="dcEpochB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <linearGradient id="dcEpochC" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <radialGradient id="dcEpochHalo"><stop stop-color="#c47a40" stop-opacity=".76"/><stop offset="1" stop-color="#c47a40" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcEpochHalo)"/>
 <path d="M9 6H27Q26 13 20 18Q26 22 27 30H9Q10 22 16 18Q10 13 9 6" fill="url(#dcEpochB)" stroke="#fff2d2" stroke-width="1.3"/>
 <path d="M18 6H26L19 18 26 30H18Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M12 10H24L18 17ZM11 29L18 23 25 29Z" fill="url(#dcEpochC)"/>
 <path d="M15 6L19 10 16 12 21 15M18 20V24" fill="none" stroke="#311a13" stroke-width="1"/>
 <path d="M7 3H29V7H7ZM7 29H29V33H7Z" fill="url(#dcEpochA)" stroke="#f9c281" stroke-width="1.3"/>
 <g transform="translate(8 22) rotate(-30)"><ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="#1d1314" stroke-width="3.8"/>
 <ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="url(#dcEpochA)" stroke-width="2.4"/>
 <path d="M-4 -1Q-3 -3 0 -3" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><g transform="translate(18 18) rotate(-22)"><ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="#1d1314" stroke-width="3.8"/>
 <ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="url(#dcEpochA)" stroke-width="2.4"/>
 <path d="M-4 -1Q-3 -3 0 -3" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><g transform="translate(28 14) rotate(-30)"><ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="#1d1314" stroke-width="3.8"/>
 <ellipse cx="0" cy="0" rx="5" ry="3" fill="none" stroke="url(#dcEpochA)" stroke-width="2.4"/>
 <path d="M-4 -1Q-3 -3 0 -3" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M11 21L15 19M21 17L25 15" fill="none" stroke="#e39b56" stroke-width="2.3"/>
 <path d="M9 4H17M11 8L13 12" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
</g></svg>`;

// 3. Нить Аріадни (Λ) — котушка з варіанта «Б · Фарби».
SVG_IC["Λ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcAriadneGlow"><stop stop-color="#ff5983" stop-opacity=".85"/><stop offset="1" stop-color="#ff5983" stop-opacity="0"/></radialGradient>
 <linearGradient id="dcAriadneWood" x2=".84" y2="1"><stop stop-color="#ffe6af"/><stop offset=".34" stop-color="#d99055"/><stop offset=".78" stop-color="#783425"/><stop offset="1" stop-color="#b56432"/></linearGradient>
 <linearGradient id="dcAriadneSilk" x2=".84" y2="1"><stop stop-color="#ffdac1"/><stop offset=".34" stop-color="#ed5250"/><stop offset=".78" stop-color="#810f39"/><stop offset="1" stop-color="#be3354"/></linearGradient>
 <linearGradient id="dcAriadneGold" x2=".84" y2="1"><stop stop-color="#fff6ca"/><stop offset=".34" stop-color="#e5ad54"/><stop offset=".78" stop-color="#975026"/><stop offset="1" stop-color="#f6cc78"/></linearGradient>
</defs>
<g transform="translate(-1 -1) scale(.38)" stroke-linecap="round" stroke-linejoin="round">
 <circle class="ic-pulse" cx="50" cy="50" r="47" fill="url(#dcAriadneGlow)"/>
 <g opacity=".42">
  <path fill="#fff" d="M16 31L18 37 23 39 18 41 16 47 14 41 9 39 14 37Z"/>
  <path fill="#fff9e5" d="M73 7L75 13 80 15 75 17 73 23 71 17 66 15 71 13Z"/>
  <path fill="#ff5983" d="M82 63L84 69 89 71 84 73 82 79 80 73 75 71 80 69Z"/>
 </g>
 <g transform="translate(50 47) rotate(34)">
  <ellipse cy="29" rx="24" ry="7" fill="url(#dcAriadneWood)"/>
  <path d="M-19 -28H19V27Q0 32 -19 27Z" fill="url(#dcAriadneSilk)" stroke="#50132d" stroke-width="2"/>
  <path d="M-18 -18L18 -11M-18 -5L18 2M-18 8L18 15M-18 21L15 27" fill="none" stroke="#7a1436" stroke-width="3"/>
  <path d="M-17 -20L17 -13M-17 -7L17 0M-17 6L17 13M-17 19L15 25" fill="none" stroke="#ffada3" stroke-width="2" opacity=".83"/>
  <path d="M-19 21V28Q0 34 19 28V24L15 28H-15V20Z" fill="url(#dcAriadneGold)"/>
  <ellipse cy="-28" rx="24" ry="8" fill="url(#dcAriadneWood)"/>
  <ellipse cy="-28" rx="10" ry="4.4" fill="#54202a"/>
  <path d="M-8 -30L-5 -25" stroke="#e9975e" stroke-width="2" fill="none"/>
 </g>
 <path d="M78 71C68 68 58 60 66 50C76 39 84 48 77 60Q70 73 51 72" fill="none" stroke="url(#dcAriadneWood)" stroke-width="3.5"/>
 <path d="M78 71L89 76" fill="none" stroke="#f4bc69" stroke-width="3"/>
 <path d="M13 81Q33 109 79 84Q96 77 85 64" fill="none" stroke="#ff5983" stroke-width="2"/>
</g></svg>`;

// 4. Скипетр Аїда (Ψ): чорний обсидіановий скіпетр із двозубцем та палаючим фіолетово-червоним каменем
SVG_IC["Ψ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcBidentA" x2=".65" y2="1"><stop offset="0%" stop-color="#969bad"/><stop offset="33%" stop-color="#454559"/><stop offset="67%" stop-color="#191928"/><stop offset="100%" stop-color="#080814"/></linearGradient>
 <linearGradient id="dcBidentB" x2=".65" y2="1"><stop offset="0%" stop-color="#f5eaff"/><stop offset="33%" stop-color="#c084fc"/><stop offset="67%" stop-color="#7128ac"/><stop offset="100%" stop-color="#280740"/></linearGradient>
 <linearGradient id="dcBidentC" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#92eeff"/><stop offset="67%" stop-color="#388cec"/><stop offset="100%" stop-color="#193062"/></linearGradient>
 <radialGradient id="dcBidentHalo"><stop stop-color="#454559" stop-opacity=".76"/><stop offset="1" stop-color="#454559" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcBidentHalo)"/>
 <path d="M18 32V16" fill="none" stroke="#b283f0" stroke-width="5"/>
 <path d="M18 32V16" fill="none" stroke="#202135" stroke-width="3.5"/>
 <path d="M7 2L14 10 11 9 14 15 18 18 18 23 8 17Z" fill="url(#dcBidentA)" stroke="#c7bcff" stroke-width="1.3"/>
 <path d="M9 8L10 15 15 19" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M7 2L14 10 11 9 14 15 18 18 18 23 8 17Z" fill="url(#dcBidentA)" stroke="#c7bcff" stroke-width="1.3"/>
 <path d="M9 8L10 15 15 19" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><g class="ic-pulse"><g transform="translate(18 11) scale(1.7)"><path d="M0 -4L3 0 0 4 -3 0Z" fill="url(#dcBidentB)" stroke="#fff5d5" stroke-width="0.85"/>
 <path d="M-1 0L0 -2" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M15 11L18 5 18 14Z" fill="url(#dcBidentC)"/></g><path d="M14 23H22M16 27H20" fill="none" stroke="#cfbcff" stroke-width="1.6"/>
</g></svg>`;

// 5. Колесо Фортуни (Π): золоте колесо з 8 секторами, рунами та стрілкою-покажчиком угорі
SVG_IC["Π"] = `<svg class="ic-fortune" viewBox="0 0 36 36"><defs><linearGradient id="fwGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><g class="sp-wheel-rock"><circle cx="18" cy="19.2" r="13.2" fill="#1c1917" stroke="url(#fwGold)" stroke-width="2.6"/><circle class="sp-wheel-runes" cx="18" cy="19.2" r="10.3" fill="none" stroke="#fde047" stroke-width="1.1" stroke-dasharray="2.4 2.1"/><g stroke="url(#fwGold)" stroke-width="1.35"><line x1="18" y1="6.4" x2="18" y2="32"/><line x1="5.2" y1="19.2" x2="30.8" y2="19.2"/><line x1="9" y1="10.2" x2="27" y2="28.2"/><line x1="27" y1="10.2" x2="9" y2="28.2"/></g><path d="M18 19.2L13.6 8.2A12 12 0 0 1 22.4 8.2Z" fill="#facc15" fill-opacity=".28"/><circle cx="18" cy="19.2" r="3.4" fill="url(#fwGold)" stroke="#fffbeb" stroke-width="1"/></g><polygon points="18,8.4 15,2.2 21,2.2" fill="#fef08a" stroke="#92400e" stroke-width="0.85" stroke-linejoin="round"/></svg>`;

// 12. Дерево Життя (Ω): могутнє золоте дерево з розлогою кроною та сяючим корінням
SVG_IC["Ω"] = `<svg class="ic-lifetree" viewBox="0 0 36 36"><defs><radialGradient id="ltGlow" cx="50%" cy="46%" r="52%"><stop offset="0%" stop-color="#fffbeb" stop-opacity=".95"/><stop offset="52%" stop-color="#facc15" stop-opacity=".55"/><stop offset="100%" stop-color="#d97706" stop-opacity="0"/></radialGradient><linearGradient id="ltWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#eab308"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><circle class="hl-tree-glow" cx="18" cy="17" r="16" fill="url(#ltGlow)"/><g class="hl-tree-crown"><circle cx="18" cy="11.5" r="6.8" fill="#facc15" fill-opacity=".35" stroke="#fef08a" stroke-width="1.1"/><circle cx="11.5" cy="14.5" r="5" fill="#eab308" fill-opacity=".35" stroke="#fde047" stroke-width="1"/><circle cx="24.5" cy="14.5" r="5" fill="#eab308" fill-opacity=".35" stroke="#fde047" stroke-width="1"/></g><path d="M18 28V11M18 17l-5.5-3.8M18 16.5l5.5-3.5M18 13.5l-3-3.5M18 13.5l3-3.5" fill="none" stroke="url(#ltWood)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path class="hl-tree-roots" d="M18 26.5c-2.5 2.4-6.2 4.2-10.5 4.8M18 26.5c-1.4 3-3 5.2-5 6.8M18 26.5c2.5 2.4 6.2 4.2 10.5 4.8M18 26.5c1.4 3 3 5.2 5 6.8" fill="none" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/><circle class="ic-spark" cx="10.5" cy="8.5" r="1.25" fill="#fffbeb"/><circle class="ic-spark s2" cx="26" cy="9" r="1.25" fill="#fffbeb"/><circle class="ic-spark s3" cx="18" cy="5.5" r="1.35" fill="#fef08a"/></svg>`;

// ===== 3 НОВІ КАРТИ (V90): Тінь Гермеса (Ξ), Пісня Сирен (Υ), Паща Цербера (Χ) =====
// 1. Тінь Гермеса (Ξ): крилата сандалія та примарний кинджал у фіолетово-багряному димі з золотими іскрами швидкості
SVG_IC["Ξ"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcCaduceusA" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <linearGradient id="dcCaduceusB" x2=".65" y2="1"><stop offset="0%" stop-color="#f5eaff"/><stop offset="33%" stop-color="#c084fc"/><stop offset="67%" stop-color="#7128ac"/><stop offset="100%" stop-color="#280740"/></linearGradient>
 <radialGradient id="dcCaduceusHalo"><stop stop-color="#bae6fd" stop-opacity=".76"/><stop offset="1" stop-color="#bae6fd" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcCaduceusHalo)"/>
 <g class="ic-smoke"><path d="M4 29C23 23 4 15 19 9M31 29C21 20 36 14 27 8" fill="none" stroke="#c7afff" stroke-width="2.5"/></g><path d="M18 13L3 4 5 10 11 14 5 13 9 18 18 17Z" fill="url(#dcCaduceusA)" stroke="#f4faff" stroke-width="1.3"/>
 <path d="M5 9L18 14 18 17 11 15Z" fill="#0f172a" fill-opacity=".4"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M18 13L3 4 5 10 11 14 5 13 9 18 18 17Z" fill="url(#dcCaduceusA)" stroke="#f4faff" stroke-width="1.3"/>
 <path d="M5 9L18 14 18 17 11 15Z" fill="#0f172a" fill-opacity=".4"/></g><path d="M18 5V32" fill="none" stroke="#683691" stroke-width="3.5"/>
 <path d="M18 5V32" fill="none" stroke="#f5ecff" stroke-width="2"/>
 <path d="M12 14C3 22 30 22 20 30" fill="none" stroke="#553487" stroke-width="3.3"/>
 <path d="M12 14C3 22 30 22 20 30" fill="none" stroke="#c7baff" stroke-width="1.7999999999999998"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M12 14C3 22 30 22 20 30" fill="none" stroke="#553487" stroke-width="3.3"/>
 <path d="M12 14C3 22 30 22 20 30" fill="none" stroke="#c7baff" stroke-width="1.7999999999999998"/></g><g transform="translate(18 7) scale(1.25)"><path d="M0 -4L3 0 0 4 -3 0Z" fill="url(#dcCaduceusB)" stroke="#fff5d5" stroke-width="0.85"/>
 <path d="M-1 0L0 -2" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><g transform="translate(8 24) scale(0.75)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;

// 2. Пісня Сирен (Υ): антична ліра з морських мушель і золота з бірюзово-фіолетовими звуковими хвилями
SVG_IC["Υ"] = `<svg viewBox="0 0 36 36"><defs><radialGradient id="dc_srn_au" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.48"/><stop offset="60%" stop-color="#9333ea" stop-opacity="0.28"/><stop offset="100%" stop-color="#0f172a" stop-opacity="0"/></radialGradient><linearGradient id="dc_srn_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#78350f"/></linearGradient><linearGradient id="dc_srn_sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ccfbf1"/><stop offset="52%" stop-color="#14b8a6"/><stop offset="100%" stop-color="#3b0764"/></linearGradient></defs><circle cx="18" cy="18" r="15.8" fill="url(#dc_srn_au)"/><g class="ic-pulse" fill="none" stroke-linecap="round"><path d="M5.4 11.4A14 14 0 0 0 5.4 24.6M30.6 11.4A14 14 0 0 1 30.6 24.6" stroke="#2dd4bf" stroke-width="1.6"/><path d="M2.6 13.8A16.5 16.5 0 0 0 2.6 22.2M33.4 13.8A16.5 16.5 0 0 1 33.4 22.2" stroke="#c084fc" stroke-width="1.25" opacity="0.82"/></g><path d="M10.4 6.6C7.6 12.2 8.2 19.6 13.4 23.6M25.6 6.6C28.4 12.2 27.8 19.6 22.6 23.6" fill="none" stroke="url(#dc_srn_gd)" stroke-width="2.6" stroke-linecap="round"/><path d="M9.6 7.8H26.4" stroke="url(#dc_srn_gd)" stroke-width="2.2" stroke-linecap="round"/><g stroke="#fef08a" stroke-width="0.95" opacity="0.92"><line x1="14.6" y1="8.2" x2="14.6" y2="23.4"/><line x1="18" y1="8.2" x2="18" y2="23.4"/><line x1="21.4" y1="8.2" x2="21.4" y2="23.4"/></g><path d="M10.2 22.8C12.8 20.6 23.2 20.6 25.8 22.8C25.2 28.4 22.2 32.4 18 33.2C13.8 32.4 10.8 28.4 10.2 22.8Z" fill="url(#dc_srn_sh)" stroke="#fef08a" stroke-width="1.35" stroke-linejoin="round"/><path d="M18 22.2V32.4M14 23L16 31.6M22 23L20 31.6" fill="none" stroke="#99f6e4" stroke-width="0.85" opacity="0.8"/><circle class="ic-pulse" cx="18" cy="26.4" r="2.1" fill="#f5d0fe" stroke="#ffffff" stroke-width="0.7"/><circle class="ic-spark" cx="18" cy="3.6" r="1.4" fill="#5eead4"/></svg>`;

// 3. Паща Цербера (Χ): три люті голови пса підземного світу з розпеченими очима, гострими іклами та вогняним диханням
SVG_IC["Χ"] = `<svg viewBox="0 0 36 36"><defs><radialGradient id="dc_crb_au" cx="50%" cy="52%" r="52%"><stop offset="0%" stop-color="#f97316" stop-opacity="0.62"/><stop offset="55%" stop-color="#991b1b" stop-opacity="0.34"/><stop offset="100%" stop-color="#09090b" stop-opacity="0"/></radialGradient><linearGradient id="dc_crb_hd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#450a0a"/><stop offset="52%" stop-color="#18181b"/><stop offset="100%" stop-color="#09090b"/></linearGradient><linearGradient id="dc_crb_fr" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#dc2626"/><stop offset="55%" stop-color="#f97316"/><stop offset="100%" stop-color="#fef08a"/></linearGradient><linearGradient id="dc_crb_gd" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#78350f"/><stop offset="50%" stop-color="#facc15"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><circle class="ic-pulse" cx="18" cy="18.5" r="15.8" fill="url(#dc_crb_au)"/><path class="ic-sway" d="M7.2 28.4C11.4 33.4 24.6 33.4 28.8 28.4C25.6 25.8 22.4 27 18 24.8C13.6 27 10.4 25.8 7.2 28.4Z" fill="url(#dc_crb_fr)" stroke="#fde047" stroke-width="0.9" stroke-linejoin="round"/><polygon points="2.8,14.2 5.2,7.2 9.2,10.8 13.4,13.6 11.4,23.2 4.6,22.2" fill="url(#dc_crb_hd)" stroke="#f87171" stroke-width="1.15" stroke-linejoin="round"/><polygon points="33.2,14.2 30.8,7.2 26.8,10.8 22.6,13.6 24.6,23.2 31.4,22.2" fill="url(#dc_crb_hd)" stroke="#f87171" stroke-width="1.15" stroke-linejoin="round"/><polygon points="18,3 23.6,8.2 25.2,17.4 18,24.8 10.8,17.4 12.4,8.2" fill="url(#dc_crb_hd)" stroke="#fde047" stroke-width="1.35" stroke-linejoin="round"/><polygon points="12.6,8.2 11.2,3.4 15.6,6.4" fill="#18181b" stroke="#fbbf24" stroke-width="0.9" stroke-linejoin="round"/><polygon points="23.4,8.2 24.8,3.4 20.4,6.4" fill="#18181b" stroke="#fbbf24" stroke-width="0.9" stroke-linejoin="round"/><g class="ic-pulse" fill="#fde047" stroke="#ef4444" stroke-width="0.5"><polygon points="6.2,14.4 9.4,15.6 6.8,16.8"/><polygon points="29.8,14.4 26.6,15.6 29.2,16.8"/><polygon points="13.8,12.2 17,13.6 14.4,15"/><polygon points="22.2,12.2 19,13.6 21.6,15"/></g><g fill="#ffffff" stroke="#fecdd3" stroke-width="0.45" stroke-linejoin="round"><polygon points="5.8,20.8 7.6,24.4 8.8,20.8"/><polygon points="27.2,20.8 28.4,24.4 30.2,20.8"/><polygon points="14,19.4 15.6,24.4 17,20.2"/><polygon points="19,20.2 20.4,24.4 22,19.4"/></g><path d="M9.6 27.6Q18 30.6 26.4 27.6" fill="none" stroke="url(#dc_crb_gd)" stroke-width="2.2" stroke-linecap="round"/><circle class="ic-spark" cx="18" cy="31.8" r="1.45" fill="#fef08a"/></svg>`;

// ===== 15 НОВИХ КАРТ ЛІКУВАННЯ (V91): б, г, д, ж, з, и, й, л, м, п, ф, ц, ч, ш, щ =====
// 1. Подорожник (б): смарагдовий лист із золотими прожилками та краплею роси
SVG_IC["б"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcPlantainA" x2=".65" y2="1"><stop offset="0%" stop-color="#e3ff98"/><stop offset="33%" stop-color="#77cd44"/><stop offset="67%" stop-color="#16835a"/><stop offset="100%" stop-color="#063932"/></linearGradient>
 <linearGradient id="dcPlantainB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef9b0"/><stop offset="33%" stop-color="#2dd4bf"/><stop offset="67%" stop-color="#059669"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>
 <radialGradient id="dcPlantainHalo"><stop stop-color="#77cd44" stop-opacity=".76"/><stop offset="1" stop-color="#77cd44" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcPlantainHalo)"/>
 <path d="M17 30Q2 29 3 11Q15 9 17 30Z" fill="url(#dcPlantainA)" stroke="#caff91" stroke-width="1.3"/>
 <path d="M5 14L15 27M9 19L9 15M10 21L6 20" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(36 0) scale(-1 1)"><path d="M17 30Q2 29 3 11Q15 9 17 30Z" fill="url(#dcPlantainA)" stroke="#caff91" stroke-width="1.3"/>
 <path d="M5 14L15 27M9 19L9 15M10 21L6 20" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/></g><path d="M18 32Q4 12 18 2Q32 12 18 32Z" fill="url(#dcPlantainB)" stroke="#d5ffb9" stroke-width="1.3"/>
 <path d="M18 30L18 4Q30 14 18 30" fill="#0f172a" fill-opacity=".4"/>
 <g class="ic-pulse"><path d="M18 6V32M14 13L18 19 22 13M14 19L18 24 22 19" fill="none" stroke="#89ffb4" stroke-width="1.4"/></g>
</g></svg>`;

// 2. Бинт легіонера (г): перехрещені сувої лляної тканини з бронзовою пряжкою
SVG_IC["г"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_hl2_cl" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fefce8"/><stop offset="55%" stop-color="#d6d3d1"/><stop offset="100%" stop-color="#78716c"/></linearGradient><linearGradient id="dc_hl2_br" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><g transform="rotate(-42 18 18)"><rect x="4.5" y="13.5" width="27" height="9" rx="3" fill="url(#dc_hl2_cl)" stroke="#f5f5f4" stroke-width="1.2"/><line x1="9" y1="15.5" x2="27" y2="15.5" stroke="#a8a29e" stroke-width="0.85" stroke-dasharray="2.5 2"/><line x1="9" y1="20.5" x2="27" y2="20.5" stroke="#a8a29e" stroke-width="0.85" stroke-dasharray="2.5 2"/></g><g transform="rotate(42 18 18)"><rect x="4.5" y="13.5" width="27" height="9" rx="3" fill="url(#dc_hl2_cl)" stroke="#ffffff" stroke-width="1.25"/><line x1="9" y1="15.5" x2="27" y2="15.5" stroke="#a8a29e" stroke-width="0.85" stroke-dasharray="2.5 2"/><line x1="9" y1="20.5" x2="27" y2="20.5" stroke="#a8a29e" stroke-width="0.85" stroke-dasharray="2.5 2"/></g><rect x="13" y="13" width="10" height="10" rx="2.2" fill="url(#dc_hl2_br)" stroke="#fef9c3" stroke-width="1.25"/><path class="ic-pulse" d="M18 15.2V20.8M15.2 18H20.8" stroke="#4ade80" stroke-width="2" stroke-linecap="round"/><circle class="ic-spark" cx="27.5" cy="8.5" r="1.15" fill="#a7f3d0"/></svg>`;

// 3. Фляга мандрівника (д): різьблена дорожня фляга зі смарагдовим еліксиром
SVG_IC["д"] = `<svg viewBox="0 0 36 36"><defs><linearGradient id="dc_hl3_lt" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d97706"/><stop offset="55%" stop-color="#78350f"/><stop offset="100%" stop-color="#451a03"/></linearGradient><radialGradient id="dc_hl3_el" cx="42%" cy="38%" r="60%"><stop offset="0%" stop-color="#d1fae5"/><stop offset="52%" stop-color="#10b981"/><stop offset="100%" stop-color="#065f46"/></radialGradient><linearGradient id="dc_hl3_gd" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><rect x="15.2" y="3.5" width="5.6" height="4.2" rx="1.2" fill="#92400e" stroke="#fde68a" stroke-width="1"/><rect x="13.8" y="7.5" width="8.4" height="3.2" rx="1" fill="url(#dc_hl3_gd)" stroke="#fffbeb" stroke-width="0.9"/><circle cx="18" cy="21" r="11" fill="url(#dc_hl3_lt)" stroke="#fde68a" stroke-width="1.35"/><path d="M9.2 14.4L26.8 27.6M26.8 14.4L9.2 27.6" stroke="#b45309" stroke-width="2.2" stroke-linecap="round"/><circle class="ic-pulse" cx="18" cy="21" r="5.6" fill="url(#dc_hl3_el)" stroke="#a7f3d0" stroke-width="1.25"/><path d="M16 19.2C16.6 17.8 18.2 17.4 19.6 18" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.85"/><circle class="ic-spark" cx="27.2" cy="10.2" r="1.2" fill="#6ee7b7"/></svg>`;

// 4. Медовий пряник (ж): фігурний медовий знак із золотою глазур'ю та бурштиновим сяйвом
SVG_IC["ж"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcCookieA" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffe598"/><stop offset="50%" stop-color="#d38b3b"/><stop offset="100%" stop-color="#8a3717"/></radialGradient>
 <linearGradient id="dcCookieB" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <radialGradient id="dcCookieHalo"><stop stop-color="#d38b3b" stop-opacity=".76"/><stop offset="1" stop-color="#d38b3b" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcCookieHalo)"/>
 <path d="M4 9L18 3 32 9 29 23 18 33 7 23Z" fill="url(#dcCookieA)" stroke="#ffdd92" stroke-width="1.3"/>
 <path d="M7 22L18 28 30 20 18 32Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M7 11L18 6 29 11 26 21 18 29 10 21Z" fill="none" stroke="#fffce7" stroke-width="1.7"/>
 <path d="M18 10Q7 24 18 24T18 10" fill="url(#dcCookieB)" stroke="#fff4be" stroke-width="1.3"/>
 <path d="M16 17L15 20" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g transform="translate(26 11) scale(1)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;

// 5. Джерельна роса (з): сяюча кришталева крапля води над смарагдовим листком
SVG_IC["з"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcDewA" x2=".65" y2="1"><stop offset="0%" stop-color="#e3ff98"/><stop offset="33%" stop-color="#77cd44"/><stop offset="67%" stop-color="#16835a"/><stop offset="100%" stop-color="#063932"/></linearGradient>
 <linearGradient id="dcDewB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#92eeff"/><stop offset="67%" stop-color="#388cec"/><stop offset="100%" stop-color="#193062"/></linearGradient>
 <linearGradient id="dcDewC" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#facc15"/><stop offset="67%" stop-color="#ea580c"/><stop offset="100%" stop-color="#b91c1c"/></linearGradient>
 <radialGradient id="dcDewHalo"><stop stop-color="#77cd44" stop-opacity=".76"/><stop offset="1" stop-color="#77cd44" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcDewHalo)"/>
 <path d="M3 4Q19 1 33 12Q13 21 3 4Z" fill="url(#dcDewA)" stroke="#c4ff86" stroke-width="1.3"/>
 <path d="M4 5L31 11Q10 19 4 5" fill="#0f172a" fill-opacity=".4"/>
 <path d="M6 6L30 11M15 8L13 5" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M21 11C17 17 5 29 20 33C35 32 27 20 21 11Z" fill="url(#dcDewB)" stroke="#ddfeff" stroke-width="1.3"/>
 <path d="M16 23L19 18M15 26L17 29" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <ellipse cx="22" cy="25" rx="3" ry="3" fill="url(#dcDewC)" stroke="#fff" stroke-width="1"/>
 <g transform="translate(22 25) scale(1.5)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;

// 6. Амулет Скарабея (и): бірюзово-золотий єгипетський скарабей із сонячним диском
SVG_IC["и"] = `<svg viewBox="0 0 36 36"><defs><radialGradient id="dc_hl6_au" cx="50%" cy="50%" r="52%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.46"/><stop offset="100%" stop-color="#0f172a" stop-opacity="0"/></radialGradient><linearGradient id="dc_hl6_sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#67e8f9"/><stop offset="52%" stop-color="#0284c7"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient><linearGradient id="dc_hl6_gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><circle cx="18" cy="18" r="15.5" fill="url(#dc_hl6_au)"/><circle class="ic-pulse" cx="18" cy="6.4" r="3.4" fill="url(#dc_hl6_gd)" stroke="#fffbeb" stroke-width="1"/><path d="M9.5 14.5C4.5 12.2 2.8 16.4 4.2 21.6C6.4 20.8 8.4 20.6 10.6 21.2Z" fill="url(#dc_hl6_gd)" stroke="#fef08a" stroke-width="1" stroke-linejoin="round"/><path d="M26.5 14.5C31.5 12.2 33.2 16.4 31.8 21.6C29.6 20.8 27.6 20.6 25.4 21.2Z" fill="url(#dc_hl6_gd)" stroke="#fef08a" stroke-width="1" stroke-linejoin="round"/><ellipse cx="18" cy="21" rx="7.6" ry="10.2" fill="url(#dc_hl6_sh)" stroke="#fef08a" stroke-width="1.45"/><path d="M11.6 17.4Q18 19.6 24.4 17.4M18 18.4V30.8" fill="none" stroke="#fef08a" stroke-width="1.35" stroke-linecap="round"/><path d="M12.4 12.2L10.4 8.6M23.6 12.2L25.6 8.6M11 27.4L8.4 30.8M25 27.4L27.6 30.8" stroke="#fbbf24" stroke-width="1.4" stroke-linecap="round"/><circle class="ic-spark" cx="18" cy="23.5" r="1.45" fill="#bae6fd"/></svg>`;

// 7. Лісовий мох (й): пучок магічного світного моху на рунічному камені
SVG_IC["й"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcMossA" x2=".65" y2="1"><stop offset="0%" stop-color="#fef9b0"/><stop offset="33%" stop-color="#2dd4bf"/><stop offset="67%" stop-color="#059669"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>
 <linearGradient id="dcMossB" x2=".65" y2="1"><stop offset="0%" stop-color="#dbeafe"/><stop offset="33%" stop-color="#728298"/><stop offset="67%" stop-color="#313747"/><stop offset="100%" stop-color="#0b101c"/></linearGradient>
 <linearGradient id="dcMossC" x2=".65" y2="1"><stop offset="0%" stop-color="#fef3c7"/><stop offset="33%" stop-color="#fbbf24"/><stop offset="67%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient>
 <radialGradient id="dcMossHalo"><stop stop-color="#2dd4bf" stop-opacity=".76"/><stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcMossHalo)"/>
 <path d="M3 24L10 14 25 14 33 25 27 31H9Z" fill="url(#dcMossB)" stroke="#bde9d4" stroke-width="1.3"/>
 <path d="M5 24L19 20 27 30H10Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M3 25Q0 19 6 17Q7 11 13 14Q17 8 23 14Q32 12 33 23Q26 19 25 26Q20 29 18 22Q12 19 11 25Z" fill="url(#dcMossA)" stroke="#a6ff99" stroke-width="1.3"/>
 <path d="M12 16L9 10M22 16L24 7" fill="none" stroke="#fff4ad" stroke-width="1.1"/>
 <path d="M4 12Q6 2 15 8ZM17 8Q25 -3 30 10Z" fill="url(#dcMossC)" stroke="#ffed9e" stroke-width="1.3"/>
 <path d="M10 16L14 15M20 16L24 18" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
</g></svg>`;

// 8. Поцілунок Валькірії (л): крилатий рунічний знак із фіолетово-золотим сяйвом
SVG_IC["л"] = `<svg viewBox="0 0 36 36"><defs><radialGradient id="dc_hl8_au" cx="50%" cy="48%" r="52%"><stop offset="0%" stop-color="#c084fc" stop-opacity="0.54"/><stop offset="100%" stop-color="#3b0764" stop-opacity="0"/></radialGradient><linearGradient id="dc_hl8_wg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#faf5ff"/><stop offset="50%" stop-color="#c084fc"/><stop offset="100%" stop-color="#6b21a8"/></linearGradient><linearGradient id="dc_hl8_gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="52%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><circle class="ic-pulse" cx="18" cy="18" r="15.5" fill="url(#dc_hl8_au)"/><g class="ic-float"><path d="M15.2 20.5C9.4 19.2 4.6 14.8 3.2 8.6C7.8 9.8 11.2 11.6 14 14.2C9.8 13.6 7.2 14.4 5.2 16.4C8.4 18.8 11.6 20.2 15.2 20.5Z" fill="url(#dc_hl8_wg)" stroke="#f5d0fe" stroke-width="1.05" stroke-linejoin="round"/><path d="M20.8 20.5C26.6 19.2 31.4 14.8 32.8 8.6C28.2 9.8 24.8 11.6 22 14.2C26.2 13.6 28.8 14.4 30.8 16.4C27.6 18.8 24.4 20.2 20.8 20.5Z" fill="url(#dc_hl8_wg)" stroke="#f5d0fe" stroke-width="1.05" stroke-linejoin="round"/><polygon points="18,4.6 23.2,17.2 18,31.4 12.8,17.2" fill="#2e1065" stroke="url(#dc_hl8_gd)" stroke-width="1.5" stroke-linejoin="round"/><path d="M18 9.2V26.8M15 14L18 11.2L21 14M15.4 21L18 18.4L20.6 21" fill="none" stroke="#fef08a" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></g><circle class="ic-spark" cx="18" cy="3.6" r="1.35" fill="#fef08a"/></svg>`;

// 9. Папороть-квітка (м): вогняно-фіолетова містична квітка папороті з літаючими іскрами
SVG_IC["м"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcFernA" x2=".65" y2="1"><stop offset="0%" stop-color="#fef9b0"/><stop offset="33%" stop-color="#2dd4bf"/><stop offset="67%" stop-color="#059669"/><stop offset="100%" stop-color="#064e3b"/></linearGradient>
 <linearGradient id="dcFernB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#facc15"/><stop offset="67%" stop-color="#ea580c"/><stop offset="100%" stop-color="#b91c1c"/></linearGradient>
 <radialGradient id="dcFernHalo"><stop stop-color="#2dd4bf" stop-opacity=".76"/><stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcFernHalo)"/>
 <path d="M9 32C30 30 35 6 18 6C5 6 5 20 16 20" fill="none" stroke="#9affaa" stroke-width="4"/>
 <path d="M9 32C30 30 35 6 18 6C5 6 5 20 16 20" fill="none" stroke="#126749" stroke-width="2.5"/>
 <path d="M11 29Q4 30 3 20Q11 19 11 29M18 28Q27 25 30 30Q23 34 18 28Z" fill="url(#dcFernA)" stroke="#a9ff9d" stroke-width="1.3"/>
 <g class="ic-pulse"><g transform="translate(-1 -2)"><g transform="rotate(0 18 18)"><path d="M18 18Q12 12 18 8Q24 12 18 18Z" fill="url(#dcFernB)" stroke="#fff2aa" stroke-width="0.9"/></g><g transform="rotate(72 18 18)"><path d="M18 18Q12 12 18 8Q24 12 18 18Z" fill="url(#dcFernB)" stroke="#fff2aa" stroke-width="0.9"/></g><g transform="rotate(144 18 18)"><path d="M18 18Q12 12 18 8Q24 12 18 18Z" fill="url(#dcFernB)" stroke="#fff2aa" stroke-width="0.9"/></g><g transform="rotate(216 18 18)"><path d="M18 18Q12 12 18 8Q24 12 18 18Z" fill="url(#dcFernB)" stroke="#fff2aa" stroke-width="0.9"/></g><g transform="rotate(288 18 18)"><path d="M18 18Q12 12 18 8Q24 12 18 18Z" fill="url(#dcFernB)" stroke="#fff2aa" stroke-width="0.9"/></g><ellipse cx="18" cy="18" rx="3" ry="3" fill="#fff"/></g></g><g transform="translate(29 7) scale(0.7)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;

// 10. Серце Голема (п): кам'яне серце з багряно-золотими тріщинами магми
SVG_IC["п"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true">
 <defs>
  <linearGradient id="dcGolemGranite" x1=".22" y1="0" x2=".66" y2=".95"><stop offset="0%" stop-color="#b8c1d2"/><stop offset="20%" stop-color="#63738b"/><stop offset="38%" stop-color="#475569"/><stop offset="70%" stop-color="#1e293b"/><stop offset="100%" stop-color="#09090b"/></linearGradient>
  <linearGradient id="dcGolemSlate" x1=".24" y1="0" x2=".56" y2="1"><stop offset="0%" stop-color="#7a879c"/><stop offset="27%" stop-color="#475569"/><stop offset="56%" stop-color="#283751"/><stop offset="82%" stop-color="#101927"/><stop offset="100%" stop-color="#09090b"/></linearGradient>
  <radialGradient id="dcGolemCore" cx=".5" cy=".5" r=".5"><stop offset="0%" stop-color="#ffffff"/><stop offset="15%" stop-color="#fff7bd"/><stop offset="38%" stop-color="#fde047"/><stop offset="80%" stop-color="#ea580c"/><stop offset="100%" stop-color="#b13c0e"/></radialGradient>
  <radialGradient id="dcGolemHeat" cx=".5" cy=".5" r=".5"><stop offset="0%" stop-color="#ffda75" stop-opacity=".94"/><stop offset="47%" stop-color="#ff8930" stop-opacity=".69"/><stop offset="100%" stop-color="#e04c08" stop-opacity="0"/></radialGradient>
 </defs>
 <g stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="18" cy="18" rx="17.8" ry="18" fill="url(#dcGolemHeat)"/>
  <path d="M8.9 13L7.6 5.6 11.2 4.3 13.5 11Q13.1 7 16 5.2L15.7 2.7 18.2 2 19.2 4.3 21.2 2.1 23.4 3.6 22.2 5.6Q25 7 25 11.5L21 14 20 9.5Q18 7.2 17.6 11L16.5 15Z" fill="url(#dcGolemSlate)" stroke="#9aa7b5" stroke-width=".85"/>
  <path d="M8 5.9L11.3 4.8 11.5 6.2 9 7.4ZM13.8 10Q14.4 5.1 19.8 5.6L16.7 7.6ZM22 6L24 8 24 11Z" fill="#b2bdcd"/>
  <path d="M13.5 11Q11 7 14.2 6.3Q18 6 19 12L25.8 6.8 28.4 9.1 21.4 15.2 18 17Z" fill="url(#dcGolemGranite)" stroke="#334155" stroke-width=".85"/>
  <path d="M4.4 16L9 10 17.8 14 23.3 10 30.4 14.8 31.1 22.1 28.7 28.5 23 33 15.5 30.1 7 24Z" fill="#de5809" stroke="#b85b26" stroke-width=".86"/>
  <path d="M9 12L18 13 27 11 28 22 22.5 32 11 24Z" fill="url(#dcGolemCore)"/>
  <path d="M10 11L19 12.8 27 13 26 23 22.5 31 14 25Z" fill="#fff3a4" opacity=".66" class="ic-pulse"/>
  <path d="M4.1 15.1L6.5 10.6 11.5 8.7 15.4 10.6 17.8 14.2 11.8 16.8 5.2 20Z" fill="url(#dcGolemGranite)" stroke="#979fb0" stroke-width=".88"/>
  <path d="M4.1 15.1L6.5 10.6 11.5 8.7 14 10.1 9 11.7Z" fill="#d6dde6" opacity=".75"/>
  <path d="M5.2 20L9.6 14 17.8 14.2 11.8 16.8Z" fill="#151e2e"/>
  <path d="M19 14.2L22 10.3 27.5 9 31.4 13.6 30.2 17.5 26 15.3Z" fill="url(#dcGolemSlate)" stroke="#8e97a9" stroke-width=".84"/>
  <path d="M19 14.2L22 10.3 27.5 9 24.8 11.2Z" fill="#d4deeb" opacity=".74"/>
  <path d="M27.5 9L31.4 13.6 30.2 17.5 27.8 15.7Z" fill="#111827"/>
  <path d="M5.1 20.8L11.8 17.6 18 15.3 15.9 20.1 17.9 23.6 16.8 29.8 10.4 26.3Z" fill="url(#dcGolemGranite)" stroke="#2c3b53" stroke-width=".85"/>
  <path d="M5.1 20.8L11.8 17.6 18 15.3 13.9 19.6 9.1 21.6Z" fill="#8895a9"/>
  <path d="M10.4 26.3L13.9 19.6 17.9 23.6 16.8 29.8Z" fill="#10192b" opacity=".69"/>
  <path d="M19.8 15.5L26 16.4 30.4 18.7 31.1 22.1 28.8 28.4 24.2 30.3 20.9 25.7 21.5 21.3Z" fill="url(#dcGolemSlate)" stroke="#41546d" stroke-width=".9"/>
  <path d="M19.8 15.5L26 16.4 30.4 18.7 27.2 19.6 23.2 18Z" fill="#73889d"/>
  <path d="M28.8 28.4L27.2 19.6 30.4 18.7 31.1 22.1Z" fill="#101722"/>
  <path d="M17.4 30L19.2 23.1 20.8 26.8 23.7 30.8 28.5 28.9 23 33.5Z" fill="url(#dcGolemGranite)" stroke="#6c727c" stroke-width=".84"/>
  <path d="M18 15.3L15.9 20.1 17.9 23.6 16.8 29.8M19.8 15.5L21.5 21.3 20.9 25.7M11.8 17.2L18.8 14.6 25.7 15.8" fill="none" stroke="#ffa33e" stroke-width=".75"/>
  <path d="M18.8 15L20.7 21.2 19 23.8 17 20.2Z" fill="url(#dcGolemCore)" class="ic-pulse"/>
  <path d="M8.4 13.6L10.7 12.3 10.5 15.5 12.4 14.1M9.4 22.3L12 24.1 12.7 21.9M24.3 23L26.4 21.2 25.3 25.3 23.9 24.1" fill="none" stroke="#ffd586" stroke-width=".6" opacity=".73"/>
  <path d="M6.6 10.9L10.9 9.3M23.4 10.5L27.1 9.5M6.1 20.8L11.9 18.2M24 16.8L28.1 18" fill="none" stroke="#f0f5ff" stroke-width=".56"/>
 </g>
</svg>`;

// 11. Кров Дракона (ф): кришталева ампула з киплячою рубіновою кров'ю
SVG_IC["ф"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <linearGradient id="dcDrakeA" x2=".65" y2="1"><stop offset="0%" stop-color="#fff1ce"/><stop offset="33%" stop-color="#fb4256"/><stop offset="67%" stop-color="#b30731"/><stop offset="100%" stop-color="#470825"/></linearGradient>
 <linearGradient id="dcDrakeB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#facc15"/><stop offset="67%" stop-color="#ea580c"/><stop offset="100%" stop-color="#b91c1c"/></linearGradient>
 <radialGradient id="dcDrakeHalo"><stop stop-color="#fb4256" stop-opacity=".76"/><stop offset="1" stop-color="#fb4256" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcDrakeHalo)"/>
 <path d="M18 33Q4 30 3 14L9 18 8 7 18 18 29 6 27 18 33 13Q31 28 18 33Z" fill="url(#dcDrakeB)" stroke="#fb8a29" stroke-width="1.3"/>
 <path d="M18 3L28 17 26 25 18 32 10 25 8 17Z" fill="url(#dcDrakeA)" stroke="#ffdb90" stroke-width="1.3"/>
 <path d="M18 4L28 17 26 25 18 32 22 18ZM9 17L18 23 18 32Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M18 4L14 18 9 17Z" fill="#ffbda2"/>
 <path d="M9 17L18 23 27 17M11 24L18 29 25 24M14 19L18 4 22 19" fill="none" stroke="#ff9252" stroke-width="1"/>
 <path d="M10 16L17 6M15 20L18 22" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <g class="ic-pulse"><path d="M18 12L20 18 18 20 16 18Z" fill="url(#dcDrakeB)"/></g><g transform="translate(7 9) scale(0.65)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;

// 12. Благословення Перуна (ц): слов'янська сокира-громовиця Перуна з блискавками
SVG_IC["ц"] = `<svg viewBox="0 0 36 36"><defs><radialGradient id="dc_hl12_au" cx="50%" cy="50%" r="52%"><stop offset="0%" stop-color="#facc15" stop-opacity="0.5"/><stop offset="55%" stop-color="#dc2626" stop-opacity="0.28"/><stop offset="100%" stop-color="#09090b" stop-opacity="0"/></radialGradient><linearGradient id="dc_hl12_ax" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="48%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient><linearGradient id="dc_hl12_gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><circle cx="18" cy="18" r="15.5" fill="url(#dc_hl12_au)"/><rect x="16.4" y="4.2" width="3.2" height="27.6" rx="1.4" fill="url(#dc_hl12_gd)" stroke="#fef08a" stroke-width="0.9"/><path d="M16.4 9.6C11.4 7.8 7.2 8.2 4.8 11.4C6.8 16.4 6.8 20.6 4.8 25.4C7.8 27.6 12.2 26.8 16.4 23.6Z" fill="url(#dc_hl12_ax)" stroke="#fef08a" stroke-width="1.25" stroke-linejoin="round"/><path d="M19.6 9.6C24.6 7.8 28.8 8.2 31.2 11.4C29.2 16.4 29.2 20.6 31.2 25.4C28.2 27.6 23.8 26.8 19.6 23.6Z" fill="url(#dc_hl12_ax)" stroke="#fef08a" stroke-width="1.25" stroke-linejoin="round"/><circle cx="18" cy="17.2" r="4.2" fill="#7f1d1d" stroke="#fde047" stroke-width="1.25"/><g class="ic-pulse"><polygon points="19.2,11.6 15.2,17.8 18.2,17.8 16.8,23.2 21,16.8 18,16.8" fill="#fef08a" stroke="#ffffff" stroke-width="0.5" stroke-linejoin="round"/></g><path class="ic-spark" d="M6.4 6.2L10.2 9.4M29.6 6.2L25.8 9.4" stroke="#fde047" stroke-width="1.5" stroke-linecap="round"/></svg>`;

// 13. Яблука Ідунн (ч): сяючі золоті яблука безсмертя в скандинавській чаші
SVG_IC["ч"] = `<svg viewBox="0 0 36 36" aria-hidden="true" data-card-art="true"><defs>
 <radialGradient id="dcIdunnA" cx="38%" cy="30%" r="74%"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#fde047"/><stop offset="67%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></radialGradient>
 <linearGradient id="dcIdunnB" x2=".65" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="33%" stop-color="#bae6fd"/><stop offset="67%" stop-color="#64748b"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
 <radialGradient id="dcIdunnHalo"><stop stop-color="#fde047" stop-opacity=".76"/><stop offset="1" stop-color="#fde047" stop-opacity="0"/></radialGradient>
</defs><g stroke-linecap="round" stroke-linejoin="round">
 <circle cx="18" cy="18" r="17" opacity=".8" fill="url(#dcIdunnHalo)"/>
 <path d="M4 26Q14 30 18 6M13 25Q26 33 31 13" fill="none" stroke="#839eb8" stroke-width="3"/>
 <path d="M4 26Q14 30 18 6M13 25Q26 33 31 13" fill="none" stroke="#ffffff" stroke-width="1.5"/>
 <path d="M17 8Q19 1 28 4Q25 10 17 8M10 14Q2 13 3 7Q10 6 10 14Z" fill="url(#dcIdunnB)" stroke="#dff6ff" stroke-width="1.3"/>
 <g transform="translate(0 -1) scale(.61)"><path d="M18 12C5 4 1 19 9 29Q13 34 18 31Q25 35 29 24C34 9 25 8 18 12Z" fill="url(#dcIdunnA)" stroke="#ffdbaf" stroke-width="1.3"/>
 <path d="M9 27Q23 32 29 15Q30 31 21 31L18 30 14 31Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M9 19Q9 14 14 14" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M15 13Q18 15 21 13M18 13Q18 6 14 4" fill="none" stroke="#693119" stroke-width="1.6"/></g><g transform="translate(14 -1) scale(.61)"><path d="M18 12C5 4 1 19 9 29Q13 34 18 31Q25 35 29 24C34 9 25 8 18 12Z" fill="url(#dcIdunnA)" stroke="#ffdbaf" stroke-width="1.3"/>
 <path d="M9 27Q23 32 29 15Q30 31 21 31L18 30 14 31Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M9 19Q9 14 14 14" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M15 13Q18 15 21 13M18 13Q18 6 14 4" fill="none" stroke="#693119" stroke-width="1.6"/></g><g transform="translate(7 9) scale(.61)"><path d="M18 12C5 4 1 19 9 29Q13 34 18 31Q25 35 29 24C34 9 25 8 18 12Z" fill="url(#dcIdunnA)" stroke="#ffdbaf" stroke-width="1.3"/>
 <path d="M9 27Q23 32 29 15Q30 31 21 31L18 30 14 31Z" fill="#0f172a" fill-opacity=".4"/>
 <path d="M9 19Q9 14 14 14" fill="none" stroke="#ffffff" stroke-width="1" opacity=".85"/>
 <path d="M15 13Q18 15 21 13M18 13Q18 6 14 4" fill="none" stroke="#693119" stroke-width="1.6"/></g><g class="ic-spark"><path d="M5 25V32M5 26L9 29 5 30M27 25L31 28 27 31 27 25" fill="none" stroke="#fff6b2" stroke-width="1.2"/></g><g transform="translate(14 5) scale(0.8)"><g class="ic-spark"><path d="M0 -3L.7 -.7 3 0 .7 .7 0 3 -.7 .7 -3 0 -.7 -.7Z" fill="#fff8bb"/></g></g>
</g></svg>`;

// 14. Філософський камінь (ш): гранований рубіново-золотий кристал у колі трансмутації
SVG_IC["ш"] = `<svg viewBox="0 0 36 36"><defs><radialGradient id="dc_hl14_au" cx="50%" cy="50%" r="54%"><stop offset="0%" stop-color="#f43f5e" stop-opacity="0.58"/><stop offset="55%" stop-color="#eab308" stop-opacity="0.3"/><stop offset="100%" stop-color="#09090b" stop-opacity="0"/></radialGradient><linearGradient id="dc_hl14_gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff1f2"/><stop offset="40%" stop-color="#f43f5e"/><stop offset="78%" stop-color="#9f1239"/><stop offset="100%" stop-color="#450a0a"/></linearGradient></defs><circle cx="18" cy="18" r="15.8" fill="url(#dc_hl14_au)"/><circle class="ic-spin" cx="18" cy="18" r="14.2" fill="none" stroke="#fde047" stroke-width="1.35" stroke-dasharray="5 2.6"/><polygon points="18,4.4 29.8,24.8 6.2,24.8" fill="none" stroke="#fbbf24" stroke-width="1.15" opacity="0.82"/><g class="ic-pulse"><polygon points="18,6.6 25.4,15.6 22.8,27.2 13.2,27.2 10.6,15.6" fill="url(#dc_hl14_gm)" stroke="#fef08a" stroke-width="1.45" stroke-linejoin="round"/><polygon points="18,6.6 21.8,15.8 18,24.8 14.2,15.8" fill="#ffe4e6" fill-opacity="0.32"/><line x1="10.6" y1="15.6" x2="25.4" y2="15.6" stroke="#fecdd3" stroke-width="1" opacity="0.8"/></g><circle class="ic-spark" cx="18" cy="14.4" r="1.7" fill="#ffffff"/></svg>`;

// 15. Джерело Вічної Молодості (щ): античний мармурово-золотий фонтан із живим світлом
SVG_IC["щ"] = `<svg viewBox="0 0 36 36"><defs><radialGradient id="dc_hl15_au" cx="50%" cy="38%" r="56%"><stop offset="0%" stop-color="#6ee7b7" stop-opacity="0.62"/><stop offset="55%" stop-color="#fde047" stop-opacity="0.32"/><stop offset="100%" stop-color="#042f2e" stop-opacity="0"/></radialGradient><linearGradient id="dc_hl15_mb" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffbeb"/><stop offset="55%" stop-color="#fde68a"/><stop offset="100%" stop-color="#b45309"/></linearGradient><linearGradient id="dc_hl15_wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="50%" stop-color="#5eead4"/><stop offset="100%" stop-color="#0d9488"/></linearGradient></defs><circle class="ic-pulse" cx="18" cy="16" r="15.8" fill="url(#dc_hl15_au)"/><path class="ic-float" d="M18 16.5V5.2M18 7.6C12.8 4.4 8.2 7.8 8.2 14.8M18 7.6C23.2 4.4 27.8 7.8 27.8 14.8" fill="none" stroke="url(#dc_hl15_wt)" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="18" cy="16.4" rx="11.2" ry="3.2" fill="#2dd4bf" stroke="#fef08a" stroke-width="1.2"/><path d="M6.8 16.4C7.4 21.8 11.8 24.4 18 24.6C24.2 24.4 28.6 21.8 29.2 16.4Z" fill="url(#dc_hl15_mb)" stroke="#fffbeb" stroke-width="1.3" stroke-linejoin="round"/><rect x="15.2" y="24.4" width="5.6" height="5.4" fill="url(#dc_hl15_mb)" stroke="#fef08a" stroke-width="1"/><path d="M9.6 32.4H26.4L24 29.4H12Z" fill="url(#dc_hl15_mb)" stroke="#fffbeb" stroke-width="1.15" stroke-linejoin="round"/><circle class="ic-spark" cx="18" cy="4.2" r="1.5" fill="#ffffff"/><circle class="ic-spark s2" cx="8.6" cy="10.2" r="1.2" fill="#fef08a"/><circle class="ic-spark s3" cx="27.4" cy="10.2" r="1.2" fill="#5eead4"/></svg>`;


const AVATARS = [
  {
    id: "crown",
    name: "Корона Олімпу",
    svg: `<svg class="av-svg" viewBox="0 0 64 64"><defs><radialGradient id="avBg0" cx="35%" cy="30%"><stop offset="0%" stop-color="#312e81"/><stop offset="65%" stop-color="#111827"/><stop offset="100%" stop-color="#030712"/></radialGradient><linearGradient id="avCr0" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#eab308"/><stop offset="100%" stop-color="#854d0e"/></linearGradient></defs><rect width="64" height="64" fill="url(#avBg0)"/><circle cx="14" cy="16" r="1.4" fill="#fde047" opacity=".8"/><circle cx="50" cy="14" r="1.6" fill="#fff" opacity=".75"/><circle cx="22" cy="11" r="1" fill="#bae6fd" opacity=".65"/><circle cx="44" cy="20" r="1.1" fill="#fde047" opacity=".7"/><path d="M12 46h40l4-22-12 9-12-16-12 16-12-9 4 22z" fill="url(#avCr0)" stroke="#fffbeb" stroke-width="1.6" stroke-linejoin="round"/><rect x="12" y="46" width="40" height="5.5" rx="2.5" fill="#ca8a04" stroke="#fef08a" stroke-width="1.1"/><circle cx="32" cy="16" r="2.8" fill="#fef08a"/><circle cx="20" cy="39" r="2.3" fill="#ef4444"/><circle cx="32" cy="39" r="2.7" fill="#38bdf8"/><circle cx="44" cy="39" r="2.3" fill="#ef4444"/></svg>`
  },
  {
    id: "hoplite",
    name: "Шолом Гопліта",
    svg: `<svg class="av-svg" viewBox="0 0 64 64"><defs><radialGradient id="avBg1" cx="40%" cy="25%"><stop offset="0%" stop-color="#64748b"/><stop offset="65%" stop-color="#1e293b"/><stop offset="100%" stop-color="#090d16"/></radialGradient><linearGradient id="avBr1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="50%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient></defs><rect width="64" height="64" fill="url(#avBg1)"/><g opacity=".22" stroke="#e2e8f0" stroke-width="2"><line x1="10" y1="6" x2="10" y2="58"/><line x1="54" y1="6" x2="54" y2="58"/></g><path d="M18 16C26 5 44 7 50 22C41 18 29 18 18 16Z" fill="#e11d48" stroke="#fda4af" stroke-width="1.4"/><path d="M17 34c0-10.5 6.5-17 15-17s15 6.5 15 17v15l-9.5 4.5V38h-11v15.5L17 49V34z" fill="url(#avBr1)" stroke="#fef3c7" stroke-width="1.5" stroke-linejoin="round"/><path d="M21 34h8.5v4H21zM34.5 34H43v4h-8.5z" fill="#09090b"/></svg>`
  },
  {
    id: "oracle",
    name: "Око Оракула",
    svg: `<svg class="av-svg" viewBox="0 0 64 64"><defs><radialGradient id="avBg2" cx="50%" cy="50%"><stop offset="0%" stop-color="#065f46"/><stop offset="68%" stop-color="#042f2e"/><stop offset="100%" stop-color="#021410"/></radialGradient></defs><rect width="64" height="64" fill="url(#avBg2)"/><circle cx="32" cy="32" r="25" fill="none" stroke="#fbbf24" stroke-width="1.3" stroke-dasharray="4 3" opacity=".78"/><circle cx="32" cy="32" r="20" fill="none" stroke="#2dd4bf" stroke-width="1" stroke-dasharray="2 3" opacity=".6"/><path d="M8 32C16 18.5 48 18.5 56 32C48 45.5 16 45.5 8 32Z" fill="#09151b" stroke="#fde047" stroke-width="2.2"/><circle cx="32" cy="32" r="10.5" fill="#14b8a6" stroke="#ccfbf1" stroke-width="1.5"/><circle cx="32" cy="32" r="4.6" fill="#042f2e"/><circle cx="29" cy="29" r="2.2" fill="#fff"/></svg>`
  },
  {
    id: "wolf",
    name: "Вовк Ареса",
    svg: `<svg class="av-svg" viewBox="0 0 64 64"><defs><radialGradient id="avBg3" cx="50%" cy="35%"><stop offset="0%" stop-color="#991b1b"/><stop offset="65%" stop-color="#3b0712"/><stop offset="100%" stop-color="#0c0205"/></radialGradient><linearGradient id="avWf3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="55%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#334155"/></linearGradient></defs><rect width="64" height="64" fill="url(#avBg3)"/><circle cx="32" cy="26" r="19" fill="#f43f5e" opacity=".32"/><path d="M17 14l7 11h16l7-11 2 19-7.5 13.5-9.5 6.5-9.5-6.5L15 33l2-19z" fill="url(#avWf3)" stroke="#f8fafc" stroke-width="1.4" stroke-linejoin="round"/><path d="M22.5 31l5 2.2-5 2.2zM41.5 31l-5 2.2 5 2.2z" fill="#ef4444"/><path d="M28.5 41.5h7L32 46z" fill="#0f172a"/></svg>`
  },
  {
    id: "crystal",
    name: "Кристал Ефіру",
    svg: `<svg class="av-svg" viewBox="0 0 64 64"><defs><radialGradient id="avBg4" cx="50%" cy="50%"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="70%" stop-color="#0f172a"/><stop offset="100%" stop-color="#020617"/></radialGradient><linearGradient id="avCr4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="45%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient></defs><rect width="64" height="64" fill="url(#avBg4)"/><circle cx="16" cy="18" r="1.3" fill="#bae6fd" opacity=".75"/><circle cx="49" cy="16" r="1.5" fill="#fff" opacity=".8"/><circle cx="48" cy="46" r="1.2" fill="#7dd3fc" opacity=".7"/><polygon points="32,9 48,26 32,55 16,26" fill="url(#avCr4)" stroke="#e0f2fe" stroke-width="1.6" stroke-linejoin="round"/><polygon points="32,9 48,26 32,33 16,26" fill="#ffffff" opacity=".32"/><line x1="32" y1="9" x2="32" y2="55" stroke="#e0f2fe" stroke-width="1.2" opacity=".75"/></svg>`
  },
  {
    id: "helios",
    name: "Сонце Геліоса",
    svg: `<svg class="av-svg" viewBox="0 0 64 64"><defs><radialGradient id="avBg5" cx="50%" cy="50%"><stop offset="0%" stop-color="#d97706"/><stop offset="65%" stop-color="#78350f"/><stop offset="100%" stop-color="#1c0a02"/></radialGradient><radialGradient id="avSun5" cx="40%" cy="40%"><stop offset="0%" stop-color="#fffbeb"/><stop offset="55%" stop-color="#facc15"/><stop offset="100%" stop-color="#ea580c"/></radialGradient></defs><rect width="64" height="64" fill="url(#avBg5)"/><g stroke="#fde047" stroke-width="2.6" stroke-linecap="round"><path d="M32 7v8M32 49v8M7 32h8M49 32h8M14 14l5.5 5.5M44.5 44.5L50 50M50 14l-5.5 5.5M19.5 44.5L14 50"/></g><circle cx="32" cy="32" r="13.5" fill="url(#avSun5)" stroke="#fffbeb" stroke-width="1.6"/></svg>`
  },
  {
    id: "gorgon",
    name: "Маска Горгони",
    gloryReq: 150,
    svg: `<svg class="av-svg" viewBox="0 0 64 64"><defs><radialGradient id="avBgGorg" cx="50%" cy="40%"><stop offset="0%" stop-color="#115e59"/><stop offset="65%" stop-color="#042f2e"/><stop offset="100%" stop-color="#021110"/></radialGradient><linearGradient id="avGorgFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d1fae5"/><stop offset="55%" stop-color="#34d399"/><stop offset="100%" stop-color="#065f46"/></linearGradient></defs><rect width="64" height="64" fill="url(#avBgGorg)"/><g fill="none" stroke="#10b981" stroke-width="2.4" stroke-linecap="round"><path d="M18 22c-6-4-7-10-2-13"/><path d="M46 22c6-4 7-10 2-13"/><path d="M14 34c-6-1-8-6-5-10"/><path d="M50 34c6-1 8-6 5-10"/><path d="M24 14c-2-5 1-8 5-8"/><path d="M40 14c2-5-1-8-5-8"/></g><path d="M20 24c0-7 5-11 12-11s12 4 12 11v12c0 8-5.5 14-12 16-6.5-2-12-8-12-16V24z" fill="url(#avGorgFace)" stroke="#ecfdf5" stroke-width="1.5"/><path d="M24 30l5 2-5 2zM40 30l-5 2 5 2z" fill="#fef08a"/><path d="M27 42c3 2.5 7 2.5 10 0" fill="none" stroke="#022c22" stroke-width="2" stroke-linecap="round"/></svg>`
  },
  {
    id: "zeus_eagle",
    name: "Орел Зевса",
    gloryReq: 400,
    svg: `<svg class="av-svg" viewBox="0 0 64 64"><defs><radialGradient id="avBgZeu" cx="50%" cy="35%"><stop offset="0%" stop-color="#1d4ed8"/><stop offset="65%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#09071a"/></radialGradient><linearGradient id="avZeuGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient></defs><rect width="64" height="64" fill="url(#avBgZeu)"/><polygon points="34,5 25,22 32,22 28,36 41,18 33,18" fill="#fde047" opacity=".35"/><path d="M10 24l14 4 8-12 8 12 14-4-8 14 4 10-18-5-18 5 4-10-8-14z" fill="url(#avZeuGold)" stroke="#fffbeb" stroke-width="1.4" stroke-linejoin="round"/><polygon points="32,21 37,30 32,37 27,30" fill="#fef08a"/><circle cx="28.5" cy="27" r="1.6" fill="#0f172a"/><circle cx="35.5" cy="27" r="1.6" fill="#0f172a"/></svg>`
  },
  ...(() => {
    // Портрети Дороги Олімпу. Рухомі лише світло й тло, силует залишається чітким у бою.
    let serial = 0;
    const path = (fill, d, stroke = "none", width = 2) =>
      `<path fill="${fill}" d="${d}" stroke="${stroke}" stroke-width="${width}"/>`;
    const line = (color, d, width) => path("none", d, color, width);
    const pair = side => side + `<g transform="translate(64 0) scale(-1 1)">${side}</g>`;
    const motion = (kind, art) => `<g class="portrait-${kind}">${art}</g>`;
    const star = (x, y, r) =>
      `<path transform="translate(${x} ${y}) scale(${r})" fill="#fff" d="M0-1 .21-.21 1 0 .21.21 0 1-.21.21-1 0-.21-.21Z"/>`;
    const stops = colors => colors.map((color, i) =>
      `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join("");
    function portrait(id, name, gloryReq, tier, bg, metal, art) {
      const svg = `<svg class="av-svg mkt-portrait portrait-${tier}" viewBox="0 0 64 64" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
        <defs>
          <radialGradient id="ID_bg" cy="46%" r="56%">${stops(bg)}</radialGradient>
          <linearGradient id="ID_metal" gradientUnits="userSpaceOnUse" x1="12" y1="6" x2="35" y2="55">${stops(metal)}</linearGradient>
        </defs>
        <circle cx="32" cy="32" r="32" fill="url(#ID_bg)"/>${art}
      </svg>`;
      return { id, name, gloryReq, get svg() { return svg.replace(/ID_/g, `gloryAv${++serial}_`); } };
    }

    const metal = "url(#ID_metal)", violet = "#100c2c", bronze = "#310e1c";
    const hades = portrait("hades_helm", "Шолом Аїда", 850, "mythic",
      ["#50ecff", "#2451a1", "#31145f", "#090920"],
      ["#f3dfff", "#ae7aff", "#5436ae", "#9763fc", "#322267"],
      // Примарне полум’я і темний отвір шолома.
      motion("flare", pair(
        path("#257be2", "M24 59Q-2 52 3 27L10 35Q6 25 18 9L16 31L24 42Z") +
        path("#58fff9", "M20 55Q7 49 6 38L12 43Q8 32 15 23Q13 38 23 43Z"))) +
      path("#07091e", "M12 29Q12 9 32 9Q52 9 52 29L49 49L32 60L15 49Z", violet) +
      // Вістря, надбрів'я й грановані нащічники.
      pair(
        path(metal, "M31 21L19 16L10 10L14 30L18 32L14 48L28 57L26 41L20 37L19 29L31 34Z", violet) +
        path("#392176", "M12 14L20 24L29 28L30 32L17 27Z") +
        path("#e9cbff", "M11.5 13L20 20L27 22L20 23Z") +
        path("#291a5d", "M20 39L25 42L27 54L19 47Z") +
        path("#bd92ff", "M15 47L18.7 37L19 47L25 54Z") +
        line("#70f6ff", "M14 31L11 46L18 52", 1.4) +
        path("#009cab", "M18 30L30 34L26 38L20 36Z") +
        path("#4afffa", "M18.5 30L29 34L25 36L20 34Z")) +
      motion("pulse", pair(path("#edffff", "M20 31L28 34L24 34.7Z"))) +
      path(metal, "M32 3L44 20L37 28L35 43L32 51L29 43L27 28L20 20Z", violet) +
      path("#39217f", "M32 5L43 20L36 26L32 34Z") +
      path("#d8adff", "M32 5L32 24L26 21Z") +
      path("#241749", "M32 11L37 20L32 30L27 20Z") +
      path("#43f6ff", "M32 14L35 20L32 25L29 20Z") +
      path("#f6ffff", "M32 14V22L29 20Z") +
      path("#dbcaff", "M30 29L32 32V48L30 42Z") +
      motion("rise", star(9, 32, 2.6) + star(49, 15, 3) + star(50, 48, 2)) +
      motion("pulse", star(24, 15, 3.2)));

    const kronos = portrait("kronos", "Титан Кронос", 1400, "legendary",
      ["#ffcb47", "#ec5020", "#8d1520", "#260a24"],
      ["#fffaca", "#ffad24", "#ffed79", "#f67715", "#90331a"],
      // Коло годинника за короною.
      motion("spin",
        '<circle cx="32" cy="32" r="27" fill="none" stroke="#ffc456" stroke-width="1.5" stroke-dasharray="12 2.137"/>' +
        '<circle cx="32" cy="32" r="24" fill="none" stroke="#ffec89" stroke-width="4" stroke-dasharray="1.5 11.066"/>') +
      motion("flare", pair(
        path("#ff6918", "M22 53Q3 49 5 28L12 36L10 17L23 23Z") +
        path("#ffe457", "M20 48L9 37L14 39L12 24L20 31Z"))) +
      // Бронзове обличчя, палаючі очі й борода.
      path("#6b2020", "M13 22L32 18L51 22L48 42L41 53L32 61L23 53L16 42Z", bronze) +
      path("#32101a", "M14 24L32 21L50 24L46 34L35 36L32 32L29 36L18 34Z") +
      pair(
        path("#d8511c", "M15 28L21 35L27 36L20 41L16 36Z") +
        path("#ffac2f", "M16 31L21 35L27 36L20 37Z") +
        path("#ff630e", "M17 27L30 30L27 35L20 33Z") +
        path("#ffffaa", "M18 27L30 31L26 33L21 32Z") +
        path("#ff801d", "M14 38L22 43L29 39L32 44L25 57L22 50L18 51Z", bronze, 1.6) +
        path("#ffd64e", "M16 41L23 46L28 41L24 51L22 48L19 49Z")) +
      motion("pulse", pair(line("#fff", "M21 29L26 31", 1.8))) +
      path("#39121b", "M26 42L32 39L38 42L32 49Z") +
      path("#ff8122", "M32 28L37 37L32 40L27 37Z", bronze, 1.5) +
      path("#ffdd62", "M32 30V38L28 37Z") +
      path(metal, "M22 45L27 48L32 45L37 48L42 45L38 55L32 62L26 55Z", bronze, 1.7) +
      path("#b82f15", "M28 49L32 52L36 49L32 59Z") +
      // Гостра корона з рубіном у центральному зубці.
      path(metal, "M14 29L8 12L22 19L32 3L42 19L56 12L50 29L38 25L32 30L26 25Z", bronze, 2.2) +
      pair(
        path("#c24812", "M11 15L21 22L16 26Z") +
        path("#fff7b1", "M13 16L22 20L28 13L23 23Z") +
        path("#f08513", "M32 6L40 19L37 23L32 19Z")) +
      path("#97172a", "M32 10L38 19L32 27L26 19Z", bronze, 1.5) +
      path("#ff4227", "M32 11L37 19L32 23L27 19Z") +
      path("#fff39f", "M32 12L32 19L27 19Z") +
      motion("pulse", star(31, 17, 3.5)) +
      motion("rise", star(10, 40, 2.6) + star(18, 16, 3) + star(55, 29, 2.5) + star(45, 51, 2)));
    return [hades, kronos];
  })()
];

// Як і в Ринку, кожна копія портрета отримує власні ідентифікатори градієнтів.
const AV_SVG = [];
AVATARS.forEach((av, i) => {
  Object.defineProperty(AV_SVG, i, { enumerable: true, configurable: true, get: () => av.svg });
});

// Спільний каркас для бою, гардероба й нагород, зокрема без модуля Ринку.
// Корпус 92 × 98. Накладки виступають за його межі до 14 одиниць.
window.DCARD_SHIELDS = (function () {
  "use strict";

  const SHIELD_GEOMETRY = {
    heater: {
      bgD: "M1 12L12 2H80L91 12V56Q91 78 46 97Q1 78 1 56Z",
      inD: "M5 14L14 6H78L87 14V56Q87 75 46 92Q5 75 5 56Z"
    },
    chamfer: {
      bgD: "M-2 14L10 1H28L34 6H58L64 1H82L94 14V32L89 37V65L75 82L46 97L17 82L3 65V37L-2 32Z",
      inD: "M2 16L12 5H26L32 10H60L66 5H80L90 16V30L85 35V63L72 79L46 92L20 79L7 63V35L2 30Z"
    },
    kite: {
      bgD: "M0 9L28 5L46 -2L64 5L92 9L85 55L71 73L46 103L21 73L7 55Z",
      inD: "M5 12L29 9L46 2L63 9L87 12L81 53L68 70L46 97L24 70L11 53Z"
    },
    faceted: {
      bgD: "M-2 4L19 8L29 1H63L73 8L94 4L88 30L94 44L82 55L85 68L61 82L46 99L31 82L7 68L10 55L-2 44L4 30Z",
      inD: "M3 9L20 12L30 5H62L72 12L89 9L84 30L89 43L78 54L81 66L59 79L46 93L33 79L11 66L14 54L3 43L8 30Z"
    },
    imperial: {
      bgD: "M-1 8H13Q27 8 33 -2L46 -8L59 -2Q65 8 79 8H93L90 32L86 36V61Q86 81 46 98Q6 81 6 61V36L2 32Z",
      inD: "M4 12H13Q29 12 36 1L46 -4L56 1Q63 12 79 12H88L86 30L82 34V61Q82 78 46 93Q10 78 10 61V34L6 30Z"
    },
    baroque: {
      bgD: "M46 -1Q25 13 10 2C-6 -4 -6 19 7 18Q-3 30 9 40Q15 52 0 61Q4 75 23 78Q37 81 46 99Q55 81 69 78Q88 75 92 61Q77 52 83 40Q95 30 85 18C98 19 98 -4 82 2Q67 13 46 -1Z",
      inD: "M46 4Q25 17 8 6C1 3 1 15 14 14Q1 29 12 37Q20 52 5 63Q10 72 24 74Q37 76 46 91Q55 76 68 74Q82 72 87 63Q72 52 80 37Q91 29 78 14C91 15 91 3 84 6Q67 17 46 4Z"
    }
  };

  function render(meta, uid, drawRelief) {
    const shape = Object.hasOwn(SHIELD_GEOMETRY, meta.shape) ? meta.shape : "heater";
    const geo = SHIELD_GEOMETRY[shape];
    const c = meta.colors;
    const bgId = uid("shBg");
    const sheenId = uid("shHi");
    const tier = meta.rarIdx;
    const relief = drawRelief ? drawRelief(meta, sheenId) : "";
    return `<svg class="shield-frame-svg sh-shape-${shape} sh-tier-${tier}" viewBox="0 0 92 98" preserveAspectRatio="none" overflow="visible" aria-hidden="true">
      <defs>
        <linearGradient id="${bgId}" x1="0" y1="0" x2=".62" y2="1">
          <stop stop-color="${c.disc1}"/>
          <stop offset=".52" stop-color="${c.fill}"/>
          <stop offset="1" stop-color="${c.disc2}"/>
        </linearGradient>
        <linearGradient id="${sheenId}" x1=".18" y1="0" x2=".78" y2="1">
          <stop stop-color="${c.stroke}"/>
          <stop offset=".2" stop-color="#fffef0"/>
          <stop offset=".43" stop-color="${c.fill}"/>
          <stop offset=".72" stop-color="${c.stroke}"/>
          <stop offset="1" stop-color="${tier === 4 ? "#b66a24" : c.disc2}"/>
        </linearGradient>
      </defs>
      <g stroke-linejoin="round">
        <path class="shield-bg-path" d="${geo.bgD}" fill="url(#${bgId})" stroke="${c.stroke}" stroke-width="${tier === 0 ? 1.3 : 1.9}"/>
        <path d="${geo.bgD} ${geo.inD}" fill-rule="evenodd" fill="url(#${sheenId})" opacity="${tier === 0 ? .38 : .88}"/>
        <path class="shield-inner-path" d="${geo.inD}" fill="none" stroke="${c.inner}"/>
        ${tier >= 2 ? `<path d="${geo.inD}" transform="translate(3.22 3.43) scale(.93)" fill="none" stroke="${c.inner}" opacity=".74"/>` : ""}
      </g>
      ${relief}
    </svg>`;
  }
  return { render };
})();

const PL_BANNERS = [
  { id: "obsidian", name: "Темний Обсидіан", theme: "carbon", shape: "heater", rarity: "common",
    shieldColors: { fill: "#1d2435", stroke: "#9daabc", inner: "#aabbd477", glow: "transparent", disc1: "#485269", disc2: "#07090f" } },
  { id: "marble", name: "Античний Мармур", theme: "imperial", shape: "heater", rarity: "common",
    shieldColors: { fill: "#647184", stroke: "#e5dfce", inner: "#fffbeb88", glow: "transparent", disc1: "#d8e1e6", disc2: "#252f3f" } },
  { id: "crimson", name: "Багряний Оксамит", theme: "crimson", shape: "kite", rarity: "rare", variantIdx: 1,
    shieldColors: { fill: "#640e25", stroke: "#efa49a", inner: "#fecdd392", glow: "#fb40552b", disc1: "#bc3146", disc2: "#23040f" } },
  { id: "sapphire", name: "Сапфірова Безодня", theme: "frost", shape: "faceted", rarity: "rare", variantIdx: 2,
    shieldColors: { fill: "#173880", stroke: "#a7d3ff", inner: "#bae6fd99", glow: "#399aff35", disc1: "#367be9", disc2: "#04091a" } },
  { id: "jade", name: "Нефритовий Ліс", theme: "emerald", shape: "baroque", rarity: "rare", variantIdx: 3,
    shieldColors: { fill: "#065543", stroke: "#97e3c1", inner: "#a7f3d08f", glow: "#10b98136", disc1: "#19aa80", disc2: "#031f19" } },
  { id: "bronze", name: "Бронза Гефеста", theme: "imperial", shape: "chamfer", rarity: "common",
    shieldColors: { fill: "#713916", stroke: "#d99a64", inner: "#ffcf9085", glow: "transparent", disc1: "#bf7b47", disc2: "#231105" } },
  { id: "frost", name: "Крижаний Моноліт", theme: "frost", shape: "faceted", fxClass: "sh-fx-frost", gloryReq: 250, rarity: "epic",
    shieldColors: { fill: "#075989", stroke: "#c4f5ff", inner: "#b5edffbd", glow: "#38bdf890", disc1: "#47cbff", disc2: "#061a3d" } },
  { id: "magma", name: "Розпечена Магма", theme: "magma", shape: "baroque", fxClass: "sh-fx-flame", gloryReq: 600, rarity: "epic",
    shieldColors: { fill: "#82192a", stroke: "#ffbb69", inner: "#ffb577bc", glow: "#ff5f1999", disc1: "#ff741a", disc2: "#230514" } },
  { id: "astral", name: "Зоряний Астрал", theme: "astral", shape: "baroque", fxClass: "sh-fx-cosmic", gloryReq: 1000, rarity: "mythic",
    shieldColors: { fill: "#35216a", stroke: "#f0bcff", inner: "#f1bbffca", glow: "#ac52ffa8", disc1: "#9952fc", disc2: "#0e0629" } },
  { id: "imperial", name: "Царський Лавр", theme: "imperial", shape: "imperial", fxClass: "sh-fx-imperial", gloryReq: 1500, rarity: "legendary",
    shieldColors: { fill: "#84400c", stroke: "#ffe49a", inner: "#ffefabe6", glow: "#ffbc29ba", disc1: "#ffcd49", disc2: "#341307" } },
  {
    id: "glacial_bastion",
    name: "Крижаний Бастіон",
    theme: "frost",
    shape: "faceted",
    fxClass: "sh-fx-frost",
    rarity: "epic",
    campaignChapter: 2,
    campaignChestId: "ch2_21",
    snowBlockFx: true,
    desc: "Напівпрозорий гранований льодовий щит із ефектом снігової пилюки при блокуванні удару",
    shieldColors: { fill: "#0c6086", stroke: "#e0f2fe", inner: "#d2f6ffbe", glow: "#38bdf899", disc1: "#93eaff", disc2: "#09244d" }
  },
  {
    id: "aegis_permafrost",
    name: "Егіда Вічної Мерзлоти",
    theme: "frost",
    shape: "imperial",
    fxClass: "sh-fx-frost",
    rarity: "legendary",
    campaignChapter: 2,
    campaignChestId: "ch2_33",
    snowBlockFx: true,
    desc: "Преміальний крижано-золотий щит із анімацією морозного сяйва та сніговою пилюкою",
    shieldColors: { fill: "#095680", stroke: "#ffe59e", inner: "#bcfaffdf", glow: "#5acfffcc", disc1: "#4fcfff", disc2: "#0c1b37" }
  }
].map(banner => {
  const { disc1, fill, disc2 } = banner.shieldColors;
  return { fxClass: "", ...banner, preview: `linear-gradient(155deg, ${disc1}, ${fill} 52%, ${disc2})` };
});

// ===== СОРОЧКИ КАРТ, ТИТУЛИ, 5 ЛІГ ТА «ДОРОГА СЛАВИ» (15 ВІХ) =====
const CARD_BACKS = [
  {
    id: "classic",
    name: "Античний Обсидіан",
    desc: "Класична тильна сторона карт Арени",
    theme: "carbon",
    gloryReq: 0,
    preview: "linear-gradient(150deg, #1f2937 0%, #0f172a 60%, #050811 100%)",
    accent: "#d4af37"
  },
  {
    id: "meander",
    name: "Золотий Меандр",
    desc: "Царський античний орнамент із позолотою",
    theme: "imperial",
    gloryReq: 50,
    preview: "linear-gradient(150deg, #78350f 0%, #3b1904 55%, #120802 100%)",
    accent: "#fde047"
  },
  {
    id: "frost_back",
    name: "Кришталь Борея",
    desc: "Морозне срібло та крижані кристали півночі",
    theme: "frost",
    animClass: "cb-anim-frost",
    gloryReq: 500,
    preview: "linear-gradient(150deg, #0ea5e9 0%, #0c4a6e 55%, #041525 100%)",
    accent: "#bae6fd"
  },
  {
    id: "astral_back",
    name: "Астральна Тканина",
    desc: "Зоряна вуаль небесного пантеону",
    theme: "astral",
    animClass: "cb-anim-singularity",
    gloryReq: 1150,
    preview: "linear-gradient(150deg, #7c3aed 0%, #2e1065 55%, #090318 100%)",
    accent: "#e879f9"
  },
  {
    id: "forge_back",
    name: "Полум'я Гефеста",
    desc: "Розжарені жили вулканічного золота",
    theme: "magma",
    animClass: "cb-anim-inferno",
    gloryReq: 1300,
    preview: "linear-gradient(150deg, #ea580c 0%, #7f1d1d 55%, #160404 100%)",
    accent: "#fdba74"
  },
  {
    id: "blizzard_heart",
    name: "Серце Хуртовини",
    desc: "Темний обсидіан з анімованими крижаними рунами Борея",
    theme: "frost",
    animClass: "cb-anim-frost",
    rarity: "legendary",
    campaignChapter: 2,
    campaignLvl: 10,
    preview: "linear-gradient(150deg, #0f172a 0%, #082f49 52%, #020617 100%)",
    accent: "#7dd3fc"
  }
];

const PROFILE_TITLES = [
  { id: "citizen_polis",      name: "Громадянин Поліса",    color: "#34d399" },
  { id: "hoplite_cadet",      name: "Учень Фаланги",        color: "#60a5fa" },
  { id: "vanguard_victor",    name: "Підкорювач Сходів",    color: "#fb923c" },
  { id: "polis_conqueror",    name: "Підкорювач Поліса",    campaignLvl: 10, color: "#fde047" },
  { id: "blizzard_conqueror", name: "Підкорювач Хуртовини", rarity: "legendary", campaignChapter: 2, campaignChestId: "ch2_33", color: "#7dd3fc" },
  { id: "hydra_slayer",       name: "Володар Боліт",        rarity: "legendary", campaignChapter: 3, campaignLvl: 10, color: "#4ade80" },
  { id: "ichor_master",       name: "Повелитель Іхору",     rarity: "legendary", campaignChapter: 3, campaignChestId: "ch3_33", color: "#fde047" },
  { id: "title_storm",        name: "Гроза Арени",          gloryReq: 900,   color: "#38bdf8" },
  { id: "title_unbeaten",     name: "Непереможний",         gloryReq: 2100,  color: "#f59e0b" },
  { id: "title_olympus",      name: "Володар Олімпу",       gloryReq: 3250,  color: "#e879f9" }
];

const TROPHY_LEAGUES = [
  { id: "bronze",   name: "Бронзова Агора",    min: 0,    max: 499,      color: "#d98a4e", glow: "rgba(217,138,78,.45)",  icon: () => UI_IC.leagueBronze },
  { id: "silver",   name: "Срібний Щит",       min: 500,  max: 1199,     color: "#cbd5e1", glow: "rgba(203,213,225,.45)", icon: () => UI_IC.leagueSilver },
  { id: "gold",     name: "Золотий Лавр",      min: 1200, max: 2199,     color: "#facc15", glow: "rgba(250,204,21,.50)",  icon: () => UI_IC.leagueGold },
  { id: "amethyst", name: "Аметистовий Олімп", min: 2200, max: 3499,     color: "#c084fc", glow: "rgba(192,132,252,.50)", icon: () => UI_IC.leagueAmethyst },
  { id: "titan",    name: "Пантеон Титанів",   min: 3500, max: Infinity, color: "#fbbf24", glow: "rgba(251,191,36,.62)",  icon: () => UI_IC.leagueTitan }
];

const GLORY_ROAD_REWARDS = [
  { id: "gl_100",  trophies: 100,  type: "case",     caseRarity: "common",                       label: "Зелений кейс",      cat: "Кейс" },
  { id: "gl_200",  trophies: 200,  type: "cardBack", itemId: "meander",                          label: "Золотий Меандр",    cat: "Сорочка карт" },
  { id: "gl_300",  trophies: 300,  type: "tokens",   tokenRarity: "common",    amount: 120,      label: "+120 Звичайних",    cat: "Пак жетонів" },
  { id: "gl_400",  trophies: 400,  type: "avatar",   itemId: "gorgon",                           label: "Маска Горгони",     cat: "Аватар" },
  { id: "gl_500",  trophies: 500,  type: "case",     caseRarity: "rare",                         label: "Синій кейс",        cat: "Кейс · Ліга II" },
  { id: "gl_650",  trophies: 650,  type: "banner",   itemId: "frost",                            label: "Крижаний Моноліт",  cat: "Щит бою" },
  { id: "gl_800",  trophies: 800,  type: "tokens",   tokenRarity: "rare",      amount: 60,       label: "+60 Рідкісних",     cat: "Пак жетонів" },
  { id: "gl_900",  trophies: 900,  type: "title",    itemId: "title_storm",                      label: "Гроза Арени",       cat: "Титул" },
  { id: "gl_1050", trophies: 1050, type: "case",     caseRarity: "rare",                         label: "Синій кейс",        cat: "Кейс" },
  { id: "gl_1200", trophies: 1200, type: "avatar",   itemId: "zeus_eagle",                       label: "Орел Зевса",        cat: "Аватар · Ліга III" },
  { id: "gl_1350", trophies: 1350, type: "case",     caseRarity: "epic",                         label: "Фіолетовий кейс",   cat: "Кейс" },
  { id: "gl_1500", trophies: 1500, type: "cardBack", itemId: "frost_back",                       label: "Кришталь Борея",    cat: "Сорочка карт" },
  { id: "gl_1650", trophies: 1650, type: "tokens",   tokenRarity: "epic",      amount: 35,       label: "+35 Епічних",       cat: "Пак жетонів" },
  { id: "gl_1800", trophies: 1800, type: "banner",   itemId: "magma",                            label: "Розпечена Магма",   cat: "Щит бою" },
  { id: "gl_1950", trophies: 1950, type: "case",     caseRarity: "epic",                         label: "Фіолетовий кейс",   cat: "Кейс" },
  { id: "gl_2100", trophies: 2100, type: "title",    itemId: "title_unbeaten",                   label: "Непереможний",      cat: "Титул" },
  { id: "gl_2200", trophies: 2200, type: "case",     caseRarity: "mythic",                       label: "Червоний кейс",     cat: "Кейс · Ліга IV" },
  { id: "gl_2350", trophies: 2350, type: "avatar",   itemId: "hades_helm",                       label: "Шолом Аїда",        cat: "Аватар" },
  { id: "gl_2500", trophies: 2500, type: "tokens",   tokenRarity: "mythic",    amount: 20,       label: "+20 Міфічних",      cat: "Пак жетонів" },
  { id: "gl_2650", trophies: 2650, type: "banner",   itemId: "astral",                           label: "Зоряний Астрал",    cat: "Щит бою" },
  { id: "gl_2800", trophies: 2800, type: "case",     caseRarity: "epic",                         label: "Фіолетовий кейс",   cat: "Кейс" },
  { id: "gl_2950", trophies: 2950, type: "cardBack", itemId: "astral_back",                      label: "Астральна Тканина", cat: "Сорочка карт" },
  { id: "gl_3100", trophies: 3100, type: "case",     caseRarity: "mythic",                       label: "Червоний кейс",     cat: "Кейс" },
  { id: "gl_3250", trophies: 3250, type: "title",    itemId: "title_olympus",                    label: "Володар Олімпу",    cat: "Титул" },
  { id: "gl_3400", trophies: 3400, type: "cardBack", itemId: "forge_back",                       label: "Полум'я Гефеста",   cat: "Сорочка карт" },
  { id: "gl_3500", trophies: 3500, type: "case",     caseRarity: "legendary",                    label: "Легендарний кейс",  cat: "Кейс · Ліга V" },
  { id: "gl_3650", trophies: 3650, type: "avatar",   itemId: "kronos",                           label: "Титан Кронос",      cat: "Аватар" },
  { id: "gl_3800", trophies: 3800, type: "tokens",   tokenRarity: "legendary", amount: 5,        label: "+5 Легендарних",    cat: "Пак жетонів" },
  { id: "gl_3950", trophies: 3950, type: "banner",   itemId: "imperial",                         label: "Царський Лавр",     cat: "Щит бою" },
  { id: "gl_4100", trophies: 4100, type: "case",     caseRarity: "legendary",                    label: "Легендарний кейс",  cat: "Фінальна скриня" }
];

const SPEC_POOL = ["s", "f", "m", "z", "x", "u", "w", "i", "e", "c", "Σ", "Θ", "Λ", "Ψ", "Π", "Ξ", "Υ", "N"];
function isSp(t) { return SPEC_POOL.includes(t); }
const FIRST_PRIORITY_SPECS = ["s", "m", "i", "Ξ", "Λ"];
function isFirstPrioritySpec(t) { return FIRST_PRIORITY_SPECS.includes(t); }

const $ = id => document.getElementById(id);

const CODEX_TACTICS = {
 d: [
 "Надійна базова атака для розвідки першим ходом або добивання без зайвого ризику.",
 "Збалансований удар середньої сили — добре пробиває слабкий захист на початку партії.",
 "Потужний фіолетовий удар із водяним вихором — змушує ворога витрачати щит або дорогий хіл.",
 "Один із найсильніших звичайних ударів — небезпечний навіть проти гравця з високим HP.",
 "Колосальна разова шкода (−50 HP): здатна переламати дуель одним влучанням зверху."
 ],
 p: [
 "Повільно виснажує ціль на 14 HP за 2 кола. Ідеально кидати на старті, доки у ворога немає очищення.",
 "Стабільна отрута на 2 кола, ефекти складаються з іншими токсинами.",
 "Довга отрута на 3 кола (30 HP сумарно) — створює постійний тиск на лікування суперника.",
 "Важкий токсин на 3 кола — змушує ворога шукати Благословення Ра або терміновий хіл.",
 "Найдовша отрута в грі (56 HP за 4 кола) — повільний вирок без очищення."
 ],
 h: [
 "Швидке базове лікування для вирівнювання дрібних розмінів.",
 "Середнє миттєве зцілення — допомагає вийти із зони добивання.",
 "Сильний фіолетовий хіл (+22 HP), здатний нівелювати середню атаку ворога.",
 "Потужне відновлення (+30 HP) у критичний момент дуелі.",
 "Найбільший миттєвий хіл у грі (+45 HP) — миттєво повертає в бій навіть із критичного стану."
 ],
 g: [
 "Дає +12 HP за 2 кола — вигідніше за миттєвий хіл, якщо ти не боїшся померти в цьому раунді.",
 "Плавна регенерація на 2 кола, добре поєднується із захисними картами.",
 "Тривала регенерація на 3 кола (+27 HP сумарно) — забезпечує перевагу в затяжному бою.",
 "Потужне відновлення (+36 HP за 3 кола), але вразливе до Прокляття Ереба чи Кайданів Фантома.",
 "Ефірне безсмертя (+56 HP за 4 кола) — робить тебе майже невразливим до періодичної шкоди."
 ],
 S: ["Зелений валун на 10 шкоди, який 1 раз за бій повертається в руку посиленим до 13 шкоди — ідеально для затяжних дуелей."],
 I: ["Найдешевший удар у грі (12 HP): проста палиця для розвідки першим ходом."],
 J: ["Тихий і швидкий зелений удар на 12 HP — без умов і сюрпризів."],
 M: ["Зелена карта прямого удару (13 HP): трохи важча за звичайний Кремінь."],
 O: ["Найсильніша зелена атака (14 HP) — близька дистанція без жодних умов."],
 Q: ["Б'є на 15 HP, а по ворогу під отрутою, горінням чи льодом — одразу на 21. Ідеальне продовження після дебафа."],
 R: ["Надійний синій постріл на 18 HP, який не залежить від жодних умов."],
 U: ["Синя атака на 18 HP — стабільна основа для будь-якої розкладки."],
 V: ["Шипована булава на 18 HP: збалансований синій удар."],
 X: ["Найсильніший простий синій удар (19 HP) — важкий молот без умов."],
 Y: ["Два швидкі удари по 12 HP поспіль — разом 24 HP одним ходом."],
 Z: ["Завдає 23 HP і прошиває Егіду: ворог не зможе заблокувати цей удар спецкартою."],
 1: ["Дешеве миттєве зцілення (+9 HP) для вирівнювання дрібних розмінів."],
 2: ["Просте зелене лікування (+11 HP) — трохи краще за Оливку."],
 3: ["Синє лікування на +14 HP — допомагає вийти із зони добивання."],
 4: ["Синє лікування на +16 HP без жодних умов."],
 5: ["Найсильніше просте синє лікування (+17 HP)."],
 6: ["Якщо твоє здоров'я нижче 30 HP, аптечка відновлює +20 HP замість +13."],
 y: ["Охолоджує ворога: не лише б'є на 14 HP, а й ріже його наступну атаку на 5 — чудово проти важких ударів."],
 D: ["Найкращий «опенер» на старті бою: якщо у цілі понад 80 HP, б'є критичними −22 HP замість −16."],
 P: ["Зелений токсин-гібрид: 7 прямої шкоди + отрута −4 HP на 2 кола (15 HP сумарно)."],
 H: ["Карта-камбек: прибережи її до падіння нижче 40 HP, щоб отримати посилений приплив +26 HP."],
 F: ["Якщо на тобі немає отрути, горіння чи інших дебафів, відновлює +21 HP замість +16."],
 T: ["Дає +10 HP та накладає синій купол-панцир, який поглинає 25% шкоди від наступної атаки ворога."],
 j: ["Майстер засідки: при атаці першим б'є на 22 HP, але якщо ти захищаєшся (ходиш другим) — завдає нищівні 29 HP!"],
 l: ["Контр-хіл: б'є на 22 HP і накладає Кайдани Фантома — наступне лікування або регенерація ворога згорає у полум'ї."],
 A: ["Ламає чергу ходу: у своїй наступній дуелі уповільнений ворог втрачає атаку і змушений ходити другим."],
 C: ["Азартний обсидіановий клинок: викидає випадково від 5 до 35 шкоди (30–35 — золотий КРИТ!)."],
 W: ["Помста за отриманий удар: якщо в попередній дуелі ти отримав шкоду, батіг б'є на −28 HP замість −21."],
 a: ["Завдає 30 шкоди одразу та підпалює ціль ще на −15 HP наприкінці наступного кола (45 HP сумарно)."],
 q: ["Б'є на 22 HP та перетворює 1 випадкову карту в руці ворога на камінь на 2 кола (не спрацьовує, якщо залишиться менше 2 карт)."],
 G: ["26 шкоди ударом і по 9 від горіння наприкінці цього й наступного кола (44 загалом)."],
 L: ["Зброя відчаю: коли твоє здоров'я падає нижче 50 HP, спис завдає критичні −42 HP замість −34."],
 E: ["Пастка проти лікування: завдає 14 HP і перетворює наступний хіл або регенерацію ворога на пряму шкоду по ньому ж!"],
 t: ["Відновлює +30 HP та оточує тебе лозою шипів на 2 удари — нападник отримує назад 35% своєї шкоди."],
 B: ["Мииттєво лікує на +28 HP та запускає регенерацію +10 HP на 2 кола (48 HP сумарного зцілення)."],
 K: ["Лікує на +25 HP та назавжди підсилює 1 випадкову карту атаки в твоїй руці на +8 шкоди."],
 o: ["Нищівний удар молотом на 40 HP, який розбиває щит/дзеркало цілі та розсіює всі її позитивні бафи."],
 v: ["Вампірський укус: витягує 25 HP із супротивника і лікує за фактично відібрані HP."],
 k: ["Найвища фіксована разова шкода в грі (−60 HP) зі звуковим оглушенням."],
 b: ["Потужна ударна хвиля на −55 HP, що розколює стіл."],
 r: ["Інвестиція в довгий бій: +30 HP одразу та вічні +10 HP наприкінці кожного кола до кінця партії."],
 n: ["Повний порятунок: +40 HP і миттєве спалення всіх дебафів (отрути, горіння, льоду, смоли, кайданів, прокляття)."],
 s: ["Ідеальний захист: блокує пряму атаку або отруту та б'є у відповідь на 50% сили (або +6 HP, якщо ворог не атакував)."],
 m: ["Фізичне дзеркало на столі: відбиває 100% шкоди або отрути назад у того, хто атакував."],
 z: ["Швидкий розряд блискавки (75% шкоди), який оглушує ціль — якщо ти ходиш першим, ворог пропускає удар у відповідь."],
 x: ["Межа смерті: завдає −32 HP, а якщо у цілі ≤ 30 HP — миттєва страта на −65 HP! За добивання цілі ти відновлюєш +15 HP."],
 f: ["Розжарення кузні: завдає −34 HP, підпалює ціль (Горіння −7×2 раунди) та накладає баф «Розжарена зброя» (+25% до твоєї наступної карти шкоди)."],
 u: ["Чим ближче ти до поразки, тим сильніший удар: шкода дорівнює твоє максимальне HP мінус поточне."],
 w: ["Повний переворот партії: ти і твій опонент у дуелі міняєтеся всіма картами в руках через портал у центрі столу. У рейтингу кожна рука отримує випадкові карти тієї ж рідкості на один хід."],
 i: ["Крижаний панцир + Відплата: наступна вхідна атака завдає тобі лише 40% шкоди, а заблоковані 60% миттєво відбиваються назад кригою! Також заморожує спецкарту ворога на 1 хід."],
 e: [`Азартна рулетка 4 мастей: ${UI_IC.suitSpade} −40 через щити · ${UI_IC.suitHeart} +30 HP і −30% сили ворогу · ${UI_IC.suitDiamond} −15 HP і +10 усій атаці в руці · ${UI_IC.suitClub} −20 HP і скидання карти ворога.`],
 c: ["Ртутне дзеркало: копіює карту, яку виклав опонент у цій дуелі, та розігрує її зі збільшеною силою 125% (×1.25)."],
 N: ["Грай, коли у суперника більше HP. За 20 проти 80 обидва отримаєте по 50 HP."],
 7: ["Пожирання надлишку: б'є на −20 HP, а якщо у ворога більше здоров'я, ніж у тебе, додає половину різниці (до +14 HP, разом до −34 HP!)."],
 8: ["П'янкий туман: відновлює +16 HP одразу, дає регенерацію +8 HP на 2 кола (+32 HP сумарно) та ріже наступну атаку ворога на −5 HP."],
 9: ["Золота легендарка для масових боїв: завдає 46 шкоди у дуелі. За столом із трьома й більше гравцями завдає 35 основній цілі, розколюється на золоті уламки й додатково б'є всіх інших суперників по −10 HP."],
 0: ["Жадібний вампіризм: стискає суперника золотою хваткою на −30 HP і перетягує потік рідкого золота на +15 HP собі (сумарна перевага в 45 HP)."],
 α: ["Простий і надійний зелений удар (−12 HP) з пращі без зайвих умов."],
 β: ["Швидкий зелений удар гарпії (−12 HP) для впевненого старту дуелі."],
 γ: ["Важкий каменярський молот (−13 HP) — стабільна зелена атака."],
 δ: ["Влучний метальний дротик пельтаста (−14 HP) без залежності від статусів."],
 ε: ["Чистий зелений удар (−13 HP) — гострий кривий ніж найманця."],
 ζ: ["Якщо ціль чиста (без жодних активних бафів чи дебафів), клинок б'є морозним бонусом на −21 HP замість −17 HP."],
 η: ["Надійна відповідь проти дебафів: пробиває охолодження, слабкість і мороз −50%, але зупиняється важкими щитами та дзеркалами."],
 θ: ["Фіолетовий фінішер: коли здоров'я ворога падає до ≤ 40 HP, нитка долі обривається й удар зростає з −22 до −30 HP."],
 ι: ["Завдає −24 HP та накладає «Дезорієнтацію» на 1 хід — наступна карта лікування ворога відновить лише половину здоров'я."],
 κ: ["Зброя берсерка: коли твоє здоров'я ≤ 50 HP, лють бога війни посилює удар із −32 до нищівних −42 HP."],
 λ: ["Ідеальний комбо-фінішер під отруту, горіння чи смолу: розбиває негативні статуси ворога і додає +12 чистої магматичної шкоди зверху!"],
 μ: ["Високий сумарний тиск (−28 HP + отрута −15×2 кола), але токсична віддача знімає −8 HP з тебе самого."],
 ν: ["Покарання для любителів лікування: якщо ворог уже лікувався в дуелі або має активну регенерацію, кара б'є на −44 HP замість −36 HP."],
 ξ: ["Ультимативний грім Олімпу (−45 HP): знімає всі щити, бар'єри й регенерацію цілі та додає +15 HP (−60 HP), якщо на ворогу було ≥ 2 активні ефекти."],
 ω: ["Вирок Стіксу (−40 HP): миттєво страчує ціль із ≤ 35 HP крізь дрібні щити, а якщо ворог виживає — викрадає 1 випадкову карту з його руки!"],
 π: ["Найдоступніше зелене зцілення (+10 HP) — зручне для м’якого темпу та вирівнювання HP без зайвих витрат бюджету."],
 ρ: ["Стабільна зелена квітка на +12 HP — перевершує базову Оливку без жодних умов."],
 σ: ["Просте зелене лікування (+11 HP) для надійної підтримки на початку бою."],
 τ: ["Зіграй цю карту як свій найперший хіл у партії, щоб отримати підсилені +22 HP замість +16 HP!"],
 υ: ["Ідеальна карта для відіграшу: якщо твій запас здоров’я нижчий за ворожий, вітер Зефіра відновлює +22 HP."],
 φ: ["Контр-хід після великого лікування суперника: додає 25% від його останнього хілу (до +10 HP, разом до +29 HP)."],
 χ: ["Комбінація миттєвого лікування (+18 HP) та регенерації (+6 HP × 2 кола). Пильнуй: під час «Горіння» вогнище не лікує."],
 ψ: ["Рятівна карта при ≤ 45 HP: не лише відновлює +20 HP, а й миттєво знімає 1 активний дебаф, не чіпаючи твої бафи."],
 Γ: ["Комбо-хіл: після будь-якої твоєї атаки в поточному колі Ехо Аркадії дарує +25 HP замість +17 HP."],
 Δ: ["Потужний червоний хіл (+34 HP) із прихованим ударом у кінці кола (−8 HP ворогу) — здатен добити суперника після обміну."],
 Φ: ["Найкращий щит проти Аґнеястри та Колісниці Геліоса: гасить «Горіння» з бонусом +10 HP (+38 HP) і дає імунітет на 2 кола."],
 Ω: ["Велична легендарка виживання: +35 HP одразу, +12 HP × 3 кола та одноразовий порятунок від смерті («Коріння Життя» → 15 HP)."],
 Σ: ["Сліпуче самолюбство: якщо остання зіграна карта опонента в раунді була атакою — б’є його на 75% її шкоди; якщо лікуванням — лікує тебе на 100% її значення; інакше дає +22 HP та +12 броні."],
 Θ: ["Петля часу: завдає −22 HP та накладає «Викривлення часу» — блокує найсильнішу карту шкоди в руці ворога на 1 хід, знижує її базову силу на −25% до кінця матчу та подовжує всі негативні ефекти на +1 раунд."],
 Λ: ["Порятунок з Лабіринту: зменшує вхідну шкоду в дуелі на 65%, повністю очищає всі дебафи (+18 HP, якщо був хоч 1 дебаф) та замінює 1 найслабшу карту в твоїй руці на нову випадкову."],
 Ψ: ["Ризиковий розмін: жертвуєш 15 HP, щоб завдати нищівні −38 HP; якщо після жертви в тебе ≤ 35 HP, віддача темряви повертає +15 HP."],
 Π: ["Найвигідніше крутити колесо, коли в руці є три слабкі карти нижче легендарної рідкості. Щит прикриє від удару, а +15 можна зберегти до потрібної атаки або лікування."],
 Ξ: ["Примарний крок: накладає статус «Тінь Гермеса» до наступної атаки — 65% шанс повністю ухилитися (ігнор шкоди й ефектів) і миттєво контратакувати на −20 HP; при провалі (35%) дарує +15 HP після удару, якщо ти вижив."],
 Υ: ["Поклик безодні: викрадає найсильнішу карту лікування або захисту з руки опонента та додає її тобі (замінюючи найслабшу при повній руці). Якщо красти нічого — завдає −30 прямої шкоди."],
 Χ: ["Потрійне розтерзання (3 укуси по 13 шкоди = 39): 1-й укус знімає щити/захисні бафи цілі, 2-й накладає кровотечу (−6×2 раунди), 3-й завдає 13 чистої шкоди напряму в HP."],
 Б: ["Чиста зелена базова атака (−12 HP) бронзовим списом гопліта без зайвих умов."],
 Д: ["Точний прямий постріл срібною стрілою Артеміди (−12 HP) для впевненого темпу."],
 Г: ["Еталон чистої зеленої сили (−13 HP): важкий таран бронзовим щитом гопліта."],
 П: ["Темпова праща: −9 HP базово, але якщо атакуєш першим у дуелі — камінь б’є на −12 HP!"],
 Ц: ["Укус пекельного пса: −8 HP одразу та «Кровотеча» −4 HP на 2 раунди (16 HP сумарно)."],
 Ж: ["Антищитова іскра: −10 HP, або −13 HP по активному щиту/панциру/шипам (і пробиває іскрою Егіду на −3 HP)."],
 Ш: ["Тактичний прибій: завдає −9 HP та змиває 1 позитивний ефект суперника (панцир, шипи, регенерацію тощо)."],
 Ю: ["Крижаний порив: завдає −10 HP та ріже лікування ворога на −30% до кінця поточного раунду."],
 Ф: ["Синя карта-камбек: −16 HP базово, але якщо у тебе менше 40 HP — спалахує крилами Фенікса на −23 HP!"],
 Й: ["Комбо-детонатор (−20 HP): миттєво підриває всю активну отруту й кровотечу на цілі за подвійною шкодою (×2) та знімає ці дебафи."],
 И: ["Відплата (−15 HP): додає до удару шкоду, яку ти втратив у попередньому раунді (до +12, максимум −27 HP)."],
 Ч: ["Азартний кидок двох кісток (10–28 шкоди): при дублі (однакові грані) завдає максимальні −28 HP та додатково лікує тебе на +6 HP!"],
 Щ: ["Вирок судді (−31 HP): якщо в руці суперника більше карт лікування, ніж у тебе, молот Міноса б’є на −41 HP!"],
 Я: ["Наростаючий жар (−26 HP): додає +5 шкоди за кожну карту, яку ворог уже зіграв у цьому матчі (максимум +15, до −41 HP)."],
 Ї: ["Тактична розвідка (−28 HP): пробиває ворога й відкриває тобі до 2 випадкових карт у його руці на наступний раунд у вікні «Око Афіни»."],
 Л: ["Плутанина лабіринту (−26 HP): накладає «Лабіринт» — наступного ходу суперник змушений розіграти випадкову карту з руки наосліп."],
 Є: ["Легендарний хаос (−25–45 HP): завдає випадкову шкоду й накладає 3 різні ефекти з пулу (отрута 4×2, горіння 4×2, заморозка, вампіризм 35%, очищення бафів)."],
 Н: ["Зіграй другим номером проти атаки. Якщо після удару в тебе менше HP, спис завдасть 22 шкоди."],
 е: ["Перелив. За 96 зі 100 HP ти відновиш 4 HP й отримаєш 8 щита. Навіть за повного здоров’я чаша дає щит."],
 А: ["Відповідай на лікування другим номером. Навіть за повного HP суперника Печатка завдасть 40 шкоди, якщо його карта лікування спрацювала."],
 Т: ["За рівного HP Терези завдають 45 шкоди. Якщо ходиш другим, враховуй, що перша карта може змінити вирок."],
 Ґ: ["Легендарний заряд Сонця (−30 HP): поки карта лежить у руці, наприкінці кожного раунду її базова сила зростає на +5 (до максимуму −55 HP)!"],
 б: ["Зелений лист-рятівник: відновлює +10 HP, або +14 HP, якщо в минулому колі ти отримав шкоду від ворога."],
 г: ["Швидка перев'язка: відновлює +9 HP та дає +4 тимчасового щита на 1 хід (зникає на початку твого наступного ходу, якщо не збитий)."],
 д: ["Запас мандрівника: відновлює +8 HP одразу, а якщо на тобі немає активної регенерації — дарує ще +5 HP на початку наступного кола!"],
 ж: ["Наростаючий хіл: відновлює +10 HP + додатково +2 HP за кожну карту лікування, зіграну тобою раніше в цьому матчі."],
 з: ["Цілюща свіжість: відновлює +11 HP та скорочує тривалість усіх активних негативних ефектів на тобі на 1 коло (ефекти з тривалістю ≤ 0 одразу знімаються)."],
 и: ["Єгипетський оберег: відновлює +14 HP та дає +7 щита; якщо на тобі вже є будь-який активний щит (> 0) — бонус подвоюється до +14 щита!"],
 й: ["Лісовий спокій: відновлює +12 HP одразу; якщо ворог не завдасть тобі шкоди по HP за це коло — наприкінці кола ти відновиш ще +11 HP!"],
 л: ["Рятунок у критичну мить: відновлює +19 HP, а якщо перед лікуванням у тебе < 35 HP — відновлює +29 HP та дає +5 до шкоди твоєї наступної атаки!"],
 м: ["Магія Купальської ночі: відновлює +18 HP та назавжди підвищує 1 випадкову зелену або синю карту в твоїй руці на +1 рідкість із пропорційним посиленням сили!"],
 п: ["Кам'яна шкіра на 2 кола: відновлює +26 HP та зменшує будь-яку вхідну атаку ворога на 5 одиниць шкоди (мінімум до 0)."],
 ф: ["Вогняне відлуння: відновлює +25 HP та заряджає тебе «Драконячою кров'ю» — наступна зіграна карта лікування спрацює двічі (100% + одразу 50% сили)!"],
 ц: ["Громовий заряд: відновлює +27 HP та назавжди додає +10 до шкоди найслабшій карті атаки у твоїй руці на решту матчу!"],
 ч: ["Дари безсмертя: назавжди збільшує твій максимум здоров'я на +15 HP у цьому бою (стекується з Вівтарем у Турнірі!) та відновлює +42 HP."],
 ш: ["Велика трансмутація: відновлює +35 HP, дає +15 щита та перетворює кожен активний дебаф на тобі на регенерацію +9 HP/коло на 2 кола!"],
 щ: ["Постійна аура життя: відновлює +38 HP та до кінця бою посилює всі твої майбутні карти лікування (і їх миттєве зцілення) на +25%!"]
};

const CODEX_ENTRIES = [
 // 0: ЗЕЛЕНА РІДКІСТЬ (r = 0, 1 бал)
 { t: "d", r: 0, cat: "dmg", tier: "Базова · 1 бал" },
 { t: "h", r: 0, cat: "heal", tier: "Базова · 1 бал" },
 { t: "p", r: 0, cat: "dmg", tier: "Базова (DoT) · 1 бал" },
 { t: "g", r: 0, cat: "heal", tier: "Базова (HoT) · 1 бал" },
 { t: "S", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "P", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "Б", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "Д", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "Г", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "П", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "Ц", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "Ж", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "Ш", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "Ю", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "I", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "J", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "M", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "O", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "α", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "β", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "γ", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "δ", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "ε", r: 0, cat: "dmg", tier: "Унікальна · 1 бал" },
 { t: "1", r: 0, cat: "heal", tier: "Унікальна · 1 бал" },
 { t: "2", r: 0, cat: "heal", tier: "Унікальна · 1 бал" },
 { t: "π", r: 0, cat: "heal", tier: "Унікальна · 1 бал" },
 { t: "ρ", r: 0, cat: "heal", tier: "Унікальна · 1 бал" },
 { t: "σ", r: 0, cat: "heal", tier: "Унікальна · 1 бал" },
 { t: "б", r: 0, cat: "heal", tier: "Унікальна · 1 бал" },
 { t: "г", r: 0, cat: "heal", tier: "Унікальна · 1 бал" },
 { t: "д", r: 0, cat: "heal", tier: "Унікальна · 1 бал" },
 { t: "ж", r: 0, cat: "heal", tier: "Унікальна · 1 бал" },
 { t: "з", r: 0, cat: "heal", tier: "Унікальна · 1 бал" },


 // 1: СИНЯ РІДКІСТЬ (r = 1, 2 бали)
 { t: "d", r: 1, cat: "dmg", tier: "Базова · 2 бали" },
 { t: "h", r: 1, cat: "heal", tier: "Базова · 2 бали" },
 { t: "p", r: 1, cat: "dmg", tier: "Базова (DoT) · 2 бали" },
 { t: "g", r: 1, cat: "heal", tier: "Базова (HoT) · 2 бали" },
 { t: "y", r: 1, cat: "dmg", tier: "Унікальна · 2 бали" },
 { t: "D", r: 1, cat: "dmg", tier: "Унікальна · 2 бали" },
 { t: "H", r: 1, cat: "heal", tier: "Унікальна · 2 бали" },
 { t: "F", r: 1, cat: "heal", tier: "Унікальна · 2 бали" },
 { t: "T", r: 1, cat: "heal", tier: "Унікальна · 2 бали" },
 { t: "Q", r: 1, cat: "dmg", tier: "Унікальна · 2 бали" },
 { t: "R", r: 1, cat: "dmg", tier: "Унікальна · 2 бали" },
 { t: "U", r: 1, cat: "dmg", tier: "Унікальна · 2 бали" },
 { t: "V", r: 1, cat: "dmg", tier: "Унікальна · 2 бали" },
 { t: "X", r: 1, cat: "dmg", tier: "Унікальна · 2 бали" },
 { t: "ζ", r: 1, cat: "dmg", tier: "Унікальна · 2 бали" },
 { t: "η", r: 1, cat: "dmg", tier: "Унікальна · 2 бали" },
 { t: "Н", r: 1, cat: "dmg", tier: "Синя · 2 бали" },
 { t: "Ф", r: 1, cat: "dmg", tier: "Унікальна · 2 бали" },
 { t: "3", r: 1, cat: "heal", tier: "Унікальна · 2 бали" },
 { t: "4", r: 1, cat: "heal", tier: "Унікальна · 2 бали" },
 { t: "5", r: 1, cat: "heal", tier: "Унікальна · 2 бали" },
 { t: "6", r: 1, cat: "heal", tier: "Унікальна · 2 бали" },
 { t: "τ", r: 1, cat: "heal", tier: "Унікальна · 2 бали" },
 { t: "υ", r: 1, cat: "heal", tier: "Унікальна · 2 бали" },
 { t: "и", r: 1, cat: "heal", tier: "Унікальна · 2 бали" },
 { t: "й", r: 1, cat: "heal", tier: "Унікальна · 2 бали" },


 // 2: ФІОЛЕТОВА РІДКІСТЬ (r = 2, 3 бали)
 { t: "d", r: 2, cat: "dmg", tier: "Базова · 3 бали" },
 { t: "h", r: 2, cat: "heal", tier: "Базова · 3 бали" },
 { t: "p", r: 2, cat: "dmg", tier: "Базова (DoT) · 3 бали" },
 { t: "g", r: 2, cat: "heal", tier: "Базова (HoT) · 3 бали" },
 { t: "j", r: 2, cat: "dmg", tier: "Епічна · 3 бали" },
 { t: "l", r: 2, cat: "dmg", tier: "Епічна · 3 бали" },
 { t: "A", r: 2, cat: "dmg", tier: "Епічна · 3 бали" },
 { t: "C", r: 2, cat: "dmg", tier: "Епічна · 3 бали" },
 { t: "W", r: 2, cat: "dmg", tier: "Епічна · 3 бали" },
 { t: "Y", r: 2, cat: "dmg", tier: "Епічна · 3 бали" },
 { t: "Z", r: 2, cat: "dmg", tier: "Епічна · 3 бали" },
 { t: "7", r: 2, cat: "dmg", tier: "Епічна · 3 бали" },
 { t: "θ", r: 2, cat: "dmg", tier: "Епічна · 3 бали" },
 { t: "ι", r: 2, cat: "dmg", tier: "Епічна · 3 бали" },
 { t: "Й", r: 2, cat: "dmg", tier: "Епічна · 3 бали" },
 { t: "И", r: 2, cat: "dmg", tier: "Епічна · 3 бали" },
 { t: "Ч", r: 2, cat: "dmg", tier: "Епічна · 3 бали" },
 { t: "8", r: 2, cat: "heal", tier: "Епічна · 3 бали" },
 { t: "φ", r: 2, cat: "heal", tier: "Епічна · 3 бали" },
 { t: "χ", r: 2, cat: "heal", tier: "Епічна · 3 бали" },
 { t: "ψ", r: 2, cat: "heal", tier: "Епічна · 3 бали" },
 { t: "Γ", r: 2, cat: "heal", tier: "Епічна · 3 бали" },
 { t: "е", r: 2, cat: "heal", tier: "Перелив · 3 бали" },
 { t: "л", r: 2, cat: "heal", tier: "Епічна · 3 бали" },
 { t: "м", r: 2, cat: "heal", tier: "Епічна · 3 бали" },
 { t: "s", r: 2, cat: "spec", tier: "Спецкарта (Фіолет.–Лег.)" },
 { t: "m", r: 2, cat: "spec", tier: "Спецкарта (Фіолет.–Лег.)" },
 { t: "z", r: 2, cat: "spec", tier: "Спецкарта (Фіолет.–Лег.)" },
 { t: "Υ", r: 2, cat: "spec", tier: "Спецкарта (Фіолет.–Лег.)" },

 // 3: ЧЕРВОНА РІДКІСТЬ (r = 3, 4 бали)
 { t: "d", r: 3, cat: "dmg", tier: "Базова · 4 бали" },
 { t: "h", r: 3, cat: "heal", tier: "Базова · 4 бали" },
 { t: "p", r: 3, cat: "dmg", tier: "Базова (DoT) · 4 бали" },
 { t: "g", r: 3, cat: "heal", tier: "Базова (HoT) · 4 бали" },
 { t: "a", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "q", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "G", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "L", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "E", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "0", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "κ", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "λ", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "μ", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "ν", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "Щ", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "А", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "Я", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "Ї", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "Л", r: 3, cat: "dmg", tier: "Міфічна · 4 бали" },
 { t: "t", r: 3, cat: "heal", tier: "Міфічна · 4 бали" },
 { t: "B", r: 3, cat: "heal", tier: "Міфічна · 4 бали" },
 { t: "K", r: 3, cat: "heal", tier: "Міфічна · 4 бали" },
 { t: "Δ", r: 3, cat: "heal", tier: "Міфічна · 4 бали" },
 { t: "Φ", r: 3, cat: "heal", tier: "Міфічна · 4 бали" },
 { t: "п", r: 3, cat: "heal", tier: "Міфічна · 4 бали" },
 { t: "ф", r: 3, cat: "heal", tier: "Міфічна · 4 бали" },
 { t: "ц", r: 3, cat: "heal", tier: "Міфічна · 4 бали" },
 { t: "x", r: 3, cat: "spec", tier: "Спецкарта (Фіолет.–Лег.)" },
 { t: "f", r: 3, cat: "spec", tier: "Спецкарта (Фіолет.–Лег.)" },
 { t: "u", r: 4, cat: "spec", tier: "Легендарна Спецкарта" },
 { t: "w", r: 3, cat: "spec", tier: "Спецкарта (Фіолет.–Лег.)" },
 { t: "i", r: 3, cat: "spec", tier: "Спецкарта (Фіолет.–Лег.)" },
 { t: "Σ", r: 3, cat: "spec", tier: "Червона Спецкарта" },
 { t: "Θ", r: 3, cat: "spec", tier: "Червона Спецкарта" },
 { t: "Λ", r: 3, cat: "spec", tier: "Червона Спецкарта" },
 { t: "Ξ", r: 3, cat: "spec", tier: "Червона Спецкарта" },

 // 4: ЛЕГЕНДАРНА РІДКІСТЬ (r = 4, 5 балів)
 { t: "d", r: 4, cat: "dmg", tier: "Легендарна · 5 балів" },
 { t: "h", r: 4, cat: "heal", tier: "Легендарна · 5 балів" },
 { t: "p", r: 4, cat: "dmg", tier: "Легендарна (DoT) · 5 балів" },
 { t: "g", r: 4, cat: "heal", tier: "Легендарна (HoT) · 5 балів" },
 { t: "o", r: 4, cat: "dmg", tier: "Позабюджетна Легендарка" },
 { t: "v", r: 4, cat: "dmg", tier: "Позабюджетна Легендарка" },
 { t: "k", r: 4, cat: "dmg", tier: "Позабюджетна Легендарка" },
 { t: "b", r: 4, cat: "dmg", tier: "Позабюджетна Легендарка" },
 { t: "9", r: 4, cat: "dmg", tier: "Позабюджетна Легендарка" },
 { t: "ξ", r: 4, cat: "dmg", tier: "Позабюджетна Легендарка" },
 { t: "ω", r: 4, cat: "dmg", tier: "Позабюджетна Легендарка" },
 { t: "Є", r: 4, cat: "dmg", tier: "Позабюджетна Легендарка" },
 { t: "Ґ", r: 4, cat: "dmg", tier: "Позабюджетна Легендарка" },
 { t: "Χ", r: 4, cat: "dmg", tier: "Позабюджетна Легендарка" },
 { t: "r", r: 4, cat: "heal", tier: "Позабюджетна Легендарка" },
 { t: "n", r: 4, cat: "heal", tier: "Позабюджетна Легендарка" },
 { t: "Ω", r: 4, cat: "heal", tier: "Позабюджетна Легендарка" },
 { t: "ч", r: 4, cat: "heal", tier: "Позабюджетна Легендарка" },
 { t: "ш", r: 4, cat: "heal", tier: "Позабюджетна Легендарка" },
 { t: "щ", r: 4, cat: "heal", tier: "Позабюджетна Легендарка" },
 { t: "e", r: 4, cat: "spec", tier: "Легендарна Спецкарта" },
 { t: "c", r: 4, cat: "spec", tier: "Легендарна Спецкарта" },
 { t: "Т", r: 4, cat: "dmg", tier: "Позабюджетна Легендарка" },
 { t: "Ψ", r: 4, cat: "spec", tier: "Легендарна Спецкарта" },
 { t: "N", r: 4, cat: "spec", tier: "Легендарна Спецкарта" },
 { t: "Π", r: 4, cat: "spec", tier: "Легендарна Спецкарта" }
];

const ARENA_CODEX_DETAILS = {
 classic: {
 vibe: "Кам'яний вівтар із темно-смарагдовим сукном і золотими рунами.",
 mech: "Жодних глобальних модифікаторів: усі карти працюють за своїми номінальними значеннями, сорочки показують категорію карти (атака / здоров'я / спец).",
 strat: "Чиста класика DCARD — спирайся на бюджет сили, контроль ініціативи та читання сорочок суперника."
 },
 permafrost: {
 vibe: "Засніжена тундра, завірюха та крижана шайба замість столу.",
 mech: "Усе відновлення здоров'я (прямий хіл, регенерація, вампіризм, Блад, укріплення щита) ослаблене на −30% (округляється в бік мінімум 1 HP).",
 strat: "Агресивна арена: відсидітися в обороні на лікуванні набагато важче, тому прямі атаки та отрута мають вищу цінність."
 },
 forest: {
 vibe: "Мішаний ліс у бірюзовому тумані, прозорий стіл і парячі знаки питання.",
 mech: "Приховані сорочки: замість червоної, зеленої чи золотої сорочки карти суперника викладаються у бірюзовій сорочці «?» до моменту розкриття.",
 strat: "Захисник більше не бачить заздалегідь, чи летить у нього атака чи хіл — ідеальна арена для блефу щитами та дзеркалами."
 },
 swamp: {
 vibe: "Болото Гідри з очеретом, кислотними рунами, світлячками та отруйними бульбашками.",
 mech: "Усі періодичні ефекти (Отрута, Жало Скорпіона, Відновлення, Чаша Геби) діють на +1 коло довше, а на старті бою всі гравці отримують +10 HP регенерації.",
 strat: "Карти DoT/HoT стають надзвичайно вигідними, а Благословення Ра різко зростає в ціні як єдиний спосіб зняти довгу отруту."
 },
 colosseum: {
 vibe: "Багряний античний Колізей із колонами, рунічним трикутником і пелюстками.",
 mech: "1) Прямі атаки дають 25% вампіризму від завданої шкоди. 2) Поки у гравця > 60 HP, його карти здоров'я перетворюються на багряні атаки на половину свого номіналу.",
 strat: "На високому HP неможливо «перелікуватися» про запас — доводиться атакувати, а коли здоров'я впаде до ≤ 60 HP, карти хілу повертаються у звичайний режим."
 },
 mirror: {
 vibe: "Поліроване сріблясто-кришталеве дзеркало у срібній оправі на тлі індигового космосу з уламками рун.",
 mech: "Абсолютна симетрія: на старті та при кожному поповненні колоди генерується один спільний набір із 10 карт (включно з однаковою спецкартою), і кожен отримує його точну копію.",
 strat: "Нуль рандому роздачі — ти точно знаєш кожну карту в руці суперника. Перемагає прорахунок таймінгів, виманювання щитів і контроль пріоритету."
 },
 forge: {
 vibe: "Темна базальтова плита з розпеченими тріщинами магми та ковальським рунічним колом на тлі вугільного горнила з летячими іскрами.",
 mech: `1) Усі прямі атаки завдають на +15% більше шкоди. 2) Раз за матч кожен дуелянт може натиснути кнопку «${UI_IC.anvil} Перекувати (1)» і перетворити 1 карту в руці на карту вищої рідкості (або загартувати легендарну на +8 сили).`,
 strat: "Вигідно перекувати слабку зелену/синю карту в критичний момент або перетворити червону карту на потужну позабюджетну легендарку, а також грати агресивно під бонусом +15% шкоди."
 },
 eclipse: {
 vibe: "Стародавнє святилище Сонця та Місяця, де кожні 2 кола золотий сонячний вівтар змінюється на глибокий сапфірово-фіолетовий сутінок із півмісяцем і зорями.",
 mech: "День (кола 1–2, 5–6...): лікування та регенерація посилені на +25%, але шкода ослаблена на −25%. Ніч (кола 3–4, 7–8...): шкода посилена на +25%, але лікування ослаблене на −25%.",
 strat: "У День бережи червоні удари й лікуйся на максимум, а в Ніч — переходь у тотальний наступ, адже лікування ріжеться на −25%."
 },
 pantheon: {
 vibe: "Величний біломармуровий вівтар із інкрустованими золотими сузір'ями, лавровим вінком по обідку та небесною височінню на заході сонця із золотими колонами й пір'їнами.",
 mech: "Поверх стандартної руки за Бюджетом сили кожен дуелянт безкоштовно (поза балами) отримує +1 випадкову Легендарну атаку та +1 випадкове Легендарне лікування (рука збільшується до 12 карт: 7 атаки + 4 лікування + 1 спецкарта).",
 strat: "Усі за столом мають потужні легендарні козирі: бережи Щит Персея, Егіду чи Громовицю під вирішальний обмін ультимейтами та будь готовий до миттєвого відхілу ворога."
 },
 astral: {
 vibe: "Нескінченний космічний простір із райдужним сузір'ям на столі, яке переливається всіма кольорами веселки та змінює колір кристала-призми щокола.",
 mech: `Сузір'я Рідкостей: щокола призма налаштовується на один із 5 кольорів рідкості (${UI_IC.orbGreen} Зелена &rarr; ${UI_IC.orbBlue} Синя &rarr; ${UI_IC.orbPurple} Фіолетова &rarr; ${UI_IC.orbRed} Червона &rarr; ${UI_IC.orbGold} Легендарна). Будь-яка карта цього кольору входить у резонанс і отримує +35% до сили шкоди або лікування!`,
 strat: "Не зливай усе підряд: у зелене коло навіть простий Кремінь або Оливка отримують +35% потужності, а в золоте коло легендарні артефакти стають нищівними."
 }
};


const BK = {
 d: ["#ff4a55", "#4a0b16", "#12030a"],
 h: ["#3ee07a", "#06381f", "#021209"],
 s: ["#ffd02a", "#4a3606", "#150e02"],
 q: ["#2dd4bf", "#0d4f4b", "#041c1b"]
};

// ===== СИСТЕМА ВИПАДКОВИХ АРЕН =====
const ARENAS = [
 {
 id: "classic",
 name: "Класична арена",
 icon: UI_IC.pillar,
 col: "#e2b86b",
 bg: "radial-gradient(circle, rgba(212,162,74,0.38) 0%, rgba(12,18,28,0.95) 68%, #04060a 100%)",
 shortRule: `${UI_IC.scale} Стандартні правила`,
 rule: "Звичайна дуель артефактів без модифікаторів",
 healMult: 1,
 blindCards: false
 },
 {
 id: "permafrost",
 name: "Вічні мерзлоти",
 icon: UI_IC.snow,
 col: "#7dd3fc",
 bg: "radial-gradient(circle, rgba(56,189,248,0.45) 0%, rgba(6,18,32,0.94) 68%, #02060c 100%)",
 shortRule: `${UI_IC.snow} Хіл −30%`,
 rule: "Усе відновлення здоров'я ослаблене на 30%",
 healMult: 0.70,
 blindCards: false
 },
 {
 id: "forest",
 name: "Таємний ліс",
 icon: UI_IC.forest,
 col: "#5eead4",
 bg: "radial-gradient(circle, rgba(45,212,191,0.42) 0%, rgba(5,26,25,0.94) 68%, #020a0a 100%)",
 shortRule: `${UI_IC.mystery} Карти приховані`,
 rule: "Невідомо, які карти кидає суперник (сорочка «?»)",
 healMult: 1,
 blindCards: true
 },
 {
 id: "swamp",
 name: "Болото Гідри",
 icon: UI_IC.skull,
 col: "#a3e635",
 bg: "radial-gradient(circle, rgba(132,204,22,0.42) 0%, rgba(6,24,14,0.95) 68%, #020805 100%)",
 shortRule: `${UI_IC.skull} Ефекти +1 коло · Старт +10 реген`,
 rule: "Отрута та Відновлення діють на +1 коло довше, а на старті всі отримують +10 HP регенерації",
 healMult: 1,
 blindCards: false,
 durBonus: 1
 },
 {
 id: "colosseum",
 name: "Кривавий Колізей",
 icon: UI_IC.blood,
 col: "#fb7185",
 bg: "radial-gradient(circle, rgba(225,29,72,0.46) 0%, rgba(28,6,12,0.95) 68%, #080204 100%)",
 shortRule: `${UI_IC.blood} 25% вампіризм · Хіл при >60 HP → атака`,
 rule: "Прямі атаки дають 25% вампіризму; поки HP > 60, карти здоров'я б'ють на половину номіналу",
 healMult: 1,
 blindCards: false,
 vampPct: 0.25
 },
 {
 id: "mirror",
 name: "Дзеркальна арена",
 icon: UI_IC.mirror,
 col: "#f8fafc",
 bg: "radial-gradient(circle, rgba(203,213,225,0.34) 0%, rgba(23,32,61,0.95) 68%, #060814 100%)",
 shortRule: `${UI_IC.mirror} Однакові 10 карт у всіх`,
 rule: "Усі гравці отримують точну копію одного набору з 10 карт — чиста психологія, блеф і таймінги",
 healMult: 1,
 blindCards: false,
 mirrorHands: true
 },
 {
 id: "forge",
 name: "Кузня Гефеста",
 icon: UI_IC.fire,
 col: "#fb923c",
 bg: "radial-gradient(circle, rgba(251,146,60,0.42) 0%, rgba(36,10,6,0.95) 68%, #0a0201 100%)",
 shortRule: `${UI_IC.fire} Шкода +15% · Перековка 1 карти`,
 rule: "Усі прямі атаки завдають на +15% більше шкоди; раз за матч можна перекувати 1 карту на +1 рідкість вище",
 dmgMult: 1.15,
 healMult: 1,
 blindCards: false
 },
 {
 id: "eclipse",
 name: "Храм Світил",
 icon: UI_IC.eclipse,
 col: "#fbbf24",
 bg: "radial-gradient(circle, rgba(251,191,36,0.38) 0%, rgba(25,19,61,0.95) 68%, #04040e 100%)",
 shortRule: `${UI_IC.sun} День: Хіл +25% / Шкода −25% · ${UI_IC.moon} Ніч: Шкода +25% / Хіл −25%`,
 rule: "Кожні 2 кола змінюється пора доби: День дає Хіл +25% і Шкоду −25%, Ніч дає Шкоду +25% і Хіл −25%",
 dmgMult: 0.75,
 healMult: 1.25,
 blindCards: false
 },
 {
 id: "pantheon",
 name: "Пантеон Титанів",
 icon: UI_IC.crown,
 col: "#fde047",
 bg: "radial-gradient(circle, rgba(253,224,71,0.44) 0%, rgba(56,34,10,0.94) 68%, #0c0602 100%)",
 shortRule: `${UI_IC.crown} +1 Легендарна атака · +1 Легендарний хіл (поза очками)`,
 rule: "Кожен дуелянт безкоштовно отримує +1 Легендарну карту шкоди та +1 Легендарну карту здоров'я поза бюджетом (12 карт у руці)",
 healMult: 1,
 blindCards: false,
 pantheonBonus: true
 },
 {
 id: "astral",
 name: "Астральний вимір",
 icon: UI_IC.astral,
 col: "#e879f9",
 bg: "radial-gradient(circle, rgba(192,132,252,0.42) 0%, rgba(20,16,52,0.95) 68%, #04030e 100%)",
 shortRule: `${UI_IC.astral} Сузір'я Рідкостей (+35% резонанс)`,
 rule: "Кристал-призма щокола змінює колір рідкості (Зелена → Синя → Фіолетова → Червона → Легендарна). Карти цього кольору б'ють/лікують на +35% сильніше!",
 healMult: 1,
 dmgMult: 1,
 blindCards: false
 }
];
let CUR_ARENA = null;
const astralResMult = c => (CUR_ARENA && CUR_ARENA.id === "astral" && c && typeof ASTRAL_RARITY !== "undefined" && c.r === ASTRAL_RARITY) ? 1.35 : 1;
const healAmt = (v, c = null) => Math.max(1, Math.round(v * (CUR_ARENA ? CUR_ARENA.healMult : 1) * astralResMult(c)));
const dmgAmt = (v, c = null) => Math.max(1, Math.round(v * (CUR_ARENA && CUR_ARENA.dmgMult ? CUR_ARENA.dmgMult : 1) * astralResMult(c)));
const durBonus = () => (CUR_ARENA && CUR_ARENA.durBonus) ? CUR_ARENA.durBonus : 0;
const HEAL_CARDS = "hgrtnHFBKT1234568πρστυφχψΓΔΦΩбгджзийлмпфцчшще";

const ULT_DATA = {
 s: { name: "ЕГІДА", sub: "Непохитний бастіон", tag: "ПЕРШИЙ НОМЕР · ПЕРЕХОПЛЕННЯ", desc: "Повний блок атаки та нищівний контрудар!", col: "#38bdf8", col2: "#e0f2fe", bg: "rgba(56, 189, 248, 0.42)", s: "shield", reactive: true, kind: "reactive" },
 f: { name: "ГЕФЕСТ", sub: "Розжарення кузні", tag: "СПЕЦКАРТА · ПОЛУМ'Я", desc: "−34 HP, Горіння −7×2 та +25% до наступної атаки!", col: "#fb923c", col2: "#fde047", bg: "rgba(251, 146, 60, 0.44)", s: "thunder", kind: "strike" },
 m: { name: "ЩИТ ПЕРСЕЯ", sub: "Дзеркальне відбиття", tag: "ПЕРШИЙ НОМЕР · ПЕРЕХОПЛЕННЯ", desc: "100% шкоди або отрути дзеркально летить назад!", col: "#c084fc", col2: "#f5d0fe", bg: "rgba(192, 132, 252, 0.44)", s: "shield", reactive: true, kind: "reactive" },
 z: { name: "ГРОМОВИЦЯ", sub: "Шоковий розряд", tag: "СПЕЦКАРТА · КОНТРОЛЬ", desc: "Удар блискавкою та оглушення супротивника!", col: "#facc15", col2: "#fef9c3", bg: "rgba(250, 204, 21, 0.42)", s: "stun", kind: "strike" },
 x: { name: "ТАНАТОС", sub: "Межа смерті", tag: "СПЕЦКАРТА · СТРАТА", desc: "−32 HP, страта −65 HP при ≤ 30 HP та +15 HP за добивання!", col: "#f43f5e", col2: "#e2e8f0", bg: "rgba(244, 63, 94, 0.4)", s: "slice", kind: "strike" },
 u: { name: "ХУСКАД", sub: "Лють пораненого", tag: "ЛЕГЕНДАРНА СПЕЦКАРТА · УЛЬТИМЕЙТ", desc: "Завдає шкоди, що дорівнює твоєму втраченому здоров'ю!", col: "#ef4444", col2: "#fde047", bg: "rgba(239, 68, 68, 0.44)", s: "thud", kind: "strike" },
 w: { name: "ДИВНА УГОДА", sub: "Обмін руками", tag: "СПЕЦКАРТА · АРКАНА", desc: "Повний обмін усіма картами між дуелянтами!", col: "#a855f7", col2: "#f0abfc", bg: "rgba(168, 85, 247, 0.46)", s: "swap", kind: "arcane" },
 i: { name: "КРИЖАНИЙ ЩИТ", sub: "Крижаний панцир", tag: "ПЕРШИЙ НОМЕР · ПЕРЕХОПЛЕННЯ", desc: "Панцир поглинає та відбиває 60% шкоди кригою + блок спецкарт!", col: "#7dd3fc", col2: "#e0f2fe", bg: "rgba(125, 211, 252, 0.42)", s: "ice", reactive: true, kind: "reactive" },
 e: { name: "ПРЕФЕРАНС", sub: "Рулетка мастей", tag: "СПЕЦКАРТА · ФОРТУНА", desc: "Випадкова масть вирішує долю удару, щита або колоди!", col: "#fbbf24", col2: "#a78bfa", bg: "rgba(251, 191, 36, 0.4)", s: "swap", kind: "arcane" },
 c: { name: "МІМІКРІЯ", sub: "Ртутний двійник", tag: "СПЕЦКАРТА · ТРАНСФОРМАЦІЯ", desc: "Копіює карту опонента з посиленням ×1.25!", col: "#fbbf24", col2: "#fef08a", bg: "rgba(251, 191, 36, 0.42)", s: "swap", kind: "arcane" },
 Σ: { name: "ДЗЕРКАЛО НАРЦИСА", sub: "Сліпуче самолюбство", tag: "СПЕЦКАРТА · ВІДЛУННЯ", desc: "Копіює 75% атаки чи 100% хілу ворога, або дарує +22 HP і +12 броні!", col: "#34d399", col2: "#a7f3d0", bg: "rgba(52, 211, 153, 0.4)", s: "shield", kind: "arcane" },
 Θ: { name: "КАЙДАНИ КРОНОСА", sub: "Петля часу", tag: "СПЕЦКАРТА · КОНТРОЛЬ", desc: "−22 HP, блок найсильнішої атаки (−25% назавжди) та дебафи +1 раунд!", col: "#38bdf8", col2: "#bae6fd", bg: "rgba(56, 189, 248, 0.44)", s: "ice", kind: "control" },
 Λ: { name: "НИТЬ АРІАДНИ", sub: "Порятунок з Лабіринту", tag: "ПЕРШИЙ НОМЕР · ПЕРЕХОПЛЕННЯ", desc: "−65% вхідної шкоди, повне очищення (+18 HP) та заміна найслабшої карти!", col: "#fde047", col2: "#fef9c3", bg: "rgba(250, 204, 21, 0.4)", s: "swap", reactive: true, kind: "reactive" },
 Ψ: { name: "СКИПЕТР АЇДА", sub: "Жертва безодні", tag: "СПЕЦКАРТА · УДАР", desc: "Жертва −15 HP заради удару −38 HP і віддачі темряви при ≤ 35 HP!", col: "#e879f9", col2: "#f43f5e", bg: "rgba(168, 85, 247, 0.46)", s: "thunder", kind: "strike" },
 N: { name: "ТЕРЕЗИ НЕМЕЗИДИ", sub: "Рівновага долі", tag: "СПЕЦКАРТА · БАЛАНС", desc: "Вирівнює здоров'я обох дуелянтів до спільного середнього!", col: "#fde047", col2: "#38bdf8", bg: "rgba(250, 204, 21, 0.38)", s: "swap", kind: "arcane" },
 Π: { name: "КОЛЕСО ФОРТУНИ", sub: "Оновлення долі", tag: "СПЕЦКАРТА · АРКАНА", desc: "12 щита, до 3 покращень карт і +15 до наступної атаки або лікування!", col: "#facc15", col2: "#fde68a", bg: "rgba(245, 158, 11, 0.44)", s: "coins", kind: "arcane" },
 Ξ: { name: "ТІНЬ ГЕРМЕСА", sub: "Примарний крок", tag: "ПЕРШИЙ НОМЕР · ПЕРЕХОПЛЕННЯ", desc: "65% ухилення з контратакою −20 HP або +15 HP втішного хілу!", col: "#c084fc", col2: "#fde047", bg: "rgba(168, 85, 247, 0.44)", s: "swap", reactive: true, kind: "reactive" },
 Υ: { name: "ПІСНЯ СИРЕН", sub: "Поклик безодні", tag: "СПЕЦКАРТА · КОНТРОЛЬ", desc: "Викрадає найсильнішу карту хілу/захисту ворога або б'є на −30 HP!", col: "#2dd4bf", col2: "#99f6e4", bg: "rgba(20, 184, 166, 0.42)", s: "swap", kind: "control" }
};



const EFFECT_DEFS = {
 // Позитивні ефекти (бафи — не знімаються Сонцем)
 sh: { kind: "positive", col: "#38bdf8", name: `${UI_IC.shield} Панцир Черепахи`, active: p => p.shellDef > 0 },
 th: { kind: "positive", col: "#e11d48", name: `${UI_IC.rose} Шипи`, active: p => p.thorn > 0 },
 bl: { kind: "positive", col: "#f87171", name: `${UI_IC.heart} Блад`, active: p => (p.fx || []).some(f => f.blad) },
 rg: { kind: "positive", col: "#4ade80", name: `${UI_IC.plus} Відновлення`, active: p => (p.fx || []).some(f => f.t === "g" && !f.blad) },
 bi: { kind: "positive", col: "#fb923c", name: `${UI_IC.fireShield} Імунітет до горіння`, active: p => (p.burnImmune || 0) > 0 },
 lr: { kind: "positive", col: "#fde047", name: `${UI_IC.tree} Коріння Життя`, active: p => (p.lifeRoot || 0) > 0 },
 fb: { kind: "positive", col: "#facc15", name: `${UI_IC.wheel} Благословення Фортуни`, active: p => (p.fortuneBonus || 0) > 0 },
 fg: { kind: "positive", col: "#fb923c", name: `${UI_IC.fire} Розжарена зброя`, active: p => (p.forgeBuff || 0) > 0 },
 ia: { kind: "positive", col: "#38bdf8", name: `${UI_IC.snow} Крижаний панцир`, active: p => (p.iceArmor || 0) > 0 },
 hs: { kind: "positive", col: "#c084fc", name: `${UI_IC.wing} Тінь Гермеса`, active: p => (p.hermesShadow || 0) > 0 },
 dh: { kind: "positive", col: "#34d399", name: `${UI_IC.flask} Відкладене зцілення`, active: p => (p.delayedHeal || 0) > 0 },
 fm: { kind: "positive", col: "#2dd4bf", name: `${UI_IC.leaf} Лісовий спокій`, active: p => (p.forestMossPending || 0) > 0 },
 vk: { kind: "positive", col: "#c084fc", name: `${UI_IC.wing} Благословення Валькірії`, active: p => (p.valkyrieBuff || 0) > 0 },
 ss: { kind: "positive", col: "#f97316", name: `${UI_IC.shield} Кам'яна шкіра`, active: p => (p.stoneSkinRounds || 0) > 0 },
 db: { kind: "positive", col: "#f43f5e", name: `${UI_IC.blood} Драконяча кров`, active: p => (p.dragonBloodActive || 0) > 0 },
 ey: { kind: "positive", col: "#6ee7b7", name: `${UI_IC.fountain} Вічна молодість`, active: p => (p.eternalYouthBonus || 0) > 0 },

 // Негативні ефекти (дебафи — перевіряються в hasAnyDebuff і повністю знімаються «Благословенням Ра» та «Ниткою Аріадни»)
 fz: { kind: "negative", col: "#7dd3fc", name: `${UI_IC.snow} Заморозка`, active: p => !!p.frost, clear: p => { p.frost = 0; } },
 sfz: { kind: "negative", col: "#7dd3fc", name: `${UI_IC.snow} Блок спецкарт`, active: p => (p.specFreeze || 0) > 0, clear: p => { p.specFreeze = 0; } },
 pz: { kind: "negative", col: "#a3e635", name: `${UI_IC.skull} Отрута`, active: p => (p.fx || []).some(f => f.t === "p"), clear: p => { p.fx = (p.fx || []).filter(f => f.t !== "p" || f.uncurable); } },
 bn: { kind: "negative", col: "#fb923c", name: `${UI_IC.fire} Горіння`, active: p => (p.fx || []).some(f => f.t === "b"), clear: p => { p.fx = (p.fx || []).filter(f => f.t !== "b"); } },
 wk: { kind: "negative", col: "#fb7185", name: `${UI_IC.heart} Приборкання Чирви`, active: p => !!p.weak, clear: p => { p.weak = false; } },
 ib: { kind: "negative", col: "#7dd3fc", name: `${UI_IC.snow}${UI_IC.swords} Крижана голка`, active: p => (p.atkDebuff || 0) > 0, clear: p => { p.atkDebuff = 0; } },
 hb: { kind: "negative", col: "#2dd4bf", name: `${UI_IC.chain} Кайдани Фантома`, active: p => (p.noHeal || 0) > 0, clear: p => { p.noHeal = 0; p.nhAge = 0; } },
 sl: { kind: "negative", col: "#a855f7", name: `${UI_IC.hourglass} Смола Аїда`, active: p => (p.slow || 0) > 0, clear: p => { p.slow = 0; } },
 rh: { kind: "negative", col: "#f43f5e", name: `${UI_IC.brokenHeart} Зворотне зцілення`, active: p => (p.revHeal || 0) > 0, clear: p => { p.revHeal = 0; } },
 stn: { kind: "negative", col: "#94a3b8", name: `${UI_IC.stone} Скам'яніння карти`, active: p => (p.hand || []).some(c => (c.pz || 0) > 0), clear: p => { (p.hand || []).forEach(c => { c.pz = 0; }); } },
 ds: { kind: "negative", col: "#c084fc", name: `${UI_IC.vortex} Дезорієнтація`, active: p => (p.disorient || 0) > 0, clear: p => { p.disorient = 0; p.dsAge = 0; } },
 sc: { kind: "negative", col: "#f43f5e", name: `${UI_IC.chalice} Жертовна нитка`, active: p => (p.fx || []).some(f => f.t === "sc"), clear: p => { p.fx = (p.fx || []).filter(f => f.t !== "sc"); } },
 tl: { kind: "negative", col: "#38bdf8", name: `${UI_IC.chrono} Викривлення часу`, active: p => (p.timeWarp || 0) > 0 || (p.hand || []).some(c => (c.twLock || 0) > 0), clear: p => { p.timeWarp = 0; (p.hand || []).forEach(c => { c.twLock = 0; }); } },
 bld: { kind: "negative", col: "#e11d48", name: `${UI_IC.blood} Кровотеча`, active: p => (p.fx || []).some(f => f.t === "bld"), clear: p => { p.fx = (p.fx || []).filter(f => f.t !== "bld"); } },
 br: { kind: "negative", col: "#7dd3fc", name: `${UI_IC.wind} Вітер Борея`, active: p => (p.boreasCut || 0) > 0, clear: p => { p.boreasCut = 0; } },
 lab: { kind: "negative", col: "#fbbf24", name: `${UI_IC.maze} Лабіринт Дедала`, active: p => (p.labyrinth || 0) > 0, clear: p => { p.labyrinth = 0; } }
};
const ST_COL = Object.fromEntries(Object.entries(EFFECT_DEFS).map(([k, v]) => [k, v.col]));
const NEGATIVE_KEYS = Object.keys(EFFECT_DEFS).filter(k => EFFECT_DEFS[k].kind === "negative");
const hasAnyDebuff = p => !!p && NEGATIVE_KEYS.some(k => EFFECT_DEFS[k].active(p));
const hasAnyStatus = p => !!p && Object.keys(EFFECT_DEFS).some(k => EFFECT_DEFS[k].active(p));
function clearAllNegativeEffects(p) {
 if (!p) return;
 NEGATIVE_KEYS.forEach(k => EFFECT_DEFS[k].clear(p));
}


const SUITS = [{ k: "spade", icon: UI_IC.suitSpade, n: "МІЗЕР", c: "#a78bfa" }, { k: "heart", icon: UI_IC.suitHeart, n: "ВЗЯТКА", c: "#fb7185" }, { k: "diamond", icon: UI_IC.suitDiamond, n: "ЗОЛОТИЙ ЗАРЯД", c: "#fbbf24" }, { k: "club", icon: UI_IC.suitClub, n: "ШТРАФ", c: "#34d399" }];

// ===== ДАРИ ВІВТАРЯ (РОУГЛАЙК-РЕЛІКВІЇ ТУРНІРУ З УНІКАЛЬНИМИ SVG) =====
const RELIC_SVG = {
  cup_asclepius: `<svg viewBox="0 0 36 36"><defs><linearGradient id="rcAscG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient><radialGradient id="rcAscE" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#a7f3d0"/><stop offset="55%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/></radialGradient></defs><ellipse class="ic-pulse" cx="18" cy="9" rx="9.5" ry="3.5" fill="url(#rcAscE)" stroke="#6ee7b7" stroke-width="1"/><path d="M8.5 9h19c0 8.5-4.2 13-9.5 13S8.5 17.5 8.5 9z" fill="url(#rcAscG)" stroke="#fffbeb" stroke-width="1.2"/><rect x="16.4" y="22" width="3.2" height="7.5" fill="#d97706"/><path d="M11 32h14l-2-2.5H13z" fill="url(#rcAscG)" stroke="#fffbeb" stroke-width="0.9"/><path class="ic-sway" d="M23 30c-8 0-8.5-4.5-3.5-5.5 5-1 4-5.5-2-6.5-4.5-.8-5.5-4-1.5-6" fill="none" stroke="#34d399" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="11.5" r="1.7" fill="#a7f3d0" stroke="#064e3b" stroke-width="0.7"/></svg>`,

  whetstone_ares: `<svg viewBox="0 0 36 36"><defs><linearGradient id="rcWhetS" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#64748b"/><stop offset="55%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient><linearGradient id="rcWhetB" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#cbd5e1"/><stop offset="50%" stop-color="#ffffff"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient></defs><polygon points="5,26 24,14 31,20 12,32" fill="url(#rcWhetS)" stroke="#94a3b8" stroke-width="1.2" stroke-linejoin="round"/><path d="M11 25l4-2.5M17 21.5l3-2" stroke="#f43f5e" stroke-width="1.5" stroke-linecap="round"/><polygon points="7,12 27,6 29,11 9,17" fill="url(#rcWhetB)" stroke="#e2e8f0" stroke-width="1" stroke-linejoin="round"/><g class="ic-spark" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"><path d="M21 15l3-4M25 16l4-1M18 14l-1-4"/><circle cx="24" cy="10" r="1.4" fill="#fff" stroke="none"/><circle cx="29" cy="14" r="1.2" fill="#fbbf24" stroke="none"/></g></svg>`,

  trap_hermes: `<svg viewBox="0 0 36 36"><defs><linearGradient id="rcHerS" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7dd3fc"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#1e3a8a"/></linearGradient><linearGradient id="rcHerW" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs><g class="ic-float"><path d="M9 13C4 10 2 6 3 4c4 1 7 4 8 7zM27 13c5-3 7-7 6-9-4 1-7 4-8 7z" fill="url(#rcHerW)" stroke="#fffbeb" stroke-width="0.9"/><path d="M18 5L9 9v8c0 6.5 3.8 11.5 9 13.5 5.2-2 9-7 9-13.5V9L18 5z" fill="url(#rcHerS)" stroke="#e0f2fe" stroke-width="1.4"/><polygon class="ic-pulse" points="19,10 14,18 18,18 16.5,25 22.5,16.5 18.5,16.5" fill="#fde047" stroke="#fff" stroke-width="0.6"/></g></svg>`,

  amulet_stamina: `<svg viewBox="0 0 36 36"><defs><linearGradient id="rcStamB" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f6c58e"/><stop offset="50%" stop-color="#b45309"/><stop offset="100%" stop-color="#451a03"/></linearGradient><radialGradient id="rcStamH" cx="45%" cy="40%" r="60%"><stop offset="0%" stop-color="#fda4af"/><stop offset="50%" stop-color="#e11d48"/><stop offset="100%" stop-color="#881337"/></radialGradient></defs><circle cx="18" cy="5.5" r="2.5" fill="none" stroke="#fde68a" stroke-width="1.6"/><polygon points="18,7.5 29,13 27,26 18,32.5 9,26 7,13" fill="url(#rcStamB)" stroke="#fde68a" stroke-width="1.4" stroke-linejoin="round"/><path class="ic-pulse" d="M18 27s-7-4.5-7-9.8c0-3 2.3-5 4.8-5 1.5 0 2.7.8 2.2 2.1-.5-1.3.7-2.1 2.2-2.1 2.5 0 4.8 2 4.8 5 0 5.3-7 9.8-7 9.8z" fill="url(#rcStamH)" stroke="#ffe4e6" stroke-width="1"/></svg>`,

  fang_basilisk: `<svg viewBox="0 0 36 36"><defs><linearGradient id="rcBasF" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef9c3"/><stop offset="48%" stop-color="#d9f99d"/><stop offset="100%" stop-color="#365314"/></linearGradient></defs><path d="M7 9c2.5-4 8.5-5 12.5-1.5L12 17c-4-2-6.5-5-5-8z" fill="#1a2e05" stroke="#a3e635" stroke-width="1.2"/><path d="M18 7C26.5 11.5 31 20 31.5 31.5 22.5 26 15 19.5 11 14.5z" fill="url(#rcBasF)" stroke="#ecfccb" stroke-width="1.2" stroke-linejoin="round"/><path class="ic-pulse" d="M15 12c5.5 3.5 10 9 12.5 15" fill="none" stroke="#84cc16" stroke-width="2" stroke-linecap="round"/><path class="ic-drip" d="M31.5 31.5c1.6 2 2 3 0 4-2-1-1.6-2 0-4z" fill="#a3e635" stroke="#ecfccb" stroke-width="0.7"/></svg>`,

  blade_nosferatu: `<svg viewBox="0 0 36 36"><defs><linearGradient id="rcNosB" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#881337"/><stop offset="50%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#ffe4e6"/></linearGradient></defs><g transform="rotate(8 18 18)"><polygon points="18,3 23,11 20.5,24 15.5,24 13,11" fill="url(#rcNosB)" stroke="#fecdd3" stroke-width="1.1" stroke-linejoin="round"/><line x1="18" y1="5" x2="18" y2="23" stroke="#fff" stroke-width="1.1" opacity="0.8"/><path d="M10 24h16l-1.5 2.8h-13z" fill="#fbbf24" stroke="#78350f" stroke-width="0.9"/><rect x="16.2" y="26.8" width="3.6" height="5.5" rx="1.2" fill="#450a0a" stroke="#f43f5e" stroke-width="0.8"/></g><path class="ic-drip" d="M12 28c1.5 2.2 2 3.2 0 4.4-2-1.2-1.5-2.2 0-4.4z" fill="#e11d48" stroke="#fecdd3" stroke-width="0.7"/></svg>`,

  breath_boreas: `<svg viewBox="0 0 36 36"><defs><radialGradient id="rcBorG" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#0369a1"/></radialGradient></defs><g class="ic-spin" fill="none" stroke-linecap="round"><path d="M18 4a14 14 0 0 1 13.5 10.5A10 10 0 0 1 20 27.5" stroke="#bae6fd" stroke-width="2.4"/><path d="M18 32A14 14 0 0 1 4.5 21.5 10 10 0 0 1 16 8.5" stroke="#38bdf8" stroke-width="2.4"/></g><g class="ic-pulse" stroke="#e0f2fe" stroke-width="1.8" stroke-linecap="round"><line x1="18" y1="10" x2="18" y2="26"/><line x1="11" y1="14" x2="25" y2="22"/><line x1="25" y1="14" x2="11" y2="22"/><circle cx="18" cy="18" r="3" fill="url(#rcBorG)" stroke="none"/></g></svg>`,

  depth_silence: `<svg viewBox="0 0 36 36"><defs><linearGradient id="rcSilM" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#475569"/></linearGradient></defs><g opacity="0.65" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"><line x1="10" y1="27" x2="16" y2="21"/><line x1="21" y1="16" x2="27" y2="10"/><line x1="15" y1="19" x2="22" y2="22" stroke="#f43f5e" stroke-width="1.5"/></g><path class="ic-float" d="M22 5.5A12.5 12.5 0 1 0 29.5 26 10 10 0 1 1 22 5.5z" fill="url(#rcSilM)" stroke="#f8fafc" stroke-width="1.2"/><g class="ic-spark" fill="#fde047"><circle cx="27" cy="9" r="1.4"/><circle cx="31" cy="15" r="1.1"/><circle cx="24" cy="15" r="1.2"/></g></svg>`,

  seal_berserk: `<svg viewBox="0 0 36 36"><defs><radialGradient id="rcBerG" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#f97316"/><stop offset="100%" stop-color="#991b1b"/></radialGradient></defs><circle class="ic-pulse" cx="18" cy="18" r="14" fill="url(#rcBerG)" fill-opacity="0.35" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="6 3"/><path d="M11 26L25 10M25 26L11 10" stroke="#fde047" stroke-width="2.6" stroke-linecap="round"/><path d="M18 6v24M13 11l5-5 5 5M13 25l5 5 5-5" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  echo_altar: `<svg viewBox="0 0 36 36"><defs><radialGradient id="rcEchC" cx="40%" cy="35%" r="60%"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#fde047"/><stop offset="100%" stop-color="#b45309"/></radialGradient></defs><circle class="ic-spin" cx="18" cy="18" r="14.5" fill="none" stroke="#fde047" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.75"/><circle class="ic-pulse" cx="18" cy="18" r="10.5" fill="none" stroke="#fef08a" stroke-width="1.5"/><polygon points="18,8 25,18 18,28 11,18" fill="url(#rcEchC)" stroke="#fffbeb" stroke-width="1.3"/><circle cx="18" cy="18" r="2.6" fill="#fff"/></svg>`,

  blood_altar: `<svg viewBox="0 0 36 36"><defs><linearGradient id="rcBldA" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3f3f46"/><stop offset="100%" stop-color="#09090b"/></linearGradient></defs><path class="ic-pulse" d="M18 3c2 3.5-1.5 5.5 0 8.5 1.8-1.2 2.6-3.2 2.6-3.2 2.4 2.5 3.2 5.8.8 8.7-2 2.2-6.2 2.2-8.2 0-2-2.4-1.2-6.4 1.6-8.8 0 2 1.6 2.8 1.6 2.8-1.2-2.8 0-5.8 1.6-8z" fill="#f97316" stroke="#fde047" stroke-width="0.9"/><path d="M7 18h22l-2 13H9z" fill="url(#rcBldA)" stroke="#fbbf24" stroke-width="1.3" stroke-linejoin="round"/><rect x="5" y="16" width="26" height="3" rx="1" fill="#b45309" stroke="#fde047" stroke-width="0.9"/><path class="ic-pulse" d="M18 28.5s-4.5-2.8-4.5-6c0-1.8 1.4-3 3-3 1 0 1.8.5 1.5 1.3-.3-.8.5-1.3 1.5-1.3 1.6 0 3 1.2 3 3 0 3.2-4.5 6-4.5 6z" fill="#e11d48" stroke="#fda4af" stroke-width="0.8"/></svg>`,

  alchemical_crucible: `<svg viewBox="0 0 36 36"><defs><linearGradient id="rcAlcC" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="55%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/></linearGradient><linearGradient id="rcAlcG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e9d5ff"/><stop offset="50%" stop-color="#a855f7"/><stop offset="100%" stop-color="#581c87"/></linearGradient></defs><polygon class="ic-float" points="18,3 23,10 18,16 13,10" fill="url(#rcAlcG)" stroke="#f3e8ff" stroke-width="1.1"/><path d="M7 16h22c0 8.5-4.5 13-11 13S7 24.5 7 16z" fill="url(#rcAlcC)" stroke="#fffbeb" stroke-width="1.3"/><path d="M11 32h14l-2-3H13z" fill="#b45309" stroke="#fde047" stroke-width="0.9"/><g class="ic-spark" fill="#fde047"><circle cx="10" cy="9" r="1.4"/><circle cx="26" cy="8" r="1.5"/><circle cx="24" cy="13" r="1.1"/></g></svg>`
};

const ALTAR_RELICS = [
  // Бронзові дари
  { id: "cup_asclepius", tier: "bronze", tierName: "Бронзовий дар", name: "Кубок Асклепія", desc: "Усе твоє лікування та регенерація дають +20% HP.", icon: RELIC_SVG.cup_asclepius },
  { id: "whetstone_ares", tier: "bronze", tierName: "Бронзовий дар", name: "Оселок Ареса", desc: "Усі звичайні зелені та сині карти шкоди отримують +4 до атаки.", icon: RELIC_SVG.whetstone_ares },
  { id: "trap_hermes", tier: "bronze", tierName: "Бронзовий дар", name: "Пастка Гермеса", desc: "Першу атаку в кожному бою ти зустрічаєш із захисним щитом на 12 HP.", icon: RELIC_SVG.trap_hermes },
  { id: "amulet_stamina", tier: "bronze", tierName: "Бронзовий дар", name: "Амулет Витривалості", desc: "Збільшує твій максимальний та стартовий запас здоров’я зі 100 до 115 HP.", icon: RELIC_SVG.amulet_stamina },

  // Срібні дари
  { id: "fang_basilisk", tier: "silver", tierName: "Срібний дар", name: "Ікло Василіска", desc: "Отрута діє на +1 коло довше і не знімається звичайним очищенням.", icon: RELIC_SVG.fang_basilisk },
  { id: "blade_nosferatu", tier: "silver", tierName: "Срібний дар", name: "Клинок Носферату", desc: "Усі твої прямі атаки отримують +15% вампіризму.", icon: RELIC_SVG.blade_nosferatu },
  { id: "breath_boreas", tier: "silver", tierName: "Срібний дар", name: "Подих Борея", desc: "На початку кожного 3-го кола на випадкового ворога накладається Заморозка (−50% атаки).", icon: RELIC_SVG.breath_boreas },
  { id: "depth_silence", tier: "silver", tierName: "Срібний дар", name: "Глибина Тиші", desc: "Карти, зіграні в ролі Захисника (другим номером), отримують +6 до сили/хілу.", icon: RELIC_SVG.depth_silence },

  // Золоті / Прокляті дари
  { id: "seal_berserk", tier: "gold", tierName: "Золотий дар", name: "Печать Берсерка", desc: "Коли твоє здоров’я нижче 40 HP, усі твої атаки завдають +35% шкоди.", icon: RELIC_SVG.seal_berserk },
  { id: "echo_altar", tier: "gold", tierName: "Золотий дар", name: "Ехо Вівтаря", desc: "Раз за матч перша зіграна тобою Спецкарта не згорає, а повертається в руку.", icon: RELIC_SVG.echo_altar },
  { id: "blood_altar", tier: "gold", tierName: "Проклятий дар", name: "Кровавий Вівтар", desc: "Ти починаєш бій із 75 HP замість 100, але всі твої червоні та легендарні карти б’ють на +12 HP сильніше.", icon: RELIC_SVG.blood_altar },
  { id: "alchemical_crucible", tier: "gold", tierName: "Золотий дар", name: "Алхімічний Тигель", desc: "На старті кожного матчу 2 випадкові зелені карти в твоїй руці підвищуються до Фіолетових.", icon: RELIC_SVG.alchemical_crucible }
];

const RELIC_BY_ID = Object.fromEntries(ALTAR_RELICS.map(r => [r.id, r]));


// ===== КАМПАНІЯ «ШЛЯХ АРЕН» — ГЛАВА I: АРХІПЕЛАГ МАРМУРОВОГО ПОЛІСА (ЛЕГКА ВСТУПНА ГЛАВА + КЕЙСИ) =====
const CAMPAIGN_CHAPTER_1 = [
  {
    id: 1,
    lvl: 1,
    numLabel: "1",
    title: "Ворота Поліса",
    boss: "Новобранець",
    crestIdx: 1,
    bannerIdx: 0,
    hp: 45,
    shield: 0,
    x: 310,
    y: 990,
    next: [2],
    deck: [
      { t: "I", r: 0 }, { t: "J", r: 0 }, { t: "d", r: 0 }, { t: "M", r: 0 },
      { t: "α", r: 0 }, { t: "β", r: 0 }, { t: "1", r: 0 }, { t: "2", r: 0 },
      { t: "π", r: 0 }, { t: "h", r: 0 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "common", amount: 30 }],
    rewardId: "camp1_n1",
    rewardLabel: "Зелений кейс + 30 Звичайних жетонів",
    lore: "Перший крок на смарагдові схили Поліса. Спокійна навчальна дуель проти Новобранця!"
  },
  {
    id: 2,
    lvl: 2,
    numLabel: "2",
    title: "Алея Колон",
    boss: "Списник",
    crestIdx: 1,
    bannerIdx: 1,
    hp: 48,
    shield: 0,
    x: 540,
    y: 990,
    next: [3, 11],
    deck: [
      { t: "I", r: 0 }, { t: "J", r: 0 }, { t: "d", r: 0 }, { t: "M", r: 0 },
      { t: "Б", r: 0 }, { t: "Д", r: 0 }, { t: "1", r: 0 }, { t: "2", r: 0 },
      { t: "h", r: 0 }, { t: "ρ", r: 0 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "common", amount: 35 }],
    rewardId: "camp1_n2",
    rewardLabel: "Зелений кейс + 35 Звичайних жетонів",
    lore: "Серед мармурових колон Списник тренується базовими списами."
  },
  {
    id: 11,
    lvl: 11,
    numLabel: "I",
    isSide: true,
    reqLvl: 2,
    title: "Занедбаний Вівтар",
    boss: "Тінь Статуї",
    crestIdx: 2,
    bannerIdx: 4,
    hp: 52,
    shield: 0,
    x: 340,
    y: 540,
    next: [],
    deck: [
      { t: "J", r: 0 }, { t: "d", r: 0 }, { t: "M", r: 0 }, { t: "O", r: 0 },
      { t: "γ", r: 0 }, { t: "δ", r: 0 }, { t: "1", r: 0 }, { t: "2", r: 0 },
      { t: "h", r: 0 }, { t: "3", r: 1 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "rare", amount: 20 }],
    rewardId: "camp1_n11",
    rewardLabel: "Зелений кейс + 20 Рідкісних жетонів",
    lore: "Бічна таємна стежка до стародавнього вівтаря зі схованим кейсом!"
  },
  {
    id: 3,
    lvl: 3,
    numLabel: "3",
    title: "Оливковий Гай",
    boss: "Травник",
    crestIdx: 2,
    bannerIdx: 4,
    hp: 52,
    shield: 0,
    x: 740,
    y: 850,
    next: [4],
    deck: [
      { t: "I", r: 0 }, { t: "d", r: 0 }, { t: "M", r: 0 }, { t: "O", r: 0 },
      { t: "β", r: 0 }, { t: "Г", r: 0 }, { t: "1", r: 0 }, { t: "2", r: 0 },
      { t: "h", r: 0 }, { t: "σ", r: 0 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "common", amount: 40 }],
    rewardId: "camp1_n3",
    rewardLabel: "Зелений кейс + 40 Звичайних жетонів",
    lore: "Травник Поліса покладається на прості цілющі відвари."
  },
  {
    id: 4,
    lvl: 4,
    numLabel: "4",
    title: "Мармуровий Міст",
    boss: "Вартовий Воріт",
    crestIdx: 1,
    bannerIdx: 5,
    hp: 65,
    shield: 0,
    x: 960,
    y: 720,
    isBoss: true,
    next: [5],
    deck: [
      { t: "d", r: 0 }, { t: "M", r: 0 }, { t: "O", r: 0 }, { t: "d", r: 1 },
      { t: "R", r: 1 }, { t: "U", r: 1 }, { t: "2", r: 0 }, { t: "h", r: 0 },
      { t: "3", r: 1 }, { t: "4", r: 1 }
    ],
    rewardType: "case",
    caseRarity: "rare",
    bonusTokens: [{ rarity: "rare", amount: 25 }],
    rewardId: "camp1_n4",
    rewardLabel: "Синій кейс + 25 Рідкісних жетонів",
    lore: "МІНІБОС МОСТУ! Вартовий Воріт охороняє переправу — за перемогу ти отримаєш Синій кейс!"
  },
  {
    id: 5,
    lvl: 5,
    numLabel: "5",
    title: "Ринкова Агора",
    boss: "Бронзовий Боєць",
    crestIdx: 3,
    bannerIdx: 5,
    hp: 56,
    shield: 0,
    x: 1180,
    y: 720,
    next: [6, 12],
    deck: [
      { t: "J", r: 0 }, { t: "M", r: 0 }, { t: "O", r: 0 }, { t: "ε", r: 0 },
      { t: "d", r: 1 }, { t: "R", r: 1 }, { t: "1", r: 0 }, { t: "2", r: 0 },
      { t: "h", r: 0 }, { t: "3", r: 1 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "common", amount: 45 }],
    rewardId: "camp1_n5",
    rewardLabel: "Зелений кейс + 45 Звичайних жетонів",
    lore: "На гамірній Агорі прості прямі удари вирішують долю дуелі."
  },
  {
    id: 12,
    lvl: 12,
    numLabel: "II",
    isSide: true,
    reqLvl: 5,
    title: "Скарбниця Кузні",
    boss: "Хранитель Сувоїв",
    crestIdx: 4,
    bannerIdx: 3,
    hp: 58,
    shield: 0,
    x: 1180,
    y: 1030,
    next: [],
    deck: [
      { t: "d", r: 0 }, { t: "M", r: 0 }, { t: "O", r: 0 }, { t: "d", r: 1 },
      { t: "R", r: 1 }, { t: "V", r: 1 }, { t: "2", r: 0 }, { t: "h", r: 0 },
      { t: "3", r: 1 }, { t: "4", r: 1 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "rare", amount: 25 }],
    rewardId: "camp1_n12",
    rewardLabel: "Зелений кейс + 25 Рідкісних жетонів",
    lore: "Таємне сховище трофеїв під склепінням Агори!"
  },
  {
    id: 6,
    lvl: 6,
    numLabel: "6",
    title: "Академія Гоплітів",
    boss: "Наставник Фаланги",
    crestIdx: 1,
    bannerIdx: 1,
    hp: 58,
    shield: 0,
    x: 1410,
    y: 720,
    next: [7],
    deck: [
      { t: "d", r: 0 }, { t: "O", r: 0 }, { t: "Б", r: 0 }, { t: "R", r: 1 },
      { t: "U", r: 1 }, { t: "V", r: 1 }, { t: "2", r: 0 }, { t: "h", r: 0 },
      { t: "3", r: 1 }, { t: "4", r: 1 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "rare", amount: 20 }],
    rewardId: "camp1_n6",
    rewardLabel: "Зелений кейс + 20 Рідкісних жетонів",
    lore: "Наставник Фаланги перевіряє твою впевненість у базовому обміні ударами."
  },
  {
    id: 7,
    lvl: 7,
    numLabel: "7",
    title: "Збройова Кузня",
    boss: "Коваль Поліса",
    crestIdx: 5,
    bannerIdx: 5,
    hp: 60,
    shield: 0,
    x: 1670,
    y: 610,
    next: [8],
    deck: [
      { t: "M", r: 0 }, { t: "O", r: 0 }, { t: "d", r: 1 }, { t: "R", r: 1 },
      { t: "V", r: 1 }, { t: "X", r: 1 }, { t: "2", r: 0 }, { t: "h", r: 1 },
      { t: "3", r: 1 }, { t: "4", r: 1 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "rare", amount: 25 }],
    rewardId: "camp1_n7",
    rewardLabel: "Зелений кейс + 25 Рідкісних жетонів",
    lore: "Коваль Поліса випробовує свіжовикувані молоти та клинки."
  },
  {
    id: 8,
    lvl: 8,
    numLabel: "8",
    title: "Кипарисовий Сад",
    boss: "Отруйник Агори",
    crestIdx: 2,
    bannerIdx: 4,
    hp: 62,
    shield: 0,
    x: 1670,
    y: 390,
    next: [9],
    deck: [
      { t: "d", r: 0 }, { t: "O", r: 0 }, { t: "d", r: 1 }, { t: "R", r: 1 },
      { t: "U", r: 1 }, { t: "V", r: 1 }, { t: "2", r: 0 }, { t: "3", r: 1 },
      { t: "4", r: 1 }, { t: "5", r: 1 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "rare", amount: 25 }],
    rewardId: "camp1_n8",
    rewardLabel: "Зелений кейс + 25 Рідкісних жетонів",
    lore: "Спокійний кипарисовий сад перед підйомом на Капітолій."
  },
  {
    id: 9,
    lvl: 9,
    numLabel: "9",
    title: "Мармурові Сходи",
    boss: "Преторіанець",
    crestIdx: 3,
    bannerIdx: 2,
    hp: 65,
    shield: 0,
    x: 1350,
    y: 315,
    next: [10],
    deck: [
      { t: "O", r: 0 }, { t: "d", r: 1 }, { t: "R", r: 1 }, { t: "U", r: 1 },
      { t: "V", r: 1 }, { t: "X", r: 1 }, { t: "2", r: 0 }, { t: "h", r: 1 },
      { t: "4", r: 1 }, { t: "5", r: 1 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "rare", amount: 30 }],
    rewardId: "camp1_n9",
    rewardLabel: "Зелений кейс + 30 Рідкісних жетонів",
    lore: "Останній рубіж перед вершиною Капітолія та зустріччю з Центуріоном."
  },
  {
    id: 10,
    lvl: 10,
    numLabel: "10",
    title: "Капітолій Поліса",
    boss: "Центуріон",
    crestIdx: 0,
    bannerIdx: 2,
    hp: 80,
    shield: 0,
    x: 1690,
    y: 195,
    isBoss: true,
    next: [],
    deck: [
      { t: "d", r: 1 }, { t: "R", r: 1 }, { t: "U", r: 1 }, { t: "V", r: 1 },
      { t: "X", r: 1 }, { t: "d", r: 2 }, { t: "3", r: 1 }, { t: "4", r: 1 },
      { t: "5", r: 1 }, { t: "h", r: 1 }
    ],
    rewardType: "case",
    caseRarity: "epic",
    bonusTokens: [{ rarity: "epic", amount: 15 }],
    bonusTitleId: "polis_conqueror",
    bonusBannerId: "pb_polis_laurel",
    rewardId: "camp1_n10",
    rewardLabel: "Фіолетовий кейс + Титул «Підкорювач Поліса» + Плашка «Лавр Поліса»",
    lore: "ФІНАЛЬНИЙ БОС ГЛАВИ I! Переможи Центуріона (80 HP), щоб отримати гарантований Фіолетовий кейс та унікальні регалії Поліса!"
  }
];

// ===== КАМПАНІЯ «ШЛЯХ АРЕН» — ГЛАВА II: ПІКИ ГІПЕРБОРЕЇ (ВІЧНІ МЕРЗЛОТИ · СКЛАДНІСТЬ 4/10) =====
const CAMPAIGN_CHAPTER_2 = [
  {
    id: 1,
    lvl: 1,
    numLabel: "1",
    zone: "КРИЖАНИЙ РОЗЛОМ",
    title: "Вмерзла Трієра",
    boss: "Вартовий Інею",
    crestIdx: 1,
    bannerIdx: 6,
    hp: 55,
    shield: 4,
    x: 360,
    y: 315,
    next: [2],
    deck: [
      { t: "Ю", r: 0 }, { t: "Ц", r: 0 }, { t: "Ж", r: 0 }, { t: "y", r: 1 },
      { t: "ζ", r: 1 }, { t: "D", r: 1 }, { t: "г", r: 0 }, { t: "T", r: 1 },
      { t: "F", r: 1 }, { t: "i", r: 2 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "common", amount: 50 }],
    rewardId: "camp2_n1",
    rewardLabel: "Зелений кейс + 50 Звичайних осколків",
    lore: "Серед уламків античної трієри, вмерзлої в гострий льодовиковий півострів, Вартовий Інею зустрічає тебе Крижаним Щитом і Вітром Борея."
  },
  {
    id: 2,
    lvl: 2,
    numLabel: "2",
    zone: "КРИЖАНИЙ РОЗЛОМ",
    title: "Крижаний Розлом",
    boss: "Списник Борея",
    crestIdx: 3,
    bannerIdx: 6,
    hp: 58,
    shield: 6,
    x: 470,
    y: 525,
    next: [3, 11],
    deck: [
      { t: "y", r: 1 }, { t: "ζ", r: 1 }, { t: "Q", r: 1 }, { t: "P", r: 0 },
      { t: "Ц", r: 0 }, { t: "η", r: 1 }, { t: "г", r: 0 }, { t: "T", r: 1 },
      { t: "τ", r: 1 }, { t: "i", r: 2 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "common", amount: 45 }, { rarity: "rare", amount: 20 }],
    rewardId: "camp2_n2",
    rewardLabel: "Зелений кейс + 45 Звичайних та 20 Рідкісних осколків",
    lore: "Край розколотого льодовика над арктичною безоднею. Списник Борея поєднує Крижану голку, отруйний натиск і Крижаний Щит."
  },
  {
    id: 11,
    lvl: 11,
    numLabel: "I",
    isSide: true,
    reqLvl: 2,
    zone: "ПЕЧЕРА ХІОНИ",
    title: "Печера Хіони",
    boss: "Жриця Хіони",
    crestIdx: 2,
    bannerIdx: 3,
    hp: 68,
    shield: 8,
    x: 415,
    y: 895,
    next: [],
    deck: [
      { t: "y", r: 1 }, { t: "ζ", r: 1 }, { t: "Ю", r: 0 }, { t: "ι", r: 2 },
      { t: "θ", r: 2 }, { t: "Ф", r: 1 }, { t: "и", r: 1 }, { t: "T", r: 1 },
      { t: "g", r: 1 }, { t: "i", r: 2 }
    ],
    rewardType: "case",
    caseRarity: "rare",
    bonusTokens: [{ rarity: "rare", amount: 40 }],
    rewardId: "camp2_n11",
    rewardLabel: "Синій кейс + 40 Рідкісних осколків",
    lore: "Таємна крижана печера під основним хребтом, куди веде тріщина в льоду. Жриця Хіони прикривається Крижаним Щитом і Вихором Скілли."
  },
  {
    id: 3,
    lvl: 3,
    numLabel: "3",
    zone: "ЛЬОДОВІ ПРОТОКИ",
    title: "Уламки Крижин",
    boss: "Мисливець Півночі",
    crestIdx: 4,
    bannerIdx: 6,
    hp: 62,
    shield: 6,
    x: 690,
    y: 695,
    next: [4],
    deck: [
      { t: "y", r: 1 }, { t: "Q", r: 1 }, { t: "D", r: 1 }, { t: "η", r: 1 },
      { t: "Ц", r: 0 }, { t: "j", r: 2 }, { t: "T", r: 1 }, { t: "υ", r: 1 },
      { t: "F", r: 1 }, { t: "i", r: 2 }
    ],
    rewardType: "case",
    caseRarity: "rare",
    bonusTokens: [{ rarity: "rare", amount: 35 }],
    rewardId: "camp2_n3",
    rewardLabel: "Синій кейс + 35 Рідкісних осколків",
    lore: "Підвісний міст веде на дрейфуючий ланцюг крижин над прірвою. Мисливець полює Іклом Фафніра, Дротиками та Крижаним Щитом."
  },
  {
    id: 4,
    lvl: 4,
    numLabel: "4",
    zone: "ЛЬОДОВІ ПРОТОКИ",
    title: "Замерзлий Водоспад",
    boss: "Гопліт Льодовика",
    crestIdx: 1,
    bannerIdx: 3,
    hp: 70,
    shield: 8,
    x: 895,
    y: 880,
    next: [5],
    deck: [
      { t: "y", r: 1 }, { t: "ζ", r: 1 }, { t: "Ш", r: 0 }, { t: "Z", r: 2 },
      { t: "W", r: 2 }, { t: "Ж", r: 0 }, { t: "и", r: 1 }, { t: "T", r: 1 },
      { t: "H", r: 1 }, { t: "s", r: 2 }
    ],
    rewardType: "case",
    caseRarity: "rare",
    bonusTokens: [{ rarity: "rare", amount: 40 }],
    rewardId: "camp2_n4",
    rewardLabel: "Синій кейс + 40 Рідкісних осколків",
    lore: "Серед гострих крижаних монолітів і застиглого водоспаду Гопліт поєднує Егіду, Пробійник та холодний напір."
  },
  {
    id: 5,
    lvl: 5,
    numLabel: "5",
    zone: "УЩЕЛИНА РУН",
    title: "Ущелина Обелісків",
    boss: "Страж Обелісків",
    crestIdx: 5,
    bannerIdx: 6,
    hp: 74,
    shield: 10,
    x: 1140,
    y: 955,
    next: [6],
    deck: [
      { t: "y", r: 1 }, { t: "ζ", r: 1 }, { t: "Y", r: 2 }, { t: "И", r: 2 },
      { t: "Ж", r: 0 }, { t: "d", r: 2 }, { t: "и", r: 1 }, { t: "T", r: 1 },
      { t: "й", r: 1 }, { t: "i", r: 2 }
    ],
    rewardType: "case",
    caseRarity: "rare",
    bonusTokens: [{ rarity: "rare", amount: 45 }, { rarity: "epic", amount: 15 }],
    rewardId: "camp2_n5",
    rewardLabel: "Синій кейс + 45 Рідкісних та 15 Епічних осколків",
    lore: "У засніженій ущелині між рунічними обелісками Страж тримає оборону Амулетом Скарабея, Крижаним Щитом і Гнівом Немезиди."
  },
  {
    id: 6,
    lvl: 6,
    numLabel: "6",
    zone: "УЩЕЛИНА РУН",
    title: "Коло Північних Рун",
    boss: "Оракул Мерзлоти",
    crestIdx: 2,
    bannerIdx: 6,
    hp: 76,
    shield: 10,
    x: 1385,
    y: 840,
    next: [7],
    deck: [
      { t: "y", r: 1 }, { t: "ζ", r: 1 }, { t: "Ю", r: 0 }, { t: "A", r: 2 },
      { t: "ι", r: 2 }, { t: "l", r: 2 }, { t: "и", r: 1 }, { t: "ψ", r: 2 },
      { t: "h", r: 2 }, { t: "Λ", r: 3 }
    ],
    rewardType: "case",
    caseRarity: "rare",
    bonusTokens: [{ rarity: "epic", amount: 25 }],
    rewardId: "camp2_n6",
    rewardLabel: "Синій кейс + 25 Епічних осколків",
    lore: "Серце кільця рунічних обелісків біля підніжжя гігантської гряди. Оракул сковує лікування й ухиляється за допомогою Ниті Аріадни."
  },
  {
    id: 7,
    lvl: 7,
    numLabel: "7",
    zone: "ГІРСЬКИЙ СЕРПАНТИН",
    title: "Колонада Вітрів",
    boss: "Коваль Інею",
    crestIdx: 5,
    bannerIdx: 6,
    hp: 80,
    shield: 12,
    x: 1565,
    y: 650,
    next: [8, 12],
    deck: [
      { t: "y", r: 1 }, { t: "Z", r: 2 }, { t: "Y", r: 2 }, { t: "W", r: 2 },
      { t: "Ч", r: 2 }, { t: "7", r: 2 }, { t: "и", r: 1 }, { t: "T", r: 1 },
      { t: "л", r: 2 }, { t: "i", r: 3 }
    ],
    rewardType: "case",
    caseRarity: "epic",
    bonusTokens: [{ rarity: "epic", amount: 30 }],
    rewardId: "camp2_n7",
    rewardLabel: "Фіолетовий кейс + 30 Епічних осколків",
    lore: "Перший виток гірського серпантину із засніженими колонами. Звідси вузький крижаний міст веде до Забутого Вівтаря."
  },
  {
    id: 12,
    lvl: 12,
    numLabel: "II",
    isSide: true,
    reqLvl: 7,
    zone: "ЗАБУТИЙ ВІВТАР БОРЕЯ",
    title: "Забутий Вівтар Борея",
    boss: "Тінь Вівтаря",
    crestIdx: 2,
    bannerIdx: 8,
    hp: 80,
    shield: 10,
    x: 1840,
    y: 560,
    next: [],
    deck: [
      { t: "Ц", r: 0 }, { t: "p", r: 2 }, { t: "Й", r: 2 }, { t: "l", r: 2 },
      { t: "θ", r: 2 }, { t: "y", r: 1 }, { t: "и", r: 1 }, { t: "8", r: 2 },
      { t: "h", r: 2 }, { t: "Ξ", r: 3 }
    ],
    rewardType: "case",
    caseRarity: "epic",
    bonusTokens: [{ rarity: "epic", amount: 35 }],
    rewardId: "camp2_n12",
    rewardLabel: "Фіолетовий кейс + 35 Епічних осколків",
    lore: "Віддалений гострий скелястий пік за вузьким крижаним мостом. Тінь Вівтаря ховається за Тінню Гермеса та детонує отруту Кров'ю Горгони!"
  },
  {
    id: 8,
    lvl: 8,
    numLabel: "8",
    zone: "ГІРСЬКИЙ СЕРПАНТИН",
    title: "Замерзлі Жаровні",
    boss: "Титан Кузні Льоду",
    crestIdx: 0,
    bannerIdx: 6,
    hp: 88,
    shield: 14,
    x: 1335,
    y: 505,
    isBoss: true,
    next: [9],
    deck: [
      { t: "Ї", r: 3 }, { t: "Z", r: 2 }, { t: "j", r: 2 }, { t: "Y", r: 2 },
      { t: "y", r: 1 }, { t: "d", r: 2 }, { t: "и", r: 1 }, { t: "h", r: 2 },
      { t: "i", r: 3 }, { t: "Λ", r: 3 }
    ],
    rewardType: "case",
    caseRarity: "epic",
    bonusTokens: [{ rarity: "epic", amount: 45 }],
    rewardId: "camp2_n8",
    rewardLabel: "Фіолетовий кейс + 45 Епічних осколків",
    lore: "МІНІБОС СЕРПАНТИНУ! На льодовій терасі із замерзлими жаровнями Титан володіє Списом Афіни, Ниттю Аріадни та Крижаним Щитом!"
  },
  {
    id: 9,
    lvl: 9,
    numLabel: "9",
    zone: "ГІРСЬКИЙ СЕРПАНТИН",
    title: "Сходи Хуртовини",
    boss: "Преторіанець Хуртовини",
    crestIdx: 3,
    bannerIdx: 6,
    hp: 84,
    shield: 12,
    x: 1525,
    y: 315,
    next: [10],
    deck: [
      { t: "Ї", r: 3 }, { t: "j", r: 2 }, { t: "W", r: 2 }, { t: "θ", r: 2 },
      { t: "И", r: 2 }, { t: "ζ", r: 1 }, { t: "и", r: 1 }, { t: "л", r: 2 },
      { t: "T", r: 1 }, { t: "Ξ", r: 3 }
    ],
    rewardType: "case",
    caseRarity: "epic",
    bonusTokens: [{ rarity: "mythic", amount: 20 }],
    rewardId: "camp2_n9",
    rewardLabel: "Фіолетовий кейс + 20 Міфічних осколків",
    lore: "Верхній виток серпантину перед фінальним піком. Преторіанець холоднокровно читає твою руку Списом Афіни й ухиляється Тінню Гермеса."
  },
  {
    id: 10,
    lvl: 10,
    numLabel: "10",
    zone: "ЦИТАДЕЛЬ БОРЕЯ",
    title: "Цитадель Борея",
    boss: "Борей, Володар Хуртовини",
    crestIdx: 0,
    bannerIdx: 6,
    hp: 100,
    shield: 14,
    x: 1185,
    y: 235,
    isBoss: true,
    bossPassive: {
      name: "Крижаний порив",
      everyRounds: 3,
      dmg: 4,
      atkDebuff: 4,
      desc: "Раз на 3 ходи Борей викликає «Крижаний порив»: завдає −4 HP холодом і послаблює твою наступну атаку на −4."
    },
    next: [],
    deck: [
      { t: "Ї", r: 3 }, { t: "Z", r: 2 }, { t: "j", r: 2 }, { t: "ι", r: 2 },
      { t: "y", r: 1 }, { t: "ζ", r: 1 }, { t: "и", r: 1 }, { t: "h", r: 2 },
      { t: "i", r: 3 }, { t: "Ξ", r: 3 }
    ],
    rewardType: "case",
    caseRarity: "mythic",
    bonusTokens: [{ rarity: "mythic", amount: 30 }],
    bonusCardBackId: "blizzard_heart",
    rewardId: "camp2_n10",
    rewardLabel: "Сорочка «Серце Хуртовини» + Червоний кейс + 30 Міфічних осколків",
    lore: "ФІНАЛЬНИЙ БОС ГЛАВИ II! На найвищому шпилі Гіпербореї Борей (100 HP + 14 щита) що 3 ходи б'є «Крижаним поривом», розвідує руку Списом Афіни та захищається Крижаним Щитом і Тінню Гермеса!"
  }
];

const CAMPAIGN_CHAPTERS_META = {
  1: {
    chapter: 1,
    roman: "I",
    eyebrow: "ШЛЯХ АРЕН · ГЛАВА I",
    title: "МАРМУРОВИЙ ПОЛІС",
    arenaId: "classic",
    nodes: CAMPAIGN_CHAPTER_1,
    chests: [
      { id: "ch1_9",  req: 9,  title: "Скриня Новобранця", sub: "Зелений кейс",     icon: "chest", rarity: "common", rewardKind: "case" },
      { id: "ch1_21", req: 21, title: "Скарб Агори",       sub: "Синій кейс",       icon: "urn",   rarity: "rare",   rewardKind: "case" },
      { id: "ch1_33", req: 33, title: "Лавр Центуріона",   sub: "Фіолетовий кейс",  icon: "crown", rarity: "epic",   rewardKind: "case" }
    ]
  },
  2: {
    chapter: 2,
    roman: "II",
    eyebrow: "ШЛЯХ АРЕН · ГЛАВА II",
    title: "ПІКИ ГІПЕРБОРЕЇ",
    arenaId: "permafrost",
    nodes: CAMPAIGN_CHAPTER_2,
    chests: [
      {
        id: "ch2_9",
        req: 9,
        title: "Скриня Вартового Льоду",
        sub: "Рамка «Іній Гіпербореї» + 50 Рідк. осколків",
        icon: "chest",
        rarity: "epic",
        rewardKind: "ch2_bundle",
        frameId: "fr_hyperborea_frost",
        bonusTokens: [{ rarity: "rare", amount: 50 }]
      },
      {
        id: "ch2_21",
        req: 21,
        title: "Скарб Хіони",
        sub: "Щит бою «Крижаний Бастіон» + 30 Епіч. осколків",
        icon: "shield",
        rarity: "epic",
        rewardKind: "ch2_bundle",
        bannerId: "glacial_bastion",
        bonusTokens: [{ rarity: "epic", amount: 30 }]
      },
      {
        id: "ch2_33",
        req: 33,
        title: "Корона Борея",
        sub: "Щит «Егіда Вічної Мерзлоти» + Титул",
        icon: "crown",
        rarity: "legendary",
        rewardKind: "ch2_bundle",
        bannerId: "aegis_permafrost",
        titleId: "blizzard_conqueror"
      }
    ]
  },
  3: {
    chapter: 3,
    roman: "III",
    eyebrow: "ШЛЯХ АРЕН · ГЛАВА III",
    title: "БОЛОТО ГІДРИ",
    arenaId: "swamp",
    mapWidth: 2000,
    mapHeight: 1116,
    bgImage: "assets/maps/hydra-swamp-bg.jpg",
    nodes: null,
    chests: [
      {
        id: "ch3_9",
        req: 9,
        title: "Скриня Трясовини",
        sub: "Синій кейс + 40 Рідкісних осколків",
        icon: "chest",
        rarity: "rare",
        rewardKind: "ch3_bundle",
        caseRarity: "rare",
        bonusTokens: [{ rarity: "rare", amount: 40 }]
      },
      {
        id: "ch3_21",
        req: 21,
        title: "Скарб Іхору",
        sub: "Фіолетовий кейс + 35 Епічних осколків",
        icon: "urn",
        rarity: "epic",
        rewardKind: "ch3_bundle",
        caseRarity: "epic",
        bonusTokens: [{ rarity: "epic", amount: 35 }]
      },
      {
        id: "ch3_33",
        req: 33,
        title: "Вінець Гідрополіса",
        sub: "Червоний кейс + Титул «Повелитель Іхору»",
        icon: "crown",
        rarity: "mythic",
        rewardKind: "ch3_bundle",
        caseRarity: "mythic",
        titleId: "ichor_master",
        bonusTokens: [{ rarity: "mythic", amount: 50 }]
      }
    ]
  }
};

// ===== КАМПАНІЯ «ШЛЯХ АРЕН» — ГЛАВА III: БОЛОТО ГІДРИ (10 ОСНОВНИХ АРЕН + 2 ТАЄМНІ ГІЛКИ = 12 ВУЗЛІВ) =====
const CAMPAIGN_CHAPTER_3 = [
  {
    id: 1,
    lvl: 1,
    numLabel: "1",
    zone: "ПРИЧАЛ МОРОКУ",
    title: "Причал Мороку",
    boss: "Човняр Трясовини",
    crestIdx: 1,
    bannerIdx: 4,
    hp: 65,
    shield: 4,
    x: 355,
    y: 795,
    next: [2],
    deck: [
      { t: "p", r: 0 }, { t: "P", r: 0 }, { t: "Ц", r: 0 }, { t: "y", r: 1 },
      { t: "Q", r: 1 }, { t: "Ю", r: 0 }, { t: "g", r: 0 }, { t: "з", r: 0 },
      { t: "T", r: 1 }, { t: "s", r: 2 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "common", amount: 55 }],
    rewardId: "camp3_n1",
    rewardLabel: "Зелений кейс + 55 Звичайних осколків",
    lore: "Старий дерев'яний причал на південному острові Болота Гідри. Човняр Трясовини зустрічає подорожніх отрутою та кровотечею серед токсичних випарів."
  },
  {
    id: 2,
    lvl: 2,
    numLabel: "2",
    zone: "ЗАРОСЛІ РУЇНИ",
    title: "Зарослі Руїни",
    boss: "Тінь Руїн",
    crestIdx: 2,
    bannerIdx: 4,
    hp: 70,
    shield: 6,
    x: 445,
    y: 255,
    next: [3, 11],
    deck: [
      { t: "p", r: 1 }, { t: "P", r: 0 }, { t: "Ц", r: 0 }, { t: "y", r: 1 },
      { t: "Ш", r: 0 }, { t: "Q", r: 1 }, { t: "g", r: 1 }, { t: "з", r: 0 },
      { t: "T", r: 1 }, { t: "z", r: 2 }
    ],
    rewardType: "case",
    caseRarity: "common",
    bonusTokens: [{ rarity: "rare", amount: 25 }],
    rewardId: "camp3_n2",
    rewardLabel: "Зелений кейс + 25 Рідкісних осколків",
    lore: "Північний острів із зарослими корінням кам'яними стінами. Звідси веде таємний шлях на захід — до фіолетового вівтаря посеред болота."
  },
  {
    id: 11,
    lvl: 11,
    numLabel: "I",
    isSide: true,
    reqLvl: 2,
    zone: "ВІВТАР МІАЗМІВ",
    title: "Вівтар Міазмів",
    boss: "Жриця Вівтаря",
    crestIdx: 2,
    bannerIdx: 8,
    hp: 76,
    shield: 8,
    x: 135,
    y: 535,
    next: [],
    deck: [
      { t: "p", r: 1 }, { t: "P", r: 0 }, { t: "y", r: 1 }, { t: "ι", r: 2 },
      { t: "l", r: 2 }, { t: "A", r: 2 }, { t: "g", r: 1 }, { t: "8", r: 2 },
      { t: "з", r: 0 }, { t: "i", r: 2 }
    ],
    rewardType: "case",
    caseRarity: "rare",
    bonusTokens: [{ rarity: "rare", amount: 45 }],
    rewardId: "camp3_n11",
    rewardLabel: "Синій кейс + 45 Рідкісних осколків",
    lore: "Таємний фіолетовий вівтар на самотньому острівці. Жриця Вівтаря сковує суперника Кайданами Фантома, Смолою Аїда та Крижаним Щитом."
  },
  {
    id: 3,
    lvl: 3,
    numLabel: "3",
    zone: "ПОКРУЧЕНА СТЕЖКА",
    title: "Покручена Стежка",
    boss: "Ловець Боліт",
    crestIdx: 4,
    bannerIdx: 4,
    hp: 74,
    shield: 6,
    x: 660,
    y: 455,
    next: [4],
    deck: [
      { t: "P", r: 0 }, { t: "p", r: 1 }, { t: "Ц", r: 0 }, { t: "y", r: 1 },
      { t: "A", r: 2 }, { t: "Q", r: 1 }, { t: "g", r: 1 }, { t: "з", r: 0 },
      { t: "T", r: 1 }, { t: "m", r: 2 }
    ],
    rewardType: "case",
    caseRarity: "rare",
    bonusTokens: [{ rarity: "rare", amount: 35 }],
    rewardId: "camp3_n3",
    rewardLabel: "Синій кейс + 35 Рідкісних осколків",
    lore: "Перехідний місток із поваленого стовбура поміж слизьких кам'янистих острівців. Ловець Боліт сповільнює ворога Смолою Аїда й труїть на відстані."
  },
  {
    id: 4,
    lvl: 4,
    numLabel: "4",
    zone: "ГНИЛИЙ БРІД",
    title: "Гнилий Брід",
    boss: "Страж Переправи",
    crestIdx: 3,
    bannerIdx: 4,
    hp: 78,
    shield: 8,
    x: 845,
    y: 650,
    next: [5],
    deck: [
      { t: "p", r: 2 }, { t: "P", r: 0 }, { t: "Ц", r: 0 }, { t: "y", r: 1 },
      { t: "l", r: 2 }, { t: "A", r: 2 }, { t: "g", r: 1 }, { t: "8", r: 2 },
      { t: "и", r: 1 }, { t: "z", r: 2 }
    ],
    rewardType: "case",
    caseRarity: "rare",
    bonusTokens: [{ rarity: "rare", amount: 40 }],
    rewardId: "camp3_n4",
    rewardLabel: "Синій кейс + 40 Рідкісних осколків",
    lore: "Центральний острівець із уламками античних колон посеред отруйного плеса. Страж Переправи поєднує отруту, Громовицю й Лозу Діоніса."
  },
  {
    id: 5,
    lvl: 5,
    numLabel: "5",
    zone: "ОСТРІВ КОРІННЯ",
    title: "Острів Коріння",
    boss: "Знахар Трясовини",
    crestIdx: 2,
    bannerIdx: 4,
    hp: 82,
    shield: 10,
    x: 1035,
    y: 855,
    next: [6],
    deck: [
      { t: "p", r: 2 }, { t: "P", r: 0 }, { t: "ι", r: 2 }, { t: "y", r: 1 },
      { t: "Й", r: 2 }, { t: "l", r: 2 }, { t: "g", r: 2 }, { t: "8", r: 2 },
      { t: "ψ", r: 2 }, { t: "i", r: 2 }
    ],
    rewardType: "case",
    caseRarity: "rare",
    bonusTokens: [{ rarity: "rare", amount: 45 }, { rarity: "epic", amount: 15 }],
    rewardId: "camp3_n5",
    rewardLabel: "Синій кейс + 45 Рідкісних та 15 Епічних осколків",
    lore: "Переправа по поваленій колоні веде на острівець мертвого дерева. Знахар Трясовини комбінує отруєння, Дезорієнтацію та детонацію Кров'ю Горгони."
  },
  {
    id: 6,
    lvl: 6,
    numLabel: "6",
    zone: "ЧОРНА ТРЯСОВИНА",
    title: "Чорна Трясовина",
    boss: "Отруйний Гопліт",
    crestIdx: 5,
    bannerIdx: 4,
    hp: 86,
    shield: 10,
    x: 1320,
    y: 895,
    next: [7],
    deck: [
      { t: "p", r: 2 }, { t: "P", r: 0 }, { t: "a", r: 3 }, { t: "y", r: 1 },
      { t: "ι", r: 2 }, { t: "Й", r: 2 }, { t: "g", r: 2 }, { t: "χ", r: 2 },
      { t: "T", r: 1 }, { t: "f", r: 3 }
    ],
    rewardType: "case",
    caseRarity: "epic",
    bonusTokens: [{ rarity: "epic", amount: 25 }],
    rewardId: "camp3_n6",
    rewardLabel: "Фіолетовий кейс + 25 Епічних осколків",
    lore: "Темний скелястий півострів біля підніжжя східного острова. Отруйний Гопліт підпалює ворогів Аґнеястрою та Гефестом і підриває отруту."
  },
  {
    id: 7,
    lvl: 7,
    numLabel: "7",
    zone: "ЛІГВО ГІДРИ",
    title: "Лігво Гідри",
    boss: "Лернейська Гідра",
    crestIdx: 0,
    bannerIdx: 4,
    hp: 96,
    shield: 12,
    x: 1555,
    y: 765,
    isBoss: true,
    bossPassive: {
      name: "Кислотна Регенерація",
      everyRounds: 3,
      poisonDmg: 6,
      poisonDur: 2,
      healAmt: 8,
      desc: "Раз на 3 ходи Гідра накладає Отруту −6×2 на тебе й регенерує +8 HP."
    },
    next: [8],
    deck: [
      { t: "p", r: 3 }, { t: "μ", r: 3 }, { t: "P", r: 0 }, { t: "a", r: 3 },
      { t: "q", r: 3 }, { t: "Й", r: 2 }, { t: "g", r: 2 }, { t: "8", r: 2 },
      { t: "ψ", r: 2 }, { t: "Θ", r: 3 }
    ],
    rewardType: "case",
    caseRarity: "epic",
    bonusTokens: [{ rarity: "epic", amount: 40 }],
    rewardId: "camp3_n7",
    rewardLabel: "Фіолетовий кейс + 40 Епічних осколків",
    lore: "МІНІБОС ПЕЧЕРИ! У сяючому кислотному лігві Лернейська Гідра що 3 ходи накладає отруту та регенерує здоров'я, прикриваючись Оком Медузи й Кайданами Кроноса."
  },
  {
    id: 8,
    lvl: 8,
    numLabel: "8",
    zone: "ТОКСИЧНА ТЕРАСА",
    title: "Токсична Тераса",
    boss: "Алхімік Гідри",
    crestIdx: 2,
    bannerIdx: 4,
    hp: 88,
    shield: 12,
    x: 1305,
    y: 585,
    next: [9, 12],
    deck: [
      { t: "p", r: 2 }, { t: "μ", r: 3 }, { t: "G", r: 3 }, { t: "y", r: 1 },
      { t: "E", r: 3 }, { t: "Й", r: 2 }, { t: "g", r: 2 }, { t: "8", r: 2 },
      { t: "Φ", r: 3 }, { t: "f", r: 3 }
    ],
    rewardType: "case",
    caseRarity: "epic",
    bonusTokens: [{ rarity: "epic", amount: 35 }],
    rewardId: "camp3_n8",
    rewardLabel: "Фіолетовий кейс + 35 Епічних осколків",
    lore: "Середня тераса серед киплячих кислотних озер. Звідси відкривається бічна стежка до Водоспаду Іхору на північній скелі."
  },
  {
    id: 12,
    lvl: 12,
    numLabel: "II",
    isSide: true,
    reqLvl: 8,
    zone: "ВОДОСПАД ІХОРУ",
    title: "Водоспад Іхору",
    boss: "Вартовий Безодні",
    crestIdx: 5,
    bannerIdx: 8,
    hp: 92,
    shield: 12,
    x: 1065,
    y: 260,
    next: [],
    deck: [
      { t: "p", r: 3 }, { t: "Ц", r: 0 }, { t: "λ", r: 3 }, { t: "q", r: 3 },
      { t: "Л", r: 3 }, { t: "Й", r: 2 }, { t: "B", r: 3 }, { t: "8", r: 2 },
      { t: "ψ", r: 2 }, { t: "Λ", r: 3 }
    ],
    rewardType: "case",
    caseRarity: "epic",
    bonusTokens: [{ rarity: "mythic", amount: 20 }],
    rewardId: "camp3_n12",
    rewardLabel: "Фіолетовий кейс + 20 Міфічних осколків",
    lore: "Гірська вершина з потоком зеленого іхору. Вартовий Безодні розбиває дебафи Молотом Тіфону, заплутує в Лабіринті Дедала та рятується Ниттю Аріадни."
  },
  {
    id: 9,
    lvl: 9,
    numLabel: "9",
    zone: "СХОДИ ГІДРИ",
    title: "Сходи Гідри",
    boss: "Преторіанець Боліт",
    crestIdx: 3,
    bannerIdx: 4,
    hp: 92,
    shield: 14,
    x: 1525,
    y: 355,
    next: [10],
    deck: [
      { t: "p", r: 3 }, { t: "a", r: 3 }, { t: "G", r: 3 }, { t: "E", r: 3 },
      { t: "Л", r: 3 }, { t: "Й", r: 2 }, { t: "B", r: 3 }, { t: "t", r: 3 },
      { t: "8", r: 2 }, { t: "z", r: 3 }
    ],
    rewardType: "case",
    caseRarity: "epic",
    bonusTokens: [{ rarity: "mythic", amount: 25 }],
    rewardId: "camp3_n9",
    rewardLabel: "Фіолетовий кейс + 25 Міфічних осколків",
    lore: "Кам'яні сходи перед верхньою терасою Гідрополіса. Преторіанець Боліт поєднує Підпал, Прокляття Ереба, Лабіринт Дедала та Громовицю."
  },
  {
    id: 10,
    lvl: 10,
    numLabel: "10",
    zone: "ХРАМ ГІДРОПОЛІСА",
    title: "Храм Гідрополіса",
    boss: "Архонт Гідрополіса",
    crestIdx: 0,
    bannerIdx: 9,
    hp: 106,
    shield: 14,
    x: 1655,
    y: 190,
    isBoss: true,
    bossPassive: {
      name: "Отруйний Міазм",
      everyRounds: 3,
      poisonDmg: 7,
      poisonDur: 2,
      atkDebuff: 4,
      desc: "Раз на 3 ходи Архонт накриває арену міазмом: Отрута −7×2 та Слабкість −4."
    },
    next: [],
    deck: [
      { t: "p", r: 4 }, { t: "μ", r: 3 }, { t: "f", r: 3 }, { t: "a", r: 3 },
      { t: "q", r: 3 }, { t: "Й", r: 2 }, { t: "g", r: 3 }, { t: "8", r: 2 },
      { t: "ш", r: 4 }, { t: "Є", r: 4 }
    ],
    rewardType: "case",
    caseRarity: "mythic",
    bonusTokens: [{ rarity: "mythic", amount: 50 }],
    bonusTitleId: "hydra_slayer",
    rewardId: "camp3_n10",
    rewardLabel: "Скриня Гідрополіса: Червоний кейс + 50 Міф. осколків + Титул «Володар Боліт»",
    lore: "ФІНАЛЬНИЙ БОС ГЛАВИ III! У древньому храмі на вершині правого пагорба Архонт Гідрополіса (106 HP + 14 щита) що 3 ходи накриває арену «Отруйним міазмом» та володіє Пандорою, Філософським каменем і Гідрою Лерни!"
  }
];

CAMPAIGN_CHAPTERS_META[3].nodes = CAMPAIGN_CHAPTER_3;
