(function(){
  var $=function(s){return document.querySelector(s)};
  var root=document.documentElement;
  var COLORS=['#39ff14','#00f0ff','#ff2bd6','#ffee00','#ff9100','#ff3860'];
  var S={wpm:130,color:'#39ff14',size:44,gc:.35,gs:.75,go:.5,text:''};
  try{var sv=JSON.parse(localStorage.getItem('paceReader')||'{}');for(var k in sv){S[k]=sv[k]}}catch(e){}
  function save(){try{localStorage.setItem('paceReader',JSON.stringify(S))}catch(e){}}
  function lum(h){var n=parseInt(h.slice(1),16);return(.299*(n>>16)+.587*((n>>8)&255)+.114*(n&255))/255}
  function apply(){
    root.style.setProperty('--hl',S.color);
    root.style.setProperty('--ht',lum(S.color)>.5?'#000':'#fff');
    root.style.setProperty('--fs',S.size+'px');
    $('#wpm').value=S.wpm;$('#wv').textContent=S.wpm;
    $('#sz').value=S.size;$('#zv').textContent=S.size;
    ['gc','gs','go'].forEach(function(k){$('#'+k).value=S[k];$('#'+k+'v').textContent=S[k].toFixed(2)});
    var b=document.querySelectorAll('#sw button');
    for(var i=0;i<b.length;i++)b[i].classList.toggle('sel',b[i].dataset.c===S.color);
    count();
  }
  function words(t){return t.trim()?t.trim().split(/\s+/).length:0}
  function count(){var n=words($('#inp').value);$('#count').textContent=n+' words, about '+(n/S.wpm).toFixed(1)+' min at '+S.wpm+' wpm'}
  
  // colour swatches
  COLORS.forEach(function(c){var b=document.createElement('button');b.style.background=c;b.dataset.c=c;b.setAttribute('aria-label','Colour '+c);b.onclick=function(){S.color=c;save();apply()};$('#sw').appendChild(b)});
  var pick=document.createElement('input');pick.type='color';pick.value=S.color;pick.setAttribute('aria-label','Custom colour');
  pick.oninput=function(){S.color=pick.value;save();apply()};$('#sw').appendChild(pick);
  
  $('#inp').value=S.text||'';
  $('#inp').oninput=function(){S.text=this.value;save();count();$('#msg').textContent=''};
  $('#wpm').oninput=function(){S.wpm=+this.value;save();apply()};
  $('#sz').oninput=function(){S.size=+this.value;save();apply()};
  ['gc','gs','go'].forEach(function(k){$('#'+k).oninput=function(){S[k]=+this.value;save();apply()}});
  $('#bSet').onclick=function(){pick.value=S.color;$('#modal').hidden=false};
  $('#bDone').onclick=function(){$('#modal').hidden=true};
  $('#modal').onclick=function(e){if(e.target===this)this.hidden=true};
  
  // reader state
  var spans=[],starts=[],endT=0,idx=-1,raf=0,t0=0,pausedAt=0,state='idle',cdTimer=0,lastTop=-1;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  
  function build(){
    var box=$('#text');box.innerHTML='';spans=[];var delays=[];
    var w=60000/S.wpm;
    var LW=.6; // word length effect: 0 = same time for every word, 1 = fully by letters
    function L(x){return Math.max(1,x.replace(/[^\p{L}\p{N}]/gu,'').length)}
    var all=S.text.trim().split(/\s+/);
    var avg=all.reduce(function(a,x){return a+L(x)},0)/all.length;
    S.text.trim().split(/\n+/).forEach(function(par){
      var ws=par.trim().split(/\s+/).filter(Boolean);if(!ws.length)return;
      var p=document.createElement('p');
      ws.forEach(function(word,i){
        var s=document.createElement('span');s.textContent=word;p.appendChild(s);p.appendChild(document.createTextNode(' '));
        var m=word.replace(/["'\u201d\u2019)\]]+$/,'').slice(-1),d=w*Math.min(2,Math.max(.5,(1-LW)+LW*L(word)/avg));
        if(/[.!?\u2026]/.test(m))d+=S.gs*1000;
        else if(/[;:\u2014\u2013]/.test(m))d+=S.go*1000;
        else if(m===',')d+=S.gc*1000;
        if(i===ws.length-1)d+=w;
        spans.push(s);delays.push(d);
      });
      box.appendChild(p);
    });
    starts=[];var t=0;
    for(var i=0;i<delays.length;i++){starts.push(t);t+=delays[i]}
    endT=t;
  }
  function reset(){
    cancelAnimationFrame(raf);clearInterval(cdTimer);
    spans.forEach(function(s){s.className=''});idx=-1;lastTop=-1;
    window.scrollTo(0,0);
  }
  function setActive(i){
    if(idx>=0){spans[idx].className='done'}
    for(var j=Math.max(0,idx+1);j<i;j++)spans[j].className='done';
    var s=spans[i];s.className='on';idx=i;
    if(s.offsetTop!==lastTop){lastTop=s.offsetTop;s.scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'})}
  }
  function tick(now){
    var el=now-t0,i=idx;
    while(i+1<spans.length&&starts[i+1]<=el)i++;
    if(i!==idx||idx<0)setActive(Math.max(i,0));
    if(el>=endT){spans[idx].className='done';state='done';$('#bPause').textContent='Finished';return}
    raf=requestAnimationFrame(tick);
  }
  function run(){
    reset();state='count';$('#bPause').textContent='Pause';
    var n=3,cd=$('#cd');cd.hidden=false;cd.textContent=n;
    cdTimer=setInterval(function(){
      n--;
      if(n>0){cd.textContent=n;return}
      clearInterval(cdTimer);cd.hidden=true;state='run';
      t0=performance.now();raf=requestAnimationFrame(tick);
    },1000);
  }
  function toggle(){
    if(state==='run'){cancelAnimationFrame(raf);pausedAt=performance.now();state='pause';$('#bPause').textContent='Resume'}
    else if(state==='pause'){t0+=performance.now()-pausedAt;state='run';$('#bPause').textContent='Pause';raf=requestAnimationFrame(tick)}
  }
  $('#bGo').onclick=function(){
    S.text=$('#inp').value;save();
    if(!words(S.text)){$('#msg').textContent='Paste some text first, then press Begin.';return}
    build();$('#home').hidden=true;$('#reader').hidden=false;$('#bar').hidden=false;run();
  };
  $('#bBack').onclick=function(){reset();state='idle';$('#cd').hidden=true;$('#reader').hidden=true;$('#bar').hidden=true;$('#home').hidden=false};
  $('#bRe').onclick=run;
  $('#bPause').onclick=toggle;
  document.addEventListener('keydown',function(e){
    if(e.code==='Space'&&!$('#reader').hidden){e.preventDefault();toggle()}
  });
  apply();
  })();