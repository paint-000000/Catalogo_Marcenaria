/* ═══════════════════════════════════════════════════════════════
   index.js — scripts específicos da home (index.html)

   1. Medalhão de anéis (#sobre) — desenho determinístico do SVG
   2. Motion do #sobre — pin da seção + rise/rotação do medalhão
   3. Reveal on scroll — fades escopados ao #sobre
   4. 02 Tecnologia (#tech-scroll) — camadas 3D dirigidas por scroll
   ═══════════════════════════════════════════════════════════════ */

/* Tronco cortado — fatia elegante em medalhão.
   Casca dourada, preenchimento quente, medula luminosa, anéis finos.
   Medula descentralizada + espaçamento orgânico. Determinístico (PRNG). */
(function(){
  const svg = document.getElementById('rings');
  if(!svg) return;
  const NS = 'http://www.w3.org/2000/svg';

  /* PRNG determinístico (mulberry32) — mesma textura a cada render */
  let s = 0x8f2b1c3d >>> 0;
  const rnd = ()=>{ s=(s+0x6D2B79F5)>>>0; let t=s; t=Math.imul(t^t>>>15,1|t); t=(t+Math.imul(t^t>>>7,61|t))^t; return ((t^t>>>14)>>>0)/4294967296; };

  const R = 500;                 // raio de referência
  const RINGS = 40;              // nº de anéis (refinado p/ escala menor)
  const PTS = 220;               // suavidade do contorno
  const SQUASH = 0.955;          // leve achatamento vertical
  const pithX = -46, pithY = 28; // medula fora do centro geométrico
  const ACC_EVERY = 6;           // cadência dos anéis em ouro
  const WOOD = '#fbf4e4';        // branco quente
  const GOLD = '#c9c3a3';        // ouro/accent

  /* Silhueta lenhosa compartilhada (contorno coerente entre anéis) */
  const lobe = [
    {k:2, a:0.016, p:rnd()*6.283},
    {k:3, a:0.010, p:rnd()*6.283},
    {k:5, a:0.006, p:rnd()*6.283},
  ];
  const field = (a, ph, amp)=>{
    let w = 1;
    for(const L of lobe) w += L.a*Math.sin(a*L.k + L.p);
    w += amp*Math.sin(a*7 + ph);
    w += amp*0.5*Math.sin(a*13 + ph*1.7);
    return w;
  };
  /* Centro de cada anel: migra da medula (interno) ao centro geométrico (externo) */
  const centerAt = t => [ pithX*(1-t)*(1-t), pithY*(1-t)*(1-t) ];
  const ringPath = (r, cx, cy, ph, amp)=>{
    let d='';
    for(let p=0;p<=PTS;p++){
      const a=(p/PTS)*Math.PI*2, w=field(a,ph,amp);
      const x=cx+Math.cos(a)*r*w, y=cy+Math.sin(a)*r*w*SQUASH;
      d+=(p===0?'M':'L')+x.toFixed(1)+' '+y.toFixed(1)+' ';
    }
    return d+'Z';
  };

  /* Raios acumulados com espaçamento orgânico (bandas estreitas/largas) */
  const rInner = 14, weights = []; let tot = 0;
  for(let i=0;i<RINGS;i++){ const w = 0.55 + rnd()*rnd()*1.4; weights.push(w); tot += w; }
  const radii = []; let acc = 0;
  for(let i=0;i<RINGS;i++){ acc += weights[i]; radii.push(rInner + (R-rInner)*acc/tot); }

  /* defs: preenchimento quente da madeira + brilho da medula */
  const defs = document.createElementNS(NS,'defs');
  defs.innerHTML =
    '<radialGradient id="woodFill" cx="46%" cy="44%" r="62%">'+
      '<stop offset="0%" stop-color="#3c3122" stop-opacity="0.60"/>'+
      '<stop offset="55%" stop-color="#241d13" stop-opacity="0.45"/>'+
      '<stop offset="100%" stop-color="#100c07" stop-opacity="0"/>'+
    '</radialGradient>'+
    '<radialGradient id="pithGlow" cx="50%" cy="50%" r="50%">'+
      '<stop offset="0%" stop-color="#efe6c6" stop-opacity="0.22"/>'+
      '<stop offset="42%" stop-color="#c9c3a3" stop-opacity="0.08"/>'+
      '<stop offset="100%" stop-color="#c9c3a3" stop-opacity="0"/>'+
    '</radialGradient>';
  svg.appendChild(defs);

  const [bcx,bcy] = centerAt(1);        // centro geométrico (casca)
  const barkPh = rnd()*6.283;

  /* Disco: preenchimento quente (contorno = anel externo) */
  const base = document.createElementNS(NS,'path');
  base.setAttribute('d', ringPath(R*0.99, bcx, bcy, barkPh, 0.010));
  base.setAttribute('fill','url(#woodFill)'); base.setAttribute('stroke','none');
  svg.appendChild(base);

  /* Brilho da medula */
  const [gx,gy] = centerAt(0.08);
  const glow = document.createElementNS(NS,'circle');
  glow.setAttribute('cx',gx.toFixed(1)); glow.setAttribute('cy',gy.toFixed(1));
  glow.setAttribute('r','130'); glow.setAttribute('fill','url(#pithGlow)');
  svg.appendChild(glow);

  /* Anéis de crescimento */
  for(let i=0;i<RINGS;i++){
    const r = radii[i], t = i/(RINGS-1);
    const [cx,cy] = centerAt(t);
    const ph = rnd()*6.283, amp = 0.004 + rnd()*0.007;
    const path = document.createElementNS(NS,'path');
    path.setAttribute('d', ringPath(r, cx, cy, ph, amp));
    path.setAttribute('fill','none'); path.setAttribute('stroke-linejoin','round');
    const isAcc = ((i+1)%ACC_EVERY===0);
    const dense = 0.16 + t*0.30;                 // mais nítido para fora
    const jitter = 0.82 + rnd()*0.36;            // variação lenhosa
    path.setAttribute('stroke', isAcc ? GOLD : WOOD);
    path.setAttribute('stroke-opacity', (isAcc ? 0.62 : dense*jitter).toFixed(3));
    path.setAttribute('stroke-width', (isAcc ? 1.1 : 0.5 + t*0.45).toFixed(2));
    svg.appendChild(path);
  }

  /* Fissuras radiais — partem da medula, caminhada aleatória, afinam nas pontas */
  const cracks = 3 + Math.floor(rnd()*2);
  for(let c=0;c<cracks;c++){
    const [cx0,cy0] = centerAt(0.12);
    let a = rnd()*Math.PI*2;
    const rEnd = R*(0.4 + rnd()*0.45), seg = 28;
    let d = '';
    for(let sgi=0;sgi<=seg;sgi++){
      const tt = sgi/seg, rr = rInner*0.5 + (rEnd-rInner*0.5)*tt;
      a += (rnd()-0.5)*0.045;
      const w = field(a, c*2.1, 0.006);
      const x = cx0 + Math.cos(a)*rr*w, y = cy0 + Math.sin(a)*rr*w*SQUASH;
      d += (sgi===0?'M':'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
    }
    const p = document.createElementNS(NS,'path');
    p.setAttribute('d',d); p.setAttribute('fill','none');
    p.setAttribute('stroke','#000'); p.setAttribute('stroke-opacity','0.38');
    p.setAttribute('stroke-width','1.2'); p.setAttribute('stroke-linecap','round');
    svg.appendChild(p);
  }

  /* Câmbio (linha fina clara) + casca (bark) dourada mais espessa */
  const cambium = document.createElementNS(NS,'path');
  cambium.setAttribute('d', ringPath(R*0.985, bcx, bcy, barkPh, 0.012));
  cambium.setAttribute('fill','none'); cambium.setAttribute('stroke',WOOD);
  cambium.setAttribute('stroke-opacity','0.5'); cambium.setAttribute('stroke-width','0.7');
  svg.appendChild(cambium);
  const bark = document.createElementNS(NS,'path');
  bark.setAttribute('d', ringPath(R*1.02, bcx, bcy, barkPh, 0.014));
  bark.setAttribute('fill','none'); bark.setAttribute('stroke',GOLD);
  bark.setAttribute('stroke-opacity','0.72'); bark.setAttribute('stroke-width','2.6');
  bark.setAttribute('stroke-linejoin','round');
  svg.appendChild(bark);

  /* Medula luminosa (ponto central) */
  const [dx,dy] = centerAt(0.04);
  const dot = document.createElementNS(NS,'circle');
  dot.setAttribute('cx',dx.toFixed(1)); dot.setAttribute('cy',dy.toFixed(1));
  dot.setAttribute('r','5'); dot.setAttribute('fill','#f2ebce'); dot.setAttribute('fill-opacity','0.30');
  svg.appendChild(dot);
})();

/* Motion do #sobre — só o SVG anima:
   surge de trás da seção de cima (desliza p/ baixo até o lugar) + rotação,
   tudo amarrado ao scroll. A seção pina no fim (a próxima rola por cima). */
(function(){
  const sec = document.getElementById('sobre');
  const medal = document.getElementById('tronco-medal');
  if (!sec || !medal) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  /* Só o medalhão anima: fica preso (sticky, via CSS) e gira sutilmente
     conforme o scroll; o texto da seção sobe normalmente. */
  let ticking = false;
  function update(){
    ticking = false;
    const r = sec.getBoundingClientRect();
    const vh = window.innerHeight;
    if (r.bottom < 0 || r.top > vh) return;
    const pAll = Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh)));
    medal.style.transform = 'rotate(' + (pAll * 120).toFixed(2) + 'deg)';
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
})();

