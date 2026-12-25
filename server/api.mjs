import { DatabaseSync } from 'node:sqlite'
import { readFileSync, mkdirSync, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve, extname, sep } from 'node:path'
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
const root=dirname(fileURLToPath(import.meta.url))
const dataDir=process.env.VIRELO_DATA_DIR||join(root,'data')
mkdirSync(dataDir,{recursive:true})
const db=new DatabaseSync(join(dataDir,'virelo.sqlite'))
const production=process.argv.includes('--production')
const dist=resolve(root,'../dist')
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2'}
db.exec(`CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS enquiries (reference TEXT PRIMARY KEY, created TEXT NOT NULL, kind TEXT NOT NULL, status TEXT NOT NULL, data TEXT NOT NULL);`)
const seed=JSON.parse(readFileSync(join(root,'products.json'),'utf8'))
const insert=db.prepare('INSERT OR IGNORE INTO products (id,data) VALUES (?,?)')
for(const p of seed) insert.run(p.id,JSON.stringify(p))
const list=()=>db.prepare('SELECT data FROM products ORDER BY rowid').all().map(r=>JSON.parse(r.data)).filter(p=>p.active!==false)
const send=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
const save=db.prepare('INSERT INTO enquiries VALUES (?,?,?,?,?)')
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname
 try{
 if(req.method==='GET'&&path==='/api/products')return send(res,200,list())
 if(path==='/api/business/inventory'){
  const token=process.env.VIRELO_ADMIN_TOKEN
  if(!token)return send(res,503,{error:'Owner dashboard not configured'})
  if(req.headers.authorization!==`Bearer ${token}`)return send(res,401,{error:'Owner access required'})
  if(req.method==='GET')return send(res,200,db.prepare('SELECT data FROM products ORDER BY rowid').all().map(r=>JSON.parse(r.data)))
  if(req.method==='POST'){
   let body='';for await(const chunk of req){body+=chunk;if(body.length>2000)return send(res,413,{error:'Too large'})}
   let v;try{v=JSON.parse(body)}catch{return send(res,400,{error:'Invalid JSON'})}
   if(!v||typeof v.id!=='string'||!Number.isInteger(v.stock)||v.stock<0||v.stock>1000000||typeof v.price!=='number'||!Number.isFinite(v.price)||v.price<0||v.price>10000000||typeof v.active!=='boolean')return send(res,400,{error:'Invalid inventory values'})
   const row=db.prepare('SELECT data FROM products WHERE id=?').get(v.id);if(!row)return send(res,404,{error:'Product not found'})
   const p={...JSON.parse(row.data),stock:v.stock,price:v.price,active:v.active}
   db.prepare('UPDATE products SET data=? WHERE id=?').run(JSON.stringify(p),v.id);return send(res,200,p)
  }
  return send(res,405,{error:'Method not allowed'})
 }
 if(path==='/api/business/leads' || path.startsWith('/api/business/leads/')){
  const token=process.env.VIRELO_ADMIN_TOKEN
  if(!token)return send(res,503,{error:'Lead dashboard not configured'})
  if(req.headers.authorization!==`Bearer ${token}`)return send(res,401,{error:'Admin access required'})
  if(req.method==='GET'&&path==='/api/business/leads'){
   const rows=db.prepare('SELECT reference,created,kind,status,data FROM enquiries ORDER BY created DESC LIMIT 500').all().map(r=>({...r,data:JSON.parse(r.data)}))
   return send(res,200,rows)
  }
  if(req.method==='POST'&&path.startsWith('/api/business/leads/')){
   const ref=path.split('/').pop();let body='';for await(const chunk of req){body+=chunk;if(body.length>1000)return send(res,413,{error:'Too large'})}
   let value;try{value=JSON.parse(body).status}catch{return send(res,400,{error:'Invalid status'})}
   if(!['new','contacted','quoted','closed'].includes(value))return send(res,400,{error:'Invalid status'})
   const result=db.prepare('UPDATE enquiries SET status=? WHERE reference=?').run(value,ref)
   return send(res,result.changes?200:404,{status:value})
  }
  return send(res,404,{error:'Not found'})
 }
 if(req.method==='GET'&&path==='/api/health')return send(res,200,{status:'online'})
 if(req.method==='POST'&&path==='/api/enquiries'){
  let body='';for await(const chunk of req){body+=chunk;if(body.length>16000)return send(res,413,{error:'Enquiry too large'})}
  let input;try{input=JSON.parse(body)}catch{return send(res,400,{error:'Invalid JSON'})}
  if(!input||typeof input!=='object')return send(res,400,{error:'Invalid enquiry'})
  const kind=input.kind;let data
  if(kind==='cart'){
   if(!Array.isArray(input.items)||!input.items.length||input.items.length>30)return send(res,400,{error:'Invalid cart'})
   const catalog=list(), used=new Map(), items=[]
   for(const x of input.items){const p=catalog.find(p=>p.id===x?.id);if(!p||![250,500].includes(x.ml)||!Number.isInteger(x.qty)||x.qty<1||x.qty>99)return send(res,400,{error:'Invalid cart item'});const n=(used.get(p.id)||0)+x.qty;used.set(p.id,n);if(n>(p.stock??0))return send(res,409,{error:'Stock changed. Update your cart.'});items.push({id:p.id,name:p.name,ml:x.ml,qty:x.qty,unitPrice:p.price+(x.ml===500?150:0)})}
   data={items,subtotal:items.reduce((n,x)=>n+x.unitPrice*x.qty,0)}
  }else if(kind==='custom'||kind==='contact'||kind==='rfq'){
   const allowed=kind==='rfq'?['business','contact','email','phone','product','quantity','notes','brand','size','colour','estimate']:kind==='custom'?['business','contact','email','phone','date','notes','type','size','flavour','qty','brand']:['business','contact','email','phone','quantity','product','notes'];data={}
   for(const k of allowed){const v=input.data?.[k];if(typeof v==='string'||typeof v==='number')data[k]=String(v).slice(0,1000)}
   if(!data.business||!data.contact||!data.email||!data.phone)return send(res,400,{error:'Missing contact details'})
  }else return send(res,400,{error:'Unknown enquiry type'})
  const reference='VIR-'+randomUUID().slice(0,8).toUpperCase();save.run(reference,new Date().toISOString(),kind,'new',JSON.stringify(data));return send(res,201,{reference,data})
 }
 if(production&&req.method==='GET'&&!path.startsWith('/api/')){
  let file=resolve(dist,'.'+decodeURIComponent(path))
  if(file!==dist&&!file.startsWith(dist+sep))return send(res,404,{error:'Not found'})
  if(!existsSync(file)||!statSync(file).isFile())file=join(dist,'index.html')
  if(!existsSync(file))return send(res,503,{error:'Build the storefront first'})
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});return res.end(readFileSync(file))
 }
 return send(res,404,{error:'Not found'})
 }catch(e){console.error(e);if(!res.headersSent)send(res,500,{error:'Unable to process enquiry'})}
})
server.listen(Number(production?(process.env.PORT||3000):(process.env.API_PORT||3001)),production?'0.0.0.0':'127.0.0.1',()=>console.log(production?'Virelo production server ready':'Virelo API ready'))
