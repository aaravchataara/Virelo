export async function createEnquiry(kind:'cart'|'custom'|'contact'|'rfq',payload:Record<string,unknown>):Promise<{reference:string;data:Record<string,unknown>}> {
 const r=await fetch('/api/enquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,...payload})})
 const result=await r.json();if(!r.ok)throw Error(result.error||'Unable to save enquiry');return result
}
