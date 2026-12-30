(function () {
  const APPS = {
    hergym:   { name: 'HerGym',               sub: 'fitness coaching',   c1: '#ec4899', c2: '#8b5cf6', kicker: 'Good evening',          title: 'Ready to train?' },
    kot:      { name: 'Detawo Order Manager', sub: 'kitchen KOT',        c1: '#f97316', c2: '#ef4444', kicker: 'Kitchen · Panel 2',     title: 'KOT Orders' },
    detawo:   { name: 'DeTaWo',               sub: 'food & groceries',   c1: '#22c55e', c2: '#0d9488', kicker: 'Deliver to · Home',     title: 'What do you need?' },
    dosa:     { name: 'Dosa Idly',            sub: 'restaurant ordering', c1: '#f59e0b', c2: '#dc2626', kicker: 'Hungry?',               title: 'Dosa Idly' },
    textiles: { name: 'Storyboard Textiles',  sub: 'fabric costing & QC', c1: '#6366f1', c2: '#3b82f6', kicker: 'Costing · Style ST-118', title: 'Fabric Costing' },
    approval: { name: 'Storyboard Approval',  sub: 'approval workflow',  c1: '#14b8a6', c2: '#0ea5e9', kicker: 'Approvals',             title: '3 pending' },
    hg_trainer: { name: 'HerGym', sub: 'trainer view', c1: '#ec4899', c2: '#8b5cf6', kicker: 'Coach view', title: 'Session requests' },
    hg_call:    { name: 'HerGym', sub: 'live coaching', c1: '#ec4899', c2: '#8b5cf6', full: true },
    hg_pay:     { name: 'HerGym', sub: 'membership', c1: '#ec4899', c2: '#8b5cf6', kicker: 'Membership', title: 'Choose your plan' }
  };
  // HerGym story order: trainer accepts -> member sees approval -> live call -> payment
  const GYM = ['hg_trainer', 'hergym', 'hg_call', 'hg_pay'];
  const NOTES = {
    hg_trainer: ['New session request', 'Anitha booked 6:30 PM strength training'],
    hergym:     ['Session approved', 'Your trainer accepted the 6:30 PM session'],
    hg_call:    ['Call connected', 'Your live coaching session has started'],
    hg_pay:     ['Payment successful', 'Your Gold plan is active for 3 months'],
    kot:        ['New order', 'Table 4: 2 Masala Dosa, 1 Filter Coffee'],
    detawo:     ['DeTaWo', 'Your order is on the way'],
    dosa:       ['Dosa Idly', 'Your order is ready'],
    textiles:   ['QC approved', 'Lot 24 passed inspection'],
    approval:   ['Approval needed', 'PO-7781 is waiting for your sign-off']
  };
  const ORDER = ['hergym', 'kot', 'detawo', 'dosa', 'textiles', 'approval'];
  const INK = '#0f172a', SUB = '#64748b', LINE = '#e8edf4';
  const FONT = 'Inter, system-ui, -apple-system, Segoe UI, sans-serif';

  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  }
  function rp(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function draw(ctx, W, H, key) {
    const a = APPS[key];
    const s = W / 390, h = H / s;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.scale(s, s);
    rp(ctx, 0, 0, 390, h, 52); ctx.clip();

    const R = (x, y, w, hh, r, fill, shadow) => {
      if (shadow) { ctx.shadowColor = 'rgba(15,23,42,0.09)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; }
      rp(ctx, x, y, w, hh, r); ctx.fillStyle = fill; ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    };
    const T = (str, x, y, size, weight, color, align) => {
      ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = color;
      ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(str, x, y);
    };
    const grad = (x, y, w, hh, c1, c2) => { const g = ctx.createLinearGradient(x, y, x + w, y + hh); g.addColorStop(0, c1); g.addColorStop(1, c2); return g; };
    const pill = (str, x, y, bg, fg, alignRight) => {
      ctx.font = `700 11px ${FONT}`; const w = ctx.measureText(str).width + 20;
      const px = alignRight ? x - w : x;
      R(px, y, w, 22, 11, bg); T(str, px + 10, y + 15, 11, 700, fg); return w;
    };
    const btn = (str, x, y, w, hh, c1, c2) => {
      R(x, y, w, hh, hh / 2, grad(x, y, w, hh, c1, c2)); T(str, x + w / 2, y + hh / 2 + 5, 13, 700, '#fff', 'center');
    };
    const circle = (x, y, r, fill) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); };

    // background + header
    ctx.fillStyle = '#f3f5fa'; ctx.fillRect(0, 0, 390, h);
    if (a.full) {
      BODY[key]({ ctx, a, h, R, T, pill, btn, circle, grad });
      T('9:41', 40, 31, 15, 700, '#fff');
      R(135, 11, 120, 34, 17, '#05070b');
      R(330, 19, 26, 13, 4, 'rgba(255,255,255,0.35)'); R(332, 21, 18, 9, 2.5, '#fff');
      R(128, h - 14, 134, 5, 3, 'rgba(255,255,255,0.85)');
      ctx.restore();
      return;
    }
    R(0, -40, 390, 272, 34, grad(0, 0, 390, 230, a.c1, a.c2));
    circle(340, 40, 90, 'rgba(255,255,255,0.08)');
    circle(30, 210, 60, 'rgba(255,255,255,0.06)');

    // status bar + island
    const statusBar = () => {
      T('9:41', 40, 31, 15, 700, '#fff');
      R(135, 11, 120, 34, 17, '#05070b');
      for (let i = 0; i < 4; i++) R(300 + i * 6, 25 - i * 2.5, 4, 6 + i * 2.5, 1, '#fff');
      R(330, 19, 26, 13, 4, 'rgba(255,255,255,0.35)'); R(332, 21, 18, 9, 2.5, '#fff'); R(357, 23, 2, 5, 1, 'rgba(255,255,255,0.5)');
    };
    statusBar();

    // title
    T(a.kicker, 24, 96, 14, 500, 'rgba(255,255,255,0.82)');
    T(a.title, 24, 128, 27, 800, '#fff');
    circle(344, 110, 22, 'rgba(255,255,255,0.22)');
    T(a.name[0], 344, 116, 17, 800, '#fff', 'center');

    BODY[key]({ ctx, a, h, R, T, pill, btn, circle, grad });

    // tab bar
    R(0, h - 86, 390, 86, 0, '#ffffff');
    ctx.fillStyle = LINE; ctx.fillRect(0, h - 86, 390, 1);
    for (let i = 0; i < 4; i++) {
      const x = 58 + i * 91;
      if (i === 0) { R(x - 26, h - 76, 52, 32, 16, hexA(a.c1, 0.14)); R(x - 10, h - 70, 20, 20, 6, a.c1); }
      else R(x - 10, h - 70, 20, 20, 6, '#cbd5e1');
    }
    R(128, h - 14, 134, 5, 3, '#0f172a');
    ctx.restore();
  }

  const BODY = {
    hergym({ ctx, a, R, T, pill, btn, circle }) {
      R(20, 168, 350, 152, 22, '#fff', true);
      pill('● LIVE', 36, 186, '#fee2e2', '#dc2626');
      T('Live coaching session', 36, 232, 18, 800, INK);
      T('Trainer approved · 6:30 PM', 36, 254, 13, 500, SUB);
      btn('Join video call', 36, 270, 176, 36, a.c1, a.c2);
      circle(316, 244, 36, hexA(a.c1, 0.14));
      R(300, 234, 24, 20, 5, a.c1);
      ctx.beginPath(); ctx.moveTo(326, 240); ctx.lineTo(336, 234); ctx.lineTo(336, 254); ctx.lineTo(326, 248); ctx.closePath(); ctx.fillStyle = a.c1; ctx.fill();

      const stats = [['Sessions', '12'], ['Streak', '5 days']];
      stats.forEach((st, i) => {
        const x = 20 + i * 118;
        R(x, 336, 108, 96, 18, '#fff', true);
        T(st[0], x + 14, 362, 12, 600, SUB);
        T(st[1], x + 14, 402, i ? 22 : 28, 800, INK);
      });
      R(256, 336, 114, 96, 18, '#fff', true);
      ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(313, 384, 26, 0, Math.PI * 2); ctx.strokeStyle = '#eef2f7'; ctx.stroke();
      ctx.beginPath(); ctx.arc(313, 384, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.78); ctx.strokeStyle = a.c1; ctx.stroke();
      T('78%', 313, 389, 13, 800, INK, 'center');

      R(20, 448, 350, 94, 20, '#fff', true);
      T('Membership', 36, 476, 12, 600, SUB);
      T('Gold · 3 months', 36, 504, 18, 800, INK);
      T('Paid via Razorpay ✓', 36, 526, 12, 700, '#2563eb');
      pill('Active', 354, 464, '#dcfce7', '#16a34a', true);

      R(20, 558, 350, 150, 20, '#fff', true);
      T('Program progress', 36, 588, 15, 800, INK);
      [['Strength', 0.72], ['Cardio', 0.55], ['Mobility', 0.84]].forEach((b, i) => {
        const y = 606 + i * 32;
        T(b[0], 36, y + 13, 12, 600, SUB);
        R(126, y + 4, 226, 10, 5, '#eef2f7');
        R(126, y + 4, 226 * b[1], 10, 5, a.c1);
      });
    },

    kot({ a, R, T, pill, btn }) {
      R(20, 168, 350, 52, 16, '#fff', true);
      T('6 active tickets', 36, 200, 14, 800, INK);
      pill('Stock synced ✓', 354, 183, '#dcfce7', '#16a34a', true);
      const tickets = [
        { id: '#KOT-1042', t: 'Table 4 · Dine-in', items: ['2× Masala Dosa', 'Less spicy, extra chutney'], time: '04:12', cooking: 0.62 },
        { id: '#KOT-1043', t: 'Takeaway', items: ['3× Idly Vada', '1× Ven Pongal'], time: '00:45' },
        { id: '#KOT-1044', t: 'Table 9 · Dine-in', items: ['1× Ghee Roast', '2× Filter Coffee'], time: '00:10' }
      ];
      tickets.forEach((k, i) => {
        const y = 236 + i * 162;
        R(20, y, 350, 150, 20, '#fff', true);
        R(20, y + 18, 4, 40, 2, a.c1);
        T(k.id, 36, y + 32, 15, 800, INK);
        T(k.t, 36, y + 52, 12, 600, SUB);
        pill('⏱ ' + k.time, 354, y + 16, '#ffedd5', '#c2410c', true);
        T(k.items[0], 36, y + 80, 13, 600, INK);
        T(k.items[1], 36, y + 98, 12, i === 0 ? 500 : 600, i === 0 ? '#c2410c' : INK);
        if (k.cooking) {
          R(36, y + 114, 318, 8, 4, '#f1f5f9');
          R(36, y + 114, 318 * k.cooking, 8, 4, a.c1);
          T('Cooking · 62%', 36, y + 140, 12, 700, a.c1);
        } else {
          btn('Start cooking', 36, y + 106, 150, 32, a.c1, a.c2);
          R(196, y + 106, 120, 32, 16, '#f1f5f9');
          T('Print KOT', 256, y + 127, 12, 700, INK, 'center');
        }
      });
    },

    detawo({ a, R, T, pill, circle }) {
      R(20, 168, 350, 50, 16, '#fff', true);
      T('⌕', 34, 200, 20, 700, '#94a3b8');
      T('Search food, groceries…', 60, 198, 14, 500, '#94a3b8');
      const cats = [['Food', '#f97316'], ['Groceries', '#22c55e'], ['Fresh', '#ef4444'], ['More', '#6366f1']];
      cats.forEach((c, i) => {
        const x = 20 + i * 89;
        R(x, 234, 81, 88, 18, '#fff', true);
        circle(x + 40, 266, 18, hexA(c[1], 0.15));
        circle(x + 40, 266, 8, c[1]);
        T(c[0], x + 40, 306, 12, 700, INK, 'center');
      });
      R(20, 338, 350, 170, 20, '#fff', true);
      T('Order #DT-2291', 36, 368, 15, 800, INK);
      pill('● Live', 354, 352, '#dcfce7', '#16a34a', true);
      R(56, 414, 278, 4, 2, '#e2e8f0');
      R(56, 414, 186, 4, 2, a.c1);
      ['Placed', 'Accepted', 'Preparing', 'On the way'].forEach((l, i) => {
        const x = 56 + i * 92.7;
        circle(x, 416, 9, i <= 2 ? a.c1 : '#e2e8f0');
        if (i <= 2) T('✓', x, 420, 10, 800, '#fff', 'center');
        T(l, x, 448, 11, 600, i <= 2 ? INK : SUB, 'center');
      });
      T('Arriving in ~18 min', 36, 488, 13, 600, SUB);
      T('Order again', 20, 544, 16, 800, INK);
      [['Veg Biryani', '₹180', '#fed7aa'], ['Fresh Fruits', '₹120', '#bbf7d0']].forEach((p, i) => {
        const x = 20 + i * 183;
        R(x, 558, 167, 150, 18, '#fff', true);
        R(x + 12, 570, 143, 70, 12, p[2]);
        T(p[0], x + 14, 664, 14, 700, INK);
        T(p[1], x + 14, 688, 13, 800, a.c1);
        R(x + 125, 668, 28, 28, 9, a.c1); T('+', x + 139, 688, 18, 700, '#fff', 'center');
      });
    },

    dosa({ a, R, T, circle }) {
      R(20, 168, 350, 110, 22, '#fff', true);
      T("Today's special", 36, 198, 12, 700, a.c2);
      T('Ghee Podi Dosa', 36, 226, 20, 800, INK);
      T('Crispy · 3 chutneys & sambar', 36, 248, 12, 500, SUB);
      circle(318, 223, 38, '#fef3c7'); circle(318, 223, 27, '#fbbf24'); circle(318, 223, 12, '#f59e0b');
      T('Menu', 20, 312, 16, 800, INK);
      ['Dosa', 'Idly', 'Combos', 'Drinks'].forEach((c, i) => {
        const x = 20 + i * 82;
        R(x, 324, 74, 28, 14, i === 0 ? a.c1 : '#fff', i !== 0);
        T(c, x + 37, 343, 12, 700, i === 0 ? '#fff' : INK, 'center');
      });
      [['Masala Dosa', 'Potato masala, crisp', '₹90'], ['Idly (2 pcs)', 'Soft, steamed', '₹50'], ['Medu Vada', 'With coconut chutney', '₹40'], ['Filter Coffee', 'Strong & frothy', '₹30']].forEach((m, i) => {
        const y = 366 + i * 82;
        R(20, y, 350, 72, 18, '#fff', true);
        circle(56, y + 36, 22, i % 2 ? '#fde68a' : '#fed7aa');
        T(m[0], 90, y + 31, 14, 700, INK);
        T(m[1], 90, y + 51, 12, 500, SUB);
        T(m[2], 300, y + 42, 14, 800, INK, 'right');
        R(316, y + 22, 40, 28, 10, i < 2 ? a.c1 : hexA(a.c1, 0.15));
        T(i < 2 ? '1' : '+', 336, y + 41, 14, 800, i < 2 ? '#fff' : a.c2, 'center');
      });
      ctx_btn(R, T, a);
    },

    textiles({ ctx, a, R, T, pill, btn }) {
      R(20, 168, 350, 120, 22, '#fff', true);
      T('Cost per metre', 36, 196, 12, 600, SUB);
      T('₹ 186.40', 36, 234, 30, 800, INK);
      pill('Margin 18.5%', 354, 182, '#e0e7ff', '#4338ca', true);
      const seg = [[0.42, a.c1], [0.24, '#22c55e'], [0.20, '#f59e0b'], [0.14, '#ec4899']];
      ctx.save(); rp(ctx, 36, 254, 318, 14, 7); ctx.clip();
      let x = 36; seg.forEach(sg => { ctx.fillStyle = sg[1]; ctx.fillRect(x, 254, 318 * sg[0], 14); x += 318 * sg[0]; });
      ctx.restore();

      R(20, 304, 350, 196, 20, '#fff', true);
      T('Breakdown', 36, 332, 15, 800, INK);
      [['Yarn', '₹ 78.30'], ['Dyeing', '₹ 44.70'], ['Process', '₹ 37.20'], ['Margin', '₹ 26.20']].forEach((r, i) => {
        const y = 350 + i * 36;
        if (i) { ctx.fillStyle = LINE; ctx.fillRect(36, y, 318, 1); }
        R(36, y + 13, 10, 10, 3, seg[i][1]);
        T(r[0], 56, y + 23, 13, 600, INK);
        T(r[1], 354, y + 23, 13, 800, INK, 'right');
      });

      R(20, 516, 350, 86, 20, '#fff', true);
      T('QC inspection', 36, 544, 12, 600, SUB);
      T('Lot 24 · 0 defects', 36, 570, 16, 800, INK);
      pill('Approved ✓', 354, 534, '#dcfce7', '#16a34a', true);
      btn('Share PDF on WhatsApp', 20, 620, 350, 52, '#22c55e', '#15803d');
    },

    hg_trainer({ a, R, T, pill, btn, circle }) {
      R(20, 168, 350, 60, 18, '#fff', true);
      T('Today', 36, 194, 12, 600, SUB);
      T('4 sessions, 2 waiting', 36, 214, 15, 800, INK);
      pill('Online', 354, 184, '#dcfce7', '#16a34a', true);
      [['Anitha', 'Strength, 6:30 PM', 0], ['Divya', 'Mobility, 7:15 PM', 0], ['Keerthana', 'Cardio, 5:30 PM', 1]].forEach((r, i) => {
        const y = 244 + i * 140;
        R(20, y, 350, 128, 20, '#fff', true);
        circle(56, y + 38, 20, hexA(a.c1, 0.15));
        T(r[0][0], 56, y + 44, 16, 800, a.c1, 'center');
        T(r[0], 86, y + 34, 15, 800, INK);
        T(r[1], 86, y + 54, 12, 500, SUB);
        if (r[2]) {
          pill('Accepted', 354, y + 22, '#dcfce7', '#16a34a', true);
          btn('Start video call', 36, y + 74, 318, 38, a.c1, a.c2);
        } else {
          pill('New', 354, y + 22, hexA(a.c1, 0.14), a.c1, true);
          btn('Accept', 36, y + 74, 152, 38, a.c1, a.c2);
          R(198, y + 74, 156, 38, 19, '#f1f5f9');
          T('Decline', 276, y + 98, 13, 800, INK, 'center');
        }
      });
      R(20, 668, 350, 76, 18, '#fff', true);
      T('Assessments due', 36, 696, 12, 600, SUB);
      T('3 members this week', 36, 722, 15, 800, INK);
    },

    hg_call({ ctx, a, h, R, T, circle, grad }) {
      R(0, 0, 390, h, 0, grad(0, 0, 0, h, '#311246', '#0c0918'));
      circle(195, 300, 150, hexA(a.c1, 0.10));
      circle(195, 330, 66, hexA(a.c1, 0.45));
      R(92, 410, 206, 300, 103, hexA(a.c2, 0.40));
      R(20, 58, 350, 48, 24, 'rgba(255,255,255,0.12)');
      circle(44, 82, 6, '#ef4444');
      T('Live coaching', 58, 87, 14, 700, '#fff');
      T('12:48', 354, 87, 14, 700, '#fff', 'right');
      R(258, 124, 112, 156, 18, '#3e2b62');
      circle(314, 186, 24, 'rgba(255,255,255,0.28)');
      R(286, 220, 56, 52, 26, 'rgba(255,255,255,0.20)');
      T('You', 270, 270, 11, 700, 'rgba(255,255,255,0.8)');
      R(20, 612, 128, 34, 17, 'rgba(0,0,0,0.38)');
      T('Your trainer', 36, 634, 13, 700, '#fff');
      R(36, h - 138, 318, 76, 38, 'rgba(255,255,255,0.12)');
      const cy = h - 100;
      [86, 154, 222].forEach(x => circle(x, cy, 25, 'rgba(255,255,255,0.18)'));
      R(81, cy - 12, 10, 18, 5, '#fff');
      R(144, cy - 7, 15, 14, 3, '#fff');
      ctx.beginPath(); ctx.moveTo(160, cy - 2); ctx.lineTo(166, cy - 6); ctx.lineTo(166, cy + 6); ctx.lineTo(160, cy + 2); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#fff';
      ctx.beginPath(); ctx.arc(222, cy, 9, 0.3, Math.PI * 1.7); ctx.stroke();
      circle(304, cy, 27, '#ef4444');
      R(292, cy - 4, 24, 9, 4.5, '#fff');
    },

    hg_pay({ ctx, a, R, T, pill, btn, circle }) {
      [['Monthly', '1 month', '₹1,499', 0], ['Quarterly', '3 months', '₹3,999', 1], ['Yearly', '12 months', '₹12,999', 0]].forEach((p, i) => {
        const y = 170 + i * 104;
        R(20, y, 350, 92, 20, '#fff', true);
        if (p[3]) { rp(ctx, 21, y + 1, 348, 90, 20); ctx.lineWidth = 2; ctx.strokeStyle = a.c1; ctx.stroke(); }
        circle(48, y + 46, 11, p[3] ? a.c1 : '#cbd5e1');
        circle(48, y + 46, p[3] ? 4.5 : 8, '#fff');
        T(p[0], 72, y + 42, 16, 800, INK);
        T(p[1], 72, y + 63, 12, 500, SUB);
        if (p[3]) pill('Best value', 354, y + 14, hexA(a.c1, 0.14), a.c1, true);
        T(p[2], 354, y + (p[3] ? 70 : 54), 18, 800, INK, 'right');
      });
      R(20, 490, 350, 128, 20, '#fff', true);
      T('Included', 36, 518, 13, 800, INK);
      ['Live video coaching', 'Programme and assessment tracking', 'Session booking with your trainer'].forEach((t, i) => {
        const y = 540 + i * 26;
        circle(44, y + 6, 8, hexA(a.c1, 0.16));
        T('✓', 44, y + 10, 10, 800, a.c1, 'center');
        T(t, 60, y + 11, 13, 600, INK);
      });
      btn('Pay ₹3,999 with Razorpay', 20, 636, 350, 54, a.c1, a.c2);
      T('Your plan activates as soon as payment succeeds', 195, 716, 12, 500, SUB, 'center');
    },

    approval({ a, R, T, pill, btn, circle }) {
      R(20, 168, 350, 66, 18, '#fff', true);
      circle(50, 201, 17, hexA(a.c1, 0.15));
      circle(50, 199, 7, a.c1); R(46, 205, 8, 4, 2, a.c1);
      T('New request · Purchase', 78, 196, 13, 800, INK);
      T('PO-7781 · just now', 78, 216, 12, 500, SUB);
      const list = [
        ['Purchase Order PO-7781', 'Purchase · ₹2,40,000'],
        ['Leave request · 2 days', 'HR · 12–13 Jan'],
        ['Expense claim EX-219', 'Sales · ₹8,450', true]
      ];
      list.forEach((it, i) => {
        const y = 250 + i * 126;
        R(20, y, 350, 112, 20, '#fff', true);
        T(it[0], 36, y + 30, 15, 800, INK);
        T(it[1], 36, y + 50, 12, 500, SUB);
        if (it[2]) {
          pill('Approved ✓', 36, y + 70, '#dcfce7', '#16a34a');
          T('Signed off in 1 tap', 354, y + 85, 12, 600, SUB, 'right');
        } else {
          btn('Approve', 36, y + 64, 152, 34, a.c1, a.c2);
          R(198, y + 64, 156, 34, 17, '#fee2e2');
          T('Reject', 276, y + 86, 13, 800, '#dc2626', 'center');
        }
      });
    }
  };

  function ctx_btn(R, T, a) {
    // floating cart bar for Dosa Idly
    R(20, 696, 350, 52, 18, a.c2);
    T('2 items · ₹140', 40, 728, 14, 800, '#fff');
    T('View cart →', 350, 728, 14, 800, '#fff', 'right');
  }

  const cache = {};
  function render(key, W, H) {
    W = W || 600; H = H || 1300;
    const id = key + W;
    if (cache[id]) return cache[id];
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    draw(c.getContext('2d'), W, H, key);
    return (cache[id] = c);
  }
  function paintAll() {
    document.querySelectorAll('canvas[data-app]').forEach(cv => {
      const ctx = cv.getContext('2d');
      draw(ctx, cv.width, cv.height, cv.dataset.app);
    });
  }
  function clearCache() { for (const k in cache) delete cache[k]; }

  window.PhoneScreens = { APPS, ORDER, GYM, NOTES, render, draw, paintAll, clearCache, rp, hexA };

  paintAll();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { clearCache(); paintAll(); window.dispatchEvent(new Event('screens-ready')); });
  }
})();
