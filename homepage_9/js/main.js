document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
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

  // Contact form handling (contact.html)
  const inquiryForm = document.getElementById('inquiryForm');
  if (inquiryForm) {
    // 3-segment numeric phone inputs with auto-advance
    const p1 = document.getElementById('phone1');
    const p2 = document.getElementById('phone2');
    const p3 = document.getElementById('phone3');
    [p1, p2, p3].forEach((input, idx, arr) => {
      if (!input) return;
      input.addEventListener('input', () => {
        input.value = input.value.replace(/\D/g, '');
        if (input.value.length >= Number(input.maxLength) && arr[idx + 1]) {
          arr[idx + 1].focus();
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

    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formError.classList.remove('show');
      formError.textContent = '';

      const company = document.getElementById('company').value.trim();
      const manager = document.getElementById('manager').value.trim();
      const phoneVal = p1 && p2 && p3
        ? (p1.value.trim() && p2.value.trim() && p3.value.trim())
        : (document.getElementById('phone')?.value.trim() || '');
      const email = document.getElementById('email').value.trim();
      const message = document.getElementById('message').value.trim();
      const privacy = document.getElementById('privacyAgree').checked;
      const checkedTypes = Array.from(
        inquiryForm.querySelectorAll('input[name="inquiryType"]:checked')
      );

      if (!company || !manager || !phoneVal || !email || !message) {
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

      inquiryForm.style.display = 'none';
      const intro = document.querySelector('.contact-intro');
      if (intro) intro.style.display = 'none';
      formSuccess.classList.add('show');
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
});
