import React,{useState,useEffect} from "react";
import {api} from "./services/api.js";
import Profiles from "./pages/Profiles.jsx";
import Practice from "./pages/Practice.jsx";
import History from "./pages/History.jsx";
export default function App(){
 const [page,setPage]=useState("Profiles"),[profiles,setProfiles]=useState([]),[selectedId,setSelectedId]=useState(""),[error,setError]=useState(""),[loading,setLoading]=useState(true);
 async function load(){setLoading(true);try{const list=await api("/profiles");setProfiles(list);setSelectedId(id=>id||list[0]?._id||"");setError("");}catch(e){setError(e.message);}finally{setLoading(false);}}
 useEffect(()=>{load();},[]);
 const selected=profiles.find(p=>p._id===selectedId);
 return <div className="layout"><aside><div className="brand">Interview prep</div><small>Practice workspace</small><nav>{["Profiles","Practice","History"].map(p=><button key={p} className={page===p?"active":""} onClick={()=>setPage(p)}>{p}</button>)}</nav><label className="side">Active profile<select value={selectedId} onChange={e=>setSelectedId(e.target.value)}>{profiles.map(p=><option key={p._id} value={p._id}>{p.role} ({p.experienceLevel})</option>)}</select></label></aside><main>{error&&<div role="alert" className="error">{error} <button className="secondary" onClick={load}>Retry</button></div>}{loading&&<p role="status">Loading…</p>}{page==="Profiles"&&<Profiles profiles={profiles} onCreated={async p=>{await load();setSelectedId(p._id);}}/>}{page==="Practice"&&<Practice profile={selected}/>}{page==="History"&&<History profile={selected}/>}</main></div>;
}
