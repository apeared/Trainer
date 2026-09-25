(function () {
  if (/[?&]shot=1/.test(location.search)) { var fitN = 0, fitT = setInterval(function () { var el = document.querySelector('[data-screen-label]'); if (el) { var w = el.offsetWidth; if (w > innerWidth) document.documentElement.style.zoom = innerWidth / w; } if (++fitN > 30) clearInterval(fitT); }, 100); }
  var R = {
    'index': 'Index.dc.html',
    'login': 'A01 Admin Login.dc.html',
    'admin:dashboard': 'A02 Admin Dashboard.dc.html',
    'admin:coaches': 'A03 Admin Coaches.dc.html',
    'admin:create-coach': 'A04 Admin Create Coach.dc.html',
    'admin:coach': 'A05 Admin Coach Details.dc.html',
    'admin:athletes': 'A06 Admin Athletes.dc.html',
    'admin:branding': 'A07 Admin Branding.dc.html',
    'admin:access': 'A08 Admin Access.dc.html',
    'admin:settings': 'A08 Admin Access.dc.html',
    'coach:login': 'C09 Coach Login.dc.html',
    'coach:dashboard': 'C10 Coach Dashboard.dc.html',
    'coach:athletes': 'C11 Coach Athletes.dc.html',
    'coach:athlete': 'C12 Coach Athlete Profile.dc.html',
    'coach:create-athlete': 'C13 Coach Create Athlete.dc.html',
    'coach:library': 'C14 Coach Exercise Library.dc.html',
    'coach:create-exercise': 'C15 Coach Create Exercise.dc.html',
    'coach:exercise': 'C16 Coach Exercise Details.dc.html',
    'coach:programs': 'C17 Coach Programs.dc.html',
    'coach:create-program': 'C18 Coach Create Program.dc.html',
    'coach:program-builder': 'C19 Coach Program Builder.dc.html',
    'coach:program': 'C20 Coach Program Template.dc.html',
    'coach:assign': 'C21 Coach Assign Program.dc.html',
    'coach:customize': 'C22 Coach Program Customization.dc.html',
    'coach:history': 'C23 Coach Training History.dc.html',
    'coach:nutrition': 'C24 Coach Nutrition Plan.dc.html',
    'coach:recovery': 'C25 Coach Recovery Plan.dc.html',
    'coach:analytics': 'C26 Coach Analytics Overview.dc.html',
    'coach:strength': 'C27 Coach Strength Analytics.dc.html',
    'coach:endurance': 'C28 Coach Endurance Speed.dc.html',
    'coach:body': 'C29 Coach Body Composition.dc.html',
    'coach:recovery-analytics': 'C30 Coach Recovery Analytics.dc.html',
    'coach:records': 'C31 Coach Personal Records.dc.html',
    'coach:settings': 'C32 Coach Settings.dc.html',
    'coach:chat': 'C33 Coach Chat.dc.html',
    'r:tablet-dashboard': 'R1 Tablet Coach Dashboard.dc.html',
    'r:mobile-athletes': 'R2 Mobile Coach Athletes.dc.html',
    'r:tablet-profile': 'R3 Tablet Athlete Profile.dc.html',
    'r:rules': 'R4 Responsive Rules.dc.html',
    's:desktop': 'S1 Coach Desktop States.dc.html',
    's:mobile': 'S2 Athlete Mobile States.dc.html',
    'm:login': 'M34 Athlete Login.dc.html',
    'm:home': 'M35 Athlete Home.dc.html',
    'm:workout': 'M36 Athlete Todays Workout.dc.html',
    'm:exercise': 'M37 Athlete Exercise Details.dc.html',
    'm:log': 'M38 Athlete Set Logging.dc.html',
    'm:complete': 'M39 Athlete Workout Complete.dc.html',
    'm:nutrition': 'M40 Athlete Nutrition.dc.html',
    'm:recovery': 'M41 Athlete Recovery.dc.html',
    'm:measure': 'M42 Athlete Measurements.dc.html',
    'm:progress': 'M43 Athlete Progress.dc.html',
    'm:records': 'M44 Athlete Personal Records.dc.html',
    'm:profile': 'M45 Athlete Profile.dc.html',
    'm:health': 'M46 Athlete Health Profile.dc.html',
    'm:chat': 'M47 Athlete Chat.dc.html',
    'm:invite': 'M48 Athlete Invite.dc.html'
  };
  window.BL_ROUTES = R;
  window.BL_PENDING = {  };
  window.blHref = function (k) { if (!k) return null; var q = ''; var i = k.indexOf('?'); if (i > -1) { q = k.slice(i); k = k.slice(0, i); } var f = R[k] || (/\.html$/.test(k) ? k : null); return f ? encodeURI(f) + q : null; };
  window.blParam = function (n) { try { return new URLSearchParams(location.search).get(n); } catch (e) { return null; } };
  window.BL_BUILT = window.BL_BUILT || {};
  window.blGo = function (k, toast) {
    var u = window.blHref(k); if (!u) return;
    if (window.BL_PENDING && window.BL_PENDING[k.split('?')[0]]) { window.blToast('این صفحه هنوز ساخته نشده', 'صفحه «' + window.BL_PENDING[k.split('?')[0]] + '» در مرحله بعد ساخته می‌شود.'); return; }
    if (toast) try { sessionStorage.setItem('bl-toast', JSON.stringify(toast)); } catch (e) {}
    window.location.href = u;
  };
  window.blToast = function (title, desc, tone) {
    var box = document.getElementById('bl-toasts');
    if (!box) {
      box = document.createElement('div'); box.id = 'bl-toasts';
      box.style.cssText = 'position:fixed;left:24px;bottom:24px;z-index:9999;display:flex;flex-direction:column;gap:8px;direction:rtl;font-family:Vazirmatn,system-ui,sans-serif;';
      document.body.appendChild(box);
    }
    var dup = [].some.call(box.querySelectorAll('[data-t=title]'), function (n) { return n.textContent === (title || ''); });
    if (dup) return;
    var ok = tone !== 'error', t = document.createElement('div');
    t.style.cssText = 'min-width:280px;max-width:380px;display:flex;gap:12px;align-items:flex-start;padding:12px 16px;border-radius:10px;background:#111418;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.25);opacity:0;transform:translateY(8px);transition:opacity .2s,transform .2s;';
    t.innerHTML = '<span style="flex-shrink:0;width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;background:' + (ok ? '#FF9A1F' : '#E5484D') + ';color:#111418;">' + (ok ? '✓' : '!') + '</span><div style="display:flex;flex-direction:column;gap:2px;"><div data-t="title" style="font-size:14px;line-height:22px;font-weight:600;"></div><div data-t="desc" style="font-size:13px;line-height:20px;color:#c9ced6;"></div></div>';
    t.querySelector('[data-t=title]').textContent = title || '';
    var d = t.querySelector('[data-t=desc]'); if (desc) d.textContent = desc; else d.remove();
    box.appendChild(t);
    requestAnimationFrame(function () { t.style.opacity = '1'; t.style.transform = 'none'; });
    setTimeout(function () { t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 250); }, 3200);
  };
  if (!window.__blClickInit) { window.__blClickInit = true; document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var href = decodeURI(a.getAttribute('href'));
    for (var k in (window.BL_PENDING || {})) if (R[k] === href) { e.preventDefault(); window.blGo(k); return; }
  }, true); }
  function pending() {
    try { var s = sessionStorage.getItem('bl-toast'); if (s) { sessionStorage.removeItem('bl-toast'); var o = JSON.parse(s); setTimeout(function () { window.blToast(o.title, o.desc, o.tone); }, 300); } } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pending); else pending();

  (function () {
    function addFab() {
      if (document.getElementById('bl-index-fab') || /Index\.dc\.html$/.test(decodeURI(location.pathname))) return;
      var a = document.createElement('a');
      a.id = 'bl-index-fab'; a.href = encodeURI('Index.dc.html'); a.title = 'فهرست همه صفحه‌ها'; a.setAttribute('dir', 'rtl');
      a.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg><span>فهرست صفحه‌ها</span>';
      a.style.cssText = 'position:fixed;left:12px;top:12px;z-index:2147483000;display:flex;align-items:center;gap:6px;height:36px;padding:0 12px;border-radius:18px;background:#0a0a0a;color:#FF9A1F;border:1px solid rgba(255,154,31,.5);font:500 13px/1 Vazirmatn,system-ui,sans-serif;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.25);opacity:.85;';
      a.onmouseenter = function () { a.style.opacity = '1'; }; a.onmouseleave = function () { a.style.opacity = '.85'; };
      document.body.appendChild(a);
      var sp = a.querySelector('span');
      function compact(on) { sp.style.display = on ? 'none' : ''; a.style.width = on ? '32px' : 'auto'; a.style.height = on ? '32px' : '36px'; a.style.padding = on ? '0' : '0 12px'; a.style.justifyContent = on ? 'center' : 'flex-start'; }
      function place() {
        var root = document.querySelector('[data-screen-label]'); if (!root) return false;
        var b = root.getBoundingClientRect(); if (b.width < 10) return false;
        var vw = window.innerWidth; a.style.bottom = ''; a.style.right = '';
        if (vw - b.right >= 160) { compact(false); a.style.left = (b.right + 12) + 'px'; a.style.top = '12px'; }
        else if (vw - b.right >= 44) { compact(true); a.style.left = (b.right + 6) + 'px'; a.style.top = '12px'; }
        else if (b.width <= 430) { compact(true); a.style.left = Math.max(8, b.right - 44) + 'px'; a.style.top = '64px'; }
        else { compact(true); a.style.left = '12px'; a.style.top = 'auto'; a.style.bottom = '12px'; }
        return true;
      }
      place(); setInterval(place, 400); window.addEventListener('resize', place);
    }
    if (document.body) addFab(); else document.addEventListener('DOMContentLoaded', addFab);
  })();
})();
