/* ===== Header: меню вниз в «таблетке» + скрытие при скролле ===== */
const siteHeader = document.querySelector(".header");
const headerBurger = document.querySelector(".header__burger");
const headerPanel = document.querySelector("#header-panel");

if (siteHeader && headerBurger && headerPanel) {
  const mqNav = window.matchMedia("(max-width: 959.98px)");

  const syncHeaderPanelHidden = (open) => {
    if (mqNav.matches) {
      headerPanel.setAttribute("aria-hidden", String(!open));
    } else {
      headerPanel.removeAttribute("aria-hidden");
    }
  };

  const setMenuOpen = (open) => {
    siteHeader.classList.toggle("is-menu-open", open);
    headerBurger.setAttribute("aria-expanded", String(open));
    syncHeaderPanelHidden(open);
    headerBurger.setAttribute(
      "aria-label",
      open ? "Закрыть меню" : "Открыть меню"
    );
  };

  syncHeaderPanelHidden(false);

  mqNav.addEventListener("change", () => {
    if (mqNav.matches) {
      syncHeaderPanelHidden(siteHeader.classList.contains("is-menu-open"));
    } else {
      siteHeader.classList.remove("is-menu-open");
      headerBurger.setAttribute("aria-expanded", "false");
      headerPanel.removeAttribute("aria-hidden");
    }
  });

  headerBurger.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenuOpen(!siteHeader.classList.contains("is-menu-open"));
  });

  headerPanel.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && siteHeader.classList.contains("is-menu-open")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("click", (e) => {
    if (!siteHeader.classList.contains("is-menu-open")) return;
    const t = e.target;
    if (t instanceof Node && !siteHeader.contains(t)) setMenuOpen(false);
  });
}

if (siteHeader) {
  const SCROLL_DOWN = 20;
  const SCROLL_UP = 5;
  let lastY = window.scrollY;
  let accDown = 0;
  let accUp = 0;

  const onHeaderScroll = () => {
    const y = window.scrollY;
    if (siteHeader.classList.contains("is-menu-open")) {
      lastY = y;
      return;
    }
    if (y < 1) {
      siteHeader.classList.remove("is-header-hidden");
      accDown = 0;
      accUp = 0;
      lastY = y;
      return;
    }
    const d = y - lastY;
    lastY = y;
    if (d > 0) {
      accUp = 0;
      accDown += d;
      if (accDown >= SCROLL_DOWN) {
        siteHeader.classList.add("is-header-hidden");
        accDown = 0;
      }
    } else if (d < 0) {
      accDown = 0;
      accUp += -d;
      if (accUp >= SCROLL_UP) {
        siteHeader.classList.remove("is-header-hidden");
        accUp = 0;
      }
    }
  };
  window.addEventListener("scroll", onHeaderScroll, { passive: true });
}

/* ===== Hero: параллакс картинки + прозрачность текста (низ секции .hero) */
const heroSection = document.querySelector(".hero");
const heroText = document.querySelector("[data-hero-text]");
const heroParallax = document.querySelector("[data-hero-parallax]");
const heroMedia = heroParallax?.closest(".hero__media");
const heroScrim = document.querySelector("[data-hero-scrim]");
const heroCta = document.querySelector("[data-hero-cta]");

const HERO_FADE_TOP = 280;
const HERO_FADE_BOTTOM = 180;
const HERO_FADE_RANGE = HERO_FADE_TOP - HERO_FADE_BOTTOM;
/** Затемнение: нарастает за HERO_SCRIM_RANGE_PX прокрутки верха .hero, макс. HERO_SCRIM_MAX */
const HERO_SCRIM_RANGE_PX = 480;
const HERO_SCRIM_MAX = 0.32;
/** m = bottom(.hero) − innerHeight. m < 120 — съезд вниз (0.35s ease, как у .header) */
const HERO_CTA_DISMISS = 120;

const heroReduceMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const updateHeroParallax = () => {
  if (!heroParallax || !heroMedia) return;
  if (heroReduceMotion()) {
    heroParallax.style.transform = "translate3d(0, 0, 0)";
    return;
  }
  const r = heroMedia.getBoundingClientRect();
  const vh = window.innerHeight;
  if (r.bottom < 0 || r.top > vh) return;
  const blockCenterY = r.top + r.height * 0.5;
  const viewCenterY = vh * 0.5;
  let y = (viewCenterY - blockCenterY) * 0.14;
  y = Math.max(-100, Math.min(100, y));
  heroParallax.style.transform = `translate3d(0, ${y}px, 0)`;
};

