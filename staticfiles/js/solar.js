/* ═══════════════════════════════════════════════════════════════
   SOLAR PORTFOLIO — Three.js Solar System
   Milleniumdeath // Backend Engineer
   ═══════════════════════════════════════════════════════════════ */

// ─── LOYIHA MA'LUMOTLARI ─────────────────────────────────────────
const PROJECTS = DJANGO_PROJECTS.length ? DJANGO_PROJECTS : [
  { id:'PRJ-001', order:1, planet:'mercury', name:'X-H Imlo Lugat',       year:2024, description:"O'zbek tilida X va H harflari ishtirok etgan so'zlardan to'g'ri foydalanishda yordam beruvchi web ilova. So'zlar bazasi va qidiruv tizimi.",       tags:['Django','SQLite','Python','HTML/CSS'], demo_url:'https://xhimlolugat.pythonanywhere.com/',       github_url:'https://github.com/Milleniumdeath/X-H_IMLO.git',       image:'' },
  { id:'PRJ-002', order:2, planet:'venus',   name:'Transferlar 2025',      year:2024, description:'Futbol jamoalari va o\'yinchilari haqida ma\'lumotlar. Jamoalar o\'rtasidagi transfer operatsiyalari, sotib olish va sotish tarixi.',             tags:['Django','PostgreSQL','Python','Bootstrap'], demo_url:'https://transferlar2025.pythonanywhere.com/',      github_url:'https://github.com/Milleniumdeath/Transfers.git',        image:'' },
  { id:'PRJ-003', order:3, planet:'earth',   name:'Yangiliklar Sayti',     year:2024, description:'Turli mavzudagi yangiliklar platformasi. Comment qoldirish, biz bilan bog\'lanish va yangiliklar o\'qish imkoniyatlari mavjud.',                  tags:['Django','SQLite','Comments','Bootstrap'],   demo_url:'https://news2025.pythonanywhere.com/',             github_url:'https://github.com/Milleniumdeath/Yangiliklar_sayti.git', image:'' },
  { id:'PRJ-004', order:4, planet:'mars',    name:'Qaytlar — To-Do App',   year:2024, description:'Bajarilishi kerak bo\'lgan topshiriqlarni qayd qilish tizimi. Registratsiyadan o\'tib shaxsiy kabinet orqali faoliyatingizni yuritishingiz mumkin.', tags:['Django','Auth','CRUD','SQLite'],            demo_url:'https://qaytlar.pythonanywhere.com/',              github_url:'https://github.com/Milleniumdeath/TO_DO.git',            image:'' },
  { id:'PRJ-005', order:5, planet:'jupiter', name:'Omborxona Ilovasi',     year:2024, description:'Supermarket omborxonasi uchun ilova. Mahsulot kirim-chiqimi, sotilgan mahsulotlar miqdori va qaysi sotuvchi kimga sotganini kuzatib boradi.',      tags:['Django','Inventory','Reports','SQLite'],    demo_url:'https://omborxonailovasi2025.pythonanywhere.com/', github_url:'https://github.com/Milleniumdeath/Baza_Omborxona.git',   image:'' },
  { id:'PRJ-006', order:6, planet:'saturn',  name:'OTTA Moyka',            year:2024, description:'Avtomobil yuvish xizmatini avtomatlashtiruvchi biznes platforma. Buyurtmalar, sodiqlik tangalari, kirim-chiqim hisobi va real-time bildirishnomalar.', tags:['Django','Business','Notifications','DRF'], demo_url:'https://otta.pythonanywhere.com/',                 github_url:'https://github.com/Milleniumdeath/otta-moyka.git',       image:'' },
  { id:'PRJ-007', order:7, planet:'uranus',  name:'Book Shop',             year:2024, description:'Online kitob do\'koni platformasi. Kitoblarni ko\'rish, qidirish, savatga qo\'shish va buyurtma berish imkoniyatlari.',                             tags:['Django','E-commerce','SQLite','Python'],    demo_url:'#',                                               github_url:'https://github.com/Milleniumdeath/Book_shop_update.git',  image:'' },
  { id:'PRJ-008', order:8, planet:'neptune', name:'Coming Soon...',        year:2025, description:'Yangi loyiha ustida faol ishlayapman. Tez orada e\'lon qilinadi.',                                                                                    tags:['???'],                                     demo_url:'#',                                               github_url:'#',                                                      image:'', coming_soon:true },
];

// ─── SAYYORA KONFIGURATSIYASI ────────────────────────────────────
const PLANET_CFG = {
  mercury: { r:0.65, orbit:18,  spd:0.0220, hex:'#b5b5b5', tilt:0.01 },
  venus:   { r:1.10, orbit:26,  spd:0.0160, hex:'#e8c87a', tilt:0.05 },
  earth:   { r:1.20, orbit:35,  spd:0.0130, hex:'#4a90d9', tilt:0.41 },
  mars:    { r:0.88, orbit:45,  spd:0.0105, hex:'#c1440e', tilt:0.44 },
  jupiter: { r:3.20, orbit:62,  spd:0.0063, hex:'#c8963a', tilt:0.05 },
  saturn:  { r:2.65, orbit:78,  spd:0.0047, hex:'#d4b483', tilt:0.47, rings:true },
  uranus:  { r:1.78, orbit:92,  spd:0.0033, hex:'#7de8e8', tilt:1.71, rings2:true },
  neptune: { r:1.68, orbit:105, spd:0.0024, hex:'#3f54ba', tilt:0.49 },
};
const P_ORDER = ['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'];

// ─── PROCEDURAL TEXTURE YARATUVCHI ───────────────────────────────
function mkCanvas(w, h, fn) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  fn(cv.getContext('2d'), w, h);
  return new THREE.CanvasTexture(cv);
}

