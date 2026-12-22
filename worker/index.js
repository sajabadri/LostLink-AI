/* ASSETS_INSERT */
const out=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const bad=(error,status=400)=>out({error},status);
const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const uuid=/^[a-f0-9-]{36}$/i;
const phoneRegex=/^\+[1-9][0-9]{6,14}$/;
const categorySet=new Set(['Headphones','Water bottle','Keys','Wallet','Bag','Phone','Calculator','Laptop','Tablet','Charger / power bank','Glasses','Watch','Jewelry','Books / stationery','Student ID / cards','Documents','Cash','Clothing','Umbrella','USB / storage','Printed photo','Other']);
const locations=new Set(['Library','Science Building','IT Building','Dentistry Building','Engineering Building','Arts Building','Business Building','Deanship','Health Sciences Building','Cafeteria','Main Entrance','Student Center','Parking','Campus courtyard','Sports facilities','Other']);
const colors=new Set(['black','blue','green','brown','red','white','gray','pink','yellow','purple','other']);
const checks=new Set(['','brand','mark','place','contents']);
function item(r,user){return {id:r.id,title:r.title,category:r.category,color:r.color,location:r.location,date:r.date_found,desc:r.description,ownershipCheck:r.ownership_check,image:r.image_key?'/api/images/'+r.id:null,shared:true,isMine:!!user&&user===r.owner_id,createdAt:r.created_at}}
const cookieName='__Host-lostlink-device';
function sessionToken(req){return (req.headers.get('cookie')||'').match(/(?:^|;\s*)__Host-lostlink-device=([a-f0-9]{64})(?:;|$)/)?.[1]||''}
function newToken(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')}
async function deviceOwner(req){const t=sessionToken(req);return t?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t))),v=>v.toString(16).padStart(2,'0')).join(''):''}
async function api(req,env,path){
 const user=await deviceOwner(req);
 if(!['GET','HEAD'].includes(req.method)&&req.headers.get('origin')!==new URL(req.url).origin)return bad('Invalid request origin',403);
 if(!env.DB)return bad('Database unavailable',503);
 if(path==='/api/reports'&&req.method==='GET'){
  let rows=await env.DB.prepare("SELECT id, owner_id, title, category, color, location, date_found, description, ownership_check, image_key, created_at FROM reports WHERE status='active' ORDER BY created_at DESC LIMIT 300").all();
  return out({reports:rows.results.map(r=>item(r,user)),storage:'shared'});
 }
 if(path==='/api/reports'&&req.method==='POST'){
  if(!user)return bad('Sign in to publish a report',401);
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json')return bad('JSON required',415);
  if(Number(req.headers.get('content-length')||0)>1100000)return bad('Image too large',413);
  let raw=await req.text();if(raw.length>1100000)return bad('Image too large',413);
  let b;try{b=JSON.parse(raw)}catch{return bad('Invalid request')}
  if(!b||typeof b!=='object')return bad('Invalid report');
  let title=clean(b.title,120),cat=clean(b.category,60),color=clean(b.color,20),loc=clean(b.location,60),date=clean(b.date,10),desc=clean(b.desc,1000),phone=clean(b.phone,20),check=clean(b.ownershipCheck,25);
  if(!title||!categorySet.has(cat)||!colors.has(color)||!locations.has(loc)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date>new Date().toISOString().slice(0,10)||!phoneRegex.test(phone)||!checks.has(check)||b.consent!==true)return bad('Please check all required report fields and contact consent');
  const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM reports WHERE owner_id=? AND created_at>?').bind(user,Date.now()-86400000).first();
  if(Number(count?.n)>=15)return bad('Daily report limit reached',429);
  const id=crypto.randomUUID(),created=Date.now();let key=null;
  if(b.image){
   if(typeof b.image!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.image))return bad('Unsupported image format');
   let bytes;try{bytes=Uint8Array.from(atob(b.image.split(',')[1]),c=>c.charCodeAt(0))}catch{return bad('Invalid image')}
   if(bytes.length>800000||bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)return bad('Invalid or oversized image',413);
   key='reports/'+id+'.jpg';await env.DB.prepare('INSERT INTO photos (id,data) VALUES (?,?)').bind(key,bytes.buffer).run();
  }
  try{await env.DB.prepare('INSERT INTO reports (id,owner_id,title,category,color,location,date_found,description,phone,ownership_check,image_key,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,user,title,cat,color,loc,date,desc,phone,check,key,created).run()}catch(e){if(key)await env.DB.prepare('DELETE FROM photos WHERE id=?').bind(key).run();throw e}
  return out({report:item({id,owner_id:user,title,category:cat,color,location:loc,date_found:date,description:desc,ownership_check:check,image_key:key,created_at:created},user)},201)
 }
 let m=path.match(/^\/api\/(contact|images|reports)\/([a-f0-9-]{36})$/i);
 if(m&&uuid.test(m[2])){
  const id=m[2];
  if(m[1]==='contact'&&req.method==='GET'){if(!user)return bad('Sign in to contact the finder',401);let row=await env.DB.prepare("SELECT phone FROM reports WHERE id=? AND status='active'").bind(id).first();return row?out({phone:row.phone}):bad('Report unavailable',404)}
  if(m[1]==='images'&&req.method==='GET'){
   const row=await env.DB.prepare("SELECT image_key FROM reports WHERE id=? AND status='active'").bind(id).first();
   if(!row?.image_key)return new Response('Not found',{status:404});
   const object=await env.DB.prepare('SELECT data FROM photos WHERE id=?').bind(row.image_key).first();if(!object)return new Response('Not found',{status:404});return new Response(Uint8Array.from(object.data),{headers:{'content-type':'image/jpeg','cache-control':'private, max-age=300','x-content-type-options':'nosniff'}})
  }
  if(m[1]==='reports'&&req.method==='DELETE'){
   if(!user)return bad('Sign in to mark a report returned',401);
   const row=await env.DB.prepare("SELECT owner_id,image_key FROM reports WHERE id=? AND status='active'").bind(id).first();
   if(!row||row.owner_id!==user)return bad('Report unavailable',404);
   await env.DB.prepare("UPDATE reports SET status='returned',phone='',image_key=NULL WHERE id=? AND owner_id=?").bind(id,user).run();
   if(row.image_key)await env.DB.prepare('DELETE FROM photos WHERE id=?').bind(row.image_key).run();return out({returned:true})
  }
 }
 return bad('Not found',404)
}
export default{async fetch(req,env){
 const path=new URL(req.url).pathname;
 if(path.startsWith('/api/')){try{return await api(req,env,path)}catch(e){console.error('LostLink request failed',e.message);return bad('Unable to complete this request. Please try again.',500)}}
 let asset=ASSETS[path==='/'?'/index.html':path];if(!asset)return new Response('Not found',{status:404});
 const body=asset.binary?Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0)):asset.data;
 const headers=new Headers({'content-type':asset.type,'cache-control':path==='/'||path==='/index.html'?'no-store':'public, max-age=60','x-content-type-options':'nosniff','referrer-policy':'no-referrer'});
 if((path==='/'||path==='/index.html')&&!sessionToken(req))headers.set('set-cookie',cookieName+'='+newToken()+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000');
 return new Response(body,{headers})
}}
