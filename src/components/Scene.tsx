import {Suspense,useEffect,useMemo,useRef} from 'react'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {ContactShadows,OrbitControls} from '@react-three/drei'
import * as THREE from 'three'
import {products,type Product} from '../data/products'
function labelTexture(p:Product,brand?:string,logo?:HTMLImageElement|null,ml=250){
 const c=document.createElement('canvas');c.width=512;c.height=640;const g=c.getContext('2d')!;
 g.fillStyle=p.accent;g.textAlign='center';g.font='bold 74px Georgia';g.fillText((brand||'VIRELO').slice(0,16),256,180,470);
 g.strokeStyle=p.accent;g.lineWidth=3;g.beginPath();g.moveTo(235,105);g.quadraticCurveTo(220,60,278,45);g.quadraticCurveTo(290,95,235,105);g.stroke();g.beginPath();g.moveTo(235,105);g.lineTo(268,62);g.stroke();
 g.fillRect(190,215,132,2);g.font='32px Georgia';g.fillText(p.name,256,290);g.font='17px Arial';g.fillText('PERSONAL CARE',256,345);g.font='20px Arial';g.fillText(ml+' ml',256,550); if(logo){g.clearRect(140,20,232,105);g.drawImage(logo,160,20,192,100)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t
}
function grain(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;g.fillStyle='#d2d2d2';g.fillRect(0,0,256,256);let seed=37;for(let i=0;i<14000;i++){seed=(seed*16807)%2147483647;const x=seed%256;seed=(seed*16807)%2147483647;const y=seed%256;g.fillStyle=i%2?'#bbbbbb':'#e5e5e5';g.fillRect(x,y,1,2)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t}
function Bottle({p,color,brand,logo,ml=250}:{p:Product;color?:string;brand?:string;logo?:HTMLImageElement|null;ml?:number}){
 const texture=useMemo(()=>labelTexture(p,brand,logo,ml),[p,brand,logo,ml]);const bump=useMemo(grain,[]);
 const profile=useMemo(()=>[[0,0],[.42,0],[.52,.04],[.56,.13],[.57,.3],[.57,1.65],[.55,1.82],[.49,1.96],[.32,2.12],[.24,2.2],[.24,2.36],[0,2.36]].map(([x,y])=>new THREE.Vector2(x,y)),[]);
 return <group><mesh castShadow><latheGeometry args={[profile,64]}/><meshStandardMaterial color={color||p.color} roughness={.85} bumpMap={bump} bumpScale={.012}/></mesh>
 <mesh position={[0,2.38,0]}><cylinderGeometry args={[.27,.27,.22,48]}/><meshStandardMaterial color="#263c32" roughness={.42}/></mesh>
 <mesh position={[0,2.51,0]}><cylinderGeometry args={[.29,.29,.06,48]}/><meshStandardMaterial color="#1a3028" roughness={.38}/></mesh>
 <mesh position={[0,1.04,.574]}><planeGeometry args={[.78,1.12]}/><meshBasicMaterial map={texture} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-1}/></mesh></group>
}
function waffle(){
 const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d')!;
 g.fillStyle='#b9793d';g.fillRect(0,0,512,256);
 for(let x=-256;x<800;x+=32){
  for(const sign of [-1,1]){
   g.beginPath();g.moveTo(x,0);g.lineTo(x+sign*128,256);g.strokeStyle='#945b2e';g.lineWidth=8;g.stroke();
   g.beginPath();g.moveTo(x+2,0);g.lineTo(x+2+sign*128,256);g.strokeStyle='#e7b879';g.lineWidth=4;g.stroke();
  }
 }
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t
}
function Cup(){
 const tex=useMemo(waffle,[]);
 const pts=useMemo(()=>[[0,0],[.32,0],[.34,.06],[.47,1.03],[.48,1.08],[.42,1.08]].map(([x,y])=>new THREE.Vector2(x,y)),[]);
 const inner=useMemo(()=>[[.42,1.08],[.41,1.01],[.29,.13],[0,.13]].map(([x,y])=>new THREE.Vector2(x,y)),[]);
 return <group><mesh><latheGeometry args={[pts,64]}/><meshStandardMaterial map={tex} bumpMap={tex} bumpScale={.025} roughness={.88} side={THREE.DoubleSide}/></mesh><mesh><latheGeometry args={[inner,64]}/><meshStandardMaterial color="#633d2b" roughness={.58} side={THREE.DoubleSide}/></mesh></group>
}
function CameraAim({hero,zoom}:{hero:boolean;zoom:number}){
 const {camera}=useThree();
 useEffect(()=>{camera.position.set(0,hero?2.15:1.7,(hero?6.2:5.3)/zoom);camera.lookAt(0,hero?1.2:1.25,0);camera.updateProjectionMatrix()},[camera,hero,zoom]);
 return null
}
function HeroObjects(){const ref=useRef<THREE.Group>(null);useFrame(({clock,pointer})=>{if(ref.current){ref.current.rotation.y=THREE.MathUtils.lerp(ref.current.rotation.y,pointer.x*.18,.04);ref.current.position.y=Math.sin(clock.elapsedTime*1.3)*.035}});return <group ref={ref}><group position={[-.36,0,0]} rotation={[0,-.12,-.06]}><Bottle p={products[0]}/></group><group position={[.65,0,.48]} rotation={[0,.15,.08]}><Cup/></group></group>}
export function Scene({hero=false,product=products[0],color,cup=false,rotation=0,zoom=1,staticView=false,brand,logo,ml}:{hero?:boolean;product?:Product;color?:string;cup?:boolean;rotation?:number;zoom?:number;staticView?:boolean;brand?:string;logo?:HTMLImageElement|null;ml?:number}){
 return <div className={'scene '+(hero?'hero-scene':'')} aria-label={hero?'Interactive Virelo product concept':'Interactive product model'}><Canvas dpr={[1,1.5]} camera={{position:hero?[0,2.2,5.5]:[0,1.8,5.3/zoom],fov:hero?39:36}} gl={{alpha:true,antialias:true}}><CameraAim hero={hero} zoom={zoom}/><ambientLight intensity={0.95}/><directionalLight position={[3,6,4]} intensity={2.1}/><directionalLight position={[-4,2,-2]} intensity={1.2} color="#fff1d6"/><Suspense fallback={null}>{hero?<HeroObjects/>:<group rotation={[0,rotation,0]}>{cup?<Cup/>:<Bottle p={product} color={color} brand={brand} logo={logo} ml={ml}/>}</group>}<ContactShadows position={[0,-.03,0]} opacity={.35} scale={6} blur={2.8} far={3}/></Suspense>{!staticView&&<OrbitControls enablePan={false} enableZoom={false} enableRotate={true} target={[0,hero?1.15:1.15,0]} minPolarAngle={.8} maxPolarAngle={1.65}/>}</Canvas></div>
}
