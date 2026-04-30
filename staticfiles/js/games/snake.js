class SnakeGame {
  constructor(canvas, onScore, onGameOver) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.onScore = onScore; this.onGameOver = onGameOver;
    this.CELL = 20; this.COLS = canvas.width/this.CELL; this.ROWS = canvas.height/this.CELL;
    this.running = false; this.interval = null; this.keys = {};
    this._keyHandler = e => {
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault();
      this.keys[e.key] = true;
    };
  }
  start() {
    this.score = 0; this.snake = [{x:15,y:12},{x:14,y:12},{x:13,y:12}];
    this.dir = {x:1,y:0}; this.nextDir = {x:1,y:0};
    this.food = this._randFood(); this.running = true;
    document.addEventListener('keydown', this._keyHandler);
    this.interval = setInterval(()=>this._tick(), 120);
    this._draw();
  }
  destroy() { clearInterval(this.interval); document.removeEventListener('keydown', this._keyHandler); this.running = false; }
  _randFood() {
    let f;
    do { f={x:Math.floor(Math.random()*this.COLS),y:Math.floor(Math.random()*this.ROWS)}; }
    while(this.snake.some(s=>s.x===f.x&&s.y===f.y));
    return f;
  }
  _tick() {
    if(!this.running) return;
    if(this.keys['ArrowUp']    && this.dir.y!==1)  this.nextDir={x:0,y:-1};
    if(this.keys['ArrowDown']  && this.dir.y!==-1) this.nextDir={x:0,y:1};
    if(this.keys['ArrowLeft']  && this.dir.x!==1)  this.nextDir={x:-1,y:0};
    if(this.keys['ArrowRight'] && this.dir.x!==-1) this.nextDir={x:1,y:0};
    this.keys = {};
    this.dir = {...this.nextDir};
    const head = {x:this.snake[0].x+this.dir.x, y:this.snake[0].y+this.dir.y};
    if(head.x<0||head.x>=this.COLS||head.y<0||head.y>=this.ROWS||this.snake.some(s=>s.x===head.x&&s.y===head.y)) {
      this.running=false; this.onGameOver(this.score); return;
    }
    this.snake.unshift(head);
    if(head.x===this.food.x&&head.y===this.food.y) {
      this.score+=10; this.onScore(this.score); this.food=this._randFood();
    } else { this.snake.pop(); }
    this._draw();
  }
  _draw() {
    const ctx=this.ctx, C=this.CELL, w=this.cv.width, h=this.cv.height;
    ctx.fillStyle='#000814'; ctx.fillRect(0,0,w,h);
    // Grid
    ctx.strokeStyle='rgba(0,245,255,0.04)'; ctx.lineWidth=0.5;
    for(let x=0;x<w;x+=C){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
    for(let y=0;y<h;y+=C){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    // Snake
    this.snake.forEach((s,i)=>{
      const alpha = 1 - (i/this.snake.length)*0.6;
      ctx.fillStyle = i===0 ? '#00f5ff' : `rgba(0,245,255,${alpha})`;
      ctx.fillRect(s.x*C+1,s.y*C+1,C-2,C-2);
      if(i===0){
        ctx.fillStyle='rgba(0,245,255,0.3)';
        ctx.fillRect(s.x*C-1,s.y*C-1,C+2,C+2);
      }
    });
    // Food
    const pulse = 0.6+Math.sin(Date.now()*0.008)*0.4;
    ctx.fillStyle=`rgba(0,255,136,${pulse})`;
    ctx.fillRect(this.food.x*C+3,this.food.y*C+3,C-6,C-6);
    ctx.strokeStyle=`rgba(0,255,136,${pulse*0.5})`;
    ctx.lineWidth=1;
    ctx.strokeRect(this.food.x*C+1,this.food.y*C+1,C-2,C-2);
    // Score
    ctx.fillStyle='rgba(0,245,255,0.3)'; ctx.font='11px Orbitron,monospace';
    ctx.fillText('SCORE: '+this.score, 10, 20);
  }
}

// ─── SNAKE touch swipe support ───────────────────
// SnakeGame prototipiga swipe qo'shamiz
SnakeGame.prototype._addTouchSwipe = function() {
  let sx=0, sy=0;
  const onTS = e => { sx=e.touches[0].clientX; sy=e.touches[0].clientY; };
  const onTE = e => {
    if(!this.running) return;
    const dx=e.changedTouches[0].clientX-sx, dy=e.changedTouches[0].clientY-sy;
    if(Math.abs(dx)<10&&Math.abs(dy)<10) return;
    if(Math.abs(dx)>Math.abs(dy)){
      if(dx>0&&this.dir.x!==-1) this.nextDir={x:1,y:0};
      else if(dx<0&&this.dir.x!==1) this.nextDir={x:-1,y:0};
    } else {
      if(dy>0&&this.dir.y!==-1) this.nextDir={x:0,y:1};
      else if(dy<0&&this.dir.y!==1) this.nextDir={x:0,y:-1};
    }
  };
  this.cv.addEventListener('touchstart', onTS, {passive:true});
  this.cv.addEventListener('touchend',   onTE, {passive:true});
  this._removeSwipe = () => {
    this.cv.removeEventListener('touchstart', onTS);
    this.cv.removeEventListener('touchend',   onTE);
  };
};

const _snakeStart = SnakeGame.prototype.start;
SnakeGame.prototype.start = function() {
  _snakeStart.call(this);
  this._addTouchSwipe();
  this._buildSnakeTouch();
};
const _snakeDestroy = SnakeGame.prototype.destroy;
SnakeGame.prototype.destroy = function() {
  _snakeDestroy.call(this);
  if(this._removeSwipe) this._removeSwipe();
  this._removeSnakeTouch();
};

SnakeGame.prototype._buildSnakeTouch = function() {
  this._removeSnakeTouch();
  const ui=document.createElement('div');
  ui.id='touch-ui-snake';
  ui.style.cssText='position:fixed;bottom:38px;left:50%;transform:translateX(-50%);z-index:700;display:grid;grid-template-columns:54px 54px 54px;grid-template-rows:54px 54px;gap:6px;user-select:none;';
  const btns=[
    {l:'▲',r:0,c:1,d:{x:0,y:-1}},{l:'◀',r:1,c:0,d:{x:-1,y:0}},
    {l:'▼',r:1,c:1,d:{x:0,y:1}},{l:'▶',r:1,c:2,d:{x:1,y:0}},
  ];
  btns.forEach(b=>{
    const el=document.createElement('button');
    el.textContent=b.l;
    el.style.cssText=`grid-row:${b.r+1};grid-column:${b.c+1};width:54px;height:54px;border-radius:8px;background:rgba(0,4,16,0.75);border:1px solid rgba(0,245,255,0.3);color:#00f5ff;font-size:20px;cursor:pointer;backdrop-filter:blur(8px);touch-action:none;-webkit-tap-highlight-color:transparent;`;
    el.addEventListener('touchstart',e=>{e.preventDefault();
      if(b.d.x!==0&&this.dir.y!==0) this.nextDir=b.d;
      else if(b.d.y!==0&&this.dir.x!==0) this.nextDir=b.d;
    },{passive:false});
    el.addEventListener('mousedown',()=>{
      if(b.d.x!==0&&this.dir.y!==0) this.nextDir=b.d;
      else if(b.d.y!==0&&this.dir.x!==0) this.nextDir=b.d;
    });
    ui.appendChild(el);
  });
  document.body.appendChild(ui);
  this._snakeTouchEl=ui;
};
SnakeGame.prototype._removeSnakeTouch=function(){
  const el=document.getElementById('touch-ui-snake');
  if(el) el.remove();
};