// Tasodifiy shovqin uchun yordamchi
function noise(ctx, w, h, alpha, col1, col2, count, maxR) {
  for (let i = 0; i < count; i++) {
    const x = Math.random() * w, y = Math.random() * h;
    const r = Math.random() * maxR + 0.5;
    const t = Math.random();
    const [r1,g1,b1] = col1, [r2,g2,b2] = col2;
    const cr = Math.round(r1 + (r2-r1)*t), cg = Math.round(g1 + (g2-g1)*t), cb = Math.round(b1 + (b2-b1)*t);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI*2);
    ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha * (0.4 + Math.random()*0.6)})`;
    ctx.fill();
  }
}

const TEXTURES = {
  sun() {
    return mkCanvas(512, 512, (ctx, w, h) => {
      // Asosiy rangi
      const g = ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
      g.addColorStop(0,   '#fff7a0');
      g.addColorStop(0.2, '#ffcc00');
      g.addColorStop(0.5, '#ff8800');
      g.addColorStop(0.8, '#ff5500');
      g.addColorStop(1,   '#cc2200');
      ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
      // Granular yuzasi
      noise(ctx, w, h, 0.5, [255,200,0],[255,80,0], 4000, 6);
      // Yorqin nuqtalar (sunspot)
      for (let i = 0; i < 12; i++) {
        const x=80+Math.random()*(w-160), y=80+Math.random()*(h-160), r=6+Math.random()*18;
        const sg = ctx.createRadialGradient(x,y,0,x,y,r);
        sg.addColorStop(0,'rgba(80,30,0,0.85)');
        sg.addColorStop(1,'rgba(80,30,0,0)');
        ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
      }
      // Atirofida yorug'lik halqasi
      for (let i = 0; i < 8; i++) {
        const bg = ctx.createRadialGradient(w/2,h/2,w*0.3,w/2,h/2,w*0.55);
        bg.addColorStop(0,'rgba(255,200,50,0)');
        bg.addColorStop(1,`rgba(255,${80+i*10},0,0.06)`);
        ctx.fillStyle=bg; ctx.fillRect(0,0,w,h);
      }
    });
  },
  mercury() {
    return mkCanvas(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#8a8a8a'; ctx.fillRect(0,0,w,h);
      noise(ctx, w, h, 0.8, [60,60,60],[140,140,140], 3000, 5);
      // Kraterlar
      for (let i = 0; i < 40; i++) {
        const x=Math.random()*w, y=Math.random()*h, r=3+Math.random()*20;
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
        ctx.strokeStyle=`rgba(50,50,50,${0.4+Math.random()*0.5})`; ctx.lineWidth=1.5; ctx.stroke();
        const ig=ctx.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);
        ig.addColorStop(0,'rgba(100,100,100,0.3)');
        ig.addColorStop(0.7,'rgba(60,60,60,0.2)');
        ig.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=ig; ctx.fill();
      }
    });
  },
  venus() {
    return mkCanvas(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d4a840'; ctx.fillRect(0,0,w,h);
      noise(ctx, w, h, 0.4, [210,180,60],[240,140,50], 2000, 8);
      // Bulut chiziqlari (atmosfera)
      for (let i = 0; i < 14; i++) {
        const y = (i/14)*h, thick = 4+Math.random()*12;
        const grad = ctx.createLinearGradient(0,y,w,y+10);
        grad.addColorStop(0,`rgba(255,220,100,0)`);
        grad.addColorStop(0.3,`rgba(255,220,120,${0.15+Math.random()*0.2})`);
        grad.addColorStop(0.7,`rgba(220,160,60,${0.1+Math.random()*0.15})`);
        grad.addColorStop(1,`rgba(255,220,100,0)`);
        ctx.fillStyle=grad; ctx.fillRect(0,y-thick/2,w,thick);
      }
    });
  },
  earth() {
    return mkCanvas(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#1a6aaa'; ctx.fillRect(0,0,w,h);
      noise(ctx, w, h, 0.3, [10,60,140],[30,100,180], 2000, 4);
      // Qit'alar
      const lands = [
        {x:100,y:80,rx:70,ry:40},  // Yevropa/Osiyo
        {x:200,y:100,rx:90,ry:55}, // Osiyo
        {x:310,y:110,rx:40,ry:30}, // Sharqiy Osiyo
        {x:80,y:160,rx:35,ry:25},  // Afrika (chap)
        {x:130,y:170,rx:28,ry:35}, // Afrika (o'ng)
        {x:390,y:80,rx:55,ry:35},  // Amerika (shimol)
        {x:380,y:160,rx:30,ry:45}, // Amerika (janub)
      ];
      lands.forEach(({x,y,rx,ry}) => {
        const lg = ctx.createRadialGradient(x,y,0,x,y,Math.max(rx,ry));
        lg.addColorStop(0,'rgba(60,130,40,0.95)');
        lg.addColorStop(0.6,'rgba(45,110,30,0.8)');
        lg.addColorStop(1,'rgba(30,80,20,0)');
        ctx.fillStyle=lg;
        ctx.beginPath(); ctx.ellipse(x,y,rx,ry,Math.random()*0.5,0,Math.PI*2); ctx.fill();
      });
      noise(ctx, w, h, 0.15, [40,110,30],[70,150,50], 1000, 3);
      // Qutbiy qoplar
      [[0,0,w,18,'rgba(230,240,255,0.85)'],[0,h-16,w,16,'rgba(230,240,255,0.9)']].forEach(([x,y,W,H,c])=>{
        ctx.fillStyle=c; ctx.fillRect(x,y,W,H);
      });
      // Bulutlar
      noise(ctx, w, h, 0.35, [240,248,255],[255,255,255], 1500, 5);
    });
  },
  mars() {
    return mkCanvas(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#c1440e'; ctx.fillRect(0,0,w,h);
      noise(ctx, w, h, 0.6, [180,60,20],[220,100,40], 3000, 7);
      // Qorong'i hududlar
      for (let i = 0; i < 8; i++) {
        const x=Math.random()*w,y=60+Math.random()*(h-120),rx=30+Math.random()*60,ry=15+Math.random()*30;
        const mg=ctx.createRadialGradient(x,y,0,x,y,rx);
        mg.addColorStop(0,'rgba(100,30,10,0.6)');
        mg.addColorStop(1,'rgba(100,30,10,0)');
        ctx.fillStyle=mg; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fill();
      }
      // Qutbiy muz
      ctx.fillStyle='rgba(240,245,255,0.9)'; ctx.fillRect(0,0,w,12);
      ctx.fillStyle='rgba(240,245,255,0.85)'; ctx.fillRect(0,h-10,w,10);
      // Olympus Mons (Valcanoe)
      const vg=ctx.createRadialGradient(260,120,0,260,120,35);
      vg.addColorStop(0,'rgba(160,80,40,0.7)'); vg.addColorStop(1,'rgba(160,80,40,0)');
      ctx.fillStyle=vg; ctx.beginPath(); ctx.arc(260,120,35,0,Math.PI*2); ctx.fill();
    });
  },
  jupiter() {
    return mkCanvas(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#c8963a'; ctx.fillRect(0,0,w,h);
      // Gorizontal chiziqlar (bantlar)
      const bands = [
        {y:0,  ht:25, c:'rgba(200,150,80,0.9)'},
        {y:25, ht:18, c:'rgba(160,80,40,0.85)'},
        {y:43, ht:22, c:'rgba(210,170,100,0.8)'},
        {y:65, ht:15, c:'rgba(140,70,30,0.9)'},
        {y:80, ht:20, c:'rgba(220,190,120,0.7)'},
        {y:100,ht:14, c:'rgba(170,100,50,0.85)'},
        {y:114,ht:25, c:'rgba(200,150,80,0.75)'},
        {y:139,ht:16, c:'rgba(130,65,25,0.9)'},
        {y:155,ht:20, c:'rgba(215,175,95,0.7)'},
        {y:175,ht:12, c:'rgba(160,80,40,0.85)'},
        {y:187,ht:18, c:'rgba(200,140,70,0.8)'},
        {y:205,ht:22, c:'rgba(140,70,35,0.85)'},
        {y:227,ht:29, c:'rgba(210,165,85,0.8)'},
      ];
      bands.forEach(({y,ht,c})=>{
        ctx.fillStyle=c; ctx.fillRect(0,y,w,ht);
      });
      noise(ctx, w, h, 0.15, [200,130,60],[220,170,90], 1500, 4);
      // Katta Qizil Dog' (Great Red Spot)
      const grs=ctx.createRadialGradient(170,148,0,170,148,28);
      grs.addColorStop(0,'rgba(200,60,30,0.9)');
      grs.addColorStop(0.5,'rgba(170,50,25,0.75)');
      grs.addColorStop(1,'rgba(150,40,20,0)');
      ctx.fillStyle=grs; ctx.beginPath(); ctx.ellipse(170,148,28,18,0.3,0,Math.PI*2); ctx.fill();
    });
  },
  saturn() {
    return mkCanvas(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d4b483'; ctx.fillRect(0,0,w,h);
      const bands = [
        {y:0,  ht:20,c:'rgba(200,170,110,0.8)'},
        {y:20, ht:15,c:'rgba(160,120,70,0.7)'},
        {y:35, ht:25,c:'rgba(220,190,130,0.6)'},
        {y:60, ht:12,c:'rgba(150,115,65,0.75)'},
        {y:72, ht:22,c:'rgba(210,180,115,0.65)'},
        {y:94, ht:18,c:'rgba(170,135,80,0.7)'},
        {y:112,ht:20,c:'rgba(220,195,135,0.6)'},
        {y:132,ht:14,c:'rgba(145,110,60,0.75)'},
        {y:146,ht:25,c:'rgba(210,175,110,0.65)'},
        {y:171,ht:16,c:'rgba(165,130,75,0.7)'},
        {y:187,ht:28,c:'rgba(215,185,120,0.6)'},
        {y:215,ht:41,c:'rgba(200,165,100,0.7)'},
      ];
      bands.forEach(({y,ht,c})=>{ctx.fillStyle=c;ctx.fillRect(0,y,w,ht);});
      noise(ctx, w, h, 0.12, [210,175,110],[230,200,140], 1000, 3);
    });
  },
  uranus() {
    return mkCanvas(512, 256, (ctx, w, h) => {
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#9ef0f0');
      g.addColorStop(0.3,'#7de8e8');
      g.addColorStop(0.7,'#5dd4d4');
      g.addColorStop(1,'#3dc0c0');
      ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
      noise(ctx, w, h, 0.1, [100,220,220],[140,240,240], 800, 5);
      // Yengil bantlar
      for(let i=0;i<5;i++){
        const y=(i/5)*h+h/12;
        ctx.fillStyle=`rgba(255,255,255,${0.04+Math.random()*0.05})`;
        ctx.fillRect(0,y,w,6+Math.random()*8);
      }
    });
  },
  neptune() {
    return mkCanvas(512, 256, (ctx, w, h) => {
      const g=ctx.createLinearGradient(0,0,0,h);
      g.addColorStop(0,'#3050cc');
      g.addColorStop(0.4,'#3f54ba');
      g.addColorStop(0.8,'#2a3a9a');
      g.addColorStop(1,'#1e2a80');
      ctx.fillStyle=g; ctx.fillRect(0,0,w,h);
      noise(ctx, w, h, 0.2, [40,60,160],[60,90,200], 1500, 5);
      // Katta qora dog'
      const ds=ctx.createRadialGradient(180,130,0,180,130,22);
      ds.addColorStop(0,'rgba(10,20,80,0.85)');
      ds.addColorStop(1,'rgba(10,20,80,0)');
      ctx.fillStyle=ds; ctx.beginPath(); ctx.ellipse(180,130,22,14,0.4,0,Math.PI*2); ctx.fill();
      // Bulut chiziqlari
      noise(ctx, w, h, 0.15, [180,200,255],[220,230,255], 600, 4);
    });
  },
};

// ─── THREE.JS SETUP ───────────────────────────────────────────────
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(0x00010a, 1);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x00010a, 0.0006);

const CAM_OV = { x:0, y:65, z:125 };
const cam = new THREE.PerspectiveCamera(58, innerWidth/innerHeight, 0.1, 2000);
cam.position.set(CAM_OV.x, CAM_OV.y, CAM_OV.z);
cam.lookAt(0, 0, 0);

// ─── YULDUZLAR ───────────────────────────────────────────────────
function makeStars(n, spread, col, size, opacity) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) pos[i] = (Math.random() - 0.5) * spread;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color:col, size, transparent:true, opacity }));
}
scene.add(makeStars(6000, 1800, 0xffffff,  0.28, 0.80));
scene.add(makeStars(2000, 2000, 0x88ccff,  0.18, 0.35));
scene.add(makeStars(600,  1500, 0x00f5ff,  0.15, 0.22));

// ─── QUYOSH ──────────────────────────────────────────────────────
const sunTex = TEXTURES.sun();
const sunMesh = new THREE.Mesh(
  new THREE.SphereGeometry(7, 64, 64),
  new THREE.MeshStandardMaterial({
    map: sunTex,
    emissiveMap: sunTex,
    emissive: 0xFF8800,
    emissiveIntensity: 1.6,
    roughness: 0.8
  })
);
scene.add(sunMesh);

// Corona qatlamlari
[ [9.5,  0xFF9900, 0.20],
  [12,   0xFF7700, 0.10],
  [17,   0xFF4400, 0.05],
  [24,   0xFF2200, 0.025],
  [32,   0xFF1100, 0.012] ].forEach(([r, c, op]) => {
    sunMesh.add(new THREE.Mesh(
      new THREE.SphereGeometry(r, 32, 32),
      new THREE.MeshBasicMaterial({ color:c, transparent:true, opacity:op, side:THREE.BackSide })
    ));
});

// Quyosh nuri
const sunLight = new THREE.PointLight(0xFFAA44, 4.5, 700);
scene.add(sunLight);
scene.add(new THREE.AmbientLight(0x080814, 0.5));

// Quyosh havosi (lens flare effect — sprite)
const lensGeo = new THREE.SphereGeometry(10, 16, 16);
const lensMat = new THREE.MeshBasicMaterial({ color:0xFFDD88, transparent:true, opacity:0.06, side:THREE.FrontSide });
scene.add(new THREE.Mesh(lensGeo, lensMat));

// ─── ORBITAL YO'LLAR ─────────────────────────────────────────────
P_ORDER.forEach(pname => {
  const { orbit } = PLANET_CFG[pname];
  const pts = [];
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * orbit, 0, Math.sin(a) * orbit));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  scene.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color:0x00f5ff, transparent:true, opacity:0.07 })));
});

// ─── SAYYORALAR ──────────────────────────────────────────────────
const pMeshes = {}, pPivots = {};
const initAngles = { mercury:0.5, venus:1.2, earth:2.1, mars:3.0, jupiter:4.2, saturn:5.1, uranus:0.3, neptune:1.8 };

P_ORDER.forEach(pname => {
  const cfg = PLANET_CFG[pname];
  const tex = TEXTURES[pname] ? TEXTURES[pname]() : null;
  const matOpts = {
    roughness: pname === 'mercury' ? 0.95 : (pname === 'uranus' || pname === 'neptune' ? 0.5 : 0.75),
    metalness: 0.05,
    emissiveIntensity: 0.08,
  };
  if (tex) { matOpts.map = tex; }

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(cfg.r, 48, 48),
    new THREE.MeshStandardMaterial(matOpts)
  );
  mesh.rotation.z = cfg.tilt;

  // Saturn halqalari
  if (cfg.rings) {
    const rg = new THREE.RingGeometry(cfg.r * 1.4, cfg.r * 2.7, 64);
    const ringTex = mkCanvas(256, 64, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0,   'rgba(180,150,90,0)');
      g.addColorStop(0.1, 'rgba(200,165,100,0.6)');
      g.addColorStop(0.3, 'rgba(160,130,75,0.4)');
      g.addColorStop(0.5, 'rgba(210,180,110,0.7)');
      g.addColorStop(0.7, 'rgba(150,120,65,0.45)');
      g.addColorStop(0.9, 'rgba(180,145,85,0.3)');
      g.addColorStop(1,   'rgba(180,145,85,0)');
      ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
    });
    const rm = new THREE.MeshBasicMaterial({ map:ringTex, transparent:true, opacity:0.85, side:THREE.DoubleSide });
    const ring = new THREE.Mesh(rg, rm);
    ring.rotation.x = Math.PI / 2.15;
    mesh.add(ring);
  }

  // Uranus halqalari (qiya)
  if (cfg.rings2) {
    const rg2 = new THREE.RingGeometry(cfg.r * 1.4, cfg.r * 1.85, 64);
    const rm2 = new THREE.MeshBasicMaterial({ color:0x7de8e8, transparent:true, opacity:0.28, side:THREE.DoubleSide });
    const ring2 = new THREE.Mesh(rg2, rm2);
    ring2.rotation.z = Math.PI / 2.4;
    mesh.add(ring2);
  }

  // Yer atmosferasi
  if (pname === 'earth') {
    const atm = new THREE.Mesh(
      new THREE.SphereGeometry(cfg.r * 1.03, 32, 32),
      new THREE.MeshBasicMaterial({ color:0x4488ff, transparent:true, opacity:0.08, side:THREE.BackSide })
    );
    mesh.add(atm);
  }

  // Mars atmosferasi (changsimon)
  if (pname === 'mars') {
    const atm2 = new THREE.Mesh(
      new THREE.SphereGeometry(cfg.r * 1.02, 32, 32),
      new THREE.MeshBasicMaterial({ color:0xff8855, transparent:true, opacity:0.05, side:THREE.BackSide })
    );
    mesh.add(atm2);
  }

  const pivot = new THREE.Object3D();
  pivot.rotation.y = initAngles[pname];
  mesh.position.set(cfg.orbit, 0, 0);
  pivot.add(mesh);
  scene.add(pivot);
  pMeshes[pname] = mesh;
  pPivots[pname] = pivot;
});

// ─── ASTEROID BELT (Mars va Jupiter orasida) ─────────────────────
const asteroidGeo = new THREE.BufferGeometry();
const aPos = new Float32Array(600 * 3);
for (let i = 0; i < 600; i++) {
  const angle = Math.random() * Math.PI * 2;
  const r = 51 + Math.random() * 8;
  aPos[i*3]   = Math.cos(angle) * r + (Math.random()-0.5) * 3;
  aPos[i*3+1] = (Math.random()-0.5) * 1.5;
  aPos[i*3+2] = Math.sin(angle) * r + (Math.random()-0.5) * 3;
}
asteroidGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3));
scene.add(new THREE.Points(asteroidGeo, new THREE.PointsMaterial({ color:0x888866, size:0.18, transparent:true, opacity:0.5 })));

// ─── STATE MACHINE ────────────────────────────────────────────────
let STATE = 'overview';
let FLY_DST = null;
let ACTIVE = null;
let speedMult = 1.0;
let isFlying = false;
let flyTime = 0, flyDur = 2.8;
let fStart = {x:0,y:0,z:0}, fEnd = {x:0,y:0,z:0};
let lStart = new THREE.Vector3(), lEnd = new THREE.Vector3(), lCur = new THREE.Vector3();

function ease(t) { return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2; }

function flyTo(dst, projPlanet = null) {
  if (isFlying) return;
  ACTIVE = projPlanet;
  FLY_DST = dst;
  isFlying = true;
  flyTime = 0;
  fStart = { x:cam.position.x, y:cam.position.y, z:cam.position.z };
  lStart.copy(lCur);

  if (dst === 'planet' && projPlanet) {
    const wp = new THREE.Vector3();
    pMeshes[projPlanet].getWorldPosition(wp);
    const off = PLANET_CFG[projPlanet].r * 5 + 10;
    fEnd = { x:wp.x + off*0.8, y:wp.y + PLANET_CFG[projPlanet].r*2 + 5, z:wp.z + off };
    lEnd.copy(wp);
    speedMult = 0.04;
    hidePanel(); showBack();
    hideMod(); hideSunMod();
    setStat(`SYS://NAVIGATING → ${projPlanet.toUpperCase()}`);
  } else if (dst === 'sun') {
    fEnd = { x:14, y:7, z:17 };
    lEnd.set(0, 0, 0);
    speedMult = 0.03;
    hidePanel(); showBack();
    hideMod(); hideSunMod();
    setStat('SYS://APPROACHING → SOL');
  } else if (dst === 'overview') {
    fEnd = { x:CAM_OV.x, y:CAM_OV.y, z:CAM_OV.z };
    lEnd.set(0, 0, 0);
    hideMod(); hideSunMod(); hideBack();
    setStat('SYS://RETURNING → OVERVIEW');
  }
}

