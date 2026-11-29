(function(){
const $=s=>document.querySelector(s);
const SITE=window.IMI_SITE||{};
const KEY='sevaSetuServices';
const {esc,rich,parseFaq,fmtDate,hostOf,seoTitle,seoDesc}=window.IMIRich;
const ROOT=window.IMI_ROOT||'';
const CAT={identity:['पहचान व दस्तावेज़','IDENTITY & DOCUMENTS'],health:['स्वास्थ्य व आपातकाल','HEALTH & EMERGENCY'],education:['शिक्षा व कौशल','EDUCATION & SKILLS'],welfare:['कल्याण व सहायता','WELFARE & SUPPORT'],community:['सामुदायिक सेवाएँ','COMMUNITY SERVICES']};
const T={
hi:{visualNote:'आवेदन से पहले आपकी गाइड',loading:'लोड हो रहा है…',services:'सेवाएँ',help:'मदद',back:'← सेवाओं पर वापस जाएँ',email:'ईमेल',copy:'लिंक कॉपी करें',copied:'लिंक कॉपी हो गया!',getTitle:'यह सेवा पाएँ',apply:'लागू करें',total:'कुल राशि',askWa:'WhatsApp पर पूछें',call:'कॉल करें',
 payNote:'अभी भुगतान केंद्र पर होगा। ऑनलाइन भुगतान जल्द शुरू होगा।',about:'इस सेवा के बारे में',docs:'ज़रूरी दस्तावेज़',know:'ध्यान रखें',k1:'आवेदन से पहले पात्रता और ज़रूरी दस्तावेज़ जाँच लें।',k2:'जहाँ आधिकारिक लिंक दिया हो, वहीं की जानकारी को सही मानें।',k3:'किसी को भी अपना OTP, पासवर्ड या खाते की जानकारी न बताएँ।',k4:'आवेदन में दी गई जानकारी और दस्तावेज़ सही व असली होने की ज़िम्मेदारी आवेदक की है।',k5:'आवेदन की पावती/रसीद संभालकर रखें और सेवा शुल्क व सरकारी शुल्क की रसीद माँगें।',
 feeT:'शुल्क की जानकारी',feeSvc:'IMI Center सेवा शुल्क',feeGov:'सरकारी / आधिकारिक शुल्क',feeTime:'अनुमानित समय',feeNote:'सेवा शुल्क हमारी सहायता (फ़ॉर्म भरना, दस्तावेज़ जाँच, आवेदन में मदद) का है। सरकारी शुल्क अलग है और संबंधित विभाग द्वारा तय किया जाता है; वह IMI Center का सेवा शुल्क नहीं है।',govDefault:'आधिकारिक पोर्टल/विभाग के अनुसार — अलग से देय',faqT:'अक्सर पूछे जाने वाले प्रश्न',relT:'संबंधित सेवाएँ',updLbl:'अंतिम अपडेट',updAt:'अंतिम अपडेट',verAt:'अंतिम जाँच',source:'स्रोत',
 officialT:'आधिकारिक स्रोत',officialP:'सबसे नई पात्रता, शुल्क और दस्तावेज़ की जानकारी के लिए आधिकारिक वेबसाइट देखें।',officialBtn:'वेबसाइट खोलें ↗',info:'सेवा जानकारी',coverage:'लागू क्षेत्र',type:'प्रकार',footer:'सार्वजनिक सेवाएँ, अब और आसान।',
 gov:'सरकारी',pvt:'गैर-सरकारी',india:'पूरा भारत',orderPrice:'IMI Center से आवेदन करवाएँ',orderFree:'IMI Center से आवेदन करवाएँ',feeAtCentre:'शुल्क केंद्र पर बताया जाएगा',fee:'सेवा शुल्क',
 couponOk:p=>`कूपन लगा: ${p}% छूट`,couponBad:'कूपन कोड सही नहीं है',couponEmpty:'कूपन कोड लिखें',srcGov:'आधिकारिक सेवा जानकारी',
 nfT:'यह सेवा नहीं मिली',nfP:'हो सकता है यह सेवा हटा दी गई हो या अभी उपलब्ध न हो। आप सीधे हमसे पूछ सकते हैं।',nfBtn:'WhatsApp पर पूछें',waAsk:'नमस्ते, मुझे इस सेवा की जानकारी चाहिए: ',share:'इस सेवा की जानकारी देखें: '},
en:{visualNote:'Your guide, before you apply',loading:'Loading…',services:'Services',help:'Help',back:'← Back to services',email:'Email',copy:'Copy link',copied:'Link copied!',getTitle:'Get this service',apply:'Apply',total:'Total payable',askWa:'Ask on WhatsApp',call:'Call us',
 payNote:'Pay at the centre for now. Online payment is coming soon.',about:'About this service',docs:'Required documents',know:'What you should know',k1:'Review eligibility and required documents before applying.',k2:'Use the official source wherever an official link is provided.',k3:'Never share OTPs, passwords or sensitive account details.',k4:'The applicant is responsible for the accuracy and authenticity of the information and documents provided.',k5:'Keep your acknowledgement/receipt safe, and ask for a receipt for both the service fee and the government fee.',
 feeT:'Fees explained',feeSvc:'IMI Center service fee',feeGov:'Government / official fee',feeTime:'Estimated time',feeNote:'The service fee is for our assistance (form filling, document checking, help with the application). The government fee is separate and set by the concerned department; it is not IMI Center’s service fee.',govDefault:'As per the official portal/department — payable separately',faqT:'Frequently asked questions',relT:'Related services',updLbl:'Last updated',updAt:'Last updated',verAt:'Last verified',source:'Source',
 officialT:'Official source',officialP:'Check the official website for the latest eligibility, fee and document requirements.',officialBtn:'Open website ↗',info:'SERVICE INFORMATION',coverage:'Coverage',type:'Type',footer:'Public services, made simpler.',
 gov:'Government',pvt:'Non-government',india:'All India',orderPrice:'Apply through IMI Center',orderFree:'Apply through IMI Center',feeAtCentre:'Fee will be told at the centre',fee:'Service fee',
 couponOk:p=>`Coupon applied: ${p}% off`,couponBad:'Invalid coupon code',couponEmpty:'Enter a coupon code',srcGov:'Official service information',
 nfT:'Service not found',nfP:'This service may have been removed or is not available right now. You can ask us directly.',nfBtn:'Ask on WhatsApp',waAsk:'Hello, I need information about this service: ',share:'See this service: '}
};
let lang=localStorage.getItem('imiLang')==='en'?'en':'hi';
const t=k=>T[lang][k];
let svc=null,total=0,base=0,coupon='';
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const wa=text=>`https://wa.me/${SITE.whatsapp||''}?text=${encodeURIComponent(text)}`;

/* ---- load: Firestore first (always fresh), cached copy only as offline fallback ---- */
function cached(id,name){
  try{return JSON.parse(localStorage.getItem(KEY)||'[]').find(s=>(id&&s.id===id)||(!id&&name&&s.name===name))||null;}catch{return null;}
}
async function load(){
  const p=new URLSearchParams(location.search),id=p.get('id')||window.IMI_SERVICE_ID||'',name=p.get('name');
  let s=null;
  try{
    const col=window.sevaDb.collection('services');
    if(id){const d=await col.doc(id).get();if(d.exists)s={id:d.id,...d.data()};}
    if(!s&&name){const q=await col.where('status','==','Published').where('name','==',name).limit(1).get();if(!q.empty)s={id:q.docs[0].id,...q.docs[0].data()};}
  }catch(e){console.warn('Service load failed',e);s=cached(id,name);}
  if(!s&&!window.sevaDb)s=cached(id,name);
  if(s&&s.status==='Draft')s=null;
  return s;
}

function notFound(){
  $('#state').innerHTML=`<h2>${esc(t('nfT'))}</h2><p>${esc(t('nfP'))}</p><a class="primary" target="_blank" rel="noopener" href="${esc(wa(t('waAsk')))}">${esc(t('nfBtn'))}</a><br><a class="back-link" style="display:inline-block;margin-top:18px" href="${ROOT}index.html#services">${esc(t('back'))}</a>`;
}

function paintPrice(){
  const offer=svc.offerPrice&&svc.offerPrice<svc.price;
  $('#price').innerHTML=base>0?`${offer?`<s>${money(svc.price)}</s>`:''}${money(base)}<small>${esc(t('fee'))}</small>`:`<small style="font-size:15px;color:var(--ink);font-weight:600">${esc(t('feeAtCentre'))}</small>`;
  $('#couponBox').hidden=!(base>0&&svc.coupon);
  $('#totalRow').hidden=base<=0;
  $('#total').textContent=money(total);
  $('#buy').textContent=base>0?t('orderPrice'):t('orderFree');
}

function paint(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-i18n]').forEach(el=>{const v=T[lang][el.dataset.i18n];if(typeof v==='string')el.textContent=v;});
  const ph=$('#coupon');ph.placeholder=lang==='hi'?ph.dataset.phHi:ph.dataset.phEn;
  $('#languageToggle').textContent=lang==='hi'?'English':'हिंदी';
  if(!svc)return;
  const nm=lang==='hi'&&svc.hi?svc.hi:svc.name,ds=lang==='hi'&&svc.hiDesc?svc.hiDesc:(svc.desc||'');
  document.title=seoTitle(svc,lang);const md=document.querySelector('meta[name=description]');if(md)md.content=seoDesc(svc,lang);
  $('#title').textContent=nm;$('#description').textContent=ds;
  $('#eyebrow').textContent=(CAT[svc.category]||CAT.identity)[lang==='hi'?0:1];
  $('#coverName').textContent=nm;$('#coverCat').textContent=(CAT[svc.category]||CAT.identity)[lang==='hi'?0:1];
  const gov=svc.type==='GOVERNMENT';
  $('#srcLine').hidden=!gov;$('#srcText').textContent=t('srcGov');
  $('#typeVal').textContent=gov?t('gov'):t('pvt');
  $('#coverage').textContent=!svc.state||svc.state==='All India'?t('india'):svc.state;
  const long=lang==='hi'&&svc.longDescHi?svc.longDescHi:svc.longDesc;
  $('#about').innerHTML=rich(long)||`<p>${esc(ds)}</p>`;
  const docs=String(lang==='hi'&&svc.documentsHi?svc.documentsHi:(svc.documents||'')).split(/\r?\n/).map(x=>x.trim().replace(/^[-•]\s*/,'')).filter(Boolean);
  $('#docsSec').hidden=!docs.length;$('#docs').innerHTML=docs.map(d=>`<li>${esc(d)}</li>`).join('');
  const url=/^https?:\/\//.test(svc.url||'')?svc.url:'';
  $('#officialSec').hidden=!url;if(url)$('#officialLink').href=url;
  /* fees: IMI service fee and government fee are always shown separately */
  $('#feeSvcVal').textContent=base>0?money(base):t('feeAtCentre');
  const govTxt=lang==='hi'&&svc.govFeeHi?svc.govFeeHi:(svc.govFee||'');
  const showGov=gov||!!govTxt;
  $('#feeGovVal').parentElement.hidden=!showGov;$('#feeGovVal').textContent=govTxt||t('govDefault');
  const tm=lang==='hi'&&svc.processingTimeHi?svc.processingTimeHi:(svc.processingTime||'');
  $('#feeTimeRow').hidden=!tm;$('#feeTimeVal').textContent=tm;
  /* last updated + official source */
  const when=svc.lastVerified||svc.updatedAt,updTxt=fmtDate(when,lang),srcName=svc.sourceName||hostOf(url);
  $('#updatedLine').innerHTML=updTxt?esc(t(svc.lastVerified?'verAt':'updAt'))+': '+esc(updTxt)+(url&&srcName?' · '+esc(t('source'))+': <a href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(srcName)+' ↗</a>':''):'';
  $('#updatedVal').textContent=updTxt||'–';
  /* FAQ */
  const faq=parseFaq(lang==='hi'&&svc.faqHi?svc.faqHi:(svc.faq||svc.faqHi));
  $('#faqSec').hidden=!faq.length;$('#faq').innerHTML=faq.map(f=>`<details class="faq"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
  const img=/^https?:\/\//.test(svc.image||'')?svc.image:'';
  $('#svcImg').hidden=!img;if(img){$('#svcImg').src=img;$('#svcImg').alt=nm;}
  $('#askWa').href=wa(t('waAsk')+nm);
  $('#callUs').href=SITE.phone?'tel:+'+SITE.phone:'#';
  paintPrice();
}

function bind(){
  $('#languageToggle').onclick=()=>{lang=lang==='hi'?'en':'hi';localStorage.setItem('imiLang',lang);paint();};
  $('#apply').onclick=()=>{
    const code=$('#coupon').value.trim().toUpperCase(),msg=$('#couponMessage');
    if(!code){msg.textContent=t('couponEmpty');msg.style.color='#b42318';return;}
    if(svc.coupon&&code===String(svc.coupon).toUpperCase()){
      const pct=Math.min(100,Math.max(0,Number(svc.couponDiscount)||0));
      total=Math.round(base*(1-pct/100));coupon=code;msg.textContent=t('couponOk')(pct);msg.style.color='#276552';
    }else{total=base;coupon='';msg.textContent=t('couponBad');msg.style.color='#b42318';}
    $('#total').textContent=money(total);
  };
  $('#buy').onclick=()=>window.IMIOrder.open({id:svc.id,name:svc.name,hi:svc.hi,price:base,total,coupon});
  const nm=()=>lang==='hi'&&svc.hi?svc.hi:svc.name;
  const msg=()=>`${t('share')}${nm()} ${location.href}`;
  $('#shareWhatsApp').onclick=()=>window.open(`https://wa.me/?text=${encodeURIComponent(msg())}`,'_blank','noopener');
  $('#shareEmail').onclick=()=>location.href=`mailto:?subject=${encodeURIComponent(nm())}&body=${encodeURIComponent(msg())}`;
  $('#copyLink').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(location.href);b.textContent=t('copied');setTimeout(()=>b.textContent=t('copy'),1800);}catch{window.prompt('Copy this link:',location.href);}};
}

paint();
/* open instantly from the copy the home page already saved, then refresh quietly from Firestore */
let bound=false,shown=false;
function show(s){
  svc=s;base=Number(s.offerPrice&&s.offerPrice<s.price?s.offerPrice:s.price)||0;total=base;coupon='';
  $('#state').hidden=true;$('#page').hidden=false;
  if(!bound){bind();bound=true;}
  paint();shown=true;
}
const q0=new URLSearchParams(location.search),c0=cached(q0.get('id')||window.IMI_SERVICE_ID||'',q0.get('name'));
if(c0&&c0.status!=='Draft')show(c0);
let started=false;
function startFresh(){
  if(started||!window.sevaDb)return;started=true;
  load().then(s=>{
    if(!s){if(shown){$('#page').hidden=true;$('#state').hidden=false;}notFound();return;}
    show(s);
  });
}
window.imiStartFresh=startFresh;      /* called by service.html as soon as Firebase is ready */
window.addEventListener('load',startFresh);
startFresh();
})();