/**
 * d = низ .hero − низ текстового блока (оба getBoundingClientRect().bottom) —
 * расстояние от низа текста до низа секции. 280 — начать гашение, 180 — полностью скрыт.
 */
const updateHeroTextOpacity = () => {
  if (!heroSection || !heroText) return;
  const heroB = heroSection.getBoundingClientRect().bottom;
  const textB = heroText.getBoundingClientRect().bottom;
  const d = heroB - textB;
  let o = 1;
  if (d <= HERO_FADE_BOTTOM) {
    o = 0;
  } else if (d < HERO_FADE_TOP) {
    o = (d - HERO_FADE_BOTTOM) / HERO_FADE_RANGE;
  }
  heroText.style.opacity = String(o);
  heroText.style.pointerEvents = o < 0.02 ? "none" : "";
};

const updateHeroTextOnMedia = () => {
  if (!heroText || !heroMedia) return;
  const tr = heroText.getBoundingClientRect();
  const mr = heroMedia.getBoundingClientRect();
  const overlap =
    tr.bottom > mr.top &&
    tr.top < mr.bottom &&
    tr.right > mr.left &&
    tr.left < mr.right;
  heroText.classList.toggle("hero__text--on-media", overlap);
};

const updateHeroScrim = () => {
  if (!heroScrim || !heroSection) return;
  const st = heroSection.getBoundingClientRect();
  const into = -Math.min(0, st.top);
  const t = Math.min(1, into / HERO_SCRIM_RANGE_PX);
  heroScrim.style.opacity = String(t * HERO_SCRIM_MAX);
};

const updateHeroCta = () => {
  if (!heroCta || !heroSection) return;
  const m = heroSection.getBoundingClientRect().bottom - window.innerHeight;
  heroCta.classList.toggle("hero__cta--dismissed", m < HERO_CTA_DISMISS);
};

let heroRaf = 0;
const onHeroFrame = () => {
  if (heroRaf) return;
  heroRaf = requestAnimationFrame(() => {
    heroRaf = 0;
    updateHeroParallax();
    updateHeroTextOpacity();
    updateHeroTextOnMedia();
    updateHeroScrim();
    updateHeroCta();
  });
};

if (heroSection) {
  window.addEventListener("scroll", onHeroFrame, { passive: true });
  window.addEventListener("resize", onHeroFrame, { passive: true });
  onHeroFrame();
}

/* ===== Pin-scroll horizontal carousel (reusable) + точки под каруселью ===== */
const MIN_WIDTH_FOR_PIN = 960;
const MIN_HEIGHT_FOR_PIN = 820;

