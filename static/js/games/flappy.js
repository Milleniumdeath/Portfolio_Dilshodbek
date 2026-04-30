class FlappyGame {
  constructor(canvas, onScore, onGameOver) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.onScore = onScore; this.onGameOver = onGameOver;
    this.W = 600; this.H = 480;
    this.running = false; this.raf = null;
    this._tap = e => { e.preventDefault(); this._flap(); };
    this._key = e => { if(e.code==='Space'||e.code==='ArrowUp') { e.preventDefault(); this._flap(); } };
  }

  start() {
    this.score    = 0;
    this.state    = 'ready'; // ready | playing | dead
    this.frame    = 0;

    // Qush (kema)
    this.bird = {
      x: 120, y: this.H/2,
      vy: 0, angle: 0,
      flapFrame: 0,
      wingDir: 1,
    };

    // Trubalar
    this.pipes    = [];
    this.pipeTimer= 0;
    this.GAP      = 140;
    this.PIPE_W   = 52;
    this.PIPE_SPD = 2.2;

    // Fon yulduzlar
    this.stars = Array.from({length:80}, ()=>({
      x: Math.random()*this.W, y: Math.random()*this.H,
      r: Math.random()*1.4+0.3, a: Math.random()*0.7+0.2,
    }));
    // Parallax qatlamlar
    this.layers = [
      Array.from({length:6}, (_, i)=>({ x: i*(this.W/6), y: Math.random()*this.H*0.6, w:40+Math.random()*30, h:20+Math.random()*20, spd:0.4 })),
      Array.from({length:4}, (_, i)=>({ x: i*(this.W/4), y: Math.random()*this.H*0.5, w:60+Math.random()*40, h:30+Math.random()*30, spd:0.8 })),
    ];

    this.ground = { y: this.H-28, scrollX: 0 };

    this.running = true;
    document.addEventListener('keydown',  this._key);
    this.cv.addEventListener('touchstart', this._tap, {passive:false});
    this.cv.addEventListener('mousedown',  this._tap);
    this._buildTouchUI();
    this._loop();
  }

  destroy() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    document.removeEventListener('keydown', this._key);
    this.cv.removeEventListener('touchstart', this._tap);
    this.cv.removeEventListener('mousedown',  this._tap);
    this._removeTouchUI();
  }

  // ── TOUCH BUTTON ────────────────────────────
  _buildTouchUI() {
    this._removeTouchUI();
    const ui = document.createElement('div');
    ui.id = 'flappy-ui';
    ui.style.cssText = `position:fixed;bottom:38px;left:50%;transform:translateX(-50%);
      z-index:700;pointer-events:all;user-select:none;-webkit-user-select:none;`;
    const btn = document.createElement('button');
    btn.innerHTML = '🚀 TAP';
    btn.style.cssText = `width:130px;height:60px;border-radius:30px;
      border:2px solid rgba(0,245,255,0.45);background:rgba(0,4,16,0.75);
      color:#00f5ff;font-family:'Rajdhani',sans-serif;font-size:15px;
      font-weight:700;letter-spacing:3px;
      pointer-events:all;touch-action:none;cursor:pointer;
      backdrop-filter:blur(10px);-webkit-tap-highlight-color:transparent;`;
    btn.addEventListener('touchstart', e=>{e.preventDefault();this._flap();}, {passive:false});
    btn.addEventListener('mousedown', ()=>this._flap());
    ui.appendChild(btn);
    document.body.appendChild(ui);
    this._touchEl = ui;
  }
  _removeTouchUI() { const e=document.getElementById('flappy-ui'); if(e)e.remove(); }

  // ── FLAP ─────────────────────────────────────
  _flap() {
    if (!this.running) return;
    if (this.state === 'ready') { this.state = 'playing'; }
    if (this.state === 'dead') return;
    this.bird.vy = -7.5;
    this.bird.flapFrame = 8;
  }

  // ── PIPE YARATISH ────────────────────────────
  _addPipe() {
    const maxTop = this.ground.y - this.GAP - 60;
    const gapY = 70 + Math.random() * (maxTop - 70);
    this.pipes.push({
      x: this.W + this.PIPE_W,
      gapY,
      gap: this.GAP,
      passed: false,
    });
  }

  // ── UPDATE ────────────────────────────────────
  _update() {
    this.frame++;

    if (this.state !== 'playing') {
      // O'lik animatsiya
      if (this.state === 'dead') {
        this.bird.vy += 0.5;
        this.bird.y  += this.bird.vy;
        this.bird.angle = Math.PI/2;
      }
      return;
    }

    // Qush fizikasi
    const b = this.bird;
    b.vy    += 0.38;
    b.vy     = Math.min(b.vy, 10);
    b.y     += b.vy;
    b.angle  = Math.max(-0.4, Math.min(Math.PI/2, b.vy * 0.08));
    if (b.flapFrame > 0) b.flapFrame--;

    // Ground
    this.ground.scrollX -= this.PIPE_SPD;
    if (this.ground.scrollX < -40) this.ground.scrollX = 0;

    // Parallax
    this.layers.forEach((layer, li) => {
      layer.forEach(obj => {
        obj.x -= obj.spd;
        if (obj.x + obj.w < 0) obj.x = this.W + obj.w;
      });
    });

    // Trubalar
    this.pipeTimer++;
    if (this.pipeTimer >= 95) { this._addPipe(); this.pipeTimer = 0; }
    this.pipes.forEach(p => { p.x -= this.PIPE_SPD; });
    this.pipes = this.pipes.filter(p => p.x > -this.PIPE_W - 10);

    // Ball hisoblash
    this.pipes.forEach(p => {
      if (!p.passed && p.x + this.PIPE_W < b.x) {
        p.passed = true;
        this.score++;
        this.onScore(this.score);
        // Tezlashtirish
        if (this.score % 5 === 0) this.PIPE_SPD = Math.min(4.5, this.PIPE_SPD + 0.2);
      }
    });

    // Yerga tegish
    if (b.y + 18 >= this.ground.y) {
      b.y = this.ground.y - 18;
      this._die();
      return;
    }
    // Tepaga chiqib ketish
    if (b.y - 18 < 0) {
      b.y = 18;
      b.vy = 2;
    }

    // Truba bilan to'qnashuv
    const bx=b.x, by=b.y, br=14;
    for (const p of this.pipes) {
      const topH = p.gapY;
      const botY = p.gapY + p.gap;
      const botH = this.ground.y - botY;
      const px = p.x, pw = this.PIPE_W;

      if (bx+br > px+4 && bx-br < px+pw-4) {
        if (by-br < topH || by+br > botY) {
          this._die(); return;
        }
      }
    }
  }

  _die() {
    if (this.state === 'dead') return;
    this.state = 'dead';
    this.bird.vy = -4;
    setTimeout(() => {
      this.running = false;
      this.onGameOver(this.score);
    }, 900);
  }

  // ── DRAW ─────────────────────────────────────
  _draw() {
    const ctx = this.ctx, W=this.W, H=this.H;

    // Sci-fi ko'k fon
    const bg = ctx.createLinearGradient(0,0,0,H);
    bg.addColorStop(0, '#0a1628');
    bg.addColorStop(0.6, '#0d2040');
    bg.addColorStop(1, '#060e1a');
    ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);

    // Yulduzlar
    this.stars.forEach(st => {
      ctx.globalAlpha = st.a * (0.5 + Math.sin(this.frame*0.03 + st.x)*0.3);
      ctx.fillStyle = '#aaccff';
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;
    });

    // Parallax qatlamlari — bulut/asteroidlar
    this.layers[0].forEach(obj => {
      ctx.globalAlpha = 0.07;
      ctx.fillStyle = '#4488cc';
      ctx.beginPath(); ctx.ellipse(obj.x, obj.y, obj.w, obj.h, 0, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;
    });
    this.layers[1].forEach(obj => {
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = '#2255aa';
      ctx.beginPath(); ctx.ellipse(obj.x, obj.y, obj.w, obj.h, 0, 0, Math.PI*2); ctx.fill();
      ctx.globalAlpha = 1;
    });

    // Grid lines (sci-fi)
    ctx.strokeStyle = 'rgba(0,245,255,0.04)'; ctx.lineWidth = 1;
    for (let y=0; y<H; y+=40) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
    for (let x=0; x<W; x+=40) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }

    // Trubalar
    this._drawPipes(ctx);

    // Yer
    this._drawGround(ctx);

    // Qush
    if (this.state !== 'dead' || this.bird.y < this.ground.y) {
      this._drawBird(ctx, this.bird);
    }

    // HUD
    this._drawHUD(ctx, W, H);
  }

  _drawPipes(ctx) {
    this.pipes.forEach(p => {
      const topH = p.gapY;
      const botY = p.gapY + p.gap;
      const botH = this.ground.y - botY;
      const x = p.x, w = this.PIPE_W;
      const CAP = 14;

      // Yuqori truba
      this._drawPipe(ctx, x, 0, w, topH, 'top');
      // Pastki truba
      this._drawPipe(ctx, x, botY, w, botH, 'bot');
    });
  }

  _drawPipe(ctx, x, y, w, h, dir) {
    if (h <= 0) return;
    const capH = 14, capExtra = 5;
    const OVERLAP = 4; // ekran chetiga biroz kirgizish

    // Asosiy tana — gradient
    const tg = ctx.createLinearGradient(x, 0, x+w, 0);
    tg.addColorStop(0,   '#1a6b2a');
    tg.addColorStop(0.15,'#2e9c3e');
    tg.addColorStop(0.4, '#3dba50');
    tg.addColorStop(0.6, '#2e9c3e');
    tg.addColorStop(0.85,'#1a6b2a');
    tg.addColorStop(1,   '#0f4018');
    ctx.fillStyle = tg;
    if (dir === 'top') {
      ctx.fillRect(x, -OVERLAP, w, h - capH + OVERLAP);
    } else {
      ctx.fillRect(x, y + capH, w, h - capH + OVERLAP);
    }

    // Qopqoq (cap)
    const cg = ctx.createLinearGradient(x-capExtra, 0, x+w+capExtra, 0);
    cg.addColorStop(0,   '#1a6b2a');
    cg.addColorStop(0.12,'#2e9c3e');
    cg.addColorStop(0.38,'#4acc5c');
    cg.addColorStop(0.6, '#2e9c3e');
    cg.addColorStop(0.88,'#1a6b2a');
    cg.addColorStop(1,   '#0f4018');
    ctx.fillStyle = cg;
    if (dir === 'top') {
      ctx.fillRect(x - capExtra, h - capH, w + capExtra*2, capH);
    } else {
      ctx.fillRect(x - capExtra, y, w + capExtra*2, capH);
    }

    // Chegara
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 1.5;
    if (dir === 'top') {
      ctx.strokeRect(x, -OVERLAP, w, h - capH + OVERLAP);
      ctx.strokeRect(x-capExtra, h-capH, w+capExtra*2, capH);
    } else {
      ctx.strokeRect(x, y+capH, w, h-capH);
      ctx.strokeRect(x-capExtra, y, w+capExtra*2, capH);
    }

    // Yorug'lik refleks
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    if (dir === 'top') {
      ctx.fillRect(x+4, -OVERLAP, 6, h-capH+OVERLAP);
    } else {
      ctx.fillRect(x+4, y+capH, 6, h-capH+OVERLAP);
    }

    // Neon edge (sci-fi)
    ctx.strokeStyle = 'rgba(0,245,255,0.12)'; ctx.lineWidth = 1;
    if (dir === 'top') {
      ctx.strokeRect(x-capExtra, h-capH, w+capExtra*2, capH);
    } else {
      ctx.strokeRect(x-capExtra, y, w+capExtra*2, capH);
    }
  }

  _drawGround(ctx) {
    const gy = this.ground.y, gh = this.H - gy;
    // Yer
    const gg = ctx.createLinearGradient(0, gy, 0, this.H);
    gg.addColorStop(0, '#2a1800');
    gg.addColorStop(0.1, '#1a1200');
    gg.addColorStop(1, '#0a0800');
    ctx.fillStyle = gg; ctx.fillRect(0, gy, this.W, gh);
    // Chiziq
    ctx.fillStyle = '#3a2400'; ctx.fillRect(0, gy, this.W, 4);
    // Neon er chizig'i
    ctx.strokeStyle = 'rgba(0,245,255,0.25)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0,gy); ctx.lineTo(this.W,gy); ctx.stroke();
    // Grid yerdagi
    ctx.strokeStyle = 'rgba(0,245,255,0.06)'; ctx.lineWidth = 1;
    for (let x=this.ground.scrollX; x<this.W+40; x+=40) {
      ctx.beginPath(); ctx.moveTo(x,gy+4); ctx.lineTo(x,this.H); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,245,255,0.04)';
    for (let y=gy+4; y<this.H; y+=16) {
      ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(this.W,y); ctx.stroke();
    }
  }

  _drawBird(ctx, b) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.angle);

    const fl = b.flapFrame > 0;
    const wingY = fl ? -8 : 6;

    // Quyruq
    ctx.fillStyle = '#cc8800';
    ctx.beginPath();
    ctx.moveTo(-14, 2); ctx.lineTo(-22, -3); ctx.lineTo(-20, 8); ctx.closePath();
    ctx.fill();

    // Qanot
    ctx.fillStyle = fl ? '#ffdd44' : '#dd9900';
    ctx.beginPath();
    ctx.ellipse(-3, wingY, 10, fl?5:7, fl?-0.4:0.2, 0, Math.PI*2);
    ctx.fill();

    // Tana
    const bodyG = ctx.createRadialGradient(-2, -2, 2, 0, 0, 16);
    bodyG.addColorStop(0, '#ffe840');
    bodyG.addColorStop(0.5, '#ffcc00');
    bodyG.addColorStop(1, '#cc8800');
    ctx.fillStyle = bodyG;
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 14, 0, 0, Math.PI*2); ctx.fill();

    // Ko'z oq
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(8, -4, 7, 6, 0.2, 0, Math.PI*2); ctx.fill();
    // Ko'z qorachig'i
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.ellipse(10, -4, 3.5, 3.5, 0, 0, Math.PI*2); ctx.fill();
    // Ko'z yiltirashi
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(11, -5, 1.2, 1.2, 0, 0, Math.PI*2); ctx.fill();

    // Tumshug'i
    ctx.fillStyle = '#ff5533';
    ctx.beginPath();
    ctx.moveTo(12, -1); ctx.lineTo(22, 1); ctx.lineTo(12, 5); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#cc2200';
    ctx.beginPath(); ctx.moveTo(12, 2); ctx.lineTo(22, 3); ctx.lineTo(12, 5); ctx.fill();

    // Neon glow teri chetida
    ctx.strokeStyle = 'rgba(0,245,255,0.25)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 15, 0, 0, Math.PI*2); ctx.stroke();

    ctx.restore();
  }

  _drawHUD(ctx, W, H) {
    if (this.state === 'ready') {
      ctx.fillStyle = 'rgba(0,245,255,0.85)';
      ctx.font = 'bold 22px Orbitron, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('TAP / SPACE', W/2, H/2 - 30);
      ctx.font = '11px Share Tech Mono, monospace';
      ctx.fillStyle = 'rgba(0,245,255,0.45)';
      ctx.fillText('GAP ORQALI O\'T — YUQORI QATTIQLIKDAN EHTIYOT BO\'L', W/2, H/2);
      ctx.textAlign = 'left';
      return;
    }

    if (this.state === 'dead') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(W/2-120, H/2-60, 240, 110);
      ctx.strokeStyle = 'rgba(255,50,50,0.5)'; ctx.lineWidth=1;
      ctx.strokeRect(W/2-120, H/2-60, 240, 110);
      ctx.fillStyle = '#ff3355'; ctx.font='bold 20px Orbitron,monospace'; ctx.textAlign='center';
      ctx.fillText('GAME OVER', W/2, H/2-22);
      ctx.fillStyle = '#00f5ff'; ctx.font='16px Orbitron,monospace';
      ctx.fillText('SCORE: '+this.score, W/2, H/2+10);
      ctx.fillStyle='rgba(0,245,255,0.4)'; ctx.font='9px monospace';
      ctx.fillText('QAYTADAN BOSHLASH UCHUN RETRY', W/2, H/2+38);
      ctx.textAlign='left';
      return;
    }

    // Score
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = 'bold 32px Orbitron, monospace';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,245,255,0.4)'; ctx.shadowBlur = 12;
    ctx.fillText(this.score, W/2, 52);
    ctx.shadowBlur = 0; ctx.textAlign = 'left';

    // Tezlik ko'rsatkichi
    const spd = ((this.PIPE_SPD - 2.2) / 2.3 * 100).toFixed(0);
    ctx.fillStyle = 'rgba(0,245,255,0.4)'; ctx.font='8px monospace';
    ctx.fillText('SPD: '+Math.min(100,spd)+'%', 10, 22);
  }

  _loop() {
    if (!this.running) return;
    this._update();
    this._draw();
    this.raf = requestAnimationFrame(() => this._loop());
  }
}