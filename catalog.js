(() => {
  const scriptUrl = document.currentScript?.src || window.location.href;
  const rootUrl = new URL(".", scriptUrl);
  const asset = (path) => new URL(path, rootUrl).href;

  const rarities = {
    N: {
      label: "NORMAL", shortLabel: "N", score: 1, series: "KBG STANDARD CARD",
      foil: 0, isRare: false, revealMode: "quick",
    },
    SR: {
      label: "SUPER RARE", shortLabel: "SR", score: 2, series: "KBG SPECIAL REVEAL",
      foil: 0.16, isRare: true, revealMode: "quick",
    },
    UR: {
      label: "ULTRA RARE", shortLabel: "UR", score: 3, series: "KBG ULTRA WALKOUT",
      foil: 0.28, isRare: true, revealMode: "walkout",
    },
  };

  // 카드 id를 바꾸게 될 때 과거 보관함을 잃지 않도록 예전 id -> 현재 id를
  // 이곳에 기록합니다. 이미 배포한 id 자체는 가능한 한 바꾸지 않는 것이 좋습니다.
  const cardAliases = {};

  // 팩의 장수와 확률은 여기에서만 관리합니다. 화면 문구와 실제 추첨이
  // 같은 규칙을 읽기 때문에 새 팩을 추가하거나 장수를 바꿔도 어긋나지 않습니다.
  const packRules = {
    cardCount: 5,
    slots: [
      { count: 4, odds: { N: 0.78, SR: 0.21, UR: 0.01 } },
      { count: 1, odds: { SR: 0.85, UR: 0.15 } },
    ],
  };

  const cards = [
    {
      id: "kkolchogi", labKey: "kkolchogi", navLabel: "꼴초기", title: "꼴초기", name: "꼴초기", rarity: "SR",
      rarityLabel: "SUPER RARE", foil: "PRISM SMOKE", set: "KBG-01", code: "KBG-SR 002",
      image: asset("assets/optimized/kkolchogi-sr.webp"), alt: "꼴초기 SR 카드", theme: "sr",
      hints: ["연기 감지", "하루 두 갑", "니코틴 속성"], flavor: "개봉 구역에 정체불명의 연기가 감지됩니다.",
      accent: "#70eeff", accentRgb: "112, 238, 255", accent2: "#8a72ff",
    },
    {
      id: "evagyu", labKey: "evagyu", navLabel: "에바규", title: "에바규 EVA EX", name: "에바규 EVA EX", rarity: "UR",
      rarityLabel: "ULTRA RARE", foil: "GOLD EVA PRISM", set: "KBG-01", code: "KBG-UR 003",
      image: asset("assets/optimized/evagyu-eva-ex-ur.webp"), alt: "에바규 EVA EX UR 카드", theme: "ur",
      hints: ["EVA 동기화", "운지경보", "폭주 임박"], flavor: "싱크로율이 안전 기준을 돌파했습니다.",
      accent: "#b66cff", accentRgb: "182, 108, 255", accent2: "#73ff4a",
    },
    {
      id: "sikmulhyuk", labKey: "plant", navLabel: "식물혁", title: "식물혁", name: "식물혁", rarity: "SR",
      rarityLabel: "SUPER RARE", foil: "BOTANIC PRISM", set: "KBG-01", code: "KBG-SR 004",
      image: asset("assets/optimized/sikmulhyuk-sr.webp"), alt: "식물혁 SR 카드", theme: "plant",
      hints: ["소 키우기", "학원 다니기", "식물 속성"], flavor: "학원 시간표와 목장 신호가 동시에 포착됩니다.",
      accent: "#7dffb0", accentRgb: "125, 255, 176", accent2: "#3fd0ff",
    },
    {
      id: "daepohyuk", labKey: "cannon", navLabel: "대포혁", title: "대포혁 EX", name: "대포혁 EX", rarity: "UR",
      rarityLabel: "ULTRA RARE", foil: "MICRO GRAIN GOLD", set: "KBG-01", code: "KBG-UR 005",
      image: asset("assets/optimized/daepohyuk-ex-ur.webp"), alt: "대포혁 EX UR 카드", theme: "cannon", status: "UR TEXTURE ACTIVE",
      hints: ["도심 출격", "이륜차 감지", "초대형 포신"], flavor: "보유 장비가 입장 터널보다 큽니다.",
      accent: "#ffb13c", accentRgb: "255, 177, 60", accent2: "#ff532f",
    },
    {
      id: "hakjunsik", labKey: "hakjunsik", navLabel: "학준식", title: "학준식 EX", name: "학준식 EX", rarity: "UR",
      rarityLabel: "ULTRA RARE", foil: "SIGNATURE PRISM", set: "KBG-01", code: "KBG-UR 006",
      image: asset("assets/optimized/hakjunsik-ex-ur.webp"), alt: "학준식 EX UR 카드", theme: "signature", status: "UR SIGNATURE ACTIVE",
      hints: ["도배", "접촉사고", "엠랭 코드"], flavor: "정체불명의 코드가 입장 시스템을 장악합니다.",
      accent: "#f4cd55", accentRgb: "244, 205, 85", accent2: "#55e5ff",
    },
    {
      id: "nonghyup-trio", labKey: "trio", navLabel: "최농협", title: "최농협 트리오 EX", name: "최농협 트리오 EX", rarity: "SR",
      rarityLabel: "SUPER RARE", foil: "TRIPLE AURORA", set: "KBG-01", code: "KBG-SR 007",
      image: asset("assets/optimized/choi-nonghyup-trio-ex-sr.webp"), alt: "최농협 트리오 EX SR 카드", theme: "trio", status: "SR TRIPLE ACTIVE",
      hints: ["3인 조합", "트리오 대공습", "절대 방어"], flavor: "한 장인데 세 명이 입장하고 있습니다.",
      accent: "#a6ff65", accentRgb: "166, 255, 101", accent2: "#5de9ff",
    },
    {
      id: "daenohyuk", labKey: "daenohyuk", navLabel: "돼노혁", title: "돼노혁", name: "돼노혁", rarity: "N",
      rarityLabel: "NORMAL", foil: "NONE / MATTE", set: "KBG-01", code: "KBG-N 008",
      image: asset("assets/optimized/daenohyuk-n.webp"), alt: "돼노혁 N 카드", theme: "normal", status: "N MATTE ACTIVE",
      hints: ["습도 99%", "똥싸기", "폭주하는 땀"], flavor: "현장 습도가 비정상적으로 상승합니다.",
      accent: "#edf1f7", accentRgb: "237, 241, 247", accent2: "#8893a3",
    },
    {
      id: "brainjingu", labKey: "brainjingu", navLabel: "뇌진구", title: "뇌진구 EX", name: "뇌진구 EX", rarity: "UR",
      rarityLabel: "ULTRA RARE", foil: "SMOOTH PEARL GLASS", set: "KBG-01", code: "KBG-UR 009",
      image: asset("assets/optimized/brainjingu-ex-ur.webp"), alt: "뇌진구 EX UR 카드", theme: "smooth", status: "UR GLASS ACTIVE",
      hints: ["하극상", "무지개 모자", "대나무헬리콥터"], flavor: "프로펠러 없이도 이륙 준비가 완료됐습니다.",
      accent: "#5cf3ff", accentRgb: "92, 243, 255", accent2: "#ff54d8",
    },
    {
      id: "bulbogyu", labKey: "bulbogyu", navLabel: "불보규", title: "불보규 EX", name: "불보규 EX", rarity: "SR",
      rarityLabel: "SUPER RARE", foil: "INFERNO HOLO", set: "KBG-01", code: "KBG-SR 010",
      image: asset("assets/optimized/bulbogyu-ex-sr.webp"), alt: "불보규 EX SR 카드", theme: "fire", status: "SR INFERNO ACTIVE",
      hints: ["화염 반응", "불꽃 찌르기", "화상 부스터"], flavor: "터널 온도가 위험 수준까지 상승합니다.",
      accent: "#ff9442", accentRgb: "255, 148, 66", accent2: "#ff3c1f",
    },
    {
      id: "mega-phantom", labKey: "megaphantom", navLabel: "메가팬텀", title: "메가팬텀 EX", name: "메가팬텀 EX", rarity: "UR",
      rarityLabel: "ULTRA RARE", foil: "VOID AMETHYST", set: "KBG-01", code: "KBG-UR 011",
      image: asset("assets/optimized/mega-phantom-ex-ur.webp"), alt: "메가팬텀 EX UR 카드", theme: "void", status: "UR VOID ACTIVE",
      hints: ["어둠 속성", "그림자 숨기기", "제3의 눈"], flavor: "보이드 신호가 현실을 침식하기 시작합니다.",
      accent: "#b266ff", accentRgb: "178, 102, 255", accent2: "#ff4ed8",
    },
    {
      id: "inferno-hakmin", labKey: "infernohakmin", navLabel: "인페르노 X", title: "이학민 인페르노 X", name: "이학민 인페르노 X", rarity: "N",
      rarityLabel: "NORMAL", foil: "NONE / MATTE", set: "KBG-01", code: "KBG-N 012",
      image: asset("assets/optimized/leehakmin-inferno-x-n.webp"), alt: "이학민 인페르노 X N 카드", theme: "normal", status: "N MATTE ACTIVE",
      hints: ["패스트푸드형", "감자튀김", "인페르노 X"], flavor: "평범한 척하지만 열량은 평범하지 않습니다.",
      accent: "#f1f2ed", accentRgb: "241, 242, 237", accent2: "#a4a79e",
    },
    {
      id: "yoohyun", labKey: "yoohyun", navLabel: "유우현", title: "섭식의 지배자 유우현 EX", name: "섭식의 지배자 유우현 EX", rarity: "UR",
      rarityLabel: "ULTRA RARE", foil: "DEVOURER PRISM", set: "KBG-01", code: "KBG-UR 013",
      image: asset("assets/optimized/yoohyun-devourer-ex-ur.webp"), alt: "섭식의 지배자 유우현 EX UR 카드", theme: "devour", status: "UR DEVOUR ACTIVE",
      hints: ["특별형", "이보규 섭취", "식인종의 진노"], flavor: "입장 전 간식이 한 명 부족합니다.",
      accent: "#ffab4d", accentRgb: "255, 171, 77", accent2: "#ff4e55",
    },
    {
      id: "mega-minjisung", labKey: "minjisung", navLabel: "민지성", title: "메가 민지성 EX", name: "메가 민지성 EX", rarity: "UR",
      rarityLabel: "ULTRA RARE", foil: "24K GOLD FLASH", set: "KBG-01", code: "KBG-UR 014",
      image: asset("assets/optimized/mega-minjisung-ex-ur.webp"), alt: "메가 민지성 EX UR 카드", theme: "gold24", status: "UR 24K ACTIVE",
      hints: ["2진화", "천사 날개", "24K 황금 신호"], flavor: "순도 측정기가 한계를 초과했습니다.",
      accent: "#ffd65a", accentRgb: "255, 214, 90", accent2: "#ff8c22",
    },
    {
      id: "yangjinsu", labKey: "yangjinsu", navLabel: "양진수", title: "리즈 양진수 EX", name: "리즈 양진수 EX", rarity: "SR",
      rarityLabel: "SUPER RARE", foil: "STAGE LIGHT PRISM", set: "KBG-01", code: "KBG-SR 015",
      image: asset("assets/optimized/liz-yangjinsu-ex-sr.webp"), alt: "리즈 양진수 EX SR 카드", theme: "stage", status: "SR STAGE ACTIVE",
      hints: ["무대형", "팝핀 플래시", "글로벌 비트"], flavor: "관절과 조명이 동시에 예열되고 있습니다.",
      accent: "#6ee9ff", accentRgb: "110, 233, 255", accent2: "#e26aff",
    },
    {
      id: "mega-leehyunggyu", labKey: "leehyunggyu", navLabel: "이형규", title: "메갈 이형규 EX", name: "메갈 이형규 EX", rarity: "UR",
      rarityLabel: "ULTRA RARE", foil: "ROYAL GOLD STARBURST", set: "KBG-01", code: "KBG-UR 016",
      image: asset("assets/optimized/mega-leehyunggyu-ex-ur.webp"), alt: "메갈 이형규 EX UR 카드", theme: "royalgold", status: "UR CROWN ACTIVE",
      hints: ["평등의 수호자", "임금 격차 시정", "황금 메가진화"], flavor: "평등한 황금빛이 터널 전체를 덮습니다.",
      accent: "#ffe16b", accentRgb: "255, 225, 107", accent2: "#d79a13",
    },
  ];

  const packs = [
    {
      id: "kimbogi", name: "김보기 올스타", titleLines: ["김보기", "올스타"], series: "KBG ORIGINAL SERIES",
      description: "지금까지 만든 친구 카드가 전부 출격하는 기본 컬렉션 팩.", featured: "전체 친구 픽업",
      featuredCopy: "N · SR · UR {count}종 수록", micro: "KIMBOGI COLLECTION", label: "KIMBOGI COLLECTION",
      mark: "KBG", tagline: "WHO'S NEXT?", launch: "김보기 팩 열기", artwork: asset("assets/thumbs/kkolchogi-sr.webp"),
      accent: "#bb70ff", accentRgb: "187, 112, 255", accent2: "#5de8ff", poolMode: "global", pools: {}, rules: packRules,
    },
    {
      id: "hyuk", name: "혁 생태계", titleLines: ["혁", "생태계"], series: "HYUK EVOLUTION SERIES",
      description: "돼노혁에서 식물혁을 지나 대포혁까지. 진화 방향이 전혀 예측되지 않는 픽업 팩.", featured: "대포혁 EX 출격",
      featuredCopy: "혁 계열 카드 {count}종 집중", micro: "HYUK LIFE CYCLE", label: "HYUK LIFE CYCLE",
      mark: "HYK", tagline: "EVOLUTION!", launch: "혁 팩 열기", artwork: asset("assets/thumbs/daepohyuk-ex-ur.webp"),
      accent: "#ff9a3c", accentRgb: "255, 154, 60", accent2: "#a7ff4d", poolMode: "exclusive", pools: { N: ["daenohyuk"], SR: ["sikmulhyuk"], UR: ["daepohyuk"] }, rules: packRules,
    },
    {
      id: "hyunggyu", name: "이형규 파일", titleLines: ["이형규", "파일"], series: "GYU MEGA ARCHIVE",
      description: "일반 슬롯은 올스타 카드로 채우고, UR 슬롯에서 에바규와 메갈 이형규만 집중 추적하는 황금 픽업 팩.", featured: "메갈 이형규 EX",
      featuredCopy: "형규 계열 UR {count}종 집중", micro: "EVA // GYU ARCHIVE", label: "EVA // GYU ARCHIVE",
      mark: "GYU", tagline: "MEGA FILE", launch: "이형규 팩 열기", artwork: asset("assets/thumbs/mega-leehyunggyu-ex-ur.webp"),
      accent: "#ffe06b", accentRgb: "255, 224, 107", accent2: "#9b64ff", poolMode: "curated", pools: { UR: ["evagyu", "mega-leehyunggyu"] }, rules: packRules,
    },
    {
      id: "void", name: "보이드 시그널", titleLines: ["보이드", "시그널"], series: "KBG ANOMALY SERIES",
      description: "일반 슬롯은 올스타 카드로 채우고, UR 슬롯에서 어둠 속성 카드만 집중 추적하는 위험 픽업 팩.", featured: "메가팬텀 EX",
      featuredCopy: "어둠 계열 UR {count}종 집중", micro: "VOID SIGNAL ARCHIVE", label: "VOID SIGNAL ARCHIVE",
      mark: "VØD", tagline: "DO NOT OPEN", launch: "보이드 팩 열기", artwork: asset("assets/thumbs/mega-phantom-ex-ur.webp"),
      accent: "#d257ff", accentRgb: "210, 87, 255", accent2: "#ff3f9f", poolMode: "curated", pools: { UR: ["mega-phantom", "brainjingu"] }, rules: packRules,
    },
  ];

  function validateCatalog(candidate = {}) {
    const candidateRarities = candidate.rarities ?? rarities;
    const candidateCards = candidate.cards ?? cards;
    const candidatePacks = candidate.packs ?? packs;
    const candidateAliases = candidate.cardAliases ?? cardAliases;
    const errors = [];
    const cardIds = new Set();
    const labKeys = new Set();
    const packIds = new Set();
    const rarityScores = new Set();
    const unsafeText = (value) => typeof value !== "string" || /[<>]/.test(value);
    const validRgb = (value) => {
      if (typeof value !== "string" || !/^\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*$/.test(value)) return false;
      return value.split(",").every((channel) => Number(channel.trim()) >= 0 && Number(channel.trim()) <= 255);
    };
    const unsafeUrl = (value) => {
      try {
        const parsed = new URL(value, rootUrl);
        if (rootUrl.protocol === "file:") return !["http:", "https:", "file:"].includes(parsed.protocol);
        if (parsed.protocol === "https:") return false;
        const localHost = ["localhost", "127.0.0.1", "[::1]"].includes(rootUrl.hostname);
        return !(localHost && parsed.protocol === "http:");
      } catch { return true; }
    };

    if (!candidateRarities || typeof candidateRarities !== "object" || !Object.keys(candidateRarities).length) {
      errors.push("rarities: 등급이 한 개 이상 필요합니다.");
    }
    Object.entries(candidateRarities || {}).forEach(([id, rarity]) => {
      const at = `rarities.${id || "(없음)"}`;
      if (!/^[A-Z0-9-]+$/.test(id)) errors.push(`${at}: 영문 대문자, 숫자, 하이픈만 사용할 수 있습니다.`);
      if (!rarity || typeof rarity !== "object") {
        errors.push(`${at}: 등급 설정 객체가 필요합니다.`);
        return;
      }
      ["label", "shortLabel", "series", "revealMode"].forEach((field) => {
        if (typeof rarity[field] !== "string" || !rarity[field].trim() || unsafeText(rarity[field])) {
          errors.push(`${at}.${field}: 안전한 텍스트 값이 필요합니다.`);
        }
      });
      if (!Number.isFinite(rarity.score) || rarity.score < 0 || rarityScores.has(rarity.score)) {
        errors.push(`${at}.score: 중복되지 않는 0 이상의 숫자여야 합니다.`);
      }
      rarityScores.add(rarity.score);
      if (!Number.isFinite(rarity.foil) || rarity.foil < 0 || rarity.foil > 1) errors.push(`${at}.foil: 0 이상 1 이하의 숫자여야 합니다.`);
      if (typeof rarity.isRare !== "boolean") errors.push(`${at}.isRare: true 또는 false여야 합니다.`);
      if (rarity.revealMode && !/^[a-z0-9-]+$/.test(rarity.revealMode)) errors.push(`${at}.revealMode: 안전한 모드 이름이 아닙니다.`);
    });
    if (!Array.isArray(candidateCards) || !candidateCards.length) errors.push("cards: 카드가 한 장 이상 필요합니다.");
    if (!Array.isArray(candidatePacks) || !candidatePacks.length) errors.push("packs: 팩이 한 개 이상 필요합니다.");

    (candidateCards || []).forEach((card, index) => {
      const at = `cards[${index}]`;
      if (!card.id || cardIds.has(card.id)) errors.push(`${at}: id가 없거나 중복되었습니다.`);
      if (!card.labKey || labKeys.has(card.labKey)) errors.push(`${at}: labKey가 없거나 중복되었습니다.`);
      if (card.id && !/^[a-z0-9-]+$/.test(card.id)) errors.push(`${at}.id: 영문 소문자, 숫자, 하이픈만 사용할 수 있습니다.`);
      if (card.labKey && !/^[a-z0-9-]+$/.test(card.labKey)) errors.push(`${at}.labKey: 영문 소문자, 숫자, 하이픈만 사용할 수 있습니다.`);
      if (!candidateRarities?.[card.rarity]) errors.push(`${at}: 알 수 없는 등급 ${card.rarity || "(없음)"}`);
      if (!card.name || !card.image || !card.theme || !card.accent || !card.accentRgb || !card.accent2) errors.push(`${at}: name, image, theme, accent, accentRgb, accent2는 필수입니다.`);
      ["name", "title", "navLabel", "alt", "flavor", "foil", "set", "code", "status"].forEach((field) => {
        if (card[field] != null && unsafeText(card[field])) errors.push(`${at}.${field}: HTML 문자를 사용할 수 없습니다.`);
      });
      if (unsafeUrl(card.image)) errors.push(`${at}.image: http(s) 이미지 URL이어야 합니다.`);
      if (card.theme && !/^[a-z0-9-]+$/.test(card.theme)) errors.push(`${at}.theme: 안전한 테마 이름이 아닙니다.`);
      if (card.accent && !/^#[0-9a-f]{6}$/i.test(card.accent)) errors.push(`${at}.accent: #RRGGBB 색상이어야 합니다.`);
      if (card.accent2 && !/^#[0-9a-f]{6}$/i.test(card.accent2)) errors.push(`${at}.accent2: #RRGGBB 색상이어야 합니다.`);
      if (card.accentRgb && !validRgb(card.accentRgb)) errors.push(`${at}.accentRgb: 각 채널이 0~255인 R, G, B 형식이어야 합니다.`);
      if (candidateRarities?.[card.rarity] && card.rarityLabel !== candidateRarities[card.rarity].label) errors.push(`${at}: rarityLabel이 등급 레지스트리와 다릅니다.`);
      if (!Array.isArray(card.hints) || card.hints.length < 3) errors.push(`${at}: 힌트가 3개 이상 필요합니다.`);
      if (Array.isArray(card.hints) && card.hints.some(unsafeText)) errors.push(`${at}.hints: HTML 문자를 사용할 수 없습니다.`);
      cardIds.add(card.id);
      labKeys.add(card.labKey);
    });

    Object.entries(candidateAliases || {}).forEach(([oldId, currentId]) => {
      if (!oldId || oldId === currentId || !cardIds.has(currentId)) errors.push(`cardAliases.${oldId || "(없음)"}: 현재 카드 id가 올바르지 않습니다.`);
      if (cardIds.has(oldId)) errors.push(`cardAliases.${oldId}: 현재 카드 id와 충돌합니다.`);
    });

    (candidatePacks || []).forEach((pack, index) => {
      const at = `packs[${index}]`;
      if (!pack.id || packIds.has(pack.id)) errors.push(`${at}: id가 없거나 중복되었습니다.`);
      if (pack.id && !/^[a-z0-9-]+$/.test(pack.id)) errors.push(`${at}.id: 영문 소문자, 숫자, 하이픈만 사용할 수 있습니다.`);
      packIds.add(pack.id);
      const requiredText = ["name", "series", "description", "featured", "featuredCopy", "micro", "label", "mark", "tagline", "launch", "artwork", "accent", "accentRgb", "accent2"];
      requiredText.forEach((field) => {
        if (typeof pack[field] !== "string" || !pack[field].trim()) errors.push(`${at}.${field}: 값이 필요합니다.`);
        else if (unsafeText(pack[field])) errors.push(`${at}.${field}: HTML 문자를 사용할 수 없습니다.`);
      });
      if (!Array.isArray(pack.titleLines) || !pack.titleLines.length || pack.titleLines.some((line) => typeof line !== "string" || !line.trim())) {
        errors.push(`${at}.titleLines: 한 줄 이상의 제목이 필요합니다.`);
      }
      if (Array.isArray(pack.titleLines) && pack.titleLines.some(unsafeText)) errors.push(`${at}.titleLines: HTML 문자를 사용할 수 없습니다.`);
      if (pack.artwork && unsafeUrl(pack.artwork)) errors.push(`${at}.artwork: http(s) 이미지 URL이어야 합니다.`);
      if (pack.accent && !/^#[0-9a-f]{6}$/i.test(pack.accent)) errors.push(`${at}.accent: #RRGGBB 색상이어야 합니다.`);
      if (pack.accent2 && !/^#[0-9a-f]{6}$/i.test(pack.accent2)) errors.push(`${at}.accent2: #RRGGBB 색상이어야 합니다.`);
      if (pack.accentRgb && !validRgb(pack.accentRgb)) errors.push(`${at}.accentRgb: 각 채널이 0~255인 R, G, B 형식이어야 합니다.`);
      if (!['global', 'curated', 'exclusive'].includes(pack.poolMode)) errors.push(`${at}.poolMode: global, curated, exclusive 중 하나여야 합니다.`);
      if (pack.pools != null && (typeof pack.pools !== "object" || Array.isArray(pack.pools))) errors.push(`${at}.pools: 객체여야 합니다.`);
      Object.entries(pack.pools || {}).forEach(([rarity, ids]) => {
        if (!candidateRarities?.[rarity] || !Array.isArray(ids)) errors.push(`${at}.pools.${rarity}: 잘못된 등급 풀입니다.`);
        if (Array.isArray(ids) && new Set(ids).size !== ids.length) errors.push(`${at}.pools.${rarity}: 카드 id가 중복되었습니다.`);
        (ids || []).forEach((id) => {
          const card = (candidateCards || []).find((item) => item.id === id);
          if (!card) errors.push(`${at}.pools.${rarity}: 존재하지 않는 카드 ${id}`);
          else if (card.rarity !== rarity) errors.push(`${at}.pools.${rarity}: ${id}의 실제 등급은 ${card.rarity}입니다.`);
        });
      });

      const rules = pack.rules || packRules;
      const slotCount = (rules.slots || []).reduce((sum, slot) => sum + Number(slot.count || 0), 0);
      if (!Number.isInteger(rules.cardCount) || rules.cardCount < 1) errors.push(`${at}.rules.cardCount: 1 이상의 정수여야 합니다.`);
      if (!Array.isArray(rules.slots) || !rules.slots.length) errors.push(`${at}.rules.slots: 슬롯 규칙이 한 개 이상 필요합니다.`);
      if (slotCount !== rules.cardCount) errors.push(`${at}: 슬롯 합계(${slotCount})와 cardCount(${rules.cardCount})가 다릅니다.`);
      (rules.slots || []).forEach((slot, slotIndex) => {
        if (!Number.isInteger(slot.count) || slot.count < 1) errors.push(`${at}.rules.slots[${slotIndex}].count: 1 이상의 정수여야 합니다.`);
        const oddsTotal = Object.values(slot.odds || {}).reduce((sum, value) => sum + Number(value || 0), 0);
        if (!Number.isFinite(oddsTotal) || Math.abs(oddsTotal - 1) > 0.0001) errors.push(`${at}.rules.slots[${slotIndex}]: 확률 합계가 1이 아닙니다.`);
        Object.entries(slot.odds || {}).forEach(([rarity, chance]) => {
          if (!candidateRarities?.[rarity]) errors.push(`${at}.rules.slots[${slotIndex}]: 알 수 없는 등급 ${rarity}`);
          if (!Number.isFinite(chance) || chance <= 0 || chance > 1) errors.push(`${at}.rules.slots[${slotIndex}].odds.${rarity}: 0보다 크고 1 이하인 숫자여야 합니다.`);
          const configured = Array.isArray(pack.pools?.[rarity]) ? pack.pools[rarity] : [];
          const globalCount = (candidateCards || []).filter((card) => card.rarity === rarity).length;
          const eligibleCount = configured.length || (pack.poolMode === "exclusive" ? 0 : globalCount);
          if (!eligibleCount) errors.push(`${at}.rules.slots[${slotIndex}]: ${rarity} 등급에서 뽑을 카드가 없습니다.`);
        });
      });
    });

    return { valid: errors.length === 0, errors };
  }

  function packByReference(reference) {
    return typeof reference === "string" ? packs.find((pack) => pack.id === reference) : reference;
  }

  function eligibleCards(reference, rarity) {
    const pack = packByReference(reference);
    const globalPool = cards.filter((card) => card.rarity === rarity);
    if (!pack || pack.poolMode === "global") return globalPool;
    const configured = Array.isArray(pack.pools?.[rarity]) ? pack.pools[rarity] : [];
    if (configured.length) return configured.map((id) => cards.find((card) => card.id === id)).filter(Boolean);
    return pack.poolMode === "exclusive" ? [] : globalPool;
  }

  function weightedRarity(odds, rng = Math.random) {
    const roll = Math.min(0.999999999, Math.max(0, Number(rng()) || 0));
    let cursor = 0;
    for (const [rarity, chance] of Object.entries(odds)) {
      cursor += chance;
      if (roll < cursor) return rarity;
    }
    return Object.keys(odds).at(-1);
  }

  function drawCard(reference, rarity, rng = Math.random) {
    const pool = eligibleCards(reference, rarity);
    if (!pool.length) throw new Error(`No eligible ${rarity} card in pack ${packByReference(reference)?.id || "(unknown)"}`);
    const roll = Math.min(0.999999999, Math.max(0, Number(rng()) || 0));
    return pool[Math.floor(roll * pool.length)];
  }

  function drawPack(reference, rng = Math.random) {
    const pack = packByReference(reference);
    if (!pack) throw new Error("Unknown pack");
    const rules = pack.rules || packRules;
    return rules.slots.flatMap((slot) => Array.from({ length: slot.count }, () => {
      const rarity = weightedRarity(slot.odds, rng);
      return drawCard(pack, rarity, rng);
    }));
  }

  function deepFreeze(value) {
    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
    Object.values(value).forEach(deepFreeze);
    return Object.freeze(value);
  }

  function showFailure() {
    if (document.querySelector("#kbgCatalogFailure")) return;
    const panel = document.createElement("main");
    const kicker = document.createElement("small");
    const title = document.createElement("h1");
    const copy = document.createElement("p");
    const reload = document.createElement("button");
    panel.id = "kbgCatalogFailure";
    panel.setAttribute("role", "alert");
    panel.style.cssText = "box-sizing:border-box;display:grid;place-content:center;gap:14px;min-height:100dvh;padding:32px;color:#f5f7fb;background:#050608;font-family:system-ui,sans-serif;text-align:center";
    kicker.textContent = "KBG SYSTEM CHECK";
    kicker.style.cssText = "color:#8cecff;font-weight:800;letter-spacing:.16em";
    title.textContent = "카드 데이터를 점검하고 있습니다";
    title.style.cssText = "margin:0;font-size:clamp(28px,7vw,54px)";
    copy.textContent = "새 카드나 팩 설정에 오류가 있어 안전하게 화면을 중단했습니다. 잠시 후 다시 시도해 주세요.";
    copy.style.cssText = "max-width:540px;margin:0 auto;color:#aeb5c2;line-height:1.7";
    reload.type = "button";
    reload.textContent = "다시 불러오기";
    reload.style.cssText = "justify-self:center;padding:12px 20px;border:1px solid #8cecff;color:#fff;background:#10151b;font-weight:800;cursor:pointer";
    reload.addEventListener("click", () => window.location.reload());
    panel.append(kicker, title, copy, reload);
    document.body.replaceChildren(panel);
  }

  const diagnostics = validateCatalog();
  if (!diagnostics.valid) console.error("KBG catalog validation failed", diagnostics.errors);
  const engine = { eligibleCards, weightedRarity, drawCard, drawPack };
  window.KBG_CATALOG = deepFreeze({
    version: 4, rarities, packRules, cardAliases, cards, packs, diagnostics, validate: validateCatalog, engine, showFailure,
  });
})();
