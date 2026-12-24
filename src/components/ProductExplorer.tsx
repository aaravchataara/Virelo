import {useState} from 'react'
import {Link} from 'react-router-dom'
import {RotateCcw,ZoomIn,ZoomOut,RotateCw,MoveHorizontal} from 'lucide-react'
import {products,type Product} from '../data/products'
import {Scene} from './Scene'

const finishes=[
 {name:'Natural kraft',hex:'#b99b70'},
 {name:'Warm ivory',hex:'#d4c6a7'},
 {name:'Botanical sage',hex:'#a5b59b'},
 {name:'Clay rose',hex:'#c9a88c'},
 {name:'Forest green',hex:'#63816e'},
]
export function ProductExplorer({product:p}:{product:Product}){
 const [color,setColor]=useState(p.color),[zoom,setZoom]=useState(1),[turn,setTurn]=useState(0),[reset,setReset]=useState(0)
 const chosen=finishes.find(f=>f.hex===color)?.name??'Original'
 function resetView(){setZoom(1);setTurn(0);setReset(n=>n+1)}
 return <div className="pro-explorer">
  <div className="pro-stage">
   <div className="pro-stage-ring"/>
   <span className="pro-stage-label">VIRELO / 3D STUDIO</span>
   <Scene key={p.id+'-'+reset} product={p} color={color} zoom={zoom} rotation={turn}/>
   <span className="pro-drag"><MoveHorizontal size={15}/> Drag to rotate</span>
  </div>
  <div className="pro-controls">
   <div className="pro-control-row">
    <button className="chip" onClick={()=>setTurn(t=>t+Math.PI/4)}><RotateCw size={16}/> Rotate 45°</button>
    <button className="chip" aria-label="Zoom out" disabled={zoom<=.8} onClick={()=>setZoom(z=>Math.max(.8,Math.round((z-.1)*10)/10))}><ZoomOut size={17}/></button>
    <span className="pro-zoom">{Math.round(zoom*100)}%</span>
    <button className="chip" aria-label="Zoom in" disabled={zoom>=1.4} onClick={()=>setZoom(z=>Math.min(1.4,Math.round((z+.1)*10)/10))}><ZoomIn size={17}/></button>
    <button className="chip" onClick={resetView}><RotateCcw size={16}/> Reset view</button>
   </div>
   <div className="pro-finishes"><span className="eyebrow">Packaging colour</span><strong>{chosen}</strong></div>
   <div className="pro-swatches">{finishes.map(f=><button key={f.hex} className={'pro-swatch '+(color===f.hex?'on':'')} style={{background:f.hex}} aria-label={f.name} aria-pressed={color===f.hex} title={f.name} onClick={()=>setColor(f.hex)}/>)}</div>
   <p className="pro-hint">Preview colours are conceptual and may differ from available packaging.</p>
   <div className="pro-switch"><span className="eyebrow">Explore other products</span><div className="pro-control-row">{products.filter(x=>x.id!==p.id).map(x=><Link className="chip" key={x.id} to={'/product/'+x.id}>{x.name}</Link>)}</div></div>
  </div>
 </div>
}
