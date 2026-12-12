import React, {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {createClient} from '@supabase/supabase-js';
import {initial,normalizeContent} from './data.js';
import Portfolio from './Portfolio.jsx';
import Admin from './Admin.jsx';
import './style.css';
const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const db=url&&key?createClient(url,key):null;
function App(){
 const [content,setContent]=useState(db?null:initial),[error,setError]=useState('');
 const admin=location.pathname.replace(/\/$/,'')==='/admin';
 useEffect(()=>{if(admin){document.title='Portfolio Studio — Sarang Wani';const m=document.createElement('meta');m.name='robots';m.content='noindex, nofollow';document.head.append(m);return()=>m.remove();}},[admin]);
 async function load(){if(!db)return;const {data,error}=await db.from('portfolio').select('content,owner_id').eq('id',1).single();if(error){setError(error.message);return;}setError('');setContent(normalizeContent(data.content));return data;}
 useEffect(()=>{load();},[]);
 if(admin)return <Admin db={db} content={content} load={load} error={error}/>;
 if(error)return <main className="state"><h1>Portfolio temporarily unavailable</h1><button onClick={load}>Retry</button></main>;
 if(!content)return <main className="state" role="status">Loading portfolio…</main>;
 return <Portfolio data={content}/>;
}
createRoot(document.getElementById('root')).render(<App/>);