function onFlyDone() {
  isFlying = false;
  if (FLY_DST === 'planet') {
    STATE = 'planet';
    showProjectModal(ACTIVE);
    setStat(`SYS://ORBITING → ${ACTIVE.toUpperCase()}`);
  } else if (FLY_DST === 'sun') {
    STATE = 'sun';
    showSunMod();
    setStat('SYS://SOL — SURFACE TEMP: 5,778K');
  } else if (FLY_DST === 'overview') {
    STATE = 'overview'; ACTIVE = null;
    speedMult = 1.0;
    showPanel();
    setStat('SYS://SOLAR_SYSTEM — NOMINAL');
    updateCamPos(CAM_OV.x, CAM_OV.y, CAM_OV.z);
  }
}

// ─── UI HELPER FUNKSIYALARI ───────────────────────────────────────
const $ = id => document.getElementById(id);
const setStat = t => { $('sys-status').textContent = t; };
const showPanel = () => { $('proj-panel').classList.add('vis'); $('resume-btn').classList.add('vis'); $('games-btn').classList.add('vis'); $('hint').classList.add('vis'); $('hero-name').classList.add('vis'); setTimeout(()=>$('hint').classList.remove('vis'),5000); };
const hidePanel = () => { $('proj-panel').classList.remove('vis'); $('resume-btn').classList.remove('vis'); $('games-btn').classList.remove('vis'); $('hint').classList.remove('vis'); $('hero-name').classList.remove('vis'); };
const showBack  = () => $('back-btn').classList.add('vis');
const hideBack  = () => $('back-btn').classList.remove('vis');
const hideMod   = () => $('proj-modal').classList.remove('vis');
const showSunMod= () => $('sun-modal').classList.add('vis');
const hideSunMod= () => $('sun-modal').classList.remove('vis');

