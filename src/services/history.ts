import {read,write} from './storage'
export type HistoryEntry={reference:string;created:string;kind:'cart'|'custom'|'contact'|'rfq';summary:string[];subtotal?:number}
export function getHistory():HistoryEntry[]{const a=read<unknown>('enquiry-history',[]);return Array.isArray(a)?a.filter(x=>x&&typeof x.reference==='string'&&Array.isArray(x.summary)):[]}
export function addHistory(entry:HistoryEntry){return write('enquiry-history',[entry,...getHistory().filter(x=>x.reference!==entry.reference)].slice(0,50))}
export function removeHistory(reference:string){return write('enquiry-history',getHistory().filter(x=>x.reference!==reference))}
