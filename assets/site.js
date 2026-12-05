/* shared helpers: math rendering and the end-of-unit quiz */
window.M=(()=>{
  const tex=(el,s,d)=>{
    if(window.katex){try{katex.render(s,el,{displayMode:!!d,throwOnError:false,strict:false});return}catch(e){}}
    el.textContent=s.replace(/\\[a-zA-Z]+|[{}]/g,' ');
  };
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ts=s=>{if(window.katex){try{return katex.renderToString(s,{throwOnError:false,strict:false})}catch(e){}}return esc(s.replace(/\\[a-zA-Z]+|[{}]/g,' '))};
  const renderMath=el=>{
    if(window.renderMathInElement)renderMathInElement(el,{delimiters:[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false,strict:false});
  };
  const quiz=(Q,qs,score,reset)=>{
    const ans={};
    const draw=()=>{
      qs.innerHTML=Q.map(([t,o,c,why],i)=>`<div class="q"><p>${i+1}. ${t}</p><div class="opts">${o.map((x,j)=>`<button class="opt${i in ans?(j===c?' ok':j===ans[i]?' no':''):''}" data-q="${i}" data-o="${j}" ${i in ans?'disabled':''}>${x}</button>`).join('')}</div><p class="fb">${i in ans?(ans[i]===c?'ถูกต้อง ':'ยังไม่ถูก ')+why:''}</p></div>`).join('');
      renderMath(qs);
      const n=Object.keys(ans).length,sc=Object.keys(ans).filter(i=>ans[i]===Q[i][2]).length;
      score.textContent=`ได้ ${sc} จาก ${Q.length} คะแนน`+(n===Q.length?(sc===Q.length?' เยี่ยมมาก!':' ลองทบทวนข้อที่พลาดแล้วทำใหม่'):'');
    };
    qs.addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b)return;ans[+b.dataset.q]=+b.dataset.o;draw()});
    reset.addEventListener('click',()=>{for(const k in ans)delete ans[k];draw()});
    draw();
  };
  renderMath(document.body);
  return{tex,ts,esc,renderMath,quiz};
})();

/* every page: home buttons, links to the guide and game, author credit */
(()=>{
  const CREDIT='จัดทำโดย Kru peng โรงเรียนวรคุณอุปถัมภ์ อำเภอเมืองจันทร์ จังหวัดศรีสะเกษ';
  const isHome=!/unit\d\.html/.test(location.pathname);
  const nav=document.querySelector('.nav');
  if(nav&&!nav.querySelector('a[href="guide/"]'))nav.insertAdjacentHTML('beforeend','<a href="guide/">ใบความรู้และแบบฝึก</a>');
  if(nav&&!nav.querySelector('a[href="game/"]'))nav.insertAdjacentHTML('beforeend','<a href="game/">เกมเกาะแห่งโอกาส</a>');
  const bar=document.createElement('div');bar.className='homebar';
  bar.innerHTML=(isHome?'':'<a href="index.html">หน้าแรกเว็บไซต์</a>')+'<a href="#top" id="toTop">'+(isHome?'กลับด้านบน':'หน้าแรกบทเรียน')+'</a>';
  document.body.appendChild(bar);
  bar.querySelector('#toTop').onclick=e=>{e.preventDefault();scrollTo({top:0,behavior:'smooth'});history.replaceState(null,'',location.pathname)};
  const f=document.querySelector('.foot .wrap');
  if(f){const s=f.querySelector('small');if(s&&/ชื่อโรงเรียน/.test(s.textContent))s.parentElement.remove();f.insertAdjacentHTML('beforeend','<div><small>'+CREDIT+'</small></div>')}
})();
