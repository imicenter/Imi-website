firebase.initializeApp(window.IMI_FIREBASE);
const auth=firebase.auth();window.sevaDb=firebase.firestore();
auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{});
const appHTML=document.body.innerHTML;let loaded=false;
document.body.style.visibility='hidden';
function showLogin(){
  document.body.style.visibility='';document.body.className='login-page';
  document.body.innerHTML='<main class="login-card"><div class="brand-mark">I</div><h1>IMI CENTER Admin</h1><p>Sign in to manage services.</p><form id="loginForm"><label>Email<input id="adminEmail" type="email" required autocomplete="username"></label><label>Password<input id="adminPassword" type="password" required autocomplete="current-password"></label><button>Sign in</button><p id="loginError"></p></form></main>';
  document.querySelector('#loginForm').addEventListener('submit',async e=>{e.preventDefault();const err=document.querySelector('#loginError');err.textContent='Signing in…';
    try{await auth.signInWithEmailAndPassword(adminEmail.value,adminPassword.value);location.reload();}
    catch(x){err.textContent=x.code==='auth/network-request-failed'?'No internet connection.':x.code==='auth/too-many-requests'?'Too many attempts. Try again later.':'Email or password is incorrect.';console.warn(x.code);}});
}
function showDenied(user){
  document.body.style.visibility='';document.body.className='login-page';
  document.body.innerHTML='<main class="login-card"><div class="brand-mark">I</div><h1>No access</h1><p>'+(user.email||'This account')+' is not authorised for the IMI CENTER admin panel. Ask the owner to add you as staff.</p><button id="deniedOut">Sign out</button></main>';
  document.querySelector('#deniedOut').onclick=()=>auth.signOut().then(()=>location.reload());
}
function loadScripts(list,done){
  const next=()=>{const src=list.shift();if(!src)return done&&done();const s=document.createElement('script');s.src=src+'?v='+Date.now();s.onload=next;document.body.appendChild(s);};
  next();
}
auth.onAuthStateChanged(async user=>{
  if(!user)return showLogin();
  if(loaded)return;
  /* Only users listed in Firestore admins/{uid} (role: admin | staff) may use the panel */
  /* SIMPLE MODE: while true, any signed-in user is an admin (no admins/{uid} setup needed).
     Set to true -> false later when you add staff, and also switch the rules (see README-ADMIN.md). */
  const SIMPLE_MODE=true;
  let role=SIMPLE_MODE?'admin':'';
  if(!SIMPLE_MODE)try{const d=await window.sevaDb.collection('admins').doc(user.uid).get();if(d.exists&&d.data().active===false)role='';else if(d.exists)role=d.data().role==='admin'?'admin':'staff';}catch(e){console.warn('role check failed',e.code);}
  if(!role)return showDenied(user);
  loaded=true;window.IMI_ROLE=role;window.IMI_USER={uid:user.uid,email:user.email};
  document.body.style.visibility='';
  const nm=document.querySelector('#acctName'),rl=document.querySelector('#acctRole');
  if(nm)nm.textContent=user.email||'IMI Administrator';if(rl)rl.textContent=role==='admin'?'Admin':'Staff';
  if(role!=='admin')document.querySelectorAll('[data-admin-only]').forEach(e=>e.remove());
  loadScripts(['dashboard.js','dashboard-extra.js']);
});
