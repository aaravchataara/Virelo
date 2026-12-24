import {useEffect,useState,type FormEvent} from 'react'
import {Link} from 'react-router-dom'
import {Scene} from '../components/Scene'
import {products,money,settings} from '../data/products'
import {read,write} from '../services/storage'
import {createEnquiry} from '../services/api'
import {addHistory} from '../services/history'

type Design={id:string;brand:string;product:string;colour:string;size:number;logo:string}
type Quote={reference:string;date:string;lines:string[];estimate:number}
const initial=():Design=>({id:'',brand:'Your brand',product:products[0]?.id||'',colour:'#c3d1a9',size:250,logo:''})
const getDesigns=()=>read<Design[]>('studio-designs',[])
function downloadPrint(){window.print()}
export function Studio(){
 const [d,setD]=useState<Design>(initial),[saved,setSaved]=useState<Design[]>(getDesigns)
 const [logo,setLogo]=useState<HTMLImageElement|null>(null)
 const [qty,setQty]=useState(500),[unit,setUnit]=useState(0),[setup,setSetup]=useState(0)
 const [status,setStatus]=useState(''),[quote,setQuote]=useState<Quote|null>(null),[busy,setBusy]=useState(false)
 const p=products.find(x=>x.id===d.product)||products[0]
 const discount=qty>=5000?15:qty>=1000?10:qty>=500?5:0
 const total=Math.round(qty*unit*(1-discount/100)+setup)
 const change=(patch:Partial<Design>)=>{setD(v=>({...v,...patch}));setQuote(null)}
 useEffect(()=>{let active=true;setLogo(null);if(d.logo){const img=new Image();img.onload=()=>{if(active)setLogo(img)};img.src=d.logo}return()=>{active=false}},[d.logo])
 function saveDesign(){
  const entry={...d,id:d.id||Date.now().toString(36)}
  const next=[entry,...saved.filter(x=>x.id!==entry.id)].slice(0,20)
  if(write('studio-designs',next)){setSaved(next);setD(entry);setStatus('Design saved on this device.')}else setStatus('Device storage is full.')
 }
 function upload(file?:File){
  if(!file){change({logo:''});return}
  if(!['image/png','image/jpeg'].includes(file.type)||file.size>1000000){setStatus('Choose a PNG or JPEG under 1 MB.');return}
  const reader=new FileReader();reader.onload=()=>{change({logo:String(reader.result)});setStatus('Logo loaded for preview and local saving.')};reader.readAsDataURL(file)
 }
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(unit<=0){setStatus('Enter an indicative unit price before saving an RFQ.');return}setBusy(true);setStatus('Saving enquiry…')
  const fields=Object.fromEntries(new FormData(e.currentTarget))
  try{
   const result=await createEnquiry('rfq',{data:{...fields,product:p.name,quantity:qty,brand:d.brand,size:d.size+' ml',colour:d.colour,estimate:total}})
   const lines=[`${p.name} · ${d.size} ml`,`${d.brand} · ${d.colour}`,`Quantity: ${qty}`,`Illustrative unit price: ${money(unit)}`,`Illustrative discount: ${discount}%`, `Setup estimate: ${money(setup)}`]
   const q={reference:result.reference,date:new Date().toLocaleDateString('en-IN'),lines,estimate:total}
   setQuote(q)
   const ok=addHistory({reference:result.reference,created:new Date().toISOString(),kind:'rfq',summary:lines,subtotal:total})
   setStatus('RFQ saved. '+(ok?'Added to local enquiry history.':'Local history unavailable.')+' Send it on WhatsApp to contact Virelo.')
  }catch(err){setStatus(err instanceof Error?err.message:'Unable to save RFQ.')}finally{setBusy(false)}
 }
 const wa=quote?`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(['Hello Virelo, I would like to request a quotation.',quote.reference,...quote.lines,'Please confirm pricing and availability.'].join('\n'))}`:''
 if(!p)return <section className="section"><h1>Catalogue unavailable</h1></section>
 return <section className="section studio"><span className="eyebrow">VIRELO / B2B WORKSPACE</span><h1>Packaging studio</h1><p>Build a visual concept and prepare a bulk quotation request. All previews and prices are illustrative.</p>
 <div className="split studio-grid"><div><div className="explorer"><Scene product={p} color={d.colour} brand={d.brand} logo={logo} ml={d.size}/></div><p>Drag to rotate. Size is a label specification, not a scale-accurate model.</p></div>
 <div className="form"><label>Product concept<select value={d.product} onChange={e=>{change({product:e.target.value});setUnit(0)}}>{products.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
 <label>Brand name<input maxLength={16} value={d.brand} onChange={e=>change({brand:e.target.value})}/></label>
 <label>Packaging colour<input type="color" value={d.colour} onChange={e=>change({colour:e.target.value})}/></label>
 <label>Label size<select value={d.size} onChange={e=>change({size:Number(e.target.value)})}><option value={250}>250 ml</option><option value={500}>500 ml</option></select></label>
 <label>Logo (PNG/JPEG, max 1 MB)<input type="file" accept="image/png,image/jpeg" onChange={e=>upload(e.target.files?.[0])}/></label>
 <button className="primary" onClick={saveDesign}>Save design on this device</button><button className="outline" onClick={()=>{change({logo:''});setStatus('Logo cleared.')}}>Clear logo</button></div></div>
 <h2>Saved designs</h2><div className="row wrap">{saved.length===0&&<p>No saved designs yet.</p>}{saved.map(x=><div className="summary" key={x.id}><b>{x.brand}</b><p>{x.size} ml</p><button className="chip" onClick={()=>{setD(x);setQuote(null);setStatus('Design loaded.')}}>Open</button> <button className="chip" onClick={()=>{const next=saved.filter(y=>y.id!==x.id);if(write('studio-designs',next)){setSaved(next);if(d.id===x.id)setD(v=>({...v,id:''}));setStatus('Design removed.')}else setStatus('Could not remove design.')}}>Remove</button></div>)}</div>
 <h2>Bulk estimate</h2><p>Enter your supplier's indicative unit cost and one-time setup fee. Example discount tiers below are assumptions, not a commercial offer.</p>
 <div className="form summary"><label>Quantity<input type="number" min="1" max="1000000" value={qty} onChange={e=>{setQty(Math.max(1,Math.min(1000000,Math.floor(Number(e.target.value)))));setQuote(null)}}/></label>
 <label>Unit price (₹)<input type="number" min=".01" step=".01" required value={unit} onChange={e=>{setUnit(Math.max(0,Number(e.target.value)));setQuote(null)}}/></label>
 <label>One-time branding cost (₹)<input type="number" min="0" step=".01" value={setup} onChange={e=>{setSetup(Math.max(0,Number(e.target.value)));setQuote(null)}}/></label>
 <p>Illustrative tier: {discount}% off unit cost (500+: 5%, 1,000+: 10%, 5,000+: 15%).</p><h3>Estimated total: {money(total)}</h3><p>Excludes taxes and shipping. Supplier approval required.</p></div>
 <h2>Request a quotation</h2><form className="form" onSubmit={submit}>{[['business','Company name','text'],['contact','Contact person','text'],['email','Email','email'],['phone','Phone','tel']].map(([name,label,type])=><label key={name}>{label}<input name={name} type={type} required maxLength={200}/></label>)}<label>Printing and other requirements<textarea name="notes" maxLength={1000}/></label><p>Contact details and specifications are saved to the Virelo server. Logo files stay on this device; share your artwork separately.</p><button className="primary" disabled={busy}>{busy?'Saving…':'Save RFQ'}</button></form>
 <p role="status">{status}</p>{quote&&<div className="quote-print summary"><span className="eyebrow">VIRELO / ESTIMATE</span><h2>Quotation request estimate</h2><p>{quote.reference} · {quote.date}</p>{quote.lines.map((l,i)=><p key={i}>{l}</p>)}<h3>{money(quote.estimate)}</h3><p>Indicative only. Taxes, shipping, artwork and availability subject to confirmation.</p><div className="row wrap no-print"><button className="primary" onClick={downloadPrint}>Print / Save as PDF</button><a className="outline" href={wa} target="_blank" rel="noopener noreferrer">Send via WhatsApp</a></div></div>}
 <p><Link className="text-link" to="/catalogue">View product catalogue →</Link></p></section>
}
export function Catalogue(){return <section className="section catalogue"><span className="eyebrow">VIRELO / COLLECTION</span><h1>Packaging catalogue</h1><p>Concept specifications. Final materials, availability and pricing require confirmation.</p><button className="primary no-print" onClick={downloadPrint}>Print / Save catalogue as PDF</button><div className="products">{products.map(p=><article className="summary" key={p.id}><span className="eyebrow">{p.category}</span><h2>{p.name}</h2><p>{p.description}</p><p>Concept sizes: 250 ml / 500 ml</p><p>Paper-based bottle concept · private-label options</p><p>Sample price from {money(p.price)}</p><Link className="text-link no-print" to="/studio">Open studio →</Link></article>)}</div><article className="summary"><h2>Edible cups</h2><p>Hot and cold cup concepts, made to order. Ingredients, allergens, capacity and temperature limits require supplier confirmation.</p><Link className="text-link no-print" to="/custom">Request samples or custom order →</Link></article></section>}
