document.addEventListener("DOMContentLoaded", () => {
  // Mobile navigation toggle
  const menuToggle = document.getElementById("menuToggle");
  const navList = document.getElementById("navList");

  if (menuToggle && navList) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navList.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
    });

    navList.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navList.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "메뉴 열기");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navList.classList.contains("open")) {
        navList.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "메뉴 열기");
        menuToggle.focus();
      }
    });
  }

  // Hero Motion Backdrop & Synced Core Message Controller (index.html)
  const heroMotion = document.getElementById("heroMotion");
  if (heroMotion) {
    const layers = Array.from(heroMotion.querySelectorAll(".motion-layer"));
    const slides = Array.from(heroMotion.querySelectorAll(".hero-motion-slide"));
    const tabs = Array.from(heroMotion.querySelectorAll(".motion-tab"));
    const toggleBtn = document.getElementById("motionToggleBtn");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let currentIdx = 0;
    let isPlaying = !prefersReducedMotion;
    let timer = null;
    const total = slides.length;
    const INTERVAL_MS = 6000;

    const restartAnimation = (el) => {
      if (!el) return;
      el.classList.remove("active");
      void el.offsetWidth;
      el.classList.add("active");
    };

    const showScene = (idx) => {
      currentIdx = (idx + total) % total;

      layers.forEach((layer, i) => {
        if (i === currentIdx) {
          restartAnimation(layer);
        } else {
          layer.classList.remove("active");
        }
      });

      slides.forEach((slide, i) => {
        const active = i === currentIdx;
        if (active) {
          restartAnimation(slide);
        } else {
          slide.classList.remove("active");
        }
        slide.setAttribute("aria-hidden", String(!active));
      });

      tabs.forEach((tab, i) => {
        const active = i === currentIdx;
        if (active) {
          restartAnimation(tab);
        } else {
          tab.classList.remove("active");
        }
        tab.setAttribute("aria-selected", String(active));
      });
    };

    const startAuto = () => {
      if (timer) window.clearInterval(timer);
      if (!isPlaying) return;
      timer = window.setInterval(() => showScene(currentIdx + 1), INTERVAL_MS);
    };

    const updateToggleUI = () => {
      heroMotion.classList.toggle("paused", !isPlaying);
      if (toggleBtn) {
        toggleBtn.textContent = isPlaying ? "일시정지" : "재생";
        toggleBtn.setAttribute("aria-pressed", String(!isPlaying));
        toggleBtn.setAttribute("aria-label", isPlaying ? "배경 움직임 일시정지" : "배경 움직임 재생");
      }
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => {
        showScene(i);
        startAuto();
      });
    });

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        isPlaying = !isPlaying;
        updateToggleUI();
        if (isPlaying) {
          startAuto();
        } else if (timer) {
          window.clearInterval(timer);
          timer = null;
        }
      });
    }

    heroMotion.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        showScene(currentIdx - 1);
        startAuto();
      } else if (event.key === "ArrowRight") {
        showScene(currentIdx + 1);
        startAuto();
      }
    });

    updateToggleUI();
    showScene(0);
    startAuto();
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

  // Program category filtering (programs.html)
  const filterButtons = document.querySelectorAll(".filter-btn");
  const programCards = document.querySelectorAll(".program-card");

  if (filterButtons.length && programCards.length) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const selected = button.dataset.category;
        filterButtons.forEach((btn) => {
          const active = btn === button;
          btn.classList.toggle("active", active);
          btn.setAttribute("aria-selected", String(active));
        });
        programCards.forEach((card) => {
          const match = selected === "all" || card.dataset.category === selected;
          card.classList.toggle("hidden", !match);
        });
      });
    });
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

      formFeedback.textContent = `${orgName} ${managerName}님의 [${program}] 문의가 접수되었습니다. 영업일 기준 24시간 이내에 제안서와 견적서를 회신드리겠습니다.`;
      formFeedback.className = "form-feedback success";
      inquiryForm.reset();
    });
  }

  // Record Archive Manager (Public Read-Only from records.json + Admin Mode via ?admin=1)
  const recordTableBody = document.getElementById("recordTableBody");
  if (recordTableBody) {
    const STORAGE_KEY = "valueup_records_admin_draft_v6";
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
        td.style.padding = "28px";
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
          "관리자 모드입니다. 이력을 추가·삭제한 뒤 [저장 파일 내려받기]로 받은 records.json을 homepage_6 폴더에 덮어쓰면 모든 방문자에게 반영됩니다.";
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
          setStatus("records.json 파일을 내려받았습니다. 이 파일을 homepage_6 폴더에 덮어쓰면 모든 방문자에게 반영됩니다.");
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
