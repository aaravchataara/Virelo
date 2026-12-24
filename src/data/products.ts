export type Product = {id:string; name:string; category:string; description:string; price:number; color:string; accent:string; notes:string; stock?:number; active?:boolean}
// Loaded from the shared API before the storefront mounts.
export const products:Product[] = []
export async function loadProducts(){
 const r=await fetch('/api/products');if(!r.ok)throw Error('Catalogue unavailable');const data=await r.json();if(!Array.isArray(data))throw Error('Invalid catalogue');products.splice(0,products.length,...data)
}
export const sizes=[{ml:250,extra:0},{ml:500,extra:150}]
export const money=(n:number)=>'₹'+n.toLocaleString('en-IN')
export const settings={email:'',instagram:'',whatsapp:'917011403027',shipping:0,leadTime:'To be confirmed by the manufacturing partner'}
export type CartItem={id:string;ml:number;qty:number}
export const unitPrice=(id:string,ml:number)=>(products.find(p=>p.id===id)?.price??0)+(sizes.find(s=>s.ml===ml)?.extra??0)
