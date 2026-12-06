(function(){
'use strict';
var DSM_PAL=['#2e5aa8','#2a8f6a','#8a4fb3','#d18a12','#0e8aa6','#b8447a','#5b7f1f','#7a5a3a','#3d4fc4','#c2573a','#2f7f8f','#8c3f3f'];
window.DSM_SECCOL=function(i){return DSM_PAL[i%DSM_PAL.length]};
var S=DSM.sections,$=function(i){return document.getElementById(i)};
var view=$('view'),results=$('results'),q=$('q');
var items=[],byId={};
S.forEach(function(s,si){(s.items||[]).forEach(function(it,ii){it.sec=s;it.si=si;items.push(it);byId[it.id]=it;});});

function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fold(t){return String(t).toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[̀-ͯ]/g,'')}
function inline(t){return esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/_(.+?)_/g,'<i>$1</i>')}
function pgLabel(it){return it.p[0]===it.p[1]?'tr.'+it.p[0]:'tr.'+it.p[0]+'–'+it.p[1]}

/* ---------- render ---------- */
function blocks(bs){
  return bs.map(function(b){
    var k=b[0];
    if(k==='h')return '<h2 class="blk" id="'+esc(b[2]||'')+'">'+inline(b[1])+'</h2>';
    if(k==='h3')return '<h3 class="blk"'+(b[2]?' id="'+esc(b[2])+'"':'')+'>'+inline(b[1])+'</h3>';
    if(k==='p')return '<p>'+inline(b[1])+'</p>';
    if(k==='ul'||k==='ol')return '<'+k+'>'+b[1].map(function(x){return '<li>'+inline(x)+'</li>'}).join('')+'</'+k+'>';
    if(k==='c')return '<div class="crit">'+blocks(b[1])+'</div>';
    if(k==='tbl')return '<div class="tw"><table><thead><tr>'+b[1].map(function(x){return '<th>'+inline(x)+'</th>'}).join('')+'</tr></thead><tbody>'+b[2].map(function(r){return '<tr>'+r.map(function(x,i){return (i?'<td>':'<th scope="row">')+inline(x)+(i?'</td>':'</th>')}).join('')+'</tr>'}).join('')+'</tbody></table></div>';
    if(k==='pg')return '<span class="pgmark" id="pg-'+b[1]+'">— trang '+b[1]+' —</span>';
    return '';
  }).join('');
}
function toc(it){
  var hs=it.b.filter(function(b){return b[0]==='h'&&b[2]});
  if(hs.length<3)return '';
  return '<nav class="toc" aria-label="Mục trong bài">'+hs.map(function(b){return '<a href="#/d/'+it.id+'#'+b[2]+'">'+esc(b[1])+'</a>'}).join('')+'</nav>';
}
function itemHTML(it){
  var i=it.sec.items.indexOf(it),pv=it.sec.items[i-1],nx=it.sec.items[i+1];
  return '<p class="note"><a href="#/s/'+it.sec.id+'">'+esc(it.sec.title)+'</a> · '+pgLabel(it)+'</p>'+
    '<h1>'+esc(it.t)+(it.en?'<span class="en">'+esc(it.en)+'</span>':'')+'</h1>'+
    toc(it)+blocks(it.b)+
    '<div class="nav2">'+(pv?'<a href="#/d/'+pv.id+'">← '+esc(pv.t)+'</a>':'<span></span>')+(nx?'<a href="#/d/'+nx.id+'">'+esc(nx.t)+' →</a>':'<span></span>')+'</div>';
}
function sectionHTML(s){
  var h='<p class="note">'+pgLabel(s)+'</p><h1>'+esc(s.title)+'<span class="en">'+esc(s.en)+'</span></h1>';
  if(!s.items.length)return h+'<p class="note">Mục này chưa được dịch.</p>';
  return h+s.items.map(function(it){return '<a class="card" href="#/d/'+it.id+'"><b>'+esc(it.t)+'</b><small>'+esc(it.en||'')+' · '+pgLabel(it)+'</small></a>'}).join('');
}
var homeTab='toc',homeFilter='all';
function homeHTML(){
  var done=items.length,list=S.filter(function(s){return homeFilter==='all'||s.items.length});
  var body=homeTab==='cards'
    ? list.map(function(s){return '<a class="card" href="#/s/'+s.id+'"><b>'+esc(s.title)+'</b><small>'+esc(s.en)+'</small><span class="meta">'+pgLabel(s)+' · '+(s.items.length?s.items.length+' mục đã dịch':'chưa dịch')+'</span></a>'}).join('')
    : '<div class="contents">'+list.map(function(s){return '<section class="cgrp"><h2><a href="#/s/'+s.id+'">'+esc(s.title)+'</a></h2><div class="cmono">'+esc(s.en)+' · '+pgLabel(s)+'</div>'+(s.items.length?'<ul>'+s.items.map(function(it){return '<li><a href="#/d/'+it.id+'">'+esc(it.t)+'</a><span class="cpg">'+pgLabel(it)+'</span></li>'}).join('')+'</ul>':'<p class="cna">Chưa dịch</p>')+'</section>'}).join('')+'</div>';
  return topHTML('home')+(homeTab==='cards'?'<div class="grid">'+(body||'<p class="note">Không có mục nào.</p>')+'</div>':(body||'<p class="note">Không có mục nào.</p>'));
}
function topHTML(mode){
  var done=items.length,isG=mode==='graph';
  return '<div class="hero"><p class="eyebrow">DSM-5-TR · Bản dịch tiếng Việt</p><h1>Sổ tay Chẩn đoán và Thống kê Rối loạn Tâm thần</h1>'+
    '<p class="lead">Bản sửa đổi lần 5 (APA, 2022). Tra cứu theo từ khóa, hoặc xem các mục liên kết với nhau trên <a href="#/graph">sơ đồ</a>.</p>'+
    '<div class="stats"><span><b>'+done+'</b> mục đã dịch</span><span><b>'+S.length+'</b> phần</span></div></div>'+
    '<div class="tools"><div class="seg" role="tablist"><button data-t="cards" class="'+(!isG&&homeTab==='cards'?'on':'')+'">Thẻ</button><a href="#/graph" class="'+(isG?'on':'')+'">Sơ đồ</a><button data-t="toc" class="'+(!isG&&homeTab==='toc'?'on':'')+'">Mục lục</button></div>'+
    (isG?'':'<div class="chips"><button data-f="all" class="'+(homeFilter==='all'?'on':'')+'">Tất cả</button><button data-f="done" class="'+(homeFilter==='done'?'on':'')+'">Đã dịch</button></div>')+'</div>';
}
view.addEventListener('click',function(e){
  var t=e.target.closest('[data-t],[data-f]');if(!t)return;
  if(t.dataset.t)homeTab=t.dataset.t;if(t.dataset.f)homeFilter=t.dataset.f;
  if(/^#\/graph/.test(location.hash)){location.hash='#/';return}
  view.innerHTML=homeHTML();
});
function graphHTML(){
  return topHTML('graph')+
  '<div id="gPanel" class="gpanel"><div class="gtools"><button id="gIn" aria-label="Phóng to">+</button><button id="gOut" aria-label="Thu nhỏ">−</button><button id="gShake">Lắc</button><button id="gFit">Vừa khung</button><button id="gFull" aria-label="Toàn màn hình">⤢<span class="tx"> Toàn màn hình</span></button></div>'+
  '<canvas id="gCanvas" aria-label="Sơ đồ liên kết"></canvas>'+
  '<div class="legend"><span><i style="background:#2d3142"></i>Gốc</span>'+S.filter(function(x){return x.items.length}).map(function(x){return '<span><i style="background:'+DSM_SECCOL(S.indexOf(x))+'"></i>'+esc(x.title)+'</span>'}).join('')+'<span><i style="background:#bfc0c0"></i>Phần chưa dịch</span></div></div>'+
  '<p class="note" style="margin-top:10px">Mỗi nút là một phần hoặc một mục đã dịch; đường nối thể hiện thuộc phần nào hoặc được nhắc đến trong mục khác. Rê để xem liên kết · kéo nút để kéo · kéo nền để di chuyển · cuộn hoặc chụm để phóng to · chạm nút để mở.</p>';
}

function markMenu(){}

/* ---------- search ---------- */
function findPage(n){
  for(var i=0;i<items.length;i++)if(n>=items[i].p[0]&&n<=items[i].p[1])return items[i];
  return null;
}
function plain(bs,o){bs.forEach(function(b){if(b[0]==='tbl')b[2].forEach(function(r){o.push(r.join(' '))});else if(b[0]==='c')plain(b[1],o);else if(b[0]==='ul'||b[0]==='ol')o.push(b[1].join(' '));else if(typeof b[1]==='string'&&b[0]!=='pg')o.push(b[1])});return o}
items.forEach(function(it){it._f=fold([it.t,it.en||'',plain(it.b,[]).join(' ')].join(' '))});
function snippet(it,k){
  var txt=plain(it.b,[]).join(' '),f=fold(txt),i=f.indexOf(k);
  if(i<0)return '';
  var a=Math.max(0,i-50),s=txt.slice(a,i+k.length+90);
  return (a?'…':'')+esc(s.slice(0,i-a))+'<mark>'+esc(s.slice(i-a,i-a+k.length))+'</mark>'+esc(s.slice(i-a+k.length))+'…';
}
function search(raw){
  var t=raw.trim();
  results.hidden=!t;view.hidden=!!t;
  if(!t)return;
  var k=fold(t),hits=items.filter(function(it){return it._f.indexOf(k)>=0});
  hits.sort(function(a,b){return (fold(b.t).indexOf(k)>=0)-(fold(a.t).indexOf(k)>=0)});
  results.innerHTML='<h1>Kết quả cho “'+esc(t)+'”</h1><p class="note">'+hits.length+' mục</p>'+hits.slice(0,80).map(function(it){
    return '<a class="card" href="#/d/'+it.id+'?h='+encodeURIComponent(t)+'"><b>'+esc(it.t)+'</b><small>'+esc(it.sec.title)+' · '+pgLabel(it)+'</small><small style="display:block">'+snippet(it,k)+'</small></a>'}).join('');
}
var tm;
q.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(function(){search(q.value)},150)});

