(function(){
'use strict';
var S=DSM.sections,$=function(i){return document.getElementById(i)};
var view=$('view'),results=$('results'),menu=$('menu'),scrim=$('scrim'),q=$('q'),menuBtn=$('menuBtn');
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
var homeTab='cards',homeFilter='all';
function homeHTML(){
  var done=items.length,list=S.filter(function(s){return homeFilter==='all'||s.items.length});
  var body=homeTab==='cards'
    ? list.map(function(s){return '<a class="card" href="#/s/'+s.id+'"><b>'+esc(s.title)+'</b><small>'+esc(s.en)+'</small><span class="meta">'+pgLabel(s)+' · '+(s.items.length?s.items.length+' mục đã dịch':'chưa dịch')+'</span></a>'}).join('')
    : list.map(function(s){return '<div class="toc2"><a class="toc2h" href="#/s/'+s.id+'">'+esc(s.title)+'</a>'+(s.items.length?s.items.map(function(it){return '<a href="#/d/'+it.id+'">'+esc(it.t)+' <small>'+pgLabel(it)+'</small></a>'}).join(''):'<span class="note">Chưa dịch</span>')+'</div>'}).join('');
  return '<div class="hero"><p class="eyebrow">DSM-5-TR · Bản dịch tiếng Việt</p><h1>Sổ tay Chẩn đoán và Thống kê Rối loạn Tâm thần</h1>'+
    '<p class="lead">Bản sửa đổi lần 5 (APA, 2022). Tra cứu theo từ khóa, số trang, hoặc xem các mục liên kết với nhau trên <a href="#/graph">sơ đồ</a>.</p>'+
    '<div class="stats"><span><b>'+done+'</b> mục đã dịch</span><span><b>'+S.length+'</b> phần</span></div></div>'+
    '<div class="tools"><div class="seg" role="tablist"><button data-t="cards" class="'+(homeTab==='cards'?'on':'')+'">Thẻ</button><button data-t="toc" class="'+(homeTab==='toc'?'on':'')+'">Mục lục</button><a href="#/graph">Sơ đồ</a></div>'+
    '<div class="chips"><button data-f="all" class="'+(homeFilter==='all'?'on':'')+'">Tất cả</button><button data-f="done" class="'+(homeFilter==='done'?'on':'')+'">Đã dịch</button></div></div>'+
    '<div class="grid">'+(body||'<p class="note">Không có mục nào.</p>')+'</div>';
}
view.addEventListener('click',function(e){
  var t=e.target.closest('[data-t],[data-f]');if(!t)return;
  if(t.dataset.t)homeTab=t.dataset.t;if(t.dataset.f)homeFilter=t.dataset.f;
  view.innerHTML=homeHTML();
});
function graphHTML(){
  return '<p class="note">Sơ đồ liên kết</p><h1>Sơ đồ liên kết</h1>'+
  '<p class="lead">Mỗi nút là một phần hoặc một mục đã dịch; đường nối thể hiện thuộc phần nào hoặc được nhắc đến trong mục khác.</p>'+
  '<div id="gPanel" class="gpanel"><div class="gtools"><button id="gIn" aria-label="Phóng to">+</button><button id="gOut" aria-label="Thu nhỏ">−</button><button id="gShake">Lắc</button><button id="gFit">Vừa khung</button><button id="gFull">⤢ Toàn màn hình</button></div>'+
  '<canvas id="gCanvas" aria-label="Sơ đồ liên kết"></canvas>'+
  '<div class="legend"><span><i style="background:#115e59"></i>Gốc</span><span><i style="background:#14b8a6"></i>Phần</span><span><i style="background:#0f766e"></i>Mục đã dịch</span><span><i style="background:#cbd5d1"></i>Chưa dịch</span></div></div>'+
  '<p class="note">Rê để xem liên kết · kéo nút để kéo · kéo nền để di chuyển · cuộn hoặc chụm để phóng to · chạm nút để mở.</p>';
}

/* ---------- menu ---------- */
function buildMenu(){
  menu.innerHTML='<h2>Mục lục</h2>'+S.map(function(s){
    return '<details data-s="'+s.id+'"><summary><span>'+esc(s.title)+'</span><small>'+s.items.length+'</small></summary>'+
      '<a href="#/s/'+s.id+'"><span>Tất cả</span><small>'+pgLabel(s)+'</small></a>'+
      s.items.map(function(it){return '<a data-i="'+it.id+'" href="#/d/'+it.id+'"><span>'+esc(it.t)+'</span><small>'+pgLabel(it)+'</small></a>'}).join('')+'</details>';
  }).join('');
}
function setMenu(o){menu.classList.toggle('open',o);scrim.hidden=!o;menuBtn.setAttribute('aria-expanded',o);menu.setAttribute('aria-hidden',!o)}
menuBtn.onclick=function(){setMenu(!menu.classList.contains('open'))};
scrim.onclick=function(){setMenu(false)};
menu.addEventListener('click',function(e){if(e.target.closest('a')&&innerWidth<900)setMenu(false)});
function markMenu(id,sid){
  [].forEach.call(menu.querySelectorAll('a.on'),function(a){a.classList.remove('on')});
  var a=id&&menu.querySelector('a[data-i="'+id+'"]');if(a){a.classList.add('on');a.parentNode.open=true}
  else if(sid){var d=menu.querySelector('details[data-s="'+sid+'"]');if(d)d.open=true}
}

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
    return '<a class="card" href="#/d/'+it.id+'"><b>'+esc(it.t)+'</b><small>'+esc(it.sec.title)+' · '+pgLabel(it)+'</small><small style="display:block">'+snippet(it,k)+'</small></a>'}).join('');
}
function pageResult(raw){
  var n=parseInt(raw,10);
  results.hidden=!n;view.hidden=!!n;
  if(!n)return;
  var it=findPage(n);
  results.innerHTML='<h1>Trang '+n+'</h1>'+(it?'<a class="card" href="#/p/'+n+'"><b>'+esc(it.t)+'</b><small>'+esc(it.sec.title)+' · '+pgLabel(it)+'</small></a>':'<p class="note">Trang này chưa được dịch hoặc không thuộc phần nội dung chính.</p>');
}
var pgIn=$('pg'),tm;
q.addEventListener('input',function(){pgIn.value='';clearTimeout(tm);tm=setTimeout(function(){search(q.value)},150)});
pgIn.addEventListener('input',function(){q.value='';pageResult(pgIn.value)});
pgIn.addEventListener('keydown',function(e){
  if(e.key==='Enter'){var n=parseInt(pgIn.value,10);if(n&&findPage(n)){location.hash='#/p/'+n;pgIn.blur()}}
});