const prefersCoarse = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function initPinCarousel(section) {
  const track = section.querySelector("[data-pin-track]");
  const viewport = section.querySelector("[data-pin-viewport]");
  if (!track || !viewport) return;

  const slides = () => Array.from(track.children);
  const dotsContainer = document.createElement("ul");
  dotsContainer.className = "pin-dots is-hidden";
  dotsContainer.setAttribute("aria-label", "Слайды");
  const mount =
    viewport.parentElement && viewport.parentElement.classList.contains("pin-carousel")
      ? viewport.parentElement
      : null;
  if (mount) {
    mount.appendChild(dotsContainer);
  } else {
    viewport.insertAdjacentElement("afterend", dotsContainer);
  }

  const dotEls = [];
  let lastActive = -1;

  const setActiveDot = (index) => {
    if (index === lastActive) return;
    lastActive = index;
    dotEls.forEach((el, j) => {
      const isOn = j === index;
      el.classList.toggle("is-active", isOn);
      el.setAttribute("aria-selected", isOn ? "true" : "false");
    });
  };

  const syncDotsVisibility = (overflowX) => {
    const n = slides().length;
    if (n <= 1 || !overflowX) {
      dotsContainer.classList.add("is-hidden");
      return;
    }
    if (dotEls.length !== n) {
      dotsContainer.replaceChildren();
      dotEls.length = 0;
      for (let i = 0; i < n; i += 1) {
        const b = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "pin-dots__dot";
        btn.setAttribute("aria-label", `Слайд ${i + 1} из ${n}`);
        btn.setAttribute("aria-selected", "false");
        b.appendChild(btn);
        dotsContainer.appendChild(b);
        dotEls.push(btn);
        btn.addEventListener("click", () => onDotClick(i));
      }
    }
    dotsContainer.classList.remove("is-hidden");
    lastActive = -1;
  };

  const onDotClick = (i) => {
    const n = slides().length;
    if (i < 0 || i >= n) return;
    const smooth = !prefersCoarse();

    if (usePin && scrollDistance > 0) {
      const p = n <= 1 ? 0 : i / (n - 1);
      const rect = section.getBoundingClientRect();
      const currentP = Math.min(
        1,
        Math.max(0, -rect.top / scrollDistance)
      );
      const delta = (p - currentP) * scrollDistance;
      window.scrollTo({
        top: window.scrollY + delta,
        behavior: smooth ? "smooth" : "auto",
      });
      return;
    }

    const card = slides()[i];
    if (!card) return;
    const nextLeft =
      card.offsetLeft - (viewport.clientWidth - card.offsetWidth) / 2;
    viewport.scrollTo({
      left: Math.max(0, nextLeft),
      behavior: smooth ? "smooth" : "auto",
    });
  };

  const updateActiveFromNativeScroll = () => {
    const s = slides();
    if (s.length === 0) return;
    if (viewport.scrollWidth <= viewport.clientWidth) {
      setActiveDot(0);
      return;
    }
    const vpRect = viewport.getBoundingClientRect();
    const centerX = (vpRect.left + vpRect.right) / 2;
    let bestI = 0;
    let bestD = Infinity;
    s.forEach((el, idx) => {
      const r = el.getBoundingClientRect();
      const c = (r.left + r.right) / 2;
      const d = Math.abs(c - centerX);
      if (d < bestD) {
        bestD = d;
        bestI = idx;
      }
    });
    setActiveDot(bestI);
  };

  let rafId = 0;
  const onNativeScroll = () => {
    if (usePin) return;
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      updateActiveFromNativeScroll();
    });
  };

  let scrollDistance = 0;
  let usePin = false;

  const updateTrackPosition = () => {
    if (!usePin) return;
    const rect = section.getBoundingClientRect();
    const progress = Math.min(
      Math.max(-rect.top / scrollDistance, 0),
      1
    );
    const translateX = -progress * scrollDistance;
    track.style.transform = `translate3d(${translateX}px, 0, 0)`;
    const n = slides().length;
    if (n > 1 && scrollDistance > 0) {
      const idx = Math.min(
        n - 1,
        Math.max(0, Math.round(progress * (n - 1)))
      );
      setActiveDot(idx);
    }
  };

  const applyPinLayout = () => {
    const windowWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const trackWidth = track.scrollWidth;
    const viewportClientW = viewport.clientWidth;
    const overflowX = trackWidth > viewportClientW;
    usePin =
      windowWidth >= MIN_WIDTH_FOR_PIN &&
      viewportHeight >= MIN_HEIGHT_FOR_PIN &&
      overflowX;

    syncDotsVisibility(overflowX);

    if (!usePin) {
      section.classList.add("is-native");
      section.style.height = "";
      track.style.transform = "";
      scrollDistance = 0;
      if (dotEls.length) {
        requestAnimationFrame(() => updateActiveFromNativeScroll());
      }
      return;
    }

    section.classList.remove("is-native");
    scrollDistance = trackWidth - viewportClientW;
    section.style.height = `${viewportHeight + scrollDistance}px`;
    updateTrackPosition();
  };

  applyPinLayout();

  viewport.addEventListener("scroll", onNativeScroll, { passive: true });
  window.addEventListener("scroll", updateTrackPosition, { passive: true });

  let resizeTimer;
  window.addEventListener(
    "resize",
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(applyPinLayout, 120);
    },
    { passive: true }
  );

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(applyPinLayout);
  }
}

document.querySelectorAll("[data-pin]").forEach(initPinCarousel);

/* ===== Care: title follows viewport center, then rests at image center ===== */
const care = document.querySelector(".care");
const careTitle = document.querySelector(".care__title");
const careImage = document.querySelector(".care__image");

