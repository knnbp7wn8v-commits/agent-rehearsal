// Guided tour and live KPI breakdowns. No scenario data is stored.
;(()=>{
 const hu=document.documentElement.lang==='hu',t=(en,h)=>hu?h:en
 const q=s=>document.querySelector(s),enterprise=!!q('#metrics')
 const make=(parent,tag,text='',cls='')=>{
  const x=document.createElement(tag)
  x.textContent=text;x.className=cls
  if(tag==='button')x.type='button'
  parent.append(x);return x
 }
 make(document.head,'style',`
 #arHelp{border-radius:50%;border:1px solid #89cfc6;background:#174655;color:white;width:38px;height:38px;padding:0;font:700 21px system-ui}
 #arHelp:hover{background:#087567}
 #metrics .arFormula{display:block;color:inherit;background:transparent;border:none;border-bottom:1px dotted currentColor;border-radius:0;padding:5px 0;margin-top:8px;font:600 13px system-ui;text-align:left;white-space:normal}
 #metrics .arFormula:hover{text-decoration:underline}
 #arGuide{position:fixed;inset:0;margin:auto;width:min(540px,94vw);max-height:88dvh;overflow:auto;background:white;color:#10293b;padding:clamp(14px,3vw,26px);border:0;border-radius:18px;box-shadow:0 12px 48px #071a3040;font:15px/1.5 system-ui}
 #arGuide::backdrop{background:#061c32aa}
 #arGuide.tour{max-height:52dvh;inset:auto 0 2dvh}
 #arGuide.tour::backdrop{background:transparent}
 #arSpot{pointer-events:none;position:fixed;z-index:2147483646;box-shadow:0 0 0 4px #51e4c9,0 0 0 200vmax #061c32aa;border-radius:10px}
 #arGuide h2{font-size:clamp(18px,4vw,23px);line-height:1.2;margin:12px 0 6px}
 #arGuide p{margin:8px 0 14px;color:#304c61;overflow-wrap:anywhere}
 #arGuide .bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
 #arGuide .bar>:last-child{margin-left:auto}
 #arGuide button{padding:9px 12px;border:1px solid #cad9db;background:white;color:#124454;font:600 14px system-ui;border-radius:9px}
 #arGuide button.forward{background:#09695e;color:white}
 #arGuide button:hover{outline:2px solid #17ac99}
 #arGuide .step{color:#08695f;font-weight:700;font-size:13px}
 #arGuide .formula{background:#e5f6f1;color:#084f46;padding:12px;font-weight:650;border-radius:10px}
 #arGuide .line{font-size:14px;border-bottom:1px solid #dee7ea;padding:7px 0;overflow-wrap:anywhere}
 @media print{#arGuide,#arSpot,#arHelp,#metrics .arFormula{display:none!important}}
 `)
 const help=make(q('#langSwitch').parentElement,'button','?')
 help.id='arHelp';help.title=t('Start guided tour','Bemutató indítása');help.setAttribute('aria-label',help.title)
 const box=make(document.body,'dialog'),spot=make(document.body,'div')
 box.id='arGuide';box.setAttribute('aria-labelledby','arTitle');spot.id='arSpot';spot.hidden=true
 const key='ar.tour.1.'+(enterprise?'enterprise':'replay')
 let target,index,steps,voice=false,utter,origin,oldY
 function stop(){if(utter){speechSynthesis.cancel();utter=null}}
 function close(){
  stop();voice=false;target=null;spot.hidden=true;box.close()
  if(oldY!=null)window.scrollTo({top:oldY,behavior:'instant'})
  oldY=null;origin?.focus({preventScroll:true})
 }
 box.oncancel=e=>{e.preventDefault();close()}
 function head(label,title,tour=false){
  box.replaceChildren();box.className=tour?'tour':''
  const top=make(box,'div','','bar')
  make(top,'span',label,'step')
  make(top,'button',tour?t('Exit ×','Kilépés ×'):t('Close ×','Bezárás ×')).onclick=close
  const h=make(box,'h2',title);h.id='arTitle';h.tabIndex=-1
  if(!box.open)box.showModal()
  box.scrollTop=0;h.focus({preventScroll:true})
 }
 function highlight(){
  if(!target)return
  const r=target.getBoundingClientRect()
  Object.assign(spot.style,{top:r.top+'px',left:r.left+'px',height:r.height+'px',width:r.width+'px'})
  spot.hidden=false
 }
 function position(){
  if(!target)return
  const room=Math.max(50,box.getBoundingClientRect().top-32)
  const rect=target.getBoundingClientRect()
  window.scrollBy({top:rect.top-16-Math.max(0,(room-rect.height)/2),behavior:'instant'})
  highlight()
 }
 window.addEventListener('resize',position)
 window.addEventListener('scroll',highlight,{passive:true})
 function step(i){
  stop()
  if(i>=steps.length)return close()
  index=i
  const [selector,title,copy]=steps[i]
  target=q(selector)
  head(t('Guide','Bemutató')+'   '+(i+1)+' / '+steps.length,title,true)
  make(box,'p',copy)
  const nav=make(box,'div','','bar')
  if(i)make(nav,'button',t('Back','Vissza')).onclick=()=>step(i-1)
  if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
   const audio=make(nav,'button')
   function speak(){
    stop();audio.textContent=voice?t('Mute','Némítás'):t('Listen','Felolvasás')
    audio.setAttribute('aria-pressed',String(voice))
    if(voice){
     utter=new SpeechSynthesisUtterance(title+'. '+copy)
     utter.lang=hu?'hu-HU':'en-US';speechSynthesis.speak(utter)
    }
   }
   audio.onclick=()=>{voice=!voice;speak()};speak()
  }
  make(nav,'button',i===steps.length-1?t('Finish','Befejezés'):t('Next →','Tovább →'),'forward').onclick=()=>step(i+1)
  position()
 }
 box.onkeydown=e=>{
  if(!target)return
  if(e.key==='ArrowRight')step(index+1)
  if(e.key==='ArrowLeft'&&index)step(index-1)
 }
 function tour(){
  origin=help;oldY=scrollY
  steps=(enterprise?[
   ['#settings section',t('Set your workload','Állítsd be a terhelést'),t('Start with a sample. Enter daily actions, hourly cost and working days. Review hours set the team’s daily limit.','Indulj egy példából. Add meg a napi műveletszámot, az óradíjat és a munkanapokat. Az ellenőrzési órák a csapat napi keretét adják meg.')],
   ['#metrics',t('Where do the numbers come from?','Honnan jönnek a számok?'),t('Open “Show calculation” on any card to see the formula and the actions behind it.','A „Számítás” gomb minden kártyán megmutatja a képletet és a hozzá tartozó műveleteket.')],
   ['#editor',t('Choose what people review','Jelöld ki az ellenőrzéseket'),t('Set volume, severity, minutes, loss and probability for each action. Required reviews stay on even over budget.','Műveletenként add meg a mennyiséget, súlyosságot, időigényt, kárt és esélyt. A kötelező ellenőrzés kerethiány esetén is megmarad.')],
   ['#goal',t('Compare policies','Hasonlítsd össze a szabályokat'),t('Choose what to minimize. Compare the current plan with the recommendation before applying it.','Válaszd ki, mit szeretnél minimalizálni. Alkalmazás előtt vesd össze az ajánlást a jelenlegi tervvel.')],
   ['#lab',t('Try a different budget','Próbálj ki másik keretet'),t('Pin a baseline, then change assumptions to see the difference in cost, exposure and staffing.','Rögzítsd a kiinduló tervet, majd módosítsd a feltételeket. Láthatod a költség, a kitettség és a létszámigény változását.')],
   ['#riskmap',t('Explore risk','Vizsgáld meg a kockázatot'),t('Select a cell to inspect the actions behind each combination of loss and probability.','Egy cellára kattintva megnézheted, mely műveleteknél társul nagy kárhoz magas valószínűség.')],
   ['#simulate',t('Model uncertainty','Vizsgáld meg a bizonytalanságot'),t('Simulate 10,000 years to see how losses could vary around the estimate.','Szimulálj 10 000 évet, hogy lásd, mennyire térhet el a veszteség a várható értéktől.')],
   ['#govern',t('Check readiness','Mérd fel a felkészültséget'),t('Answer the six questions to identify gaps in oversight. Restart this tour anytime with ? in the header.','A hat kérdés segít feltárni a felügyelet hiányosságait. A fejlécben lévő ? gombbal bármikor újrakezdheted a bemutatót.')]
  ]:[
   ['#scope',t('Explore a workday','Nézz meg egy munkanapot'),t('Choose a team to filter the sample actions. No real transactions are made.','Válassz csapatot a példák szűréséhez. Valódi tranzakció nem történik.')],
   ['#rules',t('Set review rules','Állíts be szabályokat'),t('Choose which actions need a person. Mark essential checks as mandatory below.','Válaszd ki, mikor kell emberi ellenőrzés. Alatta jelöld meg a kötelező eseteket.')],
   ['#budget',t('Set the time limit','Add meg az időkeretet'),t('Compare minutes per review with the total time available.','Vesd össze az egy ellenőrzéshez szükséges időt a teljes időkerettel.')],
   ['#cards',t('Read the results','Értelmezd az eredményt'),t('Totals cover the filtered day. Change a rule to compare outcomes.','Az összesítés a teljes szűrt napot mutatja. Módosíts egy szabályt, és figyeld a változást.')],
   ['#replay',t('Replay decisions','Játszd vissza a döntéseket'),t('Press Play or pick an event to see why it was handled this way. Use ? to restart the guide.','Indítsd el a lejátszást vagy válassz eseményt a döntés magyarázatához. A ? gomb újraindítja a súgót.')]
  ]).filter(([s])=>q(s))
  step(0)
  try{localStorage.setItem(key,'1')}catch{}
 }
 help.onclick=tour
 function explain(button,i){
  if(!state)return
  const s=state,{current:c,base,total,pts,all}=compute(s)
  const rows=s.rows,review=rows.filter(r=>r[8]),auto=rows.filter(r=>!r[8]),required=rows.filter(r=>r[7])
  const n=x=>x.toLocaleString(hu?'hu-HU':'en-US',{maximumFractionDigits:6})
  const minutes=r=>n(r[2])+' × '+n(r[4])+' = '+n(r[2]*r[4])+' min'
  const cost=m=>n(m)+' ÷ 60 × '+eur(s.rate)+' × '+n(s.days)
  const card=button.closest('article')
  origin=button
  head(t('Calculation','Számítás'),card.querySelector('small').textContent+' · '+card.querySelector('b').textContent)
  const p=text=>make(box,'p',text),formula=text=>make(box,'p',text,'formula')
  function lines(title,list,format){
   make(box,'strong',title)
   if(!list.length)p(t('No matching actions.','Nincs ilyen művelet.'))
   for(const r of list)make(box,'div',r[0]+' · '+r[1]+' — '+format(r),'line')
  }
  const time=()=>lines(t('Reviews per day × minutes each','Napi ellenőrzések × perc/eset'),review,minutes)
  if(i===0){
   p(t('Unreviewed points divided by all points. This measures weighted volume, not incident probability.','Az ellenőrzés nélkül maradó pontok aránya az összes ponton belül. Ez súlyozott mennyiség, nem egy incidens valószínűsége.'))
   formula(pts?n(c.left)+' ÷ '+n(pts)+' × 100 = '+pct(c.left,pts):t('No risk points. Displayed as 0%.','Nincs kockázati pont. A kijelzett érték 0%.'))
   lines(t('Daily volume × severity','Napi darabszám × súlyosság'),rows,r=>n(r[2])+' × '+r[3]+' = '+n(r[2]*r[3])+(r[8]?t(' · reviewed',' · ellenőrzött'):t(' · residual',' · maradó')))
  }else if(i===1){
   p(t('Daily review minutes ÷ 60 × hourly cost × workdays. The budget limits recommendations, not actual hours.','Napi ellenőrzési percek ÷ 60 × óradíj × munkanapok. A keret az ajánlást korlátozza, az ellenőrzések időigényét nem.'))
   formula(cost(c.min)+' = '+eur(c.cost));time()
  }else if(i===2){
   p(t('Daily review hours divided by working hours per full-time employee.','Napi ellenőrzési órák osztva egy teljes munkaidős dolgozó napi óráival. Az FTE munkaidőigényt fejez ki.'))
   formula(n(c.min)+' ÷ 60 ÷ '+n(s.hours)+' = '+num(c.fte)+' FTE');time()
  }else if(i===3){
   p(t('Share of daily actions without human review.','Az emberi ellenőrzés nélkül végrehajtott napi műveletek aránya.'))
   formula('('+n(total)+' − '+n(c.reviews)+') ÷ '+n(total)+' × 100 = '+pct(total-c.reviews,total))
   lines(t('Automatic actions per day','Automatikus műveletek naponta'),auto,r=>n(r[2]))
  }else if(i===4){
   p(t('Required actions are always reviewed, even over budget. Coverage does not measure available staff.','A modell kerettúllépés esetén is minden kötelező esetet ellenőriz. A lefedettség nem jelenti azt, hogy van elég ember.'))
   formula(base.reviews?n(base.reviews)+' ÷ '+n(base.reviews)+' × 100 = 100%':t('No required actions.','Nincs kötelező művelet.'))
   lines(t('Required actions per day','Kötelező műveletek naponta'),required,r=>n(r[2]))
  }else if(i===5){
   p(t('Full review cost minus current cost. This is the value of time freed, not guaranteed cash savings.','A teljes ellenőrzés éves költségéből levonjuk a jelenlegi éves költséget. Ez a felszabaduló idő értéke, nem garantált pénzügyi megtakarítás.'))
   formula(eur(all.cost)+' − '+eur(c.cost)+' = '+eur(all.cost-c.cost))
   p(cost(all.min)+' = '+eur(all.cost));p(cost(c.min)+' = '+eur(c.cost))
   lines(t('Minutes saved per day by automation','Automatizálással felszabaduló napi percek'),auto,minutes)
  }else{
   p(t('Multiply daily volume by probability, loss per incident and workdays for each automatic action. The model assumes no loss after review.','Automatikus műveletenként a napi darabszám, az incidens esélye, az egy incidensre jutó kár és a munkanapok szorzatát összegezzük. A modell ellenőrzés után nulla kárral számol.'))
   const loss=r=>r[2]*r[5]*r[6]/100*s.days
   formula((auto.map(r=>eur(loss(r))).join(' + ')||eur(0))+' = '+eur(c.loss))
   lines(t('Expected loss per year','Éves várható veszteség'),auto,r=>n(r[2])+' × '+n(r[6])+'% × '+eur(r[5])+' × '+n(s.days)+' = '+eur(loss(r)))
  }
  const nav=make(box,'div','','bar')
  function edit(label,selector){
   const field=q(selector)
   if(!field)return
   make(nav,'button',label).onclick=()=>{
    close()
    field.focus({preventScroll:true})
    field.scrollIntoView?.({block:'center',inline:'nearest',behavior:'instant'})
   }
  }
  if(i===1||i===5)edit(t('Edit hourly cost','Óradíj módosítása'),'#rate')
  if(i===2)edit(t('Edit hours per FTE','Napi munkaidő módosítása'),'#hours')
  if(i===6)edit(t('Edit workdays','Munkanapok módosítása'),'#days')
  if(i===3)edit(t('Edit daily volume','Napi mennyiség módosítása'),'#volume')
  edit(t('Edit actions','Műveletek módosítása'),'#rows tr:first-child td:nth-child(3) input')
  p(t('Totals use unrounded inputs.','Az összesítés kerekítés előtti értékekkel számol.'))
 }
 if(enterprise){
  const metrics=q('#metrics')
  function buttons(){
   Array.from(metrics.children).forEach((card,i)=>{
    if(card.querySelector('.arFormula'))return
    const btn=make(card,'button',t('Show calculation','Számítás'),'arFormula')
    btn.setAttribute('aria-label',btn.textContent+' · '+card.querySelector('small').textContent)
    btn.onclick=()=>explain(btn,i)
   })
  }
  buttons();new MutationObserver(buttons).observe(metrics,{childList:true})
 }
 try{if((!enterprise||!skipInitialTour)&&!localStorage.getItem(key)&&typeof box.showModal==='function')tour()}catch{}
})()