function updateCamPos(x, y, z) {
  $('cam-pos').textContent = `CAM: X:${x.toFixed(1)} Y:${y.toFixed(1)} Z:${z.toFixed(1)}`;
}

function showProjectModal(pname) {
  const proj = PROJECTS.find(p => p.planet === pname);
  if (!proj) return;
  const cfg = PLANET_CFG[pname];

  // New 3-col modal elements
  const ptag = $('pm-ptag'), ppname = $('pm-pname'), pid = $('pm-id');
  const pname2 = $('pm-name'), pdesc = $('pm-desc'), ptags = $('pm-tags');
  const demoLnk = $('pm-demo-link'), ghLnk = $('pm-gh-link');
  const midLabel = $('pm-mid-label');

  if (ptag)    ptag.textContent  = `PLANET ${P_ORDER.indexOf(pname)+1} OF 8`;
  if (ppname)  { ppname.textContent = pname.toUpperCase(); ppname.style.color = cfg.hex; }
  if (pid)     pid.textContent   = `${proj.id} // ${proj.year}`;
  if (pname2)  pname2.textContent = proj.name;
  if (pdesc)   pdesc.textContent = proj.description;
  if (midLabel) midLabel.textContent = `${pname.toUpperCase()} — ORBIT ${P_ORDER.indexOf(pname)+1}`;
  if (midLabel) midLabel.style.color = cfg.hex;

  // Tags
  if (ptags) {
    ptags.innerHTML = '';
    const tagList = Array.isArray(proj.tags) ? proj.tags : (proj.tags || '').split(',');
    tagList.forEach(t => {
      if (!t) return;
      const s = document.createElement('span');
      s.className = 'pm-tag'; s.textContent = t.trim();
      ptags.appendChild(s);
    });
  }

  // Links
  if (demoLnk) {
    if (proj.demo_url && proj.demo_url !== '#') {
      demoLnk.href = proj.demo_url; demoLnk.style.display = '';
    } else { demoLnk.style.display = 'none'; }
  }
  if (ghLnk) {
    if (proj.github_url && proj.github_url !== '#') {
      ghLnk.href = proj.github_url; ghLnk.style.display = '';
    } else { ghLnk.style.display = 'none'; }
  }

  if (proj.coming_soon) {
    if (demoLnk) demoLnk.style.display = 'none';
  }

  // ── LOYIHA RASMI — canvas ga chizish ───────────
  const cv = $('m-preview-canvas');
  if (cv) {
    cv.width  = cv.parentElement ? (cv.parentElement.offsetWidth  || 380) : 380;
    cv.height = cv.parentElement ? (cv.parentElement.offsetHeight || 360) : 360;
    const ctx2 = cv.getContext('2d');
    const projOrder = P_ORDER.indexOf(pname) + 1;

    // 1. media/loyihalar/loyiha{N}.jpg
    const tryUrls = [
      `/media/loyihalar/loyiha${projOrder}.jpg`,
      `/media/loyihalar/loyiha${projOrder}.png`,
      `/media/loyihalar/loyiha${projOrder}.webp`,
      proj.image && proj.image !== '' ? proj.image : null,
    ].filter(Boolean);

    function tryNext(urls) {
      if (!urls.length) {
        // Hech biri ishlamadi — procedural chizamiz
        drawPreview(cv, pname, proj, cfg);
        return;
      }
      const img = new Image();
      img.onload = function() {
        // Rasm muvaffaqiyatli yuklandi — canvas ga chizamiz
        ctx2.clearRect(0, 0, cv.width, cv.height);
        // Qora fon
        ctx2.fillStyle = '#000814';
        ctx2.fillRect(0, 0, cv.width, cv.height);
        // Rasmni to'liq cover qilib chizamiz
        const iw = img.width, ih = img.height;
        const cw = cv.width, ch = cv.height;
        const scale = Math.max(cw/iw, ch/ih);
        const sw = iw*scale, sh = ih*scale;
        ctx2.drawImage(img, (cw-sw)/2, (ch-sh)/2, sw, sh);
        // Neon border effekti
        ctx2.strokeStyle = 'rgba(0,245,255,0.2)';
        ctx2.lineWidth = 1;
        ctx2.strokeRect(0, 0, cw, ch);
        // Pastda sayyora nomi
        ctx2.fillStyle = 'rgba(0,0,0,0.45)';
        ctx2.fillRect(0, ch-28, cw, 28);
        ctx2.fillStyle = cfg.hex;
        ctx2.font = 'bold 10px Orbitron, monospace';
        ctx2.textAlign = 'center';
        ctx2.fillText(proj.name.toUpperCase(), cw/2, ch-11);
        ctx2.textAlign = 'left';
      };
      img.onerror = function() {
        tryNext(urls.slice(1));
      };
      img.src = urls[0];
    }
    tryNext(tryUrls);
  }

  // Also keep old hidden refs for any other code
  const om = $('m-ptag');  if(om) om.textContent = `PLANET ${P_ORDER.indexOf(pname)+1} OF 8`;
  const on = $('m-pname'); if(on) { on.textContent = pname.toUpperCase(); on.style.color = cfg.hex; }
  const oi = $('m-id');    if(oi) oi.textContent = `${proj.id} // ${proj.year}`;
  const on2= $('m-name');  if(on2) on2.textContent = proj.name;
  const od = $('m-desc');  if(od) od.textContent = proj.description;

  $('proj-modal').classList.add('vis');
}

