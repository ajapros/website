// Animated "location transparency" diagram for /insights/monolith-state-of-mind/
(function(){
  var svg=document.getElementById('lta-svg'); if(!svg) return;
  var NS='http://www.w3.org/2000/svg', layer=document.getElementById('lta-packets');
  var stepText=document.getElementById('lta-step'), btns=document.querySelectorAll('[data-lta]');
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id){return document.getElementById(id);}
  function status(n,t,act){var e=$('lta-s-'+n); e.textContent=t; e.setAttribute('fill',act?'#f2bf8a':'#8d979f');}
  function wait(ms){return new Promise(function(r){setTimeout(r,reduce?0:ms);});}
  function packet(pathId,label,rev,dur){
    return new Promise(function(done){
      var p=$(pathId), L=p.getTotalLength(), g=document.createElementNS(NS,'g');
      var w=Math.max(60,label.length*7.6+22);
      g.innerHTML='<rect x="'+(-w/2)+'" y="-34" width="'+w+'" height="24" rx="12" fill="#0a0c0f" stroke="#d08b54" stroke-width="1.2"/><text y="-17" text-anchor="middle" fill="#f2bf8a" font-family="JetBrains Mono, monospace" font-size="12.5">'+label+'</text><circle r="8" fill="#f2bf8a"/>';
      layer.appendChild(g);
      var t0=null, D=reduce?1:dur||1100;
      function frame(ts){ if(!t0) t0=ts; var f=Math.min(1,(ts-t0)/D); var pt=p.getPointAtLength(L*(rev?1-f:f)); g.setAttribute('transform','translate('+pt.x+' '+pt.y+')');
        if(f<1) requestAnimationFrame(frame); else setTimeout(function(){ if(g.parentNode) g.parentNode.removeChild(g); done(); }, reduce?0:250); }
      requestAnimationFrame(frame);
    });
  }
  function layout(m){
    var apart=m!=='together', batch=m==='batch';
    $('lta-reg-dep').textContent=apart?'customers-app':'orders-app';
    $('lta-reg-addr').textContent=apart?'10.0.2.7':'same process';
    $('lta-dep-left').textContent=batch?'billing-batch (deployable)':'orders-app (mini-monolith)';
    $('lta-orders-t').textContent=batch?'Billing job':'Orders';
    $('lta-n-local').setAttribute('opacity',m==='apart'?'0.25':'1');
    $('lta-local-sub').textContent=batch?'headless copy':(apart?'moved out':'in this process');
    $('lta-n-remote').setAttribute('opacity',apart?'1':'0.25');
    $('lta-p-remote').setAttribute('opacity',m==='apart'?'1':'0.3');
    $('lta-p-local').setAttribute('opacity',m==='apart'?'0.3':'1');
    $('lta-n-store').setAttribute('opacity',batch?'1':'0');
    $('lta-p-store').setAttribute('opacity',batch?'1':'0');
  }
  function reset(){layer.innerHTML=''; ['reg','orders','local','remote'].forEach(function(n){status(n,'');}); $('lta-row').setAttribute('opacity','0');}
  var common=[
    {t:'1 · Orders calls customers.get(42) on the Customers interface. It has no idea where Customers runs; it is talking to a local proxy.', go:function(){return packet('lta-p-call','get(42)',false);}},
    {t:'2 · The proxy asks the service registry where the Customers service is deployed.', go:function(){return packet('lta-p-reg','where is customers?',false);}}
  ];
  var S={
    together:common.concat([
      {t:'3 · The registry answers: Customers is in orders-app, the same deployable as the caller.', go:function(){$('lta-row').setAttribute('opacity','0.22');status('reg','customers → orders-app',true);return packet('lta-p-reg','orders-app · local',true);}},
      {t:'4 · So the proxy makes an in-process call. It still runs through the same policy pipeline, just without the network.', go:function(){status('local','in-process call',true);return packet('lta-p-local','get(42)',false).then(function(){return packet('lta-p-local','customer 42',true);}).then(function(){return packet('lta-p-call','customer 42',true);}).then(function(){status('orders','got customer 42',true);});}}
    ]),
    apart:common.concat([
      {t:'3 · Customers has been moved into its own mini-monolith. The registry answers: customers-app, at 10.0.2.7.', go:function(){$('lta-row').setAttribute('opacity','0.22');status('reg','customers → customers-app',true);return packet('lta-p-reg','customers-app · remote',true);}},
      {t:'4 · So the proxy calls over HTTP. The remote side runs the same Customers code behind its own policy pipeline.', go:function(){status('remote','HTTP call handled',true);return packet('lta-p-remote','GET /customers/42',false,1500).then(function(){return packet('lta-p-remote','customer 42',true,1500);}).then(function(){return packet('lta-p-call','customer 42',true);}).then(function(){status('orders','got customer 42',true);});}},
      {t:'5 · The Orders code did not change. Only the packaging and the registry entry did.', go:function(){status('orders','same code as before',true);return wait(600);}}
    ]),
    batch:[
      {t:'1 · A nightly billing job needs the customer for each of a million orders. It calls customers.get(id) through the same Customers interface.', go:function(){return packet('lta-p-call','get(1)',false);}},
      {t:'2 · The batch deployable carries its own copy of Customers, declared headless: no HTTP layer, and never registered. The proxy calls it in the process.', go:function(){status('local','headless, not in the registry',true);return packet('lta-p-local','get(1)',false).then(function(){return packet('lta-p-local','customer 1',true);}).then(function(){return packet('lta-p-call','customer 1',true);});}},
      {t:'3 · And again, a million times. No network hop per record, and the copy scales with the batch for as long as the run lasts.', go:function(){status('orders','order 2 … order 1,000,000',true);var q=Promise.resolve();['get(2)','get(3)','get(4)'].forEach(function(l){q=q.then(function(){return Promise.all([packet('lta-p-call',l,false,450),wait(150).then(function(){return packet('lta-p-local',l,false,450);})]);});});return q;}},
      {t:'4 · Meanwhile the storefront needs customer 7. The registry knows only customers-app, so the storefront’s proxy calls it over HTTP. The batch copy is invisible to it.', go:function(){$('lta-row').setAttribute('opacity','0.22');status('reg','customers → customers-app',true);return packet('lta-p-store','GET /customers/7',false,1200).then(function(){status('remote','serves everyone else',true);return packet('lta-p-store','customer 7',true,1200);});}},
      {t:'5 · Same Customers code, deployed twice: in the process for the batch, over HTTP for everyone else.', go:function(){return wait(600);}}
    ]
  };
  var mode='together', i=0, playing=false, run=0;
  function setPressed(){btns.forEach(function(b){var m=b.getAttribute('data-lta'); if(m==='together'||m==='apart'||m==='batch') b.setAttribute('aria-pressed',m===mode?'true':'false'); if(m==='play') b.textContent=playing?'Pause':(i>=S[mode].length?'Replay':'Play');});}
  function show(){stepText.textContent=i===0?'Press Play, or step through one call at a time.':S[mode][i-1].t;}
  function step(){ if(i>=S[mode].length) return Promise.resolve(); var s=S[mode][i]; i++; stepText.textContent=s.t; return s.go(); }
  function play(){ var my=++run; playing=true; setPressed();
    (function loop(){ if(my!==run||!playing) return; if(i>=S[mode].length){playing=false;setPressed();return;}
      step().then(function(){ if(my!==run) return; setTimeout(loop, reduce?1200:900); }); })(); }
  function start(m){ run++; mode=m; i=0; playing=false; reset(); layout(m); show(); setPressed(); }
  btns.forEach(function(b){ b.addEventListener('click',function(){ var m=b.getAttribute('data-lta');
    if(m==='together'||m==='apart'||m==='batch'){ start(m); play(); }
    else if(m==='play'){ if(playing){playing=false;run++;setPressed();} else { if(i>=S[mode].length){reset();i=0;} play(); } }
    else if(m==='step'){ playing=false; run++; if(i>=S[mode].length){reset();i=0;} step().then(setPressed); setPressed(); }
  });});
  start('together');
})();