if (care && careTitle && careImage) {
  let sectionTopAbs = 0;
  let titleCenterOffset = 0;
  let imageCenterOffset = 0;
  let maxShift = 0;

  const offsetTopWithin = (el, ancestor) => {
    let y = 0;
    let node = el;
    while (node && node !== ancestor) {
      y += node.offsetTop;
      node = node.offsetParent;
    }
    return y;
  };

  const recalc = () => {
    const rect = care.getBoundingClientRect();
    sectionTopAbs = rect.top + window.scrollY;
    titleCenterOffset =
      offsetTopWithin(careTitle, care) + careTitle.offsetHeight / 2;
    imageCenterOffset =
      offsetTopWithin(careImage, care) + careImage.offsetHeight / 2;
    maxShift = Math.max(0, imageCenterOffset - titleCenterOffset);
    update();
  };

  const update = () => {
    const viewportCenter = window.scrollY + window.innerHeight / 2;
    const progress = viewportCenter - sectionTopAbs;
    const shift = Math.min(Math.max(progress - titleCenterOffset, 0), maxShift);
    careTitle.style.transform = `translate3d(0, ${shift}px, 0)`;
  };

  recalc();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", recalc, { passive: true });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(recalc);
  }
}

/* ===== How: auto-rotating steps with hover override and image follow ===== */
  const how = document.querySelector(".how");
if (how) {
  const steps = Array.from(how.querySelectorAll(".how-step"));
  const image = how.querySelector(".how__image");
  const imageCol = how.querySelector(".how__image-col");
  const imageLayers = Array.from(how.querySelectorAll(".how__image-layer"));
  const STEP_DURATION = 4000;
  const DESKTOP_BREAKPOINT = 1101;

  let activeIndex = 0;
  let timer = null;

  const isDesktop = () => window.innerWidth >= DESKTOP_BREAKPOINT;

  const showHowLayer = (index) => {
    const i = Math.max(0, Math.min(index, imageLayers.length - 1));
    imageLayers.forEach((layer, j) =>
      layer.classList.toggle("is-active", j === i)
    );
  };

  const positionImageFor = (index) => {
    if (!isDesktop() || !steps[index] || !image || !imageCol) {
      return;
    }
    const ref =
      steps[index].querySelector(".how-step__body") || steps[index];
    const colRect = imageCol.getBoundingClientRect();
    const refRect = ref.getBoundingClientRect();
    const centerY = refRect.top - colRect.top + refRect.height / 2;
    const h = image.offsetHeight > 0 ? image.offsetHeight : 400;
    image.style.top = `${Math.round(centerY - h / 2)}px`;
  };

  const setActive = (index) => {
    activeIndex = index;
    steps.forEach((s, i) => s.classList.toggle("is-active", i === index));
    showHowLayer(index);
    positionImageFor(index);
  };

  const stopTimer = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const startTimer = () => {
    stopTimer();
    timer = setInterval(() => {
      setActive((activeIndex + 1) % steps.length);
    }, STEP_DURATION);
  };

  steps.forEach((step, i) => {
    step.addEventListener("mouseenter", () => {
      stopTimer();
      setActive(i);
    });
    step.addEventListener("mouseleave", () => {
      if (how.classList.contains("is-media-expanded")) {
        startTimer();
      }
    });
  });

  setActive(0);

  const syncExpandLayout = () => {
    if (!isDesktop() || !image) {
      return;
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        showHowLayer(activeIndex);
        positionImageFor(activeIndex);
      });
    });
  };

  how.howMediaExpand = () => {
    syncExpandLayout();
    if (!timer) {
      startTimer();
    }
  };
  how.howMediaCollapse = () => {
    stopTimer();
    if (image) {
      image.style.top = "0px";
    }
  };

  let resizeTimer;
  window.addEventListener(
    "resize",
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!isDesktop()) {
          image.style.top = "";
        } else if (how.classList.contains("is-media-expanded")) {
          showHowLayer(activeIndex);
          positionImageFor(activeIndex);
        }
      }, 120);
    },
    { passive: true }
  );

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (how.classList.contains("is-media-expanded") && isDesktop()) {
        positionImageFor(activeIndex);
      }
    });
  }
}

