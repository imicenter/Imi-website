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
const ROLES=['owner','editor','staff'];
function showNoAccess(user){
  document.body.style.visibility='';document.body.className='login-page';
  document.body.innerHTML='<main class="login-card"><div class="brand-mark">I</div><h1>No admin access</h1><p>This account is signed in, but it has not been given an admin role yet. Ask the owner to add it (Firebase Console &rarr; Firestore &rarr; admins).</p><p style="font-size:12px;word-break:break-all">Account ID: <b id="uidTxt"></b></p><button id="noAccessOut" type="button">Sign out</button></main>';
  document.querySelector('#uidTxt').textContent=user.uid;
  document.querySelector('#noAccessOut').onclick=()=>auth.signOut().then(()=>location.reload());
}
auth.onAuthStateChanged(async user=>{
  if(!user)return showLogin();
  if(loaded)return;
  /* role check: the account must have a document admins/<uid> with role owner | editor | staff.
     This only decides what the page SHOWS; the real protection is in firestore.rules. */
  let role='';
  try{const d=await window.sevaDb.collection('admins').doc(user.uid).get();role=d.exists?String(d.data().role||''):'';}catch(e){console.warn('role check failed',e.code||e.message);}
  if(!ROLES.includes(role))return showNoAccess(user);
  loaded=true;window.IMI_ROLE=role;document.body.style.visibility='';
  const s=document.createElement('script');s.src='dashboard.js?v='+Date.now();document.body.appendChild(s);
});