/* Logo vira preto quando a navbar está sobre uma seção clara (fundo branco) */
(function(){
  const logo = document.querySelector('.topbar-logo');
  if (!logo) return;
  const light = [...document.querySelectorAll('.texturas-scroll')];
  if (!light.length) return;
  const LINE = 26; /* altura aprox. do centro do logo na navbar */
  let ticking = false;
  function update(){
    ticking = false;
    const over = light.some(s => {
      const r = s.getBoundingClientRect();
      return r.top <= LINE && r.bottom >= LINE;
    });
    logo.classList.toggle('is-dark', over);
  }
  window.addEventListener('scroll', ()=>{ if(!ticking){ ticking=true; requestAnimationFrame(update); } }, { passive:true });
  window.addEventListener('resize', update);
  update();
})();

/* reveal on scroll (escopado ao #sobre) */
(function(){
  const io=new IntersectionObserver((es)=>{
    es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:0.18});
  document.querySelectorAll('#sobre .fade').forEach((el,i)=>{ el.style.transitionDelay=(i%3*0.08)+'s'; io.observe(el); });
})();

/* Tecnologia — camadas 3D dirigidas por scroll (seção #tech-scroll) */
(function(){
  const sec = document.getElementById('tech-scroll');
  if (!sec) return;
  const planks = Array.from(sec.querySelectorAll('[data-plank]'));
  const shadow = sec.querySelector('[data-plank-shadow]');
  const labels = Array.from(sec.querySelectorAll('[data-tech-label]'));
  const clamp = (v) => Math.max(0, Math.min(1, v));
  let ticking = false;
  const update = () => {
    ticking = false;
    const r = sec.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    const total = sec.offsetHeight - window.innerHeight;
    const p = clamp(-r.top / total);
    const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    /* separação menor no mobile p/ as camadas não vazarem sobre o texto */
    const spread = window.innerWidth <= 768 ? 62 : 120;
    const gap = 10 + eased * spread;
    const n = planks.length;
    planks.forEach((el, i) => {
      el.style.transform = `translateZ(${((i - (n - 1) / 2) * gap).toFixed(1)}px)`;
    });
    if (shadow) {
      shadow.style.transform = `scale(${(1 + eased * 0.25).toFixed(3)})`;
      shadow.style.opacity = (0.7 - eased * 0.3).toFixed(2);
    }
    const step = 0.85 / (labels.length + 1);
    labels.forEach((el, i) => {
      const on = p > step * (i + 1);
      el.style.opacity = on ? '1' : '0';
      el.style.transform = on ? 'none' : 'translateY(14px)';
    });
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
})();

/* ═══ TEXTURAS · portado do catalogo.js do site de pisos (autônomo) ═══ */
(function texturasHome(){
      (function texturasLaterais() {
        const wrap = document.getElementById('texturas');
        if (!wrap) return;
        const regua = document.getElementById('texturas-regua');
        const nome = document.getElementById('texturas-nome');
        const desc = document.getElementById('texturas-desc');
        const atual = document.getElementById('texturas-atual');
        const total = document.getElementById('texturas-total');
        const stage = wrap.querySelector('.texturas-stage');

        // Ordenadas por luminância média da textura: da mais clara à mais escura.
        // Descrições oficiais de parket.com.br (seção Revestimentos).
        const ESPECIES = [
          ['cabreuva-branca', 'Cabreúva Branca', 'Mais clara e delicada, é valorizada por sua suavidade e por criar atmosferas leves e acolhedoras.'],
          ['pinho-de-riga', 'Pinho de Riga', 'Clara e de tom amarelado suave, com nós marcantes que remetem à madeira das construções históricas brasileiras.'],
          ['tauari', 'Tauari', 'Clara e homogênea, o tauari ilumina os ambientes, oferecendo um visual moderno e minimalista.'],
          ['carvalho-europeu', 'Carvalho Europeu', 'Madeira nobre e versátil, com veios marcantes e tonalidade clara, perfeita para ambientes sofisticados e atemporais.'],
          ['freijo', 'Freijó', 'Leve e versátil, o freijó apresenta tonalidade amarelada e veios discretos, trazendo leveza e naturalidade aos espaços.'],
          ['peroba-do-campo', 'Peroba do Campo', 'Tradicional e charmosa, sua coloração variada entre o rosado e o dourado confere autenticidade e beleza natural.'],
          ['cabreuva-dourada', 'Cabreúva Dourada', 'Apresenta brilho natural e cor dourada, com veios elegantes que proporcionam luxo e vitalidade.'],
          ['catuaba', 'Catuaba', 'Madeira de cor intensa e veios bem definidos, ideal para quem busca personalidade e impacto estético.'],
          ['teca', 'Teca', 'Resistente à umidade, com tom dourado-amarronzado e veios sutis, traz sofisticação e longa durabilidade.'],
          ['pau-ferro', 'Pau Ferro', 'De contraste intenso entre marrom e bege, destaca-se pela beleza exótica e pelo caráter contemporâneo.'],
          ['itauba', 'Itaúba', 'Resistente e de tonalidade castanho-esverdeada, oferece equilíbrio entre rusticidade e sofisticação.'],
          ['cumaru', 'Cumaru', 'Madeira extremamente resistente, de cor castanho-avermelhada, indicada para projetos que exigem durabilidade e imponência.'],
          ['nogueira', 'Nogueira', 'De tom escuro e elegante, a nogueira transmite calor e requinte, ideal para composições modernas e acolhedoras.'],
          ['ipe-tabaco', 'Ipê Tabaco', 'Elegante e marcante, possui tom escuro e uniforme, sendo um dos preferidos para ambientes sofisticados e robustos.']
        ];
        const n = ESPECIES.length;
        const pad = (v) => String(v).padStart(2, '0');

        // Monta as imagens empilhadas (crossfade por opacity)
        ESPECIES.forEach(([slug, label], i) => {
          const img = document.createElement('img');
          img.src = `texturas/${slug}.jpg`;
          img.alt = '';
          img.loading = 'lazy';
          img.decoding = 'async';
          if (i === 0) img.classList.add('is-visivel');
          regua.appendChild(img);
        });
        total.textContent = pad(n);

        const palco = wrap.querySelector('.texturas-palco');
        const setas = Array.from(wrap.querySelectorAll('.texturas-seta'));
        const imgs = Array.from(regua.children);
        const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

        let idx = 0;
        let nomeTimer = null;
        nome.textContent = ESPECIES[0][1];
        desc.textContent = ESPECIES[0][2];

        const trocaNome = (label, texto) => {
          nome.classList.add('is-trocando');
          desc.classList.add('is-trocando');
          clearTimeout(nomeTimer);
          nomeTimer = setTimeout(() => {
            nome.textContent = label;
            desc.textContent = texto;
            nome.classList.remove('is-trocando');
            desc.classList.remove('is-trocando');
          }, 200);
        };

        // dir: +1 avança (entra pela direita), -1 volta (entra pela esquerda)
        const ir = (next, dir) => {
          next = clamp(next, 0, n - 1);
          if (next === idx) return;
          if (!dir) dir = next > idx ? 1 : -1;

          const sai = imgs[idx];
          const entra = imgs[next];
          sai.style.setProperty('--sai', (dir * -8) + '%');
          sai.classList.remove('is-visivel');
          entra.style.setProperty('--sai', (dir * 8) + '%');
          entra.style.setProperty('--arrasto', '0px');
          // força o reflow para que a posição inicial seja aplicada antes da transição
          void entra.offsetWidth;
          entra.classList.add('is-visivel');

          idx = next;
          atual.textContent = pad(next + 1);
          trocaNome(ESPECIES[next][1], ESPECIES[next][2]);
          stage.style.setProperty('--texturas-p', (n > 1 ? next / (n - 1) : 1).toFixed(4));
          setas.forEach(b => {
            const d = Number(b.dataset.dir);
            b.disabled = (d < 0 && idx === 0) || (d > 0 && idx === n - 1);
          });
          palco.classList.add('is-usado');
        };

        stage.style.setProperty('--texturas-p', '0');
        setas.forEach(b => {
          if (Number(b.dataset.dir) < 0) b.disabled = true;
          b.addEventListener('click', () => ir(idx + Number(b.dataset.dir), Number(b.dataset.dir)));
        });

        // ── roda/trackpad horizontal (deltaX) e shift+scroll
        let acumulado = 0;
        let travado = false;
        wrap.addEventListener('wheel', (e) => {
          const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
          if (!dx) return;
          e.preventDefault();
          if (travado) return;
          acumulado += dx;
          if (Math.abs(acumulado) >= 60) {
            const dir = acumulado > 0 ? 1 : -1;
            acumulado = 0;
            travado = true;
            setTimeout(() => { travado = false; }, 320);
            ir(idx + dir, dir);
          }
        }, { passive: false });

        // ── arraste com mouse/toque sobre a régua
        let inicioX = null;
        let largura = 1;
        const alvo = () => imgs[idx];

        regua.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          inicioX = e.clientX;
          largura = regua.offsetWidth || 1;
          regua.classList.add('is-arrastando');
          regua.setPointerCapture(e.pointerId);
        });
        regua.addEventListener('pointermove', (e) => {
          if (inicioX === null) return;
          const dx = e.clientX - inicioX;
          alvo().style.setProperty('--arrasto', (dx * 0.25).toFixed(1) + 'px');
        });
        const soltar = (e) => {
          if (inicioX === null) return;
          const dx = e.clientX - inicioX;
          inicioX = null;
          regua.classList.remove('is-arrastando');
          alvo().style.setProperty('--arrasto', '0px');
          if (Math.abs(dx) > Math.max(40, largura * 0.12)) {
            const dir = dx < 0 ? 1 : -1;
            ir(idx + dir, dir);
          }
        };
        regua.addEventListener('pointerup', soltar);
        regua.addEventListener('pointercancel', soltar);

        // ── setas do teclado quando a seção está na tela
        window.addEventListener('keydown', (e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          const r = wrap.getBoundingClientRect();
          if (r.bottom < window.innerHeight * 0.3 || r.top > window.innerHeight * 0.7) return;
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          ir(idx + dir, dir);
        });
      })();
})();

/* Ano corrente no rodapé */
(function(){ var y=document.getElementById('footer-year'); if(y) y.textContent=new Date().getFullYear(); })();
