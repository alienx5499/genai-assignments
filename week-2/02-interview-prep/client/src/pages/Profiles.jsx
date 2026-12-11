import React,{useState} from "react";
import {api} from "../services/api.js";
const empty={role:"",experienceLevel:"Beginner",topics:""};
export default function Profiles({profiles,onCreated}){
  const [form,setForm]=useState(empty),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  async function submit(e){e.preventDefault();setBusy(true);setError("");try{const p=await api("/profiles","POST",{...form,topics:form.topics.split(",").map(t=>t.trim()).filter(Boolean)});setForm(empty);await onCreated(p);}catch(err){setError(err.message);}finally{setBusy(false);}}
  return <><h1>Interview profiles</h1><section className="panel"><h2>New profile</h2><form onSubmit={submit}><div className="formgrid"><label>Role<input required maxLength="100" value={form.role} onChange={e=>set("role",e.target.value)}/></label><label>Experience level<select value={form.experienceLevel} onChange={e=>set("experienceLevel",e.target.value)}>{["Beginner","Intermediate","Advanced"].map(x=><option key={x}>{x}</option>)}</select></label><label>Topics (comma separated)<input required value={form.topics} onChange={e=>set("topics",e.target.value)}/></label></div>{error&&<div role="alert" className="error">{error}</div>}<button disabled={busy}>{busy?"Saving…":"Create profile"}</button></form></section><div className="cards">{profiles.map(p=><article key={p._id}><span className="tag">{p.experienceLevel}</span><h2>{p.role}</h2><p>{p.topics.join(", ")}</p></article>)}</div>{!profiles.length&&<p>No profiles yet.</p>}</>;
}
