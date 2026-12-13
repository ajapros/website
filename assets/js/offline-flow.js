// Animated "order's journey" diagram for /insights/store-offline/
(function(){
  var svg=document.getElementById('ofa-svg'); if(!svg) return;
  var NS='http://www.w3.org/2000/svg', layer=document.getElementById('ofa-packets');
  var stepText=document.getElementById('ofa-step'), btns=document.querySelectorAll('[data-ofa]');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nodes={cloud:'ofa-s-cloud',pos:'ofa-s-pos',a:'ofa-s-a',b:'ofa-s-b',c:'ofa-s-c'};
  var boxes={cloud:'ofa-n-cloud',a:'ofa-n-a',b:'ofa-n-b',c:'ofa-n-c',pos:'ofa-n-pos'};
  function status(n,t,kind){var e=document.getElementById(nodes[n]); e.textContent=t; e.setAttribute('fill',kind==='act'?'#f2bf8a':kind==='ignore'?'#6b747c':'#c4cbd1');
    var b=document.getElementById(boxes[n]); if(b){var r=b.querySelector('rect'); if(n!=='cloud') r.setAttribute('stroke',kind==='act'?'#d08b54':'#9aa3ab');}}
  function cutAt(frac){var p=document.getElementById('ofa-p-http'), pt=p.getPointAtLength(p.getTotalLength()*frac), c=document.getElementById('ofa-cut'); c.setAttribute('transform','translate('+(pt.x+18)+' '+(pt.y-4)+')'); c.setAttribute('opacity','1');}
  function reset(){layer.innerHTML=''; for(var k in nodes) status(k,'',''); document.getElementById('ofa-cut').setAttribute('opacity','0');}
  function packet(pathId,label,rev,dur,upto){
    return new Promise(function(done){
      var p=document.getElementById(pathId), L=p.getTotalLength(), g=document.createElementNS(NS,'g');
      var w=Math.max(60,label.length*7.6+22);
      g.innerHTML='<rect x="'+(-w/2)+'" y="-34" width="'+w+'" height="24" rx="12" fill="#0a0c0f" stroke="#d08b54" stroke-width="1.2"/><text y="-17" text-anchor="middle" fill="#f2bf8a" font-family="JetBrains Mono, monospace" font-size="12.5">'+label+'</text><circle r="8" fill="#f2bf8a"/>';
      layer.appendChild(g);
      var t0=null, D=reduce?1:dur||1100, U=upto||1;
      function frame(ts){ if(!t0) t0=ts; var f=Math.min(1,(ts-t0)/D); var pt=p.getPointAtLength(L*U*(rev?1-f:f)); g.setAttribute('transform','translate('+pt.x+' '+pt.y+')');
        if(f<1) requestAnimationFrame(frame); else { setTimeout(function(){ if(g.parentNode) g.parentNode.removeChild(g); done(); }, reduce?0:250); } }
      requestAnimationFrame(frame);
    });
  }
  function all(list){return Promise.all(list.map(function(x){return packet(x[0],x[1],x[2],x[3]);}));}
  var S={
    online:[
      {t:'1 · The till sends the order to store A, on the store’s own network.', go:function(){return packet('ofa-p-pos','order',false);}},
      {t:'2 · The internet is up, so store A’s switch forwards the order to the cloud over HTTP. Store A does not process it.', go:function(){status('a','forwards, saves nothing yet','');return packet('ofa-p-http','HTTP: order',false,1500);}},
      {t:'3 · The cloud saves the order and replies; store A passes the answer back to the till as it is.', go:function(){status('cloud','saves the order','act');return packet('ofa-p-http','reply',true,1500).then(function(){return packet('ofa-p-pos','reply',true);}).then(function(){status('pos','order confirmed','act');});}},
      {t:'4 · The cloud publishes the change. The publisher sets source = cloud; there is no target.', go:function(){return packet('ofa-p-c2b','source=cloud · target=–',false);}},
      {t:'5 · Every subscriber gets it. The cloud sees source = me and ignores it. No target is set, so stores A, B and C all update, including store A, which forwarded the order in the first place.', go:function(){return all([['ofa-p-b2c','source=cloud',false],['ofa-p-b2a','source=cloud',false],['ofa-p-b2b','source=cloud',false],['ofa-p-b2cc','source=cloud',false]]).then(function(){status('cloud','ignores: source = me','ignore');status('a','updates its copy','act');status('b','updates its copy','act');status('c','updates its copy','act');});}}
    ],
    offline:[
      {t:'1 · The till sends the order to store A.', go:function(){return packet('ofa-p-pos','order',false);}},
      {t:'2 · Store A’s switch tries the cloud over HTTP, and the connection fails.', go:function(){cutAt(0.42);return packet('ofa-p-http','HTTP: order',false,800,0.4).then(function(){status('a','cloud unreachable: connection error','');});}},
      {t:'3 · Store A handles the order locally and tells the till it was saved locally.', go:function(){status('a','saves the order locally','act');return packet('ofa-p-pos','saved locally',true).then(function(){status('pos','saved locally (warning)','act');});}},
      {t:'4 · Store A queues a message for the cloud: source = store-a, target = cloud. It waits while the link is down.', go:function(){status('a','queued: source=store-a · target=cloud','act');return new Promise(function(r){setTimeout(r,reduce?0:900);});}},
      {t:'5 · The link returns and the message reaches every subscriber. Store A sees source = me and ignores it; stores B and C see a target that is not them and ignore it; only the cloud acts.', go:function(){document.getElementById('ofa-cut').setAttribute('opacity','0');return packet('ofa-p-a2b','source=store-a · target=cloud',false).then(function(){return all([['ofa-p-b2c','target=cloud',false],['ofa-p-b2a','source=store-a',false],['ofa-p-b2b','target=cloud',false],['ofa-p-b2cc','target=cloud',false]]);}).then(function(){status('cloud','acts: target = me, saves the order','act');status('a','ignores: source = me','ignore');status('b','ignores: target is not me','ignore');status('c','ignores: target is not me','ignore');});}},
      {t:'6 · The cloud publishes the order to everyone else: source = cloud, target = !store-a.', go:function(){return packet('ofa-p-c2b','source=cloud · target=!store-a',false);}},
      {t:'7 · The cloud ignores its own message. Store A sees target = !me and ignores it, since it already has the order. Stores B and C update.', go:function(){return all([['ofa-p-b2c','source=cloud',false],['ofa-p-b2a','target=!store-a',false],['ofa-p-b2b','target=!store-a',false],['ofa-p-b2cc','target=!store-a',false]]).then(function(){status('cloud','ignores: source = me','ignore');status('a','ignores: target = !me','ignore');status('b','updates its copy','act');status('c','updates its copy','act');});}}
    ]
  };
  var mode='online', i=0, playing=false, run=0;
  function setPressed(){btns.forEach(function(b){var m=b.getAttribute('data-ofa'); if(m==='online'||m==='offline') b.setAttribute('aria-pressed',m===mode?'true':'false'); if(m==='play') b.textContent=playing?'Pause':(i>=S[mode].length?'Replay':'Play');});}
  function show(){stepText.textContent=i===0?'Press Play, or step through one message at a time.':S[mode][i-1].t;}
  function step(){ if(i>=S[mode].length) return Promise.resolve(); var s=S[mode][i]; i++; stepText.textContent=s.t; return s.go(); }
  function play(){ var my=++run; playing=true; setPressed();
    (function loop(){ if(my!==run||!playing) return; if(i>=S[mode].length){playing=false;setPressed();return;}
      step().then(function(){ if(my!==run) return; setTimeout(loop, reduce?1200:900); }); })(); }
  function start(m){ run++; mode=m; i=0; playing=false; reset(); show(); setPressed(); }
  btns.forEach(function(b){ b.addEventListener('click',function(){ var m=b.getAttribute('data-ofa');
    if(m==='online'||m==='offline'){ start(m); play(); }
    else if(m==='play'){ if(playing){playing=false;run++;setPressed();} else { if(i>=S[mode].length){reset();i=0;} play(); } }
    else if(m==='step'){ playing=false; run++; if(i>=S[mode].length){reset();i=0;} step().then(setPressed); setPressed(); }
  });});
  start('online');
})();
