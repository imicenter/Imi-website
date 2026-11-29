/* IMI CENTER - shared rich-text renderer.
   Used by the browser (service.js) AND by the SEO page generator (tools/build-seo.mjs),
   so the page looks the same whether it is pre-built or drawn in the browser.
   Syntax: # heading, ## sub, - bullets, 1. steps, > note, [text](https://url), **bold**, "Heading:" lines. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.IMIRich=factory();
})(typeof self!=='undefined'?self:this,function(){
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function inline(raw){
    const keep=[];const hold=h=>{keep.push(h);return '\u0000'+(keep.length-1)+'\u0000';};
    let s=esc(raw);
    s=s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,(m,a,u)=>hold(`<a href="${u}" target="_blank" rel="noopener">${a} ↗</a>`));
    s=s.replace(/(https?:\/\/[^\s<]+)/g,u=>hold(`<a href="${u}" target="_blank" rel="noopener">${u} ↗</a>`));
    s=s.replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\*([^*]+)\*/g,'<i>$1</i>');
    return s.replace(/\u0000(\d+)\u0000/g,(m,i)=>keep[i]);
  }
  function rich(text){
    const out=[];let para=[],list=[],lt='ul';
    const fp=()=>{if(para.length){out.push(`<p>${para.join(' ')}</p>`);para=[];}};
    const fl=()=>{if(list.length){out.push(`<${lt}>${list.join('')}</${lt}>`);list=[];}};
    String(text||'').split(/\r?\n/).forEach(v=>{
      const line=v.trim();
      if(!line){fp();fl();return;}
      if(line.startsWith('## ')){fp();fl();out.push(`<h3>${inline(line.slice(3))}</h3>`);}
      else if(line.startsWith('# ')){fp();fl();out.push(`<h3>${inline(line.slice(2))}</h3>`);}
      else if(/^[-•] /.test(line)){fp();if(lt!=='ul')fl();lt='ul';list.push(`<li>${inline(line.replace(/^[-•] /,''))}</li>`);}
      else if(/^\d+[.)] /.test(line)){fp();if(lt!=='ol')fl();lt='ol';list.push(`<li>${inline(line.replace(/^\d+[.)] /,''))}</li>`);}
      else if(line.startsWith('> ')){fp();fl();out.push(`<blockquote>${inline(line.slice(2))}</blockquote>`);}
      else if(/:$/.test(line)&&line.length<65){fp();fl();out.push(`<h3>${inline(line.slice(0,-1))}</h3>`);}
      else{fl();para.push(inline(line));}
    });
    fp();fl();return out.join('');
  }
  /* FAQ text: lines "Q: question" followed by "A: answer" (answer may continue on next lines). Returns [{q,a}] */
  function parseFaq(text){
    const out=[];let cur=null;
    String(text||'').split(/\r?\n/).forEach(v=>{
      const line=v.trim();if(!line)return;
      let m;
      if((m=line.match(/^(?:Q|प्र|प्रश्न)\s*[:：.)-]\s*(.+)$/i))){cur={q:m[1].trim(),a:''};out.push(cur);}
      else if((m=line.match(/^(?:A|उ|उत्तर)\s*[:：.)-]\s*(.+)$/i))&&cur){cur.a=m[1].trim();}
      else if(cur&&cur.a){cur.a+=' '+line;}
    });
    return out.filter(x=>x.q&&x.a);
  }
  const MONTHS={hi:['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'],
    en:['January','February','March','April','May','June','July','August','September','October','November','December']};
  /* '2026-11-12' or a full ISO time -> '12 नवंबर 2026' / '12 November 2026' (no ICU needed, same on server and browser) */
  function fmtDate(iso,lang){
    const m=String(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})/);if(!m)return '';
    const mo=MONTHS[lang==='en'?'en':'hi'][Number(m[2])-1];if(!mo)return '';
    return Number(m[3])+' '+mo+' '+m[1];
  }
  function hostOf(u){try{return new URL(u).hostname.replace(/^www\./,'');}catch{return '';}}
  /* one place decides title / description so the pre-built page and the browser agree */
  function seoTitle(s,lang){
    const en=String(s.name||'').trim(),hi=String(s.hi||'').trim();
    if(lang==='en'||!hi)return `${en||hi} – Documents, Fees & Process | IMI Center Padrauna`;
    return `${hi}${en&&en!==hi?' ('+en+')':''} – दस्तावेज़, शुल्क, प्रक्रिया | IMI Center पडरौना`;
  }
  function seoDesc(s,lang){
    const hi=lang!=='en';
    let d=String((hi?(s.hiDesc||s.desc):(s.desc||s.hiDesc))||'').replace(/\s+/g,' ').trim();
    const tail=hi?' ज़रूरी दस्तावेज़, शुल्क और आवेदन प्रक्रिया — IMI Center, तुलसी नगर, पडरौना।':' Documents, fees and application process — IMI Center, Tulsi Nagar, Padrauna.';
    if(d.length<90)d=(d+tail).trim();
    if(d.length>158){d=d.slice(0,155);d=d.replace(/\s+\S*$/,'')+'…';}
    return d;
  }
  return{esc,inline,rich,parseFaq,fmtDate,hostOf,seoTitle,seoDesc};
});