/* ---------- tô sáng & nhảy tới chỗ khớp ---------- */
function foldMap(s){var f='',m=[];for(var i=0;i<s.length;i++){var c=fold(s[i]);if(c.length!==1)c=s[i].toLowerCase();f+=c;m.push(i)}return {f:f,m:m}}
var hits=[],hi=0,hbar=null;
function clearHits(){
  [].forEach.call(view.querySelectorAll('mark.hit'),function(m){var p=m.parentNode;p.replaceChild(document.createTextNode(m.textContent),m);p.normalize()});
  hits=[];if(hbar){hbar.remove();hbar=null}
}
function flash(el){el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}
function highlight(kw){
  clearHits();
  var k=fold(kw.trim());if(!k)return;
  var w=document.createTreeWalker(view,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
    return n.parentNode.closest('.nav2,.toc,script,style')||!n.nodeValue.trim()?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}}),nodes=[],n;
  while(n=w.nextNode())nodes.push(n);
  nodes.forEach(function(tn){
    var s=tn.nodeValue,fm=foldMap(s),from=0,idx,parts=[],last=0;
    while((idx=fm.f.indexOf(k,from))>=0){parts.push([fm.m[idx],fm.m[idx+k.length-1]+1]);from=idx+k.length}
    if(!parts.length)return;
    var frag=document.createDocumentFragment();
    parts.forEach(function(r){
      if(r[0]>last)frag.appendChild(document.createTextNode(s.slice(last,r[0])));
      var mk=document.createElement('mark');mk.className='hit';mk.textContent=s.slice(r[0],r[1]);frag.appendChild(mk);last=r[1]});
    if(last<s.length)frag.appendChild(document.createTextNode(s.slice(last)));
    tn.parentNode.replaceChild(frag,tn);
  });
  hits=[].slice.call(view.querySelectorAll('mark.hit'));
  if(!hits.length)return;
  hbar=document.createElement('div');hbar.className='hbar';
  hbar.innerHTML='<span class="hc"></span><button data-d="-1" aria-label="Kết quả trước">▲</button><button data-d="1" aria-label="Kết quả sau">▼</button><button data-d="0" aria-label="Bỏ tô sáng">✕</button>';
  hbar.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=+b.dataset.d;if(d===0){clearHits();return}goHit(hi+d)});
  document.body.appendChild(hbar);
  goHit(0);
}
function goHit(i){
  if(!hits.length)return;
  hi=(i+hits.length)%hits.length;
  hits.forEach(function(m){m.classList.remove('cur')});
  var m=hits[hi];m.classList.add('cur');
  m.scrollIntoView({block:'center',behavior:'smooth'});
  flash(m);
  hbar.querySelector('.hc').textContent=(hi+1)+' / '+hits.length;
}

