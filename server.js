// server.js — local login + Google OAuth + auto-fallback port
require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const session = require('express-session');
const passport = require('passport');
let GoogleStrategy; try { GoogleStrategy = require('passport-google-oauth20').Strategy; } catch {}

const app = express();

// Detect static dir (has index.html)
const candidates = [__dirname, path.join(__dirname, '..'), process.cwd(), path.join(__dirname, 'public')];
const STATIC_DIR = candidates.find(d => { try { return fs.existsSync(path.join(d, 'index.html')); } catch { return false; } }) || __dirname;
console.log('🗂️  Serving static from:', STATIC_DIR);

// Users store
const USERS_FILE = path.join(STATIC_DIR, 'users.json');
function readUsers(){ try { return JSON.parse(fs.readFileSync(USERS_FILE,'utf8')||'[]'); } catch { return []; } }

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({ secret: process.env.SESSION_SECRET || 'dev_secret', resave:false, saveUninitialized:false, cookie:{sameSite:'lax', secure:false} }));
app.use(express.static(STATIC_DIR));

// Local login
app.post('/login', (req,res)=>{
  const { username, password } = req.body || {};
  if(!username || !password) return res.json({success:false, message:'กรอกข้อมูลให้ครบ'});
  const ok = readUsers().some(u=>u.username===username && u.password===password);
  if(!ok) return res.json({success:false, message:'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'});
  req.session.user = { username };
  res.json({ success:true });
});

// Protect pages
app.use((req,res,next)=>{
  const needAuth = ['/dashboard.html','/profile.html','/plants.html', '/settings.html', '/setting.html']
  if(needAuth.includes(req.path)){
    const authed = !!(req.session && req.session.user) || (req.isAuthenticated && req.isAuthenticated());
    if(!authed) return res.redirect('/index.html');
  }
  next();
});

// Google OAuth (enabled when libs+env present)
const hasOAuth = !!(GoogleStrategy && process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
if(hasOAuth){
  app.use(passport.initialize()); app.use(passport.session());
  passport.serializeUser((u,d)=>d(null,u)); passport.deserializeUser((u,d)=>d(null,u));
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || undefined,
  }, (a,r,profile,done)=>done(null, profile)));
  app.get('/auth/google', passport.authenticate('google', { scope:['profile','email'] }));
  app.get('/auth/google/callback',
  (req,res,next)=>{
    const callbackURL = process.env.GOOGLE_CALLBACK_URL || `${req.protocol}://${req.get('host')}/auth/google/callback`;
    passport.authenticate('google', { failureRedirect: '/index.html?error=auth', callbackURL })(req,res,next);
  },
  (req,res)=>{ req.session.user = { googleId: req.user.id, name: req.user.displayName }; res.redirect('/dashboard.html'); }
);
}else{
  app.get('/auth/google', (req,res)=>{
    res.status(500).send('Google OAuth ยังไม่เปิดใช้งาน: ติดตั้ง passport-google-oauth20 และตั้ง GOOGLE_CLIENT_ID/SECRET/GOOGLE_CALLBACK_URL ให้ครบ');
  });
}

// SPA fallback
app.use((req,res,next)=>{
  if(req.method==='GET' && !req.path.startsWith('/api/') && !req.path.startsWith('/auth/')){
    return res.sendFile(path.join(STATIC_DIR,'index.html'));
  }
  next();
});

// Start with auto-fallback
const base = Number(process.env.PORT || 3006);
function start(port){
  const s = app.listen(port, ()=>console.log(`✅ Server at http://localhost:${port}`));
  s.on('error', (err)=>{
    if(err.code==='EADDRINUSE'){ console.warn(`⚠️ Port ${port} in use, trying ${port+1}...`); start(port+1); }
    else { console.error(err); process.exit(1); }
  });
}
start(base);