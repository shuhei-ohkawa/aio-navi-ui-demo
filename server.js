const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const port = process.env.PORT || 3000;
const user = process.env.BASIC_USER;
const pass = process.env.BASIC_PASS;
const pages = {'/':'index.html','/index.html':'index.html','/trial':'trial.html','/trial.html':'trial.html','/demo':'demo.html','/demo.html':'demo.html'};
function safeEqual(a,b){const ba=Buffer.from(String(a));const bb=Buffer.from(String(b));return ba.length===bb.length && crypto.timingSafeEqual(ba,bb);}
const server=http.createServer((req,res)=>{
res.setHeader('X-Robots-Tag','noindex, nofollow');
res.setHeader('Cache-Control','no-store');
res.setHeader('Access-Control-Allow-Origin','*');
res.setHeader('Access-Control-Allow-Headers','Authorization');
if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
if(!user||!pass){res.writeHead(503,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Authentication is not configured.');}
const header=req.headers.authorization||'';
const parts=header.split(' ');
let ok=false;
if(parts[0]==='Basic'&&parts[1]){const decoded=Buffer.from(parts[1],'base64').toString('utf8');const sep=decoded.indexOf(':');if(sep>=0)ok=safeEqual(decoded.slice(0,sep),user)&&safeEqual(decoded.slice(sep+1),pass);}
if(!ok){res.writeHead(401,{'WWW-Authenticate':'Basic realm="AIO Navi", charset="UTF-8"','Content-Type':'text/plain; charset=utf-8'});return res.end('Authentication required.');}
const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
const file=pages[pathname];
if(!file){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Not found.');}
fs.readFile(path.join(__dirname,file),(err,data)=>{if(err){res.writeHead(500,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Server error.');}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(data);});
});
server.listen(port,()=>console.log('Listening on '+port));
