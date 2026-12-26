/* ==========================================================================
   밸류업컨설팅 (ValueUp Consulting) — Main Interactive Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky header subtle shadow on scroll
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Mobile menu toggle
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2.5 Hero & subpage banner video speed
  document.querySelectorAll('.hero-video').forEach((video) => {
    video.playbackRate = 1.85;
    video.addEventListener('loadedmetadata', () => {
      video.playbackRate = 1.85;
    });
  });

  // 3. Scroll reveal animation
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // 4. Program category filter (programs.html)
  const filterTabs = document.querySelectorAll('.filter-tab');
  const programCards = document.querySelectorAll('.program-card[data-category]');
  if (filterTabs.length > 0 && programCards.length > 0) {
    filterTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.filter;
        filterTabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');

        programCards.forEach((card) => {
          const match = target === 'all' || card.dataset.category === target;
          card.style.display = match ? 'flex' : 'none';
        });
      });
    });
  }

  // 5. Program detail modal (programs.html)
  const modalBackdrop = document.getElementById('programModal');
  if (modalBackdrop) {
    const modalKicker = document.getElementById('modalKicker');
    const modalTitle = document.getElementById('modalTitle');
    const modalDesc = document.getElementById('modalDesc');
    const modalModules = document.getElementById('modalModules');
    const modalInquiryLink = document.getElementById('modalInquiryLink');
    const modalCloseBtn = document.getElementById('modalCloseBtn');

    const programDetails = {
      culture: {
        kicker: 'ORGANIZATION CULTURE',
        title: '조직활성화',
        desc: '구성원이 조직의 방향성과 핵심가치에 공감하고, 팀 단위의 신뢰와 몰입을 회복할 수 있도록 현장 중심으로 설계합니다.',
        modules: [
          '핵심가치 내재화 및 일하는 방식 워크숍',
          '팀 단위 조직활성화 및 심리적 안전감 구축',
          '노사 화합 및 상생 커뮤니케이션 과정',
          '조직 진단 기반 맞춤형 팀빌딩 프로그램'
        ],
        inquiryType: '조직문화/조직활성화'
      },
      leadership: {
        kicker: 'LEADERSHIP',
        title: '리더십',
        desc: '직급과 역할 전환 시점에 필요한 의사결정, 성과관리, 코칭 역량을 실전 케이스 중심으로 강화합니다.',
        modules: [
          '계층별 리더십 (신임 팀장 · 중간관리자 · 임원)',
          '승진자 역할 전환 및 성과관리 리더십',
          '중간관리자 코칭 · 피드백 실전 워크숍',
          '변화관리 및 위기 대응 리더십'
        ],
        inquiryType: '리더십(계층별/승진자/관리자)'
      },
      onboarding: {
        kicker: 'ONBOARDING',
        title: '온보딩',
        desc: '신규 입사자가 조직에 빠르게 연착륙하고 초기 성과를 낼 수 있도록 체계적인 적응 및 리텐션 여정을 설계합니다.',
        modules: [
          '신입사원 비즈니스 마인드 및 업무 기본기',
          '경력직 조기 전력화 및 조직문화 적응 과정',
          '입사 1~3년차 리텐션 및 성장 로드맵 워크숍',
          '멘토 · 버디 육성 및 온보딩 가이드 설계'
        ],
        inquiryType: '온보딩 과정(신입/경력/리텐션)'
      },
      communication: {
        kicker: 'COMMUNICATION & COLLABORATION',
        title: '커뮤니케이션 & 협업',
        desc: '세대 간 인식 차이와 부서 간 장벽을 줄이고, 문제 해결 중심의 건설적인 협업 구조를 만듭니다.',
        modules: [
          '세대 간 이해와 건강한 피드백 소통법',
          '현업 사례 기반 갈등 관리 및 협상 스킬',
          '부서 간 사일로 해소를 위한 협업 강화 워크숍',
          '보고서 · 기획서 작성 및 설득 커뮤니케이션'
        ],
        inquiryType: '커뮤니케이션/협업/갈등관리'
      },
      ai: {
        kicker: 'GENERATIVE AI',
        title: 'AI 강의',
        desc: '실제 현업 데이터와 업무 흐름에 생성형 AI를 즉시 적용하여 조직 전체의 생산성을 실질적으로 끌어올립니다.',
        modules: [
          '생성형 AI 활용 기초 및 프롬프트 엔지니어링',
          '문서·보고서·데이터 분석 업무생산성 향상 실습',
          '부서별 맞춤형 AI 업무 자동화 워크숍',
          '리더를 위한 AI 전환(AX) 전략 세미나'
        ],
        inquiryType: '생성형 AI/업무자동화 교육'
      },
      special: {
        kicker: 'SPECIALIZED PROGRAM',
        title: '특화 프로그램',
        desc: '조직의 특수한 니즈와 구성원의 정서·생애 주기를 반영한 밸류업컨설팅만의 차별화된 맞춤 과정입니다.',
        modules: [
          'AI 디지털 트윈 기반 직무 시뮬레이션 교육',
          '감정·심리 기반 번아웃 예방 및 회복탄력성 과정',
          '생애설계 및 은퇴·죽음준비 인문학 특강',
          '기업 맞춤형 이슈 해결 프로젝트 러닝(PBL)'
        ],
        inquiryType: '특화 프로그램'
      }
    };

    const openModal = (key) => {
      const data = programDetails[key];
      if (!data) return;
      modalKicker.textContent = data.kicker;
      modalTitle.textContent = data.title;
      modalDesc.textContent = data.desc;
      modalModules.innerHTML = data.modules.map((m) => `<li>${m}</li>`).join('');
      modalInquiryLink.href = `contact.html?type=${encodeURIComponent(data.inquiryType)}`;
      modalBackdrop.classList.add('open');
      document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
      modalBackdrop.classList.remove('open');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('[data-program-key]').forEach((btn) => {
      btn.addEventListener('click', () => openModal(btn.dataset.programKey));
    });

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalBackdrop.classList.contains('open')) closeModal();
    });
  }

  // 6. Contact form handling & URL query pre-selection (contact.html)
  const inquiryForm = document.getElementById('inquiryForm');
  if (inquiryForm) {
    // Pre-select inquiry type if passed via query string
    const params = new URLSearchParams(window.location.search);
    const preselectedType = params.get('type');
    if (preselectedType) {
      inquiryForm.querySelectorAll('input[name="inquiryType"]').forEach((checkbox) => {
        if (checkbox.value === preselectedType) {
          checkbox.checked = true;
        }
      });
    }

    // Phone number auto-formatting
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
      phoneInput.addEventListener('input', (e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 11);
        if (digits.length < 4) {
          e.target.value = digits;
        } else if (digits.length < 8) {
          e.target.value = `${digits.slice(0, 3)}-${digits.slice(3)}`;
        } else {
          e.target.value = `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
        }
      });
    }

    const formError = document.getElementById('formError');
    const formSuccess = document.getElementById('formSuccess');

    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formError.classList.remove('show');
      formError.textContent = '';

      const company = document.getElementById('company').value.trim();
      const manager = document.getElementById('manager').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const email = document.getElementById('email').value.trim();
      const message = document.getElementById('message').value.trim();
      const privacy = document.getElementById('privacyAgree').checked;
      const checkedTypes = Array.from(
        inquiryForm.querySelectorAll('input[name="inquiryType"]:checked')
      ).map((el) => el.value);

      if (!company || !manager || !phone || !email || !message) {
        formError.textContent = '필수 입력 항목(*)을 모두 작성해 주세요.';
        formError.classList.add('show');
        return;
      }

      if (checkedTypes.length === 0) {
        formError.textContent = '문의 유형을 1개 이상 선택해 주세요.';
        formError.classList.add('show');
        return;
      }

      if (!privacy) {
        formError.textContent = '개인정보 수집 및 이용에 동의해 주세요.';
        formError.classList.add('show');
        return;
      }

      // Display clean confirmation state
      inquiryForm.style.display = 'none';
      const intro = document.querySelector('.contact-intro');
      if (intro) intro.style.display = 'none';
      formSuccess.classList.add('show');
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
});
