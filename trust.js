/* IMI CENTER - tiny helper for the trust blocks. Safe on every page (does nothing if the elements are not there). */
(function(){
  const S=window.IMI_SITE||{};
  /* optional: real registrations / authorisations, shown in the footer ONLY if filled in site-config.js */
  const auth=Array.isArray(S.authorizations)?S.authorizations.filter(Boolean):[];
  document.querySelectorAll('[data-auth]').forEach(e=>{if(auth.length){e.textContent=auth.join(' · ');e.hidden=false;}});
  /* contact details inside legal pages */
  document.querySelectorAll('[data-t-phone]').forEach(e=>{const p=S.phone||'';if(p){e.textContent='+'+p.replace(/^(\d{2})(\d{5})(\d{5})$/,'$1 $2 $3');e.href='tel:+'+p;}});
  document.querySelectorAll('[data-t-wa]').forEach(e=>{if(S.whatsapp)e.href='https://wa.me/'+S.whatsapp;});
  document.querySelectorAll('[data-t-addr]').forEach(e=>{e.textContent=S.address||'';});
  /* legal pages: language follows the site choice and can be switched */
  const btn=document.getElementById('languageToggle');
  if(btn&&document.body.hasAttribute('data-legal')){
    let lang=localStorage.getItem('imiLang')==='en'?'en':'hi';
    const apply=()=>{document.documentElement.lang=lang;btn.textContent=lang==='hi'?'English':'हिंदी';};
    btn.addEventListener('click',()=>{lang=lang==='hi'?'en':'hi';localStorage.setItem('imiLang',lang);apply();});
    apply();
  }
})();
