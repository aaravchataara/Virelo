import {Business, Leads, Compare} from './pages/BusinessEdition'
import React,{useEffect} from 'react'
import ReactDOM from 'react-dom/client'
import {BrowserRouter,Routes,Route,useLocation} from 'react-router-dom'
import {StoreProvider} from './components/Store'
import {Header,Footer,GlobalOverlays} from './components/UI'
import {Home,Shop,ProductPage,Cups,Custom,Contact,Checkout,Confirmation,Story,Sustainability,Info,NotFound} from './pages/Pages'
import {Account} from './pages/Account'
import {Studio,Catalogue} from './pages/Studio'
import {History} from './pages/History'
import './styles/main.css'
import {loadProducts} from './data/products'
function Scroll(){const {pathname}=useLocation();useEffect(()=>{window.scrollTo(0,0)},[pathname]);return null}
function App(){return <BrowserRouter><StoreProvider><Scroll/><Header/><main><Routes><Route path="/" element={<Home/>}/><Route path="/business" element={<Business/>}/><Route path="/business/compare" element={<Compare/>}/><Route path="/business/leads" element={<Leads/>}/><Route path="/studio" element={<Studio/>}/><Route path="/catalogue" element={<Catalogue/>}/><Route path="/account" element={<Account/>}/><Route path="/enquiries" element={<History/>}/><Route path="/shop" element={<Shop/>}/><Route path="/product/:id" element={<ProductPage/>}/><Route path="/cups" element={<Cups/>}/><Route path="/custom" element={<Custom/>}/><Route path="/story" element={<Story/>}/><Route path="/sustainability" element={<Sustainability/>}/><Route path="/contact" element={<Contact/>}/><Route path="/checkout" element={<Checkout/>}/><Route path="/confirmation" element={<Confirmation/>}/><Route path="/info/:name" element={<Info/>}/><Route path="*" element={<NotFound/>}/></Routes></main><Footer/><GlobalOverlays/></StoreProvider></BrowserRouter>}
const root=ReactDOM.createRoot(document.getElementById('root')!)
loadProducts().then(()=>root.render(<React.StrictMode><App/></React.StrictMode>)).catch(()=>root.render(<section className="section"><h1>Catalogue unavailable</h1><p>Start the Virelo API and refresh this page.</p><button className="primary" onClick={()=>location.reload()}>Retry</button></section>))
