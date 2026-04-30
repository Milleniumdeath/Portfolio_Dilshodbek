// AsteroidGame class (from spaceshooter.js)
// ─────────────────────────────────────────────
class AsteroidGame {
  constructor(canvas, onScore, onGameOver) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.onScore = onScore; this.onGameOver = onGameOver;
    this.W = 600; this.H = 480;
    this.running = false; this.raf = null;
    this.keys = {};
    this.touch = { left:false, right:false, shoot:false };
    this._kd = e => { this.keys[e.key]=true; if([' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) e.preventDefault(); };
    this._ku = e => { this.keys[e.key]=false; };
  }

  start() {
    this.score = 0; this.lives = 3; this.level = 1;
    this.frame = 0; this.shootCD = 0;
    this.ship = { x:this.W/2, y:this.H-70, w:36, h:44, inv:0, tf:0 };
    this.bullets=[]; this.eBullets=[]; this.enemies=[];
    this.particles=[]; this.explosions=[];
    this.stars = Array.from({length:120},()=>({
      x:Math.random()*this.W, y:Math.random()*this.H,
      r:Math.random()*1.5+0.3, spd:Math.random()*1.5+0.5, a:Math.random()*0.7+0.3
    }));
    this.spawnTimer=0; this.spawnRate=60;
    this.boss=null; this.bossSpawned=false;
    this.levelScore=0; this.levelTarget=500;
    this.running=true;
    document.addEventListener('keydown',this._kd);
    document.addEventListener('keyup',this._ku);
    this._buildTouch();
    this._loop();
  }

  destroy() {
    this.running=false; cancelAnimationFrame(this.raf);
    document.removeEventListener('keydown',this._kd);
    document.removeEventListener('keyup',this._ku);
    this._removeTouch();
  }

  _buildTouch() {
    this._removeTouch();
    const ui=document.createElement('div');
    ui.id='sshooter-touch';
    ui.style.cssText='position:fixed;bottom:38px;left:0;right:0;height:80px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;z-index:700;pointer-events:none;user-select:none;-webkit-user-select:none;';
    const mk=(txt,col,onD,onU)=>{
      const b=document.createElement('button');
      b.innerHTML=txt;
      b.style.cssText=`width:66px;height:66px;border-radius:50%;border:2px solid ${col}55;background:rgba(0,4,16,0.72);color:${col};font-size:22px;display:flex;align-items:center;justify-content:center;pointer-events:all;touch-action:none;cursor:pointer;backdrop-filter:blur(8px);-webkit-tap-highlight-color:transparent;`;
      const on=()=>{ b.style.background=col+'22'; onD(); };
      const off=()=>{ b.style.background='rgba(0,4,16,0.72)'; onU(); };
      b.addEventListener('touchstart',e=>{e.preventDefault();on();},{passive:false});
      b.addEventListener('touchend',e=>{e.preventDefault();off();},{passive:false});
      b.addEventListener('touchcancel',e=>{e.preventDefault();off();},{passive:false});
      b.addEventListener('mousedown',on); b.addEventListener('mouseup',off);
      return b;
    };
    const lft=document.createElement('div');
    lft.style.cssText='display:flex;gap:8px;pointer-events:all;';
    lft.appendChild(mk('◀','#00f5ff',()=>this.touch.left=true,()=>this.touch.left=false));
    lft.appendChild(mk('▶','#00f5ff',()=>this.touch.right=true,()=>this.touch.right=false));
    const sb=mk('🔴','#ff3355',()=>this.touch.shoot=true,()=>this.touch.shoot=false);
    sb.style.width='80px'; sb.style.height='80px'; sb.style.fontSize='30px';
    ui.appendChild(lft); ui.appendChild(sb);
    document.body.appendChild(ui); this._touchEl=ui;
  }
  _removeTouch(){ const e=document.getElementById('sshooter-touch'); if(e)e.remove(); }

  _newEnemy() {
    const types=['fighter','scout','bomber','cruiser'];
    const t = (this.level>=3&&Math.random()<0.12)?'cruiser' : types[Math.floor(Math.random()*3+(this.level>1?1:0))];
    const c={
      fighter:{w:32,h:38,hp:1,spd:1.2,pts:50,col:'#ff4444',pat:'zigzag'},
      scout:  {w:24,h:30,hp:1,spd:2.2,pts:30,col:'#ff8800',pat:'straight'},
      bomber: {w:44,h:48,hp:3,spd:0.7,pts:100,col:'#cc3388',pat:'straight'},
      cruiser:{w:54,h:54,hp:6,spd:0.5,pts:200,col:'#ff2222',pat:'strafe'},
    }[t];
    return { type:t, x:c.w/2+Math.random()*(this.W-c.w), y:-c.h, ...c, maxHp:c.hp,
      frame:0, sTimer:80+Math.random()*80, phase:Math.random()*Math.PI*2 };
  }

  _spawnBoss() {
    const hp=30+this.level*10;
    this.boss={ x:this.W/2, y:-90, w:80, h:80, hp, maxHp:hp, spd:0.9,
      frame:0, sTimer:38, dir:1, pts:1000, col:'#ff2244', entryDone:false };
    this.bossSpawned=true; this.enemies=[];
  }

  _update() {
    this.frame++;
    const s=this.ship;
    const goL=this.keys['ArrowLeft']||this.keys['a']||this.touch.left;
    const goR=this.keys['ArrowRight']||this.keys['d']||this.touch.right;
    const firing=this.keys[' ']||this.keys['x']||this.keys['ArrowUp']||this.touch.shoot;

    if(goL) s.x=Math.max(s.w/2+4,s.x-3.5);
    if(goR) s.x=Math.min(this.W-s.w/2-4,s.x+3.5);
    if(s.inv>0) s.inv--;
    s.tf++;

    if(this.shootCD>0) this.shootCD--;
    if(firing && this.shootCD===0){
      this.bullets.push({x:s.x-10,y:s.y-22,vy:-10,w:4,h:14});
      this.bullets.push({x:s.x+10,y:s.y-22,vy:-10,w:4,h:14});
      this.shootCD=8;
    } else if(!firing && this.shootCD===0){
      this.bullets.push({x:s.x,y:s.y-22,vy:-10,w:3,h:16});
      this.shootCD=16;
    }

    this.stars.forEach(st=>{ st.y+=st.spd; if(st.y>this.H){st.y=0;st.x=Math.random()*this.W;} });
    this.bullets=this.bullets.filter(b=>{b.y+=b.vy;return b.y>-20;});

    if(!this.boss){
      this.spawnTimer++;
      if(this.spawnTimer>=this.spawnRate){
        this.enemies.push(this._newEnemy());
        this.spawnTimer=0;
        this.spawnRate=Math.max(22,60-this.level*5);
      }
    }
    if(!this.bossSpawned && this.levelScore>=this.levelTarget) this._spawnBoss();

    this.enemies.forEach(e=>{
      e.frame++; e.y+=e.spd;
      if(e.pat==='zigzag') e.x+=Math.sin(e.frame*0.08+e.phase)*1.8;
      else if(e.pat==='strafe') e.x+=Math.cos(e.frame*0.04)*1.2;
      e.x=Math.max(e.w/2,Math.min(this.W-e.w/2,e.x));
      e.sTimer--;
      if(e.sTimer<=0){
        const ang=Math.atan2(s.y-e.y,s.x-e.x);
        const sp=e.type==='bomber'?2.5:3.5;
        this.eBullets.push({x:e.x,y:e.y+e.h/2,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,r:4,col:e.col});
        e.sTimer=e.type==='bomber'?50:80+Math.random()*60;
      }
    });
    this.enemies=this.enemies.filter(e=>e.y<this.H+e.h);

    if(this.boss){
      const b=this.boss; b.frame++;
      if(!b.entryDone){ b.y+=1.5; if(b.y>=90) b.entryDone=true; }
      else{ b.x+=b.spd*b.dir; if(b.x>this.W-60||b.x<60) b.dir*=-1; }
      b.sTimer--;
      if(b.sTimer<=0){
        const offsets=b.hp<b.maxHp*0.5?[-0.5,-0.2,0,0.2,0.5]:[-0.3,0,0.3];
        offsets.forEach(off=>{
          const a=Math.PI/2+off;
          this.eBullets.push({x:b.x,y:b.y+46,vx:Math.cos(a)*3.5,vy:Math.sin(a)*3.5,r:6,col:'#ff2244'});
        });
        b.sTimer=b.hp<b.maxHp*0.3?18:32;
      }
    }

    this.eBullets=this.eBullets.filter(b=>{b.x+=b.vx;b.y+=b.vy;return b.y<this.H+10&&b.x>-10&&b.x<this.W+10;});

    this.bullets=this.bullets.filter(bul=>{
      const hi=this.enemies.findIndex(e=>
        bul.x>e.x-e.w/2&&bul.x<e.x+e.w/2&&bul.y>e.y-e.h/2&&bul.y<e.y+e.h/2);
      if(hi!==-1){
        const e=this.enemies[hi]; e.hp--;
        this._burst(bul.x,bul.y,4,'#ffaa00');
        if(e.hp<=0){
          this._explode(e.x,e.y,e.type==='bomber'?'big':'sm',e.col);
          this.score+=e.pts; this.levelScore+=e.pts; this.onScore(this.score);
          this.enemies.splice(hi,1);
        }
        return false;
      }
      if(this.boss&&this.boss.entryDone){
        const b=this.boss;
        if(bul.x>b.x-b.w/2&&bul.x<b.x+b.w/2&&bul.y>b.y-b.h/2&&bul.y<b.y+b.h/2){
          b.hp--; this._burst(bul.x,bul.y,4,'#ffff00');
          if(b.hp<=0){
            this._explode(b.x,b.y,'boss','#ff2244');
            this.score+=b.pts; this.onScore(this.score);
            this.boss=null; this.level++; this.levelScore=0;
            this.levelTarget=500+this.level*200; this.bossSpawned=false;
          }
          return false;
        }
      }
      return true;
    });

    if(s.inv===0){
      const hitBullet=this.eBullets.some(b=>Math.hypot(b.x-s.x,b.y-s.y)<b.r+13);
      const hitEnemy=this.enemies.some(e=>Math.abs(e.x-s.x)<(e.w+s.w)/2-8&&Math.abs(e.y-s.y)<(e.h+s.h)/2-8);
      const hitBoss=this.boss&&this.boss.entryDone&&Math.abs(this.boss.x-s.x)<50&&Math.abs(this.boss.y-s.y)<60;
      if(hitBullet||hitEnemy||hitBoss){
        this.lives--; s.inv=140;
        this._explode(s.x,s.y,'sm','#00f5ff');
        if(this.lives<=0){ setTimeout(()=>{this.running=false;this.onGameOver(this.score,{level:this.level});},700); }
      }
    }

    this.explosions=this.explosions.filter(ex=>{ex.f++;return ex.f<ex.mf;});
    this.particles=this.particles.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=0.08;p.life--;return p.life>0;});
  }

