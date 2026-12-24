import {createContext,useContext,useEffect,useState,type ReactNode} from 'react'
import {products,sizes,unitPrice,type CartItem} from '../data/products'
import {read,write} from '../services/storage'
type Store={cart:CartItem[];open:boolean;setOpen:(v:boolean)=>void;add:(id:string,ml:number,qty:number)=>void;change:(id:string,ml:number,qty:number)=>void;clear:()=>void;total:number;count:number;quick:string|null;setQuick:(v:string|null)=>void;search:boolean;setSearch:(v:boolean)=>void}
const Context=createContext<Store|null>(null)
export function StoreProvider({children}:{children:ReactNode}){
 const [cart,setCart]=useState<CartItem[]>(()=>{const a=read<unknown>('cart',[]);return Array.isArray(a)?a.filter((x):x is CartItem=>!!x&&products.some(p=>p.id===x.id)&&sizes.some(s=>s.ml===x.ml)&&Number.isInteger(x.qty)&&x.qty>0&&x.qty<=99):[]})
 const [open,setOpen]=useState(false),[quick,setQuick]=useState<string|null>(null),[search,setSearch]=useState(false)
 useEffect(()=>{write('cart',cart)},[cart])
 const add=(id:string,ml:number,qty:number)=>{
  const p=products.find(p=>p.id===id&&p.active!==false)
  if(!p||!sizes.some(s=>s.ml===ml))return
  setCart(old=>{
   const used=old.filter(x=>x.id===id).reduce((n,x)=>n+x.qty,0)
   const amount=Math.min(Math.max(0,(p.stock??0)-used),Math.max(1,Math.floor(qty)))
   if(!amount)return old
   const found=old.find(x=>x.id===id&&x.ml===ml)
   return found?old.map(x=>x===found?{...x,qty:Math.min(99,x.qty+amount)}:x):[...old,{id,ml,qty:Math.min(99,amount)}]
  });setQuick(null);setOpen(true)
 }
 const change=(id:string,ml:number,qty:number)=>setCart(old=>{
  const p=products.find(p=>p.id===id&&p.active!==false)
  const used=old.filter(x=>x.id===id&&x.ml!==ml).reduce((n,x)=>n+x.qty,0)
  const limit=Math.max(0,(p?.stock??0)-used)
  const next=Math.min(99,limit,Math.floor(qty))
  return old.flatMap(x=>x.id===id&&x.ml===ml?(next<=0?[]:[{...x,qty:next}]):[x])
 })
 return <Context.Provider value={{cart,open,setOpen,add,change,clear:()=>setCart([]),total:cart.reduce((a,x)=>a+unitPrice(x.id,x.ml)*x.qty,0),count:cart.reduce((a,x)=>a+x.qty,0),quick,setQuick,search,setSearch}}>{children}</Context.Provider>
}
export function useStore(){const s=useContext(Context);if(!s)throw Error('StoreProvider required');return s}
