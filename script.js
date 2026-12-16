(function () {
  "use strict";

  var API_BASE = "https://functions.yandexcloud.net/d4etiipheuend1karoir";
  var root = document.documentElement;
  root.classList.add("js-ready");

  // 1. Header scroll surface separation
  var header = document.getElementById("site-header");
  var isSubpage = document.body && document.body.classList.contains("page-subpage");
  function syncHeaderScroll() {
    if (!header) return;
    if (isSubpage || window.scrollY > 16) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }
  syncHeaderScroll();
  window.addEventListener("scroll", syncHeaderScroll, { passive: true });

  // 2. Theme toggle + theme-color sync
  var themeToggle = document.getElementById("theme-toggle");
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');
  function getEffectiveTheme() {
    var explicit = root.getAttribute("data-theme");
    if (explicit === "dark" || explicit === "light") return explicit;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function syncThemeColorMeta() {
    if (!themeColorMeta) return;
    themeColorMeta.setAttribute("content", getEffectiveTheme() === "dark" ? "#070A12" : "#F5F7FA");
  }
  syncThemeColorMeta();
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = getEffectiveTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      syncThemeColorMeta();
      try {
        localStorage.setItem("vf-theme", next);
      } catch (e) {}
    });
  }

  // 3. Mobile menu drawer
  var menuToggle = document.getElementById("menu-toggle");
  var mobileDrawer = document.getElementById("mobile-drawer");
  function closeMobileDrawer() {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.setAttribute("hidden", "");
    menuToggle.setAttribute("aria-expanded", "false");
  }
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", function () {
      var isOpen = !mobileDrawer.hasAttribute("hidden");
      if (isOpen) {
        closeMobileDrawer();
      } else {
        mobileDrawer.removeAttribute("hidden");
        menuToggle.setAttribute("aria-expanded", "true");
      }
    });
    mobileDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMobileDrawer);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMobileDrawer();
    });
    document.addEventListener("click", function (e) {
      if (!mobileDrawer.hasAttribute("hidden") && header && !header.contains(e.target)) {
        closeMobileDrawer();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 980 && !mobileDrawer.hasAttribute("hidden")) {
        closeMobileDrawer();
      }
    });
  }

  // 4. Sync dynamic RuStore / APK URLs and version from public_config
  if (typeof fetch === "function") {
    fetch(API_BASE + "?action=public_config", { method: "GET", headers: { Accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (payload) {
        var cfg = payload && payload.config ? payload.config : null;
        if (!cfg) return;

        var url = typeof cfg.rustore_url === "string" ? cfg.rustore_url.trim() : "";
        if (url && /^https?:\/\//i.test(url)) {
          document.querySelectorAll(".js-rustore-link").forEach(function (a) {
            a.setAttribute("href", url);
          });
        }

        var remoteStrings = cfg.remote_strings && typeof cfg.remote_strings === "object" ? cfg.remote_strings : null;
        var apkUrl = remoteStrings && typeof remoteStrings.apk_download_url === "string"
          ? remoteStrings.apk_download_url.trim()
          : "";
        if (apkUrl && /^https?:\/\//i.test(apkUrl)) {
          document.querySelectorAll(".js-apk-link").forEach(function (a) {
            a.setAttribute("href", apkUrl);
          });
        }

        var verName = typeof cfg.latest_version_name === "string" ? cfg.latest_version_name.trim() : "";
        var verEl = document.getElementById("dl-version-name");
        if (verName && verEl) {
          verEl.textContent = verName;
        }
      })
      .catch(function () {});
  }

  // 5. Opening 5-Screen Interactive Workbench
  var SCREENS = {
    main: {
      img: "./assets/screen_main.png?v=2710",
      alt: "Главный экран VesselFit: дневные шаги, калории, вода и совет Флинта",
      mascot: "./assets/flint/fox_happy.webp",
      title: "Дневная сводка без лишнего шума",
      description: "На стартовом экране собраны шаги, баланс калорий и воды, серия дней подряд и совет Флинта. Все цифры обновляются с датчиков смартфона в реальном времени.",
      meterLabel: "Дневная цель шагов",
      meterValue: "7 840 / 10 000",
      meterPct: 78,
      meterColor: "#FF6D00",
      aura: "radial-gradient(circle, rgba(255, 109, 0, 0.22) 0%, transparent 70%)",
      highlights: [
        "Синхронизация с шагомером смартфона и Google Health Connect",
        "Живые напоминания Флинта с режимом тишины ночью",
        "Виджет серии дней прямо на рабочий стол Android"
      ]
    },
    food: {
      img: "./assets/screen_food.png?v=2710",
      alt: "Экран дневника питания и фото-сканера VesselFit",
      mascot: "./assets/flint/fox_hardcore_skin_thumbsup.webp",
      title: "Распознавание блюд и порции по фото",
      description: "Сделайте снимок тарелки: встроенная VLM определяет блюдо, модель 3D-глубины оценивает граммовку, а сканер ZXing и OCR читают штрихкоды и этикетки.",
      meterLabel: "Дневной баланс калорий",
      meterValue: "1 420 / 2 100 ккал",
      meterPct: 68,
      meterColor: "#10B981",
      aura: "radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, transparent 70%)",
      highlights: [
        "Локальная VLM в телефоне без отправки фотографий еды на сервер",
        "Подробный расчёт БЖУ, альтернативы блюд и быстрая правка веса",
        "Ввод текстом, по штрихкоду или по фото таблицы пищевой ценности"
      ]
    },
    workout: {
      img: "./assets/screen_workout.png?v=2710",
      alt: "Экран тренировок и выбора нагрузки VesselFit",
      mascot: "./assets/flint/fox_skin1_happy.webp",
      title: "Домашние тренировки по камере",
      description: "Выбирайте комфортный уровень от разминки до интенсивных кругов. MediaPipe Pose отслеживает суставы, считает чистые повторы и ведёт подход голосом.",
      meterLabel: "Активность за тренировку",
      meterValue: "340 / 400 ккал",
      meterPct: 85,
      meterColor: "#FF6D00",
      aura: "radial-gradient(circle, rgba(255, 109, 0, 0.24) 0%, transparent 70%)",
      highlights: [
        "Девять упражнений: приседания, бёрпи, отжимания, планка, пресс, выпады и другие",
        "Защита от неполных повторов с поправкой на пропорции кадра",
        "Необязательная запись схематичного видео со скелетом в галерею"
      ]
    },
    chat: {
      img: "./assets/screen_chat.png?v=2710",
      alt: "Экран чата с ИИ-тренером Флинтом",
      mascot: "./assets/flint/fox_notes.webp",
      title: "Личный диалог с Флинтом на устройстве",
      description: "Спрашивайте про замену продуктов, добор белка, водный режим или разминку. Флинт учитывает ваши дневные показатели и отвечает без передачи чата наружу.",
      meterLabel: "Норма воды за день",
      meterValue: "1,8 / 2,5 л",
      meterPct: 72,
      meterColor: "#0284C7",
      aura: "radial-gradient(circle, rgba(2, 132, 199, 0.22) 0%, transparent 70%)",
      highlights: [
        "Персональные подсказки по рациону, восстановлению и режиму воды",
        "Удобный голосовой ввод вопроса без долгого набора на клавиатуре",
        "Шифрование истории сообщений и памяти тренера на смартфоне"
      ]
    },
    store: {
      img: "./assets/screen_store.png?v=2712",
      alt: "Магазин образов Флинта и заморозок серий VesselFit",
      mascot: "./assets/flint/fox_skin6_happy.webp",
      title: "Костюмы Флинта и заморозки серии",
      description: "За закрытые подходы и активные дни начисляются монеты. Ими можно защитить серию дней в плотном графике и открыть все восемь образов Флинта.",
      meterLabel: "Коллекция образов Флинта",
      meterValue: "8 костюмов",
      meterPct: 100,
      meterColor: "#D97706",
      aura: "radial-gradient(circle, rgba(217, 119, 6, 0.24) 0%, transparent 70%)",
      highlights: [
        "Заморозка автоматически спасает серию дней при вынужденном пропуске",
        "Восемь костюмов с десятью живыми реакциями у каждого образа",
        "Подарки и бонусы от команды проекта прямо во вкладке уведомлений"
      ]
    }
  };

  var screenTabs = document.querySelectorAll("#screen-tabs .seg-tab");
  var screenImage = document.getElementById("screen-image");
  var screenMascot = document.getElementById("screen-mascot");
  var screenTitle = document.getElementById("screen-title");
  var screenDesc = document.getElementById("screen-description");
  var screenHighlights = document.getElementById("screen-highlights");
  var meterLabel = document.getElementById("meter-label");
  var meterValue = document.getElementById("meter-value");
  var meterFill = document.getElementById("meter-fill");
  var showcaseAura = document.getElementById("showcase-aura");

  Object.keys(SCREENS).forEach(function (k) {
    var pre = new Image();
    pre.src = SCREENS[k].img;
  });

  screenTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var key = tab.getAttribute("data-screen");
      var data = SCREENS[key];
      if (!data) return;

      screenTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });

      if (screenImage) {
        screenImage.src = data.img;
        screenImage.alt = data.alt;
      }
      if (screenMascot) screenMascot.src = data.mascot;
      if (screenTitle) screenTitle.textContent = data.title;
      if (screenDesc) screenDesc.textContent = data.description;
      if (meterLabel) meterLabel.textContent = data.meterLabel;
      if (meterValue) {
        meterValue.textContent = data.meterValue;
        meterValue.style.color = data.meterColor === "#D97706" && getEffectiveTheme() === "dark" ? "#FBBF24" : data.meterColor;
      }
      if (meterFill) {
        meterFill.style.width = data.meterPct + "%";
        meterFill.style.backgroundColor = data.meterColor;
      }
      if (showcaseAura) showcaseAura.style.background = data.aura;

      if (screenHighlights) {
        screenHighlights.textContent = "";
        data.highlights.forEach(function (item) {
          var li = document.createElement("li");
          li.textContent = item;
          screenHighlights.appendChild(li);
        });
      }
    });
  });

  // 6. Camera Exercise Switcher
  var EXERCISES = {
    squat: {
      note: "Отслеживает угол в коленях и глубину опускания таза с учётом пропорций кадра. Неглубокие наклоны корпуса отсекаются автоматически.",
      count: 20,
      unit: "чистых приседаний",
      pct: 92,
      mascot: "./assets/flint/fox_skin5_happy.webp"
    },
    burpee: {
      note: "Фиксирует выход в ровный упор лёжа, быстрый подъём ног и финальный вертикальный прыжок с хлопком над головой.",
      count: 12,
      unit: "бёрпи засчитано",
      pct: 80,
      mascot: "./assets/flint/fox_skin1_happy.webp"
    },
    pushup: {
      note: "Контролирует сгибание локтей в нижней точке и прямую линию спины от плеч до щиколоток без провисания поясницы.",
      count: 15,
      unit: "отжиманий в подходе",
      pct: 78,
      mascot: "./assets/flint/fox_skin6_thumbsup.webp"
    },
    plank: {
      note: "Секундомер идёт только пока корпус держит прямую горизонталь. При подъёме таза или касании пола коленями таймер ждёт возврата в стойку.",
      count: 45,
      unit: "секунд ровной планки",
      pct: 90,
      mascot: "./assets/flint/fox_skin2_happy.webp"
    },
    more: {
      note: "В программу также входят классические и боковые выпады, скручивания на пресс, прыжки бабочкой и упражнение альпинист.",
      count: 9,
      unit: "упражнений с камерой",
      pct: 100,
      mascot: "./assets/flint/fox_happy.webp"
    }
  };

  var exTabs = document.querySelectorAll("#exercise-tabs .seg-tab");
  var exNote = document.getElementById("exercise-note");
  var exCount = document.getElementById("exercise-count");
  var exUnit = document.getElementById("exercise-unit");
  var exBar = document.getElementById("exercise-bar");
  var exMascot = document.getElementById("exercise-mascot");
  var countAnimFrame = 0;

  function animateCounter(el, target) {
    if (!el) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = String(target);
      return;
    }
    if (countAnimFrame) cancelAnimationFrame(countAnimFrame);
    var startVal = parseInt(el.textContent, 10) || 0;
    var startTime = performance.now();
    var duration = 300;
    function tick(now) {
      var t = Math.min(1, (now - startTime) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(startVal + (target - startVal) * eased));
      if (t < 1) {
        countAnimFrame = requestAnimationFrame(tick);
      }
    }
    countAnimFrame = requestAnimationFrame(tick);
  }

  exTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var key = tab.getAttribute("data-ex");
      var data = EXERCISES[key];
      if (!data) return;

      exTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });

      if (exNote) exNote.textContent = data.note;
      animateCounter(exCount, data.count);
      if (exUnit) exUnit.textContent = data.unit;
      if (exBar) exBar.style.width = data.pct + "%";
      if (exMascot) exMascot.src = data.mascot;
    });
  });

  // 7. Interactive 8-Skin Flint Wardrobe
  var SKINS = {
    default: {
      name: "Классический Флинт",
      price: "Базовый образ с первого дня",
      accent: "orange",
      emotions: ["./assets/flint/fox_happy.webp", "./assets/flint/fox_thumbsup.webp", "./assets/flint/fox_point.webp", "./assets/flint/fox_notes.webp"],
      quote: "«Начни с пяти минут разминки и стакана воды: спокойный ежедневный ритм всегда побеждает редкие рывки.»"
    },
    karate: {
      name: "Флинт Каратист",
      price: "Магазин: 500 монет",
      accent: "orange",
      emotions: ["./assets/flint/fox_skin1_happy.webp", "./assets/flint/fox_skin1_thumbsup.webp"],
      quote: "«Чёрный пояс начинается с ровной спины в планке и точного контроля каждого повторения.»"
    },
    astronaut: {
      name: "Флинт Космонавт",
      price: "Магазин: 750 монет",
      accent: "blue",
      emotions: ["./assets/flint/fox_skin2_happy.webp", "./assets/flint/fox_skin2_thumbsup.webp"],
      quote: "«Гравитация сегодня бессильна: закрываем дневную норму шагов и выходим на новый рекорд.»"
    },
    vacation: {
      name: "Флинт Отпускник",
      price: "Магазин: 600 монет",
      accent: "green",
      emotions: ["./assets/flint/fox_skin3_happy.webp", "./assets/flint/fox_skin3_thumbsup.webp"],
      quote: "«Даже на отдыхе легко держать форму: пара стаканов воды, прогулка и лёгкий ужин по балансу БЖУ.»"
    },
    santa: {
      name: "Флинт Дед Мороз",
      price: "Магазин: 1 000 монет",
      accent: "red",
      emotions: ["./assets/flint/fox_skin4_happy.webp", "./assets/flint/fox_skin4_thumbsup.webp"],
      quote: "«Лучший подарок себе на праздники: сохранённая серия активных дней и бодрое самочувствие.»"
    },
    skier: {
      name: "Флинт Лыжник",
      price: "Магазин: 1 000 монет",
      accent: "blue",
      emotions: ["./assets/flint/fox_skin5_happy.webp", "./assets/flint/fox_skin5_thumbsup.webp"],
      quote: "«Мороз за окном не мешает разминке: включай короткую серию приседаний и бёрпи прямо дома.»"
    },
    super: {
      name: "Супер-Флинт",
      price: "Магазин: 1 500 монет",
      accent: "red",
      emotions: ["./assets/flint/fox_skin6_happy.webp", "./assets/flint/fox_skin6_thumbsup.webp"],
      quote: "«Суперсила складывается из маленьких ежедневных шагов: ещё один подход и цель дня закрыта.»"
    },
    chef: {
      name: "Флинт Шеф-повар",
      price: "Магазин: 1 500 монет",
      accent: "gold",
      emotions: ["./assets/flint/fox_hardcore_skin_happy.webp", "./assets/flint/fox_hardcore_skin_thumbsup.webp"],
      quote: "«Сфотографируй тарелку перед обедом: разберём состав, белки и точную порцию за пару секунд.»"
    }
  };

  var activeSkinKey = "default";
  var activeEmotionIndex = 0;
  var wardrobeStage = document.getElementById("wardrobe-stage");
  var wardrobeBtn = document.getElementById("wardrobe-mascot-btn");
  var wardrobeImg = document.getElementById("wardrobe-image");
  var wardrobeName = document.getElementById("wardrobe-name");
  var wardrobePrice = document.getElementById("wardrobe-price");
  var wardrobeQuote = document.getElementById("wardrobe-quote");
  var skinItems = document.querySelectorAll("#skin-strip .skin-item");

  function triggerWardrobePop() {
    if (!wardrobeBtn) return;
    wardrobeBtn.classList.remove("is-popping");
    void wardrobeBtn.offsetWidth;
    wardrobeBtn.classList.add("is-popping");
  }

  function applySkin(key) {
    var skin = SKINS[key];
    if (!skin) return;
    activeSkinKey = key;
    activeEmotionIndex = 0;

    if (wardrobeStage) wardrobeStage.setAttribute("data-accent", skin.accent);
    if (wardrobeImg) {
      wardrobeImg.src = skin.emotions[0];
      wardrobeImg.alt = skin.name;
    }
    if (wardrobeName) wardrobeName.textContent = skin.name;
    if (wardrobePrice) wardrobePrice.textContent = skin.price;
    if (wardrobeQuote) wardrobeQuote.textContent = skin.quote;
    triggerWardrobePop();
  }

  skinItems.forEach(function (item) {
    item.addEventListener("click", function () {
      var key = item.getAttribute("data-skin");
      skinItems.forEach(function (btn) {
        var active = btn === item;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      applySkin(key);
    });
  });

  if (wardrobeBtn) {
    wardrobeBtn.addEventListener("click", function () {
      var skin = SKINS[activeSkinKey];
      if (!skin || !wardrobeImg) return;
      activeEmotionIndex = (activeEmotionIndex + 1) % skin.emotions.length;
      wardrobeImg.src = skin.emotions[activeEmotionIndex];
      triggerWardrobePop();
    });
  }

  // 8. Live News Feed (news.html)
  var NEWS_CAT_LABELS = {
    release: "Релиз",
    tech: "ИИ и облако",
    update: "Обновление",
    community: "Сообщество"
  };

  function formatNewsDate(tsSec) {
    if (!tsSec) return "";
    var ms = tsSec > 10000000000 ? tsSec : tsSec * 1000;
    try {
      return new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(new Date(ms));
    } catch (e) {
      return new Date(ms).toLocaleDateString("ru-RU");
    }
  }

  function applyNewsFilter(filter) {
    var entries = document.querySelectorAll("#news-feed .news-entry");
    var shown = 0;
    entries.forEach(function (entry) {
      var cat = entry.getAttribute("data-news-cat");
      var visible = filter === "all" || cat === filter;
      if (visible) {
        entry.removeAttribute("hidden");
        shown += 1;
      } else {
        entry.setAttribute("hidden", "");
      }
    });
    var emptyFilterMsg = document.getElementById("news-filter-empty");
    if (emptyFilterMsg) {
      if (shown === 0 && entries.length > 0) {
        emptyFilterMsg.removeAttribute("hidden");
      } else {
        emptyFilterMsg.setAttribute("hidden", "");
      }
    }
  }

  var newsTabs = document.querySelectorAll("#news-tabs .seg-tab");
  newsTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var filter = tab.getAttribute("data-news-filter") || "all";
      newsTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      applyNewsFilter(filter);
    });
  });

  var newsControls = document.getElementById("news-controls");
  var newsLoading = document.getElementById("news-loading");
  var newsLiveWrap = document.getElementById("news-live-wrap");
  var newsEmptyState = document.getElementById("news-empty-state");
  var newsFeedEl = document.getElementById("news-feed");

  if (newsLiveWrap && newsFeedEl && typeof fetch === "function") {
    fetch(API_BASE + "?action=public_news", { method: "GET", headers: { Accept: "application/json" } })
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (data) {
        if (newsLoading) newsLoading.setAttribute("hidden", "");
        if (!data || !data.success || !Array.isArray(data.items) || data.items.length === 0) {
          if (newsEmptyState) newsEmptyState.removeAttribute("hidden");
          return;
        }
        newsFeedEl.textContent = "";
        data.items.forEach(function (item) {
          var article = document.createElement("article");
          article.className = "news-entry";
          article.setAttribute("data-news-cat", item.category || "release");

          var metaCol = document.createElement("div");
          metaCol.className = "news-meta-col";

          var dateEl = document.createElement("time");
          dateEl.className = "news-date tabular";
          dateEl.textContent = formatNewsDate(item.created_at);
          metaCol.appendChild(dateEl);

          var catEl = document.createElement("span");
          catEl.className = "news-category-label";
          catEl.textContent = NEWS_CAT_LABELS[item.category] || "Новости";
          metaCol.appendChild(catEl);

          if (item.pinned) {
            var pinEl = document.createElement("span");
            pinEl.className = "news-pin-label";
            pinEl.textContent = "Закреплено";
            metaCol.appendChild(pinEl);
          }

          var bodyCol = document.createElement("div");
          bodyCol.className = "news-body";

          var h2 = document.createElement("h2");
          h2.textContent = item.title || "";
          bodyCol.appendChild(h2);

          var paragraphs = String(item.body || "")
            .split(/\n+/)
            .map(function (s) { return s.trim(); })
            .filter(Boolean);
          paragraphs.forEach(function (para) {
            var p = document.createElement("p");
            p.textContent = para;
            bodyCol.appendChild(p);
          });

          article.appendChild(metaCol);
          article.appendChild(bodyCol);
          newsFeedEl.appendChild(article);
        });

        if (newsControls) newsControls.removeAttribute("hidden");
        newsLiveWrap.removeAttribute("hidden");
        applyNewsFilter("all");
      })
      .catch(function () {
        if (newsLoading) newsLoading.setAttribute("hidden", "");
        if (newsEmptyState) newsEmptyState.removeAttribute("hidden");
      });
  }

  // 9. Active nav link highlighting on scroll
  var navLinks = document.querySelectorAll(".site-nav a[href^='#']");
  var trackedSections = [];
  navLinks.forEach(function (a) {
    var id = a.getAttribute("href").slice(1);
    var sec = document.getElementById(id);
    if (sec) trackedSections.push({ link: a, sec: sec });
  });
  function syncActiveNav() {
    var scrollPos = window.scrollY + 150;
    var activeItem = null;
    for (var i = 0; i < trackedSections.length; i++) {
      if (trackedSections[i].sec.offsetTop <= scrollPos) {
        activeItem = trackedSections[i];
      }
    }
    trackedSections.forEach(function (item) {
      item.link.classList.toggle("is-active", item === activeItem);
    });
  }
  syncActiveNav();
  window.addEventListener("scroll", syncActiveNav, { passive: true });

  // 10. Scroll reveal
  var revealNodes = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealNodes.length > 0) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -32px 0px" }
    );
    revealNodes.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealNodes.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }
})();
