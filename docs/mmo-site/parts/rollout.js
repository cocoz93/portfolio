(() => {
  const root = document.getElementById('ru-case');
  const board = root && root.querySelector('.amc-board');
  if (!board) return;
  const { ax, ay, bx, by, X, Y, f1, box, out, raw, line, group, far, prism, floor,
    pawn, server, trace, via, pin, bridge, DEFS } = createCircuitBoard('ru');

  const lane = (key, stages, build) => group('class="st '+key+'" data-on="'+stages+'"',build);
  const baseWord=(s,u,v,h=30)=>raw('<text transform="matrix('+[ax,ay,-bx,-by].map(n=>n.toFixed(4)).join(' ')+' '+f1(X(u,v))+' '+f1(Y(u,v))+')" font-size="'+h+'" class="fw">'+s+'</text>');
  const xy=(u,v,z=0)=>f1(X(u,v))+' '+f1(Y(u,v,z));
  const link=(s,u0,v0,u1,v1)=>bridge(s,u0,v0,u1,v1,[1.5,1.5,1.5,1.5]);
  const port=(u,v,r)=>{
    for (let d of [-.72,-.36,0,.36,.72]) {
      pin(u-r-10,v+d*r-2.5,12,5);
      pin(u+d*r-2.5,v-r-10,5,12);
    }
  };
  const chip=(a,b,r,layers)=>{port(a,b,r);server(a,b,r,layers,-1)};
  const routing='1 3', transfer='2', every='1 2 3';
  const tagList=[];
  const tag=(name,id,t,u,v,z,dx=0,dy=0)=>tagList.push([name,id,t,X(u,v)+dx,Y(u,v,z)+dy]);
  // 구역은 뒤에서 앞으로 쌓는다. en-* 는 등장 차례를 잡는 이름이다(enter.js).
  lane('storage en-floor',transfer,()=>{floor(192,264,690,416)});
  lane('directory en-floor',routing,()=>{floor(0,264,174,416)});
  lane('nextzone en-floor',every,()=>{floor(450,0,690,246);baseWord('ZONE V2',467,12,34)});
  lane('oldzone en-floor',transfer,()=>{floor(192,0,432,246);baseWord('ZONE V1',209,12,34)});
  lane('clients en-floor',every,()=>{floor(0,0,174,246);baseWord('CLIENT',14,12,30)});

  // 캐릭터 서버가 입장할 존을 알려 주면 클라이언트가 그 존에 직접 접속한다.
  lane('directory lookup en-wire',routing,()=>{
    link(routing,43,246,133,264);
    [-29,-12,12,29].forEach((k,i)=>{
      const p=[[87+k,200],[87+k,232],[87+k*.74,241],[87+k*.74,308]];
      trace(p,i,93,i%2===1);
      via(87+k,200);
    });
  });
  lane('to-game en-wire',every,()=>{
    link(every,174,48,192,85);link(every,432,48,450,85);
    line([[196,65],[429,65]],'stroke="#0b1625" stroke-width="23"');
    [0,1,2].forEach(i=>{
      const v=55+10*i,u=92+18*i,end=554+17*i;
      const pts=[[u,90],[u,v+8],[u+8,v],[end-10,v],[end,v+10],[end,109]];
      trace(pts,i+1,155,false,'to-v2');
      via(u,90);
    });
    raw('<g transform="translate('+xy(430,65)+') rotate(-19.1)" class="direct-mark"><path d="M-14 -11 0 0-14 11M0-11 14 0 0 11" stroke="#0b1625" stroke-width="9" stroke-linejoin="round" fill="none"/><path d="M-14-11 0 0 -14 11M0 -11 14 0 0 11" stroke="#a6e1ff" stroke-width="4.6" stroke-linejoin="round" fill="none"/></g>');
  });
  // 두 존 모두 한 DB에 연결한다.
  lane('storage data-links en-wire',transfer,()=>{
    link(transfer,286,246,333,264);
    link(transfer,548,246,600,264);
    [-12,0,12].forEach((k,i)=>{
      trace([[309+k,192],[309+k,267],[291+k,285],[291+k,332]],i,120);
      trace([[309,375+k*.8],[333,399+k*.8],[537+k,399+k*.8],[574+k,362+k*.8],[574+k,194]],i+4,159);
    });
  });
  lane('join en-wire',transfer,()=>{
    link(transfer,432,127,450,173);
    for(let j=0;j<3;j++) trace([[363,137+j*13],[518,137+j*13]],j+2,139);
  });
  lane('storage en-chip',transfer,()=>{
    chip(289,350,42,3);
    for (let d of [-14,0,14])pin(331,350+d-2,9,4);
  });
  lane('directory en-chip',routing,()=>chip(87,352,43,3));
  lane('nextzone en-chip',every,()=>chip(570,152,61,1));
  lane('oldzone en-chip',transfer,()=>chip(312,152,61,1));
  raw('<g class="ru-power" transform="translate('+xy(312,152,20)+') scale(1 .61)" stroke="#74777f" stroke-width="5.1" stroke-linecap="round" fill="none"><path d="M-10 -15a18 18 0 1 0 20 0M0-22V-3"/></g>');
  lane('clients',every,()=>{
    const seats=far(Array.from({length:5},(_,i)=>[0,1,2,3].map(j=>[35+26*i,111+24*j,i,j])).flat());
    for(const [u,v,i,j] of seats){
      if(i===4&&j===0)group('class="one-user en-seat"',()=>prism(u-8,v-8,16,16,0,20,['#ade3ff','#3a90c4','#64bbf3']));
      else group('class="en-seat"',()=>pawn(u,v,1.38));
    }
  });

  // 초록색 자물쇠는 전사의 저장 권한을 나타낸다.
  const actor=(name,ref,u,v,s)=>{
    raw('<g class="en-actor" transform="translate('+xy(u,v,21)+') scale('+s+')"><g class="ru-actor '+name+'"><use href="#ru-'+ref+'"/></g></g>');
  };
  actor('ru-healer','heal-f',570,152,1.15);
  actor('ru-warrior','war-r',312,152,1.16);
  actor('ru-arrived','war-f',538,154,1.08);
  raw('<g class="ru-lease"><circle r="16" fill="#0c2826" stroke="#72e8bd" stroke-width="1.9"/><path d="M-5 -1V-4.5a5 5 0 0 1 10 0V-1" stroke="#8af1cb" stroke-width="2.3" fill="none"/><rect x="-8" y="-2" width="16" height="10" rx="1.8" fill="#8af1cb"/><path d="M0 1V5" stroke="#10543f" stroke-width="2"/></g>');
  tag('client',every,'클라이언트',26,124,0,-26,5);
  tag('char',routing,'캐릭터 서버',87,352,108,0,-6);
  tag('database',transfer,'공용 DB',289,350,104,0,-4);
  tag('v1',transfer,'구버전 존',312,152,139,0,-5);
  tag('v2',every,'신버전 존',570,152,139,0,-6);
  const vb={x:box.x0-18,y:box.y0-42,w:box.x1-box.x0+36,h:box.y1-box.y0+82};
  board.style.setProperty('--aspect',vb.w/vb.h);
  const svg='<svg class="amc-svg" viewBox="'+[vb.x,vb.y,vb.w,vb.h].map(f1).join(' ')+'" aria-hidden="true">';
  board.innerHTML=svg+DEFS+'<defs>'+String.raw`<image id="ru-war" width="640" height="160" href="media/rollout-warrior.png"/>
          <image id="ru-heal" width="640" height="160" href="media/rollout-healer.png"/>
          <clipPath id="ru-cut"><rect x="-52" y="-104" width="104" height="109"/></clipPath>
          <g id="ru-war-r"><ellipse cy="1" rx="28" ry="7" fill="#10192b" opacity=".37"/><g clip-path="url(#ru-cut)"><use href="#ru-war" x="-560" y="-132"/></g></g>
          <g id="ru-war-f"><ellipse cy="1" rx="28" ry="7" fill="#10192b" opacity=".37"/><g clip-path="url(#ru-cut)"><use href="#ru-war" x="-400" y="-132"/></g></g>
          <g id="ru-heal-f"><ellipse cy="1" rx="27" ry="7" fill="#10192b" opacity=".37"/><g clip-path="url(#ru-cut)"><use href="#ru-heal" x="-400" y="-132"/></g></g>
          `+'</defs>'+out.join('\n')+'</svg>'+tagList.map(([id,s,t,x,y])=>'<span class="amc-lab ru-'+id+'" data-on="'+s+'" style="left:'+((x-vb.x)*100/vb.w)+'%;top:'+((y-vb.y)*100/vb.h)+'%">'+t+'</span>').join('');
  const hint=document.createElement('div');
  hint.className='amc-tag direct-note';
  hint.textContent='신규 접속';
  hint.style.left=((X(570,152)+45-vb.x)*100/vb.w)+'%';
  hint.style.top=((Y(570,152,91)-vb.y)*100/vb.h)+'%';
  board.append(hint);
  const all=sel=>[...root.querySelectorAll(sel)];
  const prev=root.querySelector('.amc-pg .p'),next=root.querySelector('.amc-pg .n'),steps=all('.amc-step');
  const names=steps.map(s=>s.querySelector('h2').textContent);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const timed=[];
  const lock=board.querySelector('.ru-lease');
  const oldActor=board.querySelector('.ru-warrior');
  const newActor=board.querySelector('.ru-arrived');
  const healer=board.querySelector('.ru-healer');
  const label=(btn,kind,t)=>{
    btn.querySelector('.k').textContent=kind;
    btn.querySelector('.t').textContent=t;
    btn.setAttribute('aria-label',kind+' · '+t);
  };
  const motion=(el,frames,ms)=>timed.push(el.animate(frames,{duration:ms,easing:'ease-in-out',fill:'forwards'}));
  function animate(i){
    timed.splice(0).forEach(a=>a.cancel());
    if(reduced.matches || i!==1)return;
    motion(oldActor,[{opacity:1,transform:'translateY(0)'},{opacity:1,offset:.27},{opacity:0,transform:'translateY(-12px)',offset:.48},{opacity:0}],2560);
    motion(newActor,[{opacity:0,transform:'translateY(-14px)'},{opacity:0,offset:.57},{opacity:1,transform:'translateY(0)',offset:.83},{opacity:1}],2560);
    motion(healer,[{transform:'translate(0,0)'},{transform:'translate(0,0)',offset:.23},{transform:'translate(28px,-3px)',offset:.54},{transform:'translate(28px,-3px)'}],2560);
    const tr=(u,v,z)=>'translate('+f1(X(u,v))+'px,'+f1(Y(u,v,z))+'px)';
    motion(lock,[
      {transform:tr(362,118,35),opacity:1},
      {transform:tr(304,236,15),opacity:1,offset:.19},
      {transform:tr(289,350,68),opacity:1,offset:.39},
      {transform:tr(289,350,68),opacity:1,offset:.49},
      {transform:tr(536,399,5),opacity:1,offset:.66},
      {transform:tr(552,250,10),opacity:1,offset:.78},
      {transform:tr(511,179,52),opacity:1}
    ],2560);
  }
  let current=0;
  function go(i){
    current=i;
    root.dataset.stage=String(i+1);
    hint.classList.toggle('vis',i===0);
    const has=s=>s.split(' ').includes(String(i+1));
    for(const e of all('[data-on]'))e.classList.toggle('act',has(e.dataset.on));
    for(const e of all('[data-show]'))e.classList.toggle('vis',has(e.dataset.show));
    all('[data-go]').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
    steps.forEach((el,k)=>el.classList.toggle('on',i===k));
    prev.disabled=i===0;
    label(prev,i?'이전':'현재',names[Math.max(0,i-1)]);
    label(next,i===2?'다시 보기':'다음',names[(i+1)%3]);
    next.classList.toggle('loop',i===2);
    lock.setAttribute('transform','translate('+xy(511,179,52)+')');
    animate(i);
  }
  prev.addEventListener('click',()=>go(Math.max(0,current-1)));
  next.addEventListener('click',()=>go((current+1)%3));
  all('[data-go]').forEach((e,i)=>e.addEventListener('click',()=>go(i)));
  reduced.addEventListener('change',()=>go(current));
  go(0);
})();
