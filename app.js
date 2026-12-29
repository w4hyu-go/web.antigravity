/* global LEGAL_PLATFORMS, RESOLUTIONS, DAYS_ID, SCHEDULE_DAYS, GENRE_LIST, DONGHUA_CATALOG */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    watchlist: "lianhua_watchlist_v1",
    reminders: "lianhua_reminders_v1",
    history: "lianhua_history_v1",
    quality: "lianhua_quality_v1",
    subMode: "lianhua_sub_mode_v1",
    subSize: "lianhua_sub_size_v1"
  };

  const PREVIEW_DURATION = 30; // detik pratinjau interaktif
  const SPEEDS = [0.75, 1, 1.25, 1.5];

  const loadJSON = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const saveJSON = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage quota errors
    }
  };

  const todayName = DAYS_ID[new Date().getDay()];
  const featuredItems = DONGHUA_CATALOG.filter((item) => item.featured);
  const maxWeeklyViews = Math.max(...DONGHUA_CATALOG.map((i) => i.weeklyViews));

  const state = {
    heroIndex: 0,
    heroTimer: null,
    heroPaused: false,
    genre: "Semua",
    platform: "Semua",
    type: "Semua",
    status: "Semua",
    sort: "popular",
    scheduleDay: todayName,
    drawerTab: "watchlist",
    watchlist: loadJSON(STORAGE_KEYS.watchlist, []),
    reminders: loadJSON(STORAGE_KEYS.reminders, []),
    history: loadJSON(STORAGE_KEYS.history, []),
    qualityId: (() => {
      const saved = loadJSON(STORAGE_KEYS.quality, "720p");
      return RESOLUTIONS.some((r) => r.id === saved) ? saved : "720p";
    })(),
    subMode: loadJSON(STORAGE_KEYS.subMode, "id"),
    subSize: loadJSON(STORAGE_KEYS.subSize, "md"),
    player: {
      open: false,
      item: null,
      episodeIndex: 0,
      playing: false,
      currentTime: 0,
      speedIndex: 1,
      lastFrameTs: 0,
      rafId: null,
      imageEl: null,
      particles: []
    }
  };

  // DOM helpers
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  const getCurrentResolution = () =>
    RESOLUTIONS.find((r) => r.id === state.qualityId) || RESOLUTIONS[2];

  const getById = (id) => DONGHUA_CATALOG.find((item) => item.id === id);

  const escapeHtml = (str) =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const formatTime = (sec) => {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  const showToast = (message) => {
    const wrap = $("#toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    wrap.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  };

  // Bookmark & Reminders
  const toggleWatchlist = (id) => {
    const item = getById(id);
    if (!item) return;
    const exists = state.watchlist.includes(id);
    state.watchlist = exists
      ? state.watchlist.filter((x) => x !== id)
      : [id, ...state.watchlist];
    saveJSON(STORAGE_KEYS.watchlist, state.watchlist);
    updateWatchlistCount();
    renderHero();
    renderCatalog();
    updatePlayerActionButtons();
    renderDrawer();
    showToast(
      exists
        ? `"${item.title}" dihapus dari Daftar Tonton.`
        : `"${item.title}" disimpan ke Daftar Tonton.`
    );
  };

  const toggleReminder = (id) => {
    const item = getById(id);
    if (!item) return;
    const exists = state.reminders.includes(id);
    state.reminders = exists
      ? state.reminders.filter((x) => x !== id)
      : [id, ...state.reminders];
    saveJSON(STORAGE_KEYS.reminders, state.reminders);
    renderSchedule();
    updatePlayerActionButtons();
    renderDrawer();
    showToast(
      exists
        ? `Pengingat untuk "${item.title}" dimatikan.`
        : `Pengingat aktif: ${item.scheduleDay}, ${item.scheduleTime}.`
    );
  };

  const updateWatchlistCount = () => {
    $("#watchlistCount").textContent = String(state.watchlist.length);
  };

  // Quality (strictly capped at 720p)
  const renderQualityControls = () => {
    const activeRes = getCurrentResolution();
    $("#globalQualityLabel").textContent = activeRes.label;
    $("#resMenuBtn").textContent = activeRes.id;
    $("#stageResBadge").textContent = `${activeRes.label} • ${activeRes.bitrate}`;

    const buildButtons = (container) => {
      container.innerHTML = RESOLUTIONS.map(
        (res) => `
          <button type="button" class="pop-option ${res.id === activeRes.id ? "active" : ""}" data-quality="${res.id}">
            <span>${res.label}</span>
            <small>${res.desc}</small>
          </button>
        `
      ).join("");
      container.querySelectorAll("[data-quality]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          setQuality(btn.dataset.quality);
          $("#globalQualityPopover").classList.remove("open");
          $("#resPopover").classList.remove("open");
        });
      });
    };

    buildButtons($("#globalQualityOptions"));
    buildButtons($("#playerResOptions"));

    const canvas = $("#previewCanvas");
    if (canvas) {
      canvas.width = activeRes.width;
      canvas.height = activeRes.height;
      canvas.style.filter = activeRes.blur ? `blur(${activeRes.blur}px)` : "none";
      if (state.player.open) drawPlayerFrame(0);
    }
  };

  const setQuality = (id) => {
    if (!RESOLUTIONS.some((r) => r.id === id)) return;
    state.qualityId = id;
    saveJSON(STORAGE_KEYS.quality, id);
    renderQualityControls();
    const res = getCurrentResolution();
    showToast(`Resolusi diatur ke ${res.label} (batas maksimal 720p HD).`);
  };

  // Hero Spotlight
  const renderHero = () => {
    const item = featuredItems[state.heroIndex];
    if (!item) return;

    const platform = LEGAL_PLATFORMS[item.platform];
    const saved = state.watchlist.includes(item.id);

    $("#heroBackdrop").style.backgroundImage = `url('${item.image}')`;
    $("#heroPlatformBadge").textContent = platform ? platform.badge : item.platform;
    $("#heroRankLabel").textContent = `#${item.trendingRank || 1} Sedang Ramai • ${item.weeklyViewsLabel}`;
    $("#heroHanzi").textContent = item.hanzi;
    $("#heroTitle").textContent = item.title;
    $("#heroStats").innerHTML = `
      <span class="stat-star">★ ${item.rating.toFixed(1)}</span>
      <span>${item.year}</span>
      <span>${item.season}</span>
      <span>${item.type}</span>
      <span>${item.latestEp}</span>
      <span>${item.scheduleDay}, ${item.scheduleTime}</span>
    `;
    $("#heroSynopsis").textContent = item.synopsis;
    $("#heroGenres").innerHTML = item.genres
      .map((g) => `<span class="genre-chip-static">${escapeHtml(g)}</span>`)
      .join("");
    $("#heroLegalLink").href = item.watchUrl;
    $("#heroLegalPlatformName").textContent = item.platform;

    const bmBtn = $("#heroBookmarkBtn");
    bmBtn.classList.toggle("saved", saved);
    $("#heroBookmarkLabel").textContent = saved ? "Tersimpan" : "Simpan";

    $("#heroThumbs").innerHTML = featuredItems
      .map(
        (f, idx) => `
          <button type="button" class="hero-thumb ${idx === state.heroIndex ? "active" : ""}" data-hero-idx="${idx}" role="tab" aria-selected="${idx === state.heroIndex}" aria-label="Tampilkan ${escapeHtml(f.title)}">
            <img src="${f.image}" alt="${escapeHtml(f.title)}" loading="eager" />
            <span>${escapeHtml(f.title)}</span>
          </button>
        `
      )
      .join("");

    $$("#heroThumbs [data-hero-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.heroIndex = Number(btn.dataset.heroIdx);
        renderHero();
        restartHeroTimer();
      });
    });
  };

  const stepHero = (delta) => {
    state.heroIndex = (state.heroIndex + delta + featuredItems.length) % featuredItems.length;
    renderHero();
  };

  const restartHeroTimer = () => {
    if (state.heroTimer) clearInterval(state.heroTimer);
    state.heroTimer = setInterval(() => {
      if (!state.heroPaused && !state.player.open) {
        stepHero(1);
      }
    }, 7000);
  };

  // Sedang Ramai Ditonton
  const renderTrending = () => {
    const trending = DONGHUA_CATALOG.filter((i) => i.trendingRank !== null).sort(
      (a, b) => a.trendingRank - b.trendingRank
    );

    $("#trendingTrack").innerHTML = trending
      .map((item) => {
        const pct = Math.round((item.weeklyViews / maxWeeklyViews) * 100);
        return `
          <article class="trend-card" data-open-id="${item.id}" tabindex="0" role="button" aria-label="Tonton ${escapeHtml(item.title)}">
            <div class="trend-thumb">
              <img src="${item.image}" alt="${escapeHtml(item.title)}" loading="lazy" />
              <span class="trend-rank-num">${item.trendingRank}</span>
            </div>
            <div class="trend-body">
              <div>
                <div class="trend-top-row">
                  <span class="mini-badge mini-badge-sub">${escapeHtml(item.platform)}</span>
                  <span class="trend-delta">${escapeHtml(item.trendDelta || "Ramai")}</span>
                </div>
                <h3 class="trend-title">${escapeHtml(item.title)}</h3>
                <div class="trend-meta">★ ${item.rating.toFixed(1)} • ${escapeHtml(item.latestEp)} • Sub ID</div>
              </div>
              <div class="trend-views-row">
                <div class="trend-views-label">
                  <span>${escapeHtml(item.weeklyViewsLabel)}</span>
                  <span>720p</span>
                </div>
                <div class="popularity-bar"><span style="width:${pct}%"></span></div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    $$("#trendingTrack [data-open-id]").forEach((el) => {
      el.addEventListener("click", () => openPlayer(el.dataset.openId));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openPlayer(el.dataset.openId);
        }
      });
    });
  };

  // Continue Watching
  const renderContinueWatching = () => {
    const section = $("#continueSection");
    if (!state.history.length) {
      section.hidden = true;
      return;
    }
    section.hidden = false;
    $("#continueGrid").innerHTML = state.history
      .slice(0, 4)
      .map((entry) => {
        const item = getById(entry.id);
        if (!item) return "";
        const pct = Math.min(100, Math.round((entry.time / PREVIEW_DURATION) * 100));
        return `
          <div class="continue-card" data-resume-id="${item.id}" data-resume-ep="${entry.epIndex}" data-resume-time="${entry.time}">
            <img src="${item.image}" alt="${escapeHtml(item.title)}" loading="lazy" />
            <div class="continue-info">
              <h4>${escapeHtml(item.title)}</h4>
              <p>Ep. ${escapeHtml(entry.epNum)} • ${formatTime(entry.time)} / ${formatTime(PREVIEW_DURATION)}</p>
              <div class="popularity-bar"><span style="width:${pct}%"></span></div>
            </div>
          </div>
        `;
      })
      .join("");

    $$("#continueGrid [data-resume-id]").forEach((card) => {
      card.addEventListener("click", () => {
        openPlayer(
          card.dataset.resumeId,
          Number(card.dataset.resumeEp) || 0,
          Number(card.dataset.resumeTime) || 0
        );
      });
    });
  };

  const recordHistory = (item, epIndex, time) => {
    const ep = item.episodeList[epIndex] || item.episodeList[0];
    const filtered = state.history.filter((h) => h.id !== item.id);
    state.history = [
      { id: item.id, epIndex, epNum: ep ? ep.num : 1, time: Math.min(PREVIEW_DURATION, time), updatedAt: Date.now() },
      ...filtered
    ].slice(0, 6);
    saveJSON(STORAGE_KEYS.history, state.history);
    renderContinueWatching();
  };

  // Genre Bar & Catalog
  const renderGenreBar = () => {
    $("#genreBar").innerHTML = GENRE_LIST.map(
      (g) => `
        <button type="button" class="genre-pill ${g === state.genre ? "active" : ""}" data-genre="${escapeHtml(g)}" role="tab" aria-selected="${g === state.genre}">
          ${escapeHtml(g)}
        </button>
      `
    ).join("");

    $$("#genreBar [data-genre]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.genre = btn.dataset.genre;
        renderGenreBar();
        renderCatalog();
      });
    });
  };

  const getFilteredCatalog = () => {
    let list = DONGHUA_CATALOG.slice();
    if (state.genre !== "Semua") {
      list = list.filter((i) => i.genres.includes(state.genre));
    }
    if (state.platform !== "Semua") {
      list = list.filter((i) => i.platform === state.platform);
    }
    if (state.type !== "Semua") {
      list = list.filter((i) => i.type === state.type);
    }
    if (state.status !== "Semua") {
      list = list.filter((i) => i.status === state.status);
    }

    switch (state.sort) {
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        list.sort((a, b) => b.year - a.year || b.weeklyViews - a.weeklyViews);
        break;
      case "title":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        list.sort((a, b) => b.weeklyViews - a.weeklyViews);
    }
    return list;
  };

  const renderCatalog = () => {
    const list = getFilteredCatalog();
    $("#catalogCounter").textContent = `${list.length} judul tersedia`;

    const grid = $("#catalogGrid");
    const empty = $("#catalogEmpty");

    if (!list.length) {
      grid.innerHTML = "";
      empty.hidden = false;
      const emptyTitle = empty.querySelector("h3");
      const emptyText = empty.querySelector("p");
      if (state.platform === "iQIYI" && state.genre === "Semua") {
        emptyTitle.textContent = "Jelajahi Katalog Donghua Resmi iQIYI";
        emptyText.innerHTML =
          'Katalog pratinjau lokal belum memuat poster iQIYI. Kamu tetap bisa langsung menonton judul legal seperti <em>Against the Gods</em> dan <em>The Great Ruler</em> di <a href="https://www.iq.com/?lang=id_id" target="_blank" rel="noopener noreferrer" style="color:var(--jade);text-decoration:underline;">situs resmi iQIYI</a>.';
      } else {
        emptyTitle.textContent = "Tidak ada donghua yang cocok";
        emptyText.textContent = "Coba ganti kombinasi genre, platform legal, atau kata kunci pencarian kamu.";
      }
      return;
    }

    empty.hidden = true;
    grid.innerHTML = list
      .map((item) => {
        const saved = state.watchlist.includes(item.id);
        return `
          <article class="donghua-card">
            <div class="card-poster" data-open-id="${item.id}">
              <img src="${item.image}" alt="${escapeHtml(item.title)}" loading="lazy" />
              <div class="poster-badges-top">
                <span class="mini-badge mini-badge-sub">Sub ID</span>
                <span class="mini-badge mini-badge-res">720p</span>
              </div>
              <div class="poster-play-overlay" aria-hidden="true">
                <div class="poster-play-circle">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                    <polygon points="7,4 21,12 7,20"></polygon>
                  </svg>
                </div>
              </div>
              <div class="poster-bottom">
                <span class="poster-rating">★ ${item.rating.toFixed(1)}</span>
                <span>${escapeHtml(item.latestEp)}</span>
              </div>
            </div>
            <div class="card-body">
              <h3 class="card-title" data-open-id="${item.id}">${escapeHtml(item.title)}</h3>
              <div class="card-sub">${escapeHtml(item.altTitle)} • ${escapeHtml(item.type)} • ${item.year}</div>
              <div class="card-genres">
                ${item.genres
                  .slice(0, 3)
                  .map((g) => `<span>${escapeHtml(g)}</span>`)
                  .join("")}
              </div>
              <div class="card-footer">
                <a href="${item.watchUrl}" target="_blank" rel="noopener noreferrer" class="card-platform" title="Buka di ${escapeHtml(item.platform)} (Legal)">
                  ${escapeHtml(item.platform)} Legal ↗
                </a>
                <button type="button" class="bookmark-mini ${saved ? "saved" : ""}" data-bookmark-id="${item.id}" aria-label="${saved ? "Hapus dari daftar" : "Simpan ke daftar"}">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="${saved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                  </svg>
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    $$("#catalogGrid [data-open-id]").forEach((el) => {
      el.addEventListener("click", () => openPlayer(el.dataset.openId));
    });
    $$("#catalogGrid [data-bookmark-id]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleWatchlist(btn.dataset.bookmarkId);
      });
    });
  };

  const resetFilters = () => {
    state.genre = "Semua";
    state.platform = "Semua";
    state.type = "Semua";
    state.status = "Semua";
    state.sort = "popular";
    $("#platformFilter").value = "Semua";
    $("#typeFilter").value = "Semua";
    $("#statusFilter").value = "Semua";
    $("#sortFilter").value = "popular";
    renderGenreBar();
    renderCatalog();
  };

  // Jadwal Tayang
  const renderSchedule = () => {
    $("#todayLabel").textContent = `Hari ini: ${todayName} (WIB)`;

    const tabs = ["Semua", ...SCHEDULE_DAYS];
    $("#scheduleTabs").innerHTML = tabs
      .map((day) => {
        const isToday = day === todayName;
        return `
          <button type="button" class="day-tab ${state.scheduleDay === day ? "active" : ""}" data-day="${day}" role="tab" aria-selected="${state.scheduleDay === day}">
            ${day === "Semua" ? "Semua Hari" : day}
            ${isToday ? '<span class="day-today-dot">Hari Ini</span>' : ""}
          </button>
        `;
      })
      .join("");

    $$("#scheduleTabs [data-day]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.scheduleDay = btn.dataset.day;
        renderSchedule();
      });
    });

    const items =
      state.scheduleDay === "Semua"
        ? DONGHUA_CATALOG.slice().sort(
            (a, b) =>
              SCHEDULE_DAYS.indexOf(a.scheduleDay) - SCHEDULE_DAYS.indexOf(b.scheduleDay) ||
              a.scheduleTime.localeCompare(b.scheduleTime)
          )
        : DONGHUA_CATALOG.filter((i) => i.scheduleDay === state.scheduleDay).sort((a, b) =>
            a.scheduleTime.localeCompare(b.scheduleTime)
          );

    $("#scheduleGrid").innerHTML = items.length
      ? items
          .map((item) => {
            const reminded = state.reminders.includes(item.id);
            return `
              <article class="schedule-card">
                <img src="${item.image}" alt="${escapeHtml(item.title)}" loading="lazy" data-open-id="${item.id}" />
                <div class="schedule-info">
                  <div class="schedule-time-row">
                    <span class="schedule-time">${escapeHtml(item.scheduleTime)}</span>
                    <span class="schedule-day-tag">• ${escapeHtml(item.scheduleDay)}</span>
                  </div>
                  <h4 data-open-id="${item.id}">${escapeHtml(item.title)}</h4>
                  <div class="schedule-meta">${escapeHtml(item.latestEp)} • ${escapeHtml(item.platform)} • Sub ID • 720p</div>
                  <div class="schedule-actions">
                    <button type="button" class="btn btn-primary btn-sm" data-open-id="${item.id}">Tonton</button>
                    <button type="button" class="remind-btn ${reminded ? "active" : ""}" data-remind-id="${item.id}">
                      ${reminded ? "✓ Pengingat Aktif" : "Ingatkan"}
                    </button>
                  </div>
                </div>
              </article>
            `;
          })
          .join("")
      : `<div class="empty-state"><p>Belum ada jadwal rilis donghua pada hari ${escapeHtml(state.scheduleDay)}.</p></div>`;

    $$("#scheduleGrid [data-open-id]").forEach((el) => {
      el.addEventListener("click", () => openPlayer(el.dataset.openId));
    });
    $$("#scheduleGrid [data-remind-id]").forEach((btn) => {
      btn.addEventListener("click", () => toggleReminder(btn.dataset.remindId));
    });
  };

  // Legal Platform Directory
  const renderLegalDirectory = () => {
    const entries = Object.values(LEGAL_PLATFORMS);
    $("#legalGrid").innerHTML = entries
      .map((p) => {
        const count = DONGHUA_CATALOG.filter((d) => d.platform === p.name).length;
        return `
          <div class="legal-card">
            <div class="legal-card-top">
              <span class="tag tag-legal">${escapeHtml(p.badge)}</span>
              <span class="card-sub">${count > 0 ? `${count} judul` : "Katalog penuh ↗"}</span>
            </div>
            <h3>${escapeHtml(p.name)}</h3>
            <p>${escapeHtml(p.note)}</p>
            <div class="legal-links">
              <a href="${p.homeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Situs Resmi ↗</a>
              <a href="${p.youtubeUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">YouTube ↗</a>
            </div>
          </div>
        `;
      })
      .join("");
  };

  // Drawer (Watchlist & Reminders)
  const renderDrawer = () => {
    const body = $("#drawerBody");
    const ids = state.drawerTab === "watchlist" ? state.watchlist : state.reminders;
    if (!ids.length) {
      body.innerHTML = `<div class="empty-state"><p>${
        state.drawerTab === "watchlist"
          ? "Daftar tontonmu masih kosong. Klik ikon simpan pada donghua favoritmu."
          : "Belum ada pengingat jadwal tayang aktif. Aktifkan di bagian Jadwal Tayang."
      }</p></div>`;
      return;
    }

    body.innerHTML = ids
      .map((id) => {
        const item = getById(id);
        if (!item) return "";
        return `
          <div class="drawer-item">
            <img src="${item.image}" alt="${escapeHtml(item.title)}" data-open-id="${item.id}" />
            <div class="drawer-item-info">
              <h4 data-open-id="${item.id}">${escapeHtml(item.title)}</h4>
              <p>${escapeHtml(item.platform)} • ${escapeHtml(item.scheduleDay)}, ${escapeHtml(item.scheduleTime)}</p>
            </div>
            <button type="button" class="icon-btn" data-remove-drawer="${item.id}" aria-label="Hapus">×</button>
          </div>
        `;
      })
      .join("");

    body.querySelectorAll("[data-open-id]").forEach((el) => {
      el.addEventListener("click", () => {
        closeDrawer();
        openPlayer(el.dataset.openId);
      });
    });
    body.querySelectorAll("[data-remove-drawer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.drawerTab === "watchlist") {
          toggleWatchlist(btn.dataset.removeDrawer);
        } else {
          toggleReminder(btn.dataset.removeDrawer);
        }
      });
    });
  };

  const openDrawer = () => {
    renderDrawer();
    $("#watchlistDrawer").classList.add("open");
    $("#watchlistDrawer").setAttribute("aria-hidden", "false");
  };

  const closeDrawer = () => {
    $("#watchlistDrawer").classList.remove("open");
    $("#watchlistDrawer").setAttribute("aria-hidden", "true");
  };

  // Search Modal
  const openSearch = () => {
    $("#searchModal").classList.add("open");
    $("#searchModal").setAttribute("aria-hidden", "false");
    renderSearchResults($("#searchInput").value);
    setTimeout(() => $("#searchInput").focus(), 40);
  };

  const closeSearch = () => {
    $("#searchModal").classList.remove("open");
    $("#searchModal").setAttribute("aria-hidden", "true");
  };

  const renderSearchResults = (query) => {
    const q = query.trim().toLowerCase();
    const list = q
      ? DONGHUA_CATALOG.filter((item) =>
          [item.title, item.altTitle, item.hanzi, item.studio, item.platform, ...item.genres]
            .join(" ")
            .toLowerCase()
            .includes(q)
        )
      : DONGHUA_CATALOG.slice(0, 6);

    $("#searchResults").innerHTML = list.length
      ? list
          .map(
            (item) => `
              <button type="button" class="search-item" data-search-open="${item.id}">
                <img src="${item.image}" alt="${escapeHtml(item.title)}" />
                <div>
                  <strong>${escapeHtml(item.title)}</strong>
                  <span>${escapeHtml(item.platform)} • ${escapeHtml(item.genres.slice(0, 3).join(", "))} • ★ ${item.rating.toFixed(1)}</span>
                </div>
              </button>
            `
          )
          .join("")
      : `<div class="empty-state"><p>Tidak ditemukan hasil untuk "${escapeHtml(query)}".</p></div>`;

    $$("#searchResults [data-search-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeSearch();
        openPlayer(btn.dataset.searchOpen);
      });
    });
  };

  // Player Canvas & Subtitles
  const initParticles = (color) => {
    state.player.particles = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.2 + Math.random() * 2.8,
      vx: (Math.random() - 0.5) * 0.012,
      vy: -0.015 - Math.random() * 0.025,
      alpha: 0.25 + Math.random() * 0.55,
      color
    }));
  };

  const drawPlayerFrame = (dt) => {
    const canvas = $("#previewCanvas");
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const p = state.player;
    const progress = p.currentTime / PREVIEW_DURATION;

    ctx.fillStyle = "#080a0f";
    ctx.fillRect(0, 0, w, h);

    if (p.imageEl && p.imageEl.complete && p.imageEl.naturalWidth > 0) {
      const img = p.imageEl;
      const scaleBase = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const kenBurns = 1.04 + progress * 0.14;
      const drawW = img.naturalWidth * scaleBase * kenBurns;
      const drawH = img.naturalHeight * scaleBase * kenBurns;
      const offsetX = (w - drawW) * (0.5 + Math.sin(progress * Math.PI * 2) * 0.06);
      const offsetY = (h - drawH) * 0.35;
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    }

    // Subtle atmospheric lighting overlay
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(8, 10, 15, 0.42)");
    grad.addColorStop(0.55, "rgba(8, 10, 15, 0.12)");
    grad.addColorStop(1, "rgba(8, 10, 15, 0.78)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Floating embers / petals
    p.particles.forEach((pt) => {
      if (p.playing) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.y < -0.05) {
          pt.y = 1.05;
          pt.x = Math.random();
        }
        if (pt.x < -0.05) pt.x = 1.05;
        if (pt.x > 1.05) pt.x = -0.05;
      }
      ctx.beginPath();
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = pt.alpha;
      ctx.arc(pt.x * w, pt.y * h, pt.r * (w / 640), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Subtle episode title watermark at start
    if (p.item && p.currentTime < 4.5) {
      const fade = p.currentTime < 3.5 ? 1 : Math.max(0, 1 - (p.currentTime - 3.5));
      const ep = p.item.episodeList[p.episodeIndex];
      ctx.save();
      ctx.globalAlpha = fade * 0.92;
      ctx.fillStyle = "#fff";
      ctx.font = `700 ${Math.round(h * 0.045)}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(`Ep. ${ep ? ep.num : 1} — ${ep ? ep.title : p.item.title}`, Math.round(w * 0.045), Math.round(h * 0.19));
      ctx.restore();
    }
  };

  const updateSubtitleDisplay = () => {
    const p = state.player;
    const subIdEl = $("#subtitleId");
    const subPyEl = $("#subtitlePinyin");
    const stageBadge = $("#stageSubBadge");
    const subBtn = $("#subMenuBtn");

    subIdEl.className = `subtitle-text sub-size-${state.subSize}`;

    if (state.subMode === "off" || !p.item) {
      subIdEl.textContent = "";
      subPyEl.textContent = "";
      stageBadge.textContent = "SUB OFF";
      subBtn.classList.remove("active");
      return;
    }

    const cue = p.item.subtitles.find((c) => p.currentTime >= c.start && p.currentTime < c.end) ||
      p.item.subtitles[p.item.subtitles.length - 1];
    subIdEl.textContent = cue ? cue.id : "";
    subPyEl.textContent = state.subMode === "dual" && cue ? cue.py : "";
    stageBadge.textContent = state.subMode === "dual" ? "SUB ID + PINYIN" : "SUB ID";
    subBtn.classList.add("active");
  };

  const syncPlayerUI = () => {
    const p = state.player;
    const pct = Math.min(100, (p.currentTime / PREVIEW_DURATION) * 100);
    $("#progressFill").style.width = `${pct}%`;
    $("#progressWrap").setAttribute("aria-valuenow", String(Math.floor(p.currentTime)));
    $("#currentTimeLabel").textContent = formatTime(p.currentTime);
    $("#durationLabel").textContent = formatTime(PREVIEW_DURATION);
    $("#playIcon").style.display = p.playing ? "none" : "block";
    $("#pauseIcon").style.display = p.playing ? "block" : "none";
    $("#playIcon").hidden = p.playing;
    $("#pauseIcon").hidden = !p.playing;
    $("#stageBigPlay").classList.toggle("hidden", p.playing);
    updateSubtitleDisplay();
  };

  const playerLoop = (ts) => {
    const p = state.player;
    if (!p.open) return;
    if (!p.lastFrameTs) p.lastFrameTs = ts;
    const dt = Math.min(0.1, (ts - p.lastFrameTs) / 1000);
    p.lastFrameTs = ts;

    if (p.playing) {
      p.currentTime += dt * SPEEDS[p.speedIndex];
      if (p.currentTime >= PREVIEW_DURATION) {
        p.currentTime = PREVIEW_DURATION;
        p.playing = false;
        showToast("Pratinjau selesai. Lanjutkan episode penuh di platform legal!");
      }
      if (p.item && Math.floor(p.currentTime) % 3 === 0) {
        recordHistory(p.item, p.episodeIndex, p.currentTime);
      }
    }

    drawPlayerFrame(dt);
    syncPlayerUI();
    p.rafId = requestAnimationFrame(playerLoop);
  };

  const updatePlayerActionButtons = () => {
    const item = state.player.item;
    if (!item) return;
    const saved = state.watchlist.includes(item.id);
    const reminded = state.reminders.includes(item.id);
    const bm = $("#playerBookmarkBtn");
    bm.textContent = saved ? "✓ Tersimpan" : "Simpan ke Daftar";
    bm.classList.toggle("saved", saved);

    const rm = $("#playerRemindBtn");
    rm.textContent = reminded ? "✓ Pengingat Aktif" : "Ingatkan Jadwal";
    rm.classList.toggle("saved", reminded);
  };

  const renderEpisodeList = () => {
    const p = state.player;
    if (!p.item) return;
    $("#episodeCountLabel").textContent = `${p.item.episodeList.length} ep pratinjau`;
    $("#episodeList").innerHTML = p.item.episodeList
      .map(
        (ep, idx) => `
          <button type="button" class="episode-item ${idx === p.episodeIndex ? "active" : ""}" data-ep-idx="${idx}">
            <div>
              <strong>Episode ${ep.num}</strong>
              <small>${escapeHtml(ep.title)}</small>
            </div>
            <small>${escapeHtml(ep.duration)}</small>
          </button>
        `
      )
      .join("");

    $$("#episodeList [data-ep-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        p.episodeIndex = Number(btn.dataset.epIdx);
        p.currentTime = 0;
        p.playing = true;
        renderEpisodeList();
        recordHistory(p.item, p.episodeIndex, 0);
        syncPlayerUI();
      });
    });
  };

  const openPlayer = (id, epIndex = 0, startTime = 0) => {
    const item = getById(id);
    if (!item) return;
    const p = state.player;
    p.open = true;
    p.item = item;
    p.episodeIndex = Math.min(epIndex, item.episodeList.length - 1);
    p.currentTime = Math.min(startTime, PREVIEW_DURATION - 0.5);
    p.playing = true;
    p.lastFrameTs = 0;

    const img = new Image();
    img.src = item.image;
    p.imageEl = img;
    initParticles(item.accent || "#eab95c");

    $("#playerPlatformBadge").textContent = LEGAL_PLATFORMS[item.platform]?.badge || item.platform;
    $("#playerPlatformText").textContent = item.platform;
    $("#playerStatusBadge").textContent = item.status;
    $("#playerTitle").textContent = item.title;
    $("#playerAltTitle").textContent = `${item.altTitle} • ${item.hanzi}`;
    $("#playerRating").textContent = `★ ${item.rating.toFixed(1)}`;
    $("#playerStudio").textContent = item.studio;
    $("#playerSchedule").textContent = `${item.scheduleDay}, ${item.scheduleTime}`;
    $("#playerSynopsis").textContent = item.synopsis;
    $("#playerGenres").innerHTML = item.genres
      .map((g) => `<span class="genre-chip-static">${escapeHtml(g)}</span>`)
      .join("");
    $("#playerOfficialLink").href = item.watchUrl;

    renderQualityControls();
    renderEpisodeList();
    updatePlayerActionButtons();
    syncSubtitlePopoverUI();
    recordHistory(item, p.episodeIndex, p.currentTime);

    $("#playerModal").classList.add("open");
    $("#playerModal").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    if (p.rafId) cancelAnimationFrame(p.rafId);
    p.rafId = requestAnimationFrame(playerLoop);
  };

  const closePlayer = () => {
    const p = state.player;
    if (p.item) {
      recordHistory(p.item, p.episodeIndex, p.currentTime);
    }
    p.open = false;
    p.playing = false;
    if (p.rafId) cancelAnimationFrame(p.rafId);
    $("#playerModal").classList.remove("open");
    $("#playerModal").setAttribute("aria-hidden", "true");
    $("#subPopover").classList.remove("open");
    $("#resPopover").classList.remove("open");
    document.body.style.overflow = "";
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  };

  const syncSubtitlePopoverUI = () => {
    $$("#subPopover [data-sub]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.sub === state.subMode);
    });
    $$("#subPopover [data-size]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.size === state.subSize);
    });
    updateSubtitleDisplay();
  };

  const togglePlayPause = () => {
    const p = state.player;
    if (p.currentTime >= PREVIEW_DURATION) {
      p.currentTime = 0;
    }
    p.playing = !p.playing;
    syncPlayerUI();
  };

  // Bind global events
  const bindEvents = () => {
    window.addEventListener("scroll", () => {
      $("#siteHeader").classList.toggle("scrolled", window.scrollY > 36);
      const sections = ["beranda", "ramai", "katalog", "jadwal", "legal"];
      let current = "beranda";
      sections.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 160) current = id;
      });
      $$(".nav-link").forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === `#${current}`);
      });
    });

    // Hero
    const heroEl = $("#beranda");
    heroEl.addEventListener("mouseenter", () => (state.heroPaused = true));
    heroEl.addEventListener("mouseleave", () => (state.heroPaused = false));
    $("#heroPrevBtn").addEventListener("click", () => {
      stepHero(-1);
      restartHeroTimer();
    });
    $("#heroNextBtn").addEventListener("click", () => {
      stepHero(1);
      restartHeroTimer();
    });
    $("#heroWatchBtn").addEventListener("click", () => {
      const item = featuredItems[state.heroIndex];
      if (item) openPlayer(item.id);
    });
    $("#heroBookmarkBtn").addEventListener("click", () => {
      const item = featuredItems[state.heroIndex];
      if (item) toggleWatchlist(item.id);
    });

    // Quality navbar popover
    $("#globalQualityBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      $("#globalQualityPopover").classList.toggle("open");
    });

    // Mobile nav
    $("#mobileMenuBtn").addEventListener("click", () => {
      $("#mobileNav").classList.toggle("open");
    });
    $$(".mobile-nav-link").forEach((a) =>
      a.addEventListener("click", () => $("#mobileNav").classList.remove("open"))
    );

    // Filters
    $("#platformFilter").addEventListener("change", (e) => {
      state.platform = e.target.value;
      renderCatalog();
    });
    $("#typeFilter").addEventListener("change", (e) => {
      state.type = e.target.value;
      renderCatalog();
    });
    $("#statusFilter").addEventListener("change", (e) => {
      state.status = e.target.value;
      renderCatalog();
    });
    $("#sortFilter").addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderCatalog();
    });
    $("#resetFiltersBtn").addEventListener("click", resetFilters);
    $("#emptyResetBtn").addEventListener("click", resetFilters);

    // History clear
    $("#clearHistoryBtn").addEventListener("click", () => {
      state.history = [];
      saveJSON(STORAGE_KEYS.history, []);
      renderContinueWatching();
      showToast("Riwayat menonton dibersihkan.");
    });

    // Search
    $("#openSearchBtn").addEventListener("click", openSearch);
    $("#closeSearchBtn").addEventListener("click", closeSearch);
    $("#searchInput").addEventListener("input", (e) => renderSearchResults(e.target.value));
    $("#searchModal").addEventListener("click", (e) => {
      if (e.target === $("#searchModal")) closeSearch();
    });

    // Drawer
    $("#openDrawerBtn").addEventListener("click", openDrawer);
    $("#closeDrawerBtn").addEventListener("click", closeDrawer);
    $("#watchlistDrawer").addEventListener("click", (e) => {
      if (e.target === $("#watchlistDrawer")) closeDrawer();
    });
    $$(".drawer-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.drawerTab = tab.dataset.drawerTab;
        $$(".drawer-tab").forEach((t) => t.classList.toggle("active", t === tab));
        renderDrawer();
      });
    });

    // Player Controls
    $("#closePlayerBtn").addEventListener("click", closePlayer);
    $("#playerModal").addEventListener("click", (e) => {
      if (e.target === $("#playerModal")) closePlayer();
    });
    $("#playPauseBtn").addEventListener("click", togglePlayPause);
    $("#stageBigPlay").addEventListener("click", togglePlayPause);
    $("#previewCanvas").addEventListener("click", togglePlayPause);
    $("#rewindBtn").addEventListener("click", () => {
      state.player.currentTime = Math.max(0, state.player.currentTime - 5);
      syncPlayerUI();
    });
    $("#forwardBtn").addEventListener("click", () => {
      state.player.currentTime = Math.min(PREVIEW_DURATION, state.player.currentTime + 5);
      syncPlayerUI();
    });
    $("#speedBtn").addEventListener("click", () => {
      state.player.speedIndex = (state.player.speedIndex + 1) % SPEEDS.length;
      $("#speedBtn").textContent = `${SPEEDS[state.player.speedIndex]}x`;
    });
    $("#fullscreenBtn").addEventListener("click", () => {
      const stage = $("#videoStage");
      if (!document.fullscreenElement) {
        stage.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    // Progress scrubbing
    $("#progressWrap").addEventListener("click", (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      state.player.currentTime = ratio * PREVIEW_DURATION;
      syncPlayerUI();
    });

    // Player Popovers
    $("#subMenuBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      $("#resPopover").classList.remove("open");
      $("#subPopover").classList.toggle("open");
    });
    $("#resMenuBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      $("#subPopover").classList.remove("open");
      $("#resPopover").classList.toggle("open");
    });

    $$("#subPopover [data-sub]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        state.subMode = btn.dataset.sub;
        saveJSON(STORAGE_KEYS.subMode, state.subMode);
        syncSubtitlePopoverUI();
      });
    });

    $$("#subPopover [data-size]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        state.subSize = btn.dataset.size;
        saveJSON(STORAGE_KEYS.subSize, state.subSize);
        syncSubtitlePopoverUI();
      });
    });

    $("#playerBookmarkBtn").addEventListener("click", () => {
      if (state.player.item) toggleWatchlist(state.player.item.id);
    });
    $("#playerRemindBtn").addEventListener("click", () => {
      if (state.player.item) toggleReminder(state.player.item.id);
    });

    // Close popovers on outside click
    document.addEventListener("click", () => {
      $("#globalQualityPopover").classList.remove("open");
      $("#subPopover").classList.remove("open");
      $("#resPopover").classList.remove("open");
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
        return;
      }
      if (e.key === "Escape") {
        if ($("#playerModal").classList.contains("open")) closePlayer();
        else if ($("#searchModal").classList.contains("open")) closeSearch();
        else if ($("#watchlistDrawer").classList.contains("open")) closeDrawer();
        return;
      }
      if (!state.player.open) return;
      if (e.key === " ") {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === "ArrowLeft") {
        state.player.currentTime = Math.max(0, state.player.currentTime - 5);
        syncPlayerUI();
      } else if (e.key === "ArrowRight") {
        state.player.currentTime = Math.min(PREVIEW_DURATION, state.player.currentTime + 5);
        syncPlayerUI();
      } else if (e.key.toLowerCase() === "c") {
        const order = ["id", "dual", "off"];
        state.subMode = order[(order.indexOf(state.subMode) + 1) % order.length];
        saveJSON(STORAGE_KEYS.subMode, state.subMode);
        syncSubtitlePopoverUI();
      } else if (e.key.toLowerCase() === "f") {
        $("#fullscreenBtn").click();
      }
    });
  };

  // Init
  const init = () => {
    updateWatchlistCount();
    renderQualityControls();
    renderHero();
    restartHeroTimer();
    renderTrending();
    renderContinueWatching();
    renderGenreBar();
    renderCatalog();
    renderSchedule();
    renderLegalDirectory();
    bindEvents();
  };

  init();
})();
