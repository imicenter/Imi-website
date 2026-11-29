/* IMI CENTER admin - Updates (jobs, admissions, admit cards, results, dates, announcements) and Team/branches.
   Loaded after dashboard.js (shares its helpers: $, esc, toast, fmt, isAdmin, team, renderOrders). */

/* ================= TEAM & BRANCHES ================= */
const tcol=sevaDb.collection('team');
const teamTable=$('#teamTable'),teamDlg=$('#teamDialog');
tcol.onSnapshot(snap=>{
  team=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.name||'').localeCompare(b.name||''));
  const sel=$('#orderAssignFilter'),cur=sel.value;
  sel.innerHTML='<option value="all">All staff / branches</option><option value="none">Unassigned</option>'+team.map(t=>`<option value="${esc(t.id)}">${esc(t.name)}${t.branch?' · '+esc(t.branch):''}</option>`).join('');
  sel.value=[...sel.options].some(o=>o.value===cur)?cur:'all';
  renderOrders();
  teamTable.innerHTML=team.map(t=>`<tr><td><strong>${esc(t.name)}</strong></td><td>${esc(t.branch||'–')}</td><td>${t.phone?`<a class="tel" href="tel:+91${esc(String(t.phone).slice(-10))}">${esc(t.phone)}</a>`:'–'}</td><td><span class="status ${t.active===false?'draft':'published'}">${t.active===false?'Inactive':'Active'}</span></td><td class="row-actions"><button class="edit" data-tedit="${esc(t.id)}">Edit</button></td></tr>`).join('')||'<tr><td colspan="5">No team members yet. Add staff or branches so you can assign orders.</td></tr>';
},err=>{teamTable.innerHTML='<tr><td colspan="5">Could not load team: '+esc(err.code||err.message)+'</td></tr>';});
function openTeam(id){
  const t=id?team.find(x=>x.id===id):{active:true};
  $('#teamTitleH').textContent=id?'Edit member / branch':'Add member / branch';$('#teamId').value=id||'';
  $('#teamName').value=t.name||'';$('#teamBranch').value=t.branch||'';$('#teamPhone').value=t.phone||'';$('#teamActive').checked=t.active!==false;
  $('#teamDelete').hidden=!id;teamDlg.showModal();
}
$('#addTeam').onclick=()=>openTeam(null);
teamTable.addEventListener('click',e=>{const b=e.target.closest('[data-tedit]');if(b)openTeam(b.dataset.tedit);});
$('#teamClose').onclick=$('#teamCancel').onclick=()=>teamDlg.close();
$('#teamForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const id=$('#teamId').value||tcol.doc().id;
  const phone=$('#teamPhone').value.replace(/\D/g,'').slice(-10);
  try{await tcol.doc(id).set({name:$('#teamName').value.trim(),branch:$('#teamBranch').value.trim(),phone,active:$('#teamActive').checked,updatedAt:new Date().toISOString()},{merge:true});teamDlg.close();toast('Saved');}
  catch(x){alert('Could not save: '+(x.code||x.message));}
});
$('#teamDelete').onclick=()=>{const id=$('#teamId').value;if(id&&confirm('Delete this entry? Orders already assigned will show "(removed)".'))tcol.doc(id).delete().then(()=>{teamDlg.close();toast('Deleted');}).catch(x=>alert('Delete failed: '+(x.code||x.message)));};

/* ================= UPDATES ================= */
const UPD_TYPES={job:'Job / vacancy',admission:'Admission',admit:'Admit card',result:'Result',date:'Important date',notice:'Announcement'};
const ucol=sevaDb.collection('updates');
const updTable=$('#updTable'),updDlg=$('#updateDialog'),updMsg=$('#updMsg');
let updates=[];
$('#updTypeFilter').innerHTML='<option value="all">All types</option>'+Object.entries(UPD_TYPES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
const today=()=>new Date().toISOString().slice(0,10);
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'');}catch{return '';}};
const okUrl=u=>/^https?:\/\/\S+$/.test(u||'');

ucol.onSnapshot(snap=>{
  updates=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||(b.postDate||b.updatedAt||'').localeCompare(a.postDate||a.updatedAt||''));
  renderUpdates();
},err=>{updTable.innerHTML='<tr><td colspan="6">Could not load updates: '+esc(err.code||err.message)+'. Publish the new Firestore rules (firestore.rules).</td></tr>';});

