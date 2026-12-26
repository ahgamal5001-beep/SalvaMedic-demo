/* SalvaMedic demo helpers: session in localStorage, mock API, demo banner.
   The real app is PHP + MySQL; this static build runs the same screens with sample data. */
(function () {
  'use strict';

  var SESSION_KEY = 'sm_demo_session';
  var BOOK_KEY = 'sm_demo_bookings';

  function read(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key));
      return v === null ? fallback : v;
    } catch (e) { return fallback; }
  }

  var SMDemo = {
    session: function () { return read(SESSION_KEY, null); },
    setSession: function (s) { localStorage.setItem(SESSION_KEY, JSON.stringify(s)); },
    clear: function () {
      localStorage.removeItem(SESSION_KEY);
    },
    bookings: function () { return read(BOOK_KEY, []); },
    addBooking: function (b) {
      var list = SMDemo.bookings();
      list.push(b);
      localStorage.setItem(BOOK_KEY, JSON.stringify(list));
    },
    esc: function (s) {
      return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    },
    offsetDate: function (n) {
      var d = new Date();
      d.setDate(d.getDate() + Number(n));
      var p = function (x) { return (x < 10 ? '0' : '') + x; };
      return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
    },
    fillNames: function () {
      var s = SMDemo.session();
      var name = s && s.name ? s.name : 'أحمد محمد';
      ['userName', 'userName2', 'ddName'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.textContent = name;
      });
      var mail = document.getElementById('ddEmail');
      if (mail) mail.textContent = (s && s.email) ? s.email : 'patient@salvamedic.demo';
    }
  };
  window.SMDemo = SMDemo;

  /* ---- sample data (mirrors consultation3.sql seed) ---- */
  var DOCTORS = [
    { doctor_id: 1, full_name: 'Dr. Ahmed Mohamed', specialty: 'Cardiology',    experience_years: 5,  consultation_fee: '350.00', rating: '9.5', clinic_address: 'Giza' },
    { doctor_id: 2, full_name: 'Dr. Sara Hassan',   specialty: 'Dermatology',   experience_years: 8,  consultation_fee: '300.00', rating: '9.0', clinic_address: 'Cairo' },
    { doctor_id: 3, full_name: 'Dr. Omar Khaled',   specialty: 'Neurology',     experience_years: 12, consultation_fee: '400.00', rating: '9.8', clinic_address: 'Giza' },
    { doctor_id: 4, full_name: 'Dr. Mona Saeed',    specialty: 'Pediatrics',    experience_years: 6,  consultation_fee: '250.00', rating: '9.2', clinic_address: 'Cairo' },
    { doctor_id: 5, full_name: 'Dr. Karim Tarek',   specialty: 'Orthopedics',   experience_years: 10, consultation_fee: '380.00', rating: '9.4', clinic_address: 'Alex' },
    { doctor_id: 6, full_name: 'Dr. Nadia Ali',     specialty: 'Ophthalmology', experience_years: 7,  consultation_fee: '320.00', rating: '9.1', clinic_address: 'Cairo' },
    { doctor_id: 7, full_name: 'Dr. Youssef Nour',  specialty: 'Dentistry',     experience_years: 4,  consultation_fee: '200.00', rating: '8.9', clinic_address: 'Giza' },
    { doctor_id: 8, full_name: 'Dr. Hana Wael',     specialty: 'Surgery',       experience_years: 15, consultation_fee: '500.00', rating: '9.7', clinic_address: 'Cairo' }
  ];

  /* ---- mock replies for the AI assistant (canned, no model call) ---- */
  var REPLIES = [
    { keys: ['صدر', 'قلب', 'تنفس'], text: '⚠️ حالة طارئة، اتصل بـ 123 فوراً<br>ألم في الصدر مع ضيق نفس مش حاجة تتنظر.' },
    { keys: ['صداع', 'راس'], text: 'الصداع غالباً من قلة النوم أو الإجهاد.<br>اشرب مياه كفاية ونام ٧ ساعات، ولو كمل أكتر من ٣ أيام يبقى محتاج تكشف.' },
    { keys: ['حرارة', 'سخونة', 'تعب'], text: 'الحرارة لو أقل من ٣٨.٥ خد باراسيتامول واشرب سوائل كتير.<br>لو زادت أو كملت أكتر من ٣ أيام، اعمل تحليل دم وشوف دكتور باطنة.' },
    { keys: ['بطن', 'معدة'], text: 'ألم البطن ممكن يكون من الأكل أو التهاب بسيط في المعدة.<br>ابعد عن الدهون والحراق يومين، ولو الألم في ناحية واحدة أوي يبقى محتاج كشف.' },
    { keys: ['دوخة', 'غثيان'], text: 'الدوخة والغثيان غالباً من قلة السوائل أو نزول الضغط.<br>اقعد واشرب مياه وسكر بسيط، ولو تكررت اعمل صورة دم.' }
  ];

  function replyFor(text) {
    var t = String(text || '');
    for (var i = 0; i < REPLIES.length; i++) {
      for (var k = 0; k < REPLIES[i].keys.length; k++) {
        if (t.indexOf(REPLIES[i].keys[k]) !== -1) return REPLIES[i].text;
      }
    }
    return 'تمام، سمعت الأعراض.<br>لو تقدر تقولي بقالها كام يوم وهل في أمراض مزمنة، أقدر أساعدك أدق.<br>ولو الأعراض شديدة، الأفضل تكشف عند دكتور.';
  }

  function jsonResponse(data, delay) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        resolve(new Response(JSON.stringify(data), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        }));
      }, delay || 550);
    });
  }

  var realFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (/API\/doctors\.php/.test(url)) {
      var m = url.match(/specialty=([^&]*)/);
      var spec = m ? decodeURIComponent(m[1]) : '';
      var list = spec
        ? DOCTORS.filter(function (d) { return d.specialty.toLowerCase() === spec.toLowerCase(); })
        : DOCTORS;
      return jsonResponse(list);
    }
    if (/API\/ai_diagnosis\.php/.test(url)) {
      var body = {};
      try { body = JSON.parse((init && init.body) || '{}'); } catch (e) {}
      var history = body.history || [];
      var last = '';
      for (var i = history.length - 1; i >= 0; i--) {
        if (history[i] && history[i].role === 'user') { last = history[i].content; break; }
      }
      return jsonResponse({ result: replyFor(last) }, 900);
    }
    if (realFetch) return realFetch(input, init);
    return Promise.reject(new Error('fetch unavailable'));
  };

  /* ---- demo banner + date fills ---- */
  function boot() {
    if (!document.getElementById('demoBanner')) {
      var style = document.createElement('style');
      style.textContent =
        '#demoBanner{position:fixed;bottom:0;left:0;right:0;z-index:99999;' +
        'background:rgba(15,23,42,.93);color:#f8fafc;' +
        "font:13px/1.45 'Segoe UI',Tahoma,sans-serif;text-align:center;" +
        'padding:9px 14px;direction:rtl;box-shadow:0 -2px 12px rgba(0,0,0,.18)}' +
        '#demoBanner b{color:#fbbf24;font-weight:700}' +
        '#demoBanner span.ltr{direction:ltr;display:inline-block;opacity:.75;font-size:12px;margin-right:8px}' +
        '@media (max-width:520px){#demoBanner{font-size:11.5px;padding:6px 10px;line-height:1.35}' +
        '#demoBanner .banner-long{display:none}#demoBanner span.ltr{font-size:11px;margin-right:0}}';
      document.head.appendChild(style);
      var bar = document.createElement('div');
      bar.id = 'demoBanner';
      bar.innerHTML = '<b>نسخة تجريبية ببيانات وهمية</b><span class="banner-long"> — الشاشات حقيقية، مفيش قاعدة بيانات ولا حجز فعلي </span> ' +
        '<span class="ltr">Demo with sample data</span>';
      document.body.appendChild(bar);
      // keep the page's last line reachable: the bar is fixed and grows when the
      // text wraps on a narrow screen
      var fitBanner = function () {
        document.body.style.paddingBottom = (bar.offsetHeight + 10) + 'px';
      };
      fitBanner();
      window.addEventListener('resize', fitBanner);
      window.addEventListener('orientationchange', function () { setTimeout(fitBanner, 200); });
    }

    /* placeholder links in his app (social icons, privacy/terms/faq, newsletter) */
    function toast(msg) {
      var t = document.getElementById('demoToast');
      if (!t) {
        t = document.createElement('div');
        t.id = 'demoToast';
        t.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:72px;z-index:100000;' +
          'background:#1f2278;color:#fff;padding:10px 16px;border-radius:10px;font:13px/1.5 Tahoma,sans-serif;' +
          'box-shadow:0 6px 20px rgba(0,0,0,.25);direction:rtl;max-width:88vw;text-align:center';
        document.body.appendChild(t);
      }
      t.textContent = msg;
      t.style.display = 'block';
      clearTimeout(t._timer);
      t._timer = setTimeout(function () { t.style.display = 'none'; }, 2400);
    }
    document.addEventListener('click', function (e) {
      var el = e.target;
      if (!el || !el.closest) return;
      var dead = el.closest('a[href="#"], a[href=""], .newsletter-form button');
      if (dead) {
        e.preventDefault();
        toast('الصفحة دي مش جزء من النسخة التجريبية');
      }
    }, true);

    document.querySelectorAll('[data-day-offset]').forEach(function (el) {
      el.textContent = SMDemo.offsetDate(el.getAttribute('data-day-offset'));
    });

    var toggle = document.getElementById('menuToggle');
    var menu = document.getElementById('navMenu');
    if (toggle && menu) {
      toggle.addEventListener('click', function () { menu.classList.toggle('open'); });
    }

    var s = SMDemo.session();
    var wrap = document.getElementById('profileWrap');
    var loginBtn = document.getElementById('loginBtn');
    if (wrap && loginBtn) {
      if (s) {
        wrap.style.display = 'block';
        loginBtn.style.display = 'none';
        SMDemo.fillNames();
      } else {
        wrap.style.display = 'none';
        loginBtn.style.display = '';
      }
    } else if (document.getElementById('userName')) {
      SMDemo.fillNames();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
