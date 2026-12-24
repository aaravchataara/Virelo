import {read,write,remove} from './storage'
import type {CartItem} from '../data/products'
export type Profile={name:string;email:string;phone:string;address:string;city:string;state:string;pin:string}
export type DemoOrder={id:string;created:string;cart:CartItem[];total:number}
export const emptyProfile:Profile={name:'',email:'',phone:'',address:'',city:'',state:'',pin:''}
export function getProfile():Profile{return {...emptyProfile,...read<Partial<Profile>>('profile',{})}}
export function getOrders():DemoOrder[]{const data=read<unknown>('orders',[]);return Array.isArray(data)?data:[]}
export function saveProfile(p:Profile){return write('profile',p)}
export function deleteProfile(){remove('profile')}
export function recordOrder(cart:CartItem[],total:number):boolean{
 const order:DemoOrder={id:'VR-'+Date.now().toString(36).toUpperCase(),created:new Date().toISOString(),cart:cart.map(x=>({...x})),total};
 return write('orders',[order,...getOrders()].slice(0,50))
}
