document.addEventListener("DOMContentLoaded", () => {
  // Futuristic Button Click Animation (Luminous Ripple + Tactile Spring Pop)
  const interactiveSelector = ".btn, .fs-arrow, .fs-tab, .fs-play-toggle, .filter-btn, .nav-list a, .btn-delete-row";

  const triggerButtonEffect = (el, clientX, clientY) => {
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;
    const x = typeof clientX === "number" && clientX > 0 ? clientX - rect.left : rect.width / 2;
    const y = typeof clientY === "number" && clientY > 0 ? clientY - rect.top : rect.height / 2;

    const ripple = document.createElement("span");
    ripple.className = "btn-ripple";
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    el.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });

    el.classList.remove("is-clicked");
    void el.offsetWidth;
    el.classList.add("is-clicked");
    window.setTimeout(() => el.classList.remove("is-clicked"), 420);
  };

  document.addEventListener("click", (event) => {
    const target = event.target.closest(interactiveSelector);
    if (!target) return;

    triggerButtonEffect(target, event.clientX, event.clientY);

    // For normal link buttons, briefly show the click animation before navigating
    if (
      target.tagName === "A" &&
      target.classList.contains("btn") &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey &&
      target.target !== "_blank"
    ) {
      const href = target.getAttribute("href");
      if (href && !href.startsWith("#") && !href.startsWith("tel:") && !href.startsWith("mailto:")) {
        event.preventDefault();
        window.setTimeout(() => {
          window.location.href = href;
        }, 190);
      }
    }
  });

  // Header scroll state (transparent over full-screen hero -> solid white on scroll)
  const siteHeader = document.querySelector(".site-header");
  if (siteHeader && !siteHeader.classList.contains("solid-header")) {
    const onScroll = () => {
      siteHeader.classList.toggle("scrolled", window.scrollY > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Mobile navigation toggle
  const menuToggle = document.getElementById("menuToggle");
  const navList = document.getElementById("navList");

  if (menuToggle && navList) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navList.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navList.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navList.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Full-Screen Cinematic Photo Slider (index.html)
  const fsSlider = document.getElementById("fullscreenSlider");
  if (fsSlider) {
    const slides = Array.from(fsSlider.querySelectorAll(".fs-slide"));
    const tabs = Array.from(fsSlider.querySelectorAll(".fs-tab"));
    const prevBtn = fsSlider.querySelector("[data-fs-prev]");
    const nextBtn = fsSlider.querySelector("[data-fs-next]");
    const playBtn = document.getElementById("fsPlayToggle");

    let activeIdx = 0;
    let isPlaying = true;
    let timer = null;
    let touchStartX = 0;
    const total = slides.length;

    const showSlide = (idx) => {
      activeIdx = (idx + total) % total;
      slides.forEach((slide, i) => {
        const active = i === activeIdx;
        slide.classList.toggle("active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      tabs.forEach((tab, i) => {
        const active = i === activeIdx;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", String(active));
      });
    };

    const startAuto = () => {
      if (timer) window.clearInterval(timer);
      if (!isPlaying) return;
      timer = window.setInterval(() => showSlide(activeIdx + 1), 5500);
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        showSlide(activeIdx - 1);
        startAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        showSlide(activeIdx + 1);
        startAuto();
      });
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => {
        showSlide(i);
        startAuto();
      });
    });

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        isPlaying = !isPlaying;
        playBtn.textContent = isPlaying ? "❚❚" : "▶";
        playBtn.setAttribute("aria-label", isPlaying ? "자동 전환 일시정지" : "자동 전환 재생");
        if (isPlaying) {
          startAuto();
        } else if (timer) {
          window.clearInterval(timer);
          timer = null;
        }
      });
    }

    fsSlider.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        showSlide(activeIdx - 1);
        startAuto();
      } else if (e.key === "ArrowRight") {
        showSlide(activeIdx + 1);
        startAuto();
      }
    });

    fsSlider.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );

    fsSlider.addEventListener(
      "touchend",
      (e) => {
        const diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 45) {
          showSlide(diff > 0 ? activeIdx + 1 : activeIdx - 1);
          startAuto();
        }
      },
      { passive: true }
    );

    showSlide(0);
    startAuto();
  }

  // Shared Supabase client helper (only active when supabase-config.js is filled)
  const getSupabaseConfig = () => {
    const cfg = window.VALUEUP_SUPABASE_CONFIG || {};
    return {
      url: String(cfg.url || "").trim(),
      key: String(cfg.publishableKey || "").trim(),
      bucket: String(cfg.galleryBucket || "gallery-images").trim() || "gallery-images",
    };
  };

  let cachedSupabase = null;
  const getSupabaseClient = () => {
    if (cachedSupabase) return cachedSupabase;
    const { url, key } = getSupabaseConfig();
    if (!url || !key || !window.supabase || typeof window.supabase.createClient !== "function") {
      return null;
    }
    cachedSupabase = window.supabase.createClient(url, key);
    return cachedSupabase;
  };

  // Dynamic News & Education Field Gallery Loader (Supabase -> fallback to news-gallery.json)
  const newsListEl = document.getElementById("newsList");
  const galleryThumbsEl = document.getElementById("galleryThumbs");

  const renderNewsList = (items) => {
    if (!newsListEl || !Array.isArray(items) || !items.length) return;
    newsListEl.innerHTML = "";
    items.forEach((item) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = item.link || "cases.html";

      const span = document.createElement("span");
      const titleText = String(item.title || "").trim();
      span.textContent = titleText.startsWith("-") ? titleText : `- ${titleText}`;

      const time = document.createElement("time");
      time.textContent = item.published_date || item.date || "";

      a.appendChild(span);
      a.appendChild(time);
      li.appendChild(a);
      newsListEl.appendChild(li);
    });
  };

  const renderGalleryList = (items) => {
    if (!galleryThumbsEl || !Array.isArray(items) || !items.length) return;
    galleryThumbsEl.innerHTML = "";
    items.forEach((item) => {
      const card = document.createElement("a");
      card.href = item.link || "cases.html";
      card.className = "gallery-card";

      const imgWrap = document.createElement("div");
      imgWrap.className = "gallery-img-wrap";

      const img = document.createElement("img");
      img.src = item.image_url || item.image || "";
      img.alt = item.alt_text || item.alt || item.title || "교육 현장 사진";

      const caption = document.createElement("span");
      caption.className = "gallery-caption";
      caption.textContent = item.title || "";

      imgWrap.appendChild(img);
      card.appendChild(imgWrap);
      card.appendChild(caption);
      galleryThumbsEl.appendChild(card);
    });
  };

  if (newsListEl || galleryThumbsEl) {
    (async () => {
      let loadedFromSupabase = false;
      const sb = getSupabaseClient();

      if (sb) {
        try {
          const [newsRes, galleryRes] = await Promise.all([
            sb
              .from("news_items")
              .select("id, title, published_date, link")
              .order("sort_order", { ascending: true })
              .order("id", { ascending: false })
              .limit(8),
            sb
              .from("gallery_items")
              .select("id, title, image_url, alt_text, link")
              .order("sort_order", { ascending: true })
              .order("id", { ascending: false })
              .limit(8),
          ]);

          if (!newsRes.error && Array.isArray(newsRes.data) && newsRes.data.length) {
            renderNewsList(newsRes.data);
            loadedFromSupabase = true;
          }
          if (!galleryRes.error && Array.isArray(galleryRes.data) && galleryRes.data.length) {
            renderGalleryList(galleryRes.data);
            loadedFromSupabase = true;
          }
        } catch {
          // Fall back to news-gallery.json below
        }
      }

      if (!loadedFromSupabase) {
        try {
          const res = await fetch(`news-gallery.json?t=${Date.now()}`);
          if (!res.ok) return;
          const data = await res.json();
          if (Array.isArray(data.news) && data.news.length) renderNewsList(data.news);
          if (Array.isArray(data.gallery) && data.gallery.length) renderGalleryList(data.gallery);
        } catch {
          // Keep static HTML fallback when opened directly via file://
        }
      }
    })();
  }

  // Supabase Admin Console (admin.html: News & Gallery Photo Upload Manager)
  const adminConsole = document.getElementById("adminConsole");
  if (adminConsole) {
    const configNotice = document.getElementById("adminConfigNotice");
    const loginCard = document.getElementById("adminLoginCard");
    const loginForm = document.getElementById("adminLoginForm");
    const loginStatus = document.getElementById("adminLoginStatus");
    const dashboard = document.getElementById("adminDashboard");
    const userEmailEl = document.getElementById("adminUserEmail");
    const logoutBtn = document.getElementById("adminLogoutBtn");

    const newsForm = document.getElementById("adminNewsForm");
    const newsStatus = document.getElementById("adminNewsStatus");
    const newsManageList = document.getElementById("adminNewsList");

    const galleryForm = document.getElementById("adminGalleryForm");
    const galleryStatus = document.getElementById("adminGalleryStatus");
    const galleryManageList = document.getElementById("adminGalleryList");

    const sb = getSupabaseClient();
    const { bucket } = getSupabaseConfig();

    const setMsg = (el, text, isError = false) => {
      if (!el) return;
      el.textContent = text;
      el.className = isError ? "form-feedback error" : "form-feedback success";
      if (!text) el.className = "form-feedback";
    };

    if (!sb) {
      if (configNotice) configNotice.classList.remove("hidden");
      if (loginCard) loginCard.classList.add("hidden");
      if (dashboard) dashboard.classList.add("hidden");
    } else {
      const loadAdminLists = async () => {
        const [newsRes, galleryRes] = await Promise.all([
          sb
            .from("news_items")
            .select("id, title, published_date, link")
            .order("sort_order", { ascending: true })
            .order("id", { ascending: false }),
          sb
            .from("gallery_items")
            .select("id, title, image_url, storage_path, link")
            .order("sort_order", { ascending: true })
            .order("id", { ascending: false }),
        ]);

        if (newsManageList) {
          newsManageList.innerHTML = "";
          if (newsRes.error) {
            setMsg(newsStatus, `새소식 불러오기 오류: ${newsRes.error.message}`, true);
          } else if (!newsRes.data.length) {
            const li = document.createElement("li");
            li.className = "admin-empty";
            li.textContent = "등록된 새소식이 없습니다.";
            newsManageList.appendChild(li);
          } else {
            newsRes.data.forEach((item) => {
              const li = document.createElement("li");
              li.className = "admin-list-item";

              const info = document.createElement("div");
              info.className = "admin-item-info";
              const titleEl = document.createElement("strong");
              titleEl.textContent = item.title;
              const metaEl = document.createElement("span");
              metaEl.textContent = `${item.published_date} · ${item.link}`;
              info.appendChild(titleEl);
              info.appendChild(metaEl);

              const delBtn = document.createElement("button");
              delBtn.type = "button";
              delBtn.className = "btn-delete-row";
              delBtn.textContent = "삭제";
              delBtn.addEventListener("click", async () => {
                if (!window.confirm(`"${item.title}" 새소식을 삭제할까요?`)) return;
                const { error } = await sb.from("news_items").delete().eq("id", item.id);
                if (error) {
                  setMsg(newsStatus, `삭제 실패: ${error.message}`, true);
                } else {
                  setMsg(newsStatus, "새소식을 삭제했습니다.");
                  await loadAdminLists();
                }
              });

              li.appendChild(info);
              li.appendChild(delBtn);
              newsManageList.appendChild(li);
            });
          }
        }

        if (galleryManageList) {
          galleryManageList.innerHTML = "";
          if (galleryRes.error) {
            setMsg(galleryStatus, `교육 현장 불러오기 오류: ${galleryRes.error.message}`, true);
          } else if (!galleryRes.data.length) {
            const empty = document.createElement("p");
            empty.className = "admin-empty";
            empty.textContent = "등록된 교육 현장 사진이 없습니다.";
            galleryManageList.appendChild(empty);
          } else {
            galleryRes.data.forEach((item) => {
              const card = document.createElement("div");
              card.className = "admin-gallery-item";

              const img = document.createElement("img");
              img.src = item.image_url;
              img.alt = item.title;

              const titleEl = document.createElement("strong");
              titleEl.textContent = item.title;

              const delBtn = document.createElement("button");
              delBtn.type = "button";
              delBtn.className = "btn-delete-row";
              delBtn.textContent = "삭제";
              delBtn.addEventListener("click", async () => {
                if (!window.confirm(`"${item.title}" 교육 현장 사진을 삭제할까요?`)) return;
                const { error } = await sb.from("gallery_items").delete().eq("id", item.id);
                if (error) {
                  setMsg(galleryStatus, `삭제 실패: ${error.message}`, true);
                  return;
                }
                if (item.storage_path) {
                  await sb.storage.from(bucket).remove([item.storage_path]);
                }
                setMsg(galleryStatus, "교육 현장 사진을 삭제했습니다.");
                await loadAdminLists();
              });

              card.appendChild(img);
              card.appendChild(titleEl);
              card.appendChild(delBtn);
              galleryManageList.appendChild(card);
            });
          }
        }
      };

      const syncAuthState = async () => {
        const { data } = await sb.auth.getSession();
        const session = data && data.session;
        if (!session) {
          if (loginCard) loginCard.classList.remove("hidden");
          if (dashboard) dashboard.classList.add("hidden");
          return;
        }

        const { data: adminRow } = await sb
          .from("site_admins")
          .select("user_id")
          .eq("user_id", session.user.id)
          .maybeSingle();

        if (!adminRow) {
          await sb.auth.signOut();
          setMsg(
            loginStatus,
            "관리자 권한이 등록되지 않은 계정입니다. supabase-setup.sql 맨 아래 관리자 등록 SQL을 실행해 주세요.",
            true
          );
          if (loginCard) loginCard.classList.remove("hidden");
          if (dashboard) dashboard.classList.add("hidden");
          return;
        }

        if (userEmailEl) userEmailEl.textContent = session.user.email || "";
        if (loginCard) loginCard.classList.add("hidden");
        if (dashboard) dashboard.classList.remove("hidden");
        await loadAdminLists();
      };

      if (loginForm) {
        loginForm.addEventListener("submit", async (event) => {
          event.preventDefault();
          const email = document.getElementById("adminEmail").value.trim();
          const password = document.getElementById("adminPassword").value;
          if (!email || !password) {
            setMsg(loginStatus, "이메일과 비밀번호를 모두 입력해 주세요.", true);
            return;
          }
          setMsg(loginStatus, "로그인 확인 중...");
          const { error } = await sb.auth.signInWithPassword({ email, password });
          if (error) {
            setMsg(loginStatus, `로그인 실패: ${error.message}`, true);
          } else {
            setMsg(loginStatus, "");
            loginForm.reset();
            await syncAuthState();
          }
        });
      }

      if (logoutBtn) {
        logoutBtn.addEventListener("click", async () => {
          await sb.auth.signOut();
          await syncAuthState();
        });
      }

      if (newsForm) {
        newsForm.addEventListener("submit", async (event) => {
          event.preventDefault();
          const title = document.getElementById("newsTitle").value.trim();
          const publishedDate = document.getElementById("newsDate").value.trim();
          const link = document.getElementById("newsLink").value.trim() || "cases.html";

          if (!title || !publishedDate) {
            setMsg(newsStatus, "제목과 날짜(예: 2026.04)를 입력해 주세요.", true);
            return;
          }

          setMsg(newsStatus, "새소식을 등록하는 중...");
          const { error } = await sb.from("news_items").insert([
            { title, published_date: publishedDate, link, sort_order: 0 },
          ]);

          if (error) {
            setMsg(newsStatus, `등록 실패: ${error.message}`, true);
          } else {
            newsForm.reset();
            setMsg(newsStatus, "새소식이 등록되었습니다! 메인 화면에 즉시 반영됩니다.");
            await loadAdminLists();
          }
        });
      }

      if (galleryForm) {
        galleryForm.addEventListener("submit", async (event) => {
          event.preventDefault();
          const title = document.getElementById("galleryTitle").value.trim();
          const link = document.getElementById("galleryLink").value.trim() || "cases.html";
          const fileInput = document.getElementById("galleryFile");
          const file = fileInput && fileInput.files && fileInput.files[0];

          if (!title || !file) {
            setMsg(galleryStatus, "사진 제목과 이미지 파일을 모두 선택해 주세요.", true);
            return;
          }
          if (file.size > 5 * 1024 * 1024) {
            setMsg(galleryStatus, "이미지 파일 크기는 5MB 이하만 업로드할 수 있습니다.", true);
            return;
          }

          setMsg(galleryStatus, "사진을 업로드하는 중...");
          const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
          const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
          const storagePath = `field/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

          const { error: uploadError } = await sb.storage.from(bucket).upload(storagePath, file, {
            cacheControl: "3600",
            upsert: false,
          });

          if (uploadError) {
            setMsg(galleryStatus, `사진 업로드 실패: ${uploadError.message}`, true);
            return;
          }

          const { data: pubData } = sb.storage.from(bucket).getPublicUrl(storagePath);
          const imageUrl = pubData && pubData.publicUrl;

          const { error: insertError } = await sb.from("gallery_items").insert([
            {
              title,
              image_url: imageUrl,
              storage_path: storagePath,
              alt_text: `${title} 현장`,
              link,
              sort_order: 0,
            },
          ]);

          if (insertError) {
            await sb.storage.from(bucket).remove([storagePath]);
            setMsg(galleryStatus, `저장 실패: ${insertError.message}`, true);
          } else {
            galleryForm.reset();
            setMsg(galleryStatus, "교육 현장 사진이 업로드되었습니다! 메인 화면에 즉시 반영됩니다.");
            await loadAdminLists();
          }
        });
      }

      syncAuthState();
    }
  }

  // Family site dropdown (footer)
  const familySelect = document.getElementById("familySiteSelect");
  if (familySelect) {
    familySelect.addEventListener("change", () => {
      if (familySelect.value) {
        window.open(familySelect.value, "_blank", "noopener,noreferrer");
        familySelect.value = "";
      }
    });
  }

  // Program category filtering (programs.html) + URL ?category= support
  const filterButtons = document.querySelectorAll(".filter-btn");
  const programCards = document.querySelectorAll(".program-card");

  if (filterButtons.length && programCards.length) {
    const applyCategory = (selected) => {
      filterButtons.forEach((btn) => {
        const active = btn.dataset.category === selected;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      programCards.forEach((card) => {
        const match = selected === "all" || card.dataset.category === selected;
        card.classList.toggle("hidden", !match);
      });
    };

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        applyCategory(button.dataset.category);
      });
    });

    const initialCategory = new URLSearchParams(window.location.search).get("category");
    if (
      initialCategory &&
      Array.from(filterButtons).some((btn) => btn.dataset.category === initialCategory)
    ) {
      applyCategory(initialCategory);
    }
  }

  // Navigate to inquiry.html with pre-selected program
  document.querySelectorAll(".select-program-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const programName = btn.dataset.program;
      if (programName) {
        window.location.href = `inquiry.html?program=${encodeURIComponent(programName)}`;
      }
    });
  });

  // Pre-fill programSelect from URL query string on inquiry.html
  const programSelect = document.getElementById("programSelect");
  if (programSelect) {
    const params = new URLSearchParams(window.location.search);
    const requestedProgram = params.get("program");
    if (requestedProgram) {
      const hasOption = Array.from(programSelect.options).some(
        (opt) => opt.value === requestedProgram
      );
      if (hasOption) {
        programSelect.value = requestedProgram;
      }
    }
  }

  // Inquiry form validation (inquiry.html)
  const inquiryForm = document.getElementById("inquiryForm");
  const formFeedback = document.getElementById("formFeedback");

  if (inquiryForm && formFeedback) {
    inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const orgName = document.getElementById("orgName").value.trim();
      const managerName = document.getElementById("managerName").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const email = document.getElementById("email").value.trim();
      const program = programSelect ? programSelect.value : "";
      const agreed = document.getElementById("privacyAgree").checked;

      if (!orgName || !managerName || !phone || !email) {
        formFeedback.textContent = "기관명, 담당자, 연락처, 전자우편을 모두 입력해 주세요.";
        formFeedback.className = "form-feedback error";
        return;
      }
      if (!agreed) {
        formFeedback.textContent = "개인정보 수집·이용에 동의해 주세요.";
        formFeedback.className = "form-feedback error";
        return;
      }

      formFeedback.textContent = `${orgName} ${managerName}님의 [${program}] 문의가 접수되었습니다. 영업일 기준 24시간 이내에 회신드리겠습니다.`;
      formFeedback.className = "form-feedback success";
      inquiryForm.reset();
    });
  }

  // Record Archive Manager (Public Read-Only from records.json + Admin Mode via ?admin=1)
  const recordTableBody = document.getElementById("recordTableBody");
  if (recordTableBody) {
    const STORAGE_KEY = "valueup_records_admin_draft_v11";
    const isAdmin = new URLSearchParams(window.location.search).get("admin") === "1";

    const archiveToolbar = document.getElementById("archiveToolbar");
    const archiveSubtitle = document.getElementById("archiveSubtitle");
    const actionHead = document.getElementById("recordActionHead");
    const toggleBtn = document.getElementById("toggleRecordFormBtn");
    const cancelBtn = document.getElementById("cancelRecordFormBtn");
    const editorForm = document.getElementById("recordEditorForm");
    const fileInput = document.getElementById("recordFileInput");
    const templateBtn = document.getElementById("downloadTemplateBtn");
    const exportJsonBtn = document.getElementById("exportJsonBtn");
    const resetBtn = document.getElementById("resetRecordsBtn");
    const statusEl = document.getElementById("recordStatus");

    const fallbackRecords = [
      {
        year: "2026",
        org: "광역자치단체 인재개발원",
        course: "생성형 인공지능 활용 정책보고서·자료 실무",
        scale: "6급 이하 실무자 120명 (4기수)",
        score: "4.91 / 5.0",
      },
      {
        year: "2026",
        org: "준정부기관 본사",
        course: "고위직 별도 청렴·갑질 예방 워크숍",
        scale: "임원 및 부서장 85명",
        score: "4.87 / 5.0",
      },
      {
        year: "2025",
        org: "기초자치단체 · 시설공단",
        course: "특이민원 대응 실무 및 감정회복 과정",
        scale: "민원·현장 담당자 150명",
        score: "4.90 / 5.0",
      },
      {
        year: "2025",
        org: "중앙행정기관 소속기관",
        course: "중간관리자 성과코칭 및 세대공감 리더십",
        scale: "4~5급 팀장급 60명",
        score: "4.85 / 5.0",
      },
    ];

    const setStatus = (msg, isError = false) => {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = isError ? "record-status admin-only error" : "record-status admin-only";
    };

    const saveDraft = (items) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      } catch {
        // Ignore storage errors
      }
    };

    const loadDraft = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : null;
      } catch {
        return null;
      }
    };

    const fetchPublishedRecords = async () => {
      try {
        const res = await fetch(`records.json?t=${Date.now()}`);
        if (!res.ok) throw new Error("Failed to load records.json");
        const data = await res.json();
        return Array.isArray(data) ? data : [...fallbackRecords];
      } catch {
        return [...fallbackRecords];
      }
    };

    let records = [];

    const renderRecords = () => {
      recordTableBody.innerHTML = "";
      const colSpan = isAdmin ? 6 : 5;
      if (!records.length) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = colSpan;
        td.style.textAlign = "center";
        td.style.padding = "26px";
        td.textContent = isAdmin
          ? "등록된 이력이 없습니다. 상단 버튼으로 이력을 추가하거나 파일을 올려주세요."
          : "등록된 출강 이력이 없습니다.";
        tr.appendChild(td);
        recordTableBody.appendChild(tr);
        return;
      }

      records.forEach((rec, index) => {
        const tr = document.createElement("tr");
        [rec.year, rec.org, rec.course, rec.scale, rec.score || "-"].forEach((val) => {
          const td = document.createElement("td");
          td.textContent = val;
          tr.appendChild(td);
        });

        if (isAdmin) {
          const actionTd = document.createElement("td");
          actionTd.style.textAlign = "center";
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "btn-delete-row";
          delBtn.textContent = "삭제";
          delBtn.addEventListener("click", () => {
            records.splice(index, 1);
            saveDraft(records);
            renderRecords();
            setStatus("선택한 이력을 삭제했습니다. 전체 반영을 위해 [저장 파일 내려받기] 후 records.json을 교체해 주세요.");
          });
          actionTd.appendChild(delBtn);
          tr.appendChild(actionTd);
        }

        recordTableBody.appendChild(tr);
      });
    };

    const parseCsvLine = (line) => {
      const cols = [];
      let cur = "";
      let inQuotes = false;
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') {
            cur += '"';
            i += 1;
          } else {
            inQuotes = !inQuotes;
          }
        } else if (ch === "," && !inQuotes) {
          cols.push(cur.trim());
          cur = "";
        } else {
          cur += ch;
        }
      }
      cols.push(cur.trim());
      return cols;
    };

    const csvEscape = (v) => {
      const s = String(v ?? "");
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };

    const triggerDownload = (blob, filename) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };

    if (isAdmin) {
      if (archiveToolbar) archiveToolbar.classList.remove("hidden");
      if (actionHead) actionHead.classList.remove("hidden");
      if (statusEl) statusEl.classList.remove("hidden");
      if (archiveSubtitle) {
        archiveSubtitle.textContent =
          "관리자 모드입니다. 이력을 추가·삭제한 뒤 [저장 파일 내려받기]로 받은 records.json을 폴더에 덮어쓰면 모든 방문자에게 반영됩니다.";
      }

      if (toggleBtn && editorForm) {
        toggleBtn.addEventListener("click", () => editorForm.classList.toggle("hidden"));
      }
      if (cancelBtn && editorForm) {
        cancelBtn.addEventListener("click", () => editorForm.classList.add("hidden"));
      }

      if (editorForm) {
        editorForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const year = document.getElementById("recYear").value.trim();
          const org = document.getElementById("recOrg").value.trim();
          const course = document.getElementById("recCourse").value.trim();
          const scale = document.getElementById("recScale").value.trim();
          const score = document.getElementById("recScore").value.trim() || "-";

          if (!year || !org || !course || !scale) {
            setStatus("연도, 기관 유형, 교육 과정명, 대상 및 규모를 모두 입력해 주세요.", true);
            return;
          }

          records.unshift({ year, org, course, scale, score });
          saveDraft(records);
          renderRecords();
          editorForm.reset();
          setStatus(`새 이력 [${course}]을(를) 추가했습니다. [저장 파일 내려받기] 후 records.json을 교체해 주세요.`);
        });
      }

      if (fileInput) {
        fileInput.addEventListener("change", async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          try {
            const text = await file.text();
            let imported = [];
            if (file.name.toLowerCase().endsWith(".json")) {
              const data = JSON.parse(text);
              if (!Array.isArray(data)) throw new Error("배열 형식이 아닙니다.");
              imported = data
                .map((item) => ({
                  year: String(item.year || item["연도"] || "").trim(),
                  org: String(item.org || item["기관 유형"] || "").trim(),
                  course: String(item.course || item["교육 과정명"] || "").trim(),
                  scale: String(item.scale || item["대상 및 규모"] || "").trim(),
                  score: String(item.score || item["만족도"] || "-").trim(),
                }))
                .filter((r) => r.year && r.org && r.course);
            } else {
              const lines = text
                .replace(/^\uFEFF/, "")
                .split(/\r?\n/)
                .map((l) => l.trim())
                .filter(Boolean);
              lines.forEach((line, idx) => {
                const cols = parseCsvLine(line);
                if (idx === 0 && (cols[0] === "연도" || cols[0].toLowerCase() === "year")) return;
                if (cols.length >= 4 && cols[0] && cols[1] && cols[2]) {
                  imported.push({
                    year: cols[0],
                    org: cols[1],
                    course: cols[2],
                    scale: cols[3],
                    score: cols[4] || "-",
                  });
                }
              });
            }

            if (!imported.length) {
              setStatus("유효한 이력 자료를 찾지 못했습니다. 양식을 확인해 주세요.", true);
            } else {
              records = [...imported, ...records];
              saveDraft(records);
              renderRecords();
              setStatus(`${file.name}에서 ${imported.length}건을 불러왔습니다. [저장 파일 내려받기] 후 records.json을 교체해 주세요.`);
            }
          } catch {
            setStatus("파일을 읽는 중 오류가 발생했습니다. 양식 파일을 확인해 주세요.", true);
          } finally {
            fileInput.value = "";
          }
        });
      }

      if (templateBtn) {
        templateBtn.addEventListener("click", () => {
          const header = ["연도", "기관 유형", "교육 과정명", "대상 및 규모", "만족도"];
          const sample = ["2026", "OO시청 (예시)", "생성형 인공지능 행정 실무 워크숍", "실무자 50명", "4.92 / 5.0"];
          const csv = "\uFEFF" + header.join(",") + "\r\n" + sample.map(csvEscape).join(",");
          triggerDownload(new Blob([csv], { type: "text/csv;charset=utf-8;" }), "출강이력_업로드양식.csv");
          setStatus("업로드용 양식 파일(출강이력_업로드양식.csv)을 내려받았습니다.");
        });
      }

      if (exportJsonBtn) {
        exportJsonBtn.addEventListener("click", () => {
          const json = JSON.stringify(records, null, 2);
          triggerDownload(new Blob([json], { type: "application/json;charset=utf-8;" }), "records.json");
          setStatus("records.json 파일을 내려받았습니다. 이 파일을 homepage_11 폴더에 덮어쓰면 모든 방문자에게 반영됩니다.");
        });
      }

      if (resetBtn) {
        resetBtn.addEventListener("click", async () => {
          localStorage.removeItem(STORAGE_KEY);
          records = await fetchPublishedRecords();
          renderRecords();
          setStatus("현재 게시 중인 records.json 원본 목록을 다시 불러왔습니다.");
        });
      }
    }

    (async () => {
      const published = await fetchPublishedRecords();
      if (isAdmin) {
        const draft = loadDraft();
        records = draft || published;
      } else {
        records = published;
      }
      renderRecords();
    })();
  }
});
