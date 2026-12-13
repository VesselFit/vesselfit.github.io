(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js-ready");

  // 1. Header scroll surface separation
  var header = document.getElementById("site-header");
  var isSubpage = document.body && document.body.classList.contains("page-subpage");
  function syncHeaderScroll() {
    if (!header) return;
    if (isSubpage || window.scrollY > 18) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  }
  syncHeaderScroll();
  window.addEventListener("scroll", syncHeaderScroll, { passive: true });

  // 2. Theme toggle (Light #F8FAFC <-> Dark OLED #000000) + theme-color sync
  var themeToggle = document.getElementById("theme-toggle");
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');
  function getEffectiveTheme() {
    var explicit = root.getAttribute("data-theme");
    if (explicit === "dark" || explicit === "light") return explicit;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function syncThemeColorMeta() {
    if (!themeColorMeta) return;
    themeColorMeta.setAttribute("content", getEffectiveTheme() === "dark" ? "#000000" : "#F8FAFC");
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

  // 3. Mobile menu drawer (Escape + outside click)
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
      if (window.innerWidth > 960 && !mobileDrawer.hasAttribute("hidden")) {
        closeMobileDrawer();
      }
    });
  }

  // 4. Interactive 5-Screen Showcase + DuoProgressBar
  var SCREENS = {
    main: {
      img: "./assets/screen_main.png?v=2710",
      alt: "Главный экран VesselFit: шаги, калории, вода и совет Флинта",
      mascot: "./assets/flint/fox_happy.webp",
      title: "Дневная сводка без лишнего шума",
      description: "На стартовом экране собраны шаги, баланс калорий и воды, серия дней подряд и персональный совет Флинта. Все показатели обновляются с аппаратных датчиков смартфона.",
      meterLabel: "Дневная цель шагов",
      meterValue: "7 840 / 10 000",
      meterPct: 78,
      meterColor: "#FF6D00",
      aura: "radial-gradient(circle, rgba(255, 109, 0, 0.22) 0%, transparent 70%)",
      highlights: [
        "Синхронизация с шагомером смартфона и Google Health Connect",
        "Умные нешаблонные уведомления с эмоциями Флинта и тихими часами ночью",
        "Виджет серии дней прямо на рабочий стол Android"
      ]
    },
    food: {
      img: "./assets/screen_food.png?v=2710",
      alt: "Экран дневника питания и фото-сканера VesselFit",
      mascot: "./assets/flint/fox_hardcore_skin_thumbsup.webp",
      title: "Распознавание блюд и порции по фото",
      description: "Сделайте снимок тарелки: встроенная VLM описывает блюдо своими словами, модель 3D-глубины оценивает граммовку, а сканер ZXing и OCR читают штрихкоды и этикетки.",
      meterLabel: "Дневной баланс калорий",
      meterValue: "1 420 / 2 100 ккал",
      meterPct: 68,
      meterColor: "#10B981",
      aura: "radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, transparent 70%)",
      highlights: [
        "Офлайн VLM на телефоне без отправки фотографий блюд на сервер",
        "Индекс полезности, подробный БЖУ и редактирование граммовки",
        "Мгновенный ввод текстом, по штрихкоду или таблице на упаковке"
      ]
    },
    workout: {
      img: "./assets/screen_workout.png?v=2710",
      alt: "Экран тренировок и выбора нагрузки VesselFit",
      mascot: "./assets/flint/fox_skin1_happy.webp",
      title: "Тренировки с подсчётом техники по камере",
      description: "Выбирайте уровень сложности от лёгкой разминки до супер-тренировки. MediaPipe Pose отслеживает ключевые суставы, засчитывает чистые повторы и ведёт подход голосом.",
      meterLabel: "Активность тренировки",
      meterValue: "340 / 400 ккал",
      meterPct: 85,
      meterColor: "#FF6D00",
      aura: "radial-gradient(circle, rgba(255, 109, 0, 0.24) 0%, transparent 70%)",
      highlights: [
        "Девять упражнений: бёрпи, приседания, отжимания, планка, пресс, выпады и другие",
        "Подсчёт с защитой от неполных повторов и сбоев ракурса",
        "Опциональная запись схематичного видео со скелетом на память"
      ]
    },
    chat: {
      img: "./assets/screen_chat.png?v=2710",
      alt: "Экран чата с ИИ-тренером Флинтом",
      mascot: "./assets/flint/fox_notes.webp",
      title: "Личный диалог с Флинтом на устройстве",
      description: "Спрашивайте про замену продуктов, баланс белка, режим воды или разминку. Флинт видит ваши дневные показатели и отвечает локально без передачи переписки наружу.",
      meterLabel: "Норма воды за день",
      meterValue: "1,8 / 2,5 л",
      meterPct: 72,
      meterColor: "#007AFF",
      aura: "radial-gradient(circle, rgba(0, 122, 255, 0.22) 0%, transparent 70%)",
      highlights: [
        "Быстрые подсказки по питанию, восстановлению и режиму воды",
        "Голосовой ввод прямо в чате без лишнего набора текста",
        "История диалогов зашифрована локально на смартфоне"
      ]
    },
    store: {
      img: "./assets/screen_store.png?v=2710",
      alt: "Магазин скинов Флинта и заморозок серий VesselFit",
      mascot: "./assets/flint/fox_skin6_happy.webp",
      title: "Магазин костюмов и заморозки серий",
      description: "За каждое упражнение и закрытый день вы получаете игровые монеты. Тратьте их на заморозку серии в загруженные дни и открывайте восемь уникальных образов Флинта.",
      meterLabel: "Коллекция образов Флинта",
      meterValue: "8 костюмов",
      meterPct: 100,
      meterColor: "#FFB800",
      aura: "radial-gradient(circle, rgba(255, 184, 0, 0.26) 0%, transparent 70%)",
      highlights: [
        "Заморозки сохраняют серию дней при пропуске тренировки",
        "Восемь костюмов с десятью эмоциями у каждого образа",
        "Монеты зарабатываются активностью или за добровольный просмотр ролика"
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

  // Preload 5 screenshots so tab switching is instant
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
      if (screenMascot) {
        screenMascot.src = data.mascot;
      }
      if (screenTitle) screenTitle.textContent = data.title;
      if (screenDesc) screenDesc.textContent = data.description;
      if (meterLabel) meterLabel.textContent = data.meterLabel;
      if (meterValue) {
        meterValue.textContent = data.meterValue;
        var textColor = data.meterColor === "#FFB800" && getEffectiveTheme() !== "dark" ? "#B45309" : data.meterColor;
        meterValue.style.color = textColor;
      }
      if (meterFill) {
        meterFill.style.width = data.meterPct + "%";
        meterFill.style.backgroundColor = data.meterColor;
      }
      if (showcaseAura) showcaseAura.style.background = data.aura;

      if (screenHighlights) {
        screenHighlights.innerHTML = "";
        data.highlights.forEach(function (item) {
          var li = document.createElement("li");
          li.textContent = item;
          screenHighlights.appendChild(li);
        });
      }
    });
  });

  // 5. Interactive Camera Exercise Switcher (rememberAnimatedInt count-up)
  var EXERCISES = {
    burpee: {
      note: "Фиксирует выход в упор лёжа, подъём и обязательный прыжок вверх. Работает под любым углом камеры и с мягким приземлением.",
      count: 12,
      unit: "повторений засчитано",
      pct: 80,
      mascot: "./assets/flint/fox_skin1_happy.webp"
    },
    squat: {
      note: "Отслеживает угол в коленях и глубину таза с поправкой на пропорции экрана. Не засчитывает неглубокие наклоны корпуса.",
      count: 20,
      unit: "чистых приседаний",
      pct: 92,
      mascot: "./assets/flint/fox_skin5_happy.webp"
    },
    pushup: {
      note: "Контролирует сгибание локтей и ровную линию корпуса в упоре лёжа. Помогает держать стабильный темп без провисания поясницы.",
      count: 15,
      unit: "отжиманий в подходе",
      pct: 75,
      mascot: "./assets/flint/fox_skin6_thumbsup.webp"
    },
    plank: {
      note: "Секундомер тикает только пока корпус выстроен в прямую линию. Если таз провис или колени коснулись пола, отсчёт встаёт на паузу.",
      count: 45,
      unit: "секунд ровной планки",
      pct: 90,
      mascot: "./assets/flint/fox_skin2_happy.webp"
    },
    more: {
      note: "В наборе также скручивания на пресс, классические и боковые выпады, джампинг джек и упражнение альпинист.",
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
    var duration = 360;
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

  // 6. Interactive 8-Skin Flint Wardrobe + Tap for Emotion
  var SKINS = {
    default: {
      name: "Классический Флинт",
      price: "Базовый образ с первого дня",
      accent: "orange",
      emotions: ["./assets/flint/fox_happy.webp", "./assets/flint/fox_thumbsup.webp", "./assets/flint/fox_point.webp", "./assets/flint/fox_notes.webp"],
      quote: "«Начни с пяти минут разминки и стакана воды: стабильный ритм всегда побеждает редкие рывки.»"
    },
    karate: {
      name: "Флинт-Каратист",
      price: "Магазин: 500 монет",
      accent: "orange",
      emotions: ["./assets/flint/fox_skin1_happy.webp", "./assets/flint/fox_skin1_thumbsup.webp"],
      quote: "«Чёрный пояс начинается с ровной спины в планке и точного контроля каждого повторения.»"
    },
    astronaut: {
      name: "Флинт-Космонавт",
      price: "Магазин: 750 монет",
      accent: "blue",
      emotions: ["./assets/flint/fox_skin2_happy.webp", "./assets/flint/fox_skin2_thumbsup.webp"],
      quote: "«Гравитация сегодня бессильна: закрываем дневную норму шагов и летим к новому рекорду.»"
    },
    vacation: {
      name: "Флинт-Отпускник",
      price: "Магазин: 600 монет",
      accent: "green",
      emotions: ["./assets/flint/fox_skin3_happy.webp", "./assets/flint/fox_skin3_thumbsup.webp"],
      quote: "«Даже на отдыхе легко держать форму: пара стаканов воды, прогулка и лёгкий ужин по КБЖУ.»"
    },
    santa: {
      name: "Флинт Дед Мороз",
      price: "Магазин: 1 000 монет",
      accent: "red",
      emotions: ["./assets/flint/fox_skin4_happy.webp", "./assets/flint/fox_skin4_thumbsup.webp"],
      quote: "«Лучший подарок себе на праздники: сохранённая серия дней и отличное самочувствие.»"
    },
    skier: {
      name: "Флинт-Лыжник",
      price: "Магазин: 1 000 монет",
      accent: "blue",
      emotions: ["./assets/flint/fox_skin5_happy.webp", "./assets/flint/fox_skin5_thumbsup.webp"],
      quote: "«Холод не повод пропускать кардио: включай быструю серию бёрпи прямо дома.»"
    },
    super: {
      name: "Супер-Флинт",
      price: "Магазин: 1 500 монет",
      accent: "red",
      emotions: ["./assets/flint/fox_skin6_happy.webp", "./assets/flint/fox_skin6_thumbsup.webp"],
      quote: "«Суперсила собирается из маленьких ежедневных побед: ещё один подход и цель закрыта.»"
    },
    chef: {
      name: "Ультра-Флинт Шеф-повар",
      price: "Магазин: 1 500 монет",
      accent: "gold",
      emotions: ["./assets/flint/fox_hardcore_skin_happy.webp", "./assets/flint/fox_hardcore_skin_thumbsup.webp"],
      quote: "«Сфотографируй тарелку перед обедом: разберём состав, белки и точную порцию за секунды.»"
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

  // 6b. Live News Loader + Interactive News filter (news.html)
  var NEWS_API_URL = "https://functions.yandexcloud.net/d4etiipheuend1karoir?action=public_news";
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
        entry.classList.add("is-visible");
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

  var newsLiveWrap = document.getElementById("news-live-wrap");
  var newsEmptyState = document.getElementById("news-empty-state");
  var newsFeedEl = document.getElementById("news-feed");
  var subpageMain = document.querySelector(".subpage-main");

  if (newsLiveWrap && newsFeedEl && typeof fetch === "function") {
    fetch(NEWS_API_URL, { method: "GET", headers: { Accept: "application/json" } })
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (data) {
        if (!data || !data.success || !Array.isArray(data.items) || data.items.length === 0) {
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

          var h3 = document.createElement("h3");
          h3.textContent = item.title || "";
          bodyCol.appendChild(h3);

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

        if (newsEmptyState) newsEmptyState.setAttribute("hidden", "");
        newsLiveWrap.removeAttribute("hidden");
        if (subpageMain) subpageMain.classList.add("has-live-news");
        applyNewsFilter("all");
      })
      .catch(function () {
        // При сетевой ошибке оставляем аккуратную заглушку без поломки страницы
      });
  }

  // 6c. Active nav link highlighting on scroll
  var navLinks = document.querySelectorAll(".site-nav a[href^='#']");
  var trackedSections = [];
  navLinks.forEach(function (a) {
    var id = a.getAttribute("href").slice(1);
    var sec = document.getElementById(id);
    if (sec) trackedSections.push({ link: a, sec: sec });
  });
  function syncActiveNav() {
    var scrollPos = window.scrollY + 140;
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

  // 7. Scroll reveal (staggeredSlideIn)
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
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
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
