(function () {
  // mobile menu
  var burger = document.querySelector('.burger'), nav = document.getElementById('nav');
  if (burger && nav) burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // open now (Dubai time) from Google periods
  function dubaiNow() {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dubai', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
    return { day: day, min: day * 1440 + (+o.hour % 24) * 60 + (+o.minute) };
  }
  var periods = [];
  try { periods = JSON.parse(document.body.getAttribute('data-periods') || '[]'); } catch (e) {}
  var now = dubaiNow(), isOpen = false;
  periods.forEach(function (p) {
    if (!p.close) { isOpen = true; return; }
    var s = p.open.day * 1440 + p.open.hour * 60 + p.open.minute;
    var e = p.close.day * 1440 + p.close.hour * 60 + p.close.minute;
    if (e <= s) e += 10080;
    if ((now.min >= s && now.min < e) || (now.min + 10080 >= s && now.min + 10080 < e)) isOpen = true;
  });
  if (periods.length) document.querySelectorAll('[data-open-badge]').forEach(function (b) {
    var always = periods.length === 1 && !periods[0].close;
    b.textContent = isOpen ? (always ? 'Open now · 24 hours' : 'Open now') : 'Closed now';
    b.classList.add(isOpen ? 'is-open' : 'is-closed');
  });
  var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  document.querySelectorAll('tr[data-day="' + days[now.day] + '"]').forEach(function (r) { r.classList.add('today'); });

  // scroll reveal
  var els = [].filter.call(document.querySelectorAll('.reveal'), function (el) {
    if (el.getBoundingClientRect().top < window.innerHeight) { el.classList.add('in'); return false; } return true; });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add('in'); });

  // lightbox
  var lb = document.querySelector('.lightbox');
  if (lb) {
    var items = [].slice.call(document.querySelectorAll('.g-item')), idx = 0, im = lb.querySelector('img');
    function show(i) { idx = (i + items.length) % items.length; im.src = items[idx].getAttribute('data-full'); im.alt = items[idx].querySelector('img').alt; lb.hidden = false; }
    items.forEach(function (it, i) { it.addEventListener('click', function () { show(i); }); });
    lb.querySelector('.lb-close').onclick = function () { lb.hidden = true; };
    lb.querySelector('.lb-prev').onclick = function () { show(idx - 1); };
    lb.querySelector('.lb-next').onclick = function () { show(idx + 1); };
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.hidden = true; });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') lb.hidden = true;
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  // reserve form -> WhatsApp
  var f = document.querySelector('.reserve');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(f);
    var msg = 'Hi ' + f.getAttribute('data-name') + ', I would like to reserve a table.\n' +
      'Name: ' + d.get('name') + '\nDate: ' + d.get('date') + '\nTime: ' + d.get('time') +
      '\nGuests: ' + d.get('guests') + '\nOccasion: ' + d.get('occasion') + (d.get('note') ? '\nNote: ' + d.get('note') : '');
    var wa = f.getAttribute('data-wa'), out = f.querySelector('.form-result');
    if (wa) { window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(msg), '_blank'); return; }
    out.hidden = false;
    out.textContent = 'Your booking request:\n' + msg.split('\n').slice(1).join('\n') + '\n\nCall us on ' + f.getAttribute('data-phone') + ' to confirm.';
    var a = document.createElement('a'); a.className = 'btn btn-primary'; a.href = f.getAttribute('data-tel'); a.textContent = 'Call to confirm';
    out.appendChild(document.createElement('br')); out.appendChild(a);
  });
})();
