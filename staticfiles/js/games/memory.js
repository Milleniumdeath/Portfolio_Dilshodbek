class MemoryGame {
  constructor(canvas, onScore, onGameOver) {
    this.cv=canvas; this.ctx=canvas.getContext('2d');
    this.onScore=onScore; this.onGameOver=onGameOver;
    this.ICONS=['⚙','◈','⬡','◎','⊕','✦','⌬','◉','⊞','❋','⊛','◆'];
    this.TIME_LIMIT = 60; // soniya
    this._click=e=>this._handleClick(e); this._touch=e=>{e.preventDefault();const t=e.changedTouches[0];this._handleClick(t);};
  }

  start() {
    this.level=1; this.score=0; this.tries=0;
    this.timeLeft=this.TIME_LIMIT;
    this.startTime=Date.now();
    this._buildGrid();
    this.running=true;
    this.cv.addEventListener('click', this._click); this.cv.addEventListener('touchend', this._touch, {passive:false});
    // Vaqt hisoblagichi
    this._timerInterval = setInterval(()=>{
      if(!this.running) return;
      this.timeLeft--;
      if(this.timeLeft <= 0){
        this.timeLeft = 0;
        this.running = false;
        clearInterval(this._timerInterval);
        this.onGameOver(this.score, {time: this.TIME_LIMIT, tries: this.tries});
      }
    }, 1000);
    this._loop();
  }

  destroy() {
    this.running=false;
    cancelAnimationFrame(this.raf);
    clearInterval(this._timerInterval);
    this.cv.removeEventListener('click', this._click); this.cv.removeEventListener('touchend', this._touch);
  }

  _buildGrid() {
    const pairs=4+this.level*2;
    const icons=this.ICONS.slice(0, pairs);
    let arr=[...icons,...icons]; arr.sort(()=>Math.random()-.5);
    const cols=Math.ceil(Math.sqrt(arr.length));
    const rows=Math.ceil(arr.length/cols);
    this.cols=cols; this.rows=rows;
    this.cards=arr.map(ic=>({icon:ic,flipped:false,matched:false}));
    this.revealed=[]; this.locked=false;
    this._layout();
    // Boshida kartalarni ko'rsatib yashiramiz
    this.cards.forEach(c=>c.flipped=true);
    this.showAll=true;
    const peekTime = Math.max(800, 1500 - this.level*100);
    setTimeout(()=>{
      this.cards.forEach(c=>c.flipped=false);
      this.showAll=false;
    }, peekTime);
  }

  _layout() {
    const pw=600,ph=480,pad=14,gap=8;
    const cw=Math.floor((pw-pad*2-gap*(this.cols-1))/this.cols);
    const ch=Math.floor((ph-80-pad*2-gap*(this.rows-1))/this.rows);
    const totalW=this.cols*(cw+gap)-gap;
    const totalH=this.rows*(ch+gap)-gap;
    const ox=(pw-totalW)/2, oy=60+(ph-60-totalH)/2;
    this.cards.forEach((c,i)=>{
      const col=i%this.cols, row=Math.floor(i/this.cols);
      c.x=ox+col*(cw+gap); c.y=oy+row*(ch+gap); c.w=cw; c.h=ch;
    });
  }

  _handleClick(e) {
    if(this.locked||this.showAll||!this.running) return;
    const rect=this.cv.getBoundingClientRect();
    const mx=e.clientX-rect.left, my=e.clientY-rect.top;
    const card=this.cards.find(c=>!c.flipped&&!c.matched&&mx>=c.x&&mx<=c.x+c.w&&my>=c.y&&my<=c.y+c.h);
    if(!card) return;
    card.flipped=true; this.tries++;
    this.revealed.push(card);
    if(this.revealed.length===2){
      this.locked=true;
      const [a,b]=this.revealed;
      if(a.icon===b.icon){
        a.matched=b.matched=true; this.revealed=[];
        // Ko'p vaqt qolsa ko'p ball
        const timeBonus = Math.floor(this.timeLeft / 10);
        const pts=Math.max(10,100-this.tries*3) + timeBonus*5;
        this.score+=pts; this.onScore(this.score);
        this.locked=false;
        if(this.cards.every(c=>c.matched)){
          setTimeout(()=>{ this.level++; this._buildGrid(); }, 500);
        }
      } else {
        setTimeout(()=>{ a.flipped=b.flipped=false; this.revealed=[]; this.locked=false; }, 800);
      }
    }
  }

  _loop() {
    if(!this.running) return;
    this._draw();
    this.raf=requestAnimationFrame(()=>this._loop());
  }

  _draw() {
    const ctx=this.ctx, w=600, h=480;
    ctx.fillStyle='#000814'; ctx.fillRect(0,0,w,h);
    // Grid bg
    ctx.strokeStyle='rgba(0,245,255,0.03)'; ctx.lineWidth=0.5;
    for(let x=0;x<w;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for(let y=0;y<h;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}

    // Kartalar
    this.cards.forEach(c=>{
      ctx.save();
      if(c.matched){
        ctx.fillStyle='rgba(0,255,136,0.1)';
        ctx.strokeStyle='rgba(0,255,136,0.35)';
      } else if(c.flipped){
        ctx.fillStyle='rgba(0,245,255,0.1)';
        ctx.strokeStyle='rgba(0,245,255,0.55)';
      } else {
        ctx.fillStyle='rgba(0,4,16,0.85)';
        ctx.strokeStyle='rgba(0,245,255,0.2)';
      }
      ctx.lineWidth=1;
      ctx.fillRect(c.x,c.y,c.w,c.h);
      ctx.strokeRect(c.x,c.y,c.w,c.h);
      if(c.flipped||c.matched){
        const fs=Math.min(c.w,c.h)*0.42;
        ctx.font=`${fs}px serif`;
        ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.globalAlpha=c.matched?0.65:1;
        ctx.fillText(c.icon, c.x+c.w/2, c.y+c.h/2);
        ctx.globalAlpha=1;
      } else {
        ctx.strokeStyle='rgba(0,245,255,0.07)'; ctx.lineWidth=0.5;
        ctx.strokeRect(c.x+4,c.y+4,c.w-8,c.h-8);
        ctx.strokeRect(c.x+8,c.y+8,c.w-16,c.h-16);
      }
      ctx.textAlign='left'; ctx.textBaseline='alphabetic';
      ctx.restore();
    });

    // HUD
    ctx.fillStyle='rgba(0,245,255,0.4)'; ctx.font='10px Orbitron,monospace';
    ctx.fillText('LEVEL: '+this.level, 10, 20);
    ctx.fillText('TRIES: '+this.tries, 200, 20);
    ctx.fillText('SCORE: '+this.score, 390, 20);

    // VAQT CHEKLOVI - katta ko'rinadi
    const pct = this.timeLeft / this.TIME_LIMIT;
    const barW = w - 20;
    // Bar background
    ctx.fillStyle='rgba(0,245,255,0.08)';
    ctx.fillRect(10, h-18, barW, 6);
    // Bar fill — rangni vaqtga qarab o'zgartirish
    let barColor;
    if(pct > 0.5)      barColor = '#00f5ff';
    else if(pct > 0.25) barColor = '#ffaa00';
    else                barColor = '#ff3355';
    ctx.fillStyle = barColor;
    ctx.fillRect(10, h-18, barW * pct, 6);
    ctx.shadowColor = barColor; ctx.shadowBlur = 8;
    ctx.fillRect(10, h-18, barW * pct, 6);
    ctx.shadowBlur = 0;

    // Vaqt matni
    const urgent = this.timeLeft <= 10;
    ctx.fillStyle = urgent ? '#ff3355' : barColor;
    ctx.font = urgent ? 'bold 13px Orbitron,monospace' : '10px Orbitron,monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      urgent ? `⚠ ${this.timeLeft}s ⚠` : `TIME: ${this.timeLeft}s`,
      w/2, h-24
    );
    ctx.textAlign = 'left';

    // Level complete flash
    if(this.cards.length && this.cards.every(c=>c.matched)){
      ctx.fillStyle='rgba(0,255,136,0.12)'; ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#00ff88'; ctx.font='bold 22px Orbitron,monospace';
      ctx.textAlign='center';
      ctx.fillText('LEVEL '+(this.level-1)+' COMPLETE! +TIME BONUS', w/2, h/2);
      ctx.textAlign='left';
    }
  }
}