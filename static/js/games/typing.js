class TypingGame {
  constructor(canvas, onScore, onGameOver) {
    this.cv=canvas; this.ctx=canvas.getContext('2d');
    this.onScore=onScore; this.onGameOver=onGameOver;
    this.running=false; this.raf=null;
    this.WORDS=['django','python','backend','api','server','database','redis','docker','nginx','celery','jwt','async','query','model','view','url','admin','orm','sql','git','linux','bash','json','rest','crud','auth','cache','task','signal','middleware','serializer','migration','endpoint','request','response','timeout','socket','deploy','debug','test','lambda','class','function','import','return','async','await'];
    this._keyHandler=e=>this._handleKey(e);
  }
  start() {
    this.score=0; this.typed=''; this.targets=[]; this.started=false;
    this.startTime=null; this.correctWords=0; this.totalChars=0;
    this.timeLeft=60; this.timer=null; this.combo=0;
    this._spawnWord(); this._spawnWord(); this._spawnWord();
    document.addEventListener('keydown',this._keyHandler);
    this.running=true; this._loop();
  }
  destroy() { this.running=false; cancelAnimationFrame(this.raf); clearInterval(this.timer); document.removeEventListener('keydown',this._keyHandler); }
  _randWord() { return this.WORDS[Math.floor(Math.random()*this.WORDS.length)]; }
  _spawnWord() {
    this.targets.push({word:this._randWord(),x:60+Math.random()*480,y:-20,spd:0.5+Math.random()*0.8,typed:0,alpha:1});
  }
  _handleKey(e) {
    if(!this.running) return;
    if(e.key==='Backspace'){ this.typed=this.typed.slice(0,-1); return; }
    if(e.key.length!==1) return;
    if(!this.started){ this.started=true; this.startTime=Date.now(); this.timer=setInterval(()=>{ this.timeLeft--; if(this.timeLeft<=0){ clearInterval(this.timer); this.running=false; this.onGameOver(this.score,{wpm:this._wpm()}); } },1000); }
    this.typed+=e.key;
    const match=this.targets.find(t=>t.word.startsWith(this.typed));
    if(match) {
      match.typed=this.typed.length;
      if(this.typed===match.word){
        this.correctWords++; this.totalChars+=match.word.length; this.combo++;
        const pts=match.word.length*10*this.combo;
        this.score+=pts; this.onScore(this.score);
        this.targets=this.targets.filter(t=>t!==match);
        this._spawnWord(); this.typed='';
      }
    } else { this.typed=''; this.combo=0; }
  }
  _wpm() { if(!this.startTime) return 0; const mins=(Date.now()-this.startTime)/60000; return Math.round((this.correctWords||0)/Math.max(mins,0.01)); }
  _loop() {
    if(!this.running) return;
    this._update(); this._draw();
    this.raf=requestAnimationFrame(()=>this._loop());
  }
  _update() {
    this.targets.forEach(t=>{ t.y+=t.spd; });
    const fallen=this.targets.filter(t=>t.y>480);
    if(fallen.length){ this.combo=0; fallen.forEach(t=>{ this.targets=this.targets.filter(x=>x!==t); this._spawnWord(); }); }
    if(this.targets.length<4) this._spawnWord();
  }
  _draw() {
    const ctx=this.ctx,w=600,h=480;
    ctx.fillStyle='#000814'; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='rgba(0,245,255,0.03)'; ctx.lineWidth=0.5;
    for(let x=0;x<w;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for(let y=0;y<h;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}

    // Targets
    this.targets.forEach(t=>{
      ctx.font='bold 16px "Share Tech Mono",monospace';
      const full=t.word, done=full.slice(0,t.typed), rest=full.slice(t.typed);
      const fx=ctx.measureText(full).width;
      const dx=t.x-fx/2;
      const progress=t.y/h;
      // Glow on match
      const isMatch=this.typed.length>0&&full.startsWith(this.typed);
      if(isMatch){ ctx.shadowColor='#00f5ff'; ctx.shadowBlur=14; }
      ctx.fillStyle='#00ff88'; ctx.fillText(done,dx,t.y);
      ctx.fillStyle=isMatch?'#fff':'rgba(0,245,255,0.7)';
      ctx.fillText(rest,dx+ctx.measureText(done).width,t.y);
      ctx.shadowBlur=0;
      // danger bar
      if(progress>0.7){ ctx.fillStyle=`rgba(255,50,50,${(progress-0.7)/0.3*0.6})`; ctx.fillRect(t.x-fx/2-4,t.y+4,fx+8,3); }
    });

    // Input bar
    const barY=h-28;
    ctx.fillStyle='rgba(0,245,255,0.06)'; ctx.fillRect(40,barY-18,w-80,22);
    ctx.strokeStyle='rgba(0,245,255,0.25)'; ctx.lineWidth=1; ctx.strokeRect(40,barY-18,w-80,22);
    ctx.fillStyle='#00f5ff'; ctx.font='14px "Share Tech Mono",monospace';
    ctx.fillText('> '+this.typed+'█',48,barY);

    // HUD
    ctx.fillStyle='rgba(0,245,255,0.4)'; ctx.font='10px Orbitron,monospace';
    const wpm=this._wpm();
    ctx.fillText('TIME: '+this.timeLeft+'s',10,20);
    ctx.fillText('WPM: '+wpm,200,20);
    ctx.fillText('COMBO: x'+this.combo,380,20);
    if(!this.started){ ctx.fillStyle='rgba(0,245,255,0.2)'; ctx.font='13px Orbitron,monospace'; ctx.textAlign='center'; ctx.fillText('TYPING BOSHLANISHI UCHUN YOZING',w/2,h/2); ctx.textAlign='left'; }
  }
}
