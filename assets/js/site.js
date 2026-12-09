// Contact details are assembled at view time, so the address and number never appear in the page source.
(function(){
  var u=['ra','ja'].join(''), d=['ajapros','com'].join('.'), e=u+'@'+d;
  var p=['+91','99808','04943'], t='tel:'+p.join('');
  var s='?subject=Discuss%20a%20technology%20challenge';
  document.querySelectorAll('.js-email-text').forEach(function(n){n.textContent=e;});
  document.querySelectorAll('.js-phone-text').forEach(function(n){n.textContent=p.join(' ');});
  function bind(sel,href){document.querySelectorAll(sel).forEach(function(a){a.addEventListener('click',function(ev){ev.preventDefault();window.location.href=href;});});}
  bind('.js-mail','mailto:'+e); bind('.js-mail-subject','mailto:'+e+s); bind('.js-tel',t); document.querySelectorAll('.js-mail-case').forEach(function(a){a.addEventListener('click',function(ev){ev.preventDefault();window.location.href='mailto:'+e+'?subject='+encodeURIComponent(a.getAttribute('data-subject')||'Case study request');});});
  bind('.js-mail-assess','mailto:'+e+'?subject=Architecture%20Assessment');

  // Case-study form: record when the page was opened (spam check)
  document.querySelectorAll('form.notify input[name=t]').forEach(function(i){i.value=String(Date.now());});

  // Menu button on phones
  var h=document.querySelector('header'), b=document.querySelector('.menu-btn');
  if(h&&b){
    b.addEventListener('click',function(){var o=h.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false');});
    h.querySelectorAll('nav a').forEach(function(a){a.addEventListener('click',function(){h.classList.remove('open');b.setAttribute('aria-expanded','false');});});
  }
})();
