(() => {
  'use strict';
  const cubeEl = document.querySelector('#cube');
  const sceneEl = document.querySelector('#scene');
  const stageEl = document.querySelector('#stage');
  const moveEl = document.querySelector('#moveCount');
  const timerEl = document.querySelector('#timer');
  const statusEl = document.querySelector('#gameStatus');
  const badgeEl = document.querySelector('#selectionBadge');
  const faceCodeEl = document.querySelector('#faceCode');
  const faceNameEl = document.querySelector('#faceName');
  const rowEl = document.querySelector('#rowValue');
  const colEl = document.querySelector('#colValue');
  const toastEl = document.querySelector('#toast');

  const colors = { front:'#23a8ff', back:'#26c46c', right:'#ff3f2f', left:'#ff8a22', top:'#f4f1e9', bottom:'#ffd425' };
  const faceNames = ['FRONT','RIGHT','BACK','LEFT','TOP','BOTTOM'];
  const faceCodes = ['F','R','B','L','U','D'];
  const faceNormals = { front:[0,0,1], back:[0,0,-1], right:[1,0,0], left:[-1,0,0], top:[0,-1,0], bottom:[0,1,0] };
  const I = () => [[1,0,0],[0,1,0],[0,0,1]];
  let cubies = [];
  let activeFace = 0, row = 0, col = 0, moves = 0, startedAt = null, timerId = null, busy = false, soundOn = true;
  let viewX = -24, viewY = 34, drag = null;

  const mulV = (m, v) => [
    m[0][0]*v[0] + m[0][1]*v[1] + m[0][2]*v[2],
    m[1][0]*v[0] + m[1][1]*v[1] + m[1][2]*v[2],
    m[2][0]*v[0] + m[2][1]*v[1] + m[2][2]*v[2]
  ].map(n => Math.round(n));
  const mulM = (a,b) => a.map((r,i) => b[0].map((_,j) => Math.round(r[0]*b[0][j]+r[1]*b[1][j]+r[2]*b[2][j])));
  const rotM = (axis, dir) => {
    if (axis === 'x') return [[1,0,0],[0,0,-dir],[0,dir,0]];
    if (axis === 'y') return [[0,0,dir],[0,1,0],[-dir,0,0]];
    return [[0,-dir,0],[dir,0,0],[0,0,1]];
  };
  const cssMatrix = m => `matrix3d(${m[0][0]},${m[1][0]},${m[2][0]},0,${m[0][1]},${m[1][1]},${m[2][1]},0,${m[0][2]},${m[1][2]},${m[2][2]},0,0,0,0,1)`;
  const baseTransform = c => {
    const step = 'calc(var(--piece) + var(--gap))';
    return `translate3d(calc(${c.pos[0]} * ${step}),calc(${c.pos[1]} * ${step}),calc(${c.pos[2]} * ${step})) ${cssMatrix(c.ori)}`;
  };

  function createCube() {
    cubeEl.innerHTML = '';
    cubies = [];
    let id = 0;
    for (let x=-1; x<=1; x++) for (let y=-1; y<=1; y++) for (let z=-1; z<=1; z++) {
      if (x===0 && y===0 && z===0) continue;
      const stickers = {
        front: z===1 ? colors.front : null, back: z===-1 ? colors.back : null,
        right: x===1 ? colors.right : null, left: x===-1 ? colors.left : null,
        top: y===-1 ? colors.top : null, bottom: y===1 ? colors.bottom : null
      };
      const el = document.createElement('div');
      el.className = 'cubie'; el.dataset.id = id;
      Object.entries(stickers).forEach(([face,color]) => {
        const f = document.createElement('div');
        f.className = `face ${face}`; f.dataset.color = color ? face : 'none';
        if (color) f.style.setProperty('--sticker', color);
        el.appendChild(f);
      });
      cubeEl.appendChild(el);
      cubies.push({ id:id++, home:[x,y,z], pos:[x,y,z], ori:I(), stickers, el });
    }
    render(); updateSelection();
  }

  function render() { cubies.forEach(c => { c.el.style.transition = 'none'; c.el.style.transform = baseTransform(c); }); }
  function faceBasis() {
    const f = faceNames[activeFace].toLowerCase();
    const map = {
      front:{n:[0,0,1], right:[1,0,0], down:[0,1,0]}, right:{n:[1,0,0], right:[0,0,-1], down:[0,1,0]},
      back:{n:[0,0,-1], right:[-1,0,0], down:[0,1,0]}, left:{n:[-1,0,0], right:[0,0,1], down:[0,1,0]},
      top:{n:[0,-1,0], right:[1,0,0], down:[0,0,1]}, bottom:{n:[0,1,0], right:[1,0,0], down:[0,0,-1]}
    };
    return map[f];
  }
  function axisFrom(v) { return v[0] ? ['x',v[0]] : v[1] ? ['y',v[1]] : ['z',v[2]]; }
  function updateSelection() {
    const basis = faceBasis();
    cubies.forEach(c => {
      const onRow = c.pos[0]*basis.down[0]+c.pos[1]*basis.down[1]+c.pos[2]*basis.down[2] === row-1;
      const onCol = c.pos[0]*basis.right[0]+c.pos[1]*basis.right[1]+c.pos[2]*basis.right[2] === col-1;
      const onFace = c.pos[0]*basis.n[0]+c.pos[1]*basis.n[1]+c.pos[2]*basis.n[2] === 1;
      c.el.classList.toggle('selected', onFace && (onRow || onCol));
    });
    faceCodeEl.textContent = faceCodes[activeFace]; faceNameEl.textContent = faceCodes[activeFace];
    rowEl.textContent = row+1; colEl.textContent = col+1;
    badgeEl.textContent = `${faceNames[activeFace]} · ROW ${row+1} · COL ${col+1}`;
  }
  function ensureTimer() {
    if (startedAt) return;
    startedAt = Date.now();
    timerId = setInterval(() => {
      const s = Math.floor((Date.now()-startedAt)/1000);
      timerEl.textContent = `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
    }, 250);
  }
  function clickSound() {
    if (!soundOn) return;
    try {
      const ctx = new (window.AudioContext||window.webkitAudioContext)();
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type='square'; osc.frequency.value=76; gain.gain.setValueAtTime(.025,ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.045);
      osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime+.05);
    } catch (_) {}
  }
  async function turn(axis, layer, dir, countMove=true) {
    if (busy) return false;
    busy = true; ensureTimer(); clickSound();
    const chosen = cubies.filter(c => c.pos[{x:0,y:1,z:2}[axis]] === layer);
    const start = chosen.map(c => [c,baseTransform(c)]);
    const rotate = `rotate${axis.toUpperCase()}(${dir*90}deg)`;
    chosen.forEach((c,i) => { c.el.style.transition='none'; c.el.style.transform = `${rotate.replace(dir*90,0)} ${start[i][1]}`; });
    cubeEl.getBoundingClientRect();
    chosen.forEach((c,i) => { c.el.style.transition='transform 360ms cubic-bezier(.65,0,.35,1)'; c.el.style.transform = `${rotate} ${start[i][1]}`; });
    await new Promise(r => setTimeout(r, 390));
    const rm = rotM(axis,dir);
    chosen.forEach(c => { c.pos = mulV(rm,c.pos); c.ori = mulM(rm,c.ori); });
    render();
    if (countMove) { moves++; moveEl.textContent=String(moves).padStart(3,'0'); }
    statusEl.textContent = isSolved() ? 'SOLVED' : 'IN PLAY';
    statusEl.style.color = isSolved() ? 'var(--lime)' : 'var(--ink)';
    updateSelection(); busy=false; return true;
  }
  function isSolved() { return cubies.every(c => c.pos.every((v,i)=>v===c.home[i]) && JSON.stringify(c.ori)===JSON.stringify(I())); }
  function rowMove(dir) {
    const b=faceBasis(), [axis,sign]=axisFrom(b.down);
    turn(axis,(row-1)*sign,dir*sign);
  }
  function colMove(dir) {
    const b=faceBasis(), [axis,sign]=axisFrom(b.right);
    turn(axis,(col-1)*sign,dir*sign);
  }
  function selectFace(key) {
    const transitions = {
      ArrowRight:{0:1,1:2,2:3,3:0,4:1,5:1}, ArrowLeft:{0:3,3:2,2:1,1:0,4:3,5:3},
      ArrowUp:{0:4,1:4,2:4,3:4,4:2,5:0}, ArrowDown:{0:5,1:5,2:5,3:5,4:0,5:2}
    };
    activeFace = transitions[key][activeFace]; updateSelection(); clickSound();
  }
  function keyAction(key) {
    if (busy && ['w','a','s','d'].includes(key)) return;
    if (key.startsWith('Arrow')) selectFace(key);
    else if (key==='PageUp') { row=(row+1)%3; updateSelection(); clickSound(); }
    else if (key==='PageDown') { col=(col+1)%3; updateSelection(); clickSound(); }
    else if (key==='w') rowMove(-1); else if (key==='s') rowMove(1);
    else if (key==='a') colMove(-1); else if (key==='d') colMove(1);
  }
  document.addEventListener('keydown', e => {
    const key=e.key.length===1?e.key.toLowerCase():e.key;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','w','a','s','d'].includes(key)) { e.preventDefault(); keyAction(key); pulseKey(key); }
  });
  document.querySelectorAll('[data-key]').forEach(btn => btn.addEventListener('click', () => { keyAction(btn.dataset.key); pulseKey(btn.dataset.key); }));
  function pulseKey(key) { document.querySelectorAll(`[data-key="${key}"]`).forEach(b=>{b.classList.add('key-active');setTimeout(()=>b.classList.remove('key-active'),150);}); }

  document.querySelector('#scrambleBtn').addEventListener('click', async () => {
    if (busy) return; showToast('SCRAMBLING · 18 MOVES');
    const axes=['x','y','z'];
    for(let i=0;i<18;i++) { const axis=axes[Math.floor(Math.random()*3)], layer=[-1,0,1][Math.floor(Math.random()*3)], dir=Math.random()>.5?1:-1; await turn(axis,layer,dir,true); }
  });
  document.querySelector('#resetBtn').addEventListener('click', () => {
    if (busy) return; clearInterval(timerId); moves=0; startedAt=null; moveEl.textContent='000'; timerEl.textContent='00:00'; statusEl.textContent='SOLVED'; statusEl.style.color='var(--lime)'; createCube(); showToast('CUBE RESET');
  });
  document.querySelector('#soundBtn').addEventListener('click', e => { soundOn=!soundOn; e.currentTarget.setAttribute('aria-pressed',soundOn); e.currentTarget.innerHTML=`<span class="status-dot" style="${soundOn?'':'background:#555;box-shadow:none'}"></span> Sound ${soundOn?'on':'off'}`; });
  const dialog=document.querySelector('#helpDialog');
  document.querySelector('#helpBtn').onclick=()=>dialog.showModal(); document.querySelector('#closeHelp').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  function showToast(msg){toastEl.textContent=msg;toastEl.classList.add('show');setTimeout(()=>toastEl.classList.remove('show'),1500);}

  stageEl.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,vx:viewX,vy:viewY};stageEl.setPointerCapture(e.pointerId);});
  stageEl.addEventListener('pointermove',e=>{if(!drag)return;viewY=drag.vy+(e.clientX-drag.x)*.35;viewX=Math.max(-78,Math.min(78,drag.vx-(e.clientY-drag.y)*.3));sceneEl.style.transform=`rotateX(${viewX}deg) rotateY(${viewY}deg)`;});
  stageEl.addEventListener('pointerup',()=>drag=null); stageEl.addEventListener('pointercancel',()=>drag=null);
  createCube(); statusEl.style.color='var(--lime)';
})();

