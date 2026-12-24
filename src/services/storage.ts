export function read<T>(key:string,fallback:T):T {try {const raw=localStorage.getItem('virelo:'+key);return raw?JSON.parse(raw) as T:fallback} catch{return fallback}}
export function write(key:string,value:unknown):boolean {try{localStorage.setItem('virelo:'+key,JSON.stringify(value));return true}catch{return false}}
export function remove(key:string){try{localStorage.removeItem('virelo:'+key)}catch{/* unavailable */}}
// Replace these local demo adapters with authenticated server endpoints before launch.
export type Enquiry = {id:string; created:string; data:Record<string,unknown>}
export function getEnquiries():Enquiry[] {
 const list=read<Enquiry[]>('enquiries',[])
 return Array.isArray(list)?list:[]
}
export function saveEnquiry(data:Record<string,unknown>){
 const entry:Enquiry={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),created:new Date().toISOString(),data}
 return write('enquiries',[entry,...getEnquiries()].slice(0,50))
}
export function deleteEnquiry(id:string){return write('enquiries',getEnquiries().filter(e=>e.id!==id))}

export function saveDemoOrder(data:unknown){return write('demo-order',data)}
