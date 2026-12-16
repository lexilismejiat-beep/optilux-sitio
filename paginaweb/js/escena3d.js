/* Optilux · escena 3D de la portada: anillo de páginas web flotando */
(function(){
  var caja = document.getElementById('hero3d');
  var lienzo = document.getElementById('lienzo3d');
  if(!caja || !lienzo) return;
  function sin3d(){ caja.classList.add('sin-3d'); }
  if(!window.THREE){ sin3d(); return; }
  var reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer;
  try{
    renderer = new THREE.WebGLRenderer({canvas:lienzo, antialias:true, alpha:true, powerPreference:'high-performance'});
  }catch(e){ sin3d(); return; }
  if(!renderer.getContext()){ sin3d(); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;

  var escena = new THREE.Scene();
  escena.fog = new THREE.Fog(0x071245, 7, 15);
  var camara = new THREE.PerspectiveCamera(36, 1, .1, 60);

  var anillo = new THREE.Group();
  var raiz = new THREE.Group();
  raiz.add(anillo);
  escena.add(raiz);

  var SLUGS = ['vidente-luna','margaritas-surf-city','torres-metal-roofing','el-padrino','monabella','rancho-castillo','mixturas-fusion','iglesia-dunamis-greenville','pretty-rose-organic'];
  var N = SLUGS.length, R = 3.4, W = 2.75, H = W*440/640;
  var tarjetas = [];

  function redondo(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}

  function texturaFrente(img){
    var c=document.createElement('canvas'); c.width=640; c.height=440;
    var x=c.getContext('2d');
    redondo(x,2,2,636,436,24); x.save(); x.clip();
    x.fillStyle='#e9edf6'; x.fillRect(0,0,640,40);
    [['#ff5f57',22],['#febc2e',42],['#28c840',62]].forEach(function(d){x.fillStyle=d[0];x.beginPath();x.arc(d[1],20,6,0,7);x.fill();});
    x.fillStyle='#fff'; redondo(x,88,10,360,20,8); x.fill();
    if(img) x.drawImage(img,0,40,640,400); else {x.fillStyle='#16225f';x.fillRect(0,40,640,400);}
    var g=x.createLinearGradient(0,40,0,440); g.addColorStop(0,'rgba(255,255,255,.10)'); g.addColorStop(.4,'rgba(255,255,255,0)');
    x.fillStyle=g; x.fillRect(0,40,640,400);
    x.restore();
    redondo(x,2,2,636,436,24); x.lineWidth=3; x.strokeStyle='rgba(255,255,255,.55)'; x.stroke();
    var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t;
  }
  function texturaDorso(){
    var c=document.createElement('canvas'); c.width=320; c.height=220;
    var x=c.getContext('2d');
    redondo(x,1,1,318,218,12); x.save(); x.clip();
    var g=x.createLinearGradient(0,0,320,220); g.addColorStop(0,'#1d3aa8'); g.addColorStop(1,'#0a1454');
    x.fillStyle=g; x.fillRect(0,0,320,220);
    x.fillStyle='rgba(255,255,255,.06)';
    for(var i=0;i<14;i++){x.fillRect(0,i*16,320,1);}
    x.restore();
    redondo(x,1,1,318,218,12); x.lineWidth=2; x.strokeStyle='rgba(127,211,255,.45)'; x.stroke();
    var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t;
  }
  var dorso = texturaDorso();
  var geo = new THREE.PlaneGeometry(W,H);

  SLUGS.forEach(function(s,i){
    var piv = new THREE.Group();
    var a = i/N*Math.PI*2;
    piv.position.set(Math.sin(a)*R, 0, Math.cos(a)*R);
    piv.rotation.y = a;
    var mf = new THREE.MeshBasicMaterial({map:texturaFrente(null), transparent:true, side:THREE.FrontSide});
    var frente = new THREE.Mesh(geo, mf);
    var md = new THREE.MeshBasicMaterial({map:dorso, transparent:true, opacity:.5, depthWrite:false, side:THREE.FrontSide});
    var atras = new THREE.Mesh(geo, md); atras.rotation.y = Math.PI;
    piv.add(frente); piv.add(atras);
    anillo.add(piv);
    tarjetas.push({piv:piv, fase:Math.random()*6.28, base:(i%3-1)*.35});
    var img = new Image();
    img.onload = function(){ mf.map.dispose(); mf.map = texturaFrente(img); mf.needsUpdate = true; };
    img.src = 'img/modelos/'+s+'.webp';
  });

  /* brillo del sol detrás */
  function sprite(colores, tam){
    var c=document.createElement('canvas'); c.width=c.height=256;
    var x=c.getContext('2d'), g=x.createRadialGradient(128,128,0,128,128,128);
    colores.forEach(function(k){g.addColorStop(k[0],k[1]);});
    x.fillStyle=g; x.fillRect(0,0,256,256);
    var t=new THREE.CanvasTexture(c);
    var s=new THREE.Sprite(new THREE.SpriteMaterial({map:t, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, fog:false}));
    s.scale.set(tam,tam,1); return s;
  }
  var sol = sprite([[0,'rgba(255,214,80,.95)'],[.25,'rgba(255,150,30,.45)'],[.6,'rgba(255,110,30,.08)'],[1,'rgba(255,110,30,0)']], 9);
  sol.position.set(0,.4,-5.5); escena.add(sol);
  var suelo = sprite([[0,'rgba(34,167,234,.45)'],[.5,'rgba(34,167,234,.08)'],[1,'rgba(34,167,234,0)']], 10);
  suelo.position.set(0,-2.1,0); suelo.scale.set(11,2.4,1); escena.add(suelo);

  /* estrellas / partículas */
  var nP = 260, pos = new Float32Array(nP*3);
  for(var i=0;i<nP;i++){ pos[i*3]=(Math.random()-.5)*16; pos[i*3+1]=(Math.random()-.5)*9; pos[i*3+2]=(Math.random()-.5)*12-2; }
  var pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos,3));
  var puntos = new THREE.Points(pg, new THREE.PointsMaterial({color:0xbfe8ff, size:.045, transparent:true, opacity:.8, depthWrite:false}));
  escena.add(puntos);

  /* tamaño */
  var ancho=1, alto=1;
  function medir(){
    var r = lienzo.getBoundingClientRect();
    ancho = Math.max(1, r.width); alto = Math.max(1, r.height);
    renderer.setSize(ancho, alto, false);
    camara.aspect = ancho/alto;
    var dist = Math.max(10.5, (R+.45)/(Math.tan(camara.fov*Math.PI/360)*camara.aspect) + 1.4);
    camara.position.set(0, 1.5, dist);
    camara.lookAt(0, -.85, 0);
    escena.fog.near = dist - R + .5; escena.fog.far = dist + R + 2.5;
    camara.updateProjectionMatrix();
  }
  medir();
  window.addEventListener('resize', medir);

  /* interacción: parallax + arrastre horizontal */
  var mx=0, my=0, tx=0, ty=0, giro=0, vel=reducir?0:.0026, arrastre=null, impulso=0;
  window.addEventListener('pointermove', function(e){
    tx = (e.clientX/window.innerWidth - .5);
    ty = (e.clientY/window.innerHeight - .5);
  }, {passive:true});
  lienzo.style.touchAction = 'pan-y';
  lienzo.addEventListener('pointerdown', function(e){ arrastre={x:e.clientX, g:giro, t:performance.now()}; });
  window.addEventListener('pointermove', function(e){
    if(!arrastre) return;
    var dx = e.clientX - arrastre.x;
    giro = arrastre.g + dx*.006;
    impulso = dx*.00009;
  }, {passive:true});
  window.addEventListener('pointerup', function(){ arrastre=null; });
  window.addEventListener('pointercancel', function(){ arrastre=null; });

  /* bucle (se pausa fuera de pantalla) */
  var visible = true, corriendo = false, t0 = performance.now();
  function cuadro(now){
    if(!visible || document.hidden){ corriendo=false; return; }
    var t = (now - t0)/1000;
    if(!arrastre){ giro += vel + impulso; impulso *= .95; }
    anillo.rotation.y = giro;
    mx += (tx-mx)*.05; my += (ty-my)*.05;
    raiz.rotation.x = .08 + my*.16;
    raiz.rotation.z = -mx*.06;
    raiz.position.x = mx*.5;
    for(var i=0;i<tarjetas.length;i++){
      var k=tarjetas[i];
      k.piv.position.y = k.base + Math.sin(t*.9 + k.fase)*.14;
    }
    puntos.rotation.y = t*.015;
    sol.material.opacity = .85 + Math.sin(t*.8)*.12;
    renderer.render(escena, camara);
    requestAnimationFrame(cuadro);
  }
  function arrancar(){ if(!corriendo){ corriendo=true; requestAnimationFrame(cuadro); } }
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){ visible = es[0].isIntersecting; if(visible) arrancar(); }).observe(caja);
  }
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) arrancar(); });
  arrancar();
})();
