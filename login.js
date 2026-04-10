
function switchTab(t) {
    document.querySelectorAll('.tab').forEach((b,i)=>
        b.classList.toggle('active',(i===0&&t==='login')||(i===1&&t==='register')));
    document.getElementById('p-login')   .classList.toggle('active', t==='login');
    document.getElementById('p-register').classList.toggle('active', t==='register');
}

function strength(v){
    let s=0;
    if(v.length>=6) s++;
    if(v.length>=10) s++;
    if(/[A-Z]/.test(v)) s++;
    if(/[0-9]/.test(v)) s++;
    if(/[^A-Za-z0-9]/.test(v)) s++;
    const f=document.getElementById('str-fill');
    f.style.width=(s/5*100)+'%';
    f.style.background=s<=1?'#e5534b':s<=3?'#f0a500':'#1DB954';
}

function showErr(id,msg){
    const el=document.getElementById(id);
    el.querySelector('span').textContent=msg;
    el.classList.add('show');
}
function hideAll(...ids){ ids.forEach(id=>document.getElementById(id).classList.remove('show')); }

async function doLogin(){
    hideAll('login-err','login-ok');
    const email=document.getElementById('l-email').value.trim();
    const pass =document.getElementById('l-pass').value;
    const btn  =document.getElementById('l-btn');
    if(!email||!pass){showErr('login-err','Please fill in all fields.');return;}
    btn.disabled=true;
    btn.innerHTML='<span class="spin"></span>LOGGING IN…';
    try{
        const fd=new FormData();
        fd.append('email',email); fd.append('password',pass);
        const r=await fetch('login.php',{method:'POST',body:fd});
        const d=await r.json();
        if(d.success){
            document.getElementById('login-ok').classList.add('show');
            setTimeout(()=>location.href='index.html',1200);
        } else {
            showErr('login-err',d.message);
            btn.disabled=false; btn.innerHTML='LOG IN';
        }
    }catch(e){
        showErr('login-err','Server error — is XAMPP running?');
        btn.disabled=false; btn.innerHTML='LOG IN';
    }
}

async function doRegister(){
    hideAll('reg-err');
    const user=document.getElementById('r-user').value.trim();
    const email=document.getElementById('r-email').value.trim();
    const pass =document.getElementById('r-pass').value;
    const btn  =document.getElementById('r-btn');
    if(!user||!email||!pass){showErr('reg-err','All fields are required.');return;}
    if(pass.length<6){showErr('reg-err','Password must be 6+ characters.');return;}
    btn.disabled=true;
    btn.innerHTML='<span class="spin"></span>CREATING…';
    try{
        const fd=new FormData();
        fd.append('username',user); fd.append('email',email); fd.append('password',pass);
        const r=await fetch('register.php',{method:'POST',body:fd});
        const d=await r.json();
        if(d.success){
            switchTab('login');
            const ok=document.getElementById('login-ok');
            ok.querySelector('span').textContent='Account created! Redirecting…';
            ok.classList.add('show');
            setTimeout(()=>location.href='index.html',1400);
        } else {
            showErr('reg-err',d.message);
            btn.disabled=false; btn.innerHTML='CREATE ACCOUNT';
        }
    }catch(e){
        showErr('reg-err','Server error — is XAMPP running?');
        btn.disabled=false; btn.innerHTML='CREATE ACCOUNT';
    }
}

document.addEventListener('keydown',e=>{
    if(e.key!=='Enter') return;
    document.getElementById('p-login').classList.contains('active')?doLogin():doRegister();
});