function drawPreview(cv, pname, proj, cfg) {
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height;
  // Dark space background
  ctx.fillStyle = '#000510'; ctx.fillRect(0,0,w,h);
  // Star field
  for(let i=0;i<180;i++){
    const sx=Math.random()*w, sy=Math.random()*h, ss=Math.random()*1.2+0.2;
    ctx.beginPath(); ctx.arc(sx,sy,ss,0,Math.PI*2);
    ctx.fillStyle=`rgba(255,255,255,${0.1+Math.random()*0.5})`; ctx.fill();
  }
  // Grid overlay
  ctx.strokeStyle='rgba(0,245,255,0.04)'; ctx.lineWidth=0.5;
  for(let x=0;x<w;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}
  for(let y=0;y<h;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}

  // Large planet centered
  const pr = Math.min(w, h) * 0.32;
  const cx = w/2, cy = h/2;

  // Glow aura
  const aura = ctx.createRadialGradient(cx,cy,pr*0.7,cx,cy,pr*2.2);
  aura.addColorStop(0, cfg.hex + '44');
  aura.addColorStop(0.5, cfg.hex + '11');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle=aura; ctx.fillRect(0,0,w,h);

  // Planet body
  const pg = ctx.createRadialGradient(cx-pr*0.3, cy-pr*0.3, pr*0.05, cx, cy, pr);
  pg.addColorStop(0, '#ffffff55');
  pg.addColorStop(0.15, cfg.hex + 'ff');
  pg.addColorStop(0.7, cfg.hex + 'cc');
  pg.addColorStop(1, cfg.hex + '44');
  ctx.fillStyle=pg; ctx.beginPath(); ctx.arc(cx,cy,pr,0,Math.PI*2); ctx.fill();

  // Surface bands (horizontal)
  ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,pr,0,Math.PI*2); ctx.clip();
  for(let i=0;i<6;i++){
    const by = cy - pr + (i/6)*pr*2;
    ctx.fillStyle=`rgba(0,0,0,${0.06+Math.random()*0.08})`;
    ctx.fillRect(cx-pr, by, pr*2, 8+Math.random()*14);
  }
  // Terminator shadow
  const shadow = ctx.createLinearGradient(cx+pr*0.2, 0, cx+pr, 0);
  shadow.addColorStop(0,'rgba(0,0,20,0)');
  shadow.addColorStop(1,'rgba(0,0,20,0.72)');
  ctx.fillStyle=shadow; ctx.fillRect(cx-pr, cy-pr, pr*2, pr*2);
  ctx.restore();

  // Orbital ring
  ctx.strokeStyle=cfg.hex+'30'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.ellipse(cx,cy,pr+pr*0.28,pr*0.08,0,0,Math.PI*2); ctx.stroke();

  // HUD frame corners
  const cs=14;
  ctx.strokeStyle=cfg.hex+'88'; ctx.lineWidth=1.5;
  [[cx-pr-10,cy-pr-10,1,1],[cx+pr+10,cy-pr-10,-1,1],[cx-pr-10,cy+pr+10,1,-1],[cx+pr+10,cy+pr+10,-1,-1]].forEach(([ox,oy,sx2,sy2])=>{
    ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+sx2*cs,oy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox,oy+sy2*cs); ctx.stroke();
  });

  // Planet name label bottom center
  ctx.font='bold 13px Orbitron, monospace';
  ctx.fillStyle=cfg.hex+'cc';
  ctx.textAlign='center';
  ctx.fillText(pname.toUpperCase(), cx, h-28);
  ctx.font='10px "Share Tech Mono", monospace';
  ctx.fillStyle='rgba(0,245,255,0.38)';
  ctx.fillText(proj.id + ' // ' + proj.year, cx, h-14);
  ctx.textAlign='left';
}

