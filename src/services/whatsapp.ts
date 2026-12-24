import {products,money,unitPrice,settings,type CartItem} from '../data/products'
// International number, digits only. Change settings.whatsapp to update the destination.
export function cartEnquiryUrl(cart:CartItem[],total:number,reference?:string):string {
 const lines=cart.map(x=>`${products.find(p=>p.id===x.id)?.name ?? x.id} · ${x.ml} ml × ${x.qty} — ${money(unitPrice(x.id,x.ml)*x.qty)}`)
 const message=['Hello Virelo! I would like to enquire about this order:',...(reference?['Reference: '+reference]:[]),...lines,`Product subtotal: ${money(total)}`,'Please confirm availability, shipping and final price.'].join('\n')
 return `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(message)}`
}
