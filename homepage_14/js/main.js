document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (menuToggle && mobileNav) {
    const closeMobileNav = () => {
      mobileNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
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
  }

  // Smooth slide-up reveal for all text & content blocks
  const revealSelectors = [
    '.hero-eyebrow',
    '.hero-title',
    '.hero-subtitle',
    '.hero-desc',
    '.hero-actions',
    '.banner-label',
    '.banner-title',
    '.banner-desc',
    '.contact-hero-cta',
    '.section-header',
    '.field-card',
    '.pillar-card',
    '.process-step',
    '.program-card',
    '.framework-head',
    '.framework-intro',
    '.framework-row',
    '.framework-footer-bar',
    '.home-slogan-box',
    '.about-cta-box',
    '.contact-intro',
    '.contact-underline-form .form-group',
    '.form-submit-wrap'
  ];

  const revealTargets = Array.from(document.querySelectorAll(revealSelectors.join(', ')));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealTargets.length > 0 && !prefersReducedMotion && 'IntersectionObserver' in window) {
    // Assign subtle staggered delays for sibling elements in the same container
    const parentCounters = new WeakMap();
    revealTargets.forEach((el) => {
      el.classList.add('reveal-slide');
      const parent = el.parentElement;
      const idx = parentCounters.get(parent) || 0;
      parentCounters.set(parent, idx + 1);
      el.style.transitionDelay = `${Math.min(idx * 85, 340)}ms`;
    });

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            // Clear stagger delay after entrance so hover transitions stay instant
            setTimeout(() => {
              entry.target.style.transitionDelay = '0ms';
            }, 900);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    revealTargets.forEach((el) => observer.observe(el));
  }

  // Contact form handling (contact.html)
  const inquiryForm = document.getElementById('inquiryForm');
  if (inquiryForm) {
    const companyInput = document.getElementById('company');
    const managerInput = document.getElementById('manager');
    const p1 = document.getElementById('phone1');
    const p2 = document.getElementById('phone2');
    const p3 = document.getElementById('phone3');
    const phoneInputs = [p1, p2, p3];
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');
    const privacyInput = document.getElementById('privacyAgree');
    const otherCheck = document.getElementById('inquiryOtherCheck');
    const otherText = document.getElementById('inquiryOtherText');
    const submitBtn = document.getElementById('submitBtn');
    const formError = document.getElementById('formError');
    const formSuccess = document.getElementById('formSuccess');

    let isSubmitting = false;

    // 3-segment numeric phone inputs with auto-advance and backspace return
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
    if (otherCheck && otherText) {
      otherText.addEventListener('input', () => {
        if (otherText.value.trim()) otherCheck.checked = true;
      });
    }

    const setFieldError = (errId, msg, inputEl) => {
      const el = document.getElementById(errId);
      if (el) {
        el.textContent = msg;
        el.classList.toggle('show', Boolean(msg));
      }
      if (inputEl) {
        inputEl.classList.toggle('is-invalid', Boolean(msg));
      }
    };

    const clearAllErrors = () => {
      inquiryForm.querySelectorAll('.field-error').forEach((el) => {
        el.textContent = '';
        el.classList.remove('show');
      });
      inquiryForm.querySelectorAll('.is-invalid').forEach((el) => {
        el.classList.remove('is-invalid');
      });
      if (formError) {
        formError.textContent = '';
        formError.classList.remove('show');
      }
    };

    const bindClear = (input, errId) => {
      if (!input) return;
      input.addEventListener('input', () => setFieldError(errId, '', input));
      input.addEventListener('change', () => setFieldError(errId, '', input));
    };

    bindClear(companyInput, 'err-company');
    bindClear(managerInput, 'err-manager');
    phoneInputs.forEach((p) => bindClear(p, 'err-phone'));
    bindClear(emailInput, 'err-email');
    bindClear(messageInput, 'err-message');
    bindClear(privacyInput, 'err-privacy');
    bindClear(otherText, 'err-inquiryType');

    inquiryForm.querySelectorAll('input[name="inquiryType"]').forEach((cb) => {
      cb.addEventListener('change', () => setFieldError('err-inquiryType', '', otherText));
    });

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const showSuccessView = () => {
      inquiryForm.style.display = 'none';
      const intro = document.querySelector('.contact-intro');
      if (intro) intro.style.display = 'none';
      formSuccess.classList.add('show');
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };

    const showFailureBanner = (msg) => {
      if (formError) {
        formError.textContent = msg;
        formError.classList.add('show');
        formError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };

    inquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      clearAllErrors();

      let firstInvalidEl = null;
      const markInvalid = (errId, msg, inputEl) => {
        setFieldError(errId, msg, inputEl);
        if (!firstInvalidEl && inputEl) {
          firstInvalidEl = inputEl;
        }
      };

      const company = companyInput ? companyInput.value.trim() : '';
      const manager = managerInput ? managerInput.value.trim() : '';
      const p1Val = p1 ? p1.value.trim() : '';
      const p2Val = p2 ? p2.value.trim() : '';
      const p3Val = p3 ? p3.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const message = messageInput ? messageInput.value.trim() : '';
      const privacy = privacyInput ? privacyInput.checked : false;
      const checkedTypes = Array.from(
        inquiryForm.querySelectorAll('input[name="inquiryType"]:checked')
      );

      if (!company) {
        markInvalid('err-company', '회사명을 입력해 주세요.', companyInput);
      }

      if (!manager) {
        markInvalid('err-manager', '담당자명을 입력해 주세요.', managerInput);
      }

      if (p1Val.length < 2 || p2Val.length < 3 || p3Val.length < 4) {
        const firstEmptyPhone = p1Val.length < 2 ? p1 : (p2Val.length < 3 ? p2 : p3);
        markInvalid('err-phone', '올바른 연락처를 입력해 주세요.', firstEmptyPhone);
      }

      if (!email) {
        markInvalid('err-email', '이메일을 입력해 주세요.', emailInput);
      } else if (!emailPattern.test(email)) {
        markInvalid('err-email', '올바른 이메일 형식을 입력해 주세요.', emailInput);
      }

      if (checkedTypes.length === 0) {
        markInvalid(
          'err-inquiryType',
          '문의 유형을 1개 이상 선택해 주세요.',
          inquiryForm.querySelector('input[name="inquiryType"]')
        );
      } else if (otherCheck && otherCheck.checked && otherText && !otherText.value.trim()) {
        markInvalid('err-inquiryType', '기타 문의 내용을 입력해 주세요.', otherText);
      }

      if (!message) {
        markInvalid('err-message', '문의 내용을 작성해 주세요.', messageInput);
      }

      if (!privacy) {
        markInvalid('err-privacy', '개인정보 수집 및 이용에 동의해 주세요.', privacyInput);
      }

      if (firstInvalidEl) {
        firstInvalidEl.focus();
        return;
      }

      isSubmitting = true;
      const originalLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '전송 중...';
      }

      try {
        const endpoint = (inquiryForm.getAttribute('action') || '').trim();
        if (endpoint) {
          const formData = new FormData(inquiryForm);
          const response = await fetch(endpoint, {
            method: (inquiryForm.getAttribute('method') || 'POST').toUpperCase(),
            body: formData,
            headers: { Accept: 'application/json' },
          });
          if (!response.ok) {
            throw new Error('HTTP ' + response.status);
          }
          showSuccessView();
        } else {
          showSuccessView();
        }
      } catch (_err) {
        showFailureBanner('문의 전송 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
      } finally {
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      }
    });
  }
});