// ─── PLANET LABELS ────────────────────────────────────────────────
const labDiv = $('labels');
const labelEls = {};
P_ORDER.forEach((pname, i) => {
  const d = document.createElement('div');
  d.className = 'plbl';
  d.style.color = PLANET_CFG[pname].hex;
  d.innerHTML = `<span>${pname}</span><div class="plbl-line"></div>`;
  labDiv.appendChild(d);
  labelEls[pname] = d;
});

function updateLabels() {
  const v = new THREE.Vector3();
  P_ORDER.forEach(pname => {
    pMeshes[pname].getWorldPosition(v);
    v.project(cam);
    const x = (v.x * .5 + .5) * innerWidth;
    const y = (-v.y * .5 + .5) * innerHeight;
    const el = labelEls[pname];
    el.style.left = x + 'px';
    el.style.top  = y + 'px';
    el.style.opacity = (v.z < 1 && STATE === 'overview') ? '0.7' : '0';
  });
}

// ─── PROJECT BUTTONS ─────────────────────────────────────────────
const panel = $('proj-panel');
PROJECTS.forEach((proj, i) => {
  const pname = proj.planet;
  const cfg   = PLANET_CFG[pname];
  const btn   = document.createElement('button');
  btn.className = 'pbtn' + (proj.coming_soon ? '' : '');
  btn.innerHTML = `
    <span class="pnum">0${i+1}</span>
    <span class="pdot" style="background:${cfg.hex};box-shadow:0 0 6px ${cfg.hex}40;"></span>
    <span class="pname">${proj.name}</span>
    ${proj.coming_soon ? '<span class="soon-badge">SOON</span>' : ''}
  `;
  btn.addEventListener('click', () => flyTo('planet', pname));
  btn.addEventListener('mouseenter', () => document.body.classList.add('hov'));
  btn.addEventListener('mouseleave', () => document.body.classList.remove('hov'));
  panel.appendChild(btn);
});

