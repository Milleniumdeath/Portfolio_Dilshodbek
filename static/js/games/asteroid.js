class AsteroidGame {
  constructor(canvas, onScore, onGameOver) {
    this.cv=canvas; this.ctx=canvas.getContext('2d');
    this.onScore=onScore; this.onGameOver=onGameOver;
    this.running=false; this.raf=null; this.keys={};
    this._keyDown = e=>{ this.keys[e.key]=true; if(e.key===' ') e.preventDefault(); };
    this._keyUp   = e=>{ this.keys[e.key]=false; };
  }
  start() {
    this.score=0; this.lives=3; this.level=1;
    this.ship={x:300,y:420,angle:-Math.PI/2,vx:0,vy:0,inv:0};
    this.bullets=[]; this.asteroids=[]; this.particles=[];
    this.shootCooldown=0; this.spawnTimer=0;
    this._spawnWave(); this.running=true;
    document.addEventListener('keydown',this._keyDown);
    document.addEventListener('keyup',this._keyUp);
    this._loop();
  }
  destroy() {
    this.running=false; cancelAnimationFrame(this.raf);
    document.removeEventListener('keydown',this._keyDown);
    document.removeEventListener('keyup',this._keyUp);
  }
  _spawnWave() {
    const n=3+this.level*2;
    for(let i=0;i<n;i++){
      let x,y;
      do{x=Math.random()*600;y=Math.random()*480;}while(Math.hypot(x-this.ship.x,y-this.ship.y)<80);
      const spd=0.5+Math.random()*1+this.level*0.2;
      const ang=Math.random()*Math.PI*2;
      this.asteroids.push({x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,r:20+Math.random()*20,hp:3,ang:0,rspd:(Math.random()-.5)*0.04});
    }
  }
  _loop() {
    if(!this.running) return;
    this._update(); this._draw();
    this.raf=requestAnimationFrame(()=>this._loop());
  }
  _update() {
    const ship=this.ship;
    if(this.keys['ArrowLeft'])  ship.angle-=0.06;
    if(this.keys['ArrowRight']) ship.angle+=0.06;
    if(this.keys['ArrowUp'])    { ship.vx+=Math.cos(ship.angle)*0.25; ship.vy+=Math.sin(ship.angle)*0.25; }
    ship.vx*=0.97; ship.vy*=0.97;
    ship.x=(ship.x+ship.vx+600)%600; ship.y=(ship.y+ship.vy+480)%480;
    if(ship.inv>0) ship.inv--;
    if(this.shootCooldown>0) this.shootCooldown--;
    if((this.keys[' ']||this.keys['ArrowUp'])&&this.keys[' ']&&this.shootCooldown===0) {
      this.bullets.push({x:ship.x+Math.cos(ship.angle)*14,y:ship.y+Math.sin(ship.angle)*14,vx:Math.cos(ship.angle)*9+ship.vx,vy:Math.sin(ship.angle)*9+ship.vy,life:50});
      this.shootCooldown=12;
    }
    // Bullets
    this.bullets=this.bullets.filter(b=>{b.x+=b.vx;b.y+=b.vy;b.life--;return b.life>0&&b.x>0&&b.x<600&&b.y>0&&b.y<480;});
    // Asteroids
    this.asteroids.forEach(a=>{a.x=(a.x+a.vx+600)%600;a.y=(a.y+a.vy+480)%480;a.ang+=a.rspd;});
    // Collisions bullet-asteroid
    this.bullets=this.bullets.filter(b=>{
      const hit=this.asteroids.findIndex(a=>Math.hypot(a.x-b.x,a.y-b.y)<a.r);
      if(hit===-1) return true;
      const a=this.asteroids[hit]; a.hp--;
      this._burst(a.x,a.y,5,'#00f5ff');
      if(a.hp<=0){ this.score+=Math.round(50/a.r*20); this.onScore(this.score); this._burst(a.x,a.y,12,'#00ff88'); this.asteroids.splice(hit,1); }
      return false;
    });
    // Ship-asteroid collision
    if(ship.inv===0) {
      const hit=this.asteroids.some(a=>Math.hypot(a.x-ship.x,a.y-ship.y)<a.r+10);
      if(hit){ this.lives--; ship.inv=120; this._burst(ship.x,ship.y,16,'#ff3355'); if(this.lives<=0){this.running=false;this.onGameOver(this.score);return;} }
    }
    // Particles
    this.particles=this.particles.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.life--;return p.life>0;});
    if(this.asteroids.length===0){ this.level++; this._spawnWave(); }
  }
  _burst(x,y,n,col) {
    for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=1+Math.random()*3;this.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:20+Math.random()*20,col});}
  }
  _draw() {
    const ctx=this.ctx,w=600,h=480;
    ctx.fillStyle='#000814'; ctx.fillRect(0,0,w,h);
    // Grid bg
    ctx.strokeStyle='rgba(0,245,255,0.03)'; ctx.lineWidth=0.5;
    for(let x=0;x<w;x+=30){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for(let y=0;y<h;y+=30){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    // Particles
    this.particles.forEach(p=>{
      ctx.globalAlpha=p.life/40; ctx.fillStyle=p.col;
      ctx.fillRect(p.x-1,p.y-1,3,3); ctx.globalAlpha=1;
    });
    // Asteroids
    this.asteroids.forEach(a=>{
      ctx.save(); ctx.translate(a.x,a.y); ctx.rotate(a.ang);
      ctx.strokeStyle='rgba(100,140,180,0.8)'; ctx.lineWidth=1.5;
      ctx.beginPath();
      for(let i=0;i<8;i++){
        const ang=(i/8)*Math.PI*2, r=a.r*(0.75+Math.sin(ang*3+a.ang)*0.25);
        i===0?ctx.moveTo(Math.cos(ang)*r,Math.sin(ang)*r):ctx.lineTo(Math.cos(ang)*r,Math.sin(ang)*r);
      }
      ctx.closePath(); ctx.stroke();
      ctx.fillStyle='rgba(40,60,90,0.4)'; ctx.fill();
      ctx.restore();
    });
    // Bullets
    this.bullets.forEach(b=>{
      ctx.fillStyle='#00f5ff'; ctx.shadowColor='#00f5ff'; ctx.shadowBlur=8;
      ctx.fillRect(b.x-1.5,b.y-1.5,4,4); ctx.shadowBlur=0;
    });
    // Ship
    const s=this.ship;
    if(s.inv===0||Math.floor(s.inv/8)%2===0){
      ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(s.angle);
      ctx.strokeStyle='#00f5ff'; ctx.lineWidth=1.5;
      ctx.shadowColor='#00f5ff'; ctx.shadowBlur=10;
      ctx.beginPath(); ctx.moveTo(14,0); ctx.lineTo(-10,8); ctx.lineTo(-6,0); ctx.lineTo(-10,-8); ctx.closePath();
      ctx.stroke(); ctx.shadowBlur=0;
      if(this.keys['ArrowUp']){
        ctx.strokeStyle='rgba(255,100,0,0.8)'; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(-6,0); ctx.lineTo(-14+Math.random()*6,0); ctx.stroke();
      }
      ctx.restore();
    }
    // HUD
    ctx.fillStyle='rgba(0,245,255,0.4)'; ctx.font='10px Orbitron,monospace';
    ctx.fillText('LVL: '+this.level,10,20);
    ctx.fillText('LIVES: '+'♥ '.repeat(this.lives),10,36);
  }
}
