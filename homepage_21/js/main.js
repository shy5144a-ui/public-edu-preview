document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle (shared across all pages — fixed overlay below sticky header)
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (menuToggle && mobileNav) {
    const HAMBURGER_SVG =
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
      '<line x1="3" y1="6" x2="21" y2="6"></line>' +
      '<line x1="3" y1="12" x2="21" y2="12"></line>' +
      '<line x1="3" y1="18" x2="21" y2="18"></line>' +
      '</svg>';
    const CLOSE_SVG =
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
      '<line x1="5" y1="5" x2="19" y2="19"></line>' +
      '<line x1="19" y1="5" x2="5" y2="19"></line>' +
      '</svg>';

    const backdrop = document.createElement('div');
    backdrop.className = 'mobile-nav-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    mobileNav.parentNode.insertBefore(backdrop, mobileNav);

    menuToggle.setAttribute('aria-controls', 'mobileNav');
    mobileNav.setAttribute('aria-hidden', 'true');

    const setMenuState = (isOpen) => {
      mobileNav.classList.toggle('open', isOpen);
      backdrop.classList.toggle('open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
      menuToggle.innerHTML = isOpen ? CLOSE_SVG : HAMBURGER_SVG;
      mobileNav.setAttribute('aria-hidden', String(!isOpen));
    };

    const closeMobileNav = () => setMenuState(false);

    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      setMenuState(!mobileNav.classList.contains('open'));
    });

    backdrop.addEventListener('click', closeMobileNav);

    document.addEventListener('click', (e) => {
      if (
        mobileNav.classList.contains('open') &&
        !mobileNav.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        closeMobileNav();
      }
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
        closeMobileNav();
        menuToggle.focus();
      }
    });

    window.addEventListener('pageshow', closeMobileNav);

    const desktopMq = window.matchMedia('(min-width: 641px)');
    const handleViewportChange = (e) => {
      if (e.matches && mobileNav.classList.contains('open')) {
        closeMobileNav();
      }
    };
    if (desktopMq.addEventListener) {
      desktopMq.addEventListener('change', handleViewportChange);
    } else if (desktopMq.addListener) {
      desktopMq.addListener(handleViewportChange);
    }
  }

  // Contact form handling (contact.html)
  const inquiryForm = document.getElementById('inquiryForm');
  if (inquiryForm) {
    const companyInput = document.getElementById('company');
    const managerInput = document.getElementById('manager');
    const emailInput = document.getElementById('email');
    const scheduleInput = document.getElementById('schedule');
    const messageInput = document.getElementById('message');
    const privacyInput = document.getElementById('privacyAgree');

    // 3-segment numeric phone inputs with auto-advance and backspace return
    const p1 = document.getElementById('phone1');
    const p2 = document.getElementById('phone2');
    const p3 = document.getElementById('phone3');
    const phoneInputs = [p1, p2, p3];

    phoneInputs.forEach((input, idx, arr) => {
      if (!input) return;
      input.addEventListener('input', () => {
        input.value = input.value.replace(/\D/g, '');
        if (input.value.length >= Number(input.maxLength) && arr[idx + 1]) {
          arr[idx + 1].focus();
        }
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && input.value.length === 0 && arr[idx - 1]) {
          arr[idx - 1].focus();
        }
      });
    });

    // Auto-check "기타" when typing into direct input
    const otherCheck = document.getElementById('inquiryOtherCheck');
    const otherText = document.getElementById('inquiryOtherText');
    if (otherCheck && otherText) {
      otherText.addEventListener('input', () => {
        if (otherText.value.trim()) otherCheck.checked = true;
      });
    }

    const formError = document.getElementById('formError');
    const formSuccess = document.getElementById('formSuccess');

    const showError = (msg, targetEl) => {
      formError.textContent = msg;
      formError.classList.add('show');
      if (targetEl && typeof targetEl.focus === 'function') {
        targetEl.focus();
      }
    };

    const clearError = () => {
      if (formError.classList.contains('show')) {
        formError.classList.remove('show');
        formError.textContent = '';
      }
    };

    inquiryForm.addEventListener('input', clearError);
    inquiryForm.addEventListener('change', clearError);

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearError();

      const company = companyInput.value.trim();
      const manager = managerInput.value.trim();
      const p1Val = p1 ? p1.value.trim() : '';
      const p2Val = p2 ? p2.value.trim() : '';
      const p3Val = p3 ? p3.value.trim() : '';
      const email = emailInput.value.trim();
      const schedule = scheduleInput ? scheduleInput.value.trim() : '';
      const message = messageInput.value.trim();
      const privacy = privacyInput.checked;
      const checkedTypes = Array.from(
        inquiryForm.querySelectorAll('input[name="inquiryType"]:checked')
      );

      if (!company) {
        showError('회사명을 입력해 주세요.', companyInput);
        return;
      }

      if (!manager) {
        showError('담당자명을 입력해 주세요.', managerInput);
        return;
      }

      if (p1Val.length < 2 || p2Val.length < 3 || p3Val.length < 4) {
        const firstEmptyPhone = p1Val.length < 2 ? p1 : (p2Val.length < 3 ? p2 : p3);
        showError('올바른 연락처를 입력해 주세요.', firstEmptyPhone);
        return;
      }

      if (!email || !emailPattern.test(email)) {
        showError('올바른 이메일 형식을 입력해 주세요.', emailInput);
        return;
      }

      if (checkedTypes.length === 0) {
        showError('문의 유형을 1개 이상 선택해 주세요.', inquiryForm.querySelector('input[name="inquiryType"]'));
        return;
      }

      if (otherCheck && otherCheck.checked && otherText && !otherText.value.trim()) {
        showError('기타 문의 유형의 내용을 입력해 주세요.', otherText);
        return;
      }

      if (!schedule) {
        showError('교육 예정 시기를 입력해 주세요.', scheduleInput);
        return;
      }

      if (!message) {
        showError('문의 내용을 작성해 주세요.', messageInput);
        return;
      }

      if (!privacy) {
        showError('개인정보 수집 및 이용에 동의해 주세요.', privacyInput);
        return;
      }

      inquiryForm.style.display = 'none';
      const intro = document.querySelector('.contact-intro');
      if (intro) intro.style.display = 'none';
      formSuccess.classList.add('show');
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
});