$('resume-btn').addEventListener('click', () => flyTo('sun'));
$('back-btn').addEventListener('click', () => flyTo('overview'));

// Games button — smooth page transition
const gamesBtn = $('games-btn');
if (gamesBtn) {
  gamesBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const overlay = $('page-transition');
    if (overlay) {
      overlay.classList.add('active');
      setTimeout(() => {
        window.location.href = gamesBtn.href;
      }, 700);
    } else {
      window.location.href = gamesBtn.href;
    }
  });
}

document.querySelectorAll('a,button').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('hov'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('hov'));
});

// Also handle dynamically — delegate on proj-modal
document.addEventListener('mouseover', e => {
  if (e.target.closest('.pm-social-item, .pm-gh-link, .pm-demo-link, .pm-close')) {
    document.body.classList.add('hov');
  }
});
document.addEventListener('mouseout', e => {
  if (e.target.closest('.pm-social-item, .pm-gh-link, .pm-demo-link, .pm-close')) {
    document.body.classList.remove('hov');
  }
});

// ─── CURSOR ───────────────────────────────────────────────────────
const curEl = $('cur'), curD = $('cur-d');
document.addEventListener('mousemove', e => {
  curEl.style.left = e.clientX + 'px'; curEl.style.top = e.clientY + 'px';
  curD.style.left  = e.clientX + 'px'; curD.style.top  = e.clientY + 'px';
});

