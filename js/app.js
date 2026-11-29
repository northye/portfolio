// ============================================================
// 共享功能：主题/皮肤切换、搜索、分类筛选、返回顶部
// ============================================================

(function () {
  // ---- 主题/皮肤 ----
  const root = document.documentElement;
  function applyTheme() {
    const theme = localStorage.getItem('theme') || 'light';
    const skin = localStorage.getItem('skin') || 'plain';
    root.classList.toggle('theme-dark', theme === 'dark');
    root.classList.toggle('skin-mountain', skin === 'mountain');
  }
  // 让 body 也应用（CSS 里用 body.theme-dark 兼容）
  function applyToBody() {
    const theme = localStorage.getItem('theme') || 'light';
    const skin = localStorage.getItem('skin') || 'plain';
    document.body.classList.toggle('theme-dark', theme === 'dark');
    document.body.classList.toggle('skin-mountain', skin === 'mountain');
  }
  function initThemeToggle() {
    const btn = document.getElementById('themeToggle');
    const skinBtn = document.getElementById('skinToggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const cur = localStorage.getItem('theme') || 'light';
        localStorage.setItem('theme', cur === 'light' ? 'dark' : 'light');
        applyTheme(); applyToBody();
        updateToggleLabel();
      });
    }
    if (skinBtn) {
      skinBtn.addEventListener('click', () => {
        const cur = localStorage.getItem('skin') || 'plain';
        localStorage.setItem('skin', cur === 'plain' ? 'mountain' : 'plain');
        applyTheme(); applyToBody();
        updateToggleLabel();
      });
    }
  }
  function updateToggleLabel() {
    const theme = localStorage.getItem('theme') || 'light';
    const skin = localStorage.getItem('skin') || 'plain';
    const btn = document.getElementById('themeToggle');
    const skinBtn = document.getElementById('skinToggle');
    if (btn) { const label = btn.querySelector('span'); if (label) label.textContent = theme === 'dark' ? '深色' : '浅色'; }
    if (skinBtn) { const label = skinBtn.querySelector('span'); if (label) label.textContent = skin === 'mountain' ? '青绿山水' : '纯白'; }
  }
  applyTheme(); applyToBody();
  initThemeToggle();
  updateToggleLabel();

  // ---- 返回顶部 ----
  const backTop = document.getElementById('backTop');
  if (backTop) {
    const onScroll = () => backTop.classList.toggle('show', window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    onScroll();
  }

  // ---- 搜索 + 筛选 通用（数据在 data-* 属性上） ----
  window.initSearchFilter = function (opts) {
    const { searchId, filterId, gridId, items, getText, getTag, render } = opts;
    const search = document.getElementById(searchId);
    const filterEl = document.getElementById(filterId);
    const grid = document.getElementById(gridId);
    const meta = document.getElementById(opts.metaId);
    let activeFilter = '全部';

    function buildFilters() {
      if (!filterEl || !getTag) return;
      const tags = ['全部', ...new Set(items.map(getTag).filter(Boolean))];
      filterEl.innerHTML = tags.map(t => `<button class="chip${t === activeFilter ? ' active' : ''}" data-tag="${t}">${t}</button>`).join('');
      filterEl.querySelectorAll('.chip').forEach(c => {
        c.addEventListener('click', () => {
          activeFilter = c.dataset.tag;
          filterEl.querySelectorAll('.chip').forEach(x => x.classList.toggle('active', x === c));
          apply();
        });
      });
    }
    function apply() {
      const q = (search ? search.value : '').trim().toLowerCase();
      const shown = items.filter(it => {
        const matchQ = !q || (getText ? getText(it) : '').toLowerCase().includes(q);
        const matchT = activeFilter === '全部' || (getTag ? getTag(it) === activeFilter : true);
        return matchQ && matchT;
      });
      grid.innerHTML = shown.length ? shown.map(render).join('') : `<div class="empty">没有找到匹配的内容</div>`;
      if (meta) meta.textContent = `共 ${shown.length} 个`;
    }
    if (search) {
      search.addEventListener('input', apply);
      search.addEventListener('keydown', (e) => { if (e.key === 'Escape') { search.value = ''; apply(); } });
    }
    buildFilters();
    apply();
  };
})();