/* ---------- router ---------- */
function show(html,title){view.innerHTML=html;if(window.DSMGraph)setTimeout(DSMGraph.render,0);document.title=(title?title+' · ':'')+'DSM-5-TR tiếng Việt'}
function route(){
  var h=location.hash.replace(/^#\/?/,''),hl='',qi=h.indexOf('?h=');if(qi>=0){try{hl=decodeURIComponent(h.slice(qi+3))}catch(e){hl=h.slice(qi+3)}h=h.slice(0,qi)}
  var p=h.split('/'),kind=p[0],arg=decodeURIComponent(p.slice(1).join('/')),it;
  document.body.classList.toggle('graph-page',kind==='graph');document.body.classList.toggle('wide',kind==='graph'||!/^(d|s|p|a)$/.test(kind));
  [['hBtn',kind!=='graph'],['gBtn',kind==='graph']].forEach(function(x){var b=$(x[0]);b.classList.toggle('on',x[1]);if(x[1])b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  q.value='';results.hidden=true;view.hidden=false;
  var anchor=null;
  if(kind==='d'||kind==='p'||kind==='a'){
    if(kind==='p'){var n=+arg;it=findPage(n);anchor='pg-'+n}
    else if(kind==='a'){var el=arg.split('#');it=byId[el[0]];anchor=el[1]||null}
    else{var sp=arg.split('#');it=byId[sp[0]];anchor=sp[1]||null}
    if(!it){show('<h1>Không tìm thấy</h1><p><a href="#/">Về trang chủ</a></p>');markMenu();return}
    show(itemHTML(it),it.t);markMenu(it.id,it.sec.id);
    var t=anchor&&document.getElementById(anchor);
    if(hl){q.value=hl;highlight(hl)}
    else if(t){t.scrollIntoView();flash(t)}else scrollTo(0,0);
  }else if(kind==='s'){
    var s=S.filter(function(x){return x.id===arg})[0];
    if(!s){show(homeHTML(),'');markMenu();return}
    show(sectionHTML(s),s.title);markMenu(null,s.id);scrollTo(0,0);
  }else if(kind==='graph'){show(graphHTML(),'Sơ đồ liên kết');markMenu();scrollTo(0,0)}
  else{show(homeHTML(),'');markMenu();scrollTo(0,0)}
}
addEventListener('keydown',function(e){if(e.key==='/'&&!/input|textarea/i.test(document.activeElement.tagName)){e.preventDefault();q.focus()}});
addEventListener('hashchange',route);
route();
})();

