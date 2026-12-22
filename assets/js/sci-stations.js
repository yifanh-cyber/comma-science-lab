/* =========================================================
   逗點 AI 自然科學競技場 — 站點總表
   COMMA SCIENCE ARENA / stations

   全站唯一的站點真相來源：路網、車票、勳章、錯題、統計都讀這一份。
   站碼不再由陣列順序推出來 —— 以前 metro.js 用 index 算 G01、B08，
   只要有人在中間插一站，所有舊車票的站碼就會對不上。

   fresh:true 是這次擴站新增的 45 站；舊 40 站的 id 與 code 一個字都沒動。
   kp 是對應的知識點 ID，用來追「這一站到底涵蓋了課綱哪幾條」。
   art 是浮島圖檔名：每個新站都使用自己的浮島。

   這支檔案由 /tmp/rail85/gen-stations.py 從 _ref/54-國中自然知識點 產生。
   _ref 不進版控，所以瀏覽器端只讀這一份，不讀 _ref。
   ========================================================= */
(function (global) {
  'use strict';

  const LINES = {
    bio:   { key: 'bio',   name: '生物線', prefix: 'G', train: '翠羽森光號' },
    phy:   { key: 'phy',   name: '理化線', prefix: 'B', train: '電弧飛梭號' },
    earth: { key: 'earth', name: '地科線', prefix: 'O', train: '熔岩探勘號' }
  };

  const SECTIONS = [
    { key: "bio-core", name: "細胞與能量", lane: "bio", codes: ["G01", "G02", "G03", "G04"] },
    { key: "bio-body", name: "人體與運輸", lane: "bio", codes: ["G05", "G06", "G07", "G08"] },
    { key: "bio-life", name: "遺傳與生態", lane: "bio", codes: ["G09", "G10", "G11", "G12"] },
    { key: "bio-skill", name: "素養與實驗", lane: "bio", codes: ["G13", "G14"] },
    { key: "bio-meta", name: "代謝與恆定", lane: "bio", codes: ["G15", "G16", "G17", "G18"] },
    { key: "bio-apply", name: "應用與永續", lane: "bio", codes: ["G19", "G20", "G21"] },
    { key: "phy-calc", name: "物質與計算", lane: "phy", codes: ["B01", "B02", "B03"] },
    { key: "phy-move", name: "運動與能量", lane: "phy", codes: ["B04", "B05", "B06"] },
    { key: "phy-elec0", name: "壓力與電路", lane: "phy", codes: ["B07", "B08", "B09", "B10"] },
    { key: "phy-skill", name: "素養與實驗", lane: "phy", codes: ["B11", "B12"] },
    { key: "phy-wave", name: "測量・波・光", lane: "phy", codes: ["B13", "B14", "B15", "B16"] },
    { key: "phy-heat", name: "熱與力", lane: "phy", codes: ["B17", "B18", "B19", "B20", "B21", "B22"] },
    { key: "phy-work", name: "能量與機械", lane: "phy", codes: ["B23", "B24"] },
    { key: "phy-em", name: "電與磁", lane: "phy", codes: ["B25", "B26", "B27", "B28"] },
    { key: "chem-mat", name: "物質與分離", lane: "phy", codes: ["B29", "B30", "B31", "B32", "B33"] },
    { key: "chem-rxn", name: "反應與計量", lane: "phy", codes: ["B34", "B35", "B36", "B37"] },
    { key: "chem-aq", name: "水溶液", lane: "phy", codes: ["B38", "B39", "B40"] },
    { key: "chem-echem", name: "有機與電化學", lane: "phy", codes: ["B41", "B42", "B43"] },
    { key: "phy-cross", name: "能源與證據", lane: "phy", codes: ["B44", "B45"] },
    { key: "ea-ground", name: "地球與岩石", lane: "earth", codes: ["O01", "O02", "O03", "O04"] },
    { key: "ea-sky", name: "大氣與海洋", lane: "earth", codes: ["O05", "O06", "O07", "O08"] },
    { key: "ea-space", name: "天文", lane: "earth", codes: ["O09", "O10", "O11", "O12"] },
    { key: "ea-skill", name: "素養與實驗", lane: "earth", codes: ["O13", "O14"] },
    { key: "ea-water", name: "水與地層", lane: "earth", codes: ["O15", "O16", "O17"] },
    { key: "ea-cross", name: "尺度與氣候", lane: "earth", codes: ["O18", "O19"] },
  ];

  /* 站點。欄位順序固定，方便 diff。 */
  const LIST = [
    /* 生物線 · 細胞與能量 */
    { id: "bio-cell", code: "G01", name: "細胞與顯微鏡", lane: "bio", section: "bio-core", subject: "生物", kp: ["BIO-001", "BIO-002", "BIO-003", "BIO-004", "BIO-005", "BIO-006", "BIO-007", "BIO-008", "BIO-009", "BIO-010", "BIO-011", "BIO-012", "BIO-013", "CROSS-004", "CROSS-008"] },
    { id: "bio-diffuse", code: "G02", name: "擴散與滲透", lane: "bio", section: "bio-core", subject: "生物", kp: ["BIO-014", "BIO-015", "BIO-016", "BIO-017"] },
    { id: "bio-photo", code: "G03", name: "光合作用", lane: "bio", section: "bio-core", subject: "生物", kp: ["BIO-026", "BIO-027", "BIO-029", "CROSS-007"] },
    { id: "bio-resp", code: "G04", name: "呼吸作用", lane: "bio", section: "bio-core", subject: "生物", kp: ["BIO-030", "BIO-031", "BIO-032", "BIO-051"] },
    /* 生物線 · 人體與運輸 */
    { id: "bio-transport", code: "G05", name: "植物的運輸", lane: "bio", section: "bio-body", subject: "生物", kp: ["BIO-038", "BIO-039", "BIO-040", "BIO-041", "BIO-042"] },
    { id: "bio-digest", code: "G06", name: "消化與吸收", lane: "bio", section: "bio-body", subject: "生物", kp: ["BIO-019", "BIO-020", "BIO-033", "BIO-034", "BIO-035", "BIO-036", "BIO-037"] },
    { id: "bio-circ", code: "G07", name: "循環與呼吸", lane: "bio", section: "bio-body", subject: "生物", kp: ["BIO-044", "BIO-045", "BIO-046", "BIO-047", "BIO-048", "BIO-049", "BIO-050", "BIO-069"] },
    { id: "bio-nerve", code: "G08", name: "神經與激素", lane: "bio", section: "bio-body", subject: "生物", kp: ["BIO-055", "BIO-056", "BIO-057", "BIO-059", "BIO-060", "BIO-061"] },
    /* 生物線 · 遺傳與生態 */
    { id: "bio-repro", code: "G09", name: "細胞分裂與生殖", lane: "bio", section: "bio-life", subject: "生物", kp: ["BIO-070", "BIO-071", "BIO-072", "BIO-073", "BIO-074", "BIO-075", "BIO-076", "BIO-077", "BIO-078", "BIO-079", "BIO-080", "BIO-081", "BIO-082", "BIO-083"] },
    { id: "bio-gene", code: "G10", name: "遺傳", lane: "bio", section: "bio-life", subject: "生物", kp: ["BIO-084", "BIO-085", "BIO-086", "BIO-087", "BIO-088", "BIO-089", "BIO-090", "BIO-091", "BIO-092", "BIO-093"] },
    { id: "bio-evo", code: "G11", name: "演化與分類", lane: "bio", section: "bio-life", subject: "生物", kp: ["BIO-097", "BIO-098", "BIO-099", "BIO-100", "BIO-101", "BIO-102", "BIO-103", "BIO-104", "BIO-105", "BIO-106", "BIO-107", "BIO-108"] },
    { id: "bio-eco", code: "G12", name: "生態系與能量流動", lane: "bio", section: "bio-life", subject: "生物", kp: ["BIO-112", "BIO-113", "BIO-114", "BIO-116", "BIO-118", "BIO-119", "BIO-120", "BIO-121", "BIO-122", "BIO-123", "BIO-124", "BIO-131", "BIO-134", "CROSS-009", "CROSS-030", "CROSS-043", "CROSS-044"] },
    /* 生物線 · 素養與實驗 */
    { id: "bio-lit", code: "G13", name: "生活與時事", lane: "bio", section: "bio-skill", subject: "生物", kp: ["BIO-129", "BIO-130", "BIO-132", "BIO-135", "BIO-137", "CROSS-010", "CROSS-036"] },
    { id: "bio-exp", code: "G14", name: "實驗與設計", lane: "bio", section: "bio-skill", subject: "生物", kp: ["BIO-018", "BIO-021", "BIO-025", "BIO-028", "BIO-043", "BIO-058", "BIO-115", "BIO-117", "BIO-133", "BIO-136", "CROSS-003"] },
    /* 理化線 · 物質與計算 */
    { id: "ph-density", code: "B01", name: "密度", lane: "phy", section: "phy-calc", subject: "物理", kp: ["PHYS-008", "PHYS-009", "PHYS-010", "CHEM-007"] },
    { id: "ph-conc", code: "B02", name: "濃度", lane: "phy", section: "phy-calc", subject: "化學", kp: ["CHEM-015", "CHEM-016", "CHEM-017", "CHEM-018", "CHEM-019", "CHEM-020"] },
    { id: "ph-dilute", code: "B03", name: "稀釋", lane: "phy", section: "phy-calc", subject: "化學", kp: ["CHEM-021", "CHEM-022", "CHEM-023", "CHEM-081"] },
    /* 理化線 · 運動與能量 */
    { id: "ph-speed", code: "B04", name: "速度與平均速率", lane: "phy", section: "phy-move", subject: "物理", kp: ["PHYS-077", "PHYS-078", "PHYS-079", "PHYS-080", "PHYS-081"] },
    { id: "ph-heat", code: "B05", name: "熱量與比熱", lane: "phy", section: "phy-move", subject: "物理", kp: ["PHYS-046", "PHYS-047", "PHYS-048", "PHYS-049", "PHYS-050", "CROSS-042"] },
    { id: "ph-power", code: "B06", name: "功與功率", lane: "phy", section: "phy-move", subject: "物理", kp: ["PHYS-099", "PHYS-100", "PHYS-101"] },
    /* 理化線 · 壓力與電路 */
    { id: "ph-pressure", code: "B07", name: "壓力", lane: "phy", section: "phy-elec0", subject: "物理", kp: ["PHYS-063", "PHYS-064", "PHYS-065", "PHYS-066", "PHYS-067", "PHYS-068", "PHYS-069", "PHYS-070", "PHYS-071"] },
    { id: "ph-buoy", code: "B08", name: "浮力", lane: "phy", section: "phy-elec0", subject: "物理", kp: ["PHYS-072", "PHYS-073", "PHYS-074", "PHYS-075", "PHYS-076"] },
    { id: "ph-ohm", code: "B09", name: "歐姆定律", lane: "phy", section: "phy-elec0", subject: "物理", kp: ["PHYS-119", "PHYS-121", "PHYS-123", "PHYS-124", "PHYS-125"] },
    { id: "ph-circuit", code: "B10", name: "串聯與並聯", lane: "phy", section: "phy-elec0", subject: "物理", kp: ["PHYS-118", "PHYS-120", "PHYS-126", "PHYS-127", "PHYS-128", "PHYS-129"] },
    /* 理化線 · 素養與實驗 */
    { id: "ph-lit", code: "B11", name: "生活與時事", lane: "phy", section: "phy-skill", subject: "物理", kp: ["PHYS-022", "PHYS-023", "PHYS-135", "PHYS-138", "CHEM-088", "CHEM-089", "CROSS-019", "CROSS-029"] },
    { id: "ph-exp", code: "B12", name: "變因與操作", lane: "phy", section: "phy-skill", subject: "物理", kp: ["PHYS-005", "PHYS-006", "PHYS-007", "PHYS-061", "PHYS-122", "PHYS-144", "CHEM-013", "CHEM-048", "CHEM-064", "CHEM-070", "CHEM-084"] },
    /* 地科線 · 地球與岩石 */
    { id: "ea-layer", code: "O01", name: "地球的構造", lane: "earth", section: "ea-ground", subject: "地球科學", kp: ["EARTH-001", "EARTH-027", "EARTH-028"] },
    { id: "ea-plate", code: "O02", name: "板塊與地震", lane: "earth", section: "ea-ground", subject: "地球科學", kp: ["EARTH-029", "EARTH-030", "EARTH-031", "EARTH-032", "EARTH-033", "EARTH-034", "EARTH-035", "EARTH-036", "EARTH-037"] },
    { id: "ea-rock", code: "O03", name: "岩石與礦物", lane: "earth", section: "ea-ground", subject: "地球科學", kp: ["EARTH-006", "EARTH-007", "EARTH-008", "EARTH-009", "EARTH-010", "EARTH-011", "EARTH-012"] },
    { id: "ea-erode", code: "O04", name: "風化與侵蝕", lane: "earth", section: "ea-ground", subject: "地球科學", kp: ["EARTH-013", "EARTH-014", "EARTH-015", "EARTH-016", "EARTH-017", "EARTH-018"] },
    /* 地科線 · 大氣與海洋 */
    { id: "ea-air", code: "O05", name: "大氣與氣壓", lane: "earth", section: "ea-sky", subject: "地球科學", kp: ["EARTH-073", "EARTH-074", "EARTH-075", "EARTH-076", "EARTH-077", "EARTH-078", "EARTH-080", "EARTH-081", "EARTH-082", "EARTH-083", "EARTH-084", "EARTH-085", "CROSS-041"] },
    { id: "ea-front", code: "O06", name: "氣團與鋒面", lane: "earth", section: "ea-sky", subject: "地球科學", kp: ["EARTH-079", "EARTH-086", "EARTH-087", "EARTH-088", "EARTH-089", "EARTH-090"] },
    { id: "ea-typhoon", code: "O07", name: "颱風與季風", lane: "earth", section: "ea-sky", subject: "地球科學", kp: ["EARTH-092", "EARTH-093", "EARTH-094", "EARTH-095", "EARTH-096", "EARTH-097", "EARTH-098"] },
    { id: "ea-ocean", code: "O08", name: "海水與洋流", lane: "earth", section: "ea-sky", subject: "地球科學", kp: ["EARTH-062", "EARTH-063", "EARTH-064", "EARTH-065", "EARTH-066", "EARTH-067", "EARTH-068"] },
    /* 地科線 · 天文 */
    { id: "ea-moon", code: "O09", name: "月相與潮汐", lane: "earth", section: "ea-space", subject: "地球科學", kp: ["EARTH-055", "EARTH-056", "EARTH-057", "EARTH-069", "EARTH-070"] },
    { id: "ea-eclipse", code: "O10", name: "日食與月食", lane: "earth", section: "ea-space", subject: "地球科學", kp: ["EARTH-059", "EARTH-060", "EARTH-061"] },
    { id: "ea-earthmove", code: "O11", name: "地球的運動與四季", lane: "earth", section: "ea-space", subject: "地球科學", kp: ["EARTH-048", "EARTH-049", "EARTH-050", "EARTH-052", "EARTH-053"] },
    { id: "ea-star", code: "O12", name: "太陽系與星體", lane: "earth", section: "ea-space", subject: "地球科學", kp: ["EARTH-040", "EARTH-041", "EARTH-042", "EARTH-043", "EARTH-044", "EARTH-045", "EARTH-046", "EARTH-047"] },
    /* 地科線 · 素養與實驗 */
    { id: "ea-lit", code: "O13", name: "生活與時事", lane: "earth", section: "ea-skill", subject: "地球科學", kp: ["EARTH-072", "EARTH-091", "CROSS-027", "CROSS-028", "CROSS-047"] },
    { id: "ea-exp", code: "O14", name: "觀測與模型", lane: "earth", section: "ea-skill", subject: "地球科學", kp: ["EARTH-051", "EARTH-054", "EARTH-058", "EARTH-071", "CROSS-005"] },
    /* 生物線 · 代謝與恆定 */
    { id: "bio-enzyme", code: "G15", name: "酵素與代謝", lane: "bio", section: "bio-meta", fresh: true, subject: "生物", art: "bio-enzyme", kp: ["BIO-022", "BIO-023", "BIO-024"] },
    { id: "bio-immune", code: "G16", name: "人體防禦與免疫", lane: "bio", section: "bio-meta", fresh: true, subject: "生物", art: "bio-immune", kp: ["BIO-052", "BIO-053", "BIO-054"] },
    { id: "bio-response", code: "G17", name: "植物的感應", lane: "bio", section: "bio-meta", fresh: true, subject: "生物", art: "bio-response", kp: ["BIO-062", "BIO-063"] },
    { id: "bio-homeostasis", code: "G18", name: "排泄與恆定", lane: "bio", section: "bio-meta", fresh: true, subject: "生物", art: "bio-homeostasis", kp: ["BIO-064", "BIO-065", "BIO-066", "BIO-067", "BIO-068"] },
    /* 生物線 · 應用與永續 */
    { id: "bio-biotech", code: "G19", name: "生物技術與微生物", lane: "bio", section: "bio-apply", fresh: true, subject: "生物", art: "bio-biotech", kp: ["BIO-094", "BIO-095", "BIO-096", "BIO-109", "BIO-110", "BIO-111"] },
    { id: "bio-conservation", code: "G20", name: "生物多樣性與保育", lane: "bio", section: "bio-apply", fresh: true, subject: "生物", art: "bio-conservation", kp: ["BIO-125", "BIO-126", "BIO-127", "BIO-128"] },
    { id: "bio-resources", code: "G21", name: "資源永續與循環", lane: "bio", section: "bio-apply", fresh: true, subject: "跨科與永續", art: "bio-resources", via: ["bio", "earth"], kp: ["CROSS-031", "CROSS-032", "CROSS-034"] },
    /* 理化線 · 測量・波・光 */
    { id: "ph-measure", code: "B13", name: "測量與單位", lane: "phy", section: "phy-wave", fresh: true, subject: "物理", art: "ph-measure", kp: ["PHYS-001", "PHYS-002", "PHYS-003", "PHYS-004"] },
    { id: "ph-waves", code: "B14", name: "波動與聲音", lane: "phy", section: "phy-wave", fresh: true, subject: "物理", art: "ph-waves", kp: ["PHYS-011", "PHYS-012", "PHYS-013", "PHYS-014", "PHYS-015", "PHYS-016", "PHYS-017", "PHYS-018", "PHYS-019", "PHYS-020", "PHYS-021"] },
    { id: "ph-optics", code: "B15", name: "光與成像", lane: "phy", section: "phy-wave", fresh: true, subject: "物理", art: "ph-optics", kp: ["PHYS-024", "PHYS-025", "PHYS-026", "PHYS-027", "PHYS-028", "PHYS-029", "PHYS-030", "PHYS-031", "PHYS-032", "PHYS-033", "PHYS-034", "PHYS-035", "PHYS-036", "PHYS-037", "PHYS-038", "PHYS-039"] },
    { id: "ph-color", code: "B16", name: "光與色彩", lane: "phy", section: "phy-wave", fresh: true, subject: "物理", art: "ph-color", kp: ["PHYS-040", "PHYS-041", "PHYS-042", "PHYS-043"] },
    /* 理化線 · 熱與力 */
    { id: "ph-transfer", code: "B17", name: "溫度與熱傳", lane: "phy", section: "phy-heat", fresh: true, subject: "物理", art: "ph-transfer", kp: ["PHYS-044", "PHYS-045", "PHYS-051", "PHYS-052", "PHYS-053"] },
    { id: "ph-phase", code: "B18", name: "物態變化與熱脹冷縮", lane: "phy", section: "phy-heat", fresh: true, subject: "物理", art: "ph-phase", kp: ["PHYS-054", "PHYS-055"] },
    { id: "ph-force", code: "B19", name: "力與平衡", lane: "phy", section: "phy-heat", fresh: true, subject: "物理", art: "ph-force", kp: ["PHYS-056", "PHYS-057", "PHYS-058", "PHYS-059", "PHYS-060", "PHYS-062"] },
    { id: "ph-accel", code: "B20", name: "加速度與運動圖", lane: "phy", section: "phy-heat", fresh: true, subject: "物理", art: "ph-accel", kp: ["PHYS-082", "PHYS-083", "PHYS-084", "PHYS-085", "PHYS-086", "PHYS-090"] },
    { id: "ph-newton", code: "B21", name: "牛頓運動定律", lane: "phy", section: "phy-heat", fresh: true, subject: "物理", art: "ph-newton", kp: ["PHYS-087", "PHYS-088", "PHYS-089", "PHYS-091", "PHYS-092", "PHYS-093"] },
    { id: "ph-gravity", code: "B22", name: "圓周運動與引力", lane: "phy", section: "phy-heat", fresh: true, subject: "物理", art: "ph-gravity", kp: ["PHYS-094", "PHYS-095", "PHYS-096"] },
    /* 理化線 · 能量與機械 */
    { id: "ph-energy", code: "B23", name: "能量轉換", lane: "phy", section: "phy-work", fresh: true, subject: "物理", art: "ph-energy", kp: ["PHYS-097", "PHYS-098", "PHYS-102", "PHYS-103", "PHYS-104", "CROSS-021", "CROSS-022"] },
    { id: "ph-lever", code: "B24", name: "力矩與簡單機械", lane: "phy", section: "phy-work", fresh: true, subject: "物理", art: "ph-lever", kp: ["PHYS-105", "PHYS-106", "PHYS-107", "PHYS-108", "PHYS-109", "PHYS-110"] },
    /* 理化線 · 電與磁 */
    { id: "ph-charge", code: "B25", name: "靜電與電荷", lane: "phy", section: "phy-em", fresh: true, subject: "物理", art: "ph-charge", kp: ["PHYS-111", "PHYS-112", "PHYS-113", "PHYS-114", "PHYS-115", "PHYS-116", "PHYS-117"] },
    { id: "ph-electricity", code: "B26", name: "電能與家庭用電", lane: "phy", section: "phy-em", fresh: true, subject: "物理", art: "ph-electricity", kp: ["PHYS-130", "PHYS-131", "PHYS-132", "PHYS-133", "PHYS-134", "PHYS-136", "PHYS-137"] },
    { id: "ph-magnet", code: "B27", name: "磁場與電流磁效應", lane: "phy", section: "phy-em", fresh: true, subject: "物理", art: "ph-magnet", kp: ["PHYS-139", "PHYS-140", "PHYS-141", "PHYS-142", "PHYS-143"] },
    { id: "ph-induction", code: "B28", name: "馬達與發電機", lane: "phy", section: "phy-em", fresh: true, subject: "物理", art: "ph-induction", kp: ["PHYS-145", "PHYS-146", "PHYS-147", "PHYS-148", "PHYS-149", "PHYS-150"] },
    /* 理化線 · 物質與分離 */
    { id: "ph-matter", code: "B29", name: "物質的性質與分類", lane: "phy", section: "chem-mat", fresh: true, subject: "化學", art: "ph-matter", kp: ["CHEM-001", "CHEM-002", "CHEM-003", "CHEM-004", "CHEM-005", "CHEM-006", "CHEM-008", "CHEM-009"] },
    { id: "ph-separate", code: "B30", name: "混合物的分離", lane: "phy", section: "chem-mat", fresh: true, subject: "化學", art: "ph-separate", kp: ["CHEM-010", "CHEM-011", "CHEM-012", "CHEM-014"] },
    { id: "ph-solubility", code: "B31", name: "溶解度與結晶", lane: "phy", section: "chem-mat", fresh: true, subject: "化學", art: "ph-solubility", kp: ["CHEM-024", "CHEM-025", "CHEM-026", "CHEM-027"] },
    { id: "ph-periodic", code: "B32", name: "元素與週期表", lane: "phy", section: "chem-mat", fresh: true, subject: "化學", art: "ph-periodic", kp: ["CHEM-028", "CHEM-029", "CHEM-030", "CHEM-031", "CHEM-032", "CHEM-033", "CHEM-034"] },
    { id: "ph-atom", code: "B33", name: "原子與分子", lane: "phy", section: "chem-mat", fresh: true, subject: "化學", art: "ph-atom", kp: ["CHEM-035", "CHEM-036", "CHEM-037", "CHEM-038", "CHEM-039", "CHEM-040", "CHEM-041", "CHEM-042", "CHEM-043"] },
    /* 理化線 · 反應與計量 */
    { id: "ph-material", code: "B34", name: "材料與環境", lane: "phy", section: "chem-rxn", fresh: true, subject: "化學", art: "ph-material", kp: ["CHEM-044", "CHEM-045", "CHEM-112", "CHEM-113", "CHEM-114", "CHEM-115", "CHEM-128", "CHEM-129"] },
    { id: "ph-reaction", code: "B35", name: "化學反應與守恆", lane: "phy", section: "chem-rxn", fresh: true, subject: "化學", art: "ph-reaction", kp: ["CHEM-046", "CHEM-047", "CHEM-049", "CHEM-050", "CHEM-051", "CHEM-052", "CHEM-053"] },
    { id: "ph-formula", code: "B36", name: "原子量與反應式", lane: "phy", section: "chem-rxn", fresh: true, subject: "化學", art: "ph-formula", kp: ["CHEM-054", "CHEM-055", "CHEM-056", "CHEM-057", "CHEM-058", "CHEM-059"] },
    { id: "ph-redox", code: "B37", name: "氧化與還原", lane: "phy", section: "chem-rxn", fresh: true, subject: "化學", art: "ph-redox", kp: ["CHEM-060", "CHEM-061", "CHEM-062", "CHEM-063", "CHEM-065", "CHEM-066", "CHEM-067", "CHEM-068"] },
    /* 理化線 · 水溶液 */
    { id: "ph-ion", code: "B38", name: "電解質與離子", lane: "phy", section: "chem-aq", fresh: true, subject: "化學", art: "ph-ion", kp: ["CHEM-069", "CHEM-071", "CHEM-072", "CHEM-073", "CHEM-074", "CHEM-075"] },
    { id: "ph-acid", code: "B39", name: "酸鹼與鹽", lane: "phy", section: "chem-aq", fresh: true, subject: "化學", art: "ph-acid", kp: ["CHEM-076", "CHEM-077", "CHEM-078", "CHEM-079", "CHEM-080", "CHEM-082", "CHEM-083", "CHEM-085", "CHEM-086", "CHEM-087", "CHEM-090", "CHEM-091", "CHEM-092"] },
    { id: "ph-rate", code: "B40", name: "反應速率與平衡", lane: "phy", section: "chem-aq", fresh: true, subject: "化學", art: "ph-rate", kp: ["CHEM-093", "CHEM-094", "CHEM-095", "CHEM-096", "CHEM-097", "CHEM-098", "CHEM-099", "CHEM-100", "CHEM-101", "CHEM-102"] },
    /* 理化線 · 有機與電化學 */
    { id: "ph-organic", code: "B41", name: "有機化合物", lane: "phy", section: "chem-echem", fresh: true, subject: "化學", art: "ph-organic", kp: ["CHEM-103", "CHEM-104", "CHEM-105", "CHEM-106", "CHEM-107", "CHEM-108", "CHEM-109", "CHEM-110", "CHEM-111"] },
    { id: "ph-battery", code: "B42", name: "化學電池", lane: "phy", section: "chem-echem", fresh: true, subject: "化學", art: "ph-battery", kp: ["CHEM-116", "CHEM-117", "CHEM-118", "CHEM-119", "CHEM-120", "CHEM-121", "CHEM-122"] },
    { id: "ph-electrolysis", code: "B43", name: "電解與電鍍", lane: "phy", section: "chem-echem", fresh: true, subject: "化學", art: "ph-electrolysis", kp: ["CHEM-123", "CHEM-124", "CHEM-125", "CHEM-126", "CHEM-127"] },
    /* 理化線 · 能源與證據 */
    { id: "ph-evidence", code: "B44", name: "科學史與證據", lane: "phy", section: "phy-cross", fresh: true, subject: "跨科與永續", art: "ph-evidence", via: ["phy", "bio", "earth"], kp: ["CROSS-011"] },
    { id: "ph-energychoice", code: "B45", name: "能源選擇", lane: "phy", section: "phy-cross", fresh: true, subject: "跨科與永續", art: "ph-energychoice", via: ["phy", "earth"], kp: ["CROSS-012", "CROSS-013", "CROSS-014", "CROSS-015", "CROSS-016", "CROSS-017", "CROSS-018", "CROSS-020", "CROSS-023", "CROSS-024", "CROSS-025", "CROSS-045"] },
    /* 地科線 · 水與地層 */
    { id: "ea-water", code: "O15", name: "水循環與水資源", lane: "earth", section: "ea-water", fresh: true, subject: "地球科學", art: "ea-water", kp: ["EARTH-002", "EARTH-003", "EARTH-004", "EARTH-005", "CROSS-026", "CROSS-033"] },
    { id: "ea-strata", code: "O16", name: "地層與化石", lane: "earth", section: "ea-water", fresh: true, subject: "地球科學", art: "ea-strata", kp: ["EARTH-019", "EARTH-020", "EARTH-021", "EARTH-022", "EARTH-023", "EARTH-024", "EARTH-025", "EARTH-026"] },
    { id: "ea-slope", code: "O17", name: "坡地災害與防治", lane: "earth", section: "ea-water", fresh: true, subject: "地球科學", art: "ea-slope", kp: ["EARTH-038", "EARTH-039"] },
    /* 地科線 · 尺度與氣候 */
    { id: "ea-scale", code: "O18", name: "從原子到宇宙", lane: "earth", section: "ea-cross", fresh: true, subject: "跨科與永續", art: "ea-scale", via: ["earth", "phy"], kp: ["CROSS-001", "CROSS-002", "CROSS-006"] },
    { id: "ea-climate", code: "O19", name: "氣候變遷與調適", lane: "earth", section: "ea-cross", fresh: true, subject: "跨科與永續", art: "ea-climate", via: ["earth", "bio"], kp: ["CROSS-035", "CROSS-037", "CROSS-038", "CROSS-039", "CROSS-040", "CROSS-046", "CROSS-048"] },
  ];

  /* 探究與實作 32 項不綁單一站，各線共用，統計也分開算。 */
  const INQUIRY = ["INQUIRY-001", "INQUIRY-002", "INQUIRY-003", "INQUIRY-004", "INQUIRY-005", "INQUIRY-006", "INQUIRY-007", "INQUIRY-008", "INQUIRY-009", "INQUIRY-010", "INQUIRY-011", "INQUIRY-012", "INQUIRY-013", "INQUIRY-014", "INQUIRY-015", "INQUIRY-016", "INQUIRY-017", "INQUIRY-018", "INQUIRY-019", "INQUIRY-020", "INQUIRY-021", "INQUIRY-022", "INQUIRY-023", "INQUIRY-024", "INQUIRY-025", "INQUIRY-026", "INQUIRY-027", "INQUIRY-028", "INQUIRY-029", "INQUIRY-030", "INQUIRY-031", "INQUIRY-032"];

  const BY_ID = new Map(LIST.map(s => [s.id, s]));
  const BY_CODE = new Map(LIST.map(s => [s.code, s]));

  const get = id => BY_ID.get(id) || null;
  const byCode = code => BY_CODE.get(code) || null;
  /* 一條線的站：本線的站，加上掛著轉乘標記、從這條線也走得到的跨科站。 */
  const byLane = lane => LIST.filter(s => s.lane === lane || (s.via || []).includes(lane));
  /* 進度只算本線，轉乘站不重複計分。 */
  const ownedBy = lane => LIST.filter(s => s.lane === lane);
  const sectionsOf = lane => SECTIONS.filter(s => s.lane === lane);

  global.SciStations = Object.freeze({
    LIST, LINES, SECTIONS, INQUIRY,
    get, byCode, byLane, ownedBy, sectionsOf,
    total: LIST.length
  });
}(window));
