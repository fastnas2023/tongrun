/* 桐润全站共享交互 */
(function(){
  'use strict';
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav=document.getElementById('nav');
  var pr=document.getElementById('progress');
  var top=document.getElementById('toTop');
  var ticking=false;

  function frame(){
    var y=scrollY||document.documentElement.scrollTop;
    var h=document.documentElement.scrollHeight-innerHeight;
    if(pr)pr.style.width=(h>0?Math.min(y/h*100,100):0)+'%';
    if(nav)nav.classList.toggle('scrolled',y>40);
    if(top)top.classList.toggle('show',y>620);
    ticking=false;
  }
  addEventListener('scroll',function(){if(!ticking){requestAnimationFrame(frame);ticking=true}},{passive:true});
  frame();

  /* 滚动进场（同组错峰） */
  document.querySelectorAll('.rv').forEach(function(el){
    var sib=[].filter.call(el.parentElement.children,function(x){return x.classList.contains('rv')});
    el.style.transitionDelay=Math.min(sib.indexOf(el)*85,340)+'ms';
  });
  if('IntersectionObserver'in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}});
    },{threshold:.07,rootMargin:'0px 0px -36px 0px'});
    document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});

    var cio=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        var el=e.target,end=+el.dataset.n,dur=1500,t0=performance.now();
        (function tick(t){
          var p=Math.min((t-t0)/dur,1),k=1-Math.pow(1-p,3);
          el.textContent=Math.round(end*k);
          if(p<1)requestAnimationFrame(tick);
        })(t0);
        cio.unobserve(el);
      });
    },{threshold:.4});
    document.querySelectorAll('.cnt').forEach(function(el){cio.observe(el)});
  }else{
    document.querySelectorAll('.rv').forEach(function(el){el.classList.add('on')});
  }

  if(top)top.addEventListener('click',function(){scrollTo({top:0,behavior:reduce?'auto':'smooth'})});

  /* FAQ 手风琴：同一时刻只展开一个 */
  document.querySelectorAll('.faq details').forEach(function(d){
    d.addEventListener('toggle',function(){
      if(!d.open)return;
      document.querySelectorAll('.faq details').forEach(function(o){if(o!==d)o.open=false});
    });
  });

  /* 诊断页：回填来源参数 + 提交成功态 */
  var qs=new URLSearchParams(location.search);
  var site=qs.get('site')||'';
  var siteInput=document.getElementById('siteInput');
  if(site&&siteInput)siteInput.value=site;
  document.querySelectorAll('[data-echo-site]').forEach(function(el){
    el.textContent=site||'www.yourfactory.com';
  });
  var af=document.getElementById('auditForm');
  if(af)af.addEventListener('submit',function(e){
    e.preventDefault();
    var d=new FormData(af);
    var val=(d.get('site')||'').trim();
    try{localStorage.setItem('gl_lead',JSON.stringify({name:d.get('name')||'',site:val,industry:d.get('industry')||'',contact:d.get('contact')||'',t:Date.now()}))}catch(_){}
    document.querySelectorAll('[data-echo-site]').forEach(function(el){el.textContent=val||'您的官网'});
    var form=document.getElementById('formState'),ok=document.getElementById('okState');
    if(form)form.style.display='none';
    if(ok){ok.classList.add('show');ok.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})}
  });
})();
