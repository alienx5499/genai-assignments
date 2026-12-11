import React,{useState,useEffect} from "react";
import {api} from "../services/api.js";
export default function History({profile}){
  const [reviews,setReviews]=useState([]),[loading,setLoading]=useState(false),[error,setError]=useState("");
  useEffect(()=>{if(!profile)return;let live=true;setLoading(true);setError("");api(`/profiles/${profile._id}/reviews`).then(r=>live&&setReviews(r)).catch(e=>live&&setError(e.message)).finally(()=>live&&setLoading(false));return()=>{live=false;};},[profile?._id]);
  if(!profile)return <><h1>Feedback history</h1><p>Create or select a profile first.</p></>;
  return <><h1>Feedback history</h1><p>{profile.role} · {profile.experienceLevel}</p>{error&&<div role="alert" className="error">{error}</div>}{loading&&<p role="status">Loading…</p>}{!loading&&!error&&!reviews.length&&<p>No reviews saved yet.</p>}{reviews.map(r=><article className="panel" key={r._id}><span className="tag">{new Date(r.createdAt).toLocaleString()}</span><h2>{r.question}</h2><p className="notes"><strong>Your answer:</strong> {r.answer}</p><p className="notes">{r.feedback}</p></article>)}</>;
}
