(function () {
  // Theme toggle
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('jc_theme');
  if (savedTheme === 'dark' || savedTheme === 'light') {
    root.setAttribute('data-theme', savedTheme);
  }
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    const syncLabel = () => {
      const isDark = root.getAttribute('data-theme') === 'dark';
      themeBtn.textContent = isDark ? '☀ 浅色' : '☾ 深色';
    };
    syncLabel();
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('jc_theme', next);
      syncLabel();
    });
  }

  // Mobile nav toggle
  const menuBtn = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // Filter pills for airports / blog
  document.querySelectorAll('[data-filter-group]').forEach((group) => {
    const targetSelector = group.getAttribute('data-filter-group');
    const items = document.querySelectorAll(targetSelector);
    group.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const val = btn.getAttribute('data-filter');
        items.forEach((el) => {
          const cats = (el.getAttribute('data-cats') || '').split(',');
          el.style.display = val === 'all' || cats.includes(val) ? '' : 'none';
        });
      });
    });
  });

  // Search filter for blog
  const blogSearch = document.getElementById('blogSearch');
  if (blogSearch) {
    blogSearch.addEventListener('input', () => {
      const q = blogSearch.value.trim().toLowerCase();
      document.querySelectorAll('[data-blog-card]').forEach((card) => {
        const text = card.textContent.toLowerCase();
        card.style.display = !q || text.includes(q) ? '' : 'none';
      });
    });
  }

  // FAQ accordion
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      if (item) item.classList.toggle('open');
    });
  });

  // Toolbox: Base64 encode/decode
  const b64In = document.getElementById('b64Input');
  const b64Out = document.getElementById('b64Output');
  const b64Enc = document.getElementById('b64EncodeBtn');
  const b64Dec = document.getElementById('b64DecodeBtn');
  if (b64In && b64Out && b64Enc && b64Dec) {
    b64Enc.addEventListener('click', () => {
      try {
        b64Out.value = btoa(unescape(encodeURIComponent(b64In.value)));
      } catch (e) {
        b64Out.value = '编码失败：' + e.message;
      }
    });
    b64Dec.addEventListener('click', () => {
      try {
        b64Out.value = decodeURIComponent(escape(atob(b64In.value.trim())));
      } catch (e) {
        b64Out.value = '解码失败：请确认输入为合法的 Base64 字符串。';
      }
    });
  }

  // Toolbox: Price per GB calculator
  const calcBtn = document.getElementById('calcCostBtn');
  if (calcBtn) {
    calcBtn.addEventListener('click', () => {
      const price = parseFloat(document.getElementById('calcPrice').value || '0');
      const gb = parseFloat(document.getElementById('calcGb').value || '0');
      const out = document.getElementById('calcResult');
      if (price <= 0 || gb <= 0) {
        out.textContent = '请输入大于 0 的月费金额与流量 (GB)。';
        return;
      }
      const perGb = (price / gb).toFixed(3);
      const per100 = (price / gb * 100).toFixed(2);
      out.textContent = `每 GB 约 ¥${perGb} 元（每 100 GB 约 ¥${per100} 元）`;
    });
  }
})();