// ─── SICHQONCHA PARALLAX ──────────────────────────────────────────
let mx = 0, my = 0;
document.addEventListener('mousemove', e => {
  mx = (e.clientX / innerWidth  - 0.5) * 2;
  my = (e.clientY / innerHeight - 0.5) * 2;
});

// ─── SOAT ─────────────────────────────────────────────────────────
setInterval(() => {
  const n = new Date();
  $('clock').textContent = [n.getHours(), n.getMinutes(), n.getSeconds()]
    .map(x => String(x).padStart(2, '0')).join(':');
}, 1000);

// ─── ASOSIY ANIMATSIYA ────────────────────────────────────────────
const clk = new THREE.Clock();
let sunAngle = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clk.getDelta(), 0.05);

  // Quyosh aylanishi
  sunMesh.rotation.y += 0.003;

  // Sayyoralar orbital harakati
  P_ORDER.forEach(pname => {
    pPivots[pname].rotation.y += PLANET_CFG[pname].spd * speedMult;
    pMeshes[pname].rotation.y += 0.008;
  });

  // Asteroid belt aylanishi
  scene.children.forEach(obj => {
    if (obj instanceof THREE.Points && obj.geometry.attributes.position.count === 600) {
      obj.rotation.y += 0.0002 * speedMult;
    }
  });

  // Kamera uchish animatsiyasi
  if (isFlying) {
    flyTime += dt;
    const t  = Math.min(flyTime / flyDur, 1);
    const et = ease(t);

    cam.position.set(
      fStart.x + (fEnd.x - fStart.x) * et,
      fStart.y + (fEnd.y - fStart.y) * et,
      fStart.z + (fEnd.z - fStart.z) * et
    );
    lCur.lerpVectors(lStart, lEnd, et);
    cam.lookAt(lCur);
    updateCamPos(cam.position.x, cam.position.y, cam.position.z);

    if (t >= 1) onFlyDone();

  } else if (STATE === 'planet' && ACTIVE) {
    // Sayyora orbitasini kuzat
    const wp = new THREE.Vector3();
    pMeshes[ACTIVE].getWorldPosition(wp);
    const cfg = PLANET_CFG[ACTIVE];
    const off = cfg.r * 5 + 10;
    const tPos = new THREE.Vector3(wp.x + off*0.8, wp.y + cfg.r*2 + 5, wp.z + off);
    cam.position.lerp(tPos, 0.022);
    lCur.lerp(wp, 0.022);
    cam.lookAt(lCur);
    updateCamPos(cam.position.x, cam.position.y, cam.position.z);

  } else if (STATE === 'sun') {
    // Quyosh atrofida sekin orbital harakat
    const t2 = Date.now() * 0.00018;
    cam.position.x += (Math.cos(t2) * 18 - cam.position.x) * 0.012;
    cam.position.z += (Math.sin(t2) * 18 - cam.position.z) * 0.012;
    cam.position.y += (7 - cam.position.y) * 0.01;
    cam.lookAt(0, 0, 0);
    lCur.set(0, 0, 0);

  } else if (STATE === 'overview') {
    cam.position.x += (CAM_OV.x + mx * 8 - cam.position.x) * 0.016;
    cam.position.y += (CAM_OV.y - my * 5 - cam.position.y) * 0.016;
    cam.lookAt(0, 0, 0);
    lCur.set(0, 0, 0);
  }

  updateLabels();
  renderer.render(scene, cam);
}

animate();

// ─── BOOT LOADING ────────────────────────────────────────────────
const MSGS = [
  'LOADING STAR MAPS...',
  'COMPUTING ORBITAL MECHANICS...',
  'RENDERING PLANETARY TEXTURES...',
  'WARMING UP THE SUN...',
  'CALIBRATING ASTEROID BELT...',
  'SYSTEM READY.',
];
let lpct = 0;
const lb = $('lb'), ldMsg = $('ld-msg');
const lint = setInterval(() => {
  lpct += Math.random() * 13 + 5;
  if (lpct >= 100) { lpct = 100; clearInterval(lint); }
  lb.style.width = Math.min(lpct, 100) + '%';
  ldMsg.textContent = MSGS[Math.min(Math.floor(lpct / 20), MSGS.length - 1)];
  if (lpct >= 100) {
    setTimeout(() => {
      const ld = $('loading');
      ld.classList.add('hide');
      setTimeout(() => { ld.style.display = 'none'; showPanel(); }, 1000);
    }, 500);
  }
}, 200);

// ─── RESIZE ───────────────────────────────────────────────────────
window.addEventListener('resize', () => {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});