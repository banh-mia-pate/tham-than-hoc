/* Sơ đồ liên kết kiểu Obsidian: toàn cục (toàn màn hình) và cục bộ (dưới mỗi mục). */
(function(){
'use strict';
var S=DSM.sections;
var PAL=['#2e5aa8','#2a8f6a','#8a4fb3','#d18a12','#0e8aa6','#b8447a','#5b7f1f','#7a5a3a','#3d4fc4','#c2573a','#2f7f8f','#8c3f3f'];
function secCol(i){return PAL[i%PAL.length]}
window.DSM_SECCOL=secCol;
var C={bg:'#fff',edge:'#bfc0c0',edgeHi:'#bf4520',root:'#2d3142',sec:'#5a6580',item:'#2e5aa8',todo:'#bfc0c0',cur:'#bf4520',txt:'#2d3142'};

/* ---------- dữ liệu đồ thị ---------- */
function plain(bs,o){bs.forEach(function(b){if(b[0]==='tbl')b[2].forEach(function(r){o.push(r.join(' '))});else if(b[0]==='c')plain(b[1],o);else if(b[0]==='ul'||b[0]==='ol')o.push(b[1].join(' '));else if(typeof b[1]==='string'&&b[0]!=='pg')o.push(b[1])});return o}
function build(){
  var nodes=[{id:'root',label:'Tâm Thần Học',type:'root',href:'#/'}],edges=[],map={root:nodes[0]},its=[];
  S.forEach(function(s,si){
    var n={id:'s:'+s.id,label:s.title,type:'sec',href:'#/s/'+s.id,todo:!s.items.length,col:secCol(si)};
    nodes.push(n);map[n.id]=n;edges.push(['root',n.id]);
    s.items.forEach(function(it){
      var m={id:'d:'+it.id,label:it.t,type:'item',href:'#/d/'+it.id,col:secCol(si)};
      nodes.push(m);map[m.id]=m;edges.push([n.id,m.id]);
      its.push({n:m,f:plain(it.b,[]).join(' ').toLowerCase()});
    });
  });
  /* liên kết chéo: mục A nhắc tên mục B */
  its.forEach(function(a){its.forEach(function(b){
    if(a===b)return;
    var it=byId(b.n.id.slice(2)),keys=[it.t,it.en].filter(function(x){return x&&x.length>8}).map(function(x){return x.toLowerCase().replace(/\s*\(.*\)/,'')});
    if(keys.some(function(k){return k.length>8&&a.f.indexOf(k)>=0}))edges.push([a.n.id,b.n.id]);
  })});
  return {nodes:nodes,edges:edges,map:map};
}
function byId(id){for(var i=0;i<S.length;i++)for(var j=0;j<S[i].items.length;j++)if(S[i].items[j].id===id)return S[i].items[j]}
function currentId(){
  var p=location.hash.replace(/^#\/?/,'').split('/'),k=p[0],a=decodeURIComponent(p.slice(1).join('/')).split('#')[0];
  if(k==='d')return 'd:'+a;
  if(k==='p'){var n=+a;for(var i=0;i<S.length;i++)for(var j=0;j<S[i].items.length;j++){var it=S[i].items[j];if(n>=it.p[0]&&n<=it.p[1])return 'd:'+it.id}}
  if(k==='s')return 's:'+a;
  return 'root';
}

/* ---------- engine ---------- */
function mount(canvas,G,o){
  var ctx=canvas.getContext('2d'),W=0,H=0,dpr=Math.min(devicePixelRatio||1,2);
  var nodes=G.nodes.map(function(n,i){var a=i*2.399;return Object.assign({},n,{x:Math.cos(a)*(20+i*6),y:Math.sin(a)*(20+i*6),vx:0,vy:0,r:n.type==='root'?9:n.type==='sec'?6:4.5})});
  var idx={};nodes.forEach(function(n){idx[n.id]=n});
  var links=G.edges.filter(function(e){return idx[e[0]]&&idx[e[1]]}).map(function(e){return {a:idx[e[0]],b:idx[e[1]]}});
  var adj={};links.forEach(function(l){(adj[l.a.id]=adj[l.a.id]||{})[l.b.id]=1;(adj[l.b.id]=adj[l.b.id]||{})[l.a.id]=1});
  var T={k:1,x:0,y:0},alpha=1,hover=null,drag=null,pts={},pinch=null,moved=0,raf=0,cur=o.current;
  var dist=o.dist||46,rep=o.rep||900;

  function size(){
    var r=canvas.getBoundingClientRect();W=r.width;H=r.height;canvas.width=W*dpr;canvas.height=H*dpr;
    if(!T.set){T.k=o.k||1;T.x=W/2;T.y=H/2;T.set=1}
    kick();
  }
  function tick(){
    var i,j,a,b,dx,dy,d2,d,f;
    for(i=0;i<nodes.length;i++){a=nodes[i];
      for(j=i+1;j<nodes.length;j++){b=nodes[j];dx=a.x-b.x;dy=a.y-b.y;d2=dx*dx+dy*dy+.01;
        if(d2<360000){d=Math.sqrt(d2);f=rep/d2*alpha;dx=dx/d*f;dy=dy/d*f;a.vx+=dx;a.vy+=dy;b.vx-=dx;b.vy-=dy}}
      a.vx-=a.x*.012*alpha;a.vy-=a.y*.012*alpha}
    links.forEach(function(l){dx=l.b.x-l.a.x;dy=l.b.y-l.a.y;d=Math.sqrt(dx*dx+dy*dy)+.01;f=(d-(l.a.type==='root'||l.b.type==='root'?dist*1.9:dist))*.04*alpha;dx=dx/d*f;dy=dy/d*f;l.a.vx+=dx;l.a.vy+=dy;l.b.vx-=dx;l.b.vy-=dy});
    nodes.forEach(function(n){if(n===drag){n.vx=n.vy=0;return}n.vx*=.78;n.vy*=.78;n.x+=n.vx;n.y+=n.vy});
    alpha*=.985;
  }
  function kick(){alpha=Math.max(alpha,.6);if(!raf)raf=requestAnimationFrame(loop)}
  function loop(){raf=0;tick();draw();if(alpha>.005||drag)raf=requestAnimationFrame(loop)}

  function draw(){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    ctx.save();ctx.translate(T.x,T.y);ctx.scale(T.k,T.k);
    var focus=hover||null;
    links.forEach(function(l){
      var hi=focus&&(l.a===focus||l.b===focus);
      ctx.strokeStyle=hi?C.edgeHi:C.edge;ctx.globalAlpha=focus&&!hi?.25:1;ctx.lineWidth=(hi?1.6:1)/T.k;
      ctx.beginPath();ctx.moveTo(l.a.x,l.a.y);ctx.lineTo(l.b.x,l.b.y);ctx.stroke()});
    ctx.globalAlpha=1;
    nodes.forEach(function(n){
      var dim=focus&&n!==focus&&!(adj[focus.id]&&adj[focus.id][n.id]);
      ctx.globalAlpha=dim?.3:1;
      ctx.fillStyle=n.id===cur?C.cur:n.todo?C.todo:(n.col||C[n.type]);
      ctx.beginPath();ctx.arc(n.x,n.y,n.r+(n===focus?1.5:0),0,6.283);ctx.fill();
      if(n.id===cur){ctx.strokeStyle=C.cur;ctx.globalAlpha=.35;ctx.lineWidth=4/T.k;ctx.beginPath();ctx.arc(n.x,n.y,n.r+4,0,6.283);ctx.stroke();ctx.globalAlpha=dim?.3:1}
    });
    /* nhãn: đặt theo ưu tiên, bỏ nhãn nào chồng lên nhãn đã đặt */
    var cand=[],fs=12/T.k;
    nodes.forEach(function(n){
      var nb=focus&&adj[focus.id]&&adj[focus.id][n.id],pr=n===focus?0:n.id===cur?1:nb?2:n.type==='root'?3:n.type==='sec'?4:5;
      var ok=pr<=3||(n.type==='sec'&&T.k>=.55)||T.k>=1.1;
      if(!ok||(focus&&pr>=4&&!o.small&&false))return;
      cand.push({n:n,pr:pr});
    });
    cand.sort(function(a,b){return a.pr-b.pr});
    var placed=[];
    ctx.textAlign='center';ctx.textBaseline='alphabetic';
    cand.forEach(function(c){
      var n=c.n,t=n.label.length>30?n.label.slice(0,29)+'…':n.label;
      ctx.font=(c.pr<=2?'600 ':'')+fs+'px system-ui,sans-serif';
      var w=ctx.measureText(t).width+10/T.k,h=fs+8/T.k,x=n.x-w/2,y=n.y+n.r+3/T.k;
      if(c.pr>2){for(var p=0;p<placed.length;p++){var b=placed[p];if(x<b.x+b.w&&x+w>b.x&&y<b.y+b.h&&y+h>b.y)return}}
      placed.push({x:x,y:y,w:w,h:h});
      var dim=focus&&n!==focus&&!(adj[focus.id]&&adj[focus.id][n.id]);
      ctx.globalAlpha=dim?.35:1;
      ctx.lineWidth=3/T.k;ctx.strokeStyle='#fff';ctx.lineJoin='round';
      ctx.strokeText(t,n.x,y+fs);
      ctx.fillStyle=C.txt;ctx.fillText(t,n.x,y+fs);
    });
    ctx.globalAlpha=1;
    ctx.restore();
  }
  function world(e){var r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left-T.x)/T.k,y:(e.clientY-r.top-T.y)/T.k}}
  function pick(e){var w=world(e),best=null,bd=1e9,pad=(e.pointerType==='touch'?14:7)/T.k;
    nodes.forEach(function(n){var d=Math.hypot(n.x-w.x,n.y-w.y);if(d<n.r+pad&&d<bd){bd=d;best=n}});return best}
  function zoom(f,cx,cy){var nk=Math.min(4,Math.max(.25,T.k*f));f=nk/T.k;T.x=cx-(cx-T.x)*f;T.y=cy-(cy-T.y)*f;T.k=nk;draw()}

  canvas.style.touchAction='none';
  canvas.addEventListener('pointerdown',function(e){
    canvas.setPointerCapture(e.pointerId);pts[e.pointerId]={x:e.clientX,y:e.clientY};moved=0;
    var ids=Object.keys(pts);
    if(ids.length===2){drag=null;var a=pts[ids[0]],b=pts[ids[1]];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)};return}
    var n=pick(e);drag=n?Object.assign(n,{}):null;
    if(!n)drag=null;
    canvas._pan=n?null:{x:e.clientX,y:e.clientY,tx:T.x,ty:T.y};
    if(n){drag=n;kick()}
  });
  canvas.addEventListener('pointermove',function(e){
    var r=canvas.getBoundingClientRect();
    if(pts[e.pointerId]){pts[e.pointerId]={x:e.clientX,y:e.clientY};
      var ids=Object.keys(pts);
      if(ids.length===2&&pinch){var a=pts[ids[0]],b=pts[ids[1]],d=Math.hypot(a.x-b.x,a.y-b.y);zoom(d/pinch.d,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);pinch.d=d;moved=9;return}
      moved+=1;
      if(drag){var w=world(e);drag.x=w.x;drag.y=w.y;alpha=Math.max(alpha,.3)}
      else if(canvas._pan){T.x=canvas._pan.tx+e.clientX-canvas._pan.x;T.y=canvas._pan.ty+e.clientY-canvas._pan.y;draw()}
    }else{var h=pick(e);if(h!==hover){hover=h;canvas.style.cursor=h?'pointer':'grab';draw()}}
  });
  function up(e){
    var was=pts[e.pointerId];delete pts[e.pointerId];if(Object.keys(pts).length<2)pinch=null;
    if(was&&moved<5&&!pinch){var n=pick(e);if(n&&o.onClick)o.onClick(n)}
    drag=null;canvas._pan=null;
  }
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('pointerleave',function(){if(!Object.keys(pts).length){hover=null;draw()}});
  canvas.addEventListener('wheel',function(e){e.preventDefault();var r=canvas.getBoundingClientRect();zoom(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top)},{passive:false});

  size();
  var ro=window.ResizeObserver?new ResizeObserver(size):null;if(ro)ro.observe(canvas);
  /* pre-warm để bố cục ổn định ngay khi mở */
  for(var w=0;w<120;w++)tick();alpha=.3;draw();kick();
  return {destroy:function(){cancelAnimationFrame(raf);raf=0;if(ro)ro.disconnect()},
    zoomBy:function(f){zoom(f,W/2,H/2)},
    shake:function(){nodes.forEach(function(n){n.vx+=(Math.random()-.5)*40;n.vy+=(Math.random()-.5)*40});alpha=1;kick()},
    fit:function(){var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;nodes.forEach(function(n){x0=Math.min(x0,n.x);x1=Math.max(x1,n.x);y0=Math.min(y0,n.y);y1=Math.max(y1,n.y)});
      var k=Math.min(2,Math.max(.25,Math.min((W-60)/(x1-x0||1),(H-60)/(y1-y0||1))));T.k=k;T.x=W/2-(x0+x1)/2*k;T.y=H/2-(y0+y1)/2*k;draw()},setCurrent:function(id){cur=id;draw()},
    center:function(id){var n=idx[id];if(n){T.x=W/2-n.x*T.k;T.y=H/2-n.y*T.k;draw()}},reset:function(){T.k=o.k||1;T.x=W/2;T.y=H/2;draw()}};
}