/* ---------- router ---------- */
function show(html,title,nomini){view.innerHTML=html+(nomini?'':'<section class="mini" id="miniGraph"><h2>Sơ đồ liên kết</h2><canvas aria-label="Sơ đồ liên kết"></canvas><p class="note">Chạm vào một nút để mở mục đó.</p></section>');if(window.DSMGraph)setTimeout(DSMGraph.render,0);document.title=(title?title+' · ':'')+'DSM-5-TR tiếng Việt'}
function route(){
  var h=location.hash.replace(/^#\/?/,''),p=h.split('/'),kind=p[0],arg=decodeURIComponent(p.slice(1).join('/')),it;
  q.value='';pgIn.value='';results.hidden=true;view.hidden=false;
  var anchor=null;
  if(kind==='d'||kind==='p'||kind==='a'){
    if(kind==='p'){var n=+arg;it=findPage(n);anchor='pg-'+n}
    else if(kind==='a'){var el=arg.split('#');it=byId[el[0]];anchor=el[1]||null}
    else{var sp=arg.split('#');it=byId[sp[0]];anchor=sp[1]||null}
    if(!it){show('<h1>Không tìm thấy</h1><p><a href="#/">Về trang chủ</a></p>');markMenu();return}
    show(itemHTML(it),it.t);markMenu(it.id,it.sec.id);
    var t=anchor&&document.getElementById(anchor);
    if(t)t.scrollIntoView();else scrollTo(0,0);
  }else if(kind==='s'){
    var s=S.filter(function(x){return x.id===arg})[0];
    if(!s){show(homeHTML(),'',true);markMenu();return}
    show(sectionHTML(s),s.title);markMenu(null,s.id);scrollTo(0,0);
  }else if(kind==='graph'){show(graphHTML(),'Sơ đồ liên kết',true);markMenu();scrollTo(0,0)}
  else{show(homeHTML(),'',true);markMenu();scrollTo(0,0)}
}
addEventListener('keydown',function(e){if(e.key==='/'&&!/input|textarea/i.test(document.activeElement.tagName)){e.preventDefault();q.focus()}});
buildMenu();
addEventListener('hashchange',route);
route();
})();

