import React, {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createClient} from '@supabase/supabase-js';
import {initial,normalizeContent} from './data.js';
import {safeUrl,publicKeyAllowed} from './security.js';
import Portfolio from './Portfolio.jsx';
import Admin from './Admin.jsx';
import './style.css';
const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
let db=null;
if (safeUrl(url) && publicKeyAllowed(key)) {
  try { db=createClient(url,key); } catch { /* Public fallback remains available. */ }
}
function App(){
 const [content,setContent]=useState(db?null:initial),[error,setError]=useState('');
 const admin=location.pathname.replace(/\/$/,'')==='/admin';
 useEffect(()=>{if(admin){document.title='Portfolio Studio — Sarang Wani';const m=document.createElement('meta');m.name='robots';m.content='noindex, nofollow';document.head.append(m);return()=>m.remove();}},[admin]);
 async function load(){
   if(!db)return null;
   const controller=new AbortController();
   const timeout=setTimeout(()=>controller.abort(),8000);
   try {
     const {data,error}=await db.from('portfolio').select('content,owner_id').eq('id',1).abortSignal(controller.signal).single();
     if(error || !data || !data.content || typeof data.content !== 'object' || Array.isArray(data.content)) throw Error('Portfolio data unavailable');
     const normalized=normalizeContent(data.content);
     if(!normalized.profile.name?.trim()) throw Error('Invalid portfolio profile');
     setError('');setContent(normalized);return data;
   } catch {
     setError('Could not load published content. Check your connection and Supabase configuration.');
     setContent(previous=>previous||initial);return null;
   } finally {clearTimeout(timeout);}
 }
 useEffect(()=>{if(!admin)load();},[admin]);
 if(admin)return <Admin db={db} content={content} load={load} error={error}/>;
 if(!content)return <main className="state" role="status">Loading portfolio…</main>;
 return <Portfolio data={content}/>;
}
createRoot(document.getElementById('root')).render(<App/>);
