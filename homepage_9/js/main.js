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
      );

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

      inquiryForm.style.display = 'none';
      const intro = document.querySelector('.contact-intro');
      if (intro) intro.style.display = 'none';
      formSuccess.classList.add('show');
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
});