/* ===== App: смена превью по hover на карточках, фрейм тянется по высоте колонки ===== */
const app = document.querySelector(".app");
if (app) {
  const appStage = app.querySelector(".app__stage");
  const cards = Array.from(app.querySelectorAll(".app-card"));
  const layers = Array.from(app.querySelectorAll(".app__image-layer"));

  const canHover = () => window.matchMedia("(hover: hover)").matches;

  const showLayer = (index) => {
    const i = Math.max(0, Math.min(index, layers.length - 1));
    layers.forEach((l, j) => l.classList.toggle("is-active", j === i));
  };

  const highlightCard = (index) => {
    cards.forEach((c, j) => c.classList.toggle("is-active", j === index));
  };

  const resetPreview = () => {
    showLayer(0);
    cards.forEach((c) => c.classList.remove("is-active"));
  };

  cards.forEach((card, i) => {
    card.addEventListener("mouseenter", () => {
      if (!canHover()) return;
      showLayer(i);
      highlightCard(i);
    });
    card.addEventListener("click", () => {
      showLayer(i);
      highlightCard(i);
    });
  });

  if (appStage) {
    appStage.addEventListener("mouseleave", () => {
      if (!canHover()) return;
      resetPreview();
    });
  }

  resetPreview();
}

/* ===== How / App: картинки по центру вьюпорта — раскрыть; ушли со секции — свернуть ===== */
const mediaFeatureSections = [
  document.querySelector(".how"),
  document.querySelector(".app"),
].filter((el) => el instanceof HTMLElement);

const pickActiveMediaSection = (sections) => {
  if (sections.length === 0) {
    return null;
  }
  const y = window.innerHeight * 0.5;
  const inView = [];
  for (const el of sections) {
    const r = el.getBoundingClientRect();
    if (r.bottom > 4 && r.top < window.innerHeight - 4) {
      inView.push({ el, r });
    }
  }
  if (inView.length === 0) {
    return null;
  }
  for (const { el, r } of inView) {
    if (r.top <= y && r.bottom >= y) {
      return el;
    }
  }
  let best = inView[0].el;
  let bestD = Infinity;
  for (const { el, r } of inView) {
    const c = (r.top + r.bottom) / 2;
    const d = Math.abs(c - y);
    if (d < bestD) {
      bestD = d;
      best = el;
    }
  }
  return best;
};

let mediaSectionRaf = 0;
const runMediaSectionExpansion = () => {
  const active = pickActiveMediaSection(mediaFeatureSections);
  for (const el of mediaFeatureSections) {
    const on = el === active;
    const was = el.classList.contains("is-media-expanded");
    el.classList.toggle("is-media-expanded", on);
    if (on && !was && el.classList.contains("how") && el.howMediaExpand) {
      el.howMediaExpand();
    }
    if (!on && was && el.classList.contains("how") && el.howMediaCollapse) {
      el.howMediaCollapse();
    }
  }
};

const onScrollForMediaSection = () => {
  if (mediaSectionRaf) {
    return;
  }
  mediaSectionRaf = requestAnimationFrame(() => {
    mediaSectionRaf = 0;
    runMediaSectionExpansion();
  });
};

if (mediaFeatureSections.length) {
  window.addEventListener("scroll", onScrollForMediaSection, { passive: true });
  window.addEventListener("resize", runMediaSectionExpansion, { passive: true });
  runMediaSectionExpansion();
}

/* ===== Offer: accordion aria-expanded for hover/focus ===== */
document.querySelectorAll(".offer-acc").forEach((acc) => {
  const setOpen = (open) => {
    acc.setAttribute("aria-expanded", String(open));
  };
  acc.addEventListener("mouseenter", () => setOpen(true));
  acc.addEventListener("mouseleave", () => setOpen(false));
  acc.addEventListener("focusin", () => setOpen(true));
  acc.addEventListener("focusout", () => setOpen(false));
});

/* ===== Join: «Другое» — показать поле источника ===== */
const joinForm = document.getElementById("join-form");
const joinSource = document.getElementById("join-source");
const joinOtherWrap = document.getElementById("join-other-wrap");
const joinOtherInput = document.getElementById("join-source-other");

if (joinForm && joinSource && joinOtherWrap && joinOtherInput) {
  const syncOtherField = () => {
    const isOther = joinSource.value === "other";
    joinOtherWrap.hidden = !isOther;
    if (isOther) {
      joinOtherInput.setAttribute("required", "");
      requestAnimationFrame(() => joinOtherInput.focus());
    } else {
      joinOtherInput.removeAttribute("required");
      joinOtherInput.value = "";
    }
  };

  joinSource.addEventListener("change", syncOtherField);
  syncOtherField();

  joinForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (joinSource.value === "other" && !joinOtherInput.value.trim()) {
      joinOtherInput.focus();
      return;
    }
    // сюда: отправка на бэкенд, Formspree, email-сервис и т.д.
  });
}
