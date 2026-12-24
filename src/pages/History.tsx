import {useState} from 'react'
import {Link} from 'react-router-dom'
import {getHistory,removeHistory} from '../services/history'
import {money,settings} from '../data/products'
export function History(){
 const [entries,setEntries]=useState(getHistory)
 const [notice,setNotice]=useState('')
 return <section className="section narrow"><span className="eyebrow">VIRELO / CUSTOMER SPACE</span><h1>My enquiries</h1><p>History on this browser only. A saved enquiry is not a confirmed order. WhatsApp messages must be sent separately.</p>{!entries.length&&<div className="summary"><h2>No enquiries yet</h2><p>Save an enquiry from checkout or the custom cup form to see it here.</p><Link className="primary" to="/shop">Explore shop</Link></div>}{entries.map(e=><article className="summary" key={e.reference} style={{marginBottom:'1rem'}}><span className="eyebrow">{e.kind} / {new Date(e.created).toLocaleDateString('en-IN')}</span><h2>{e.reference}</h2>{e.summary.map((line,i)=><p key={i}>{line}</p>)}{typeof e.subtotal==='number'&&<p><b>Product subtotal: {money(e.subtotal)}</b></p>}<p>Saved locally · not a live order status</p><div className="row wrap"><a className="primary" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent('Hello Virelo, I would like to follow up on enquiry '+e.reference+'.')}`}>Follow up on WhatsApp</a><button className="outline" onClick={()=>{if(confirm('Remove this entry from this device?')){if(removeHistory(e.reference)){setEntries(getHistory());setNotice('Removed from this device.')}else setNotice('Could not remove entry.')}}}>Remove locally</button></div></article>)}<p role="status">{notice}</p><Link className="text-link" to="/account">← My account</Link></section>
}
