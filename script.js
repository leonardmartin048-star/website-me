document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================
  // 1. Mobile Navigation (index.html & shared headers)
  // ==========================================================
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.getElementById('menu');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close mobile menu when clicking an anchor link
    navLinks.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ==========================================================
  // 2. Toast Helper (Dashboard & UI feedback)
  // ==========================================================
  let toastEl = document.querySelector('.toast');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);
  }

  let toastTimer;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2600);
  }

  // ==========================================================
  // 3. Login & Sign Up Page (body[data-page="login"])
  // ==========================================================
  if (document.body.dataset.page === 'login') {
    const rotator = document.getElementById('rotator');
    if (rotator) {
      const words = ['Welcome', 'Karibu', 'Step in', 'Create'];
      let wordIndex = 0;

      setInterval(() => {
        rotator.classList.add('out');
        setTimeout(() => {
          wordIndex = (wordIndex + 1) % words.length;
          rotator.textContent = words[wordIndex];
          rotator.classList.remove('out');
        }, 550);
      }, 3200);
    }

    const tabsWrap = document.getElementById('tabs');
    const tabBtns = document.querySelectorAll('.tab');
    const signinForm = document.getElementById('signin-form');
    const signupForm = document.getElementById('signup-form');

    function switchTab(target) {
      if (!tabsWrap || !signinForm || !signupForm) return;
      tabsWrap.dataset.active = target;
      tabBtns.forEach((btn) => {
        const isSelected = btn.dataset.tab === target;
        btn.setAttribute('aria-selected', String(isSelected));
      });

      const isSignup = target === 'signup';
      signinForm.hidden = isSignup;
      signupForm.hidden = !isSignup;
    }

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    if (window.location.hash === '#signup') {
      switchTab('signup');
    }

    // Password show/hide toggles
    document.querySelectorAll('[data-eye]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.eye);
        if (!input) return;
        const reveal = input.type === 'password';
        input.type = reveal ? 'text' : 'password';
        btn.setAttribute('aria-label', reveal ? 'Hide password' : 'Show password');
      });
    });

    // Password strength meter
    const suPass = document.getElementById('su-pass');
    const meterBar = document.getElementById('meter-bar');
    const meterText = document.getElementById('meter-text');

    if (suPass && meterBar && meterText) {
      suPass.addEventListener('input', () => {
        const val = suPass.value;
        let score = 0;
        if (val.length >= 8) score++;
        if (/[a-z]/.test(val) && /[A-Z]/.test(val)) score++;
        if (/\d/.test(val)) score++;
        if (/[^A-Za-z0-9]/.test(val)) score++;

        const states = [
          { width: '0%', color: '#f0388f', text: 'Use letters, numbers and a symbol for a strong password.' },
          { width: '25%', color: '#f0388f', text: 'Weak — try 8+ characters with mixed case or numbers.' },
          { width: '55%', color: '#ffb23f', text: 'Fair — add numbers or a symbol to strengthen it.' },
          { width: '80%', color: '#14c8b4', text: 'Good — strong enough for most workspaces.' },
          { width: '100%', color: '#0c8f80', text: 'Strong — great mix of characters.' }
        ];

        const activeState = val.length === 0 ? states[0] : states[Math.max(1, score)];
        meterBar.style.width = activeState.width;
        meterBar.style.background = activeState.color;
        meterText.textContent = activeState.text;
      });
    }

    // Validation helpers
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setFieldState(input, errorMessage = '', markValid = false) {
      const field = input.closest('.field');
      const errorEl = field ? field.querySelector('.error') : null;
      if (!field) return !errorMessage;

      field.classList.remove('invalid', 'valid');

      if (errorMessage) {
        field.classList.add('invalid');
        if (errorEl) errorEl.textContent = errorMessage;
        return false;
      }

      if (errorEl) errorEl.textContent = '';
      if (markValid && input.value.trim().length > 0) {
        field.classList.add('valid');
      }
      return true;
    }

    document.querySelectorAll('.auth-card input').forEach((input) => {
      input.addEventListener('input', () => setFieldState(input, '', false));
    });

    function toggleSubmitting(form, isSubmitting) {
      const btn = form.querySelector('button[type="submit"]');
      if (!btn) return;
      btn.disabled = isSubmitting;
      if (isSubmitting) {
        btn.dataset.originalText = btn.textContent;
        btn.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>Please wait…</span>';
      } else if (btn.dataset.originalText) {
        btn.textContent = btn.dataset.originalText;
      }
    }

    // Sign In submission
    if (signinForm) {
      signinForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailInput = document.getElementById('si-email');
        const passInput = document.getElementById('si-pass');
        const statusEl = document.getElementById('si-status');

        const emailOk = emailPattern.test(emailInput.value.trim())
          ? setFieldState(emailInput, '', true)
          : setFieldState(emailInput, 'Enter a valid email address.');

        const passOk = passInput.value.length > 0
          ? setFieldState(passInput, '', false)
          : setFieldState(passInput, 'Enter your password.');

        if (!emailOk || !passOk) {
          if (statusEl) {
            statusEl.className = 'status bad';
            statusEl.textContent = 'Check the highlighted fields above.';
          }
          return;
        }

        toggleSubmitting(signinForm, true);
        if (statusEl) {
          statusEl.className = 'status ok';
          statusEl.textContent = 'Signing you in…';
        }

        const displayName = emailInput.value.trim().split('@')[0];
        localStorage.setItem('rangi_user', JSON.stringify({
          name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
          email: emailInput.value.trim()
        }));

        setTimeout(() => {
          toggleSubmitting(signinForm, false);
          window.location.href = 'dashboard.html';
        }, 700);
      });
    }

    // Sign Up submission
    if (signupForm) {
      signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('su-name');
        const emailInput = document.getElementById('su-email');
        const passInput = document.getElementById('su-pass');
        const statusEl = document.getElementById('su-status');

        const nameOk = nameInput.value.trim().length >= 2
          ? setFieldState(nameInput, '', true)
          : setFieldState(nameInput, 'Enter your name (at least 2 characters).');

        const emailOk = emailPattern.test(emailInput.value.trim())
          ? setFieldState(emailInput, '', true)
          : setFieldState(emailInput, 'Enter a valid email address.');

        const passOk = passInput.value.length >= 8
          ? setFieldState(passInput, '', true)
          : setFieldState(passInput, 'Password must be at least 8 characters.');

        if (!nameOk || !emailOk || !passOk) {
          if (statusEl) {
            statusEl.className = 'status bad';
            statusEl.textContent = 'Please fix the errors before creating your account.';
          }
          return;
        }

        toggleSubmitting(signupForm, true);
        if (statusEl) {
          statusEl.className = 'status ok';
          statusEl.textContent = 'Creating your Rangi space…';
        }

        localStorage.setItem('rangi_user', JSON.stringify({
          name: nameInput.value.trim(),
          email: emailInput.value.trim()
        }));

        setTimeout(() => {
          toggleSubmitting(signupForm, false);
          window.location.href = 'dashboard.html';
        }, 700);
      });
    }

    // Forgot password link
    const forgotLink = document.getElementById('forgot');
    if (forgotLink) {
      forgotLink.addEventListener('click', (e) => {
        e.preventDefault();
        const emailInput = document.getElementById('si-email');
        const statusEl = document.getElementById('si-status');

        if (!emailPattern.test(emailInput.value.trim())) {
          setFieldState(emailInput, 'Enter your email first so we can send a reset link.');
          emailInput.focus();
          return;
        }

        setFieldState(emailInput, '', true);
        if (statusEl) {
          statusEl.className = 'status ok';
          statusEl.textContent = `Reset link sent to ${emailInput.value.trim()}.`;
        }
        showToast('Password reset link sent');
      });
    }
  }

  // ==========================================================
  // 4. Dashboard Page (body[data-page="dashboard"])
  // ==========================================================
  if (document.body.dataset.page === 'dashboard') {
    const savedUser = JSON.parse(localStorage.getItem('rangi_user') || 'null');
    const userName = (savedUser && savedUser.name) || 'Amani';

    const userNameEl = document.getElementById('user-name');
    const avatarEl = document.querySelector('.avatar');
    if (userNameEl) userNameEl.textContent = userName;
    if (avatarEl) avatarEl.textContent = userName.charAt(0).toUpperCase();

    const palettes = [
      ['#5b3df5', '#f0388f', '#ffb23f', '#14c8b4', '#1c1446'],
      ['#ff6b57', '#ffb84d', '#2ec4b6', '#9b72cf', '#1b1a18'],
      ['#0ea5e9', '#14c8b4', '#a3e635', '#facc15', '#0f172a'],
      ['#e11d48', '#fb7185', '#fdba74', '#fde047', '#4c0519']
    ];
    let paletteIndex = 0;

    const swatches = document.querySelectorAll('.swatch');
    function applyPalette(index) {
      const colors = palettes[index % palettes.length];
      swatches.forEach((swatch, i) => {
        const hex = colors[i % colors.length];
        swatch.style.background = hex;
        if (!swatch.textContent.trim()) swatch.textContent = hex;
        swatch.dataset.hex = hex;
      });
    }

    if (swatches.length > 0) {
      applyPalette(paletteIndex);
      swatches.forEach((swatch) => {
        swatch.addEventListener('click', () => {
          const hex = swatch.dataset.hex || swatch.style.background;
          if (navigator.clipboard && hex) {
            navigator.clipboard.writeText(hex).catch(() => {});
          }
          showToast(`Copied ${hex}`);
        });
      });
    }

    const shuffleBtn = document.getElementById('shuffle-palette');
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        paletteIndex = (paletteIndex + 1) % palettes.length;
        applyPalette(paletteIndex);
        showToast('Shuffled colour palette');
      });
    }

    const logoutBtn = document.getElementById('logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('rangi_user');
        window.location.href = 'login.html';
      });
    }
  }
});