  _burst(x,y,n,col){ for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sp=1+Math.random()*4;this.particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1,life:16+Math.random()*14,col});} }
  _explode(x,y,sz,col){ const mf=sz==='boss'?45:sz==='big'?30:18; const r=sz==='boss'?55:sz==='big'?30:18; this.explosions.push({x,y,mf,f:0,r,col}); this._burst(x,y,sz==='boss'?28:sz==='big'?14:7,col); }

  _draw() {
    const ctx=this.ctx,W=this.W,H=this.H;
    ctx.fillStyle='#040c1a'; ctx.fillRect(0,0,W,H);
    this.stars.forEach(st=>{ctx.globalAlpha=st.a*0.85;ctx.fillStyle='#cce0ff';ctx.beginPath();ctx.arc(st.x,st.y,st.r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;});
    this.particles.forEach(p=>{ctx.globalAlpha=p.life/30;ctx.fillStyle=p.col;ctx.fillRect(p.x-1.5,p.y-1.5,3,3);ctx.globalAlpha=1;});
    this.explosions.forEach(ex=>{
      const t=ex.f/ex.mf,r=ex.r*(0.3+t*0.7),a=1-t;
      const g=ctx.createRadialGradient(ex.x,ex.y,0,ex.x,ex.y,r);
      g.addColorStop(0,`rgba(255,255,180,${a})`);
      g.addColorStop(0.4,`rgba(255,140,0,${a*0.8})`);
      g.addColorStop(1,'rgba(255,40,0,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(ex.x,ex.y,r,0,Math.PI*2); ctx.fill();
    });
    this.eBullets.forEach(b=>{
      const g=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r*1.8);
      g.addColorStop(0,'rgba(255,255,255,0.9)');
      g.addColorStop(0.4,b.col+'cc');
      g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(b.x,b.y,b.r*1.5,0,Math.PI*2); ctx.fill();
    });
    this.bullets.forEach(b=>{
      const g=ctx.createLinearGradient(b.x,b.y,b.x,b.y+b.h);
      g.addColorStop(0,'rgba(255,255,200,1)');
      g.addColorStop(0.5,'rgba(255,180,0,0.9)');
      g.addColorStop(1,'rgba(255,80,0,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(b.x,b.y+b.h/2,b.w/2,b.h/2,0,0,Math.PI*2); ctx.fill();
      ctx.shadowColor='#ffaa00'; ctx.shadowBlur=6;
      ctx.fillStyle='rgba(255,240,120,0.6)';
      ctx.beginPath(); ctx.ellipse(b.x,b.y+b.h/2,b.w/3,b.h/3,0,0,Math.PI*2); ctx.fill();
      ctx.shadowBlur=0;
    });
    this.enemies.forEach(e=>this._drawEnemy(ctx,e));
    if(this.boss) this._drawBoss(ctx,this.boss);
    this._drawShip(ctx,this.ship);
    this._drawHUD(ctx,W,H);
  }

  _drawShip(ctx,s){
    if(s.inv>0&&Math.floor(s.inv/7)%2===1) return;
    ctx.save(); ctx.translate(s.x,s.y);
    const tl=14+Math.sin(s.tf*0.3)*6;
    const gl=ctx.createLinearGradient(0,10,0,10+tl+8);
    gl.addColorStop(0,'rgba(120,210,255,0.95)');
    gl.addColorStop(0.4,'rgba(0,160,255,0.7)');
    gl.addColorStop(1,'rgba(0,80,255,0)');
    ctx.fillStyle=gl;
    ctx.beginPath(); ctx.moveTo(-5,8); ctx.lineTo(0,10+tl); ctx.lineTo(5,8); ctx.fill();
    ctx.fillStyle=`rgba(0,200,255,${0.3+Math.sin(s.tf*0.5)*0.15})`;
    ctx.beginPath(); ctx.moveTo(-10,12); ctx.lineTo(-7,12+tl*0.6); ctx.lineTo(-4,12); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10,12);  ctx.lineTo(7,12+tl*0.6);  ctx.lineTo(4,12);  ctx.fill();
    ctx.fillStyle='#c8a882';
    ctx.beginPath();
    ctx.moveTo(0,-s.h/2); ctx.lineTo(12,4); ctx.lineTo(14,14); ctx.lineTo(0,10); ctx.lineTo(-14,14); ctx.lineTo(-12,4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.moveTo(0,-s.h/2+4); ctx.lineTo(10,6); ctx.lineTo(0,8); ctx.lineTo(-10,6); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#b09070';
    ctx.beginPath(); ctx.moveTo(12,4); ctx.lineTo(22,8); ctx.lineTo(18,16); ctx.lineTo(14,14); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-12,4); ctx.lineTo(-22,8); ctx.lineTo(-18,16); ctx.lineTo(-14,14); ctx.fill();
    ctx.fillStyle='#8a6a50';
    ctx.beginPath(); ctx.moveTo(18,8); ctx.lineTo(26,10); ctx.lineTo(22,16); ctx.lineTo(18,16); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-18,8); ctx.lineTo(-26,10); ctx.lineTo(-22,16); ctx.lineTo(-18,16); ctx.fill();
    const cg=ctx.createRadialGradient(-3,-8,1,0,-4,9);
    cg.addColorStop(0,'rgba(200,240,255,0.95)');
    cg.addColorStop(0.5,'rgba(80,160,220,0.8)');
    cg.addColorStop(1,'rgba(20,80,160,0.6)');
    ctx.fillStyle=cg; ctx.beginPath(); ctx.ellipse(0,-4,7,10,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#556070'; ctx.fillRect(-11,-12,3,16); ctx.fillRect(8,-12,3,16);
    ctx.fillStyle='rgba(255,200,100,0.8)'; ctx.fillRect(-14,12,4,4); ctx.fillRect(10,12,4,4);
    ctx.restore();
  }

  _drawEnemy(ctx,e){
    ctx.save(); ctx.translate(e.x,e.y);
    const hr=e.hp/e.maxHp;
    if(e.type==='fighter'){
      ctx.fillStyle=`rgba(200,40,40,0.9)`;
      ctx.beginPath();
      ctx.moveTo(0,e.h/2); ctx.lineTo(-e.w/2,-e.h/2+8); ctx.lineTo(-e.w/4,-e.h/2);
      ctx.lineTo(0,-e.h/2+10); ctx.lineTo(e.w/4,-e.h/2); ctx.lineTo(e.w/2,-e.h/2+8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle='rgba(255,160,160,0.45)'; ctx.beginPath(); ctx.ellipse(0,0,7,9,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='rgba(255,110,0,0.85)'; ctx.fillRect(-5,e.h/2-4,10,5);
    } else if(e.type==='scout'){
      ctx.fillStyle='rgba(220,110,28,0.9)';
      ctx.beginPath();
      ctx.moveTo(0,e.h/2); ctx.lineTo(-e.w/2,0); ctx.lineTo(-e.w/4,-e.h/2);
      ctx.lineTo(e.w/4,-e.h/2); ctx.lineTo(e.w/2,0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle='rgba(255,200,100,0.45)'; ctx.beginPath(); ctx.ellipse(0,-4,5,7,0,0,Math.PI*2); ctx.fill();
    } else if(e.type==='bomber'){
      ctx.fillStyle='rgba(160,28,115,0.9)';
      ctx.beginPath();
      ctx.moveTo(0,e.h/2); ctx.lineTo(-e.w/2,e.h/4); ctx.lineTo(-e.w/2,-e.h/4);
      ctx.lineTo(-e.w/4,-e.h/2); ctx.lineTo(e.w/4,-e.h/2);
      ctx.lineTo(e.w/2,-e.h/4); ctx.lineTo(e.w/2,e.h/4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle='rgba(255,0,0,0.7)'; ctx.fillRect(-e.w/2,-e.h/2-7,e.w*hr,4);
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1; ctx.strokeRect(-e.w/2,-e.h/2-7,e.w,4);
    } else {
      ctx.fillStyle='rgba(200,28,28,0.9)';
      ctx.beginPath();
      ctx.moveTo(0,e.h/2); ctx.lineTo(-e.w/2+4,e.h/4); ctx.lineTo(-e.w/2,-e.h/4);
      ctx.lineTo(-e.w/3,-e.h/2); ctx.lineTo(e.w/3,-e.h/2);
      ctx.lineTo(e.w/2,-e.h/4); ctx.lineTo(e.w/2-4,e.h/4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle='rgba(255,0,0,0.7)'; ctx.fillRect(-e.w/2,-e.h/2-9,e.w*hr,5);
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=1; ctx.strokeRect(-e.w/2,-e.h/2-9,e.w,5);
    }
    ctx.restore();
  }

  _drawBoss(ctx,b){
    ctx.save(); ctx.translate(b.x,b.y);
    const pulse=0.85+Math.sin(b.frame*0.08)*0.15;
    ctx.fillStyle=`rgba(200,18,28,${pulse})`;
    ctx.beginPath();
    ctx.moveTo(0,b.h/2); ctx.lineTo(-b.w/2+5,b.h/4); ctx.lineTo(-b.w/2,-b.h/4);
    ctx.lineTo(-b.w/3,-b.h/2); ctx.lineTo(b.w/3,-b.h/2);
    ctx.lineTo(b.w/2,-b.h/4); ctx.lineTo(b.w/2-5,b.h/4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle=`rgba(155,0,18,${pulse})`;
    ctx.beginPath(); ctx.moveTo(-b.w/2,0); ctx.lineTo(-b.w/2-22,b.h/4); ctx.lineTo(-b.w/2-10,b.h/2); ctx.lineTo(-b.w/2+5,b.h/4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(b.w/2,0);  ctx.lineTo(b.w/2+22,b.h/4);  ctx.lineTo(b.w/2+10,b.h/2);  ctx.lineTo(b.w/2-5,b.h/4);  ctx.fill();
    const cg=ctx.createRadialGradient(-4,-12,2,0,-8,20);
    cg.addColorStop(0,'rgba(255,150,150,0.9)'); cg.addColorStop(0.5,'rgba(200,45,45,0.7)'); cg.addColorStop(1,'rgba(100,0,0,0.3)');
    ctx.fillStyle=cg; ctx.beginPath(); ctx.ellipse(0,-8,14,18,0,0,Math.PI*2); ctx.fill();
    ctx.shadowColor='#ff4400'; ctx.shadowBlur=20;
    ctx.fillStyle='rgba(255,140,0,0.9)';
    for(let i=-1;i<=1;i++){ ctx.beginPath(); ctx.ellipse(i*22,b.h/2-4,7,10,0,0,Math.PI*2); ctx.fill(); }
    ctx.shadowBlur=0; ctx.restore();
    const bx=20,by=this.H-30,bw=this.W-40;
    ctx.fillStyle='rgba(0,0,0,0.65)'; ctx.fillRect(bx-2,by-2,bw+4,18);
    const grad=ctx.createLinearGradient(bx,0,bx+bw,0);
    grad.addColorStop(0,'#ff2244'); grad.addColorStop(0.5,'#ff6600'); grad.addColorStop(1,'#ffaa00');
    ctx.fillStyle=grad; ctx.fillRect(bx,by,bw*(b.hp/b.maxHp),14);
    ctx.strokeStyle='rgba(255,100,100,0.4)'; ctx.lineWidth=1; ctx.strokeRect(bx,by,bw,14);
    ctx.fillStyle='#fff'; ctx.font='bold 9px Orbitron,monospace'; ctx.textAlign='center';
    ctx.fillText(`BOSS  ${Math.ceil(b.hp)} / ${b.maxHp}`,this.W/2,by+10); ctx.textAlign='left';
  }

  _drawHUD(ctx,W,H){
    ctx.fillStyle='rgba(0,245,255,0.5)'; ctx.font='11px Orbitron,monospace';
    ctx.fillText('SCORE: '+this.score,10,22);
    ctx.fillText('LVL: '+this.level,10,38);
    for(let i=0;i<this.lives;i++){ ctx.fillStyle='#ff4466'; ctx.font='14px serif'; ctx.fillText('♥',W-26-i*20,22); }
    if(!this.boss){
      const pct=Math.min(this.levelScore/this.levelTarget,1);
      ctx.fillStyle='rgba(0,245,255,0.1)'; ctx.fillRect(W-110,28,100,6);
      ctx.fillStyle=`rgba(0,245,255,${0.4+pct*0.4})`; ctx.fillRect(W-110,28,100*pct,6);
      ctx.fillStyle='rgba(0,245,255,0.35)'; ctx.font='7px monospace'; ctx.fillText('BOSS',W-110,44);
    }
  }

  _loop(){ if(!this.running) return; this._update(); this._draw(); this.raf=requestAnimationFrame(()=>this._loop()); }
}