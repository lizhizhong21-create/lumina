/* Lumina 静态演示站：纯前端模拟全流程，无后端、无账号、无真实扣款。 */
(function () {
  const S = {
    page: 'home', sign: 'aries', isPro: false, lang: 'en',
    reportDeliverAt: null, reportReady: false, reportSlug: null,
    checkout: null,
  };
  const app = document.getElementById('app');
  const toastEl = document.getElementById('toast');

  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }
  function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}

  const ZH_SIGN={aries:'白羊座',taurus:'金牛座',gemini:'双子座',cancer:'巨蟹座',leo:'狮子座',virgo:'处女座',libra:'天秤座',scorpio:'天蝎座',sagittarius:'射手座',capricorn:'摩羯座',aquarius:'水瓶座',pisces:'双鱼座'};
  function signName(key){const s=DEMO.signs.find(x=>x.key===key);return s?(S.lang==='zh'?(ZH_SIGN[s.key]||s.name):s.name):key;}

  const T={
    en:{heroEyebrow:'WELCOME TO LUMINA',heroTitle:'Your stars, gently explained.',heroSub:'Daily horoscopes and AI-crafted tarot readings for quiet moments of self-reflection. A companion, never a prediction.',cta:'Explore your daily guide ✦',choose:'Choose your sign',freePreview:'Free preview',unlock:'Unlock your full daily guide',unlockSub:'You’ve read the free preview. Go deeper with all six dimensions, your daily tarot and more.',perks:['All six daily dimensions, every day','Daily tarot card & lucky sign','12 in-depth AI reports','Cancel anytime in one tap'],trial:'Start 7-day trial for $1',then:'Then $9.99/month · Cancel anytime · 7-day refund',cardOfDay:'Card of the day',luckySign:'Lucky sign',pro:'✦ Pro',disclaimer:'For reflection and entertainment only. Not a prediction or a substitute for professional advice.',reportsTitle:'Explore your chart',reportsSub:'Go deeper. Each report is written around your details — a companion for a quiet moment of reflection.',love:'Love',personal:'Personal',tarot:'Tarot',compatTitle:'How two stars meet',compatSub:'Choose two signs to explore how their energies meet — across love, friendship, trust, communication and values.',first:'First sign',second:'Second sign',see:'See compatibility',overall:'Overall harmony',strengthD:'Where you shine',challengeD:'Where to be patient',adviceD:'A gentle suggestion',compatDisc:'Compatibility here is a lens for reflection, not a verdict on any relationship.',pricingTitle:'A companion for every day',pricingSub:'Start with a $1 trial and see if these gentle readings feel right for you. Cancel whenever you like.',acct:'Your account',freePlan:'Free plan',proMember:'Pro member',active:'Active',accessUntil:'Access until',cancel:'Cancel subscription',cancelHint:'You keep access until the end of your period. No refund needed.',confirmCancel:'Cancel your subscription?',yesCancel:'Yes, cancel',keep:'Keep my subscription',cancelledAt:'Cancellation scheduled — access stays active until period end.',history:'Report history',noReports:'No reports yet — generate one from Reports.',view:'View',plans:'Plans & billing',seePlans:'See plans',demoMode:'Demo mode',demoTip:'This is a demo. Payments are simulated — no real charge.',generate:'Generate my report',generating:'Preparing your report…',about:'About this report',needsBirth:'Uses your birth details',needQ:'A question to focus on',hrs:'ready in minutes',yourReport:'Your report is ready',unlockFull:'Unlock full report',included:'Included with Pro, or buy once',back:'All reports',deliverIn:'Your report will be ready in',monthly:'Monthly',yearly:'Yearly',days7:'7 days',bestValue:'Best value',startHere:'Start here',thenM:'then $9.99/month',perYear:'/year',perMonth:'/mo',month:'/month',checkout:'Checkout (demo)',payConfirm:'Confirm payment (demo)',payNote:'This is a simulated checkout. In the live site, you’ll be taken to Airwallex’s secure hosted page. No real charge happens here.',purchaseDone:'Payment successful — your plan is active!',reportBought:'Report unlocked!',switched:'Language switched to English'},
    zh:{heroEyebrow:'欢迎来到 LUMINA',heroTitle:'你的星象，温柔解读。',heroSub:'每日运势与 AI 塔罗，陪你安静地反思片刻。是陪伴，不是预言。',cta:'探索你的每日指引 ✦',choose:'选择你的星座',freePreview:'免费预览',unlock:'解锁完整每日指引',unlockSub:'你已读完免费预览。解锁全部六个维度、每日塔罗牌及更多内容。',perks:['每天全部六个维度','每日塔罗牌与幸运签','12 份深度 AI 报告','一键随时退订'],trial:'$1 开启 7 天试用',then:'之后 $9.99/月 · 随时退订 · 7 天退款',cardOfDay:'今日塔罗',luckySign:'幸运签',pro:'✦ Pro',disclaimer:'仅供娱乐与自我探索参考，不构成预测或专业建议。',reportsTitle:'深入探索你的星盘',reportsSub:'每份报告都围绕你的信息撰写——陪你安静地反思片刻。',love:'爱情',personal:'个人',tarot:'塔罗',compatTitle:'两颗星如何相遇',compatSub:'选择两个星座，看看它们的能量如何交汇——爱情、友情、信任、沟通与价值观。',first:'第一个星座',second:'第二个星座',see:'查看配对',overall:'整体契合度',strengthD:'天然优势',challengeD:'需要耐心之处',adviceD:'一个小建议',compatDisc:'这里的配对是反思的透镜，不是对任何关系的判决。',pricingTitle:'适合每一天的陪伴',pricingSub:'从 $1 试用开始，看看这些温柔的解读是否适合你。随时可以取消。',acct:'你的账户',freePlan:'免费版',proMember:'Pro 会员',active:'生效中',accessUntil:'可使用至',cancel:'取消订阅',cancelHint:'你仍可使用到本计费周期结束，无需退款。',confirmCancel:'确定要取消订阅吗？',yesCancel:'确定取消',keep:'保留订阅',cancelledAt:'已预约退订——当前周期内仍可正常使用。',history:'报告历史',noReports:'还没有报告——去「报告」页生成一份。',view:'查看',plans:'套餐与账单',seePlans:'查看套餐',demoMode:'演示模式',demoTip:'这是演示站，支付为模拟流程，不产生真实扣款。',generate:'生成我的报告',generating:'正在准备报告…',about:'关于这份报告',needsBirth:'需要你的出生信息',needQ:'一个想问的问题',hrs:'几分钟内生成',yourReport:'你的报告已生成',unlockFull:'解锁完整报告',included:'Pro 用户免费，或单次购买',back:'全部报告',deliverIn:'报告将在以下时间后生成完毕',monthly:'月度',yearly:'年度',days7:'7 天试用',bestValue:'最超值',startHere:'从这里开始',thenM:'之后 $9.99/月',perYear:'/年',perMonth:'/月',month:'/月',checkout:'结账（演示）',payConfirm:'确认支付（演示）',payNote:'这是模拟结账。正式网站会跳转到 Airwallex 的安全托管页，此处不会产生真实扣款。',purchaseDone:'支付成功——套餐已生效！',reportBought:'报告已解锁！',switched:'语言已切换为中文'}
  };
  const t=k=>(T[S.lang]||T.en)[k]||T.en[k];

  function nav(p){clearInterval(DEMO._cd);S.page=p;render();window.scrollTo(0,0);}
  DEMO.nav=nav;
  DEMO.toggleLang=function(){S.lang=S.lang==='en'?'zh':'en';toast(t('switched'));render();};

  function render(){
    // 记住星座横滑条的位置：innerHTML 重建会把它重置到 0，手机上表现为"点完跳回第一个"
    const prevStrip=app.querySelector('.signs');
    const savedScroll=prevStrip?prevStrip.scrollLeft:0;
    document.querySelectorAll('nav.bottom a').forEach(a=>a.classList.toggle('on',a.dataset.nav===S.page));
    let h='';
    switch(S.page){
      case 'home':h=pageHome();break;
      case 'horoscope':h=pageHoroscope();break;
      case 'reports':h=pageReports();break;
      case 'report':h=pageReportDetail();break;
      case 'compatibility':h=pageCompat();break;
      case 'pricing':h=pagePricing();break;
      case 'account':h=pageAccount();break;
      case 'checkout':h=pageCheckout();break;
    }
    app.innerHTML=h;
    // 恢复横滑位置，并保证当前选中的星座在可视范围内
    const strip=app.querySelector('.signs');
    if(strip){
      strip.scrollLeft=savedScroll;
      const active=strip.querySelector('.sign-chip.on');
      if(active){
        const sr=strip.getBoundingClientRect();
        const ar=active.getBoundingClientRect();
        const left=ar.left-sr.left+strip.scrollLeft;
        const right=ar.right-sr.left+strip.scrollLeft;
        if(left<strip.scrollLeft+4) strip.scrollLeft=Math.max(0,left-8);
        else if(right>strip.scrollLeft+strip.clientWidth-4) strip.scrollLeft=right-strip.clientWidth+8;
      }
    }
    if(S.page==='compatibility') drawRadar();
  }

  function signStrip(fn){
    return DEMO.signs.map(s=>`<div class="sign-chip ${s.key===S.sign?'on':''}" onclick="${fn}('${s.key}')"><div class="sym">${s.symbol}</div><div class="nm">${signName(s.key)}</div></div>`).join('');
  }
  function pageHome(){
    return `<div class="page active"><section class="hero wrap">
      <p class="eyebrow">${t('heroEyebrow')}</p><h1 class="display">${t('heroTitle')}</h1>
      <p>${t('heroSub')}</p><button class="btn btn-g" style="margin-top:26px" onclick="DEMO.nav('horoscope')">${t('cta')}</button>
      </section><section class="wrap section-pad"><h2 class="sec">${t('choose')}</h2>
      <div class="signs">${signStrip('DEMO.pickSign')}</div></section>
      <p class="disclaimer">${t('disclaimer')}</p></div>`;
  }
  DEMO.pickSign=k=>{S.sign=k;nav('horoscope');};

  function pageHoroscope(){
    const sign=DEMO.signs.find(s=>s.key===S.sign);
    const dims=DEMO.dimensions.map((d,i)=>{
      const locked=!S.isPro&&i>0;
      return `<div class="card dim" style="margin-bottom:14px"><div class="dim-head"><span class="dim-ico">${dimIcon(d.icon)}</span><h3 class="ttl">${d.label}</h3></div>
        <p class="${locked?'blur':''}">${esc(d.body)}</p>${locked&&i===1?`<span class="pro-badge">${t('pro')}</span>`:''}</div>`;
    }).join('');
    return `<div class="page active"><div class="wrap" style="padding-top:22px">
      <p class="eyebrow">${new Date().toLocaleDateString(S.lang==='zh'?'zh-CN':'en-US',{weekday:'long',day:'numeric',month:'long'})}</p>
      <div style="display:flex;align-items:center;gap:16px;margin:14px 0">
        <span class="gradient" style="width:60px;height:60px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:34px;color:#fff">${sign.symbol}</span>
        <div><h1 class="display" style="font-size:34px">${signName(S.sign)}</h1><p class="tiny muted">${S.isPro?t('proMember'):t('freePreview')}</p></div></div>
      <div class="signs">${signStrip('DEMO.pickSignInline')}</div>${dims}
      <div class="grid2" style="margin-top:14px">
        <div class="card"><h3 class="ttl">${t('cardOfDay')}</h3><p class="display ${S.isPro?'':'blur'}" style="font-size:24px;margin-top:10px">${DEMO.tarot.name}</p><p class="small muted ${S.isPro?'':'blur'}" style="margin-top:6px">${DEMO.tarot.meaning}</p></div>
        <div class="card"><h3 class="ttl">${t('luckySign')}</h3><p class="small ${S.isPro?'':'blur'}" style="margin-top:12px;line-height:1.7">${DEMO.luckySign}</p></div></div>
      ${!S.isPro?`<div class="card paywall"><span class="gradient" style="width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;color:#fff;margin:0 auto">✦</span>
        <h2 class="display" style="font-size:26px;margin-top:14px">${t('unlock')}</h2><p class="small muted" style="margin:8px auto;max-width:320px">${t('unlockSub')}</p>
        <ul class="perks">${t('perks').map(p=>`<li><span class="ck">✓</span>${p}</li>`).join('')}</ul>
        <button class="btn btn-g" onclick="DEMO.nav('pricing')">${t('trial')}</button><p class="tiny muted" style="margin-top:12px">${t('then')}</p></div>`:''}
      <p class="disclaimer">${t('disclaimer')}</p></div></div>`;
  }
  DEMO.pickSignInline=k=>{S.sign=k;render();};
  function dimIcon(k){return{heart:'♡',briefcase:'▣',activity:'♬',smile:'☺',plane:'✈',sparkles:'✦'}[k]||'✦';}

  function pageReports(){
    const cats=[['love',t('love')],['personal',t('personal')],['tarot',t('tarot')]];
    const body=cats.map(([cat,label])=>{
      const cards=DEMO.reports.filter(r=>r.cat===cat).map(r=>`<div class="rep" onclick="DEMO.openReport('${r.slug}')">
        <div class="ic">${r.icon}</div><h4>${r.title}</h4><p class="sum">${r.summary}</p>
        <div class="meta"><span class="price">$${r.price.toFixed(2)}</span><span class="muted">◷ instant</span></div></div>`).join('');
      return `<h2 class="cat">${label}</h2><div class="rep-grid">${cards}</div>`;
    }).join('');
    return `<div class="page active"><div class="wrap" style="padding-top:26px"><p class="eyebrow">DEEP REPORTS</p>
      <h1 class="display" style="font-size:40px;margin-top:8px">${t('reportsTitle')}</h1>
      <p class="small muted" style="margin-top:10px;line-height:1.7">${t('reportsSub')}</p>${body}
      <p class="disclaimer">${t('disclaimer')}</p></div></div>`;
  }
  DEMO.openReport=slug=>{S.reportSlug=slug;S.reportReady=false;S.reportDeliverAt=null;nav('report');};

  function pageReportDetail(){
    const r=DEMO.reports.find(x=>x.slug===S.reportSlug);
    if(!r)return`<div class="wrap"><p>Report not found.</p></div>`;
    const tags=`${r.needsBirth?`<span class="chip">✦ ${t('needsBirth')}</span>`:''}<span class="chip">◷ ${t('hrs')}</span>`;
    let body;
    if(S.reportReady){
      body=`<div style="margin-top:10px;color:var(--brand);display:flex;align-items:center;gap:6px;font-size:14px">✓ ${t('yourReport')}</div>
        ${!S.isPro?`<div class="card" style="margin-top:16px;text-align:center;border:1px solid var(--line)"><div style="color:var(--accent);font-size:26px">🔒</div>
          <h3 class="ttl" style="margin-top:8px">${t('unlockFull')}</h3><p class="tiny muted" style="margin:6px 0 14px">${t('included')}</p>
          <button class="btn btn-g" onclick="DEMO.buyReport('${r.slug}',${r.price})">$${r.price.toFixed(2)} — ${t('unlockFull')}</button></div>`:''}
        <div class="${!S.isPro?'blur':''}" style="margin-top:16px">
          ${DEMO.reportSections.map(s=>`<div class="card" style="margin-bottom:14px"><h3 class="ttl">${s.heading}</h3><p class="small" style="line-height:1.85;margin-top:10px;color:rgba(30,27,75,.82)">${esc(s.body)}</p></div>`).join('')}</div>
        <p class="disclaimer">${t('disclaimer')}</p>`;
    }else if(S.reportDeliverAt){
      body=`<div class="card" style="margin-top:20px;text-align:center"><div class="stardust">
        <i style="left:8px;top:14px"></i><i style="right:10px;top:26px;animation-delay:.4s"></i><i style="right:16px;bottom:12px;animation-delay:.8s"></i><i style="left:14px;bottom:18px;animation-delay:1.2s"></i><span class="core">✦</span></div>
        <h3 class="ttl" style="margin-top:8px">${t('generating')}</h3><p class="tiny muted" style="margin:8px 0">${t('deliverIn')}</p>
        <div class="countdown-num" id="cd">00:00:00</div><p class="tiny muted" style="margin-top:8px">hrs : min : sec</p></div>`;
    }else{
      body=`<div class="card" style="margin-top:20px"><h2 class="ttl">${t('about')}</h2>
        <p class="small muted" style="margin-top:10px;line-height:1.8">${S.lang==='zh'?'这份报告围绕你的个人信息和星盘展开，分成几个小节。演示中等待时间已缩短，方便你快速看到完整效果。':'This report is written around your details and chart, organized into short sections. In this demo the wait is shortened so you can see the full result quickly.'}</p>
        <div style="margin-top:16px">${tags}</div><button class="btn btn-g" style="width:100%;margin-top:20px" onclick="DEMO.generateReport()">${t('generate')}</button></div>`;
    }
    return `<div class="page active"><div class="wrap" style="padding-top:22px">
      <a class="small muted" style="cursor:pointer" onclick="DEMO.nav('reports')">← ${t('back')}</a>
      <span style="font-size:46px;color:var(--accent);display:block;margin-top:14px">${r.icon}</span>
      <h1 class="display" style="font-size:38px;margin-top:6px">${r.title}</h1>
      <p class="small muted" style="margin-top:10px;line-height:1.7">${r.summary}</p>${body}</div></div>`;
  }
  DEMO.generateReport=function(){
    S.reportDeliverAt=Date.now()+8000;S.reportReady=false;render();clearInterval(DEMO._cd);
    DEMO._cd=setInterval(()=>{
      const left=S.reportDeliverAt-Date.now();
      if(left<=0){clearInterval(DEMO._cd);S.reportReady=true;render();toast(S.lang==='zh'?'报告已生成！':'Your report is ready!');return;}
      const el=document.getElementById('cd');if(!el)return;const s=Math.floor(left/1000);
      el.textContent=`${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
    },500);
  };
  DEMO.buyReport=(slug,price)=>{S.checkout={type:'report',slug,price};nav('checkout');};

  // ---------- 配对 ----------
  const PAIR={a:'aries',b:'leo'};
  function pageCompat(){
    const o1=DEMO.signs.map(s=>`<option value="${s.key}" ${s.key===PAIR.a?'selected':''}>${s.symbol} ${signName(s.key)}</option>`).join('');
    const o2=DEMO.signs.map(s=>`<option value="${s.key}" ${s.key===PAIR.b?'selected':''}>${s.symbol} ${signName(s.key)}</option>`).join('');
    return `<div class="page active"><div class="wrap" style="padding-top:26px"><p class="eyebrow">COMPATIBILITY</p>
      <h1 class="display" style="font-size:40px;margin-top:8px">${t('compatTitle')}</h1>
      <p class="small muted" style="margin-top:10px;line-height:1.7">${t('compatSub')}</p>
      <div class="card" style="margin-top:22px"><div class="picker">
        <label><span class="tiny muted">${t('first')}</span><select id="pa" onchange="DEMO.recalc()">${o1}</select></label>
        <button class="swap" onclick="DEMO.swap()" title="swap">⇄</button>
        <label><span class="tiny muted">${t('second')}</span><select id="pb" onchange="DEMO.recalc()">${o2}</select></label></div>
        <button class="btn btn-g" style="width:100%;margin-top:18px" onclick="DEMO.recalc()">✦ ${t('see')}</button></div>
      ${pairResult()}<p class="disclaimer">${t('compatDisc')}</p></div></div>`;
  }
  DEMO.swap=()=>{const x=PAIR.a;PAIR.a=PAIR.b;PAIR.b=x;render();};
  DEMO.recalc=()=>{PAIR.a=document.getElementById('pa').value;PAIR.b=document.getElementById('pb').value;
    const el=document.getElementById('pairResult');if(el)el.innerHTML=pairResultInner();drawRadar();};
  function pairResult(){return`<div id="pairResult">${pairResultInner()}</div>`;}
  function pairResultInner(){
    const sc=DEMO.scorePair(PAIR.a,PAIR.b);
    const overall=Math.round((sc.love+sc.friendship+sc.trust+sc.communication+sc.values)/5);
    const labels={love:'Love',friendship:'Friendship',trust:'Trust',communication:'Communication',values:'Values'};
    const boxes=Object.keys(labels).map(k=>`<div class="score-box"><div class="n">${sc[k]}</div><div class="l">${labels[k]}</div></div>`).join('');
    return `<div class="card" style="margin-top:16px;text-align:center"><div class="mono" style="font-size:46px">${overall}</div>
      <p class="tiny muted">/ 100 · ${t('overall')}</p><div class="radar-wrap"><canvas id="radar" width="280" height="230"></canvas></div><div class="scores">${boxes}</div></div>
      <div class="card" style="margin-top:14px"><h3 class="ttl">${signName(PAIR.a)} ✦ ${signName(PAIR.b)}</h3><p class="small" style="line-height:1.8;margin-top:10px">This pairing brings together two distinct ways of meeting the world. The dynamic is at its best when both people stay curious about the differences rather than trying to smooth them away.</p></div>
      <div class="card" style="margin-top:14px"><h3 class="ttl" style="color:var(--accent)">${t('strengthD')}</h3><p class="small" style="line-height:1.8;margin-top:8px">There is natural complement here: where one is quick to act, the other offers perspective. Shared moments feel richer when you each bring your usual style.</p></div>
      <div class="card" style="margin-top:14px"><h3 class="ttl" style="color:var(--brand)">${t('challengeD')}</h3><p class="small" style="line-height:1.8;margin-top:8px">Your rhythms may not always match. A little patience — and the willingness to ask rather than assume — can turn small friction into understanding.</p></div>`;
  }
  function drawRadar(){
    const cv=document.getElementById('radar');if(!cv)return;const ctx=cv.getContext('2d');
    const sc=DEMO.scorePair(PAIR.a,PAIR.b);
    const vals=[sc.love,sc.friendship,sc.trust,sc.communication,sc.values];
    const labels=['Love','Friend','Trust','Comm','Values'];
    const cx=140,cy=115,R=85,n=5;
    ctx.clearRect(0,0,280,230);
    function pt(i,r){const a=-Math.PI/2+i*2*Math.PI/n;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r];}
    // grid
    for(let ring=1;ring<=4;ring++){
      ctx.beginPath();for(let i=0;i<n;i++){const[x,y]=pt(i,R*ring/4);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();
      ctx.strokeStyle='#E0E7FF';ctx.lineWidth=1;ctx.stroke();
    }
    for(let i=0;i<n;i++){const[x,y]=pt(i,R);ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(x,y);ctx.strokeStyle='#E0E7FF';ctx.stroke();
      const[lx,ly]=pt(i,R+18);ctx.fillStyle='#6B7280';ctx.font='10px Inter';ctx.textAlign='center';ctx.fillText(labels[i],lx,ly+3);}
    // data
    ctx.beginPath();for(let i=0;i<n;i++){const[x,y]=pt(i,R*vals[i]/100);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();
    ctx.fillStyle='rgba(236,72,153,.25)';ctx.fill();ctx.strokeStyle='#6366F1';ctx.lineWidth=2;ctx.stroke();
    for(let i=0;i<n;i++){const[x,y]=pt(i,R*vals[i]/100);ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fillStyle='#6366F1';ctx.fill();}
  }

  // ---------- 定价 ----------
  function pagePricing(){
    const plans=[
      {code:'trial_7d',m:t('days7'),p:'$1',u:t('thenM'),badge:t('startHere'),best:false},
      {code:'pro_monthly',m:t('monthly'),p:'$9.99',u:t('month'),best:false},
      {code:'pro_yearly',m:t('yearly'),p:'$79.99',u:t('perYear')+' · $6.67'+t('perMonth'),badge:t('bestValue'),best:true},
    ];
    const cards=plans.map(pl=>`<div class="plan ${pl.best?'best':''}">${pl.badge?`<span class="badge gradient">${pl.badge}</span>`:''}
      <div class="m">${pl.m}</div><div class="p">${pl.p}</div><div class="u">${pl.u}</div>
      <button class="btn ${pl.best?'btn-g':'btn-o'}" onclick="DEMO.buyPlan('${pl.code}','${pl.p}')">${S.lang==='zh'?'立即开始':'Get started'}</button></div>`).join('');
    return `<div class="page active"><div class="wrap" style="padding-top:36px;text-align:center">
      <p class="eyebrow">SIMPLE PRICING</p><h1 class="display" style="font-size:40px;margin-top:8px">${t('pricingTitle')}</h1>
      <p class="small muted" style="margin:10px auto;max-width:440px;line-height:1.7">${t('pricingSub')}</p>
      <div class="plans" style="text-align:left">${cards}</div>
      <div class="demo-note" style="margin-top:22px">${t('demoTip')}</div>
      <p class="disclaimer">${t('disclaimer')}</p></div></div>`;
  }
  DEMO.buyPlan=(code,price)=>{S.checkout={type:'plan',code,price};nav('checkout');};

  // ---------- 结账 ----------
  function pageCheckout(){
    const c=S.checkout||{type:'plan',code:'trial_7d',price:'$1'};
    const label=c.type==='plan'?(S.lang==='zh'?'订阅套餐':'Subscription plan'):(S.lang==='zh'?'深度报告':'Deep report');
    return `<div class="page active"><div class="wrap" style="padding-top:40px">
      <div class="card" style="text-align:center;max-width:440px;margin:0 auto">
        <span class="gradient" style="width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;color:#fff;margin:0 auto">✦</span>
        <p class="eyebrow" style="margin-top:16px">DEMO CHECKOUT</p>
        <h1 class="display" style="font-size:28px;margin-top:6px">${t('checkout')}</h1>
        <p class="small muted" style="margin:12px 0;line-height:1.6">${t('payNote')}</p>
        <div style="background:var(--brand-50);border-radius:12px;padding:16px;text-align:left;margin-top:18px">
          <div class="row-between small"><span class="muted">${S.lang==='zh'?'类型':'Type'}</span><span>${label}</span></div>
          <div class="row-between small" style="margin-top:8px"><span class="muted">${S.lang==='zh'?'商品':'Item'}</span><span class="mono">${c.code||c.slug}</span></div>
          <div class="row-between" style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><span class="muted small">${S.lang==='zh'?'金额':'Amount'}</span><span class="mono" style="font-size:20px">${c.price}</span></div>
        </div>
        <button class="btn btn-g" style="width:100%;margin-top:20px" onclick="DEMO.pay()">${t('payConfirm')}</button>
        <a class="small muted" style="display:inline-block;margin-top:14px;cursor:pointer" onclick="DEMO.nav('pricing')">← ${S.lang==='zh'?'取消返回':'Cancel'}</a>
      </div></div></div>`;
  }
  DEMO.pay=function(){
    const c=S.checkout||{};
    if(c.type==='plan') S.isPro=true;
    toast(c.type==='plan'?t('purchaseDone'):t('reportBought'));
    setTimeout(()=>nav('account'),900);
  };

  // ---------- 账户 ----------
  function pageAccount(){
    const status=S.isPro?`<span class="pill">${t('proMember')}</span>`:`<span class="pill">${t('freePlan')}</span>`;
    const expiry=new Date(Date.now()+ (35*24*3600*1000)).toLocaleDateString(S.lang==='zh'?'zh-CN':'en-US',{year:'numeric',month:'short',day:'numeric'});
    return `<div class="page active"><div class="wrap" style="padding-top:26px">
      <p class="eyebrow">ACCOUNT</p><h1 class="display" style="font-size:40px;margin-top:8px">${t('acct')}</h1>
      ${accountMsg?`<div class="card" style="margin-top:16px;text-align:center;color:var(--brand-600)">${accountMsg}</div>`:''}
      <div class="card" style="margin-top:18px"><div class="status-card">
        <div class="avatar gradient" style="color:#fff">${S.isPro?'♛':'☺'}</div>
        <div><h3 class="ttl">${S.isPro?t('proMember'):t('freePlan')}</h3><p class="tiny muted">demo@lumina.app</p></div>
        <div style="margin-left:auto">${status}</div></div>
        ${S.isPro?`<div style="background:var(--brand-50);border-radius:10px;padding:12px;margin-top:16px;font-size:13px">◷ ${t('accessUntil')}: ${expiry}</div>`:''}
        <div class="demo-note">${t('demoTip')}</div></div>
      <div class="card" style="margin-top:14px"><h3 class="ttl">${t('plans')}</h3>
        ${!S.isPro?`<button class="btn btn-g" style="margin-top:14px" onclick="DEMO.nav('pricing')">${t('seePlans')}</button>`:''}</div>
      ${S.isPro&&!cancelled?`<div class="card cancel-box" style="margin-top:14px"><h3 class="ttl">${t('cancel')}</h3>
        <p class="tiny muted" style="margin:8px 0 14px;line-height:1.6">${t('cancelHint')}</p>
        ${!confirmCancel?`<button class="btn btn-o" onclick="DEMO.askCancel()">${t('cancel')}</button>`:
          `<div style="display:flex;gap:8px"><button class="btn btn-g" onclick="DEMO.doCancel()">${t('yesCancel')}</button><button class="btn btn-o" onclick="DEMO.keepSub()">${t('keep')}</button></div>`}
        ${confirmCancel?`<p class="small" style="color:var(--accent);margin-top:12px">${t('confirmCancel')}</p>`:''}</div>`:''}
      ${cancelled?`<div class="card" style="margin-top:14px;background:var(--brand-50)">${t('cancelledAt')}</div>`:''}
      <div class="card" style="margin-top:14px"><h3 class="ttl">${t('history')}</h3>
        ${history.length?`<ul class="hist">${history.map(h=>`<li><div><div class="mono small">${h}</div><div class="tiny muted">${S.lang==='zh'?'示例记录':'sample record'}</div></div><span class="small" style="color:var(--brand)">${t('view')}</span></li>`).join('')}</ul>`:
          `<p class="small muted" style="margin-top:10px">${t('noReports')}</p>`}</div>
      <p class="disclaimer">${t('disclaimer')}</p></div></div>`;
  }
  let accountMsg='', cancelled=false, confirmCancel=false, history=[];
  DEMO.askCancel=()=>{confirmCancel=true;render();};
  DEMO.keepSub=()=>{confirmCancel=false;render();};
  DEMO.doCancel=()=>{confirmCancel=false;cancelled=true;S.isPro=false;accountMsg=t('cancelledAt');render();toast(t('cancelledAt'));};
  // 生成报告后加入历史
  const _gen=DEMO.generateReport;
  DEMO.generateReport=function(){const r=DEMO.reports.find(x=>x.slug===S.reportSlug);if(r&&history.indexOf(r.title)<0)history.unshift(r.title);_gen();};

  // 底部导航点击
  document.querySelectorAll('nav.bottom a').forEach(a=>a.addEventListener('click',()=>nav(a.dataset.nav)));
  render();
})();