/* ---------- đồ thị cục bộ (con của currentId, 1 bước) ---------- */
function local(G,id){
  var keep={};keep[id]=1;
  G.edges.forEach(function(e){if(e[0]===id)keep[e[1]]=1;if(e[1]===id)keep[e[0]]=1});
  /* thêm mục cùng phần để thấy ngữ cảnh */
  var n=G.map[id];
  if(n&&n.type==='item'){var sec=G.edges.filter(function(e){return e[1]===id&&e[0].indexOf('s:')===0})[0];if(sec){G.edges.forEach(function(e){if(e[0]===sec[0])keep[e[1]]=1});keep[sec[0]]=1}}
  return {nodes:G.nodes.filter(function(x){return keep[x.id]}),edges:G.edges.filter(function(e){return keep[e[0]]&&keep[e[1]]}),map:G.map};
}

/* ---------- gắn vào giao diện ---------- */
var G=build(),pageG=null,mini=null;
function render(){
  if(pageG){pageG.destroy();pageG=null}
  if(mini){mini.destroy();mini=null}
  var id=currentId(),pc=document.getElementById('gCanvas');
  if(pc){
    pageG=mount(pc,G,{current:null,k:.8,dist:92,rep:5200,onClick:function(n){location.hash=n.href}});
    var q=function(i){return document.getElementById(i)};
    q('gIn').onclick=function(){pageG.zoomBy(1.25)};q('gOut').onclick=function(){pageG.zoomBy(.8)};
    q('gShake').onclick=function(){pageG.shake()};q('gFit').onclick=function(){pageG.fit()};
    q('gFull').onclick=function(){var p=q('gPanel');if(document.fullscreenElement)document.exitFullscreen();else if(p.requestFullscreen)p.requestFullscreen();else p.classList.toggle('fs')};
    setTimeout(function(){pageG&&pageG.fit()},400);
    return;
  }
}
window.DSMGraph={render:render};
/* app.js chạy trước graph.js: nếu đang ở trang sơ đồ khi tải, vẽ ngay sau khi bố cục sẵn sàng */
requestAnimationFrame(function(){render()});
})();
