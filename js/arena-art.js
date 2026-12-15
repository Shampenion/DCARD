// DCARD · Художні векторні панорами 10 арен («Занепалий Олімп»)
// Чиста ручна векторна графіка (SVG, 60 FPS, без растрових ШІ-зображень і важких SVG-фільтрів).
(function () {
  "use strict";

  const rep = (n, fn) => {
    let out = "";
    for (let i = 0; i < n; i++) out += fn(i);
    return out;
  };

  // Детермінований генератор зоряного неба (без Math.random)
  function starField(count, seed, palette, yMin, yMax, rMin, rMax) {
    let out = "";
    for (let i = 0; i < count; i++) {
      const h1 = (i * 2654435761 + seed * 1597334677) >>> 0;
      const h2 = ((i + 17) * 2246822519 + seed * 3266489917) >>> 0;
      const x = (h1 % 1580) + 10;
      const y = yMin + (h2 % Math.max(10, yMax - yMin));
      const r = (rMin + ((h1 >>> 8) % 100) / 100 * (rMax - rMin)).toFixed(2);
      const op = (0.28 + ((h2 >>> 10) % 70) / 100).toFixed(2);
      const col = palette[i % palette.length];
      if (i % 11 === 0) {
        const s = parseFloat(r) * 3.4;
        const a = s * 0.28;
        out += `<path d="M${x} ${(y - s).toFixed(1)} L${(x + a).toFixed(1)} ${(y - a).toFixed(1)} L${(x + s).toFixed(1)} ${y} L${(x + a).toFixed(1)} ${(y + a).toFixed(1)} L${x} ${(y + s).toFixed(1)} L${(x - a).toFixed(1)} ${(y + a).toFixed(1)} L${(x - s).toFixed(1)} ${y} L${(x - a).toFixed(1)} ${(y - a).toFixed(1)}Z" fill="${col}" opacity="${op}"/>`;
      } else {
        out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="${op}"/>`;
      }
    }
    return out;
  }

  // Класична канельована антична колона (дорична / іонічна)
  function flutedColumn(x, topY, h, w, fillUrl, rimCol, fluteCol, opacity = 1) {
    const capH = Math.max(12, w * 0.34);
    const baseH = Math.max(14, w * 0.38);
    const shaftY = topY + capH;
    const shaftH = Math.max(20, h - capH - baseH);
    const flutes = 4;
    let lines = "";
    for (let i = 1; i <= flutes; i++) {
      const fx = (x + (w / (flutes + 1)) * i).toFixed(1);
      lines += `<line x1="${fx}" y1="${(shaftY + 6).toFixed(1)}" x2="${fx}" y2="${(shaftY + shaftH - 6).toFixed(1)}" stroke="${fluteCol}" stroke-width="${Math.max(1, w * 0.032).toFixed(1)}" stroke-opacity="0.34"/>`;
    }
    const pad = w * 0.22;
    const pad2 = w * 0.12;
    return `<g opacity="${opacity}">
      <rect x="${(x - pad).toFixed(1)}" y="${topY.toFixed(1)}" width="${(w + pad * 2).toFixed(1)}" height="${(capH * 0.56).toFixed(1)}" rx="2" fill="${fillUrl}" stroke="${rimCol}" stroke-opacity="0.45" stroke-width="1.2"/>
      <polygon points="${(x - pad2).toFixed(1)},${(topY + capH * 0.54).toFixed(1)} ${(x + w + pad2).toFixed(1)},${(topY + capH * 0.54).toFixed(1)} ${(x + w).toFixed(1)},${shaftY.toFixed(1)} ${x.toFixed(1)},${shaftY.toFixed(1)}" fill="${fillUrl}" stroke="${rimCol}" stroke-opacity="0.32" stroke-width="1"/>
      <rect x="${x.toFixed(1)}" y="${shaftY.toFixed(1)}" width="${w.toFixed(1)}" height="${shaftH.toFixed(1)}" fill="${fillUrl}" stroke="${rimCol}" stroke-opacity="0.34" stroke-width="1.1"/>
      ${lines}
      <line x1="${(x + 2).toFixed(1)}" y1="${shaftY.toFixed(1)}" x2="${(x + 2).toFixed(1)}" y2="${(shaftY + shaftH).toFixed(1)}" stroke="${rimCol}" stroke-opacity="0.42" stroke-width="1.6"/>
      <rect x="${(x - pad2).toFixed(1)}" y="${(shaftY + shaftH).toFixed(1)}" width="${(w + pad2 * 2).toFixed(1)}" height="${(baseH * 0.48).toFixed(1)}" rx="1.5" fill="${fillUrl}" stroke="${rimCol}" stroke-opacity="0.36" stroke-width="1"/>
      <rect x="${(x - pad).toFixed(1)}" y="${(shaftY + shaftH + baseH * 0.46).toFixed(1)}" width="${(w + pad * 2).toFixed(1)}" height="${(baseH * 0.56).toFixed(1)}" rx="2" fill="${fillUrl}" stroke="${rimCol}" stroke-opacity="0.42" stroke-width="1.2"/>
    </g>`;
  }

  // Грецький орнамент «меандр» вздовж фризу чи парапету
  function greekMeander(xStart, y, count, step, strokeCol, opacity = 0.34) {
    const h = step * 0.62;
    const s = step * 0.25;
    let d = "";
    for (let i = 0; i < count; i++) {
      const x = xStart + i * step;
      d += `M${x} ${y + h} H${x + s * 3} V${y} H${x + s} V${y + h * 0.65} H${x + s * 2.1} V${y + h * 0.32} H${x + s * 1.55}`;
    }
    return `<path d="${d}" fill="none" stroke="${strokeCol}" stroke-width="1.5" stroke-opacity="${opacity}" stroke-linecap="square"/>`;
  }

  // Бронзова антична жаровня з вогнем і свіченням
  function brazier(cx, cy, scale, glowId, bowlCol, rimCol) {
    const s = scale;
    return `<g transform="translate(${cx} ${cy}) scale(${s})">
      <circle cx="0" cy="-34" r="108" fill="url(#${glowId})"/>
      <path d="M-26 0 L-16 14 H16 L26 0 Z" fill="${bowlCol}" stroke="${rimCol}" stroke-width="1.4"/>
      <path d="M-32 -6 Q0 8 32 -6 L24 2 H-24 Z" fill="${rimCol}" opacity="0.72"/>
      <path d="M-15 14 L-24 98 H-15 L-8 14 Z M15 14 L24 98 H15 L8 14 Z M-4 14 L-5 98 H5 L4 14 Z" fill="${bowlCol}" stroke="${rimCol}" stroke-opacity="0.38" stroke-width="1"/>
      <rect x="-32" y="96" width="64" height="10" rx="2" fill="${bowlCol}" stroke="${rimCol}" stroke-opacity="0.5"/>
      <g class="ar-flame-flicker">
        <path d="M-18 -6 C-26 -30 -12 -52 -2 -74 C6 -50 22 -42 18 -6 Z" fill="#f97316" opacity="0.92"/>
        <path d="M-11 -6 C-16 -24 -4 -40 2 -56 C9 -38 15 -26 11 -6 Z" fill="#facc15" opacity="0.96"/>
        <path d="M-5 -6 C-7 -18 -1 -28 2 -36 C6 -26 8 -16 5 -6 Z" fill="#fffbeb"/>
      </g>
    </g>`;
  }

  // =========================================================================
  // 1. КЛАСИЧНА АРЕНА — Святилище Занепалого Олімпу (сутінки, золото, колонада)
  // =========================================================================
  function buildClassic() {
    const stars = starField(52, 11, ["#fff7d6", "#fde68a", "#99f6e4", "#e2e8f0"], 20, 340, 0.8, 2.0);
    return `<svg class="ar-art classic-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="abg-cls-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#060f1a"/>
          <stop offset="34%" stop-color="#0f2536"/>
          <stop offset="62%" stop-color="#1d444d"/>
          <stop offset="82%" stop-color="#5c3e24"/>
          <stop offset="100%" stop-color="#091018"/>
        </linearGradient>
        <radialGradient id="abg-cls-sun" cx="50%" cy="56%" r="48%">
          <stop offset="0%" stop-color="#ffe7a3" stop-opacity="0.52"/>
          <stop offset="28%" stop-color="#e2a44c" stop-opacity="0.28"/>
          <stop offset="62%" stop-color="#2dd4bf" stop-opacity="0.1"/>
          <stop offset="100%" stop-color="#09131c" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="abg-cls-fire" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.62"/>
          <stop offset="38%" stop-color="#f59e0b" stop-opacity="0.26"/>
          <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="abg-cls-mnt1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#193b47" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#0a1924" stop-opacity="0.98"/>
        </linearGradient>
        <linearGradient id="abg-cls-mnt2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#112935" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#071119" stop-opacity="1"/>
        </linearGradient>
        <linearGradient id="abg-cls-colL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#0a1620"/>
          <stop offset="56%" stop-color="#1d3540"/>
          <stop offset="86%" stop-color="#4e402c"/>
          <stop offset="100%" stop-color="#d4a24a" stop-opacity="0.85"/>
        </linearGradient>
        <linearGradient id="abg-cls-colR" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stop-color="#0a1620"/>
          <stop offset="56%" stop-color="#1d3540"/>
          <stop offset="86%" stop-color="#4e402c"/>
          <stop offset="100%" stop-color="#d4a24a" stop-opacity="0.85"/>
        </linearGradient>
        <linearGradient id="abg-cls-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#182b33"/>
          <stop offset="42%" stop-color="#0c171f"/>
          <stop offset="100%" stop-color="#05090e"/>
        </linearGradient>
        <linearGradient id="abg-cls-ray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fde68a" stop-opacity="0.22"/>
          <stop offset="68%" stop-color="#e2b86b" stop-opacity="0.06"/>
          <stop offset="100%" stop-color="#e2b86b" stop-opacity="0"/>
        </linearGradient>
      </defs>

      <!-- Сутінкове небо Егейського Олімпу -->
      <rect width="1600" height="900" fill="url(#abg-cls-sky)"/>
      <rect width="1600" height="900" fill="url(#abg-cls-sun)"/>
      ${stars}

      <!-- Тонка золота астролябія-ореол за горизонтом -->
      <g fill="none" stroke="#e8be6b" stroke-opacity="0.16">
        <circle cx="800" cy="495" r="320" stroke-width="1.4" stroke-dasharray="14 8"/>
        <circle cx="800" cy="495" r="272" stroke-width="1"/>
        <circle cx="800" cy="495" r="228" stroke-width="0.9" stroke-dasharray="4 10"/>
      </g>

      <!-- М'які вечірні хмари -->
      <g fill="#f5d08a" opacity="0.11">
        <ellipse cx="320" cy="240" rx="220" ry="26"/>
        <ellipse cx="440" cy="252" rx="140" ry="18"/>
        <ellipse cx="1270" cy="224" rx="240" ry="28"/>
        <ellipse cx="1140" cy="238" rx="150" ry="18"/>
      </g>

      <!-- Далекий гірський хребет та акрополь на скелі -->
      <path d="M0 610 L0 470 L160 392 L310 432 L475 344 L610 406 L740 368 L800 356 L860 368 L990 406 L1125 344 L1290 432 L1440 392 L1600 470 L1600 610 Z" fill="url(#abg-cls-mnt1)"/>
      <path d="M475 344 L518 378 L496 392 M1125 344 L1082 378 L1104 392" stroke="#f5d08a" stroke-opacity="0.22" stroke-width="2" fill="none"/>

      <!-- Силует дальнього храму Олімпу на центральному пагорбі -->
      <g transform="translate(800 360)" opacity="0.72">
        <polygon points="-92,0 0,-36 92,0" fill="#18333e" stroke="#e2b86b" stroke-opacity="0.45" stroke-width="1.4"/>
        <rect x="-86" y="0" width="172" height="8" fill="#122731"/>
        ${rep(7, i => `<rect x="${-76 + i * 24}" y="8" width="9" height="46" fill="#152f3a" stroke="#e2b86b" stroke-opacity="0.25" stroke-width="0.7"/>`)}
        <rect x="-98" y="54" width="196" height="10" fill="#0d1e27"/>
      </g>

      <!-- Другий план: віадук та античні кипариси в долині -->
      <path d="M0 650 L0 518 Q240 462 490 508 T1110 508 Q1360 462 1600 518 L1600 650 Z" fill="url(#abg-cls-mnt2)"/>
      <g fill="#0c1d27" stroke="#d4a24a" stroke-opacity="0.2" stroke-width="1">
        ${rep(5, i => `<path d="M${230 + i * 54} 532 V488 A20 20 0 0 1 ${270 + i * 54} 488 V532 H${258 + i * 54} V492 A8 8 0 0 0 ${242 + i * 54} 492 V532 Z"/>`)}
        ${rep(5, i => `<path d="M${1100 + i * 54} 532 V488 A20 20 0 0 1 ${1140 + i * 54} 488 V532 H${1128 + i * 54} V492 A8 8 0 0 0 ${1112 + i * 54} 492 V532 Z"/>`)}
      </g>

      <!-- Діагональні золоті промені крізь колонаду -->
      <polygon points="180,0 370,0 590,720 340,720" fill="url(#abg-cls-ray)"/>
      <polygon points="1420,0 1230,0 1010,720 1260,720" fill="url(#abg-cls-ray)"/>
      <polygon points="690,0 910,0 1020,660 580,660" fill="url(#abg-cls-ray)" opacity="0.5"/>

      <!-- Кам'яна тераса святилища -->
      <path d="M0 900 L0 680 L1600 680 L1600 900 Z" fill="url(#abg-cls-floor)"/>
      <line x1="0" y1="680" x2="1600" y2="680" stroke="#e2b86b" stroke-opacity="0.45" stroke-width="2"/>
      <line x1="0" y1="712" x2="1600" y2="712" stroke="#3fa796" stroke-opacity="0.25" stroke-width="1.2"/>
      ${greekMeander(20, 686, 39, 40, "#e2b86b", 0.34)}

      <!-- Ліва та права колонада (глибина у 2 ряди) -->
      <!-- Задній ряд колон -->
      ${flutedColumn(256, 172, 510, 46, "url(#abg-cls-colL)", "#e2b86b", "#fde68a", 0.72)}
      ${flutedColumn(1298, 172, 510, 46, "url(#abg-cls-colR)", "#e2b86b", "#fde68a", 0.72)}

      <!-- Передній ряд монументальних колон + антаблемент -->
      <polygon points="0,42 360,118 360,152 0,94" fill="#0d1b24" stroke="#d4a24a" stroke-opacity="0.4" stroke-width="1.4"/>
      <polygon points="1600,42 1240,118 1240,152 1600,94" fill="#0d1b24" stroke="#d4a24a" stroke-opacity="0.4" stroke-width="1.4"/>
      ${flutedColumn(56, 78, 616, 72, "url(#abg-cls-colL)", "#f5d08a", "#fde68a", 0.96)}
      ${flutedColumn(166, 118, 570, 56, "url(#abg-cls-colL)", "#e2b86b", "#fde68a", 0.88)}
      ${flutedColumn(1472, 78, 616, 72, "url(#abg-cls-colR)", "#f5d08a", "#fde68a", 0.96)}
      ${flutedColumn(1378, 118, 570, 56, "url(#abg-cls-colR)", "#e2b86b", "#fde68a", 0.88)}

      <!-- Бронзові палаючі триніжки святилища -->
      ${brazier(344, 586, 1.05, "abg-cls-fire", "#172731", "#e2b86b")}
      ${brazier(1256, 586, 1.05, "abg-cls-fire", "#172731", "#e2b86b")}
    </svg>`;
  }

  // =========================================================================
  // 2. ВІЧНІ МЕРЗЛОТИ — Крижані Піки Борея (північне сяйво, грановані льодовики)
  // =========================================================================
  function buildPermafrost() {
    const stars = starField(86, 23, ["#ffffff", "#e0f2fe", "#7dd3fc", "#99f6e4", "#c7d2fe"], 12, 410, 0.8, 2.2);
    return `<svg class="ar-art frost-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="abg-frst-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#030816"/>
          <stop offset="32%" stop-color="#081d3b"/>
          <stop offset="68%" stop-color="#113d66"/>
          <stop offset="100%" stop-color="#07192c"/>
        </linearGradient>
        <linearGradient id="abg-frst-aur1" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0"/>
          <stop offset="22%" stop-color="#2dd4bf" stop-opacity="0.42"/>
          <stop offset="52%" stop-color="#38bdf8" stop-opacity="0.48"/>
          <stop offset="78%" stop-color="#818cf8" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="abg-frst-aur2" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#34d399" stop-opacity="0.46"/>
          <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#a855f7" stop-opacity="0"/>
        </linearGradient>
        <radialGradient id="abg-frst-moon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f0f9ff" stop-opacity="0.95"/>
          <stop offset="28%" stop-color="#bae6fd" stop-opacity="0.45"/>
          <stop offset="64%" stop-color="#38bdf8" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="abg-frst-iceL" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.9"/>
          <stop offset="48%" stop-color="#38bdf8" stop-opacity="0.62"/>
          <stop offset="100%" stop-color="#0c4a6e" stop-opacity="0.94"/>
        </linearGradient>
        <linearGradient id="abg-frst-iceD" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1e5986"/>
          <stop offset="100%" stop-color="#06192c"/>
        </linearGradient>
        <linearGradient id="abg-frst-lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#174c74"/>
          <stop offset="45%" stop-color="#0b2844"/>
          <stop offset="100%" stop-color="#04101e"/>
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#abg-frst-sky)"/>
      ${stars}

      <!-- Крижаний полярний місяць -->
      <circle cx="1160" cy="175" r="190" fill="url(#abg-frst-moon)"/>
      <circle cx="1160" cy="175" r="46" fill="#f0f9ff" opacity="0.92"/>
      <circle cx="1160" cy="175" r="64" fill="none" stroke="#bae6fd" stroke-opacity="0.34" stroke-width="1.5" stroke-dasharray="10 6"/>

      <!-- Багатошарове північне сяйво Борея -->
      <g class="ar-aurora-wave">
        <path d="M-60 290 Q240 130 560 220 T1200 160 T1660 240 L1660 60 Q1220 20 840 110 T240 60 L-60 150 Z" fill="url(#abg-frst-aur1)"/>
        <path d="M-40 350 Q310 210 680 280 T1340 210 L1640 260 L1640 140 Q1240 110 860 190 T210 170 L-40 240 Z" fill="url(#abg-frst-aur2)" opacity="0.72"/>
        <path d="M40 265 Q380 148 760 228 T1520 176" fill="none" stroke="#a5f3fc" stroke-opacity="0.46" stroke-width="3"/>
        <path d="M120 310 Q520 200 940 270 T1580 215" fill="none" stroke="#5eead4" stroke-opacity="0.32" stroke-width="2"/>
      </g>

      <!-- Дальні засніжені альпійські піки (грановані грані світла/тіні) -->
      <polygon points="0,660 140,360 310,490 480,295 660,468 820,350 980,478 1170,285 1370,455 1500,340 1600,440 1600,660" fill="url(#abg-frst-iceD)"/>
      <!-- Світлі засніжені грані схилів -->
      <g fill="#bae6fd" opacity="0.28">
        <polygon points="140,360 212,482 128,468"/>
        <polygon points="480,295 572,456 472,424"/>
        <polygon points="820,350 896,464 812,438"/>
        <polygon points="1170,285 1264,442 1160,412"/>
        <polygon points="1500,340 1564,442 1486,422"/>
      </g>
      <g fill="#e0f2fe" opacity="0.22">
        <polygon points="480,295 432,390 472,424"/>
        <polygon points="1170,285 1110,388 1160,412"/>
        <polygon points="140,360 88,452 128,468"/>
      </g>

      <!-- Замерзле святилище / засніжені руїни вдалині -->
      <g transform="translate(800 488)" opacity="0.52">
        <polygon points="-110,0 0,-34 110,0" fill="#1b547d" stroke="#bae6fd" stroke-opacity="0.45" stroke-width="1.2"/>
        ${rep(6, i => `<rect x="${-92 + i * 34}" y="0" width="12" height="58" fill="#103654" stroke="#7dd3fc" stroke-opacity="0.3"/>`)}
      </g>

      <!-- Крижане дзеркальне озеро й тріщини попереду -->
      <path d="M0 900 L0 640 Q400 618 800 638 T1600 634 L1600 900 Z" fill="url(#abg-frst-lake)"/>
      <g fill="none" stroke="#bae6fd" stroke-linecap="round">
        <path d="M0 644 Q420 622 800 640 T1600 636" stroke-opacity="0.42" stroke-width="1.8"/>
        <path d="M180 715 L310 688 L430 742 L560 728 M1420 720 L1270 690 L1140 748 L1010 730" stroke-opacity="0.24" stroke-width="1.6"/>
        <path d="M310 688 L268 784 M1270 690 L1320 792" stroke-opacity="0.18" stroke-width="1.2"/>
      </g>

      <!-- Велетенські грановані кристали льоду ліворуч та праворуч -->
      <g>
        <!-- Лівий масив льодових шпилів -->
        <polygon points="0,780 18,310 92,168 158,348 188,780" fill="#09243d" stroke="#7dd3fc" stroke-opacity="0.52" stroke-width="1.5"/>
        <polygon points="92,168 158,348 112,740 84,380" fill="url(#abg-frst-iceL)" opacity="0.55"/>
        <polygon points="140,790 166,422 238,292 288,452 262,790" fill="#0d3252" stroke="#bae6fd" stroke-opacity="0.55" stroke-width="1.4"/>
        <polygon points="238,292 288,452 236,760 220,464" fill="url(#abg-frst-iceL)" opacity="0.46"/>
        <polygon points="244,800 286,568 340,492 382,612 354,800" fill="#134268" stroke="#e0f2fe" stroke-opacity="0.44" stroke-width="1.2"/>

        <!-- Правий масив льодових шпилів -->
        <polygon points="1600,780 1582,310 1508,168 1442,348 1412,780" fill="#09243d" stroke="#7dd3fc" stroke-opacity="0.52" stroke-width="1.5"/>
        <polygon points="1508,168 1442,348 1488,740 1516,380" fill="url(#abg-frst-iceL)" opacity="0.55"/>
        <polygon points="1460,790 1434,422 1362,292 1312,452 1338,790" fill="#0d3252" stroke="#bae6fd" stroke-opacity="0.55" stroke-width="1.4"/>
        <polygon points="1362,292 1312,452 1364,760 1380,464" fill="url(#abg-frst-iceL)" opacity="0.46"/>
        <polygon points="1356,800 1314,568 1260,492 1218,612 1246,800" fill="#134268" stroke="#e0f2fe" stroke-opacity="0.44" stroke-width="1.2"/>
      </g>

      <!-- Снігові намети на передньому краї -->
      <path d="M0 900 L0 742 Q190 698 390 778 T820 822 T1240 774 Q1430 704 1600 746 L1600 900 Z" fill="#071a2d"/>
      <path d="M0 746 Q190 702 390 780 M1240 776 Q1430 706 1600 748" fill="none" stroke="#e0f2fe" stroke-opacity="0.34" stroke-width="2.2"/>
    </svg>`;
  }

  // =========================================================================
  // 3. ТАЄМНИЙ ЛІС — Священний Гай Гекати (місячні промені, кипариси, руїни)
  // =========================================================================
  function buildForest() {
    const stars = starField(54, 37, ["#ccfbf1", "#5eead4", "#e0f2fe", "#fef3c7"], 16, 330, 0.7, 1.9);
    const cypress = (cx, baseY, h, w, fill, rim = "", op = 1) =>
      `<g opacity="${op}"><path d="M${cx} ${baseY - h} C${cx + w * 0.42} ${baseY - h * 0.62} ${cx + w * 0.6} ${baseY - h * 0.24} ${cx + w * 0.34} ${baseY} H${cx - w * 0.34} C${cx - w * 0.6} ${baseY - h * 0.24} ${cx - w * 0.42} ${baseY - h * 0.62} ${cx} ${baseY - h}Z" fill="${fill}"/>${rim ? `<path d="M${cx} ${baseY - h} C${cx + w * 0.36} ${baseY - h * 0.62} ${cx + w * 0.52} ${baseY - h * 0.28} ${cx + w * 0.32} ${baseY}" fill="none" stroke="${rim}" stroke-opacity="0.34" stroke-width="1.5"/>` : ""}</g>`;
    return `<svg class="ar-art forest-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="abg-for-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#031114"/>
          <stop offset="36%" stop-color="#0a3334"/>
          <stop offset="70%" stop-color="#155e57"/>
          <stop offset="100%" stop-color="#041818"/>
        </linearGradient>
        <radialGradient id="abg-for-moon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f0fdfa" stop-opacity="0.96"/>
          <stop offset="24%" stop-color="#99f6e4" stop-opacity="0.54"/>
          <stop offset="56%" stop-color="#14b8a6" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#14b8a6" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="abg-for-mistL" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#5eead4" stop-opacity="0.34"/>
          <stop offset="55%" stop-color="#0d9488" stop-opacity="0.12"/>
          <stop offset="100%" stop-color="#041818" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="abg-for-beam" x1="0" y1="0" x2="0.16" y2="1">
          <stop offset="0%" stop-color="#ccfbf1" stop-opacity="0.28"/>
          <stop offset="58%" stop-color="#2dd4bf" stop-opacity="0.1"/>
          <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0"/>
        </linearGradient>
        <radialGradient id="abg-for-rune" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ccfbf1" stop-opacity="0.92"/>
          <stop offset="44%" stop-color="#2dd4bf" stop-opacity="0.36"/>
          <stop offset="100%" stop-color="#14b8a6" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#abg-for-sky)"/>
      ${stars}

      <!-- Повний місяць Гекати й широка бірюзова аура -->
      <circle cx="800" cy="156" r="290" fill="url(#abg-for-moon)"/>
      <circle cx="800" cy="156" r="56" fill="#f0fdfa" opacity="0.94"/>
      <circle cx="816" cy="148" r="14" fill="#99f6e4" opacity="0.28"/>
      <circle cx="782" cy="170" r="10" fill="#99f6e4" opacity="0.22"/>
      <circle cx="800" cy="156" r="84" fill="none" stroke="#99f6e4" stroke-opacity="0.34" stroke-width="1.5" stroke-dasharray="8 8"/>

      <!-- Промені місячного світла крізь гай -->
      <polygon points="730,144 870,144 1140,860 460,860" fill="url(#abg-for-beam)" opacity="0.74"/>
      <polygon points="560,0 680,0 380,860 190,860" fill="url(#abg-for-beam)" opacity="0.62"/>
      <polygon points="920,0 1040,0 1410,860 1220,860" fill="url(#abg-for-beam)" opacity="0.62"/>

      <!-- Світлий бірюзовий туман за деревами для повітряної перспективи -->
      <ellipse cx="340" cy="560" rx="340" ry="180" fill="url(#abg-for-mistL)"/>
      <ellipse cx="1260" cy="560" rx="340" ry="180" fill="url(#abg-for-mistL)"/>

      <!-- Далекий лісовий пагорб і силуети кипарисового гаю -->
      <path d="M0 720 L0 516 Q320 444 640 508 T1260 486 Q1440 462 1600 508 L1600 720 Z" fill="#072727"/>
      ${cypress(246, 566, 252, 62, "#062121", "#5eead4", 0.86)}
      ${cypress(344, 582, 206, 52, "#082d2c", "#5eead4", 0.78)}
      ${cypress(468, 594, 180, 44, "#0a3634", "#99f6e4", 0.68)}
      ${cypress(1132, 594, 180, 44, "#0a3634", "#99f6e4", 0.68)}
      ${cypress(1256, 582, 206, 52, "#082d2c", "#5eead4", 0.78)}
      ${cypress(1354, 566, 252, 62, "#062121", "#5eead4", 0.86)}

      <!-- Таємничі кам'яні арки святилища зі світними кристалами-ліхтарями -->
      <g fill="#052020" stroke="#5eead4" stroke-opacity="0.42" stroke-width="1.6">
        <path d="M294 700 V510 A64 64 0 0 1 422 510 V700 H392 V516 A34 34 0 0 0 324 516 V700 Z"/>
        <path d="M1178 700 V510 A64 64 0 0 1 1306 510 V700 H1276 V516 A34 34 0 0 0 1208 516 V700 Z"/>
      </g>
      <g>
        <circle cx="358" cy="580" r="68" fill="url(#abg-for-rune)"/>
        <path d="M358 552 L374 580 L358 608 L342 580 Z" fill="#f0fdfa" stroke="#2dd4bf" stroke-width="1.5"/>
        <circle cx="1242" cy="580" r="68" fill="url(#abg-for-rune)"/>
        <path d="M1242 552 L1258 580 L1242 608 L1226 580 Z" fill="#f0fdfa" stroke="#2dd4bf" stroke-width="1.5"/>
      </g>

      <!-- Величні передні дерева: древні оливи, кипариси та світні лози -->
      ${cypress(92, 748, 468, 114, "#031516", "#5eead4", 0.96)}
      ${cypress(198, 756, 382, 92, "#041c1d", "#2dd4bf", 0.92)}
      ${cypress(1402, 756, 382, 92, "#041c1d", "#2dd4bf", 0.92)}
      ${cypress(1508, 748, 468, 114, "#031516", "#5eead4", 0.96)}
      <g fill="#031314">
        <path d="M0 0 H480 Q370 88 242 132 Q142 162 0 226 Z" opacity="0.9"/>
        <path d="M1600 0 H1120 Q1230 88 1358 132 Q1458 162 1600 226 Z" opacity="0.9"/>
      </g>
      <!-- Світні бірюзові ліани й лісові світлячки на кінчиках -->
      <g fill="none" stroke="#5eead4" stroke-linecap="round">
        <path d="M148 94 Q138 190 162 282 M246 82 Q260 166 238 246 M336 48 Q326 124 342 182" stroke-opacity="0.46" stroke-width="2"/>
        <path d="M1452 94 Q1462 190 1438 282 M1354 82 Q1340 166 1362 246 M1264 48 Q1274 124 1258 182" stroke-opacity="0.46" stroke-width="2"/>
      </g>
      <g fill="#ccfbf1" opacity="0.88">
        <circle cx="162" cy="282" r="4"/><circle cx="238" cy="246" r="3.4"/><circle cx="342" cy="182" r="3"/>
        <circle cx="1438" cy="282" r="4"/><circle cx="1362" cy="246" r="3.4"/><circle cx="1258" cy="182" r="3"/>
      </g>

      <!-- Нижній берег з мохом і бірюзовим сяйвом -->
      <path d="M0 900 L0 694 Q360 658 790 714 T1600 690 L1600 900 Z" fill="#031212"/>
      <path d="M0 696 Q360 660 790 716 T1600 692" fill="none" stroke="#5eead4" stroke-opacity="0.38" stroke-width="2"/>
    </svg>`;
  }

  // =========================================================================
  // 4. БОЛОТО ГІДРИ — Лернейські Топі (смарагдовий туман, силует Гідри, гриби)
  // =========================================================================
  function buildSwamp() {
    const mushroom = (x, y, s, flip = 1) => `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">
      <circle cx="0" cy="-14" r="54" fill="url(#abg-swp-glow)"/>
      <path d="M-6 0 Q-2 24 -9 48 H9 Q2 24 6 0 Z" fill="#0b2e1b" stroke="#4ade80" stroke-opacity="0.32" stroke-width="1"/>
      <path d="M-30 3 Q-24 -28 2 -30 Q28 -28 32 3 Q0 10 -30 3 Z" fill="url(#abg-swp-cap)" stroke="#bef264" stroke-width="1.6"/>
      <ellipse cx="0" cy="3" rx="25" ry="5" fill="#d9f99d" opacity="0.78"/>
      <circle cx="-10" cy="-14" r="3.6" fill="#f7fee7" opacity="0.88"/>
      <circle cx="10" cy="-16" r="2.8" fill="#f7fee7" opacity="0.84"/>
      <circle cx="1" cy="-7" r="2.2" fill="#f7fee7" opacity="0.78"/>
    </g>`;
    return `<svg class="ar-art swamp-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="abg-swp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#030d07"/>
          <stop offset="34%" stop-color="#0a2e1a"/>
          <stop offset="68%" stop-color="#175931"/>
          <stop offset="100%" stop-color="#05170c"/>
        </linearGradient>
        <radialGradient id="abg-swp-moon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f7fee7" stop-opacity="0.9"/>
          <stop offset="26%" stop-color="#a3e635" stop-opacity="0.46"/>
          <stop offset="62%" stop-color="#10b981" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#062013" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="abg-swp-hydraAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#a3e635" stop-opacity="0.38"/>
          <stop offset="52%" stop-color="#10b981" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#062013" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="abg-swp-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#d9f99d" stop-opacity="0.68"/>
          <stop offset="48%" stop-color="#4ade80" stop-opacity="0.24"/>
          <stop offset="100%" stop-color="#4ade80" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="abg-swp-cap" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#84cc16"/>
          <stop offset="58%" stop-color="#15803d"/>
          <stop offset="100%" stop-color="#0b3b1e"/>
        </linearGradient>
        <linearGradient id="abg-swp-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1c6838"/>
          <stop offset="42%" stop-color="#0b331c"/>
          <stop offset="100%" stop-color="#031109"/>
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#abg-swp-sky)"/>

      <!-- Отруйно-смарагдова повня над болотом -->
      <circle cx="420" cy="195" r="250" fill="url(#abg-swp-moon)"/>
      <circle cx="420" cy="195" r="50" fill="#ecfccb" opacity="0.82"/>
      <!-- Сяйво болотного газу позаду Гідри для виразного силуету -->
      <ellipse cx="1220" cy="430" rx="290" ry="210" fill="url(#abg-swp-hydraAura)"/>
      <ellipse cx="320" cy="540" rx="260" ry="150" fill="url(#abg-swp-hydraAura)" opacity="0.72"/>

      <!-- Дальній берег боліт -->
      <path d="M0 640 L0 510 Q280 468 580 512 T1160 494 Q1380 472 1600 508 L1600 640 Z" fill="#072415"/>

      <!-- Затоплені античні руїни ліворуч (арка й нахилена колона в моху) -->
      <g fill="#082918" stroke="#a3e635" stroke-opacity="0.44" stroke-width="1.5">
        <path d="M214 630 V474 A66 66 0 0 1 346 474 V630 H314 V480 A34 34 0 0 0 246 480 V630 Z"/>
        <polygon points="374,630 394,446 446,456 426,630"/>
        <polygon points="360,436 458,454 454,470 356,452"/>
      </g>

      <!-- Величний триголовий силует Лернейської Гідри, що здіймається з болота праворуч -->
      <g fill="#051c10" stroke="#a3e635" stroke-opacity="0.58" stroke-width="1.8">
        <path d="M1118 594 C1106 490 1068 418 1094 352 C1106 324 1140 314 1172 332 L1144 344 L1168 360 C1136 376 1138 446 1164 594 Z"/>
        <path d="M1088 394 L1068 386 L1086 416 L1068 418 L1090 444" fill="none" stroke="#bef264" stroke-width="1.8"/>
        <path d="M1168 594 C1164 446 1184 338 1228 268 C1250 236 1290 236 1316 264 L1280 274 L1306 294 C1262 308 1228 396 1214 594 Z"/>
        <path d="M1208 326 L1186 306 L1200 352 L1178 344 L1196 382" fill="none" stroke="#bef264" stroke-width="2"/>
        <path d="M1222 594 C1244 486 1296 424 1344 378 C1370 358 1402 366 1416 392 L1384 398 L1400 418 C1362 426 1308 476 1268 594 Z"/>
        <circle cx="1126" cy="336" r="4.2" fill="#d9f99d" stroke="none"/>
        <circle cx="1264" cy="260" r="5" fill="#d9f99d" stroke="none"/>
        <circle cx="1374" cy="382" r="4" fill="#d9f99d" stroke="none"/>
      </g>

      <!-- Дзеркальна поверхня болота з люмінесцентними колами -->
      <path d="M0 900 L0 594 Q420 578 820 598 T1600 590 L1600 900 Z" fill="url(#abg-swp-water)"/>
      <g fill="none" stroke="#a3e635">
        <ellipse cx="460" cy="656" rx="146" ry="15" stroke-opacity="0.28" stroke-width="1.6"/>
        <ellipse cx="460" cy="656" rx="84" ry="8" stroke-opacity="0.38" stroke-width="1.2"/>
        <ellipse cx="1160" cy="672" rx="132" ry="14" stroke-opacity="0.24" stroke-width="1.5"/>
        <ellipse cx="810" cy="744" rx="190" ry="16" stroke-opacity="0.18" stroke-width="1.3"/>
      </g>

      <!-- Скручені болотяні дерева ліворуч і праворуч -->
      <g fill="#031209" stroke="#4ade80" stroke-opacity="0.22" stroke-width="1.2">
        <path d="M0 840 V120 L74 198 L168 156 L112 246 L216 276 L118 312 L106 540 L186 734 L120 712 L84 840 Z"/>
        <path d="M1600 840 V106 L1518 192 L1418 148 L1484 248 L1378 282 L1482 322 L1494 548 L1412 738 L1480 714 L1518 840 Z"/>
      </g>

      <!-- Очерет і трави на берегах -->
      <g fill="none" stroke="#134e2a" stroke-width="4" stroke-linecap="round">
        <path d="M132 820 Q116 690 88 602 M154 820 Q164 708 192 630 M176 820 Q192 728 224 666"/>
        <path d="M1468 820 Q1484 690 1512 602 M1446 820 Q1436 708 1408 630 M1424 820 Q1408 728 1376 666"/>
      </g>

      <!-- Біолюмінесцентні болотяні гриби -->
      ${mushroom(258, 706, 1.35, 1)}
      ${mushroom(326, 738, 0.92, -1)}
      ${mushroom(1338, 704, 1.32, -1)}
      ${mushroom(1268, 738, 0.9, 1)}

      <!-- Темний передній край топей -->
      <path d="M0 900 L0 764 Q360 726 780 784 T1600 760 L1600 900 Z" fill="#030d07"/>
    </svg>`;
  }

  // =========================================================================
  // 5. КРИВАВИЙ КОЛІЗЕЙ — Арена Багряного Тріумфу (аркади, стяги, жаровні)
  // =========================================================================
  function buildColosseum() {
    const arcadeRow = (y, h, count, xStart, step, archFill, strokeCol, glowFill) =>
      rep(count, i => {
        const x = xStart + i * step;
        const w = step * 0.64;
        const r = w / 2;
        return `<g>
          <path d="M${x} ${y + h} V${y + r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h} Z" fill="${glowFill}"/>
          <path d="M${x} ${y + h} V${y + r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h} Z" fill="none" stroke="${strokeCol}" stroke-width="1.6" stroke-opacity="0.52"/>
        </g>`;
      });

    const banner = (cx, topY, scale = 1) => `<g transform="translate(${cx} ${topY}) scale(${scale})">
      <rect x="-42" y="0" width="84" height="8" rx="2" fill="#d97706" stroke="#fde68a" stroke-width="1"/>
      <circle cx="-44" cy="4" r="5" fill="#fde047"/>
      <circle cx="44" cy="4" r="5" fill="#fde047"/>
      <path d="M-34 8 H34 V212 L0 176 L-34 212 Z" fill="url(#abg-col-ban)" stroke="#fbbf24" stroke-width="1.5" stroke-opacity="0.72"/>
      <path d="M-24 14 H24 V192 L0 164 L-24 192 Z" fill="none" stroke="#fde68a" stroke-opacity="0.42" stroke-width="1"/>
      <!-- Золотий символ списа й лавра на стягу -->
      <path d="M0 34 L8 60 L0 144 L-8 60 Z" fill="#fde047" opacity="0.82"/>
      <path d="M-16 86 Q0 108 16 86 M-18 106 Q0 128 18 106" fill="none" stroke="#fde047" stroke-width="2" stroke-opacity="0.72"/>
    </g>`;

    return `<svg class="ar-art colosseum-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="abg-col-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0d0205"/>
          <stop offset="34%" stop-color="#2c0711"/>
          <stop offset="68%" stop-color="#5c1022"/>
          <stop offset="100%" stop-color="#140307"/>
        </linearGradient>
        <radialGradient id="abg-col-moon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fda4af" stop-opacity="0.82"/>
          <stop offset="28%" stop-color="#e11d48" stop-opacity="0.44"/>
          <stop offset="64%" stop-color="#881337" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#1c0409" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="abg-col-fire" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.74"/>
          <stop offset="36%" stop-color="#f97316" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="abg-col-arch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fb923c" stop-opacity="0.42"/>
          <stop offset="55%" stop-color="#9f1239" stop-opacity="0.48"/>
          <stop offset="100%" stop-color="#1a0409" stop-opacity="0.92"/>
        </linearGradient>
        <linearGradient id="abg-col-colL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#160408"/>
          <stop offset="58%" stop-color="#3f0d19"/>
          <stop offset="92%" stop-color="#9f1239"/>
          <stop offset="100%" stop-color="#fb923c"/>
        </linearGradient>
        <linearGradient id="abg-col-colR" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stop-color="#160408"/>
          <stop offset="58%" stop-color="#3f0d19"/>
          <stop offset="92%" stop-color="#9f1239"/>
          <stop offset="100%" stop-color="#fb923c"/>
        </linearGradient>
        <linearGradient id="abg-col-ban" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#be123c"/>
          <stop offset="58%" stop-color="#881337"/>
          <stop offset="100%" stop-color="#4c0519"/>
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#abg-col-sky)"/>

      <!-- Кривавий місяць над амфітеатром -->
      <circle cx="800" cy="186" r="260" fill="url(#abg-col-moon)"/>
      <circle cx="800" cy="186" r="64" fill="#fb7185" opacity="0.72"/>
      <circle cx="800" cy="186" r="64" fill="#9f1239" opacity="0.28"/>

      <!-- Багатоярусні трибуни Колізею в перспективі -->
      <path d="M0 710 L0 265 Q800 342 1600 265 L1600 710 Z" fill="#1d050c" stroke="#be123c" stroke-opacity="0.45" stroke-width="2"/>
      <path d="M0 398 Q800 458 1600 398" fill="none" stroke="#fb7185" stroke-opacity="0.32" stroke-width="2"/>
      <path d="M0 546 Q800 590 1600 546" fill="none" stroke="#fb7185" stroke-opacity="0.38" stroke-width="2.2"/>

      <!-- Верхній і середній яруси підсвічених арок -->
      ${arcadeRow(316, 74, 15, 76, 98, "#120307", "#fb7185", "url(#abg-col-arch)")}
      ${arcadeRow(442, 92, 13, 118, 108, "#100206", "#fda4af", "url(#abg-col-arch)")}

      <!-- Нижній ярус парапету та порталів гладіаторів -->
      <path d="M0 900 L0 644 Q800 684 1600 644 L1600 900 Z" fill="#130307"/>
      <path d="M0 644 Q800 684 1600 644" fill="none" stroke="#fbbf24" stroke-opacity="0.48" stroke-width="2.2"/>
      ${arcadeRow(688, 128, 4, 210, 118, "#070103", "#e11d48", "#070103")}
      ${arcadeRow(688, 128, 4, 960, 118, "#070103", "#e11d48", "#070103")}

      <!-- Імперські порфірові колони з боків -->
      ${flutedColumn(44, 62, 650, 72, "url(#abg-col-colL)", "#fb923c", "#fda4af", 0.96)}
      ${flutedColumn(176, 112, 578, 52, "url(#abg-col-colL)", "#fb7185", "#fda4af", 0.86)}
      ${flutedColumn(1484, 62, 650, 72, "url(#abg-col-colR)", "#fb923c", "#fda4af", 0.96)}
      ${flutedColumn(1372, 112, 578, 52, "url(#abg-col-colR)", "#fb7185", "#fda4af", 0.86)}

      <!-- Багряні бойові стяги із золотим лавром -->
      ${banner(314, 118, 1.05)}
      ${banner(1286, 118, 1.05)}
      ${banner(476, 178, 0.72)}
      ${banner(1124, 178, 0.72)}

      <!-- Палаючі бронзові жаровні арени -->
      ${brazier(278, 576, 1.12, "abg-col-fire", "#23070e", "#fbbf24")}
      ${brazier(1322, 576, 1.12, "abg-col-fire", "#23070e", "#fbbf24")}
    </svg>`;
  }

  // =========================================================================
  // 6. ДЗЕРКАЛЬНА АРЕНА — Зала Дзеркал Нарциса (кришталеві арки, симетрія)
  // =========================================================================
  function buildMirror() {
    const mirrorArch = (x, y, w, h, op) => {
      const r = w / 2;
      return `<g opacity="${op}">
        <path d="M${x} ${y + h} V${y + r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h} Z" fill="url(#abg-mir-glass)" stroke="#e2e8f0" stroke-width="2" stroke-opacity="0.72"/>
        <path d="M${x + 8} ${y + h - 4} V${y + r + 4} A${r - 8} ${r - 8} 0 0 1 ${x + w - 8} ${y + r + 4} V${y + h - 4} Z" fill="none" stroke="#93c5fd" stroke-width="1" stroke-opacity="0.52"/>
        <polygon points="${x + w * 0.14},${y + h * 0.62} ${x + w * 0.84},${y + h * 0.2} ${x + w * 0.88},${y + h * 0.34} ${x + w * 0.18},${y + h * 0.76}" fill="#ffffff" opacity="0.16"/>
        <polygon points="${x + w * 0.24},${y + h * 0.8} ${x + w * 0.78},${y + h * 0.46} ${x + w * 0.8},${y + h * 0.52} ${x + w * 0.26},${y + h * 0.86}" fill="#bae6fd" opacity="0.14"/>
      </g>`;
    };

    const crystal = (cx, cy, s, rot) => `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})">
      <polygon points="0,-78 34,-24 22,64 0,88 -24,58 -32,-20" fill="url(#abg-mir-crys)" stroke="#f8fafc" stroke-width="1.3" stroke-opacity="0.78"/>
      <polygon points="0,-78 34,-24 0,-8" fill="#ffffff" opacity="0.32"/>
      <polygon points="0,-8 34,-24 22,64 0,88" fill="#93c5fd" opacity="0.22"/>
      <line x1="0" y1="-78" x2="0" y2="88" stroke="#ffffff" stroke-opacity="0.48" stroke-width="1"/>
    </g>`;

    return `<svg class="ar-art mirror-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="abg-mir-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#040714"/>
          <stop offset="38%" stop-color="#111d42"/>
          <stop offset="72%" stop-color="#1d3268"/>
          <stop offset="100%" stop-color="#070d20"/>
        </linearGradient>
        <radialGradient id="abg-mir-core" cx="50%" cy="44%" r="54%">
          <stop offset="0%" stop-color="#f8fafc" stop-opacity="0.28"/>
          <stop offset="34%" stop-color="#93c5fd" stop-opacity="0.22"/>
          <stop offset="68%" stop-color="#6366f1" stop-opacity="0.12"/>
          <stop offset="100%" stop-color="#050816" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="abg-mir-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e2e8f0" stop-opacity="0.26"/>
          <stop offset="46%" stop-color="#3b5494" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#0c1530" stop-opacity="0.88"/>
        </linearGradient>
        <linearGradient id="abg-mir-crys" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f8fafc" stop-opacity="0.54"/>
          <stop offset="50%" stop-color="#60a5fa" stop-opacity="0.26"/>
          <stop offset="100%" stop-color="#1e2b5c" stop-opacity="0.72"/>
        </linearGradient>
        <linearGradient id="abg-mir-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#273e78" stop-opacity="0.62"/>
          <stop offset="36%" stop-color="#101a3b" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="#050816" stop-opacity="1"/>
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#abg-mir-sky)"/>
      <rect width="1600" height="900" fill="url(#abg-mir-core)"/>

      <!-- Призматичні ребра склепіння зали дзеркал -->
      <g fill="none" stroke="#cbd5e1" stroke-opacity="0.16" stroke-width="1.4">
        <path d="M800 0 L0 440 M800 0 L240 680 M800 0 L520 680 M800 0 L1080 680 M800 0 L1360 680 M800 0 L1600 440"/>
        <polygon points="800,72 1140,360 800,648 460,360" stroke="#e2e8f0" stroke-opacity="0.22" stroke-width="1.5"/>
        <polygon points="800,136 1076,360 800,584 524,360" stroke="#93c5fd" stroke-opacity="0.22" stroke-width="1.2"/>
        <circle cx="800" cy="360" r="240" stroke="#f8fafc" stroke-opacity="0.16" stroke-dasharray="10 8"/>
      </g>

      <!-- Галерея високих дзеркальних арок у перспективі (симетрія ліво/право) -->
      ${mirrorArch(42, 108, 174, 578, 0.94)}
      ${mirrorArch(246, 178, 134, 502, 0.82)}
      ${mirrorArch(406, 242, 98, 434, 0.66)}

      ${mirrorArch(1384, 108, 174, 578, 0.94)}
      ${mirrorArch(1220, 178, 134, 502, 0.82)}
      ${mirrorArch(1096, 242, 98, 434, 0.66)}

      <!-- Дзеркальна підлога з перспективою відбиття -->
      <rect x="0" y="676" width="1600" height="224" fill="url(#abg-mir-floor)"/>
      <line x1="0" y1="676" x2="1600" y2="676" stroke="#f8fafc" stroke-opacity="0.54" stroke-width="2"/>
      <g stroke="#93c5fd" stroke-opacity="0.2" stroke-width="1.2">
        <line x1="800" y1="676" x2="800" y2="900"/>
        <line x1="640" y1="676" x2="460" y2="900"/>
        <line x1="960" y1="676" x2="1140" y2="900"/>
        <line x1="460" y1="676" x2="120" y2="900"/>
        <line x1="1140" y1="676" x2="1480" y2="900"/>
        <line x1="0" y1="736" x2="1600" y2="736" stroke-opacity="0.14"/>
        <line x1="0" y1="812" x2="1600" y2="812" stroke-opacity="0.12"/>
      </g>

      <!-- Ширяючі грановані кристали-дзеркала -->
      ${crystal(194, 344, 1.35, -16)}
      ${crystal(358, 250, 0.85, 14)}
      ${crystal(1406, 344, 1.35, 16)}
      ${crystal(1242, 250, 0.85, -14)}
    </svg>`;
  }

  // =========================================================================
  // 7. КУЗНЯ ГЕФЕСТА — Надра Вулканічної Кузні (магма, тиглі, ланцюги, ковадло)
  // =========================================================================
  function buildForge() {
    const chain = (cx, yStart, links) =>
      rep(links, i => {
        const y = yStart + i * 32;
        const w = i % 2 === 0 ? 22 : 10;
        return `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="38" rx="6" fill="none" stroke="#1c0905" stroke-width="6.5"/>
          <rect x="${cx - w / 2}" y="${y}" width="${w}" height="38" rx="6" fill="none" stroke="#ea580c" stroke-opacity="0.45" stroke-width="1.4"/>`;
      });

    return `<svg class="ar-art forge-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="abg-frg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#090201"/>
          <stop offset="34%" stop-color="#240803"/>
          <stop offset="68%" stop-color="#5a1806"/>
          <stop offset="88%" stop-color="#9a2e08"/>
          <stop offset="100%" stop-color="#190502"/>
        </linearGradient>
        <radialGradient id="abg-frg-magma" cx="50%" cy="84%" r="62%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.58"/>
          <stop offset="32%" stop-color="#fb923c" stop-opacity="0.38"/>
          <stop offset="66%" stop-color="#dc2626" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#0b0201" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="abg-frg-pour" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="45%" stop-color="#fb923c"/>
          <stop offset="100%" stop-color="#ea580c"/>
        </linearGradient>
        <radialGradient id="abg-frg-fire" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.82"/>
          <stop offset="40%" stop-color="#f97316" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#abg-frg-sky)"/>
      <rect width="1600" height="900" fill="url(#abg-frg-magma)"/>

      <!-- Велетенське шестеренне колесо кузні Гефеста в глибині печери -->
      <g transform="translate(800 420)" fill="none" stroke="#fb923c" stroke-opacity="0.18">
        <circle r="290" stroke-width="18" stroke-dasharray="28 22"/>
        <circle r="264" stroke-width="4"/>
        <circle r="196" stroke-width="3" stroke-dasharray="16 14"/>
        ${rep(8, i => `<line x1="0" y1="-264" x2="0" y2="-196" transform="rotate(${i * 45})" stroke-width="10"/>`)}
      </g>

      <!-- Зубчасте базальтове склепіння печери -->
      <path d="M0 0 H1600 V240 L1460 158 L1310 198 L1120 96 L940 132 L800 68 L660 132 L480 96 L290 198 L140 158 L0 240 Z" fill="#0d0301" stroke="#ea580c" stroke-opacity="0.28" stroke-width="1.5"/>

      <!-- Водоспади розплавленої магми з тиглів у глибині -->
      <g>
        <rect x="334" y="294" width="20" height="404" fill="url(#abg-frg-pour)" opacity="0.82"/>
        <rect x="340" y="294" width="8" height="404" fill="#fffbeb" opacity="0.72"/>
        <ellipse cx="344" cy="694" rx="76" ry="22" fill="url(#abg-frg-fire)"/>

        <rect x="1246" y="294" width="20" height="404" fill="url(#abg-frg-pour)" opacity="0.82"/>
        <rect x="1252" y="294" width="8" height="404" fill="#fffbeb" opacity="0.72"/>
        <ellipse cx="1256" cy="694" rx="76" ry="22" fill="url(#abg-frg-fire)"/>
      </g>

      <!-- Підвісні бронзові тиглі й важкі ланцюги -->
      ${chain(344, 0, 8)}
      ${chain(1256, 0, 8)}
      ${chain(188, 0, 12)}
      ${chain(1412, 0, 12)}

      <g fill="#1c0804" stroke="#fb923c" stroke-width="1.8" stroke-opacity="0.7">
        <path d="M298 242 H390 L372 302 H316 Z"/>
        <path d="M1210 242 H1302 L1284 302 H1228 Z"/>
      </g>

      <!-- Базальтові вулканічні скелі й колони кузні з магмовими жилами -->
      <g fill="#120503" stroke="#ea580c" stroke-opacity="0.45" stroke-width="1.6">
        <polygon points="0,900 0,210 138,256 178,424 148,688 262,756 262,900"/>
        <polygon points="1600,900 1600,210 1462,256 1422,424 1452,688 1338,756 1338,900"/>
        <!-- Розпечені тріщини в базальті -->
        <path d="M28 456 L86 492 L62 566 L124 622 L92 710" fill="none" stroke="#fb923c" stroke-width="3.2"/>
        <path d="M32 458 L86 492 L62 566 L124 622" fill="none" stroke="#fef08a" stroke-width="1.3"/>
        <path d="M1572 456 L1514 492 L1538 566 L1476 622 L1508 710" fill="none" stroke="#fb923c" stroke-width="3.2"/>
        <path d="M1568 458 L1514 492 L1538 566 L1476 622" fill="none" stroke="#fef08a" stroke-width="1.3"/>
      </g>

      <!-- Лавове річище й розпечений підмурок кузні -->
      <path d="M0 900 L0 704 Q420 676 800 712 T1600 700 L1600 900 Z" fill="#170502"/>
      <path d="M160 732 Q480 698 800 732 T1440 730" fill="none" stroke="#f97316" stroke-width="6" stroke-opacity="0.74"/>
      <path d="M160 732 Q480 698 800 732 T1440 730" fill="none" stroke="#fef08a" stroke-width="2" stroke-opacity="0.82"/>

      <!-- Силует монументального ковадла Гефеста по центру внизу -->
      <g transform="translate(800 742)" fill="#160603" stroke="#fb923c" stroke-opacity="0.52" stroke-width="1.5">
        <path d="M-112 -22 H92 L134 -6 L82 14 H-68 L-92 48 H84 L104 66 H-114 L-92 48 Z"/>
      </g>
    </svg>`;
  }

  // =========================================================================
  // 8. ХРАМ СВІТИЛ — Обсерваторія Сонця (День) і Місяця (Ніч)
  // =========================================================================
  function buildEclipseDay() {
    const rays = rep(16, i => {
      const a = i * 22.5;
      return `<polygon points="800,192 786,10 814,10" transform="rotate(${a} 800 192)" fill="url(#abg-ecld-ray)" opacity="0.46"/>`;
    });
    return `<svg class="ar-art eclipse-day-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="abg-ecld-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2b1704"/>
          <stop offset="34%" stop-color="#6e3e0c"/>
          <stop offset="66%" stop-color="#a86214"/>
          <stop offset="100%" stop-color="#261303"/>
        </linearGradient>
        <radialGradient id="abg-ecld-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fffbeb" stop-opacity="0.96"/>
          <stop offset="22%" stop-color="#fde047" stop-opacity="0.72"/>
          <stop offset="52%" stop-color="#f59e0b" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#78350f" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="abg-ecld-ray" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#fde047" stop-opacity="0.58"/>
          <stop offset="100%" stop-color="#fde047" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="abg-ecld-colL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#241203"/>
          <stop offset="60%" stop-color="#5c350d"/>
          <stop offset="100%" stop-color="#fde047" stop-opacity="0.9"/>
        </linearGradient>
        <linearGradient id="abg-ecld-colR" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stop-color="#241203"/>
          <stop offset="60%" stop-color="#5c350d"/>
          <stop offset="100%" stop-color="#fde047" stop-opacity="0.9"/>
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#abg-ecld-sky)"/>
      ${rays}

      <!-- Сонячний диск Геліоса та армілярні кільця обсерваторії -->
      <circle cx="800" cy="192" r="290" fill="url(#abg-ecld-sun)"/>
      <circle cx="800" cy="192" r="68" fill="#fffbeb"/>
      <g fill="none" stroke="#fef08a">
        <circle cx="800" cy="192" r="108" stroke-width="2" stroke-opacity="0.62"/>
        <circle cx="800" cy="192" r="146" stroke-width="1.6" stroke-dasharray="12 8" stroke-opacity="0.48"/>
        <ellipse cx="800" cy="192" rx="224" ry="74" transform="rotate(-16 800 192)" stroke-width="1.5" stroke-opacity="0.42"/>
        <ellipse cx="800" cy="192" rx="224" ry="74" transform="rotate(16 800 192)" stroke-width="1.5" stroke-opacity="0.42"/>
      </g>

      <!-- Золоті хмари на горизонті -->
      <g fill="#fef3c7" opacity="0.18">
        <ellipse cx="260" cy="480" rx="260" ry="44"/>
        <ellipse cx="1340" cy="480" rx="260" ry="44"/>
        <ellipse cx="800" cy="540" rx="420" ry="46"/>
      </g>

      <!-- Пагорб та мармурова тераса Храму Світил -->
      <path d="M0 900 L0 644 Q800 598 1600 644 L1600 900 Z" fill="#2c1705"/>
      <path d="M0 644 Q800 598 1600 644" fill="none" stroke="#fde047" stroke-opacity="0.62" stroke-width="2.2"/>
      ${greekMeander(40, 654, 38, 40, "#fde047", 0.36)}

      <!-- Парні сонячні обеліски -->
      <g fill="#452608" stroke="#fde047" stroke-opacity="0.52" stroke-width="1.4">
        <polygon points="348,644 362,380 374,352 386,380 400,644"/>
        <polygon points="1200,644 1214,380 1226,352 1238,380 1252,644"/>
      </g>

      <!-- Колонада сонячної обсерваторії -->
      ${flutedColumn(52, 74, 608, 72, "url(#abg-ecld-colL)", "#fde047", "#fffbeb", 0.96)}
      ${flutedColumn(186, 126, 540, 52, "url(#abg-ecld-colL)", "#fbbf24", "#fef08a", 0.86)}
      ${flutedColumn(1476, 74, 608, 72, "url(#abg-ecld-colR)", "#fde047", "#fffbeb", 0.96)}
      ${flutedColumn(1362, 126, 540, 52, "url(#abg-ecld-colR)", "#fbbf24", "#fef08a", 0.86)}
    </svg>`;
  }

  function buildEclipseNight() {
    const stars = starField(96, 89, ["#ffffff", "#e0e7ff", "#c4b5fd", "#93c5fd", "#fde68a"], 14, 520, 0.8, 2.2);
    return `<svg class="ar-art eclipse-night-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="abg-ecln-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#040310"/>
          <stop offset="36%" stop-color="#140e3d"/>
          <stop offset="70%" stop-color="#281a66"/>
          <stop offset="100%" stop-color="#08061c"/>
        </linearGradient>
        <radialGradient id="abg-ecln-moon" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ede9fe" stop-opacity="0.86"/>
          <stop offset="28%" stop-color="#a78bfa" stop-opacity="0.46"/>
          <stop offset="62%" stop-color="#6366f1" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#090720" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="abg-ecln-colL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#070518"/>
          <stop offset="60%" stop-color="#1d164c"/>
          <stop offset="100%" stop-color="#c4b5fd" stop-opacity="0.85"/>
        </linearGradient>
        <linearGradient id="abg-ecln-colR" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stop-color="#070518"/>
          <stop offset="60%" stop-color="#1d164c"/>
          <stop offset="100%" stop-color="#c4b5fd" stop-opacity="0.85"/>
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#abg-ecln-sky)"/>
      ${stars}

      <!-- Сузір'я ліворуч та праворуч -->
      <g fill="none" stroke="#a5b4fc" stroke-opacity="0.34" stroke-width="1.2">
        <polyline points="260,164 338,128 422,172 486,118 548,166"/>
        <polyline points="1340,164 1262,128 1178,172 1114,118 1052,166"/>
      </g>

      <!-- Затемнення та місячна корона Селени -->
      <circle cx="800" cy="192" r="280" fill="url(#abg-ecln-moon)"/>
      <circle cx="800" cy="192" r="66" fill="#09061d" stroke="#ede9fe" stroke-width="3.2"/>
      <path d="M820 132 A64 64 0 1 0 820 252 A48 48 0 1 1 820 132 Z" fill="#ede9fe" opacity="0.92"/>
      <g fill="none" stroke="#c4b5fd">
        <circle cx="800" cy="192" r="108" stroke-width="1.8" stroke-opacity="0.56"/>
        <circle cx="800" cy="192" r="146" stroke-width="1.4" stroke-dasharray="10 8" stroke-opacity="0.46"/>
        <ellipse cx="800" cy="192" rx="224" ry="74" transform="rotate(-16 800 192)" stroke-width="1.4" stroke-opacity="0.4"/>
        <ellipse cx="800" cy="192" rx="224" ry="74" transform="rotate(16 800 192)" stroke-width="1.4" stroke-opacity="0.4"/>
      </g>

      <!-- Нічні хмари з фіолетовим сяйвом -->
      <g fill="#818cf8" opacity="0.16">
        <ellipse cx="260" cy="480" rx="260" ry="44"/>
        <ellipse cx="1340" cy="480" rx="260" ry="44"/>
        <ellipse cx="800" cy="540" rx="420" ry="46"/>
      </g>

      <!-- Тераса обсерваторії вночі -->
      <path d="M0 900 L0 644 Q800 598 1600 644 L1600 900 Z" fill="#0b0824"/>
      <path d="M0 644 Q800 598 1600 644" fill="none" stroke="#c4b5fd" stroke-opacity="0.56" stroke-width="2.2"/>
      ${greekMeander(40, 654, 38, 40, "#a78bfa", 0.34)}

      <!-- Парні місячні обеліски -->
      <g fill="#161040" stroke="#c4b5fd" stroke-opacity="0.52" stroke-width="1.4">
        <polygon points="348,644 362,380 374,352 386,380 400,644"/>
        <polygon points="1200,644 1214,380 1226,352 1238,380 1252,644"/>
      </g>

      <!-- Колонада нічної обсерваторії -->
      ${flutedColumn(52, 74, 608, 72, "url(#abg-ecln-colL)", "#c4b5fd", "#ede9fe", 0.96)}
      ${flutedColumn(186, 126, 540, 52, "url(#abg-ecln-colL)", "#a78bfa", "#e0e7ff", 0.86)}
      ${flutedColumn(1476, 74, 608, 72, "url(#abg-ecln-colR)", "#c4b5fd", "#ede9fe", 0.96)}
      ${flutedColumn(1362, 126, 540, 52, "url(#abg-ecln-colR)", "#a78bfa", "#e0e7ff", 0.86)}
    </svg>`;
  }

  // =========================================================================
  // 9. ПАНТЕОН ТИТАНІВ — Золоті Чертоги Олімпу (мармур, хмари, промені)
  // =========================================================================
  function buildPantheon() {
    const cloudCluster = (cx, cy, s, op) => `<g transform="translate(${cx} ${cy}) scale(${s})" opacity="${op}">
      <ellipse cx="0" cy="24" rx="180" ry="52" fill="url(#abg-pan-cld)"/>
      <circle cx="-86" cy="4" r="56" fill="url(#abg-pan-cld)"/>
      <circle cx="-12" cy="-16" r="74" fill="url(#abg-pan-cld)"/>
      <circle cx="78" cy="2" r="58" fill="url(#abg-pan-cld)"/>
    </g>`;

    return `<svg class="ar-art pantheon-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="abg-pan-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1a0d03"/>
          <stop offset="32%" stop-color="#4e2d0b"/>
          <stop offset="64%" stop-color="#8a5415"/>
          <stop offset="100%" stop-color="#221104"/>
        </linearGradient>
        <radialGradient id="abg-pan-zenith" cx="50%" cy="22%" r="64%">
          <stop offset="0%" stop-color="#fffbeb" stop-opacity="0.72"/>
          <stop offset="32%" stop-color="#fde047" stop-opacity="0.38"/>
          <stop offset="68%" stop-color="#d97706" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#1c0d03" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="abg-pan-marbL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#3b230a"/>
          <stop offset="48%" stop-color="#a8844c"/>
          <stop offset="84%" stop-color="#f5e6c4"/>
          <stop offset="100%" stop-color="#fffbeb"/>
        </linearGradient>
        <linearGradient id="abg-pan-marbR" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stop-color="#3b230a"/>
          <stop offset="48%" stop-color="#a8844c"/>
          <stop offset="84%" stop-color="#f5e6c4"/>
          <stop offset="100%" stop-color="#fffbeb"/>
        </linearGradient>
        <linearGradient id="abg-pan-cld" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.58"/>
          <stop offset="55%" stop-color="#d97706" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#451a03" stop-opacity="0.1"/>
        </linearGradient>
        <linearGradient id="abg-pan-ray" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.26"/>
          <stop offset="100%" stop-color="#fde047" stop-opacity="0"/>
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#abg-pan-sky)"/>
      <rect width="1600" height="900" fill="url(#abg-pan-zenith)"/>

      <!-- Небесні промені слави Олімпу -->
      <polygon points="710,0 890,0 1160,760 440,760" fill="url(#abg-pan-ray)" opacity="0.72"/>
      <polygon points="520,0 640,0 320,760 110,760" fill="url(#abg-pan-ray)" opacity="0.52"/>
      <polygon points="960,0 1080,0 1490,760 1280,760" fill="url(#abg-pan-ray)" opacity="0.52"/>

      <!-- Величний далекий Парфенон Титанів над хмарами -->
      <g transform="translate(800 324)" opacity="0.82">
        <polygon points="-224,0 0,-78 224,0" fill="#5e3a12" stroke="#fde68a" stroke-width="2" stroke-opacity="0.78"/>
        <polygon points="-192,-6 0,-64 192,-6" fill="#3b2309" stroke="#f59e0b" stroke-width="1.2" stroke-opacity="0.56"/>
        <circle cx="0" cy="-30" r="14" fill="#fde047" opacity="0.76"/>
        <rect x="-214" y="0" width="428" height="14" fill="#7c4f1a" stroke="#fde68a" stroke-opacity="0.55"/>
        ${rep(9, i => `<rect x="${-194 + i * 47}" y="14" width="16" height="118" fill="url(#abg-pan-marbL)" opacity="0.88"/>`)}
        <rect x="-236" y="132" width="472" height="16" fill="#5a3710" stroke="#fde68a" stroke-opacity="0.55"/>
        <rect x="-252" y="148" width="504" height="16" fill="#3f2409"/>
      </g>

      <!-- Золоті хмарні масиви під Олімпом -->
      ${cloudCluster(210, 620, 1.35, 0.72)}
      ${cloudCluster(620, 670, 1.15, 0.54)}
      ${cloudCluster(980, 670, 1.15, 0.54)}
      ${cloudCluster(1390, 620, 1.35, 0.72)}

      <!-- Мармурові сходи й золотий парапет -->
      <path d="M0 900 L0 698 H1600 V900 Z" fill="#2c1706"/>
      <line x1="0" y1="698" x2="1600" y2="698" stroke="#fde047" stroke-opacity="0.72" stroke-width="2.4"/>
      ${greekMeander(20, 706, 39, 40, "#fde68a", 0.44)}

      <!-- Монументальні мармурові портики зліва та справа -->
      <polygon points="0,34 390,110 390,146 0,88" fill="#4f300d" stroke="#fde68a" stroke-opacity="0.62" stroke-width="1.6"/>
      <polygon points="1600,34 1210,110 1210,146 1600,88" fill="#4f300d" stroke="#fde68a" stroke-opacity="0.62" stroke-width="1.6"/>
      ${flutedColumn(48, 72, 634, 74, "url(#abg-pan-marbL)", "#fef08a", "#78350f", 0.96)}
      ${flutedColumn(174, 114, 588, 56, "url(#abg-pan-marbL)", "#fde047", "#78350f", 0.9)}
      ${flutedColumn(294, 154, 544, 42, "url(#abg-pan-marbL)", "#f59e0b", "#78350f", 0.74)}

      ${flutedColumn(1478, 72, 634, 74, "url(#abg-pan-marbR)", "#fef08a", "#78350f", 0.96)}
      ${flutedColumn(1370, 114, 588, 56, "url(#abg-pan-marbR)", "#fde047", "#78350f", 0.9)}
      ${flutedColumn(1264, 154, 544, 42, "url(#abg-pan-marbR)", "#f59e0b", "#78350f", 0.74)}

      <!-- Нижні хмари на передньому краї -->
      ${cloudCluster(130, 824, 1.2, 0.56)}
      ${cloudCluster(1470, 824, 1.2, 0.56)}
    </svg>`;
  }

  // =========================================================================
  // 10. АСТРАЛЬНИЙ ВИМІР — Сузір'я П'яти Рідкостей (космос, руїни, призми)
  // =========================================================================
  function buildAstral() {
    const stars = starField(128, 101, ["#ffffff", "#e0e7ff", "#34d399", "#38bdf8", "#c084fc", "#fb7185", "#fde047"], 10, 860, 0.7, 2.3);
    // 5 кристалів-призм п'яти рідкостей у небесній дузі
    const prisms = [
      { x: 248, y: 310, col: "#4ade80", dark: "#064e3b", s: 1.02 }, // Звичайна
      { x: 472, y: 176, col: "#38bdf8", dark: "#0c4a6e", s: 0.92 }, // Рідкісна
      { x: 800, y: 122, col: "#c084fc", dark: "#3b0764", s: 1.08 }, // Епічна
      { x: 1128, y: 176, col: "#fb7185", dark: "#4c0519", s: 0.92 }, // Міфічна
      { x: 1352, y: 310, col: "#fde047", dark: "#713f12", s: 1.02 }  // Легендарна
    ];
    const prismHtml = prisms.map((p, idx) => `<g transform="translate(${p.x} ${p.y}) scale(${p.s})">
      <circle cx="0" cy="0" r="76" fill="url(#abg-ast-pg${idx})"/>
      <polygon points="0,-46 24,0 0,46 -24,0" fill="${p.dark}" stroke="${p.col}" stroke-width="2"/>
      <polygon points="0,-46 24,0 0,6" fill="${p.col}" opacity="0.72"/>
      <polygon points="0,-46 -24,0 0,6" fill="#ffffff" opacity="0.48"/>
      <polygon points="0,6 24,0 0,46" fill="${p.col}" opacity="0.34"/>
      <circle cx="0" cy="0" r="3.4" fill="#ffffff"/>
    </g>`).join("");

    const prismGrads = prisms.map((p, idx) => `<radialGradient id="abg-ast-pg${idx}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${p.col}" stop-opacity="0.54"/>
      <stop offset="52%" stop-color="${p.col}" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="${p.col}" stop-opacity="0"/>
    </radialGradient>`).join("");

    const floatingRuin = (x, y, rot, s) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
      <polygon points="-58,0 58,0 44,24 -44,24" fill="#130d33" stroke="#a78bfa" stroke-opacity="0.46" stroke-width="1.3"/>
      <rect x="-40" y="-76" width="18" height="76" fill="#1a1244" stroke="#c4b5fd" stroke-opacity="0.42" stroke-width="1.1"/>
      <rect x="22" y="-58" width="18" height="58" fill="#1a1244" stroke="#c4b5fd" stroke-opacity="0.42" stroke-width="1.1"/>
      <polygon points="-48,-76 48,-76 36,-92 -36,-92" fill="#120c30" stroke="#818cf8" stroke-opacity="0.38" stroke-width="1"/>
      <polygon points="-38,24 38,24 14,68 -6,54" fill="#0b0720" stroke="#6366f1" stroke-opacity="0.34"/>
    </g>`;

    return `<svg class="ar-art astral-bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="abg-ast-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#050314"/>
          <stop offset="38%" stop-color="#140c3d"/>
          <stop offset="72%" stop-color="#221354"/>
          <stop offset="100%" stop-color="#060418"/>
        </linearGradient>
        <radialGradient id="abg-ast-neb1" cx="24%" cy="32%" r="44%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34"/>
          <stop offset="48%" stop-color="#6366f1" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#050314" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="abg-ast-neb2" cx="78%" cy="34%" r="46%">
          <stop offset="0%" stop-color="#e879f9" stop-opacity="0.34"/>
          <stop offset="50%" stop-color="#9333ea" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#050314" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="abg-ast-neb3" cx="50%" cy="78%" r="48%">
          <stop offset="0%" stop-color="#34d399" stop-opacity="0.24"/>
          <stop offset="54%" stop-color="#0ea5e9" stop-opacity="0.1"/>
          <stop offset="100%" stop-color="#050314" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="abg-ast-arc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#4ade80"/>
          <stop offset="25%" stop-color="#38bdf8"/>
          <stop offset="50%" stop-color="#c084fc"/>
          <stop offset="75%" stop-color="#fb7185"/>
          <stop offset="100%" stop-color="#fde047"/>
        </linearGradient>
        ${prismGrads}
      </defs>

      <rect width="1600" height="900" fill="url(#abg-ast-sky)"/>
      <rect width="1600" height="900" fill="url(#abg-ast-neb1)"/>
      <rect width="1600" height="900" fill="url(#abg-ast-neb2)"/>
      <rect width="1600" height="900" fill="url(#abg-ast-neb3)"/>
      ${stars}

      <!-- Космічна астролябія й дуга сузір'їв -->
      <g fill="none" stroke="url(#abg-ast-arc)">
        <circle cx="800" cy="460" r="460" stroke-width="1.6" stroke-opacity="0.36" stroke-dasharray="14 10"/>
        <circle cx="800" cy="460" r="392" stroke-width="1.2" stroke-opacity="0.28"/>
        <ellipse cx="800" cy="460" rx="640" ry="200" transform="rotate(-14 800 460)" stroke-width="1.4" stroke-opacity="0.28"/>
        <ellipse cx="800" cy="460" rx="640" ry="200" transform="rotate(14 800 460)" stroke-width="1.4" stroke-opacity="0.28"/>
        <!-- Лей-лінії між п'ятьма призмами -->
        <polyline points="248,310 472,176 800,122 1128,176 1352,310" stroke-width="1.8" stroke-opacity="0.54"/>
        <polyline points="120,600 248,310 310,690 472,176" stroke-width="1" stroke-opacity="0.24" stroke-dasharray="5 6"/>
        <polyline points="1480,600 1352,310 1290,690 1128,176" stroke-width="1" stroke-opacity="0.24" stroke-dasharray="5 6"/>
      </g>

      <!-- П'ять сяючих кристалів-призм рідкостей -->
      ${prismHtml}

      <!-- Ширяючі в невагомості уламки стародавнього Олімпу -->
      ${floatingRuin(178, 636, -12, 1.32)}
      ${floatingRuin(1422, 636, 12, 1.32)}
      ${floatingRuin(328, 766, 8, 0.78)}
      ${floatingRuin(1272, 766, -8, 0.78)}

      <!-- Сяючі уламки каменів на орбіті -->
      <g fill="#16103b" stroke="#c084fc" stroke-opacity="0.42" stroke-width="1.2">
        <polygon points="94,458 134,442 146,482 104,496"/>
        <polygon points="1506,458 1466,442 1454,482 1496,496"/>
        <polygon points="274,510 302,498 308,526 282,534"/>
        <polygon points="1326,510 1298,498 1292,526 1318,534"/>
      </g>
    </svg>`;
  }

  const BUILDERS = {
    classic: buildClassic,
    permafrost: buildPermafrost,
    forest: buildForest,
    swamp: buildSwamp,
    colosseum: buildColosseum,
    mirror: buildMirror,
    forge: buildForge,
    "eclipse-day": buildEclipseDay,
    "eclipse-night": buildEclipseNight,
    pantheon: buildPantheon,
    astral: buildAstral
  };

  const cache = Object.create(null);

  function getScene(id) {
    if (!BUILDERS[id]) return "";
    if (!cache[id]) cache[id] = BUILDERS[id]();
    return cache[id];
  }

  window.DCARD_ARENA_ART = { getScene };
})();
