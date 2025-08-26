// Bind existing login form to /login without changing design
(function () {
  const form = document.querySelector('#login-form') || document.querySelector('form[data-login]') || document.querySelector('form');
  if (!form) return;
  const userInput = form.querySelector('[name="username"]') || form.querySelector('input[type="email"], input[type="text"]');
  const passInput = form.querySelector('[name="password"]') || form.querySelector('input[type="password"]');
  if (!userInput || !passInput) return;
  userInput.name = userInput.name || 'username';
  passInput.name = passInput.name || 'password';
  let msg = document.getElementById('login-msg');
  if (!msg) { msg = document.createElement('div'); msg.id='login-msg'; msg.style.marginTop='8px'; msg.style.fontSize='12px'; msg.style.color='#b91c1c'; form.parentNode.insertBefore(msg, form.nextSibling); }
  async function submit(e){
    e.preventDefault();
    const username=(userInput.value||'').trim(), password=(passInput.value||'').trim();
    if(!username||!password){ msg.textContent='กรอกข้อมูลให้ครบ'; return; }
    const btn=form.querySelector('[type="submit"]'); if(btn){btn.disabled=true;btn.style.opacity=.7;}
    msg.textContent='';
    try{
      const res = await fetch('/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username,password})});
      const data = await res.json().catch(()=>({}));
      if(data&&data.success){ location.href='/dashboard.html'; }
      else { msg.textContent=(data&&data.message)||'เข้าสู่ระบบไม่สำเร็จ'; }
    }catch(_){ msg.textContent='เชื่อมต่อเซิร์ฟเวอร์ไม่ได้'; }
    finally{ if(btn){btn.disabled=false;btn.style.opacity=1;} }
  }
  form.addEventListener('submit', submit);
})();