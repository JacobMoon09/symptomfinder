/* Symptom Finder — language selector + interface (chrome) translation.
   ------------------------------------------------------------------
   PHASE (Option B): the SELECTOR works fully in 8 languages and the
   interface chrome (navigation, labels, buttons, section headings, the
   Symptom Checker UI) is translated. Medical/legal body text — symptom
   and ailment names, descriptions, cause lists, the long emergency and
   disclaimer paragraphs — stays in English for now and will be translated,
   and cross-checked against reputable in-language medical sources, in a
   dedicated later pass. Any key without a translation gracefully falls
   back to English, so the site never breaks.

   Whenever a non-English language is active, a warning banner is shown at
   the top of every page (all translations are machine-generated).

   Load AFTER config.js and BEFORE script.js / care-finder.js. */
(function () {
  "use strict";

  /* Inline SVG flags — render identically on every OS (emoji flags fail on Windows).
     All use the same 24x16 viewBox so they line up at any size. */
  function svg(inner) {
    return '<svg class="fl" viewBox="0 0 24 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
           inner + '<rect x=".25" y=".25" width="23.5" height="15.5" rx="1.5" fill="none" stroke="rgba(0,0,0,.25)" stroke-width=".5"/></svg>';
  }
  var STAR = "M0-1 .2245-.309 .951-.309 .363 .118 .588 .809 0 .382 -.588 .809 -.363 .118 -.951-.309 -.2245-.309Z";

  var FLAG = {
    // United States — 13 stripes, blue canton, stars
    en: svg('<rect width="24" height="16" fill="#B22234"/>' +
      '<g fill="#fff"><rect y="1.23" width="24" height="1.23"/><rect y="3.69" width="24" height="1.23"/>' +
      '<rect y="6.15" width="24" height="1.23"/><rect y="8.62" width="24" height="1.23"/>' +
      '<rect y="11.08" width="24" height="1.23"/><rect y="13.54" width="24" height="1.23"/></g>' +
      '<rect width="10" height="8.62" fill="#3C3B6E"/>' +
      '<g fill="#fff"><circle cx="1.7" cy="1.5" r=".55"/><circle cx="4.3" cy="1.5" r=".55"/><circle cx="6.9" cy="1.5" r=".55"/>' +
      '<circle cx="3" cy="3.2" r=".55"/><circle cx="5.6" cy="3.2" r=".55"/><circle cx="8.2" cy="3.2" r=".55"/>' +
      '<circle cx="1.7" cy="4.9" r=".55"/><circle cx="4.3" cy="4.9" r=".55"/><circle cx="6.9" cy="4.9" r=".55"/>' +
      '<circle cx="3" cy="6.7" r=".55"/><circle cx="5.6" cy="6.7" r=".55"/><circle cx="8.2" cy="6.7" r=".55"/></g>'),
    // Spain
    es: svg('<rect width="24" height="16" fill="#AA151B"/><rect y="4" width="24" height="8" fill="#F1BF00"/>'),
    // France
    fr: svg('<rect width="8" height="16" fill="#002395"/><rect x="8" width="8" height="16" fill="#fff"/>' +
      '<rect x="16" width="8" height="16" fill="#ED2939"/>'),
    // China
    zh: svg('<rect width="24" height="16" fill="#DE2910"/>' +
      '<g fill="#FFDE00"><path transform="translate(5.4 4.9) scale(3)" d="' + STAR + '"/>' +
      '<path transform="translate(10.2 1.9) scale(1)" d="' + STAR + '"/>' +
      '<path transform="translate(12 4) scale(1)" d="' + STAR + '"/>' +
      '<path transform="translate(12 6.6) scale(1)" d="' + STAR + '"/>' +
      '<path transform="translate(10.2 8.6) scale(1)" d="' + STAR + '"/></g>'),
    // Philippines
    tl: svg('<rect width="24" height="8" fill="#0038A8"/><rect y="8" width="24" height="8" fill="#CE1126"/>' +
      '<path d="M0 0 L10.5 8 L0 16 Z" fill="#fff"/>' +
      '<circle cx="3.1" cy="8" r="1.5" fill="#FCD116"/>' +
      '<g fill="#FCD116"><path transform="translate(1.1 1.8) scale(.7)" d="' + STAR + '"/>' +
      '<path transform="translate(1.1 14.2) scale(.7)" d="' + STAR + '"/>' +
      '<path transform="translate(8.1 8) scale(.7)" d="' + STAR + '"/></g>'),
    // Vietnam
    vi: svg('<rect width="24" height="16" fill="#DA251D"/>' +
      '<path transform="translate(12 8) scale(5)" d="' + STAR + '" fill="#FFFF00"/>'),
    // South Korea — taeguk + trigrams
    ko: svg('<rect width="24" height="16" fill="#fff"/>' +
      '<circle cx="12" cy="8" r="4" fill="#CD2E3A"/>' +
      '<path d="M12 4 A4 4 0 0 1 12 12 A2 2 0 0 1 12 8 A2 2 0 0 0 12 4 Z" fill="#0047A0"/>' +
      '<g fill="#000"><rect x="2.6" y="2.6" width="4" height=".7" transform="rotate(33 4.6 2.95)"/>' +
      '<rect x="2.6" y="3.9" width="4" height=".7" transform="rotate(33 4.6 4.25)"/>' +
      '<rect x="2.6" y="5.2" width="4" height=".7" transform="rotate(33 4.6 5.55)"/>' +
      '<rect x="17.4" y="2.6" width="4" height=".7" transform="rotate(-33 19.4 2.95)"/>' +
      '<rect x="17.4" y="3.9" width="4" height=".7" transform="rotate(-33 19.4 4.25)"/>' +
      '<rect x="17.4" y="5.2" width="4" height=".7" transform="rotate(-33 19.4 5.55)"/>' +
      '<rect x="2.6" y="10.4" width="4" height=".7" transform="rotate(-33 4.6 10.75)"/>' +
      '<rect x="2.6" y="11.7" width="4" height=".7" transform="rotate(-33 4.6 12.05)"/>' +
      '<rect x="2.6" y="13" width="4" height=".7" transform="rotate(-33 4.6 13.35)"/>' +
      '<rect x="17.4" y="10.4" width="4" height=".7" transform="rotate(33 19.4 10.75)"/>' +
      '<rect x="17.4" y="11.7" width="4" height=".7" transform="rotate(33 19.4 12.05)"/>' +
      '<rect x="17.4" y="13" width="4" height=".7" transform="rotate(33 19.4 13.35)"/></g>'),
    // Russia
    ru: svg('<rect width="24" height="16" fill="#fff"/><rect y="5.33" width="24" height="5.33" fill="#0039A6"/>' +
      '<rect y="10.66" width="24" height="5.34" fill="#D52B1E"/>')
  };

  // closed-bar label uses each language's own script/abbreviation (per request)
  var LANGS = [
    { code: "en", flag: FLAG.en, name: "English",     abbr: "ENG"  },
    { code: "es", flag: FLAG.es, name: "Español",     abbr: "ESP"  },
    { code: "fr", flag: FLAG.fr, name: "Français",    abbr: "FRA"  },
    { code: "zh", flag: FLAG.zh, name: "中文",         abbr: "中文" },
    { code: "tl", flag: FLAG.tl, name: "Tagalog",     abbr: "FIL"  },
    { code: "vi", flag: FLAG.vi, name: "Tiếng Việt",  abbr: "Việt" },
    { code: "ko", flag: FLAG.ko, name: "한국어",       abbr: "한글" },
    { code: "ru", flag: FLAG.ru, name: "Русский",     abbr: "Рус"  }
  ];

  // key -> { en, es, fr, zh, tl, vi, ko, ru }.  Order of values matches LANGS.
  var CODES = ["en", "es", "fr", "zh", "tl", "vi", "ko", "ru"];
  function row() { // helper: build {code:value} from positional args
    var o = {}, i;
    for (i = 0; i < CODES.length; i++) o[CODES[i]] = arguments[i];
    return o;
  }

  var STR = {
    // ---- navigation / brand chrome ----
    nav_categories: row("Symptom Categories", "Categorías de síntomas", "Catégories de symptômes", "症状分类", "Mga Kategorya ng Sintomas", "Danh mục triệu chứng", "증상 카테고리", "Категории симптомов"),
    nav_ailments:   row("A–Z Ailments", "Enfermedades A–Z", "Maladies A–Z", "疾病 A–Z", "Mga Sakit A–Z", "Bệnh A–Z", "질환 A–Z", "Болезни А–Я"),
    tagline:        row("What's going on? — Find out here!", "¿Qué está pasando? — ¡Descúbrelo aquí!", "Que se passe-t-il ? — Découvrez-le ici !", "这是怎么回事？——在这里找答案！", "Ano ang nangyayari? — Alamin dito!", "Chuyện gì đang xảy ra? — Tìm hiểu tại đây!", "무슨 일일까요? — 여기서 알아보세요!", "Что происходит? — Узнайте здесь!"),
    // ---- accessibility controls (a11y.js) ----
    a11y_btn:       row("Display and accessibility", "Visualización y accesibilidad", "Affichage et accessibilité", "显示与无障碍", "Display at accessibility", "Hiển thị và trợ năng", "화면 및 접근성", "Отображение и доступность"),
    a11y_btn_short: row("Display", "Pantalla", "Affichage", "显示", "Display", "Hiển thị", "화면", "Вид"),
    a11y_theme:     row("Theme", "Tema", "Thème", "主题", "Tema", "Giao diện", "테마", "Тема"),
    a11y_light:     row("☀ Light", "☀ Claro", "☀ Clair", "☀ 浅色", "☀ Maliwanag", "☀ Sáng", "☀ 밝게", "☀ Светлая"),
    a11y_dark:      row("☾ Dark", "☾ Oscuro", "☾ Sombre", "☾ 深色", "☾ Madilim", "☾ Tối", "☾ 어둡게", "☾ Тёмная"),
    a11y_textsize:  row("Text size", "Tamaño del texto", "Taille du texte", "文字大小", "Laki ng teksto", "Cỡ chữ", "글자 크기", "Размер текста"),
    a11y_reading:   row("Reading", "Lectura", "Lecture", "阅读", "Pagbasa", "Đọc", "읽기", "Чтение"),
    a11y_standard:  row("Standard", "Estándar", "Standard", "标准", "Standard", "Tiêu chuẩn", "표준", "Обычный"),
    a11y_dyslexia:  row("Dyslexia-friendly", "Apto para dislexia", "Adapté à la dyslexie", "阅读障碍友好", "Angkop sa dyslexia", "Hỗ trợ chứng khó đọc", "난독증 친화", "Для дислексии"),
    crumb_home:     row("Home", "Inicio", "Accueil", "首页", "Home", "Trang chủ", "홈", "Главная"),
    crumb_categories: row("Categories", "Categorías", "Catégories", "分类", "Mga Kategorya", "Danh mục", "카테고리", "Категории"),

    // ---- age / sex selector ----
    lbl_age:  row("Age", "Edad", "Âge", "年龄", "Edad", "Tuổi", "나이", "Возраст"),
    lbl_sex:  row("Sex", "Sexo", "Sexe", "性别", "Kasarian", "Giới tính", "성별", "Пол"),
    opt_general: row("General", "General", "Général", "通用", "Pangkalahatan", "Chung", "일반", "Общее"),
    opt_all:  row("All", "Todos", "Tous", "全部", "Lahat", "Tất cả", "전체", "Все"),
    opt_female: row("Female", "Femenino", "Femme", "女性", "Babae", "Nữ", "여성", "Женский"),
    opt_male: row("Male", "Masculino", "Homme", "男性", "Lalaki", "Nam", "남성", "Мужской"),
    opt_infant: row("Infant", "Bebé", "Nourrisson", "婴儿", "Sanggol", "Sơ sinh", "영아", "Младенец"),
    opt_child: row("Child", "Niño", "Enfant", "儿童", "Bata", "Trẻ em", "아동", "Ребёнок"),
    opt_teen: row("Teen", "Adolescente", "Ado", "青少年", "Tinedyer", "Thiếu niên", "청소년", "Подросток"),
    opt_adult: row("Adult", "Adulto", "Adulte", "成人", "Adulto", "Người lớn", "성인", "Взрослый"),
    opt_senior: row("65+", "65+", "65+", "65+", "65+", "65+", "65+", "65+"),
    copt_infant: row("Infant (0–1)", "Bebé (0–1)", "Nourrisson (0–1)", "婴儿 (0–1)", "Sanggol (0–1)", "Sơ sinh (0–1)", "영아 (0–1)", "Младенец (0–1)"),
    copt_child: row("Child (1–12)", "Niño (1–12)", "Enfant (1–12)", "儿童 (1–12)", "Bata (1–12)", "Trẻ em (1–12)", "아동 (1–12)", "Ребёнок (1–12)"),
    copt_teen: row("Teen (13–17)", "Adolescente (13–17)", "Ado (13–17)", "青少年 (13–17)", "Tinedyer (13–17)", "Thiếu niên (13–17)", "청소년 (13–17)", "Подросток (13–17)"),
    copt_adult: row("Adult (18–64)", "Adulto (18–64)", "Adulte (18–64)", "成人 (18–64)", "Adulto (18–64)", "Người lớn (18–64)", "성인 (18–64)", "Взрослый (18–64)"),

    // ---- age/sex tags on the per-group notes ----
    agtag_infant: row("Infants", "Bebés", "Nourrissons", "婴儿", "Mga Sanggol", "Trẻ sơ sinh", "영아", "Младенцы"),
    agtag_child:  row("Children", "Niños", "Enfants", "儿童", "Mga Bata", "Trẻ em", "아동", "Дети"),
    agtag_teen:   row("Teens", "Adolescentes", "Adolescents", "青少年", "Mga Tinedyer", "Thiếu niên", "청소년", "Подростки"),
    agtag_adult:  row("Adults", "Adultos", "Adultes", "成人", "Mga Adulto", "Người lớn", "성인", "Взрослые"),
    agtag_senior: row("65+", "65+", "65+", "65+", "65+", "65+", "65+", "65+"),
    agtag_female: row("Female", "Mujeres", "Femmes", "女性", "Babae", "Nữ", "여성", "Женщины"),
    agtag_male:   row("Male", "Hombres", "Hommes", "男性", "Lalaki", "Nam", "남성", "Мужчины"),

    // ---- section headings inside symptoms ----
    ind:        row("What it may indicate", "Qué puede indicar", "Ce que cela peut indiquer", "可能提示什么", "Ano ang maaaring ipahiwatig nito", "Điều này có thể chỉ ra", "무엇을 의미할 수 있는지", "На что это может указывать"),
    plain_todo: row("What to do", "Qué hacer", "Que faire", "该怎么做", "Ano ang gagawin", "Nên làm gì", "어떻게 해야 하는지", "Что делать"),
    care_where: row("Where to get care", "Dónde recibir atención", "Où consulter", "在哪里就医", "Saan kumuha ng pangangalaga", "Nơi khám chữa", "어디서 진료받을지", "Где получить помощь"),
    tier_self:  row("Self-care", "Autocuidado", "Autosoins", "自我护理", "Sariling pangangalaga", "Tự chăm sóc", "자가 관리", "Самопомощь"),
    tier_see:   row("Who to see", "A quién consultar", "Qui consulter", "看哪位医生", "Sino ang kokonsultahin", "Gặp ai", "누구를 볼지", "К кому обратиться"),
    tier_er:    row("Emergency", "Emergencia", "Urgence", "急诊", "Emergency", "Cấp cứu", "응급", "Неотложная"),
    seek_when:  row("When to seek care:", "Cuándo buscar atención:", "Quand consulter :", "何时就医：", "Kailan humingi ng pangangalaga:", "Khi nào cần đi khám:", "언제 진료를 받아야 하는지:", "Когда обращаться за помощью:"),

    // ---- severity legend ----
    legend_title: row("Severity guide", "Guía de gravedad", "Guide de gravité", "严重程度指南", "Gabay sa kalubhaan", "Hướng dẫn mức độ nghiêm trọng", "심각도 안내", "Шкала тяжести"),
    legend_g: row(
      "<b>Green — usually mild.</b> Often manageable with self-care; not typically dangerous.",
      "<b>Verde — normalmente leve.</b> A menudo se maneja con autocuidado; no suele ser peligroso.",
      "<b>Vert — généralement bénin.</b> Souvent gérable avec des autosoins ; rarement dangereux.",
      "<b>绿色——通常较轻。</b> 常可通过自我护理缓解；一般不危险。",
      "<b>Berde — kadalasang banayad.</b> Madalas na kayang lunasan sa sariling pangangalaga; karaniwang hindi mapanganib.",
      "<b>Xanh lá — thường nhẹ.</b> Thường có thể tự chăm sóc; ít khi nguy hiểm.",
      "<b>초록 — 대개 경미함.</b> 자가 관리로 관리되는 경우가 많고 대체로 위험하지 않음.",
      "<b>Зелёный — обычно лёгкое.</b> Часто поддаётся самопомощи; обычно не опасно."),
    legend_y: row(
      "<b>Yellow — see a clinician.</b> Worth medical attention soon, but not usually an emergency.",
      "<b>Amarillo — consulta a un médico.</b> Merece atención médica pronto, pero no suele ser una emergencia.",
      "<b>Jaune — consultez un médecin.</b> Mérite un avis médical rapidement, mais rarement une urgence.",
      "<b>黄色——就诊。</b> 应尽快就医，但通常不是急症。",
      "<b>Dilaw — magpatingin sa doktor.</b> Kailangang mapatingnan sa lalong madaling panahon, ngunit karaniwang hindi emergency.",
      "<b>Vàng — hãy đi khám.</b> Nên được chăm sóc y tế sớm, nhưng thường không phải cấp cứu.",
      "<b>노랑 — 의료진 진료 필요.</b> 곧 진료가 필요하지만 보통 응급은 아님.",
      "<b>Жёлтый — обратитесь к врачу.</b> Стоит показаться врачу в ближайшее время, но обычно не экстренно."),
    legend_r: row(
      "<b>Red — potentially serious.</b> Seek urgent or emergency care, especially with the warning signs noted.",
      "<b>Rojo — potencialmente grave.</b> Busca atención urgente o de emergencia, sobre todo con las señales de alarma indicadas.",
      "<b>Rouge — potentiellement grave.</b> Consultez en urgence, surtout en présence des signes d'alerte indiqués.",
      "<b>红色——可能严重。</b> 请尽快就医或急诊，尤其出现所列警示症状时。",
      "<b>Pula — maaaring malubha.</b> Humingi ng agarang o emergency na pangangalaga, lalo na kung may mga babalang nabanggit.",
      "<b>Đỏ — có thể nghiêm trọng.</b> Hãy tìm chăm sóc khẩn cấp, nhất là khi có các dấu hiệu cảnh báo.",
      "<b>빨강 — 심각할 수 있음.</b> 특히 명시된 경고 징후가 있으면 긴급·응급 진료를 받으세요.",
      "<b>Красный — потенциально серьёзно.</b> Обратитесь за срочной или неотложной помощью, особенно при указанных тревожных признаках."),

    // ---- section blocks / footer ----
    sources_h:     row("Sources & Further Reading", "Fuentes y lecturas adicionales", "Sources et lectures complémentaires", "来源与延伸阅读", "Mga Sanggunian at Karagdagang Babasahin", "Nguồn & Đọc thêm", "출처 및 추가 자료", "Источники и дополнительное чтение"),
    disclaimer_h:  row("Medical Disclaimer", "Aviso médico", "Avertissement médical", "医疗免责声明", "Medikal na Paunawa", "Tuyên bố miễn trừ y tế", "의료 면책 조항", "Медицинский дисклеймер"),
    foot_back_cat: row("« Back to Categories", "« Volver a categorías", "« Retour aux catégories", "« 返回分类", "« Bumalik sa mga Kategorya", "« Quay lại danh mục", "« 카테고리로 돌아가기", "« Назад к категориям"),
    foot_back_home: row("« Back to Home", "« Volver al inicio", "« Retour à l'accueil", "« 返回首页", "« Bumalik sa Home", "« Về trang chủ", "« 홈으로 돌아가기", "« На главную"),

    // ---- Symptom Checker sidebar ----
    sc_title:   row("Symptom Checker", "Verificador de síntomas", "Vérificateur de symptômes", "症状检查器", "Tagasuri ng Sintomas", "Trình kiểm tra triệu chứng", "증상 검사기", "Проверка симптомов"),
    sc_about:   row("About you", "Sobre ti", "À propos de vous", "关于您", "Tungkol sa iyo", "Về bạn", "내 정보", "О вас"),
    sc_add:     row("Add your symptoms", "Añade tus síntomas", "Ajoutez vos symptômes", "添加您的症状", "Idagdag ang iyong mga sintomas", "Thêm triệu chứng của bạn", "증상 추가", "Добавьте симптомы"),
    sc_matches: row("Possible matches", "Posibles coincidencias", "Correspondances possibles", "可能的匹配", "Mga posibleng tugma", "Kết quả có thể", "가능한 일치", "Возможные совпадения"),
    sc_findcare: row("Find Care Near You", "Encontrar atención cerca de ti", "Trouver des soins près de chez vous", "查找附近的医疗", "Maghanap ng Pangangalaga Malapit sa Iyo", "Tìm cơ sở y tế gần bạn", "주변 진료 찾기", "Найти помощь рядом"),
    sc_yourpain: row("Your pain", "Tu dolor", "Votre douleur", "您的疼痛", "Ang iyong sakit", "Mức đau của bạn", "통증 정도", "Ваша боль"),
    sc_typical: row("Typical for its causes:", "Típico para sus causas:", "Typique pour ses causes :", "其常见原因的典型值：", "Karaniwan para sa mga sanhi nito:", "Điển hình cho các nguyên nhân:", "관련 원인의 일반 범위:", "Типично для его причин:"),
    sc_of:      row("of", "de", "sur", "/", "sa", "trên", "/", "из"),
    sc_other:   row("Other common symptoms:", "Otros síntomas comunes:", "Autres symptômes courants :", "其他常见症状：", "Iba pang karaniwang sintomas:", "Các triệu chứng phổ biến khác:", "다른 흔한 증상:", "Другие частые симптомы:"),
    sc_readnih: row("Read on NIH MedlinePlus ›", "Leer en NIH MedlinePlus ›", "Lire sur NIH MedlinePlus ›", "在 NIH MedlinePlus 上阅读 ›", "Basahin sa NIH MedlinePlus ›", "Đọc trên NIH MedlinePlus ›", "NIH MedlinePlus에서 읽기 ›", "Читать на NIH MedlinePlus ›"),
    sc_fit_well: row("pain fits well", "el dolor coincide bien", "la douleur correspond bien", "疼痛很吻合", "bagay ang antas ng sakit", "mức đau khớp tốt", "통증이 잘 맞음", "боль хорошо совпадает"),
    sc_fit_partial: row("pain a partial fit", "el dolor coincide en parte", "la douleur correspond en partie", "疼痛部分吻合", "bahagyang bagay ang sakit", "mức đau khớp một phần", "통증이 부분적으로 맞음", "боль частично совпадает"),
    sc_fit_differs: row("pain differs", "el dolor difiere", "la douleur diffère", "疼痛不吻合", "iba ang antas ng sakit", "mức đau khác", "통증이 다름", "боль отличается"),
    sc_flag_age: row("common in your age group", "común en tu grupo de edad", "fréquent dans votre tranche d'âge", "在您的年龄段常见", "karaniwan sa iyong pangkat ng edad", "phổ biến ở nhóm tuổi của bạn", "해당 연령대에서 흔함", "часто в вашей возрастной группе"),
    sc_flag_sex: row("common in your sex", "común en tu sexo", "fréquent pour votre sexe", "在您的性别中常见", "karaniwan sa iyong kasarian", "phổ biến ở giới tính của bạn", "해당 성별에서 흔함", "часто у вашего пола"),
    sc_search: row("Search symptoms (e.g. cough, nausea)…", "Buscar síntomas (p. ej., tos, náuseas)…", "Rechercher des symptômes (ex. : toux, nausée)…", "搜索症状（例如咳嗽、恶心）…", "Maghanap ng sintomas (hal. ubo, pagduduwal)…", "Tìm triệu chứng (vd: ho, buồn nôn)…", "증상 검색 (예: 기침, 메스꺼움)…", "Поиск симптомов (напр., кашель, тошнота)…"),
    sc_none: row("No symptoms added yet. Search above to add what you’re experiencing.", "Aún no has añadido síntomas. Busca arriba para agregar lo que sientes.", "Aucun symptôme ajouté pour l'instant. Recherchez ci-dessus pour ajouter ce que vous ressentez.", "尚未添加症状。在上方搜索以添加你的感受。", "Wala pang naidadagdag na sintomas. Maghanap sa itaas upang idagdag ang iyong nararamdaman.", "Chưa thêm triệu chứng nào. Tìm ở trên để thêm điều bạn đang gặp.", "아직 추가된 증상이 없습니다. 위에서 검색하여 겪고 있는 증상을 추가하세요.", "Симптомы ещё не добавлены. Найдите выше, чтобы добавить то, что вы чувствуете."),
    sc_addmore: row("Add one or more symptoms to see possible matching conditions.", "Añade uno o más síntomas para ver posibles afecciones coincidentes.", "Ajoutez un ou plusieurs symptômes pour voir les affections possibles.", "添加一个或多个症状以查看可能匹配的病症。", "Magdagdag ng isa o higit pang sintomas upang makita ang mga posibleng tumutugmang kondisyon.", "Thêm một hoặc nhiều triệu chứng để xem các tình trạng có thể phù hợp.", "하나 이상의 증상을 추가하면 가능한 관련 질환을 볼 수 있습니다.", "Добавьте один или несколько симптомов, чтобы увидеть возможные подходящие состояния."),
    sc_nomatch: row("No listed condition matches those symptoms together. That doesn’t rule anything out — see a clinician if you’re concerned.", "Ninguna afección de la lista coincide con esos síntomas en conjunto. Eso no descarta nada; consulta a un médico si te preocupa.", "Aucune affection listée ne correspond à ces symptômes ensemble. Cela n'exclut rien : consultez un médecin en cas d'inquiétude.", "列出的病症中没有能同时匹配这些症状的。这并不能排除任何情况——如有担心请就医。", "Walang nakalistang kondisyon na tumutugma sa mga sintomas na iyon nang magkasama. Hindi nito naaalis ang anuman — magpatingin sa doktor kung nag-aalala ka.", "Không có tình trạng nào trong danh sách khớp với các triệu chứng đó cùng lúc. Điều đó không loại trừ điều gì — hãy đi khám nếu bạn lo lắng.", "그 증상들을 함께 만족하는 등록된 질환이 없습니다. 그렇다고 아무것도 배제되는 것은 아니니 걱정되면 진료를 받으세요.", "Ни одно из перечисленных состояний не соответствует этим симптомам вместе. Это ничего не исключает — обратитесь к врачу, если беспокоитесь."),
    sc_tip: row(
      "<b>Symptom Checker.</b> Add the symptoms you’re feeling to see possible conditions, how serious they may be, and where to get care.",
      "<b>Verificador de síntomas.</b> Añade los síntomas que sientes para ver posibles afecciones, su gravedad y dónde recibir atención.",
      "<b>Vérificateur de symptômes.</b> Ajoutez les symptômes que vous ressentez pour voir les affections possibles, leur gravité et où consulter.",
      "<b>症状检查器。</b> 添加你的症状，查看可能的病症、严重程度以及就医去处。",
      "<b>Tagasuri ng Sintomas.</b> Idagdag ang mga sintomas na nararamdaman mo upang makita ang mga posibleng kondisyon, kung gaano kalubha, at kung saan magpapagamot.",
      "<b>Trình kiểm tra triệu chứng.</b> Thêm các triệu chứng bạn đang gặp để xem các tình trạng có thể, mức độ nghiêm trọng và nơi khám chữa.",
      "<b>증상 검사기.</b> 느끼는 증상을 추가하면 가능한 질환, 심각도, 진료받을 곳을 확인할 수 있습니다.",
      "<b>Проверка симптомов.</b> Добавьте симптомы, которые вы ощущаете, чтобы увидеть возможные состояния, их серьёзность и где получить помощь."),
    sc_disc: row(
      "<b>Not a diagnosis.</b> This tool ranks conditions by how many of your selected symptoms they commonly involve — it cannot diagnose you, weigh how serious a symptom is, or account for your full history. Many conditions share symptoms. Use it to prepare for a conversation with a clinician, and seek professional or emergency care for anything severe, sudden, or worrying.",
      "<b>No es un diagnóstico.</b> Esta herramienta clasifica las afecciones según cuántos de tus síntomas seleccionados suelen implicar; no puede diagnosticarte, evaluar la gravedad de un síntoma ni considerar todo tu historial. Muchas afecciones comparten síntomas. Úsala para prepararte para hablar con un médico y busca atención profesional o de emergencia ante cualquier cosa grave, repentina o preocupante.",
      "<b>Ce n'est pas un diagnostic.</b> Cet outil classe les affections selon le nombre de vos symptômes sélectionnés qu'elles impliquent habituellement ; il ne peut pas vous diagnostiquer, évaluer la gravité d'un symptôme ni tenir compte de vos antécédents. De nombreuses affections partagent des symptômes. Utilisez-le pour préparer un échange avec un médecin, et consultez un professionnel ou les urgences pour tout ce qui est grave, soudain ou inquiétant.",
      "<b>这不是诊断。</b> 本工具根据你所选症状与各病症的常见关联程度进行排序，无法为你诊断、判断症状的严重程度，也无法考虑你的完整病史。许多病症有相同症状。请用它为就医对话做准备，如遇严重、突发或令人担忧的情况请寻求专业或急诊救治。",
      "<b>Hindi ito diagnosis.</b> Isinasaayos ng tool na ito ang mga kondisyon batay sa dami ng napili mong sintomas na karaniwang kaugnay ng mga ito — hindi ka nito madi-diagnose, matimbang ang kalubhaan ng sintomas, o maisaalang-alang ang buong kasaysayan mo. Maraming kondisyon ang nagbabahagi ng sintomas. Gamitin ito upang maghanda sa pakikipag-usap sa doktor, at humingi ng propesyonal o emergency na pangangalaga para sa anumang malubha, biglaan, o nakababahala.",
      "<b>Đây không phải chẩn đoán.</b> Công cụ này xếp hạng các tình trạng theo số triệu chứng bạn chọn mà chúng thường liên quan — nó không thể chẩn đoán, đánh giá mức độ nghiêm trọng của triệu chứng, hay xét toàn bộ tiền sử của bạn. Nhiều tình trạng có chung triệu chứng. Hãy dùng nó để chuẩn bị trao đổi với bác sĩ, và tìm chăm sóc chuyên môn hoặc cấp cứu cho bất cứ điều gì nghiêm trọng, đột ngột hoặc đáng lo.",
      "<b>진단이 아닙니다.</b> 이 도구는 선택한 증상이 각 질환과 흔히 관련되는 정도로 순위를 매길 뿐, 진단하거나 증상의 심각도를 판단하거나 전체 병력을 반영하지 못합니다. 많은 질환이 증상을 공유합니다. 의료진과의 상담을 준비하는 데 사용하고, 심각하거나 갑작스럽거나 걱정되는 증상은 전문 또는 응급 진료를 받으세요.",
      "<b>Это не диагноз.</b> Инструмент ранжирует состояния по тому, со сколькими из выбранных вами симптомов они обычно связаны — он не может поставить диагноз, оценить серьёзность симптома или учесть весь ваш анамнез. Многие состояния имеют общие симптомы. Используйте его для подготовки к разговору с врачом и обращайтесь за профессиональной или неотложной помощью при всём серьёзном, внезапном или тревожном."),

    // ---- A–Z index: heading used when a script has no useful initial letter (zh/ko) ----
    az_all: row("All conditions (A–Z)", "Todas las afecciones (A–Z)", "Toutes les affections (A–Z)", "全部疾病（按拼音排序）", "Lahat ng kondisyon (A–Z)", "Tất cả tình trạng (A–Z)", "전체 질환 (가나다순)", "Все состояния (А–Я)"),

    // ---- AI-translation warning banner ----
    ai_warn_strong: row("AI-translated.", "Traducido por IA.", "Traduit par IA.", "由 AI 翻译。", "Isinalin ng AI.", "Dịch bởi AI.", "AI 번역.", "Переведено ИИ."),
    ai_warn_body: row(
      "This page was translated automatically and may be inaccurate. For the fullest meaning, read it in English.",
      "Esta página se tradujo automáticamente y puede ser inexacta. Para el significado completo, léela en inglés.",
      "Cette page a été traduite automatiquement et peut être inexacte. Pour le sens complet, lisez-la en anglais.",
      "本页面由机器自动翻译，可能不准确。若需最完整的含义，请阅读英文原文。",
      "Awtomatikong isinalin ang pahinang ito at maaaring hindi tumpak. Para sa pinakaganap na kahulugan, basahin ito sa Ingles.",
      "Trang này được dịch tự động và có thể không chính xác. Để hiểu đầy đủ nhất, hãy đọc bằng tiếng Anh.",
      "이 페이지는 자동 번역되어 부정확할 수 있습니다. 가장 정확한 의미는 영어로 확인하세요.",
      "Эта страница переведена автоматически и может содержать неточности. Для наиболее точного смысла читайте на английском."),

    // ---- home page ----
    home_what_h:    row("What this is", "Qué es esto", "Ce que c'est", "这是什么", "Ano ito", "Đây là gì", "이것은 무엇인가", "Что это"),
    home_how_h:     row("How it works", "Cómo funciona", "Comment ça marche", "如何使用", "Paano ito gumagana", "Cách hoạt động", "이용 방법", "Как это работает"),
    home_sources_h: row("Built on trusted sources", "Basado en fuentes confiables", "Fondé sur des sources fiables", "基于可信来源", "Nakabatay sa mapagkakatiwalaang mga sanggunian", "Dựa trên nguồn đáng tin cậy", "신뢰할 수 있는 출처 기반", "На основе надёжных источников"),
    home_hero_cta:  row("Explore Symptoms »", "Explorar síntomas »", "Explorer les symptômes »", "浏览症状 »", "Tuklasin ang mga Sintomas »", "Khám phá triệu chứng »", "증상 살펴보기 »", "Изучить симптомы »"),
    home_browse:    row("Browse symptom categories »", "Explorar categorías de síntomas »", "Parcourir les catégories de symptômes »", "浏览症状分类 »", "Mag-browse ng mga kategorya ng sintomas »", "Duyệt danh mục triệu chứng »", "증상 카테고리 보기 »", "Просмотреть категории симптомов »"),
    home_step1: row("Choose the category that best matches what you're feeling.", "Elige la categoría que mejor coincida con lo que sientes.", "Choisissez la catégorie qui correspond le mieux à ce que vous ressentez.", "选择最符合你感受的类别。", "Piliin ang kategoryang pinakatugma sa nararamdaman mo.", "Chọn danh mục phù hợp nhất với cảm giác của bạn.", "지금 느끼는 것과 가장 잘 맞는 카테고리를 선택하세요.", "Выберите категорию, которая лучше всего соответствует вашим ощущениям."),
    home_step2: row("Browse the symptoms and tap any one to expand it.", "Explora los síntomas y toca cualquiera para ampliarlo.", "Parcourez les symptômes et touchez-en un pour le développer.", "浏览症状，点击任意一项展开。", "Tingnan ang mga sintomas at pindutin ang alinman upang palawakin.", "Duyệt các triệu chứng và chạm vào bất kỳ mục nào để mở rộng.", "증상을 살펴보고 원하는 항목을 눌러 펼치세요.", "Просматривайте симптомы и нажмите любой, чтобы раскрыть."),
    home_step3: row("Read what it generally means, what it may point to, and when to seek care.", "Lee qué significa en general, a qué puede apuntar y cuándo buscar atención.", "Découvrez ce que cela signifie généralement, ce que cela peut indiquer et quand consulter.", "了解它通常意味着什么、可能提示什么，以及何时就医。", "Basahin kung ano ang karaniwang ibig sabihin, kung ano ang maaaring ituro, at kung kailan magpatingin.", "Đọc ý nghĩa chung, điều có thể gợi ý và khi nào cần đi khám.", "그것이 일반적으로 무엇을 뜻하는지, 무엇을 시사할 수 있는지, 언제 진료를 받아야 하는지 읽어 보세요.", "Узнайте, что это обычно значит, на что может указывать и когда обращаться за помощью."),

    // ---- categories menu ----
    gs_h1:   row("Select a Symptom Category", "Selecciona una categoría de síntomas", "Choisissez une catégorie de symptômes", "选择症状类别", "Pumili ng Kategorya ng Sintomas", "Chọn một danh mục triệu chứng", "증상 카테고리 선택", "Выберите категорию симптомов"),
    gs_lead: row("Choose the area that best matches what you're experiencing. Each page lists common symptoms and what they may mean.", "Elige el área que mejor coincida con lo que experimentas. Cada página enumera síntomas comunes y lo que pueden significar.", "Choisissez le domaine qui correspond le mieux à ce que vous ressentez. Chaque page répertorie les symptômes courants et leur signification possible.", "选择最符合你情况的领域。每个页面都列出常见症状及其可能的含义。", "Piliin ang bahaging pinakatugma sa nararanasan mo. Bawat pahina ay naglilista ng karaniwang sintomas at ang maaaring kahulugan ng mga ito.", "Chọn lĩnh vực phù hợp nhất với những gì bạn đang gặp. Mỗi trang liệt kê các triệu chứng phổ biến và ý nghĩa có thể có.", "지금 겪고 있는 것과 가장 잘 맞는 영역을 선택하세요. 각 페이지에는 흔한 증상과 그 의미가 정리되어 있습니다.", "Выберите область, которая лучше всего соответствует вашему состоянию. На каждой странице перечислены частые симптомы и их возможное значение."),
    tile_resp: row("Respiratory Symptoms", "Síntomas respiratorios", "Symptômes respiratoires", "呼吸道症状", "Mga Sintomas sa Paghinga", "Triệu chứng hô hấp", "호흡기 증상", "Респираторные симптомы"),
    tile_dig:  row("Digestive Symptoms", "Síntomas digestivos", "Symptômes digestifs", "消化系统症状", "Mga Sintomas sa Panunaw", "Triệu chứng tiêu hóa", "소화기 증상", "Симптомы пищеварения"),
    tile_pain: row("Pain & Headaches", "Dolor y dolores de cabeza", "Douleurs et maux de tête", "疼痛与头痛", "Sakit at Sakit ng Ulo", "Đau & Nhức đầu", "통증 및 두통", "Боль и головные боли"),
    tile_skin: row("Skin Symptoms", "Síntomas de la piel", "Symptômes cutanés", "皮肤症状", "Mga Sintomas sa Balat", "Triệu chứng da", "피부 증상", "Кожные симптомы"),
    tile_fever: row("Fever & Fatigue", "Fiebre y fatiga", "Fièvre et fatigue", "发热与乏力", "Lagnat at Pagkapagod", "Sốt & Mệt mỏi", "발열 및 피로", "Лихорадка и усталость"),
    tile_mental: row("Mood & Mental Symptoms", "Síntomas de ánimo y salud mental", "Symptômes de l'humeur et mentaux", "情绪与心理症状", "Mga Sintomas sa Kalooban at Isip", "Triệu chứng tâm trạng & tâm thần", "기분 및 정신 증상", "Симптомы настроения и психики"),
    tile_go:   row("View symptoms ›", "Ver síntomas ›", "Voir les symptômes ›", "查看症状 ›", "Tingnan ang mga sintomas ›", "Xem triệu chứng ›", "증상 보기 ›", "Смотреть симптомы ›"),
    // ---- directory + new pages + search (directory.html, search.js) ----
    nav_directory:  row("Directory", "Directorio", "Répertoire", "目录", "Direktoryo", "Danh mục", "사이트맵", "Указатель"),
    dir_title:      row("Site Directory", "Directorio del sitio", "Répertoire du site", "网站目录", "Direktoryo ng Site", "Danh mục trang web", "사이트 디렉터리", "Карта сайта"),
    dir_lead:       row("Every page on Symptom Finder, in one place.", "Todas las páginas de Symptom Finder en un solo lugar.", "Toutes les pages de Symptom Finder au même endroit.", "Symptom Finder 的所有页面，尽在一处。", "Lahat ng pahina ng Symptom Finder sa isang lugar.", "Tất cả các trang của Symptom Finder ở một nơi.", "Symptom Finder의 모든 페이지를 한곳에 모았습니다.", "Все страницы Symptom Finder в одном месте."),
    dir_sec_main:   row("Main", "Principal", "Principal", "主要", "Pangunahin", "Chính", "메인", "Основное"),
    dir_sec_cats:   row("Symptom categories", "Categorías de síntomas", "Catégories de symptômes", "症状分类", "Mga kategorya ng sintomas", "Danh mục triệu chứng", "증상 카테고리", "Категории симптомов"),
    dir_sec_tools:  row("Tools & guides", "Herramientas y guías", "Outils et guides", "工具与指南", "Mga tool at gabay", "Công cụ & hướng dẫn", "도구 및 안내", "Инструменты и справочники"),
    dir_sec_info:   row("Information", "Información", "Informations", "信息", "Impormasyon", "Thông tin", "정보", "Информация"),
    otc_title:      row("OTC Medication Guide", "Guía de medicamentos sin receta", "Guide des médicaments en vente libre", "非处方药指南", "Gabay sa Gamot na OTC", "Hướng dẫn thuốc không kê đơn", "일반의약품 가이드", "Руководство по безрецептурным лекарствам"),
    glossary_title: row("Medical Glossary", "Glosario médico", "Glossaire médical", "医学术语表", "Glosaryong Medikal", "Thuật ngữ y khoa", "의학 용어집", "Медицинский глоссарий"),
    privacy_title:  row("Privacy", "Privacidad", "Confidentialité", "隐私", "Privacy", "Quyền riêng tư", "개인정보", "Конфиденциальность"),
    search_ph:      row("Search symptoms, ailments, pages…", "Buscar síntomas, enfermedades, páginas…", "Rechercher symptômes, maladies, pages…", "搜索症状、疾病、页面…", "Maghanap ng sintomas, sakit, pahina…", "Tìm triệu chứng, bệnh, trang…", "증상, 질환, 페이지 검색…", "Поиск симптомов, болезней, страниц…"),
    search_aria:    row("Search the site", "Buscar en el sitio", "Rechercher sur le site", "站内搜索", "Maghanap sa site", "Tìm kiếm trên trang", "사이트 검색", "Поиск по сайту"),
    search_none:    row("No matches — try another word.", "Sin resultados — prueba otra palabra.", "Aucun résultat — essayez un autre mot.", "无结果 — 换个词试试。", "Walang tugma — subukan ang ibang salita.", "Không có kết quả — thử từ khác.", "일치하는 항목 없음 — 다른 단어로 시도하세요.", "Ничего не найдено — попробуйте другое слово."),
    search_g_pages: row("Pages", "Páginas", "Pages", "页面", "Mga Pahina", "Trang", "페이지", "Страницы"),
    search_g_ail:   row("Ailments", "Enfermedades", "Maladies", "疾病", "Mga Sakit", "Bệnh", "질환", "Болезни"),
    search_g_sym:   row("Symptoms", "Síntomas", "Symptômes", "症状", "Mga Sintomas", "Triệu chứng", "증상", "Симптомы"),
    // ---- privacy page (privacy.html) ----
    privacy_lead:   row("How Symptom Finder handles your information — in short, it doesn't collect any.", "Cómo Symptom Finder maneja tu información: en resumen, no recopila nada.", "Comment Symptom Finder traite vos informations : en bref, il n'en collecte aucune.", "Symptom Finder 如何处理您的信息——简而言之，它不收集任何信息。", "Kung paano hinahawakan ng Symptom Finder ang iyong impormasyon — sa madaling salita, wala itong kinokolekta.", "Cách Symptom Finder xử lý thông tin của bạn — nói ngắn gọn, nó không thu thập gì cả.", "Symptom Finder가 정보를 다루는 방식 — 요컨대, 아무것도 수집하지 않습니다.", "Как Symptom Finder обращается с вашими данными — если коротко, он ничего не собирает."),
    privacy_h1:     row("No accounts, no tracking", "Sin cuentas, sin rastreo", "Aucun compte, aucun suivi", "无账户，无追踪", "Walang account, walang pagsubaybay", "Không tài khoản, không theo dõi", "계정 없음, 추적 없음", "Без аккаунтов и отслеживания"),
    privacy_p1:     row("<b>Symptom Finder has no accounts, no ads, no analytics, and no third-party trackers or cookies.</b> We do not collect, store, or transmit any personal information about you, and we cannot identify you.", "<b>Symptom Finder no tiene cuentas, anuncios, analíticas ni rastreadores o cookies de terceros.</b> No recopilamos, almacenamos ni transmitimos ninguna información personal sobre ti, y no podemos identificarte.", "<b>Symptom Finder n'a aucun compte, aucune publicité, aucune analyse et aucun traceur ou cookie tiers.</b> Nous ne collectons, ne stockons ni ne transmettons aucune information personnelle vous concernant, et nous ne pouvons pas vous identifier.", "<b>Symptom Finder 没有账户、没有广告、没有分析统计，也没有任何第三方追踪器或 Cookie。</b>我们不收集、存储或传输任何关于您的个人信息，也无法识别您的身份。", "<b>Ang Symptom Finder ay walang account, walang ad, walang analytics, at walang third-party na tracker o cookie.</b> Hindi kami nangongolekta, nag-iimbak, o nagpapadala ng anumang personal na impormasyon tungkol sa iyo, at hindi ka namin makikilala.", "<b>Symptom Finder không có tài khoản, không quảng cáo, không phân tích và không có trình theo dõi hay cookie của bên thứ ba.</b> Chúng tôi không thu thập, lưu trữ hay truyền bất kỳ thông tin cá nhân nào về bạn, và không thể nhận dạng bạn.", "<b>Symptom Finder에는 계정도, 광고도, 분석도, 제3자 추적기나 쿠키도 없습니다.</b> 당사는 귀하에 관한 어떠한 개인정보도 수집·저장·전송하지 않으며, 귀하를 식별할 수 없습니다.", "<b>У Symptom Finder нет аккаунтов, рекламы, аналитики и сторонних трекеров или файлов cookie.</b> Мы не собираем, не храним и не передаём никакую личную информацию о вас и не можем вас идентифицировать."),
    privacy_h2:     row("What stays on your device", "Lo que permanece en tu dispositivo", "Ce qui reste sur votre appareil", "留在您设备上的内容", "Ang nananatili sa iyong device", "Những gì ở lại trên thiết bị của bạn", "기기에 남는 것", "Что остаётся на вашем устройстве"),
    privacy_p2:     row("Your choices — language, display settings, and anything you enter in the Symptom Checker (age, sex, and symptoms) — are saved only in your browser's local storage, on your own device. They never leave your device and are never sent to us. Clearing your browser data removes them.", "Tus elecciones —idioma, ajustes de visualización y todo lo que introduces en el Comprobador de síntomas (edad, sexo y síntomas)— se guardan solo en el almacenamiento local de tu navegador, en tu propio dispositivo. Nunca salen de tu dispositivo ni se nos envían. Borrar los datos del navegador los elimina.", "Vos choix — langue, paramètres d'affichage et tout ce que vous saisissez dans le Vérificateur de symptômes (âge, sexe et symptômes) — sont enregistrés uniquement dans le stockage local de votre navigateur, sur votre propre appareil. Ils ne quittent jamais votre appareil et ne nous sont jamais envoyés. Effacer les données de votre navigateur les supprime.", "您的选择——语言、显示设置以及您在症状检查器中输入的任何内容（年龄、性别和症状）——仅保存在您浏览器的本地存储中，位于您自己的设备上。它们永远不会离开您的设备，也不会发送给我们。清除浏览器数据即可将其删除。", "Ang iyong mga pinili — wika, mga setting ng display, at anumang inilagay mo sa Symptom Checker (edad, kasarian, at mga sintomas) — ay iniimbak lamang sa local storage ng iyong browser, sa sarili mong device. Hindi ito umaalis sa iyong device at hindi ipinapadala sa amin. Ang pag-clear ng data ng iyong browser ay nag-aalis nito.", "Các lựa chọn của bạn — ngôn ngữ, cài đặt hiển thị và mọi thứ bạn nhập vào Symptom Checker (tuổi, giới tính và triệu chứng) — chỉ được lưu trong bộ nhớ cục bộ của trình duyệt, trên chính thiết bị của bạn. Chúng không bao giờ rời khỏi thiết bị và không bao giờ được gửi cho chúng tôi. Xóa dữ liệu trình duyệt sẽ xóa chúng.", "귀하의 선택 — 언어, 화면 설정, 그리고 증상 검사기에 입력하는 모든 것(나이, 성별, 증상) — 은 오직 귀하 기기의 브라우저 로컬 저장소에만 저장됩니다. 이 정보는 기기를 벗어나지 않으며 당사로 전송되지 않습니다. 브라우저 데이터를 지우면 삭제됩니다.", "Ваши настройки — язык, параметры отображения и всё, что вы вводите в «Проверку симптомов» (возраст, пол и симптомы), — сохраняются только в локальном хранилище вашего браузера, на вашем устройстве. Они никогда не покидают устройство и не отправляются нам. Очистка данных браузера удаляет их."),
    privacy_h3:     row("Find Care and maps", "Buscar atención y mapas", "Trouver des soins et cartes", "查找医疗与地图", "Find Care at mga mapa", "Tìm cơ sở y tế và bản đồ", "진료 찾기와 지도", "Поиск помощи и карты"),
    privacy_p3:     row("The Find Care page contacts an outside service only when you choose to search. Your typed location (and, if you open a map, your symptom list) is sent from your browser directly to Google Maps or OpenStreetMap to find nearby facilities, under their own privacy policies — not through us.", "La página Buscar atención contacta con un servicio externo solo cuando eliges buscar. Tu ubicación escrita (y, si abres un mapa, tu lista de síntomas) se envía desde tu navegador directamente a Google Maps u OpenStreetMap para encontrar centros cercanos, bajo sus propias políticas de privacidad, no a través de nosotros.", "La page Trouver des soins contacte un service externe uniquement lorsque vous choisissez de rechercher. Votre localisation saisie (et, si vous ouvrez une carte, votre liste de symptômes) est envoyée depuis votre navigateur directement à Google Maps ou OpenStreetMap pour trouver des établissements proches, selon leurs propres politiques de confidentialité, et non par notre intermédiaire.", "「查找医疗」页面仅在您选择搜索时才会联系外部服务。您输入的位置（以及，如果您打开地图，您的症状列表）会从您的浏览器直接发送到 Google 地图或 OpenStreetMap 以查找附近的机构，受其各自的隐私政策约束，而非通过我们。", "Ang pahinang Find Care ay nakikipag-ugnayan sa panlabas na serbisyo lamang kapag pinili mong maghanap. Ang iyong itinype na lokasyon (at, kung magbubukas ka ng mapa, ang listahan ng iyong mga sintomas) ay ipinapadala mula sa iyong browser nang direkta sa Google Maps o OpenStreetMap upang maghanap ng malalapit na pasilidad, sa ilalim ng kanilang sariling mga patakaran sa privacy — hindi sa pamamagitan namin.", "Trang Tìm cơ sở y tế chỉ liên hệ dịch vụ bên ngoài khi bạn chọn tìm kiếm. Vị trí bạn nhập (và, nếu bạn mở bản đồ, danh sách triệu chứng của bạn) được gửi từ trình duyệt của bạn trực tiếp đến Google Maps hoặc OpenStreetMap để tìm cơ sở gần đó, theo chính sách bảo mật của riêng họ — không thông qua chúng tôi.", "진료 찾기 페이지는 귀하가 검색을 선택할 때만 외부 서비스에 연결됩니다. 귀하가 입력한 위치(그리고 지도를 열 경우 증상 목록)는 브라우저에서 Google 지도나 OpenStreetMap으로 직접 전송되어 주변 시설을 찾으며, 이는 당사가 아니라 해당 서비스의 개인정보 정책에 따릅니다.", "Страница «Найти помощь» обращается к внешнему сервису только когда вы решаете выполнить поиск. Введённое вами местоположение (и, если вы откроете карту, список симптомов) отправляется из вашего браузера напрямую в Google Maps или OpenStreetMap для поиска ближайших учреждений, согласно их собственным политикам конфиденциальности, а не через нас."),
    privacy_h4:     row("Links to other sites", "Enlaces a otros sitios", "Liens vers d'autres sites", "指向其他网站的链接", "Mga link sa ibang site", "Liên kết đến trang khác", "다른 사이트로의 링크", "Ссылки на другие сайты"),
    privacy_p4:     row("Pages link to trusted third-party sources such as NIH MedlinePlus, Mayo Clinic, and the NHS. When you follow a link, that website's own privacy policy applies.", "Las páginas enlazan a fuentes confiables de terceros como NIH MedlinePlus, Mayo Clinic y el NHS. Cuando sigues un enlace, se aplica la política de privacidad de ese sitio web.", "Les pages renvoient à des sources tierces fiables telles que NIH MedlinePlus, Mayo Clinic et le NHS. Lorsque vous suivez un lien, la politique de confidentialité de ce site s'applique.", "页面链接到可信的第三方来源，如 NIH MedlinePlus、Mayo Clinic 和 NHS。当您点击链接时，将适用该网站自己的隐私政策。", "Ang mga pahina ay naglilink sa mapagkakatiwalaang third-party na pinagkukunan tulad ng NIH MedlinePlus, Mayo Clinic, at NHS. Kapag sumunod ka sa isang link, ang sariling patakaran sa privacy ng website na iyon ang naaangkop.", "Các trang liên kết đến những nguồn đáng tin cậy của bên thứ ba như NIH MedlinePlus, Mayo Clinic và NHS. Khi bạn nhấp vào một liên kết, chính sách bảo mật của trang web đó sẽ được áp dụng.", "페이지는 NIH MedlinePlus, Mayo Clinic, NHS 같은 신뢰할 수 있는 제3자 출처로 연결됩니다. 링크를 따라가면 해당 웹사이트의 개인정보 정책이 적용됩니다.", "Страницы ссылаются на надёжные сторонние источники, такие как NIH MedlinePlus, Mayo Clinic и NHS. Когда вы переходите по ссылке, действует политика конфиденциальности того сайта."),
    privacy_h5:     row("Offline and installed use", "Uso sin conexión e instalado", "Utilisation hors ligne et installée", "离线与已安装使用", "Offline at naka-install na paggamit", "Sử dụng ngoại tuyến và đã cài đặt", "오프라인 및 설치 사용", "Офлайн и установленное приложение"),
    privacy_p5:     row("If you install Symptom Finder or use it offline, its files are cached in your browser for your convenience. No usage data is collected in the process.", "Si instalas Symptom Finder o lo usas sin conexión, sus archivos se almacenan en caché en tu navegador para tu comodidad. No se recopilan datos de uso en el proceso.", "Si vous installez Symptom Finder ou l'utilisez hors ligne, ses fichiers sont mis en cache dans votre navigateur pour votre confort. Aucune donnée d'utilisation n'est collectée au cours de ce processus.", "如果您安装 Symptom Finder 或离线使用，其文件会缓存在您的浏览器中以方便使用。此过程中不会收集任何使用数据。", "Kung i-install mo ang Symptom Finder o gamitin ito offline, ang mga file nito ay naka-cache sa iyong browser para sa iyong kaginhawaan. Walang data ng paggamit na kinokolekta sa proseso.", "Nếu bạn cài đặt Symptom Finder hoặc dùng ngoại tuyến, các tệp của nó được lưu trong bộ nhớ đệm trình duyệt để bạn tiện sử dụng. Không có dữ liệu sử dụng nào được thu thập trong quá trình này.", "Symptom Finder를 설치하거나 오프라인으로 사용하면 편의를 위해 파일이 브라우저에 캐시됩니다. 이 과정에서 사용 데이터는 수집되지 않습니다.", "Если вы установите Symptom Finder или используете его офлайн, его файлы кэшируются в вашем браузере для удобства. Никакие данные об использовании при этом не собираются."),
    privacy_h6:     row("Your rights, data retention, and legal notes", "Tus derechos, conservación de datos y notas legales", "Vos droits, conservation des données et notes juridiques", "您的权利、数据保留与法律说明", "Ang iyong mga karapatan, pagpapanatili ng data, at legal na paalala", "Quyền của bạn, lưu giữ dữ liệu và lưu ý pháp lý", "귀하의 권리, 데이터 보관 및 법적 고지", "Ваши права, хранение данных и юридические примечания"),
    privacy_p6:     row("Because Symptom Finder collects and holds no personal data, there is nothing for us to retain, sell, or share, and nothing on our side to access, correct, or delete. Your settings and entries live only in your browser and are removed when you clear your browser data — that is your control over access, correction, and deletion. We never sell or share personal information for advertising, so there is nothing to opt out of, and we transfer no data across borders (the Find Care page contacts Google Maps or OpenStreetMap directly from your browser under their own policies). Rights under laws such as the GDPR (EU/UK) and CCPA/CPRA (California) are effectively moot here because no personal data is processed; even so, you can contact us at jacobmoonbusiness@gmail.com with any question or complaint.", "Como Symptom Finder no recopila ni conserva datos personales, no hay nada que retengamos, vendamos o compartamos, ni nada de nuestro lado que puedas consultar, corregir o eliminar. Tus ajustes y entradas viven solo en tu navegador y se eliminan al borrar los datos del navegador: ese es tu control de acceso, corrección y eliminación. Nunca vendemos ni compartimos información personal con fines publicitarios, así que no hay nada de lo que optar por excluirse, y no transferimos datos a otros países (la página Buscar atención contacta con Google Maps u OpenStreetMap directamente desde tu navegador, bajo sus propias políticas). Los derechos de leyes como el RGPD (UE/RU) y la CCPA/CPRA (California) son aquí irrelevantes porque no se procesan datos personales; aun así, puedes escribirnos a jacobmoonbusiness@gmail.com con cualquier duda o reclamación.", "Comme Symptom Finder ne collecte ni ne conserve aucune donnée personnelle, il n'y a rien à conserver, vendre ou partager, ni rien de notre côté à consulter, corriger ou supprimer. Vos réglages et saisies ne vivent que dans votre navigateur et sont supprimés lorsque vous effacez ses données : c'est là votre contrôle d'accès, de correction et de suppression. Nous ne vendons ni ne partageons jamais d'informations personnelles à des fins publicitaires — il n'y a donc rien à refuser — et nous ne transférons aucune donnée à l'étranger (la page Trouver des soins contacte Google Maps ou OpenStreetMap directement depuis votre navigateur, selon leurs propres politiques). Les droits issus de lois comme le RGPD (UE/RU) et la CCPA/CPRA (Californie) sont ici sans objet puisqu'aucune donnée personnelle n'est traitée ; vous pouvez néanmoins nous écrire à jacobmoonbusiness@gmail.com pour toute question ou réclamation.", "由于 Symptom Finder 不收集也不保存任何个人数据，我们没有任何数据可保留、出售或共享，我们这边也没有可供访问、更正或删除的个人信息。您的设置和输入仅存在于您的浏览器中，清除浏览器数据时即被删除——这就是您对访问、更正和删除的控制。我们绝不为广告目的出售或共享个人信息，因此没有可退出的选项；我们也不跨境传输数据（「查找医疗」页面直接从您的浏览器联系 Google 地图或 OpenStreetMap，受其各自政策约束）。由于不处理任何个人数据，GDPR（欧盟/英国）和 CCPA/CPRA（加州）等法律赋予的权利在此实际上无从适用；即便如此，您仍可通过 jacobmoonbusiness@gmail.com 就任何问题或投诉与我们联系。", "Dahil ang Symptom Finder ay walang kinokolekta o iniimbak na personal na data, wala kaming pinananatili, ibinebenta, o ibinabahagi, at walang sa aming panig na maa-access, maitatama, o mabubura. Ang iyong mga setting at entry ay nasa iyong browser lamang at naaalis kapag nilinis mo ang data ng browser — iyan ang iyong kontrol sa access, pagtatama, at pagbura. Hindi kami nagbebenta o nagbabahagi ng personal na impormasyon para sa advertising, kaya walang i-o-opt out, at wala kaming inililipat na data sa ibang bansa (ang pahinang Find Care ay direktang nakikipag-ugnayan sa Google Maps o OpenStreetMap mula sa iyong browser, sa ilalim ng kanilang mga patakaran). Ang mga karapatan sa ilalim ng mga batas tulad ng GDPR (EU/UK) at CCPA/CPRA (California) ay wala nang saysay dito dahil walang personal na data na pinoproseso; gayunpaman, maaari mo kaming kontakin sa jacobmoonbusiness@gmail.com para sa anumang tanong o reklamo.", "Vì Symptom Finder không thu thập hay lưu giữ dữ liệu cá nhân nào, nên không có gì để chúng tôi giữ lại, bán hoặc chia sẻ, và không có gì ở phía chúng tôi để truy cập, chỉnh sửa hay xóa. Cài đặt và mục nhập của bạn chỉ tồn tại trong trình duyệt và bị xóa khi bạn xóa dữ liệu trình duyệt — đó là quyền kiểm soát truy cập, chỉnh sửa và xóa của bạn. Chúng tôi không bao giờ bán hay chia sẻ thông tin cá nhân cho quảng cáo, nên không có gì để từ chối, và chúng tôi không chuyển dữ liệu ra nước ngoài (trang Tìm cơ sở y tế liên hệ trực tiếp Google Maps hoặc OpenStreetMap từ trình duyệt của bạn, theo chính sách của họ). Các quyền theo luật như GDPR (EU/Anh) và CCPA/CPRA (California) về cơ bản không áp dụng ở đây vì không có dữ liệu cá nhân nào được xử lý; dù vậy, bạn luôn có thể liên hệ chúng tôi tại jacobmoonbusiness@gmail.com với bất kỳ câu hỏi hay khiếu nại nào.", "Symptom Finder는 개인정보를 수집하거나 보유하지 않으므로 당사가 보관·판매·공유할 것이 없고, 접근·정정·삭제할 개인정보도 당사 측에 없습니다. 귀하의 설정과 입력은 오직 브라우저에만 있으며 브라우저 데이터를 지우면 삭제됩니다 — 그것이 접근·정정·삭제에 대한 귀하의 통제입니다. 당사는 광고 목적으로 개인정보를 판매하거나 공유하지 않으므로 거부(opt-out)할 대상이 없으며, 데이터를 국외로 이전하지 않습니다(진료 찾기 페이지는 브라우저에서 Google 지도나 OpenStreetMap에 직접 연결되며 해당 정책을 따릅니다). GDPR(EU/영국) 및 CCPA/CPRA(캘리포니아) 같은 법률상의 권리는 개인정보가 처리되지 않으므로 사실상 적용 대상이 없습니다. 그래도 질문이나 이의가 있으면 jacobmoonbusiness@gmail.com으로 연락하실 수 있습니다.", "Поскольку Symptom Finder не собирает и не хранит персональные данные, нам нечего хранить, продавать или передавать, и с нашей стороны нет персональной информации для доступа, исправления или удаления. Ваши настройки и записи существуют только в вашем браузере и удаляются при очистке его данных — это и есть ваш контроль над доступом, исправлением и удалением. Мы никогда не продаём и не передаём персональные данные для рекламы, поэтому отказываться не от чего, и мы не передаём данные за границу (страница «Найти помощь» обращается к Google Maps или OpenStreetMap напрямую из вашего браузера согласно их политикам). Права по законам вроде GDPR (ЕС/Великобритания) и CCPA/CPRA (Калифорния) здесь фактически неприменимы, так как персональные данные не обрабатываются; тем не менее вы можете написать нам на jacobmoonbusiness@gmail.com с любым вопросом или жалобой."),
    privacy_h7:     row("Children's privacy", "Privacidad de los niños", "Protection des enfants", "儿童隐私", "Privacy ng mga bata", "Quyền riêng tư của trẻ em", "아동 개인정보", "Конфиденциальность детей"),
    privacy_p7:     row("Symptom Finder is a general health-education resource and is not directed at children under 13 (or under 16 in the EU). We do not knowingly collect information from children — in fact, we do not collect information from anyone.", "Symptom Finder es un recurso general de educación en salud y no está dirigido a menores de 13 años (o de 16 en la UE). No recopilamos a sabiendas información de niños; de hecho, no recopilamos información de nadie.", "Symptom Finder est une ressource générale d'éducation à la santé et ne s'adresse pas aux enfants de moins de 13 ans (ou de 16 ans dans l'UE). Nous ne collectons pas sciemment d'informations auprès d'enfants — en réalité, nous n'en collectons auprès de personne.", "Symptom Finder 是一般健康教育资源，并非面向 13 岁以下（欧盟为 16 岁以下）儿童。我们不会在知情的情况下收集儿童信息——事实上，我们不收集任何人的信息。", "Ang Symptom Finder ay pangkalahatang mapagkukunan ng edukasyon sa kalusugan at hindi nakatuon sa mga batang wala pang 13 taon (o wala pang 16 sa EU). Hindi kami sadyang nangongolekta ng impormasyon mula sa mga bata — sa katunayan, wala kaming kinokolekta mula sa kahit sino.", "Symptom Finder là nguồn giáo dục sức khỏe tổng quát và không hướng đến trẻ em dưới 13 tuổi (hoặc dưới 16 tuổi ở EU). Chúng tôi không cố ý thu thập thông tin từ trẻ em — thực tế, chúng tôi không thu thập thông tin của bất kỳ ai.", "Symptom Finder는 일반 건강 교육 자료이며 만 13세 미만(EU에서는 16세 미만) 아동을 대상으로 하지 않습니다. 당사는 아동으로부터 의도적으로 정보를 수집하지 않으며 — 실제로 누구로부터도 정보를 수집하지 않습니다.", "Symptom Finder — это общий ресурс медицинского просвещения, не предназначенный для детей младше 13 лет (или младше 16 в ЕС). Мы сознательно не собираем информацию у детей — по сути, мы не собираем её ни у кого."),
    privacy_updated: row("Last reviewed: 15 July 2026.", "Última revisión: 15 de julio de 2026.", "Dernière révision : 15 juillet 2026.", "最后审核：2026 年 7 月 15 日。", "Huling nirepaso: 15 Hulyo 2026.", "Rà soát lần cuối: ngày 15 tháng 7 năm 2026.", "최종 검토: 2026년 7월 15일.", "Последняя проверка: 15 июля 2026 г."),
    // ---- OTC medication guide (otc.html) ----
    otc_lead:  row("Common over-the-counter (OTC) medicines and what they're for — with the cautions that matter most. Always read the label, and ask a pharmacist if you're unsure.", "Medicamentos de venta libre comunes y para qué sirven, con las precauciones más importantes. Lee siempre la etiqueta y pregunta a un farmacéutico si tienes dudas.", "Médicaments courants en vente libre et à quoi ils servent — avec les précautions les plus importantes. Lisez toujours l'étiquette et demandez à un pharmacien en cas de doute.", "常见非处方（OTC）药物及其用途——以及最重要的注意事项。请务必阅读标签，如有疑问请咨询药剂师。", "Mga karaniwang gamot na OTC at para saan ang mga ito — kasama ang mga pinakamahalagang pag-iingat. Laging basahin ang label, at magtanong sa parmasyutiko kung hindi sigurado.", "Các thuốc không kê đơn (OTC) thường gặp và công dụng của chúng — cùng những lưu ý quan trọng nhất. Luôn đọc nhãn và hỏi dược sĩ nếu bạn không chắc.", "흔한 일반의약품(OTC)과 그 용도 — 그리고 가장 중요한 주의사항. 항상 라벨을 읽고, 확실하지 않으면 약사에게 물어보세요.", "Распространённые безрецептурные (OTC) лекарства и для чего они — с самыми важными предостережениями. Всегда читайте этикетку и спрашивайте фармацевта, если не уверены."),
    otc_pain:  row("<b>Pain &amp; fever — acetaminophen (paracetamol), ibuprofen, naproxen, aspirin.</b> Acetaminophen eases pain and fever and is gentle on the stomach, but stay under the daily limit — too much can harm the liver, and it is hidden in many combination products. Ibuprofen and naproxen (NSAIDs) also reduce inflammation; take them with food and be cautious with stomach ulcers, kidney or heart disease, and late pregnancy. <b>Never give aspirin to children or teens</b> (risk of Reye's syndrome).", "<b>Dolor y fiebre: paracetamol (acetaminofén), ibuprofeno, naproxeno, aspirina.</b> El paracetamol alivia el dolor y la fiebre y es suave para el estómago, pero no superes el límite diario: en exceso puede dañar el hígado y está oculto en muchos productos combinados. El ibuprofeno y el naproxeno (AINE) también reducen la inflamación; tómalos con alimentos y ten cuidado con úlceras de estómago, enfermedad renal o cardíaca y el embarazo avanzado. <b>Nunca des aspirina a niños ni adolescentes</b> (riesgo de síndrome de Reye).", "<b>Douleur et fièvre : paracétamol (acétaminophène), ibuprofène, naproxène, aspirine.</b> Le paracétamol soulage la douleur et la fièvre et ménage l'estomac, mais ne dépassez pas la limite quotidienne : un excès peut endommager le foie, et il est présent dans de nombreux produits combinés. L'ibuprofène et le naproxène (AINS) réduisent aussi l'inflammation ; prenez-les avec de la nourriture et soyez prudent en cas d'ulcère de l'estomac, de maladie rénale ou cardiaque et de grossesse avancée. <b>Ne donnez jamais d'aspirine aux enfants ni aux adolescents</b> (risque de syndrome de Reye).", "<b>疼痛与发热——对乙酰氨基酚（扑热息痛）、布洛芬、萘普生、阿司匹林。</b>对乙酰氨基酚缓解疼痛和发热，对胃温和，但不要超过每日限量——过量会损害肝脏，且它隐藏在许多复方产品中。布洛芬和萘普生（非甾体抗炎药）还能减轻炎症；应随餐服用，胃溃疡、肾或心脏病及孕晚期需谨慎。<b>切勿给儿童或青少年服用阿司匹林</b>（有瑞氏综合征风险）。", "<b>Sakit at lagnat — acetaminophen (paracetamol), ibuprofen, naproxen, aspirin.</b> Pinapawi ng acetaminophen ang sakit at lagnat at banayad sa tiyan, ngunit huwag lumampas sa pang-araw-araw na limitasyon — ang sobra ay makakasama sa atay, at nakatago ito sa maraming kombinasyong produkto. Ang ibuprofen at naproxen (NSAID) ay nakakabawas din ng pamamaga; inumin kasabay ng pagkain at mag-ingat sa ulser sa tiyan, sakit sa bato o puso, at huling bahagi ng pagbubuntis. <b>Huwag kailanman magbigay ng aspirin sa mga bata o tinedyer</b> (panganib ng Reye's syndrome).", "<b>Đau và sốt — acetaminophen (paracetamol), ibuprofen, naproxen, aspirin.</b> Acetaminophen giảm đau và hạ sốt, nhẹ với dạ dày, nhưng đừng vượt quá giới hạn mỗi ngày — quá liều có thể hại gan, và nó có mặt trong nhiều sản phẩm phối hợp. Ibuprofen và naproxen (NSAID) còn giảm viêm; hãy uống cùng thức ăn và thận trọng khi có loét dạ dày, bệnh thận hoặc tim, và thai kỳ muộn. <b>Không bao giờ cho trẻ em hoặc thiếu niên dùng aspirin</b> (nguy cơ hội chứng Reye).", "<b>통증과 발열 — 아세트아미노펜(파라세타몰), 이부프로펜, 나프록센, 아스피린.</b> 아세트아미노펜은 통증과 열을 완화하고 위에 부담이 적지만 하루 한도를 넘지 마세요 — 과량은 간을 손상시킬 수 있고 많은 복합제품에 숨어 있습니다. 이부프로펜과 나프록센(NSAID)은 염증도 줄입니다. 음식과 함께 복용하고 위궤양, 신장·심장 질환, 임신 후기에는 주의하세요. <b>어린이나 청소년에게 절대 아스피린을 주지 마세요</b>(라이 증후군 위험).", "<b>Боль и жар — ацетаминофен (парацетамол), ибупрофен, напроксен, аспирин.</b> Ацетаминофен снимает боль и жар и щадит желудок, но не превышайте суточный предел — избыток может повредить печень, и он входит во многие комбинированные средства. Ибупрофен и напроксен (НПВП) также снимают воспаление; принимайте их с едой и будьте осторожны при язве желудка, болезнях почек или сердца и на позднем сроке беременности. <b>Никогда не давайте аспирин детям и подросткам</b> (риск синдрома Рея)."),
    otc_allergy: row("<b>Allergies &amp; itching — antihistamines.</b> Non-drowsy types (cetirizine, loratadine, fexofenadine) treat sneezing, runny nose, and hives. Older ones (diphenhydramine) cause drowsiness and are best avoided for daytime use and in older adults.", "<b>Alergias y picazón: antihistamínicos.</b> Los que no causan somnolencia (cetirizina, loratadina, fexofenadina) tratan estornudos, secreción nasal y ronchas. Los más antiguos (difenhidramina) causan somnolencia y es mejor evitarlos de día y en personas mayores.", "<b>Allergies et démangeaisons : antihistaminiques.</b> Les non sédatifs (cétirizine, loratadine, fexofénadine) traitent éternuements, écoulement nasal et urticaire. Les plus anciens (diphénhydramine) provoquent de la somnolence et sont à éviter en journée et chez les personnes âgées.", "<b>过敏与瘙痒——抗组胺药。</b>不嗜睡型（西替利嗪、氯雷他定、非索非那定）可治打喷嚏、流鼻涕和荨麻疹。较老的药物（苯海拉明）会引起嗜睡，白天使用及老年人最好避免。", "<b>Allergy at pangangati — antihistamines.</b> Ang hindi nakakaantok (cetirizine, loratadine, fexofenadine) ay ginagamot ang pagbahing, sipon, at pantal. Ang mga lumang uri (diphenhydramine) ay nakakaantok at mas mabuting iwasan sa araw at sa mga matatanda.", "<b>Dị ứng và ngứa — thuốc kháng histamine.</b> Loại không gây buồn ngủ (cetirizine, loratadine, fexofenadine) trị hắt hơi, chảy mũi và mày đay. Loại cũ (diphenhydramine) gây buồn ngủ và nên tránh dùng ban ngày và ở người cao tuổi.", "<b>알레르기와 가려움 — 항히스타민제.</b> 졸리지 않는 종류(세티리진, 로라타딘, 펙소페나딘)는 재채기, 콧물, 두드러기를 다룹니다. 오래된 종류(디펜히드라민)는 졸음을 유발하므로 낮 사용과 고령자에게는 피하는 것이 좋습니다.", "<b>Аллергия и зуд — антигистаминные.</b> Не вызывающие сонливость (цетиризин, лоратадин, фексофенадин) лечат чихание, насморк и крапивницу. Старые (дифенгидрамин) вызывают сонливость, их лучше избегать днём и у пожилых."),
    otc_congestion: row("<b>Nasal congestion — decongestants.</b> Sprays (oxymetazoline) work fast, but use them no more than 3 days to avoid rebound congestion. Oral decongestants (pseudoephedrine) can raise blood pressure and heart rate — use caution with high blood pressure or heart conditions.", "<b>Congestión nasal: descongestionantes.</b> Los aerosoles (oximetazolina) actúan rápido, pero no los uses más de 3 días para evitar la congestión de rebote. Los descongestionantes orales (pseudoefedrina) pueden subir la presión y la frecuencia cardíaca; ten precaución con hipertensión o problemas del corazón.", "<b>Congestion nasale : décongestionnants.</b> Les sprays (oxymétazoline) agissent vite, mais ne les utilisez pas plus de 3 jours pour éviter l'effet rebond. Les décongestionnants oraux (pseudoéphédrine) peuvent augmenter la tension et le rythme cardiaque — prudence en cas d'hypertension ou de problèmes cardiaques.", "<b>鼻塞——减充血剂。</b>喷雾（羟甲唑啉）起效快，但使用不要超过3天，以免反跳性鼻塞。口服减充血剂（伪麻黄碱）可能升高血压和心率——高血压或心脏病者需谨慎。", "<b>Baradong ilong — decongestants.</b> Ang mga spray (oxymetazoline) ay mabilis kumilos, ngunit huwag gamitin nang higit sa 3 araw upang maiwasan ang rebound na baradong ilong. Ang oral decongestants (pseudoephedrine) ay maaaring magpataas ng presyon at tibok ng puso — mag-ingat sa altapresyon o sakit sa puso.", "<b>Nghẹt mũi — thuốc thông mũi.</b> Thuốc xịt (oxymetazoline) tác dụng nhanh, nhưng đừng dùng quá 3 ngày để tránh nghẹt mũi phản ứng dội. Thuốc thông mũi đường uống (pseudoephedrine) có thể làm tăng huyết áp và nhịp tim — thận trọng khi tăng huyết áp hoặc bệnh tim.", "<b>코막힘 — 비충혈제거제.</b> 스프레이(옥시메타졸린)는 빠르게 작용하지만 반동성 코막힘을 피하려면 3일을 넘기지 마세요. 경구 비충혈제거제(슈도에페드린)는 혈압과 심박수를 높일 수 있으니 고혈압이나 심장 질환이 있으면 주의하세요.", "<b>Заложенность носа — деконгестанты.</b> Спреи (оксиметазолин) действуют быстро, но применяйте их не более 3 дней, чтобы избежать обратной заложенности. Пероральные деконгестанты (псевдоэфедрин) могут повышать давление и пульс — осторожно при гипертонии или болезнях сердца."),
    otc_cough: row("<b>Cough — dextromethorphan and guaifenesin.</b> Dextromethorphan quiets a dry cough; guaifenesin loosens mucus. <b>Do not give OTC cough or cold medicines to children under 4.</b>", "<b>Tos: dextrometorfano y guaifenesina.</b> El dextrometorfano calma la tos seca; la guaifenesina afloja la mucosidad. <b>No des medicamentos de venta libre para la tos o el resfriado a menores de 4 años.</b>", "<b>Toux : dextrométhorphane et guaïfénésine.</b> Le dextrométhorphane calme la toux sèche ; la guaïfénésine fluidifie le mucus. <b>Ne donnez pas de médicaments contre la toux ou le rhume en vente libre aux enfants de moins de 4 ans.</b>", "<b>咳嗽——右美沙芬和愈创甘油醚。</b>右美沙芬可镇干咳；愈创甘油醚可稀释黏液。<b>不要给4岁以下儿童服用非处方止咳或感冒药。</b>", "<b>Ubo — dextromethorphan at guaifenesin.</b> Pinapatahimik ng dextromethorphan ang tuyong ubo; pinapaluwag ng guaifenesin ang plema. <b>Huwag magbigay ng OTC na gamot sa ubo o sipon sa mga batang wala pang 4 na taon.</b>", "<b>Ho — dextromethorphan và guaifenesin.</b> Dextromethorphan làm dịu ho khan; guaifenesin làm loãng đờm. <b>Không cho trẻ dưới 4 tuổi dùng thuốc ho hoặc cảm không kê đơn.</b>", "<b>기침 — 덱스트로메토르판과 구아이페네신.</b> 덱스트로메토르판은 마른기침을 가라앉히고, 구아이페네신은 가래를 묽게 합니다. <b>4세 미만 어린이에게 일반의약품 기침·감기약을 주지 마세요.</b>", "<b>Кашель — декстрометорфан и гвайфенезин.</b> Декстрометорфан успокаивает сухой кашель; гвайфенезин разжижает слизь. <b>Не давайте безрецептурные средства от кашля или простуды детям младше 4 лет.</b>"),
    otc_heartburn: row("<b>Heartburn &amp; indigestion — antacids, H2 blockers, PPIs.</b> Antacids (calcium carbonate) act quickly; H2 blockers (famotidine) last longer; PPIs (omeprazole) are for short courses. See a clinician if you need them often, or with trouble swallowing, weight loss, or black stools.", "<b>Acidez e indigestión: antiácidos, antagonistas H2, IBP.</b> Los antiácidos (carbonato de calcio) actúan rápido; los antagonistas H2 (famotidina) duran más; los IBP (omeprazol) son para ciclos cortos. Consulta a un profesional si los necesitas a menudo, o con dificultad para tragar, pérdida de peso o heces negras.", "<b>Brûlures d'estomac et indigestion : antiacides, anti-H2, IPP.</b> Les antiacides (carbonate de calcium) agissent vite ; les anti-H2 (famotidine) durent plus longtemps ; les IPP (oméprazole) sont pour de courtes cures. Consultez en cas de besoin fréquent, ou de difficulté à avaler, de perte de poids ou de selles noires.", "<b>烧心与消化不良——抗酸剂、H2受体阻滞剂、质子泵抑制剂。</b>抗酸剂（碳酸钙）起效快；H2阻滞剂（法莫替丁）作用更久；质子泵抑制剂（奥美拉唑）用于短期疗程。若经常需要，或伴吞咽困难、体重下降或黑便，请就医。", "<b>Heartburn at indigestion — antacids, H2 blockers, PPIs.</b> Ang antacids (calcium carbonate) ay mabilis kumilos; ang H2 blockers (famotidine) ay mas matagal; ang PPIs (omeprazole) ay para sa maikling kurso. Magpatingin kung madalas mo itong kailangan, o may hirap sa paglunok, pagbaba ng timbang, o itim na dumi.", "<b>Ợ nóng và khó tiêu — thuốc kháng axit, thuốc chẹn H2, PPI.</b> Thuốc kháng axit (canxi cacbonat) tác dụng nhanh; thuốc chẹn H2 (famotidine) kéo dài hơn; PPI (omeprazole) dùng đợt ngắn. Hãy đi khám nếu cần dùng thường xuyên, hoặc kèm khó nuốt, sụt cân, hay phân đen.", "<b>속쓰림과 소화불량 — 제산제, H2 차단제, PPI.</b> 제산제(탄산칼슘)는 빠르게 작용하고, H2 차단제(파모티딘)는 더 오래가며, PPI(오메프라졸)는 단기간 사용합니다. 자주 필요하거나 삼킴 곤란, 체중 감소, 검은 변이 있으면 진료를 받으세요.", "<b>Изжога и несварение — антациды, H2-блокаторы, ИПП.</b> Антациды (карбонат кальция) действуют быстро; H2-блокаторы (фамотидин) дольше; ИПП (омепразол) — короткими курсами. Обратитесь к врачу, если они нужны часто, либо при затруднении глотания, потере веса или чёрном стуле."),
    otc_diarrhea: row("<b>Diarrhea &amp; dehydration — loperamide and oral rehydration solution (ORS).</b> ORS replaces lost fluids and salts and is the priority, especially for children and older adults. Loperamide can slow diarrhea in adults, but <b>avoid it with a fever or bloody stool</b>, and never exceed the labeled dose.", "<b>Diarrea y deshidratación: loperamida y solución de rehidratación oral (SRO).</b> La SRO repone líquidos y sales perdidos y es la prioridad, sobre todo en niños y personas mayores. La loperamida puede frenar la diarrea en adultos, pero <b>evítala con fiebre o heces con sangre</b> y nunca superes la dosis indicada.", "<b>Diarrhée et déshydratation : lopéramide et solution de réhydratation orale (SRO).</b> La SRO remplace les liquides et sels perdus et reste la priorité, surtout chez les enfants et les personnes âgées. Le lopéramide peut ralentir la diarrhée chez l'adulte, mais <b>évitez-le en cas de fièvre ou de selles sanglantes</b>, et ne dépassez jamais la dose indiquée.", "<b>腹泻与脱水——洛哌丁胺和口服补液盐（ORS）。</b>ORS补充丢失的水分和盐分，是首要措施，尤其对儿童和老年人。洛哌丁胺可减缓成人腹泻，但<b>发热或血便时应避免使用</b>，且切勿超过标示剂量。", "<b>Pagtatae at dehydration — loperamide at oral rehydration solution (ORS).</b> Pinapalitan ng ORS ang nawalang likido at asin at ito ang priyoridad, lalo na sa mga bata at matatanda. Ang loperamide ay maaaring magpabagal ng pagtatae sa mga nasa hustong gulang, ngunit <b>iwasan ito kapag may lagnat o duguang dumi</b>, at huwag lumampas sa nakasulat na dosis.", "<b>Tiêu chảy và mất nước — loperamide và dung dịch bù nước đường uống (ORS).</b> ORS bù lại nước và muối đã mất và là ưu tiên hàng đầu, nhất là ở trẻ em và người cao tuổi. Loperamide có thể làm chậm tiêu chảy ở người lớn, nhưng <b>tránh dùng khi sốt hoặc phân có máu</b>, và không bao giờ vượt quá liều ghi trên nhãn.", "<b>설사와 탈수 — 로페라마이드와 경구수분보충용액(ORS).</b> ORS는 잃은 수분과 염분을 보충하며, 특히 어린이와 고령자에게 최우선입니다. 로페라마이드는 성인의 설사를 늦출 수 있지만 <b>발열이나 혈변이 있으면 피하고</b>, 라벨의 용량을 절대 초과하지 마세요.", "<b>Диарея и обезвоживание — лоперамид и раствор для пероральной регидратации (ОРС).</b> ОРС восполняет потерянную жидкость и соли и является приоритетом, особенно для детей и пожилых. Лоперамид может замедлить диарею у взрослых, но <b>избегайте его при лихорадке или крови в стуле</b> и никогда не превышайте указанную дозу."),
    otc_constipation: row("<b>Constipation — fiber, osmotic laxatives, stool softeners.</b> More fiber and fluids help; osmotic laxatives (polyethylene glycol) and stool softeners are gentle options. See a clinician for new constipation with bleeding, weight loss, or no relief.", "<b>Estreñimiento: fibra, laxantes osmóticos, ablandadores de heces.</b> Más fibra y líquidos ayudan; los laxantes osmóticos (polietilenglicol) y los ablandadores son opciones suaves. Consulta si el estreñimiento es nuevo y hay sangrado, pérdida de peso o no mejora.", "<b>Constipation : fibres, laxatifs osmotiques, émollients fécaux.</b> Plus de fibres et de liquides aident ; les laxatifs osmotiques (polyéthylène glycol) et les émollients sont des options douces. Consultez si une constipation nouvelle s'accompagne de saignement, de perte de poids ou d'absence d'amélioration.", "<b>便秘——纤维、渗透性泻药、大便软化剂。</b>增加纤维和水分有帮助；渗透性泻药（聚乙二醇）和软化剂较温和。若新发便秘伴出血、体重下降或无缓解，请就医。", "<b>Konstipasyon — fiber, osmotic laxatives, stool softeners.</b> Nakakatulong ang mas maraming fiber at likido; ang osmotic laxatives (polyethylene glycol) at stool softeners ay banayad na opsyon. Magpatingin kung bagong konstipasyon na may dugo, pagbaba ng timbang, o walang ginhawa.", "<b>Táo bón — chất xơ, thuốc nhuận tràng thẩm thấu, thuốc làm mềm phân.</b> Thêm chất xơ và nước sẽ giúp; thuốc nhuận tràng thẩm thấu (polyethylene glycol) và thuốc làm mềm phân là lựa chọn nhẹ nhàng. Hãy đi khám nếu táo bón mới kèm chảy máu, sụt cân, hoặc không đỡ.", "<b>변비 — 식이섬유, 삼투성 완하제, 대변 연화제.</b> 식이섬유와 수분을 늘리면 도움이 되고, 삼투성 완하제(폴리에틸렌글리콜)와 대변 연화제는 순한 선택입니다. 출혈, 체중 감소를 동반하거나 나아지지 않는 새로운 변비는 진료를 받으세요.", "<b>Запор — клетчатка, осмотические слабительные, размягчители стула.</b> Помогают больше клетчатки и жидкости; осмотические слабительные (полиэтиленгликоль) и размягчители — мягкие варианты. Обратитесь к врачу при новом запоре с кровотечением, потерей веса или без облегчения."),
    otc_skin: row("<b>Skin — hydrocortisone 1% cream.</b> Eases itching and mild inflammation from rashes, bites, or eczema. Use it short-term and sparingly; avoid the face and broken skin unless advised.", "<b>Piel: crema de hidrocortisona al 1%.</b> Alivia la picazón y la inflamación leve por erupciones, picaduras o eccema. Úsala a corto plazo y con moderación; evita la cara y la piel lesionada salvo indicación.", "<b>Peau : crème d'hydrocortisone à 1 %.</b> Soulage les démangeaisons et une inflammation légère due aux éruptions, piqûres ou eczéma. Utilisez-la sur une courte durée et avec parcimonie ; évitez le visage et la peau lésée sauf avis contraire.", "<b>皮肤——1%氢化可的松乳膏。</b>缓解皮疹、叮咬或湿疹引起的瘙痒和轻度炎症。应短期少量使用；除非有医嘱，避免用于面部和破损皮肤。", "<b>Balat — hydrocortisone 1% cream.</b> Pinapawi ang pangangati at banayad na pamamaga mula sa pantal, kagat, o eksema. Gamitin nang panandalian at katamtaman; iwasan ang mukha at sugatang balat maliban kung pinayuhan.", "<b>Da — kem hydrocortisone 1%.</b> Làm dịu ngứa và viêm nhẹ do phát ban, côn trùng cắn hoặc chàm. Dùng ngắn hạn và vừa phải; tránh vùng mặt và da bị tổn thương trừ khi được hướng dẫn.", "<b>피부 — 하이드로코르티손 1% 크림.</b> 발진, 물림, 습진으로 인한 가려움과 경미한 염증을 완화합니다. 단기간 소량 사용하고, 지시가 없으면 얼굴과 상처 난 피부는 피하세요.", "<b>Кожа — крем гидрокортизон 1%.</b> Облегчает зуд и лёгкое воспаление от сыпи, укусов или экземы. Используйте недолго и экономно; избегайте лица и повреждённой кожи, если не назначено иное."),
    otc_safety_h: row("Golden rules for OTC medicines", "Reglas de oro para los medicamentos de venta libre", "Règles d'or pour les médicaments en vente libre", "非处方药的黄金准则", "Mga gintong tuntunin para sa mga gamot na OTC", "Nguyên tắc vàng cho thuốc không kê đơn", "일반의약품의 황금 규칙", "Золотые правила для безрецептурных лекарств"),
    otc_safety: row("<ul class=\"plain\"><li><b>Read the label</b> and follow the dose and timing.</li><li><b>Don't double up</b> on the same ingredient — many cold and pain products combine several.</li><li><b>Check suitability</b> for age, pregnancy or breastfeeding, and other medicines or conditions.</li><li><b>Ask a pharmacist</b> — they can check interactions for free.</li><li><b>Keep medicines out of reach of children</b>, and get help right away for a suspected overdose.</li></ul>", "<ul class=\"plain\"><li><b>Lee la etiqueta</b> y respeta la dosis y los horarios.</li><li><b>No dupliques</b> el mismo principio activo: muchos productos para el resfriado y el dolor combinan varios.</li><li><b>Comprueba la idoneidad</b> según la edad, el embarazo o la lactancia, y otros medicamentos o afecciones.</li><li><b>Pregunta a un farmacéutico</b>: puede revisar interacciones gratis.</li><li><b>Mantén los medicamentos fuera del alcance de los niños</b> y busca ayuda de inmediato ante una sospecha de sobredosis.</li></ul>", "<ul class=\"plain\"><li><b>Lisez l'étiquette</b> et respectez la dose et les horaires.</li><li><b>Ne cumulez pas</b> le même principe actif : de nombreux produits contre le rhume et la douleur en associent plusieurs.</li><li><b>Vérifiez l'adéquation</b> selon l'âge, la grossesse ou l'allaitement, et les autres médicaments ou affections.</li><li><b>Demandez à un pharmacien</b> — il peut vérifier gratuitement les interactions.</li><li><b>Gardez les médicaments hors de portée des enfants</b> et demandez de l'aide immédiatement en cas de surdosage suspecté.</li></ul>", "<ul class=\"plain\"><li><b>阅读标签</b>并遵循剂量和用药时间。</li><li><b>不要重复</b>使用同一成分——许多感冒和止痛产品含有多种成分。</li><li><b>核对适用性</b>：年龄、怀孕或哺乳，以及其他药物或疾病。</li><li><b>咨询药剂师</b>——他们可免费核查相互作用。</li><li><b>将药物放在儿童接触不到的地方</b>，怀疑过量时立即求助。</li></ul>", "<ul class=\"plain\"><li><b>Basahin ang label</b> at sundin ang dosis at oras.</li><li><b>Huwag dobol</b> sa parehong sangkap — maraming produkto sa sipon at sakit ang naglalaman ng ilan.</li><li><b>Suriin ang pagiging angkop</b> para sa edad, pagbubuntis o pagpapasuso, at iba pang gamot o kondisyon.</li><li><b>Magtanong sa parmasyutiko</b> — libre nilang masusuri ang mga interaksyon.</li><li><b>Ilayo ang gamot sa mga bata</b>, at humingi agad ng tulong kung pinaghihinalaang sobrang dosis.</li></ul>", "<ul class=\"plain\"><li><b>Đọc nhãn</b> và tuân theo liều lượng và thời điểm dùng.</li><li><b>Đừng dùng trùng</b> cùng một hoạt chất — nhiều sản phẩm cảm và giảm đau phối hợp nhiều thứ.</li><li><b>Kiểm tra sự phù hợp</b> với tuổi, thai kỳ hoặc cho con bú, và các thuốc hay bệnh khác.</li><li><b>Hỏi dược sĩ</b> — họ có thể kiểm tra tương tác miễn phí.</li><li><b>Để thuốc xa tầm tay trẻ em</b>, và tìm trợ giúp ngay khi nghi ngờ quá liều.</li></ul>", "<ul class=\"plain\"><li><b>라벨을 읽고</b> 용량과 시간을 지키세요.</li><li>같은 성분을 <b>중복 복용하지 마세요</b> — 많은 감기·진통 제품이 여러 성분을 함께 담고 있습니다.</li><li>나이, 임신·수유, 다른 약이나 질환에 대한 <b>적합성을 확인하세요</b>.</li><li><b>약사에게 물어보세요</b> — 상호작용을 무료로 확인해 줍니다.</li><li><b>약을 어린이 손이 닿지 않는 곳에 보관하고</b>, 과량이 의심되면 즉시 도움을 받으세요.</li></ul>", "<ul class=\"plain\"><li><b>Читайте этикетку</b> и соблюдайте дозу и время приёма.</li><li><b>Не дублируйте</b> одно и то же действующее вещество — многие средства от простуды и боли содержат сразу несколько.</li><li><b>Проверяйте пригодность</b> по возрасту, беременности или кормлению, а также другим лекарствам и состояниям.</li><li><b>Спросите фармацевта</b> — он бесплатно проверит взаимодействия.</li><li><b>Храните лекарства в недоступном для детей месте</b> и немедленно обращайтесь за помощью при подозрении на передозировку.</li></ul>"),
    otc_disc: row("<b>Medical disclaimer:</b> This guide is general education, not medical advice, and is not a substitute for the product label or a professional's guidance. Names and uses vary by country and brand. Always confirm the right medicine, dose, and suitability with a pharmacist or clinician, and seek care for severe, persistent, or worrying symptoms.", "<b>Aviso médico:</b> Esta guía es educación general, no asesoramiento médico, y no sustituye la etiqueta del producto ni la orientación de un profesional. Los nombres y usos varían según el país y la marca. Confirma siempre el medicamento, la dosis y la idoneidad con un farmacéutico o profesional, y busca atención ante síntomas graves, persistentes o preocupantes.", "<b>Avertissement médical :</b> Ce guide est une information générale, pas un avis médical, et ne remplace pas l'étiquette du produit ni les conseils d'un professionnel. Les noms et usages varient selon le pays et la marque. Confirmez toujours le bon médicament, la dose et l'adéquation auprès d'un pharmacien ou d'un professionnel, et consultez en cas de symptômes graves, persistants ou inquiétants.", "<b>医疗免责声明：</b>本指南为一般教育，非医疗建议，不能替代产品标签或专业人员的指导。名称和用途因国家和品牌而异。请务必向药剂师或医生确认正确的药物、剂量和适用性，症状严重、持续或令人担忧时请就医。", "<b>Medikal na paunawa:</b> Ang gabay na ito ay pangkalahatang edukasyon, hindi payong medikal, at hindi kapalit ng label ng produkto o gabay ng propesyonal. Ang mga pangalan at gamit ay nag-iiba ayon sa bansa at tatak. Laging kumpirmahin ang tamang gamot, dosis, at pagiging angkop sa parmasyutiko o kliniko, at magpatingin kung malubha, tuloy-tuloy, o nakababahalang sintomas.", "<b>Tuyên bố miễn trừ y khoa:</b> Hướng dẫn này mang tính giáo dục chung, không phải lời khuyên y khoa, và không thay thế nhãn sản phẩm hay hướng dẫn của chuyên gia. Tên và công dụng khác nhau theo quốc gia và nhãn hiệu. Luôn xác nhận đúng thuốc, liều và sự phù hợp với dược sĩ hoặc bác sĩ, và đi khám nếu triệu chứng nặng, kéo dài hoặc đáng lo.", "<b>의료 고지:</b> 이 안내는 일반 교육이며 의학적 조언이 아니고, 제품 라벨이나 전문가의 지침을 대체하지 않습니다. 이름과 용도는 국가와 브랜드에 따라 다릅니다. 항상 올바른 약, 용량, 적합성을 약사나 의료진에게 확인하고, 심하거나 지속되거나 우려되는 증상은 진료를 받으세요.", "<b>Медицинское уведомление:</b> Это руководство — общее образование, а не медицинская консультация, и не заменяет этикетку продукта или указания специалиста. Названия и применение различаются по странам и брендам. Всегда уточняйте правильное лекарство, дозу и пригодность у фармацевта или врача и обращайтесь за помощью при тяжёлых, стойких или тревожных симптомах."),
    otc_sources: row("Sources: U.S. FDA (Drug Facts labels) and NIH MedlinePlus.", "Fuentes: FDA de EE.&nbsp;UU. (etiquetas Drug Facts) y NIH MedlinePlus.", "Sources : FDA des États-Unis (étiquettes Drug Facts) et NIH MedlinePlus.", "来源：美国 FDA（Drug Facts 标签）与 NIH MedlinePlus。", "Mga sanggunian: U.S. FDA (Drug Facts labels) at NIH MedlinePlus.", "Nguồn: FDA Hoa Kỳ (nhãn Drug Facts) và NIH MedlinePlus.", "출처: 미국 FDA(Drug Facts 라벨), NIH MedlinePlus.", "Источники: FDA США (этикетки Drug Facts) и NIH MedlinePlus."),
    // ---- medical glossary (glossary.html) ----
    // ---- site credit (loading.js) ----
    credit_by:      row("Created by", "Creado por", "Créé par", "网站创建者", "Nilikha ni", "Được tạo bởi", "제작", "Создатель"),
    credit_contact: row("Contact", "Contacto", "Contact", "联系", "Kontak", "Liên hệ", "연락처", "Контакт"),
    credit_from:    row("From the Silver Institute", "Del Silver Institute", "Du Silver Institute", "来自 Silver Institute", "Mula sa Silver Institute", "Từ Silver Institute", "Silver Institute 제공", "От Silver Institute"),
    // ---- pull-to-reload + loading (loading.js) ----
    pull_pull:      row("Pull to reload", "Tira para recargar", "Tirez pour recharger", "下拉刷新", "Hilahin para mag-reload", "Kéo để tải lại", "당겨서 새로고침", "Потяните для обновления"),
    pull_release:   row("Release to reload", "Suelta para recargar", "Relâchez pour recharger", "松开即可刷新", "Bitawan para mag-reload", "Thả ra để tải lại", "놓으면 새로고침", "Отпустите для обновления"),
    pull_reloading: row("Reloading…", "Recargando…", "Rechargement…", "正在刷新…", "Nirereload…", "Đang tải lại…", "새로고침 중…", "Обновление…"),
    gl_lead: row("Plain-language definitions of medical words used across Symptom Finder.", "Definiciones en lenguaje sencillo de términos médicos usados en Symptom Finder.", "Définitions en langage clair des termes médicaux utilisés sur Symptom Finder.", "Symptom Finder 中所用医学术语的通俗定义。", "Mga kahulugan sa simpleng wika ng mga terminong medikal na ginagamit sa Symptom Finder.", "Định nghĩa bằng ngôn ngữ đơn giản của các từ y khoa dùng trên Symptom Finder.", "Symptom Finder 전반에 사용되는 의학 용어를 쉬운 말로 풀이합니다.", "Простые определения медицинских слов, используемых в Symptom Finder."),
    gl_acute: row("<b>Acute</b> — Comes on quickly and lasts a short time.", "<b>Agudo</b> — Aparece rápidamente y dura poco tiempo.", "<b>Aigu</b> — Survient rapidement et dure peu de temps.", "<b>急性</b> — 起病迅速，持续时间短。", "<b>Akut</b> — Biglang dumarating at panandalian lang.", "<b>Cấp tính</b> — Xuất hiện nhanh và kéo dài trong thời gian ngắn.", "<b>급성</b> — 빠르게 시작되어 짧게 지속됩니다.", "<b>Острый</b> — Возникает быстро и длится недолго."),
    gl_chronic: row("<b>Chronic</b> — Lasts a long time or keeps coming back.", "<b>Crónico</b> — Dura mucho tiempo o reaparece con frecuencia.", "<b>Chronique</b> — Dure longtemps ou revient régulièrement.", "<b>慢性</b> — 持续时间长或反复出现。", "<b>Talamak</b> — Matagal o paulit-ulit na bumabalik.", "<b>Mạn tính</b> — Kéo dài lâu hoặc tái đi tái lại.", "<b>만성</b> — 오래 지속되거나 반복해서 재발합니다.", "<b>Хронический</b> — Длится долго или часто возвращается."),
    gl_benign: row("<b>Benign</b> — Not cancerous and not dangerous.", "<b>Benigno</b> — No canceroso y no peligroso.", "<b>Bénin</b> — Non cancéreux et sans danger.", "<b>良性</b> — 非癌性且无危险。", "<b>Benign</b> — Hindi kanser at hindi mapanganib.", "<b>Lành tính</b> — Không phải ung thư và không nguy hiểm.", "<b>양성</b> — 암이 아니며 위험하지 않습니다.", "<b>Доброкачественный</b> — Не раковый и не опасный."),
    gl_malignant: row("<b>Malignant</b> — Cancerous and able to spread.", "<b>Maligno</b> — Canceroso y capaz de diseminarse.", "<b>Malin</b> — Cancéreux et capable de se propager.", "<b>恶性</b> — 癌性且能够扩散。", "<b>Malignant</b> — Kanser at kayang kumalat.", "<b>Ác tính</b> — Là ung thư và có thể lan rộng.", "<b>악성</b> — 암이며 퍼질 수 있습니다.", "<b>Злокачественный</b> — Раковый и способный распространяться."),
    gl_inflammation: row("<b>Inflammation</b> — The body's response to injury or infection: redness, heat, swelling, and pain.", "<b>Inflamación</b> — La respuesta del cuerpo a una lesión o infección: enrojecimiento, calor, hinchazón y dolor.", "<b>Inflammation</b> — La réponse du corps à une lésion ou une infection : rougeur, chaleur, gonflement et douleur.", "<b>炎症</b> — 身体对损伤或感染的反应：发红、发热、肿胀和疼痛。", "<b>Pamamaga (inflammation)</b> — Ang tugon ng katawan sa pinsala o impeksiyon: pamumula, init, pamamaga, at sakit.", "<b>Viêm</b> — Phản ứng của cơ thể với tổn thương hoặc nhiễm trùng: đỏ, nóng, sưng và đau.", "<b>염증</b> — 부상이나 감염에 대한 몸의 반응: 발적, 열감, 부기, 통증.", "<b>Воспаление</b> — Ответ организма на травму или инфекцию: покраснение, жар, отёк и боль."),
    gl_itis: row("<b>“-itis”</b> — A word ending that means inflammation (e.g., bronchitis = inflammation of the bronchi).", "<b>“-itis”</b> — Una terminación que significa inflamación (p.&nbsp;ej., bronquitis = inflamación de los bronquios).", "<b>“-ite”</b> — Une terminaison qui signifie inflammation (p.&nbsp;ex. bronchite = inflammation des bronches).", "<b>“-炎”</b> — 表示炎症的词尾（如支气管炎＝支气管的炎症）。", "<b>“-itis”</b> — Isang hulapi na nangangahulugang pamamaga (hal., bronchitis = pamamaga ng bronchi).", "<b>“-itis” (viêm)</b> — Hậu tố nghĩa là viêm (vd: bronchitis = viêm phế quản).", "<b>“-itis(염)”</b> — 염증을 뜻하는 어미입니다(예: bronchitis = 기관지의 염증).", "<b>“-ит”</b> — Окончание, означающее воспаление (напр., бронхит = воспаление бронхов)."),
    gl_idiopathic: row("<b>Idiopathic</b> — With no known cause.", "<b>Idiopático</b> — Sin causa conocida.", "<b>Idiopathique</b> — Sans cause connue.", "<b>特发性</b> — 原因不明。", "<b>Idiopathic</b> — Walang alam na sanhi.", "<b>Vô căn</b> — Không rõ nguyên nhân.", "<b>특발성</b> — 알려진 원인이 없습니다.", "<b>Идиопатический</b> — Без известной причины."),
    gl_systemic: row("<b>Systemic</b> — Affecting the whole body, not just one area.", "<b>Sistémico</b> — Que afecta a todo el cuerpo, no solo una zona.", "<b>Systémique</b> — Qui touche tout le corps, pas seulement une zone.", "<b>全身性</b> — 影响全身，而不仅是某一部位。", "<b>Systemic</b> — Nakaaapekto sa buong katawan, hindi lang sa isang bahagi.", "<b>Toàn thân</b> — Ảnh hưởng toàn bộ cơ thể, không chỉ một vùng.", "<b>전신성</b> — 한 부위가 아니라 몸 전체에 영향을 줍니다.", "<b>Системный</b> — Затрагивает всё тело, а не только одну область."),
    gl_localized: row("<b>Localized</b> — Limited to one area.", "<b>Localizado</b> — Limitado a una zona.", "<b>Localisé</b> — Limité à une seule zone.", "<b>局部</b> — 局限于某一部位。", "<b>Localized</b> — Nakakulong sa isang bahagi lang.", "<b>Khu trú</b> — Giới hạn ở một vùng.", "<b>국소</b> — 한 부위에 국한됩니다.", "<b>Локализованный</b> — Ограничен одной областью."),
    gl_contagious: row("<b>Contagious</b> — Able to spread from person to person.", "<b>Contagioso</b> — Que puede transmitirse de persona a persona.", "<b>Contagieux</b> — Qui peut se transmettre d'une personne à l'autre.", "<b>传染性</b> — 能在人与人之间传播。", "<b>Nakakahawa</b> — Kayang kumalat mula sa tao patungo sa tao.", "<b>Lây</b> — Có thể lây từ người sang người.", "<b>전염성</b> — 사람에서 사람으로 퍼질 수 있습니다.", "<b>Заразный</b> — Может передаваться от человека к человеку."),
    gl_congenital: row("<b>Congenital</b> — Present from birth.", "<b>Congénito</b> — Presente desde el nacimiento.", "<b>Congénital</b> — Présent dès la naissance.", "<b>先天性</b> — 出生时即存在。", "<b>Kongenital</b> — Nariyan na mula pagsilang.", "<b>Bẩm sinh</b> — Có từ khi sinh ra.", "<b>선천성</b> — 태어날 때부터 있습니다.", "<b>Врождённый</b> — Присутствует с рождения."),
    gl_symptom: row("<b>Symptom</b> — Something you feel or notice, such as pain or nausea.", "<b>Síntoma</b> — Algo que sientes o notas, como dolor o náuseas.", "<b>Symptôme</b> — Ce que vous ressentez ou remarquez, comme une douleur ou des nausées.", "<b>症状</b> — 你感觉到或注意到的东西，如疼痛或恶心。", "<b>Sintomas</b> — Isang bagay na nararamdaman o napapansin mo, tulad ng sakit o pagduduwal.", "<b>Triệu chứng</b> — Điều bạn cảm nhận hoặc nhận thấy, như đau hay buồn nôn.", "<b>증상</b> — 통증이나 메스꺼움처럼 스스로 느끼거나 알아차리는 것.", "<b>Симптом</b> — То, что вы чувствуете или замечаете, например боль или тошнота."),
    gl_sign: row("<b>Sign</b> — Something a clinician can observe or measure, such as a rash or fever.", "<b>Signo</b> — Algo que un profesional puede observar o medir, como una erupción o fiebre.", "<b>Signe</b> — Ce qu'un soignant peut observer ou mesurer, comme une éruption ou de la fièvre.", "<b>体征</b> — 临床医生可以观察或测量的东西，如皮疹或发热。", "<b>Sign (senyales)</b> — Isang bagay na maoobserbahan o masusukat ng kliniko, tulad ng pantal o lagnat.", "<b>Dấu hiệu</b> — Điều bác sĩ có thể quan sát hoặc đo được, như phát ban hay sốt.", "<b>징후</b> — 의료진이 관찰하거나 측정할 수 있는 것, 예를 들어 발진이나 발열.", "<b>Признак</b> — То, что врач может увидеть или измерить, например сыпь или температура."),
    gl_syndrome: row("<b>Syndrome</b> — A group of symptoms that tend to occur together.", "<b>Síndrome</b> — Un conjunto de síntomas que suelen aparecer juntos.", "<b>Syndrome</b> — Un ensemble de symptômes qui surviennent souvent ensemble.", "<b>综合征</b> — 一组常常同时出现的症状。", "<b>Sindrom</b> — Isang pangkat ng mga sintomas na madalas magkasabay.", "<b>Hội chứng</b> — Một nhóm triệu chứng thường xuất hiện cùng nhau.", "<b>증후군</b> — 함께 나타나는 경향이 있는 증상들의 묶음.", "<b>Синдром</b> — Группа симптомов, которые обычно возникают вместе."),
    gl_diagnosis: row("<b>Diagnosis</b> — Identifying a condition from its signs and symptoms.", "<b>Diagnóstico</b> — Identificar una afección a partir de sus signos y síntomas.", "<b>Diagnostic</b> — Identifier une affection à partir de ses signes et symptômes.", "<b>诊断</b> — 根据体征和症状确定疾病。", "<b>Diagnosis</b> — Ang pagtukoy sa isang kondisyon mula sa mga senyales at sintomas nito.", "<b>Chẩn đoán</b> — Xác định một bệnh dựa trên dấu hiệu và triệu chứng.", "<b>진단</b> — 징후와 증상으로 질환을 알아내는 것.", "<b>Диагноз</b> — Определение состояния по его признакам и симптомам."),
    gl_prognosis: row("<b>Prognosis</b> — The likely course or outcome of a condition.", "<b>Pronóstico</b> — La evolución o el desenlace probable de una afección.", "<b>Pronostic</b> — L'évolution ou l'issue probable d'une affection.", "<b>预后</b> — 疾病可能的病程或结局。", "<b>Prognosis</b> — Ang malamang na takbo o kalalabasan ng isang kondisyon.", "<b>Tiên lượng</b> — Diễn tiến hoặc kết cục có khả năng của một bệnh.", "<b>예후</b> — 질환의 예상되는 경과나 결과.", "<b>Прогноз</b> — Вероятное течение или исход состояния."),
    gl_remission: row("<b>Remission</b> — When the signs of a disease lessen or disappear.", "<b>Remisión</b> — Cuando los signos de una enfermedad disminuyen o desaparecen.", "<b>Rémission</b> — Lorsque les signes d'une maladie diminuent ou disparaissent.", "<b>缓解</b> — 疾病的表现减轻或消失。", "<b>Remission</b> — Kapag humupa o nawala ang mga senyales ng sakit.", "<b>Thuyên giảm</b> — Khi các dấu hiệu của bệnh giảm hoặc biến mất.", "<b>관해</b> — 질병의 징후가 줄거나 사라지는 상태.", "<b>Ремиссия</b> — Когда признаки болезни ослабевают или исчезают."),
    gl_contra: row("<b>Contraindication</b> — A reason a particular treatment should not be used.", "<b>Contraindicación</b> — Un motivo por el que no debe usarse un tratamiento concreto.", "<b>Contre-indication</b> — Une raison pour laquelle un traitement donné ne doit pas être utilisé.", "<b>禁忌症</b> — 某种治疗不应使用的原因。", "<b>Kontraindikasyon</b> — Isang dahilan kung bakit hindi dapat gamitin ang isang partikular na paggamot.", "<b>Chống chỉ định</b> — Lý do khiến một phương pháp điều trị không nên dùng.", "<b>금기</b> — 특정 치료를 사용하면 안 되는 이유.", "<b>Противопоказание</b> — Причина, по которой определённое лечение применять нельзя."),
    gl_otc: row("<b>OTC (over-the-counter)</b> — A medicine you can buy without a prescription.", "<b>OTC (venta libre)</b> — Un medicamento que puedes comprar sin receta.", "<b>OTC (en vente libre)</b> — Un médicament que l'on peut acheter sans ordonnance.", "<b>OTC（非处方）</b> — 无需处方即可购买的药物。", "<b>OTC (over-the-counter)</b> — Isang gamot na mabibili nang walang reseta.", "<b>OTC (không kê đơn)</b> — Thuốc bạn có thể mua mà không cần đơn.", "<b>OTC(일반의약품)</b> — 처방 없이 살 수 있는 약.", "<b>OTC (безрецептурный)</b> — Лекарство, которое можно купить без рецепта."),
    gl_nsaid: row("<b>NSAID</b> — A non-steroidal anti-inflammatory drug, such as ibuprofen.", "<b>AINE</b> — Un antiinflamatorio no esteroideo, como el ibuprofeno.", "<b>AINS</b> — Un anti-inflammatoire non stéroïdien, comme l'ibuprofène.", "<b>NSAID（非甾体抗炎药）</b> — 一类非甾体抗炎药，如布洛芬。", "<b>NSAID</b> — Isang non-steroidal anti-inflammatory drug, tulad ng ibuprofen.", "<b>NSAID</b> — Thuốc chống viêm không steroid, như ibuprofen.", "<b>NSAID</b> — 비스테로이드성 소염제(예: 이부프로펜).", "<b>НПВП</b> — Нестероидный противовоспалительный препарат, например ибупрофен."),
    gl_analgesic: row("<b>Analgesic</b> — A medicine that relieves pain.", "<b>Analgésico</b> — Un medicamento que alivia el dolor.", "<b>Analgésique</b> — Un médicament qui soulage la douleur.", "<b>镇痛药</b> — 缓解疼痛的药物。", "<b>Analgesic</b> — Isang gamot na nagpapawi ng sakit.", "<b>Thuốc giảm đau</b> — Thuốc làm dịu cơn đau.", "<b>진통제</b> — 통증을 완화하는 약.", "<b>Анальгетик</b> — Лекарство, снимающее боль."),
    gl_antipyretic: row("<b>Antipyretic</b> — A medicine that reduces fever.", "<b>Antipirético</b> — Un medicamento que reduce la fiebre.", "<b>Antipyrétique</b> — Un médicament qui fait baisser la fièvre.", "<b>退热药</b> — 降低发热的药物。", "<b>Antipyretic</b> — Isang gamot na nagpapababa ng lagnat.", "<b>Thuốc hạ sốt</b> — Thuốc làm giảm sốt.", "<b>해열제</b> — 열을 내리는 약.", "<b>Жаропонижающее</b> — Лекарство, снижающее температуру."),
    gl_edema: row("<b>Edema</b> — Swelling caused by extra fluid in the tissues.", "<b>Edema</b> — Hinchazón causada por exceso de líquido en los tejidos.", "<b>Œdème</b> — Gonflement dû à un excès de liquide dans les tissus.", "<b>水肿</b> — 组织中多余液体引起的肿胀。", "<b>Edema</b> — Pamamaga dulot ng labis na likido sa mga tisyu.", "<b>Phù</b> — Sưng do dư thừa dịch trong mô.", "<b>부종</b> — 조직에 체액이 과도하게 고여 생기는 부기.", "<b>Отёк</b> — Припухлость из-за избытка жидкости в тканях."),
    gl_lesion: row("<b>Lesion</b> — An area of abnormal or damaged tissue.", "<b>Lesión</b> — Una zona de tejido anormal o dañado.", "<b>Lésion</b> — Une zone de tissu anormal ou endommagé.", "<b>病灶</b> — 异常或受损的组织区域。", "<b>Lesyon</b> — Isang bahagi ng abnormal o nasirang tisyu.", "<b>Tổn thương</b> — Vùng mô bất thường hoặc bị hư hại.", "<b>병변</b> — 비정상적이거나 손상된 조직 부위.", "<b>Очаг (поражение)</b> — Участок аномальной или повреждённой ткани."),
    gl_disc: row("<b>Note:</b> These are simplified, general definitions for everyday understanding, not clinical criteria. Meanings can vary by context; ask a clinician about your specific situation.", "<b>Nota:</b> Son definiciones generales y simplificadas para la comprensión cotidiana, no criterios clínicos. Los significados pueden variar según el contexto; consulta a un profesional sobre tu situación concreta.", "<b>Remarque :</b> Ce sont des définitions générales et simplifiées pour une compréhension quotidienne, pas des critères cliniques. Les sens peuvent varier selon le contexte ; demandez à un soignant pour votre situation précise.", "<b>注意：</b>这些是为日常理解而简化的一般定义，并非临床标准。含义可能因语境而异；请就您的具体情况咨询医生。", "<b>Paalala:</b> Ito ay pinasimpleng, pangkalahatang kahulugan para sa pang-araw-araw na pag-unawa, hindi klinikal na pamantayan. Maaaring mag-iba ang kahulugan ayon sa konteksto; magtanong sa kliniko tungkol sa iyong partikular na sitwasyon.", "<b>Lưu ý:</b> Đây là những định nghĩa chung, đơn giản hóa để dễ hiểu hằng ngày, không phải tiêu chí lâm sàng. Nghĩa có thể thay đổi theo ngữ cảnh; hãy hỏi bác sĩ về tình huống cụ thể của bạn.", "<b>참고:</b> 이는 일상적 이해를 위한 단순화된 일반 정의이며 임상 기준이 아닙니다. 의미는 맥락에 따라 다를 수 있으니 구체적인 상황은 의료진에게 문의하세요.", "<b>Примечание:</b> Это упрощённые общие определения для повседневного понимания, а не клинические критерии. Значения могут зависеть от контекста; спросите врача о вашей конкретной ситуации."),

    // ---- A–Z ailments page ----
    ail_h1: row("A–Z Index of Common Ailments", "Índice A–Z de enfermedades comunes", "Index A–Z des maladies courantes", "常见疾病 A–Z 索引", "A–Z na Indeks ng Karaniwang Sakit", "Chỉ mục A–Z các bệnh thường gặp", "흔한 질환 A–Z 색인", "Указатель распространённых болезней А–Я"),

    // ---- find care page ----
    fc_step1: row("1 · Your details", "1 · Tus datos", "1 · Vos informations", "1 · 您的信息", "1 · Iyong mga detalye", "1 · Thông tin của bạn", "1 · 내 정보", "1 · Ваши данные"),
    fc_step2: row("2 · Your care plan", "2 · Tu plan de atención", "2 · Votre plan de soins", "2 · 您的就医计划", "2 · Iyong plano sa pangangalaga", "2 · Kế hoạch chăm sóc của bạn", "2 · 진료 계획", "2 · Ваш план помощи"),

    /* ---- sidebar strings that were referenced by script.js but never defined here
           (they silently fell back to English in all 8 languages) ---- */
    sc_nomatch_word: row("No match — try another word.", "Sin coincidencias: prueba con otra palabra.", "Aucun résultat — essayez un autre mot.", "无匹配结果——请换个词试试。", "Walang tugma — subukan ang ibang salita.", "Không có kết quả — hãy thử từ khác.", "일치하는 항목이 없습니다 — 다른 단어로 검색해 보세요.", "Совпадений нет — попробуйте другое слово."),
    sc_loading: row("Loading symptom database…", "Cargando la base de datos de síntomas…", "Chargement de la base de données des symptômes…", "正在加载症状数据库…", "Nilo-load ang database ng sintomas…", "Đang tải cơ sở dữ liệu triệu chứng…", "증상 데이터베이스를 불러오는 중…", "Загрузка базы симптомов…"),
    sc_loaderr: row("Couldn’t load the symptom database. Open the site through a web server (not a file:// path) for the checker to work.", "No se pudo cargar la base de datos de síntomas. Abre el sitio a través de un servidor web (no una ruta file://) para que funcione el verificador.", "Impossible de charger la base de données des symptômes. Ouvrez le site via un serveur web (pas un chemin file://) pour que le vérificateur fonctionne.", "无法加载症状数据库。请通过网页服务器（而非 file:// 路径）打开本站，自查工具才能正常运行。", "Hindi ma-load ang database ng sintomas. Buksan ang site sa isang web server (hindi file:// path) para gumana ang checker.", "Không tải được cơ sở dữ liệu triệu chứng. Hãy mở trang qua máy chủ web (không phải đường dẫn file://) để công cụ hoạt động.", "증상 데이터베이스를 불러오지 못했습니다. 체커가 작동하려면 사이트를 웹 서버로 열어주세요(file:// 경로 아님).", "Не удалось загрузить базу симптомов. Откройте сайт через веб-сервер (не через путь file://), чтобы проверка работала."),

    /* ---- Find Care Near You (care-finder.js) ---- */
    fc_off: row("The care finder is currently turned off.", "El buscador de atención está desactivado.", "Le localisateur de soins est désactivé.", "就医查找功能当前已关闭。", "Naka-off ang care finder sa ngayon.", "Công cụ tìm nơi khám hiện đang tắt.", "진료 찾기 기능이 현재 꺼져 있습니다.", "Поиск помощи сейчас отключён."),
    fc_facility: row("Care facility", "Centro de atención", "Établissement de soins", "医疗机构", "Pasilidad ng pangangalaga", "Cơ sở y tế", "의료 기관", "Медицинское учреждение"),
    fc_db_error: row("Couldn’t load the symptom database. Open this site through a web server (not a file:// path).", "No se pudo cargar la base de datos de síntomas. Abre este sitio a través de un servidor web (no una ruta file://).", "Impossible de charger la base de données des symptômes. Ouvrez ce site via un serveur web (pas un chemin file://).", "无法加载症状数据库。请通过网页服务器打开本网站（而非 file:// 路径）。", "Hindi ma-load ang database ng sintomas. Buksan ang site na ito sa isang web server (hindi file:// path).", "Không tải được cơ sở dữ liệu triệu chứng. Hãy mở trang này qua máy chủ web (không phải đường dẫn file://).", "증상 데이터베이스를 불러오지 못했습니다. 이 사이트를 웹 서버로 열어주세요(file:// 경로 아님).", "Не удалось загрузить базу симптомов. Откройте сайт через веб-сервер (не через путь file://)."),

    fc_aboutyou: row("About you", "Sobre ti", "À propos de vous", "关于您", "Tungkol sa iyo", "Về bạn", "내 정보", "О вас"),
    fc_yoursymptoms: row("Your symptoms", "Tus síntomas", "Vos symptômes", "您的症状", "Ang iyong mga sintomas", "Triệu chứng của bạn", "내 증상", "Ваши симптомы"),
    fc_where: row("Where are you?", "¿Dónde estás?", "Où êtes-vous ?", "您在哪里？", "Nasaan ka?", "Bạn đang ở đâu?", "현재 위치는 어디인가요?", "Где вы находитесь?"),
    fc_recommended: row("Recommended care near you", "Atención recomendada cerca de ti", "Soins recommandés près de chez vous", "为您推荐的附近医疗", "Inirerekomendang pangangalaga malapit sa iyo", "Nơi khám được đề xuất gần bạn", "가까운 추천 진료", "Рекомендуемая помощь рядом с вами"),
    fc_nosymptoms: row("No symptoms yet. Add what you’re experiencing above — or open the Symptom Checker on any page first.", "Aún no hay síntomas. Añade arriba lo que sientes — o abre primero el Verificador de síntomas en cualquier página.", "Aucun symptôme pour l’instant. Ajoutez ci-dessus ce que vous ressentez — ou ouvrez d’abord le Vérificateur de symptômes sur n’importe quelle page.", "尚未添加症状。请在上方添加您的感受——或先在任意页面打开症状自查工具。", "Wala pang sintomas. Idagdag sa itaas ang nararamdaman mo — o buksan muna ang Symptom Checker sa alinmang pahina.", "Chưa có triệu chứng nào. Hãy thêm điều bạn đang gặp ở trên — hoặc mở Công cụ kiểm tra triệu chứng ở bất kỳ trang nào trước.", "아직 증상이 없습니다. 위에서 겪고 있는 증상을 추가하거나, 먼저 아무 페이지에서 증상 체커를 열어보세요.", "Симптомов пока нет. Добавьте выше то, что вы чувствуете, — или сначала откройте «Проверку симптомов» на любой странице."),
    fc_remove: row("Remove", "Quitar", "Retirer", "移除", "Alisin", "Xoá", "제거", "Удалить"),

    fc_lv_none_d: row("Add symptoms on the left and we’ll suggest the right type of care and find it near you.", "Añade síntomas a la izquierda y te sugeriremos el tipo de atención adecuado y lo buscaremos cerca de ti.", "Ajoutez des symptômes à gauche et nous vous suggérerons le type de soins adapté, près de chez vous.", "在左侧添加症状，我们会建议合适的就医类型并在您附近查找。", "Magdagdag ng mga sintomas sa kaliwa at magmumungkahi kami ng tamang uri ng pangangalaga malapit sa iyo.", "Thêm triệu chứng ở bên trái, chúng tôi sẽ gợi ý loại hình chăm sóc phù hợp và tìm gần bạn.", "왼쪽에서 증상을 추가하면 적절한 진료 유형을 제안하고 가까운 곳을 찾아드립니다.", "Добавьте симптомы слева — мы подскажем подходящий тип помощи и найдём его рядом с вами."),
    fc_lv_r_t: row("Consider urgent or emergency care", "Considera atención urgente o de emergencia", "Envisagez des soins urgents ou d’urgence", "请考虑急诊或紧急就医", "Isaalang-alang ang urgent o emergency care", "Cân nhắc chăm sóc khẩn cấp hoặc cấp cứu", "응급 또는 긴급 진료를 고려하세요", "Рассмотрите неотложную или экстренную помощь"),
    fc_lv_r_d: row("What you described closely matches a condition that can be serious. If it is severe, sudden, or getting worse, call 911 (US) or your local emergency number, or go to an emergency room now.", "Lo que describes coincide estrechamente con una afección que puede ser grave. Si es intensa, repentina o empeora, llama al 911 (EE. UU.) o a tu número local de emergencias, o acude ahora a urgencias.", "Ce que vous décrivez correspond étroitement à une affection pouvant être grave. Si c’est intense, soudain ou s’aggrave, appelez le 911 (États-Unis) ou votre numéro d’urgence local, ou rendez-vous aux urgences maintenant.", "您描述的情况与可能严重的疾病高度吻合。如果症状剧烈、突然出现或正在加重，请拨打 911（美国）或当地急救电话，或立即前往急诊室。", "Ang inilarawan mo ay malapit na tumutugma sa kondisyong maaaring seryoso. Kung matindi, biglaan, o lumalala, tumawag sa 911 (US) o sa lokal na emergency number, o pumunta na sa emergency room.", "Điều bạn mô tả rất khớp với một tình trạng có thể nghiêm trọng. Nếu nặng, đột ngột hoặc đang xấu đi, hãy gọi 911 (Hoa Kỳ) hoặc số cấp cứu địa phương, hoặc đến phòng cấp cứu ngay.", "설명하신 내용이 심각할 수 있는 질환과 매우 유사합니다. 증상이 심하거나 갑작스럽거나 악화된다면 911(미국) 또는 현지 응급 번호로 전화하거나 지금 응급실로 가세요.", "То, что вы описали, близко совпадает с состоянием, которое может быть серьёзным. Если это тяжело, внезапно или ухудшается — звоните 911 (США) или в местную службу экстренной помощи либо немедленно поезжайте в отделение неотложной помощи."),
    fc_lv_y_t: row("You should see a doctor", "Deberías ver a un médico", "Vous devriez consulter un médecin", "您应该就医", "Dapat kang magpatingin sa doktor", "Bạn nên đi khám bác sĩ", "진료를 받아보세요", "Вам следует обратиться к врачу"),
    fc_lv_y_d: row("Your symptoms are worth a medical review, though they’re not usually an emergency. Urgent care or a same-day appointment is a reasonable start.", "Tus síntomas merecen una revisión médica, aunque no suelen ser una emergencia. Una consulta de urgencia o una cita el mismo día es un buen comienzo.", "Vos symptômes méritent un avis médical, même s’il ne s’agit généralement pas d’une urgence. Un centre de soins urgents ou un rendez-vous le jour même est un bon début.", "您的症状值得就医检查，但通常不属于急诊。前往紧急护理中心或当天预约就诊是合理的起点。", "Karapat-dapat suriin ng doktor ang iyong mga sintomas, kahit hindi ito karaniwang emergency. Magandang simula ang urgent care o same-day na appointment.", "Triệu chứng của bạn nên được bác sĩ xem xét, dù thường không phải cấp cứu. Khám khẩn cấp hoặc hẹn khám trong ngày là khởi đầu hợp lý.", "증상은 진료를 받아볼 필요가 있지만 대개 응급 상황은 아닙니다. 긴급 진료나 당일 예약이 적절한 시작입니다.", "Ваши симптомы заслуживают осмотра врача, хотя обычно это не экстренный случай. Неотложная помощь или приём в тот же день — разумное начало."),
    fc_lv_g_t: row("Likely self-care or routine care", "Probablemente autocuidado o atención de rutina", "Probablement des soins personnels ou de routine", "可能只需自我护理或常规就医", "Malamang self-care o routine care", "Có thể tự chăm sóc hoặc khám thường quy", "자가 관리 또는 일반 진료로 충분할 수 있음", "Вероятно, самопомощь или плановый приём"),
    fc_lv_g_d: row("Your symptoms are usually mild. Self-care or a routine primary-care visit is typically enough — seek care sooner if things change.", "Tus síntomas suelen ser leves. El autocuidado o una visita de rutina al médico de cabecera suele bastar; busca atención antes si algo cambia.", "Vos symptômes sont généralement légers. Les soins personnels ou une visite de routine chez le médecin traitant suffisent en général — consultez plus tôt si la situation change.", "您的症状通常较轻。自我护理或常规基层就诊一般已足够——若情况变化请尽早就医。", "Karaniwang banayad ang iyong mga sintomas. Sapat na ang self-care o routine na pagpapatingin sa primary care — magpatingin agad kung may pagbabago.", "Triệu chứng của bạn thường nhẹ. Tự chăm sóc hoặc khám thường quy tại cơ sở ban đầu thường là đủ — hãy đi khám sớm hơn nếu có thay đổi.", "증상은 대체로 경미합니다. 자가 관리나 일반 진료 방문으로 충분한 경우가 많습니다 — 상태가 달라지면 더 일찍 진료를 받으세요.", "Ваши симптомы обычно лёгкие. Обычно достаточно самопомощи или планового визита к терапевту — обратитесь раньше, если состояние изменится."),

    fc_moresymptoms: row("Adding more symptoms usually gives more precise results.", "Añadir más síntomas suele dar resultados más precisos.", "Ajouter plus de symptômes donne généralement des résultats plus précis.", "添加更多症状通常能获得更精确的结果。", "Ang pagdaragdag ng mas maraming sintomas ay kadalasang nagbibigay ng mas tumpak na resulta.", "Thêm nhiều triệu chứng thường cho kết quả chính xác hơn.", "증상을 더 추가하면 대개 더 정확한 결과가 나옵니다.", "Чем больше симптомов вы добавите, тем точнее обычно результат."),

    fc_er_tt: row("Emergency room", "Sala de emergencias", "Service d’urgences", "急诊室", "Emergency room", "Phòng cấp cứu", "응급실", "Отделение неотложной помощи"),
    fc_er_lab: row("an ER", "una sala de emergencias", "un service d’urgences", "急诊室", "isang ER", "phòng cấp cứu", "응급실", "отделение неотложной помощи"),
    fc_er_why: row("What you described closely matches a condition that can be serious. If it is severe or sudden, call 911 (US) or your local emergency number instead of driving.", "Lo que describes coincide estrechamente con una afección que puede ser grave. Si es intensa o repentina, llama al 911 (EE. UU.) o a tu número local de emergencias en lugar de conducir.", "Ce que vous décrivez correspond étroitement à une affection pouvant être grave. Si c’est intense ou soudain, appelez le 911 (États-Unis) ou votre numéro d’urgence local plutôt que de conduire.", "您描述的情况与可能严重的疾病高度吻合。如果症状剧烈或突然，请拨打 911（美国）或当地急救电话，不要自行驾车。", "Ang inilarawan mo ay malapit na tumutugma sa kondisyong maaaring seryoso. Kung matindi o biglaan, tumawag sa 911 (US) o sa lokal na emergency number sa halip na magmaneho.", "Điều bạn mô tả rất khớp với một tình trạng có thể nghiêm trọng. Nếu nặng hoặc đột ngột, hãy gọi 911 (Hoa Kỳ) hoặc số cấp cứu địa phương thay vì tự lái xe.", "설명하신 내용이 심각할 수 있는 질환과 매우 유사합니다. 증상이 심하거나 갑작스럽다면 직접 운전하지 말고 911(미국) 또는 현지 응급 번호로 전화하세요.", "То, что вы описали, близко совпадает с состоянием, которое может быть серьёзным. Если это тяжело или внезапно, звоните 911 (США) или в местную службу экстренной помощи, а не садитесь за руль."),
    fc_uc_tt: row("Urgent care", "Atención urgente", "Soins urgents", "紧急护理", "Urgent care", "Khám khẩn cấp", "긴급 진료", "Неотложная помощь"),
    fc_uc_lab: row("urgent care", "atención urgente", "soins urgents", "紧急护理", "urgent care", "khám khẩn cấp", "긴급 진료", "неотложную помощь"),
    fc_uc_why: row("Walk-in option for problems that need attention today but aren’t emergencies.", "Opción sin cita para problemas que necesitan atención hoy pero no son emergencias.", "Option sans rendez-vous pour des problèmes à traiter aujourd’hui, mais sans urgence vitale.", "适合当天需要处理但非急诊问题的免预约选择。", "Walk-in na opsyon para sa problemang kailangang asikasuhin ngayon pero hindi emergency.", "Lựa chọn khám không hẹn trước cho vấn đề cần xử lý trong ngày nhưng không phải cấp cứu.", "오늘 진료가 필요하지만 응급은 아닌 문제를 위한 예약 없이 가능한 선택입니다.", "Вариант без записи для проблем, требующих внимания сегодня, но не экстренных."),
    fc_pc_tt: row("Primary care / walk-in", "Atención primaria / sin cita", "Médecin traitant / sans rendez-vous", "基层医疗 / 免预约", "Primary care / walk-in", "Khám ban đầu / không hẹn", "일차 진료 / 워크인", "Первичная помощь / без записи"),
    fc_pc_lab: row("a clinic", "una clínica", "une clinique", "诊所", "isang klinika", "phòng khám", "진료소", "клинику"),
    fc_pc_why: row("For a routine check, ongoing symptoms, or a referral to a specialist.", "Para un chequeo de rutina, síntomas persistentes o una derivación a un especialista.", "Pour un contrôle de routine, des symptômes persistants ou une orientation vers un spécialiste.", "适用于常规检查、持续症状或转诊至专科医生。", "Para sa routine check, tuloy-tuloy na sintomas, o referral sa espesyalista.", "Dành cho khám định kỳ, triệu chứng kéo dài, hoặc giới thiệu đến bác sĩ chuyên khoa.", "정기 검진, 지속되는 증상, 또는 전문의 의뢰가 필요할 때.", "Для планового осмотра, сохраняющихся симптомов или направления к специалисту."),
    fc_ph_tt: row("Pharmacy", "Farmacia", "Pharmacie", "药房", "Parmasya", "Nhà thuốc", "약국", "Аптека"),
    fc_ph_lab: row("a pharmacy", "una farmacia", "une pharmacie", "药房", "isang parmasya", "nhà thuốc", "약국", "аптеку"),
    fc_ph_why: row("Pharmacies stock the over-the-counter options below, and the pharmacist can answer questions for free — no appointment needed.", "Las farmacias tienen las opciones sin receta que se indican abajo, y el farmacéutico puede responder preguntas gratis, sin cita.", "Les pharmacies proposent les options en vente libre ci-dessous, et le pharmacien peut répondre gratuitement à vos questions, sans rendez-vous.", "药房备有下方的非处方药选项，药剂师可免费解答疑问，无需预约。", "May stock ang mga parmasya ng mga OTC na opsyon sa ibaba, at libreng makakasagot ang parmasyutiko — walang appointment na kailangan.", "Nhà thuốc có sẵn các lựa chọn không kê đơn bên dưới, và dược sĩ có thể giải đáp miễn phí — không cần hẹn trước.", "약국에는 아래의 일반의약품이 있으며, 약사에게 무료로 문의할 수 있습니다 — 예약이 필요 없습니다.", "В аптеках есть безрецептурные средства, перечисленные ниже, а фармацевт бесплатно ответит на вопросы — запись не нужна."),

    fc_otc_h: row("Over-the-counter options", "Opciones sin receta", "Options en vente libre", "非处方药选项", "Mga opsyong OTC", "Lựa chọn thuốc không kê đơn", "일반의약품(OTC) 선택지", "Безрецептурные средства"),
    fc_otc_why: row("These over-the-counter categories may ease the symptoms you added. They relieve symptoms rather than treat the cause, so still follow the care advice above. Read the label, follow the dosing on it, and ask a pharmacist if you are unsure or take other medicines.", "Estas categorías de medicamentos sin receta pueden aliviar los síntomas que añadiste. Alivian los síntomas, no tratan la causa, así que sigue las recomendaciones de atención de arriba. Lee la etiqueta, sigue la dosis indicada y pregunta a un farmacéutico si tienes dudas o tomas otros medicamentos.", "Ces catégories de médicaments en vente libre peuvent soulager les symptômes que vous avez ajoutés. Elles soulagent les symptômes sans traiter la cause : suivez donc les conseils de soins ci-dessus. Lisez l’étiquette, respectez la posologie indiquée et demandez à un pharmacien en cas de doute ou si vous prenez d’autres médicaments.", "以下非处方药类别可能缓解您添加的症状。它们只缓解症状、并不治疗病因，因此仍请遵循上方的就医建议。请阅读标签、遵循其中的用量说明；如有疑问或正在服用其他药物，请咨询药剂师。", "Maaaring makatulong ang mga kategoryang OTC na ito sa mga sintomas na idinagdag mo. Pinapaginhawa nila ang sintomas, hindi ginagamot ang sanhi, kaya sundin pa rin ang payo sa pangangalaga sa itaas. Basahin ang label, sundin ang dosing dito, at magtanong sa parmasyutiko kung hindi ka sigurado o umiinom ng ibang gamot.", "Các nhóm thuốc không kê đơn dưới đây có thể làm dịu những triệu chứng bạn đã thêm. Chúng giảm triệu chứng chứ không điều trị nguyên nhân, vì vậy hãy vẫn làm theo hướng dẫn chăm sóc ở trên. Hãy đọc nhãn, tuân theo liều ghi trên nhãn, và hỏi dược sĩ nếu bạn không chắc hoặc đang dùng thuốc khác.", "아래 일반의약품 분류가 추가하신 증상을 완화하는 데 도움이 될 수 있습니다. 원인을 치료하는 것이 아니라 증상을 완화할 뿐이므로, 위의 진료 안내는 그대로 따르세요. 라벨을 읽고 표시된 용법·용량을 따르며, 확실하지 않거나 다른 약을 복용 중이라면 약사에게 문의하세요.", "Эти категории безрецептурных средств могут облегчить добавленные вами симптомы. Они снимают симптомы, а не лечат причину, поэтому всё равно следуйте рекомендациям по помощи выше. Прочитайте этикетку, следуйте указанной на ней дозировке и спросите фармацевта, если сомневаетесь или принимаете другие лекарства."),
    fc_otc_link: row("Read the full OTC guide", "Leer la guía completa de medicamentos sin receta", "Lire le guide complet des médicaments en vente libre", "阅读完整的非处方药指南", "Basahin ang buong gabay sa OTC", "Đọc hướng dẫn thuốc không kê đơn đầy đủ", "전체 OTC 가이드 읽기", "Читать полное руководство по безрецептурным средствам"),
    fc_otc_disc: row("Categories only — not a prescription or a dosing recommendation. Symptom Finder does not recommend specific brands or doses.", "Solo categorías: no es una receta ni una recomendación de dosis. Symptom Finder no recomienda marcas ni dosis específicas.", "Catégories uniquement — ni ordonnance, ni recommandation de posologie. Symptom Finder ne recommande ni marques ni doses précises.", "仅为类别提示——并非处方或用量建议。Symptom Finder 不推荐具体品牌或剂量。", "Mga kategorya lamang — hindi ito reseta o rekomendasyon ng dosis. Hindi nagrerekomenda ang Symptom Finder ng partikular na brand o dosis.", "Chỉ là nhóm thuốc — không phải đơn thuốc hay khuyến nghị liều dùng. Symptom Finder không gợi ý thương hiệu hay liều cụ thể.", "분류 정보일 뿐이며 처방이나 용량 권고가 아닙니다. Symptom Finder는 특정 브랜드나 용량을 권장하지 않습니다.", "Только категории — это не рецепт и не рекомендация по дозировке. Symptom Finder не рекомендует конкретные бренды или дозы."),

    otc_lab_pain: row("Pain &amp; fever", "Dolor y fiebre", "Douleur et fièvre", "疼痛与发热", "Sakit at lagnat", "Đau và sốt", "통증·발열", "Боль и жар"),
    otc_lab_allergy: row("Allergy &amp; itching", "Alergia y picazón", "Allergie et démangeaisons", "过敏与瘙痒", "Allergy at pangangati", "Dị ứng và ngứa", "알레르기·가려움", "Аллергия и зуд"),
    otc_lab_congestion: row("Nasal congestion", "Congestión nasal", "Congestion nasale", "鼻塞", "Barado ang ilong", "Nghẹt mũi", "코막힘", "Заложенность носа"),
    otc_lab_cough: row("Cough &amp; cold", "Tos y resfriado", "Toux et rhume", "咳嗽与感冒", "Ubo at sipon", "Ho và cảm lạnh", "기침·감기", "Кашель и простуда"),
    otc_lab_heartburn: row("Heartburn &amp; indigestion", "Acidez e indigestión", "Brûlures d’estomac et indigestion", "烧心与消化不良", "Heartburn at indigestion", "Ợ nóng và khó tiêu", "속쓰림·소화불량", "Изжога и несварение"),
    otc_lab_diarrhea: row("Diarrhea", "Diarrea", "Diarrhée", "腹泻", "Pagtatae", "Tiêu chảy", "설사", "Диарея"),
    otc_lab_constipation: row("Constipation", "Estreñimiento", "Constipation", "便秘", "Constipation", "Táo bón", "변비", "Запор"),
    otc_lab_skin: row("Skin care", "Cuidado de la piel", "Soins de la peau", "皮肤护理", "Pangangalaga sa balat", "Chăm sóc da", "피부 관리", "Уход за кожей"),

    fc_uselocation: row("Use my location", "Usar mi ubicación", "Utiliser ma position", "使用我的位置", "Gamitin ang aking lokasyon", "Dùng vị trí của tôi", "내 위치 사용", "Использовать моё местоположение"),
    fc_locating: row("Locating…", "Localizando…", "Localisation…", "定位中…", "Hinahanap ang lokasyon…", "Đang định vị…", "위치 확인 중…", "Определение местоположения…"),
    fc_ortype: row("— or type it —", "— o escríbela —", "— ou saisissez-la —", "— 或手动输入 —", "— o i-type ito —", "— hoặc nhập —", "— 또는 직접 입력 —", "— или введите вручную —"),
    fc_loc_ph: row("City, State or full address (e.g. Boston, MA)", "Ciudad, estado o dirección completa (p. ej., Boston, MA)", "Ville, région ou adresse complète (ex. : Boston, MA)", "城市、州或完整地址（例如 Boston, MA）", "Lungsod, State o buong address (hal. Boston, MA)", "Thành phố, bang hoặc địa chỉ đầy đủ (vd. Boston, MA)", "도시, 주 또는 전체 주소 (예: Boston, MA)", "Город, штат или полный адрес (напр., Boston, MA)"),
    fc_using: row("Using this location now:", "Usando esta ubicación ahora:", "Position utilisée actuellement :", "当前使用的位置：", "Ginagamit na lokasyon ngayon:", "Vị trí đang dùng:", "현재 사용 중인 위치:", "Сейчас используется это местоположение:"),
    fc_using_gps: row("your device’s GPS position", "la posición GPS de tu dispositivo", "la position GPS de votre appareil", "您设备的 GPS 位置", "ang GPS position ng device mo", "vị trí GPS của thiết bị bạn", "기기의 GPS 위치", "GPS-положение вашего устройства"),
    fc_resolving: row("Looking up that address…", "Buscando esa dirección…", "Recherche de cette adresse…", "正在查找该地址…", "Hinahanap ang address na iyon…", "Đang tra cứu địa chỉ đó…", "해당 주소를 확인하는 중…", "Поиск этого адреса…"),
    fc_typed_wins: row("Typed address is being used instead of your GPS position.", "Se está usando la dirección escrita en lugar de tu posición GPS.", "L’adresse saisie est utilisée à la place de votre position GPS.", "正在使用手动输入的地址，而非您的 GPS 位置。", "Ginagamit ang na-type na address sa halip na ang GPS position mo.", "Địa chỉ đã nhập đang được dùng thay cho vị trí GPS của bạn.", "GPS 위치 대신 입력하신 주소를 사용하고 있습니다.", "Используется введённый адрес, а не ваше GPS-положение."),
    fc_geo_unavail: row("Geolocation isn’t available in this browser — type your location below.", "La geolocalización no está disponible en este navegador: escribe tu ubicación abajo.", "La géolocalisation n’est pas disponible dans ce navigateur — saisissez votre position ci-dessous.", "此浏览器不支持定位——请在下方输入您的位置。", "Walang geolocation sa browser na ito — i-type ang lokasyon mo sa ibaba.", "Trình duyệt này không hỗ trợ định vị — hãy nhập vị trí của bạn bên dưới.", "이 브라우저에서는 위치 확인을 사용할 수 없습니다 — 아래에 위치를 입력하세요.", "Геолокация недоступна в этом браузере — введите местоположение ниже."),
    fc_geo_denied: row("Couldn’t get your location (permission denied or unavailable) — type it below.", "No se pudo obtener tu ubicación (permiso denegado o no disponible): escríbela abajo.", "Impossible d’obtenir votre position (autorisation refusée ou indisponible) — saisissez-la ci-dessous.", "无法获取您的位置（权限被拒绝或不可用）——请在下方输入。", "Hindi makuha ang lokasyon mo (tinanggihan ang permission o hindi available) — i-type ito sa ibaba.", "Không lấy được vị trí của bạn (bị từ chối quyền hoặc không khả dụng) — hãy nhập bên dưới.", "위치를 가져올 수 없습니다(권한 거부 또는 사용 불가) — 아래에 입력하세요.", "Не удалось определить местоположение (доступ запрещён или недоступен) — введите его ниже."),

    fc_shownear: row("Show {x} near me", "Mostrar {x} cerca de mí", "Afficher {x} près de moi", "显示我附近的{x}", "Ipakita ang {x} malapit sa akin", "Hiển thị {x} gần tôi", "가까운 {x} 보기", "Показать {x} рядом со мной"),
    fc_findmaps: row("Find {x} near you", "Encontrar {x} cerca de ti", "Trouver {x} près de chez vous", "查找您附近的{x}", "Maghanap ng {x} malapit sa iyo", "Tìm {x} gần bạn", "가까운 {x} 찾기", "Найти {x} рядом с вами"),
    fc_openmaps: row("or open in Google Maps", "o abrir en Google Maps", "ou ouvrir dans Google Maps", "或在 Google 地图中打开", "o buksan sa Google Maps", "hoặc mở trong Google Maps", "또는 Google 지도에서 열기", "или открыть в Google Картах"),
    fc_finding: row("Finding nearby options…", "Buscando opciones cercanas…", "Recherche d’options à proximité…", "正在查找附近的选项…", "Naghahanap ng malapit na opsyon…", "Đang tìm các lựa chọn gần đây…", "가까운 곳을 찾는 중…", "Поиск вариантов поблизости…"),
    fc_freeosm: row("(free OpenStreetMap search)", "(búsqueda gratuita de OpenStreetMap)", "(recherche gratuite OpenStreetMap)", "（免费的 OpenStreetMap 搜索）", "(libreng OpenStreetMap search)", "(tìm kiếm OpenStreetMap miễn phí)", "(무료 OpenStreetMap 검색)", "(бесплатный поиск OpenStreetMap)"),
    fc_addloc: row("Add your location above first (use the button or type a city/address).", "Primero añade tu ubicación arriba (usa el botón o escribe una ciudad/dirección).", "Ajoutez d’abord votre position ci-dessus (utilisez le bouton ou saisissez une ville/adresse).", "请先在上方添加您的位置（使用按钮或输入城市/地址）。", "Idagdag muna ang lokasyon mo sa itaas (gamitin ang button o mag-type ng lungsod/address).", "Trước tiên hãy thêm vị trí của bạn ở trên (dùng nút hoặc nhập thành phố/địa chỉ).", "먼저 위에서 위치를 추가하세요(버튼을 사용하거나 도시/주소를 입력).", "Сначала укажите местоположение выше (нажмите кнопку или введите город/адрес)."),
    fc_nofacilities: row("No named facilities found nearby in the free data.", "No se encontraron centros con nombre cerca en los datos gratuitos.", "Aucun établissement nommé trouvé à proximité dans les données gratuites.", "在免费数据中未找到附近的具名机构。", "Walang nahanap na pinangalanang pasilidad sa malapit sa libreng data.", "Không tìm thấy cơ sở có tên nào gần đây trong dữ liệu miễn phí.", "무료 데이터에서 근처의 명칭이 있는 시설을 찾지 못했습니다.", "В бесплатных данных поблизости не найдено учреждений с названием."),
    fc_directions: row("Directions", "Cómo llegar", "Itinéraire", "路线", "Direksyon", "Chỉ đường", "길찾기", "Маршрут"),
    fc_err_places: row("Couldn’t load nearby places. Check the API key &amp; billing, or use the map link.", "No se pudieron cargar los lugares cercanos. Revisa la clave de API y la facturación, o usa el enlace del mapa.", "Impossible de charger les lieux à proximité. Vérifiez la clé d’API et la facturation, ou utilisez le lien de la carte.", "无法加载附近的地点。请检查 API 密钥与结算设置，或使用地图链接。", "Hindi ma-load ang mga malapit na lugar. Tingnan ang API key at billing, o gamitin ang link ng mapa.", "Không tải được địa điểm gần đây. Hãy kiểm tra khoá API và thanh toán, hoặc dùng liên kết bản đồ.", "주변 장소를 불러오지 못했습니다. API 키와 결제 설정을 확인하거나 지도 링크를 사용하세요.", "Не удалось загрузить места поблизости. Проверьте ключ API и оплату или используйте ссылку на карту."),
    fc_err_timeout: row("That took too long", "Eso tardó demasiado", "Cela a pris trop de temps", "耗时过长", "Masyadong natagalan", "Quá trình này mất quá lâu", "시간이 너무 오래 걸렸습니다", "Это заняло слишком много времени"),
    fc_err_geocode: row("Couldn’t find that location", "No se encontró esa ubicación", "Impossible de trouver cette position", "找不到该位置", "Hindi mahanap ang lokasyong iyon", "Không tìm thấy vị trí đó", "해당 위치를 찾지 못했습니다", "Не удалось найти это местоположение"),
    fc_err_busy: row("The free search is busy", "La búsqueda gratuita está ocupada", "La recherche gratuite est saturée", "免费搜索服务繁忙", "Abala ang libreng search", "Dịch vụ tìm kiếm miễn phí đang bận", "무료 검색이 혼잡합니다", "Бесплатный поиск перегружен"),
    fc_err_tail: row("— opening Google Maps is more reliable.", "— abrir Google Maps es más fiable.", "— ouvrir Google Maps est plus fiable.", "——使用 Google 地图更可靠。", "— mas maaasahan ang pagbukas ng Google Maps.", "— mở Google Maps sẽ đáng tin cậy hơn.", "— Google 지도를 여는 편이 더 안정적입니다.", "— открыть Google Карты надёжнее."),
    fc_note_matches: row("Care types are based on your top matches ({x}). The map ranks the actual nearby options by distance.", "Los tipos de atención se basan en tus principales coincidencias ({x}). El mapa ordena las opciones cercanas por distancia.", "Les types de soins reposent sur vos meilleures correspondances ({x}). La carte classe les options proches par distance.", "就医类型基于您最匹配的结果（{x}）。地图会按距离排列附近的实际选项。", "Nakabatay ang mga uri ng pangangalaga sa iyong nangungunang tugma ({x}). Inaayos ng mapa ang aktwal na malapit na opsyon ayon sa layo.", "Loại hình chăm sóc dựa trên các kết quả khớp nhất của bạn ({x}). Bản đồ sắp xếp các lựa chọn gần đây theo khoảng cách.", "진료 유형은 상위 일치 결과({x})를 바탕으로 합니다. 지도는 실제 인근 옵션을 거리순으로 정렬합니다.", "Типы помощи основаны на ваших лучших совпадениях ({x}). Карта сортирует ближайшие варианты по расстоянию."),
    fc_note_generic: row("The map shows nearby options ranked by distance. Pick one, then tap it for turn-by-turn directions.", "El mapa muestra las opciones cercanas ordenadas por distancia. Elige una y tócala para obtener indicaciones paso a paso.", "La carte affiche les options proches classées par distance. Choisissez-en une, puis touchez-la pour l’itinéraire détaillé.", "地图按距离显示附近的选项。选择其一并点击即可获得逐步导航。", "Ipinapakita ng mapa ang malapit na opsyon ayon sa layo. Pumili at i-tap ito para sa turn-by-turn na direksyon.", "Bản đồ hiển thị các lựa chọn gần đây theo khoảng cách. Chọn một nơi rồi nhấn để xem chỉ đường chi tiết.", "지도는 가까운 옵션을 거리순으로 보여줍니다. 하나를 선택한 뒤 탭하면 상세 길안내가 표시됩니다.", "Карта показывает ближайшие варианты по расстоянию. Выберите один и нажмите для пошагового маршрута."),
    fc_spec_why: row("Suggested for possible {x}.", "Sugerido para posible {x}.", "Suggéré pour un(e) éventuel(le) {x}.", "针对可能的{x}而建议。", "Iminungkahi para sa posibleng {x}.", "Được đề xuất cho khả năng {x}.", "가능성 있는 {x}에 대해 제안됨.", "Предложено при возможном состоянии: {x}."),
    fc_spec_why_multi: row("Suggested for possible {x} and related matches.", "Sugerido para posible {x} y coincidencias relacionadas.", "Suggéré pour un(e) éventuel(le) {x} et des correspondances associées.", "针对可能的{x}及相关匹配而建议。", "Iminungkahi para sa posibleng {x} at mga kaugnay na tugma.", "Được đề xuất cho khả năng {x} và các kết quả liên quan.", "가능성 있는 {x} 및 관련 일치 항목에 대해 제안됨.", "Предложено при возможном состоянии: {x} и связанных совпадениях."),

    /* ---- Add-a-condition (known ailments) in sidebar + Find Care ---- */
    sc_search_all: row("Search symptoms or conditions…", "Buscar síntomas o afecciones…", "Rechercher des symptômes ou des affections…", "搜索症状或疾病…", "Maghanap ng sintomas o kondisyon…", "Tìm triệu chứng hoặc bệnh…", "증상 또는 질환 검색…", "Поиск симптомов или заболеваний…"),
    cond_heading: row("Conditions you have", "Afecciones que tienes", "Affections que vous avez", "您已有的疾病", "Mga kondisyong mayroon ka", "Bệnh bạn đang có", "앓고 있는 질환", "Ваши заболевания"),
    cond_hint: row("Know your diagnosis? Search a condition above to add it.", "¿Conoces tu diagnóstico? Busca una afección arriba para añadirla.", "Vous connaissez votre diagnostic ? Recherchez une affection ci-dessus pour l’ajouter.", "已经知道诊断结果？在上方搜索并添加一种疾病。", "Alam mo ang diagnosis mo? Maghanap ng kondisyon sa itaas para idagdag.", "Đã biết chẩn đoán? Tìm một bệnh ở trên để thêm vào.", "진단명을 알고 계신가요? 위에서 질환을 검색해 추가하세요.", "Знаете свой диагноз? Найдите заболевание выше, чтобы добавить его."),
    cond_result: row("condition", "afección", "affection", "疾病", "kondisyon", "bệnh", "질환", "заболевание"),
    cond_badge: row("You told us you have this", "Nos dijiste que tienes esto", "Vous nous avez dit avoir ceci", "您告诉我们您患有此病", "Sinabi mong mayroon ka nito", "Bạn cho biết mình có bệnh này", "이 질환이 있다고 알려주셨습니다", "Вы сообщили, что у вас это есть"),
    cond_care_why: row("For {x} — a condition you told us about.", "Para {x}: una afección que nos indicaste.", "Pour {x} — une affection que vous nous avez signalée.", "针对{x}——您告知我们的一种疾病。", "Para sa {x} — kondisyong sinabi mo sa amin.", "Cho {x} — bệnh bạn đã cho chúng tôi biết.", "{x} — 알려주신 질환에 대한 진료.", "Для состояния «{x}», о котором вы сообщили."),
    fc_lv_cond_t: row("Care for the conditions you added", "Atención para las afecciones que añadiste", "Soins pour les affections que vous avez ajoutées", "针对您添加的疾病的就医", "Pangangalaga para sa mga kondisyong idinagdag mo", "Chăm sóc cho bệnh bạn đã thêm", "추가하신 질환에 대한 진료", "Помощь по добавленным вами заболеваниям"),
    fc_lv_cond_d: row("Below is the type of care usually involved for the condition(s) you added — pick one to find it near you. This does not replace your own doctor’s advice.", "A continuación se indica el tipo de atención que suele corresponder a las afecciones que añadiste: elige una para encontrarla cerca de ti. Esto no sustituye el consejo de tu médico.", "Ci-dessous, le type de soins habituellement concerné par les affections que vous avez ajoutées — choisissez-en un pour le trouver près de chez vous. Cela ne remplace pas l’avis de votre médecin.", "以下是您所添加疾病通常涉及的就医类型——选择其一即可在附近查找。这不能替代您自己医生的建议。", "Nasa ibaba ang uri ng pangangalaga na karaniwang kaugnay ng mga kondisyong idinagdag mo — pumili para mahanap ito malapit sa iyo. Hindi nito pinapalitan ang payo ng sarili mong doktor.", "Dưới đây là loại hình chăm sóc thường liên quan đến bệnh bạn đã thêm — hãy chọn một để tìm gần bạn. Điều này không thay thế lời khuyên của bác sĩ của bạn.", "아래는 추가하신 질환에 보통 관련된 진료 유형입니다 — 하나를 선택해 가까운 곳을 찾으세요. 이는 담당 의사의 조언을 대신하지 않습니다.", "Ниже — тип помощи, обычно связанный с добавленными вами заболеваниями; выберите один, чтобы найти его рядом. Это не заменяет совет вашего врача."),

    /* ---- Body-region map (body-map.js) ---- */
    sc_flag_region: row("matches the area you selected", "coincide con la zona que seleccionaste", "correspond à la zone que vous avez sélectionnée", "与您选择的部位相符", "tumutugma sa bahaging pinili mo", "khớp với vùng bạn đã chọn", "선택하신 부위와 일치", "совпадает с выбранной вами областью"),

    bm_title: row("Where does it affect you?", "¿Dónde te afecta?", "Où cela vous affecte-t-il ?", "身体哪个部位受影响？", "Saan ka apektado?", "Vị trí nào bị ảnh hưởng?", "어느 부위가 불편한가요?", "Где это вас беспокоит?"),
    bm_hint: row("Select any area that is affected. Choosing more than one is fine.", "Selecciona las zonas afectadas. Puedes elegir más de una.", "Sélectionnez les zones concernées. Vous pouvez en choisir plusieurs.", "选择受影响的部位，可多选。", "Piliin ang mga bahaging apektado. Maaaring higit sa isa.", "Chọn những vùng bị ảnh hưởng. Có thể chọn nhiều vùng.", "불편한 부위를 선택하세요. 여러 곳을 선택해도 됩니다.", "Выберите поражённые области. Можно выбрать несколько."),
    bm_front: row("Front", "Frente", "Face avant", "正面", "Harapan", "Mặt trước", "앞면", "Спереди"),
    bm_back: row("Back", "Espalda", "Face arrière", "背面", "Likod", "Mặt sau", "뒷면", "Сзади"),
    bm_clear: row("Clear", "Borrar", "Effacer", "清除", "I-clear", "Xoá", "지우기", "Очистить"),
    bm_forehead: row("Forehead", "Frente", "Front", "前额", "Noo", "Trán", "이마", "Лоб"),
    bm_eye: row("Eye", "Ojo", "Œil", "眼睛", "Mata", "Mắt", "눈", "Глаз"),
    bm_nose: row("Nose", "Nariz", "Nez", "鼻子", "Ilong", "Mũi", "코", "Нос"),
    bm_cheek: row("Cheek", "Mejilla", "Joue", "面颊", "Pisngi", "Má", "볼", "Щека"),
    bm_mouth: row("Mouth", "Boca", "Bouche", "口", "Bibig", "Miệng", "입", "Рот"),
    bm_chin: row("Chin", "Mentón", "Menton", "下巴", "Baba", "Cằm", "턱", "Подбородок"),
    bm_neck: row("Neck", "Cuello", "Cou", "颈部", "Leeg", "Cổ", "목", "Шея"),
    bm_shoulder: row("Shoulder", "Hombro", "Épaule", "肩部", "Balikat", "Vai", "어깨", "Плечо"),
    bm_thorax: row("Thorax (chest)", "Tórax (pecho)", "Thorax (poitrine)", "胸部", "Dibdib", "Ngực", "가슴(흉부)", "Грудная клетка"),
    bm_arm: row("Arm", "Brazo", "Bras", "上臂", "Braso", "Cánh tay", "팔", "Рука (плечо)"),
    bm_elbow: row("Elbow", "Codo", "Coude", "肘部", "Siko", "Khuỷu tay", "팔꿈치", "Локоть"),
    bm_forearm: row("Forearm", "Antebrazo", "Avant-bras", "前臂", "Bisig", "Cẳng tay", "아래팔", "Предплечье"),
    bm_abdomen: row("Abdomen", "Abdomen", "Abdomen", "腹部", "Tiyan", "Bụng", "복부", "Живот"),
    bm_wrist: row("Wrist", "Muñeca", "Poignet", "手腕", "Pulso", "Cổ tay", "손목", "Запястье"),
    bm_palm: row("Palm", "Palma", "Paume", "手掌", "Palad", "Bàn tay", "손바닥", "Ладонь"),
    bm_fingers: row("Fingers", "Dedos", "Doigts", "手指", "Mga daliri", "Ngón tay", "손가락", "Пальцы рук"),
    bm_pelvis: row("Pelvis", "Pelvis", "Bassin", "骨盆", "Balakang", "Khung chậu", "골반", "Таз"),
    bm_groin: row("Groin", "Ingle", "Aine", "腹股沟", "Singit", "Bẹn", "사타구니", "Пах"),
    bm_pubic: row("Pubic area", "Zona púbica", "Région pubienne", "耻骨区", "Bahaging pubic", "Vùng mu", "치골 부위", "Лобковая область"),
    bm_hip: row("Hip region", "Cadera", "Région de la hanche", "髋部", "Bahagi ng balakang", "Vùng hông", "엉덩관절 부위", "Область бедра (тазобедренная)"),
    bm_thigh: row("Thigh", "Muslo", "Cuisse", "大腿", "Hita", "Đùi", "허벅지", "Бедро"),
    bm_knee: row("Knee", "Rodilla", "Genou", "膝盖", "Tuhod", "Đầu gối", "무릎", "Колено"),
    bm_ankle: row("Ankle", "Tobillo", "Cheville", "踝部", "Bukung-bukong", "Mắt cá chân", "발목", "Лодыжка"),
    bm_leg: row("Leg (lower)", "Pierna (inferior)", "Jambe (inférieure)", "小腿", "Binti", "Cẳng chân", "종아리", "Голень"),
    bm_foot: row("Foot", "Pie", "Pied", "足部", "Paa", "Bàn chân", "발", "Стопа"),
    bm_back_head: row("Back of the head", "Nuca", "Arrière de la tête", "后脑", "Likod ng ulo", "Sau đầu", "뒤통수", "Затылок"),
    bm_gluteal: row("Gluteal region", "Región glútea", "Région fessière", "臀部", "Puwit", "Vùng mông", "둔부", "Ягодичная область"),

    /* ---- A–Z Symptoms page (symptoms.html) ---- */
    az_all_sym: row("All symptoms (A–Z)", "Todos los síntomas (A–Z)", "Tous les symptômes (A–Z)", "全部症状（按拼音排序）", "Lahat ng sintomas (A–Z)", "Tất cả triệu chứng (A–Z)", "전체 증상 (가나다순)", "Все симптомы (А–Я)"),

    nav_symptoms: row("A–Z Symptoms", "Síntomas A–Z", "Symptômes A–Z", "症状 A–Z", "A–Z na Sintomas", "Triệu chứng A–Z", "증상 A–Z", "Симптомы А–Я"),
    symx_title: row("A–Z Index of Symptoms", "Índice A–Z de síntomas", "Index A–Z des symptômes", "常见症状 A–Z 索引", "A–Z na Indeks ng mga Sintomas", "Chỉ mục A–Z các triệu chứng", "증상 A–Z 색인", "Указатель симптомов А–Я"),
    symx_lead: row("Every symptom covered on this site, listed alphabetically. Select one to read what it may indicate, how serious it can be, and when to seek care.", "Todos los síntomas que cubre este sitio, en orden alfabético. Selecciona uno para leer qué puede indicar, qué tan grave puede ser y cuándo buscar atención.", "Tous les symptômes couverts par ce site, par ordre alphabétique. Choisissez-en un pour savoir ce qu’il peut indiquer, sa gravité possible et quand consulter.", "本网站涵盖的所有症状，按字母顺序排列。选择其一即可了解它可能提示什么、严重程度以及何时就医。", "Lahat ng sintomas na saklaw ng site na ito, nakaayos ayon sa alpabeto. Pumili ng isa para mabasa kung ano ang maaaring ibig sabihin nito, gaano ito kaseryoso, at kailan magpatingin.", "Tất cả triệu chứng được đề cập trên trang này, xếp theo bảng chữ cái. Chọn một mục để xem nó có thể báo hiệu điều gì, mức độ nghiêm trọng và khi nào cần đi khám.", "이 사이트에서 다루는 모든 증상을 가나다·알파벳 순으로 정리했습니다. 항목을 선택하면 무엇을 시사할 수 있는지, 얼마나 심각할 수 있는지, 언제 진료를 받아야 하는지 확인할 수 있습니다.", "Все симптомы, освещённые на сайте, в алфавитном порядке. Выберите любой, чтобы узнать, на что он может указывать, насколько серьёзным бывает и когда обращаться за помощью."),
    symx_info_h: row("How to use this page", "Cómo usar esta página", "Comment utiliser cette page", "如何使用本页", "Paano gamitin ang pahinang ito", "Cách dùng trang này", "이 페이지 사용법", "Как пользоваться этой страницей"),
    symx_info: row(
      "<ul class=\"plain\" style=\"margin-top:6px\"><li><b>Jump by letter</b> &mdash; use the A&ndash;Z bar below; it stays pinned as you scroll.</li><li><b>Select a symptom</b> &mdash; you'll land on its full entry, with possible causes and when to seek care.</li><li><b>The colored dot</b> shows which body-system section a symptom belongs to, not how serious it is.</li></ul>",
      "<ul class=\"plain\" style=\"margin-top:6px\"><li><b>Salta por letra</b> &mdash; usa la barra A&ndash;Z de abajo; queda fija al desplazarte.</li><li><b>Selecciona un síntoma</b> &mdash; llegarás a su ficha completa, con posibles causas y cuándo buscar atención.</li><li><b>El punto de color</b> indica a qué sección del cuerpo pertenece el síntoma, no su gravedad.</li></ul>",
      "<ul class=\"plain\" style=\"margin-top:6px\"><li><b>Naviguez par lettre</b> &mdash; utilisez la barre A&ndash;Z ci-dessous ; elle reste épinglée au défilement.</li><li><b>Choisissez un symptôme</b> &mdash; vous arriverez à sa fiche complète, avec les causes possibles et quand consulter.</li><li><b>Le point coloré</b> indique la section du corps concernée, pas la gravité.</li></ul>",
      "<ul class=\"plain\" style=\"margin-top:6px\"><li><b>按字母跳转</b> &mdash; 使用下方的 A&ndash;Z 栏；滚动时它会固定显示。</li><li><b>选择一个症状</b> &mdash; 将跳转到该症状的完整条目，包含可能的原因以及何时就医。</li><li><b>彩色圆点</b> 表示该症状所属的身体系统分区，并非严重程度。</li></ul>",
      "<ul class=\"plain\" style=\"margin-top:6px\"><li><b>Lumukso ayon sa letra</b> &mdash; gamitin ang A&ndash;Z bar sa ibaba; nananatili itong nakapaskil habang nagsi-scroll.</li><li><b>Pumili ng sintomas</b> &mdash; dadalhin ka sa buong entry nito, kasama ang posibleng sanhi at kailan magpatingin.</li><li><b>Ang kulay na tuldok</b> ay nagpapakita kung saang bahagi ng katawan nabibilang ang sintomas, hindi kung gaano ito kaseryoso.</li></ul>",
      "<ul class=\"plain\" style=\"margin-top:6px\"><li><b>Nhảy theo chữ cái</b> &mdash; dùng thanh A&ndash;Z bên dưới; thanh này luôn hiển thị khi cuộn.</li><li><b>Chọn một triệu chứng</b> &mdash; bạn sẽ đến mục đầy đủ của nó, gồm nguyên nhân có thể và khi nào cần đi khám.</li><li><b>Chấm màu</b> cho biết triệu chứng thuộc nhóm cơ quan nào, không phải mức độ nghiêm trọng.</li></ul>",
      "<ul class=\"plain\" style=\"margin-top:6px\"><li><b>글자로 이동</b> &mdash; 아래 A&ndash;Z 막대를 사용하세요. 스크롤해도 계속 표시됩니다.</li><li><b>증상 선택</b> &mdash; 가능한 원인과 진료 시점을 포함한 전체 항목으로 이동합니다.</li><li><b>색깔 점</b>은 해당 증상이 속한 신체 계통 구역을 나타내며, 심각도를 뜻하지 않습니다.</li></ul>",
      "<ul class=\"plain\" style=\"margin-top:6px\"><li><b>Переход по букве</b> &mdash; используйте панель А&ndash;Я ниже; она остаётся закреплённой при прокрутке.</li><li><b>Выберите симптом</b> &mdash; откроется его полная карточка с возможными причинами и указанием, когда обращаться за помощью.</li><li><b>Цветная точка</b> показывает, к какому разделу тела относится симптом, а не его тяжесть.</li></ul>"),
    symx_top: row("Back to top ↑", "Volver arriba ↑", "Haut de page ↑", "回到顶部 ↑", "Balik sa itaas ↑", "Lên đầu trang ↑", "맨 위로 ↑", "Наверх ↑"),
    symx_disc: row(
      "<b>Educational information only.</b> This index is not a diagnosis. Many conditions share the same symptom, and any symptom can be milder or more serious in an individual. Always consult a physician about anything that concerns you, and seek emergency care for anything severe, sudden, or worsening.",
      "<b>Solo información educativa.</b> Este índice no es un diagnóstico. Muchas afecciones comparten el mismo síntoma, y cualquier síntoma puede ser más leve o más grave en cada persona. Consulta siempre a un médico sobre lo que te preocupe y busca atención de emergencia ante algo intenso, repentino o que empeora.",
      "<b>Information éducative uniquement.</b> Cet index n’est pas un diagnostic. De nombreuses affections partagent un même symptôme, et tout symptôme peut être plus léger ou plus grave selon la personne. Consultez toujours un médecin en cas d’inquiétude et rendez-vous aux urgences pour tout ce qui est intense, soudain ou s’aggrave.",
      "<b>仅供教育参考。</b> 本索引不构成诊断。许多疾病会有相同的症状，同一症状在不同人身上可能更轻或更重。任何令您担心的情况都请咨询医生；若症状剧烈、突然出现或正在加重，请立即就医。",
      "<b>Pang-edukasyon lamang.</b> Hindi diagnosis ang indeks na ito. Maraming kondisyon ang may parehong sintomas, at maaaring mas banayad o mas seryoso ang isang sintomas sa bawat tao. Palaging kumonsulta sa doktor tungkol sa anumang ikinababahala mo, at magpatingin agad sa emergency kung matindi, biglaan, o lumalala.",
      "<b>Chỉ mang tính giáo dục.</b> Chỉ mục này không phải là chẩn đoán. Nhiều bệnh có chung một triệu chứng, và cùng một triệu chứng có thể nhẹ hơn hoặc nặng hơn ở mỗi người. Hãy luôn tham khảo ý kiến bác sĩ về bất kỳ điều gì khiến bạn lo lắng, và đi cấp cứu nếu triệu chứng nặng, đột ngột hoặc đang xấu đi.",
      "<b>교육용 정보입니다.</b> 이 색인은 진단이 아닙니다. 많은 질환이 같은 증상을 공유하며, 같은 증상이라도 사람에 따라 더 가볍거나 더 심각할 수 있습니다. 걱정되는 점은 반드시 의사와 상담하시고, 증상이 심하거나 갑작스럽거나 악화된다면 응급 진료를 받으세요.",
      "<b>Только образовательная информация.</b> Этот указатель не является диагнозом. Многие состояния имеют одинаковые симптомы, и любой симптом у конкретного человека может быть легче или тяжелее. Всегда советуйтесь с врачом обо всём, что вас беспокоит, и обращайтесь за экстренной помощью при тяжёлых, внезапных или усиливающихся симптомах."),

    /* ---- DB display labels: ailment.spec / .specShort / .care and symptom.catLabel.
       Keyed by the English value's slug (med_<slug>) so spec and specShort, which
       overlap heavily, share one table. Looked up via medLabel() in script.js and
       care-finder.js — those files render these straight out of the English-only DB. ---- */
    med_allergy_immunology: row("Allergy & Immunology", "Alergia e inmunología", "Allergologie et immunologie", "过敏与免疫科", "Allergy at Immunology", "Dị ứng và Miễn dịch", "알레르기·면역내과", "Аллергология и иммунология"),
    med_allergy: row("Allergy", "Alergia", "Allergologie", "过敏科", "Allergy", "Dị ứng", "알레르기내과", "Аллергология"),
    med_cardiology: row("Cardiology", "Cardiología", "Cardiologie", "心内科", "Cardiology", "Tim mạch", "심장내과", "Кардиология"),
    med_dermatology: row("Dermatology", "Dermatología", "Dermatologie", "皮肤科", "Dermatology", "Da liễu", "피부과", "Дерматология"),
    med_ent_ear_nose_throat: row("ENT (Ear, Nose & Throat)", "Otorrinolaringología (oído, nariz y garganta)", "ORL (oreille, nez et gorge)", "耳鼻喉科", "ENT (Tainga, Ilong at Lalamunan)", "Tai Mũi Họng", "이비인후과", "ЛОР (ухо, горло, нос)"),
    med_ent: row("ENT", "Otorrino", "ORL", "耳鼻喉科", "ENT", "Tai Mũi Họng", "이비인후과", "ЛОР"),
    med_emergency_er: row("Emergency (ER)", "Urgencias", "Urgences", "急诊科", "Emergency (ER)", "Cấp cứu", "응급의학과", "Неотложная помощь"),
    med_er: row("ER", "Urgencias", "Urgences", "急诊", "ER", "Cấp cứu", "응급실", "Неотложка"),
    med_endocrinology: row("Endocrinology", "Endocrinología", "Endocrinologie", "内分泌科", "Endocrinology", "Nội tiết", "내분비내과", "Эндокринология"),
    med_gastroenterology: row("Gastroenterology", "Gastroenterología", "Gastro-entérologie", "消化科", "Gastroenterology", "Tiêu hoá", "소화기내과", "Гастроэнтерология"),
    med_hematology_oncology: row("Hematology / Oncology", "Hematología / Oncología", "Hématologie / Oncologie", "血液与肿瘤科", "Hematology / Oncology", "Huyết học / Ung bướu", "혈액종양내과", "Гематология / Онкология"),
    med_oncology: row("Oncology", "Oncología", "Oncologie", "肿瘤科", "Oncology", "Ung bướu", "종양내과", "Онкология"),
    med_mental_health: row("Mental health", "Salud mental", "Santé mentale", "精神心理科", "Kalusugang pangkaisipan", "Sức khoẻ tâm thần", "정신건강의학과", "Психическое здоровье"),
    med_neurology: row("Neurology", "Neurología", "Neurologie", "神经内科", "Neurology", "Thần kinh", "신경과", "Неврология"),
    med_ob_gyn_women_s_health: row("OB-GYN / Women's health", "Ginecología y obstetricia / salud de la mujer", "Gynécologie-obstétrique / santé des femmes", "妇产科／女性健康", "OB-GYN / Kalusugan ng kababaihan", "Sản phụ khoa / Sức khoẻ phụ nữ", "산부인과 / 여성 건강", "Акушерство-гинекология / женское здоровье"),
    med_ob_gyn: row("OB-GYN", "Ginecología", "Gynécologie", "妇产科", "OB-GYN", "Sản phụ khoa", "산부인과", "Гинекология"),
    med_orthopedics: row("Orthopedics", "Traumatología", "Orthopédie", "骨科", "Orthopedics", "Chấn thương chỉnh hình", "정형외과", "Ортопедия"),
    med_primary_care: row("Primary care", "Atención primaria", "Médecine générale", "全科／基层医疗", "Primary care", "Khám ban đầu", "일차 진료", "Первичная помощь"),
    med_pulmonology: row("Pulmonology", "Neumología", "Pneumologie", "呼吸科", "Pulmonology", "Hô hấp", "호흡기내과", "Пульмонология"),
    med_rheumatology: row("Rheumatology", "Reumatología", "Rhumatologie", "风湿科", "Rheumatology", "Cơ xương khớp", "류마티스내과", "Ревматология"),
    med_gynecology: row("Gynecology", "Ginecología", "Gynécologie", "妇科", "Gynecology", "Phụ khoa", "산부인과", "Гинекология"),
    med_primary_care_gynecology: row("Primary care / Gynecology", "Atención primaria / Ginecología", "Médecin traitant / Gynécologie", "初级诊疗 / 妇科", "Primary care / Gynecology", "Chăm sóc ban đầu / Phụ khoa", "1차 진료 / 산부인과", "Первичная помощь / гинекология"),
    med_nephrology: row("Nephrology", "Nefrología", "Néphrologie", "肾内科", "Nephrology", "Thận học", "신장내과", "Нефрология"),
    med_podiatry: row("Podiatry", "Podología", "Podologie", "足病科", "Podiatry", "Chuyên khoa bàn chân", "족부의학과", "Подиатрия"),
    med_general_surgery: row("General surgery", "Cirugía general", "Chirurgie générale", "普通外科", "General surgery", "Ngoại tổng quát", "일반외과", "Общая хирургия"),
    med_surgery: row("Surgery", "Cirugía", "Chirurgie", "外科", "Surgery", "Ngoại khoa", "외과", "Хирургия"),
    med_urgent_care: row("Urgent care", "Atención urgente", "Soins urgents", "紧急护理", "Urgent care", "Chăm sóc khẩn cấp", "긴급 진료", "Неотложная помощь"),
    med_urology: row("Urology", "Urología", "Urologie", "泌尿科", "Urology", "Tiết niệu", "비뇨의학과", "Урология"),
    med_self_care_primary_care: row("Self-care / primary care", "Autocuidado / atención primaria", "Soins personnels / médecin traitant", "自我护理／基层医疗", "Self-care / primary care", "Tự chăm sóc / khám ban đầu", "자가 관리 / 일차 진료", "Самопомощь / первичная помощь"),
    med_see_a_doctor: row("See a doctor", "Consulta a un médico", "Consulter un médecin", "应就医", "Magpatingin sa doktor", "Nên đi khám bác sĩ", "진료 필요", "Обратиться к врачу"),
    med_urgent_emergency: row("Urgent / emergency", "Urgente / emergencia", "Urgent / urgence", "紧急／急诊", "Urgent / emergency", "Khẩn cấp / cấp cứu", "긴급 / 응급", "Срочно / неотложно"),
    med_respiratory: row("Respiratory", "Respiratorio", "Respiratoire", "呼吸", "Respiratory", "Hô hấp", "호흡기", "Дыхательная система"),
    med_pain: row("Pain", "Dolor", "Douleur", "疼痛", "Sakit", "Đau", "통증", "Боль"),
    med_digestive: row("Digestive", "Digestivo", "Digestif", "消化", "Digestive", "Tiêu hoá", "소화기", "Пищеварение"),
    med_skin: row("Skin", "Piel", "Peau", "皮肤", "Balat", "Da", "피부", "Кожа"),
    med_fever: row("Fever", "Fiebre", "Fièvre", "发热", "Lagnat", "Sốt", "발열", "Лихорадка"),
    med_mental: row("Mental", "Salud mental", "Santé mentale", "精神心理", "Pangkaisipan", "Tâm thần", "정신건강", "Психика"),

    /* ---- severe pain (>=8/10 on any reported symptom) ----
       Deliberately NOT the ER banner: 8/10 is the user's own report of debilitating pain,
       which warrants prompt attention, but "go to an ER now" would be wrong for e.g. a
       tension headache at 8/10. It escalates on the red flags instead. ---- */
    sev_pain_t: row("You reported severe pain", "Has indicado dolor intenso", "Vous avez signalé une douleur intense", "您报告了剧烈疼痛", "Nag-ulat ka ng matinding sakit", "Bạn đã báo mức đau dữ dội", "심한 통증을 보고하셨습니다", "Вы сообщили о сильной боли"),
    sev_pain_d: row("Pain at this level is debilitating and warrants prompt medical attention — don’t wait it out. If it came on suddenly, is getting worse, or comes with other warning signs, call 911 (US) or your local emergency number, or go to an emergency room now.", "Un dolor de este nivel es incapacitante y merece atención médica pronta: no esperes a que pase. Si apareció de repente, va a peor o se acompaña de otras señales de alarma, llama al 911 (EE.&nbsp;UU.) o a tu número local de emergencias, o acude ahora a urgencias.", "Une douleur de ce niveau est invalidante et justifie une prise en charge rapide — n’attendez pas qu’elle passe. Si elle est apparue soudainement, s’aggrave ou s’accompagne d’autres signes d’alerte, appelez le 911 (États-Unis) ou votre numéro d’urgence local, ou rendez-vous aux urgences maintenant.", "这种程度的疼痛已使人无法正常生活，应尽快就医——不要硬扛。如果疼痛突然出现、正在加重，或伴有其他警示症状，请拨打 911（美国）或当地急救电话，或立即前往急诊室。", "Ang sakit na ganito kalala ay nakaaapekto sa pang-araw-araw at nangangailangan ng agarang atensyong medikal — huwag itong tiisin. Kung biglaang dumating, lumalala, o may kasamang ibang babala, tumawag sa 911 (US) o sa lokal na emergency number, o pumunta na sa emergency room.", "Mức đau này gây suy nhược và cần được chăm sóc y tế sớm — đừng cố chịu đựng. Nếu cơn đau xuất hiện đột ngột, đang nặng hơn, hoặc kèm theo các dấu hiệu cảnh báo khác, hãy gọi 911 (Hoa Kỳ) hoặc số cấp cứu địa phương, hoặc đến phòng cấp cứu ngay.", "이 정도의 통증은 일상생활이 어려운 수준으로 신속한 진료가 필요합니다 — 참고 견디지 마세요. 갑자기 시작되었거나 악화되고 있거나 다른 경고 징후가 함께 있다면 911(미국) 또는 현지 응급 번호로 전화하거나 지금 응급실로 가세요.", "Боль такого уровня изнуряет и требует скорой медицинской помощи — не пытайтесь её перетерпеть. Если она возникла внезапно, усиливается или сопровождается другими тревожными признаками, звоните 911 (США) или в местную службу экстренной помощи либо немедленно поезжайте в отделение неотложной помощи."),
    sev_pain_which: row("Severe: {x}", "Intenso: {x}", "Intense : {x}", "剧烈：{x}", "Matindi: {x}", "Dữ dội: {x}", "심한 통증: {x}", "Сильная боль: {x}"),

    /* ---- physician reminder (loading.js — bold, above the credit on every page) ---- */
    consult_md: row("Always consult a physician before acting on anything you read on this website.", "Consulta siempre a un médico antes de actuar según lo que leas en este sitio web.", "Consultez toujours un médecin avant d’agir sur la base de ce que vous lisez sur ce site.", "在依据本网站的任何内容采取行动之前，请务必咨询医生。", "Palaging kumonsulta sa doktor bago kumilos batay sa anumang nabasa mo sa website na ito.", "Hãy luôn tham khảo ý kiến bác sĩ trước khi làm theo bất kỳ điều gì bạn đọc trên trang web này.", "이 웹사이트에서 읽은 내용을 실행에 옮기기 전에 반드시 의사와 상담하세요.", "Всегда консультируйтесь с врачом, прежде чем действовать на основании того, что вы прочитали на этом сайте."),

    /* ---- bookmark prompt (loading.js) ---- */
    bm_text: row("Found this useful? Bookmark Symptom Finder so it’s there when you need it.", "¿Te resultó útil? Guarda Symptom Finder en marcadores para tenerlo cuando lo necesites.", "Utile ? Ajoutez Symptom Finder à vos favoris pour l’avoir sous la main.", "觉得有用吗？将 Symptom Finder 加入书签，需要时随时可用。", "Nakatulong ba ito? I-bookmark ang Symptom Finder para nandiyan kapag kailangan mo.", "Thấy hữu ích? Hãy đánh dấu Symptom Finder để dùng khi cần.", "유용하셨나요? 필요할 때 바로 찾을 수 있도록 Symptom Finder를 즐겨찾기에 추가하세요.", "Пригодилось? Добавьте Symptom Finder в закладки, чтобы он был под рукой."),
    bm_how: row("Press {x}", "Pulsa {x}", "Appuyez sur {x}", "按 {x}", "Pindutin ang {x}", "Nhấn {x}", "{x} 누르기", "Нажмите {x}"),
    bm_how_mobile: row("Use your browser’s Share or menu button, then “Add to Home Screen”.", "Usa el botón Compartir o el menú de tu navegador y elige «Añadir a pantalla de inicio».", "Utilisez le bouton Partager ou le menu de votre navigateur, puis « Sur l’écran d’accueil ».", "使用浏览器的分享或菜单按钮，然后选择“添加到主屏幕”。", "Gamitin ang Share o menu button ng browser mo, tapos “Add to Home Screen”.", "Dùng nút Chia sẻ hoặc menu của trình duyệt, rồi chọn “Thêm vào màn hình chính”.", "브라우저의 공유 또는 메뉴 버튼을 누른 뒤 “홈 화면에 추가”를 선택하세요.", "Нажмите кнопку «Поделиться» или меню браузера, затем «На экран «Домой»."),
    bm_dismiss: row("Dismiss", "Descartar", "Fermer", "关闭", "I-dismiss", "Bỏ qua", "닫기", "Закрыть")
  };

  // ------------------------------------------------------------------ state
  function getLang() { try { return localStorage.getItem("sf-lang") || "en"; } catch (e) { return "en"; } }
  function setLang(c) { try { localStorage.setItem("sf-lang", c); } catch (e) {} }
  window.SF_LANG = getLang();

  window.SF_t = function (key, fallback) {
    var e = STR[key];
    if (!e) return (fallback != null ? fallback : key);
    return e[window.SF_LANG] || e.en || (fallback != null ? fallback : key);
  };

  window.SF_applyI18n = function (root) {
    root = root || document;
    root.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = window.SF_t(el.getAttribute("data-i18n"), el.textContent);
    });
    root.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      el.innerHTML = window.SF_t(el.getAttribute("data-i18n-html"), el.innerHTML);
    });
    root.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      el.setAttribute("placeholder", window.SF_t(el.getAttribute("data-i18n-ph"), el.getAttribute("placeholder")));
    });
    root.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      el.setAttribute("aria-label", window.SF_t(el.getAttribute("data-i18n-aria"), el.getAttribute("aria-label")));
    });
    root.querySelectorAll("[data-i18n-title]").forEach(function (el) {
      el.setAttribute("title", window.SF_t(el.getAttribute("data-i18n-title"), el.getAttribute("title")));
    });
  };

  /* ---------------- BODY (medical) text -----------------------------------
     Generated pages tag every body string with data-t / data-t-html and a
     stable id (see gen_pages.py → lang/en.json). Translations live in
     lang/<code>.json. Anything missing falls back to the English already in
     the DOM, so a partial translation is always safe to ship. */
  var BODY_EN = null, BODY_CACHE = {};

  function snapshotBody() {
    if (BODY_EN) return;
    BODY_EN = {};
    document.querySelectorAll("[data-t]").forEach(function (el) {
      BODY_EN["t:" + el.getAttribute("data-t")] = el.textContent;
    });
    document.querySelectorAll("[data-t-html]").forEach(function (el) {
      BODY_EN["h:" + el.getAttribute("data-t-html")] = el.innerHTML;
    });
  }

  function applyBody(map) {
    snapshotBody();
    document.querySelectorAll("[data-t]").forEach(function (el) {
      var k = el.getAttribute("data-t");
      var v = (map && map[k] != null) ? map[k] : BODY_EN["t:" + k];
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll("[data-t-html]").forEach(function (el) {
      var k = el.getAttribute("data-t-html");
      var v = (map && map[k] != null) ? map[k] : BODY_EN["h:" + k];
      if (v != null) el.innerHTML = v;
    });
  }

  /* The A–Z index is grouped/sorted by the ENGLISH name. Once names are
     translated that ordering is wrong (es: "Reflujo ácido" would sit under A).
     Re-sort and re-bucket by the translated name, and rebuild the jump bar.
     Latin & Cyrillic bucket by first letter; CJK has no useful initial, so those
     collapse into one sorted list and the letter bar is hidden. */
  var AZ_SORTED = false;
  function resortAZ(code) {
    var grid = document.querySelector(".az-bar .az-grid");
    var blocks = document.querySelectorAll(".letter-block");
    if (!grid || !blocks.length) return;

    AZ_SORTED = true;
    var AZ_ALL_KEY = grid.parentNode.getAttribute("data-az-all") || "az_all";
    var items = [];
    blocks.forEach(function (b) {
      b.querySelectorAll("ul.ailments li").forEach(function (li) {
        var a = li.querySelector("a");
        items.push({ li: li, name: (a ? a.textContent : "").trim() });
      });
    });
    if (!items.length) return;

    var coll = window.Intl && Intl.Collator ? new Intl.Collator(code, { sensitivity: "base" }) : null;
    items.sort(function (x, y) {
      return coll ? coll.compare(x.name, y.name) : x.name.localeCompare(y.name);
    });

    var cjk = code === "zh" || code === "ko";
    function initial(s) {
      var c = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0).toUpperCase();
      return /[A-ZА-ЯЁ]/.test(c) ? c : "#";
    }

    var order = [], seen = {};
    items.forEach(function (it) {
      var L = cjk ? "ALL" : initial(it.name);
      if (!seen[L]) { seen[L] = []; order.push(L); }
      seen[L].push(it.li);
    });

    // rebuild each letter block in the new order, reusing the existing block shells
    var shells = [].slice.call(blocks);
    order.forEach(function (L, i) {
      var shell = shells[i];
      if (!shell) return;
      shell.style.display = "";
      shell.id = "letter-" + L;
      var h = shell.querySelector(".letter-head h2");
      // CJK collapses to a single bucket; the heading text differs per index, so the page
      // declares its own key via data-az-all on .az-bar (the A–Z Ailments page says
      // "All conditions", the A–Z Symptoms page must not).
      if (h) h.textContent = cjk ? window.SF_t(AZ_ALL_KEY, "All conditions (A–Z)") : L;
      var ul = shell.querySelector("ul.ailments");
      ul.innerHTML = "";
      seen[L].forEach(function (li) { ul.appendChild(li); });
    });
    for (var j = order.length; j < shells.length; j++) shells[j].style.display = "none";

    // rebuild the A–Z jump bar to the letters that actually exist
    if (cjk) {
      grid.parentNode.style.display = "none";
    } else {
      grid.parentNode.style.display = "";
      grid.innerHTML = "";
      order.forEach(function (L) {
        var a = document.createElement("a");
        a.href = "#letter-" + L; a.textContent = L;
        grid.appendChild(a);
      });
    }
  }

  /* Look up ONE string from the body dictionary (lang/<code>.json) by key.
     `data-t` markup covers static page text, but JS-rendered text (the symptom checker's
     symptom names, Find Care's chips) has no element to tag — this gives it a lookup.
     English is served straight from the fallback, since en.json mirrors the DOM. */
  window.SF_bt = function (key, fallback) {
    var code = window.SF_LANG;
    if (!code || code === "en") return fallback;
    var m = BODY_CACHE[code];
    return (m && m[key]) ? m[key] : fallback;
  };
  /* Fires once the body dictionary is actually in memory. Needed because
     `sf:langchange` is dispatched immediately after loadBody() is *called*, while the
     fetch is still in flight — anything reading SF_bt on sf:langchange alone would read
     an empty cache and silently stay English. */
  function bodyReady(code) {
    window.dispatchEvent(new CustomEvent("sf:bodyready", { detail: code }));
  }
  function loadBody(code) {
    snapshotBody();
    if (code === "en") {
      applyBody(null);
      if (AZ_SORTED) location.reload();   // restore the original English A–Z markup
      bodyReady(code);
      return;
    }
    if (BODY_CACHE[code]) { applyBody(BODY_CACHE[code]); resortAZ(code); bodyReady(code); return; }
    fetch("lang/" + code + ".json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (m) { if (m) { BODY_CACHE[code] = m; applyBody(m); resortAZ(code); bodyReady(code); } })
      .catch(function () { /* file not there yet → body stays English */ });
  }
  window.SF_loadBody = loadBody;

  // ------------------------------------------------------------------ banner
  function renderBanner() {
    var ex = document.getElementById("sfTBanner");
    if (window.SF_LANG === "en") { if (ex) ex.parentNode.removeChild(ex); return; }
    var html = '<b>' + window.SF_t("ai_warn_strong") + '</b> ' + window.SF_t("ai_warn_body") +
               '<button class="x" aria-label="Dismiss">×</button>';
    if (ex) { ex.innerHTML = html; wireBannerX(ex); return; }
    var bar = document.createElement("div");
    bar.id = "sfTBanner"; bar.className = "ai-tbanner"; bar.setAttribute("role", "note");
    bar.innerHTML = html;
    document.body.insertBefore(bar, document.body.firstChild);
    wireBannerX(bar);
  }
  function wireBannerX(bar) {
    var x = bar.querySelector(".x");
    if (x) x.addEventListener("click", function () { bar.parentNode.removeChild(bar); });
  }

  // ------------------------------------------------------------------ selector
  function langByCode(c) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === c) return LANGS[i]; return LANGS[0]; }

  function buildSelector() {
    var nav = document.querySelector(".topnav .inner");
    if (!nav || document.getElementById("sfLangSel")) return;
    var cur = langByCode(window.SF_LANG);

    var wrap = document.createElement("div");
    wrap.className = "lang-select"; wrap.id = "sfLangSel";

    var btn = document.createElement("button");
    btn.className = "lang-btn"; btn.type = "button";
    btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Change language");

    var menu = document.createElement("div");
    menu.className = "lang-menu"; menu.setAttribute("role", "menu");

    LANGS.forEach(function (l) {
      var o = document.createElement("button");
      o.type = "button"; o.className = "lang-opt" + (l.code === window.SF_LANG ? " active" : "");
      o.setAttribute("data-code", l.code); o.setAttribute("role", "menuitem");
      o.innerHTML = '<span class="flag">' + l.flag + '</span><span class="nm">' + l.name + '</span><span class="abbr">' + l.abbr + '</span>';
      o.addEventListener("click", function (e) { e.stopPropagation(); choose(l.code); wrap.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); });
      menu.appendChild(o);
    });

    function paintButton() {
      var c = langByCode(window.SF_LANG);
      btn.innerHTML = '<span class="flag">' + c.flag + '</span><span class="cur">' + c.abbr + '</span><span class="car">▾</span>';
    }
    paintButton();
    wrap.appendChild(btn); wrap.appendChild(menu);
    nav.insertBefore(wrap, nav.firstChild);

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = wrap.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function () { wrap.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); });

    wrap._paint = paintButton; // expose for choose()
  }

  function choose(code) {
    window.SF_LANG = code; setLang(code);
    document.documentElement.setAttribute("lang", code);
    // repaint selector button + active option
    var wrap = document.getElementById("sfLangSel");
    if (wrap) {
      if (wrap._paint) wrap._paint();
      wrap.querySelectorAll(".lang-opt").forEach(function (o) {
        o.classList.toggle("active", o.getAttribute("data-code") === code);
      });
    }
    window.SF_applyI18n();
    loadBody(code);
    renderBanner();
    window.dispatchEvent(new CustomEvent("sf:langchange", { detail: code }));
  }

  function boot() {
    document.documentElement.setAttribute("lang", window.SF_LANG);
    buildSelector();
    window.SF_applyI18n();
    loadBody(window.SF_LANG);
    renderBanner();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