function renderUpdates(){
  const q=$('#updSearch').value.trim().toLowerCase(),tf=$('#updTypeFilter').value,sf=$('#updStatusFilter').value;
  const list=updates.filter(u=>(tf==='all'||u.type===tf)&&(sf==='all'||u.status===sf)&&`${u.name} ${u.hi||''} ${u.org||''}`.toLowerCase().includes(q));
  updTable.innerHTML=list.map(u=>{
    const st=u.status==='Published'?'Published':'Draft';
    const expired=u.lastDate&&u.lastDate<today();
    return `<tr><td><strong>${u.pinned?'📌 ':''}${esc(u.name)}</strong><small>${esc(u.org||'')}${u.hi?' · '+esc(u.hi):''}</small></td><td>${esc(UPD_TYPES[u.type]||u.type)}</td><td>${u.lastDate?esc(fmt(u.lastDate))+(expired?' <small>(passed)</small>':''):'–'}</td><td>${okUrl(u.sourceUrl)?`<a class="tel" target="_blank" rel="noopener" href="${esc(u.sourceUrl)}">${esc(host(u.sourceUrl))} ↗</a>`:'<small style="color:#b42318">Missing</small>'}</td><td><span class="status ${st.toLowerCase()}">${st}</span></td><td class="row-actions"><button class="edit" data-uedit="${esc(u.id)}">Edit</button><button class="edit" data-utoggle="${esc(u.id)}">${st==='Published'?'Unpublish':'Publish'}</button></td></tr>`;
  }).join('')||'<tr><td colspan="6">No updates yet. Click “Add update”.</td></tr>';
}
['#updSearch'].forEach(s=>$(s).addEventListener('input',renderUpdates));['#updTypeFilter','#updStatusFilter'].forEach(s=>$(s).addEventListener('change',renderUpdates));

const UF=[['updType','type'],['updStatus','status'],['updName','name'],['updHi','hi'],['updOrg','org'],['updDate','postDate'],['updLast','lastDate'],['updDesc','desc'],['updDescHi','descHi'],['updUrl','sourceUrl'],['updUrl2','link2']];
function openUpdate(id){
  const u=id?updates.find(x=>x.id===id):{type:'notice',status:'Draft',postDate:today()};
  $('#updTitleH').textContent=id?'Edit update':'Add update';$('#updId').value=id||'';
  UF.forEach(([el,k])=>{$('#'+el).value=u[k]??'';});$('#updPinned').checked=!!u.pinned;
  updMsg.textContent='';updMsg.className='imp-msg';$('#updDelete').hidden=!id||!isAdmin();updDlg.showModal();
}
$('#addUpdate').onclick=()=>openUpdate(null);
$('#updClose').onclick=$('#updCancel').onclick=()=>updDlg.close();
updTable.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.uedit)openUpdate(b.dataset.uedit);
  if(b.dataset.utoggle){
    const u=updates.find(x=>x.id===b.dataset.utoggle),to=u.status==='Published'?'Draft':'Published';
    if(to==='Published'&&!okUrl(u.sourceUrl)){toast('Add an official source link first (Edit)');return;}
    ucol.doc(u.id).update({status:to,updatedAt:new Date().toISOString()}).then(()=>toast(to==='Published'?'Published':'Unpublished')).catch(x=>alert('Failed: '+(x.code||x.message)));
  }
});
$('#updateForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const g=id=>$('#'+id).value.trim();
  const obj={type:g('updType'),status:g('updStatus'),name:g('updName'),hi:g('updHi'),org:g('updOrg'),postDate:g('updDate'),lastDate:g('updLast'),desc:g('updDesc'),descHi:g('updDescHi'),sourceUrl:g('updUrl'),link2:g('updUrl2'),pinned:$('#updPinned').checked,updatedAt:new Date().toISOString()};
  const fail=m=>{updMsg.textContent=m;updMsg.className='imp-msg err';};
  if(obj.sourceUrl&&!okUrl(obj.sourceUrl))return fail('Official source link must start with https://');
  if(obj.link2&&!okUrl(obj.link2))return fail('Second link must start with https://');
  if(obj.status==='Published'&&!obj.sourceUrl)return fail('An official source link is required to publish. Save as Draft or add the link.');
  const id=$('#updId').value||ucol.doc().id;
  const btn=$('#updSave');btn.disabled=true;
  try{await ucol.doc(id).set({...obj,id,...($('#updId').value?{}:{createdAt:obj.updatedAt,createdBy:(window.IMI_USER||{}).email||''})},{merge:true});updDlg.close();toast('Update saved');}
  catch(x){fail('Could not save: '+(x.code||x.message));}
  btn.disabled=false;
});
$('#updDelete').onclick=()=>{const id=$('#updId').value;if(id&&confirm('Delete this update permanently?'))ucol.doc(id).delete().then(()=>{updDlg.close();toast('Deleted');}).catch(x=>alert('Delete failed: '+(x.code||x.message)));};
