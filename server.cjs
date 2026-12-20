// Node.js 20+ — aucun package tiers requis.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=__dirname, port=Number(process.env.PORT||3000);
const enabled=process.env.BOOKING_ENABLED==='true'&&!!process.env.BOOKING_ADMIN_TOKEN&&!!process.env.BOOKING_DATA_DIR;
const dir=enabled?path.resolve(process.env.BOOKING_DATA_DIR):null;
if(enabled&&(dir===root||dir.startsWith(root+path.sep)))throw Error('BOOKING_DATA_DIR doit être hors du dossier public');
if(enabled)fs.mkdirSync(dir,{recursive:true,mode:0o700});
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.mp4':'video/mp4','.webm':'video/webm','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8'};
const limits=new Map();const allowed=new Set(['index','la-casa','la-carte','evenements','moments','galerie','reservation','contact','faq','mentions-legales','confidentialite']);
function json(res,code,data){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
function authorised(req){const value=req.headers.authorization||'';const wanted='Bearer '+process.env.BOOKING_ADMIN_TOKEN;return value.length===wanted.length&&crypto.timingSafeEqual(Buffer.from(value),Buffer.from(wanted));}
function today(){const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Brussels',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`;}
http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Frame-Options','SAMEORIGIN');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 const u=new URL(req.url,'http://localhost'),pathname=u.pathname;
 try{
 if(pathname==='/api/status'&&req.method==='GET')return json(res,200,{enabled});
 if(pathname==='/api/reservations'&&req.method==='POST'){
  if(!enabled)return json(res,503,{error:'Service non activé. Contactez Casa Montana sur Instagram.'});
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return json(res,415,{error:'Format non valide.'});
  const origin=req.headers.origin;if(origin&&process.env.SITE_URL&&origin!==new URL(process.env.SITE_URL).origin)return json(res,403,{error:'Origine non autorisée.'});
  const ip=req.socket.remoteAddress,now=Date.now();for(const [key,val] of limits)if(now-val.start>600000)limits.delete(key);
  let limit=limits.get(ip)||{start:now,n:0};if(++limit.n>8)return json(res,429,{error:'Trop de demandes. Réessayez plus tard.'});limits.set(ip,limit);
  let chunks=[],size=0;for await(const c of req){size+=c.length;if(size>8192)return json(res,413,{error:'Demande trop longue.'});chunks.push(c)}
  let b;try{b=JSON.parse(Buffer.concat(chunks).toString())}catch{return json(res,400,{error:'Données invalides.'})}
  if(!b||typeof b!=='object'||b.website)return json(res,400,{error:'Demande non valide.'});
  const guests=Number(b.guests),date=String(b.date||''),time=String(b.time||''),name=String(b.name||'').trim(),email=String(b.email||'').trim(),occasion=String(b.occasion||'');
  if(!Number.isInteger(guests)||guests<1||guests>20||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date<today()||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||name.length<2||name.length>100||email.length>180||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!['','amis','deux','afterwork','occasion'].includes(occasion))return json(res,400,{error:'Vérifiez les informations renseignées.'});
  const reference=crypto.randomUUID();const record={reference,status:'pending',createdAt:new Date().toISOString(),guests,date,time,name,email,occasion};
  fs.writeFileSync(path.join(dir,reference+'.json'),JSON.stringify(record),{flag:'wx',mode:0o600});
  return json(res,201,{reference});
 }
 if(pathname==='/api/admin/reservations'&&req.method==='GET'){
  if(!enabled||!authorised(req))return json(res,401,{error:'Accès non autorisé.'});
  const records=fs.readdirSync(dir).filter(n=>/^[a-f0-9-]{36}\.json$/.test(n)).map(n=>JSON.parse(fs.readFileSync(path.join(dir,n),'utf8')));
  return json(res,200,records);
 }
 if(pathname.startsWith('/api/'))return json(res,404,{error:'Introuvable'});
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
 let file=pathname==='/'?'index.html':pathname.slice(1);if(/^(en|ga)\/$/.test(file))file+='index.html';const localPage=file.replace(/^(en|ga)\//,'');
 if(!(allowed.has(localPage.replace(/\.html$/,''))&&localPage.endsWith('.html'))&&!/^assets\/[a-z0-9_-]+\.(webp|mp4|webm)$/.test(file)&&localPage!=='404.html'&&!['style.css','app.js','cinema.css','cinema.js','charm.css','charm.js','robots.txt','sitemap.xml','404.html'].includes(file)){res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(path.join(root,'404.html')));}
 const full=path.join(root,file);if(!fs.existsSync(full)){res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(path.join(root,'404.html')));}
 const size=fs.statSync(full).size, headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':file.startsWith('assets/')?'public,max-age=604800':'no-cache','Accept-Ranges':'bytes','Content-Length':size};
 if(req.headers.range&&/\.(mp4|webm)$/.test(file)){const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);let start=m&&m[1]?Number(m[1]):0,end=m&&m[2]?Math.min(Number(m[2]),size-1):size-1;if(m&&!m[1]&&m[2]){start=Math.max(0,size-Number(m[2]));end=size-1}if(!m||(!m[1]&&!m[2])||start>=size||end<start){res.writeHead(416,{'Content-Range':`bytes */${size}`});return res.end()}res.writeHead(206,{...headers,'Content-Length':end-start+1,'Content-Range':`bytes ${start}-${end}/${size}`});if(req.method==='HEAD')return res.end();return fs.createReadStream(full,{start,end}).pipe(res)}
 res.writeHead(200,headers);if(req.method==='HEAD')return res.end();fs.createReadStream(full).pipe(res);
 }catch(e){console.error(e.message);if(!res.headersSent)json(res,500,{error:'Service temporairement indisponible.'});else res.end();}
}).listen(port,()=>console.log(`Casa Montana — port ${port}; réservation ${enabled?'activée':'désactivée'}`));
