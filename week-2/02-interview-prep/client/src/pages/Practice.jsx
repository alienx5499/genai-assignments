import React,{useState} from "react";
import {api} from "../services/api.js";
export default function Practice({profile}){
  const [count,setCount]=useState(5),[set,setSet]=useState(null),[question,setQuestion]=useState(""),[answer,setAnswer]=useState(""),[rubric,setRubric]=useState("conceptual"),[feedback,setFeedback]=useState(null),[busy,setBusy]=useState(""),[error,setError]=useState("");
  if(!profile)return <><h1>Practice</h1><p>Create or select a profile first.</p></>;
  async function call(kind,path,body,done){if(busy)return;setBusy(kind);setError("");try{done(await api(path,"POST",body));}catch(e){setError(e.message);}finally{setBusy("");}}
  const generate=()=>call("generate","/practice/generate",{profileId:profile._id,questionCount:Number(count)},s=>{setSet(s);setFeedback(null);});
  const review=e=>{e.preventDefault();call("review","/practice/review",{profileId:profile._id,question,answer,rubric},setFeedback);};
  const lines=set?set.questionsText.split("\n").filter(l=>l.trim()):[];
  return <><h1>Practice</h1><p>{profile.role} · {profile.experienceLevel} · {profile.topics.join(", ")}</p>{error&&<div role="alert" className="error">{error}</div>}
  <section className="panel"><h2>Question set</h2><label>Number of questions (1 to 10)<input type="number" min="1" max="10" value={count} onChange={e=>setCount(e.target.value)}/></label><button disabled={!!busy} onClick={generate}>{busy==="generate"?"Generating…":"Generate questions"}</button>{lines.map((l,i)=><div className="line" key={i}><span>{l}</span><button className="secondary" onClick={()=>setQuestion(l.replace(/^\s*\d+[.)]\s*/,""))}>Answer this</button></div>)}</section>
  <section className="panel"><h2>Your answer</h2><form onSubmit={review}><label>Question<input required maxLength="500" value={question} onChange={e=>setQuestion(e.target.value)}/></label><label>Answer<textarea required maxLength="4000" value={answer} onChange={e=>setAnswer(e.target.value)}/></label><label>Rubric<select value={rubric} onChange={e=>setRubric(e.target.value)}><option value="conceptual">Conceptual interview</option><option value="coding">Coding interview</option></select></label><button disabled={!!busy}>{busy==="review"?"Evaluating…":"Get feedback"}</button></form>{feedback&&<div className="bubble"><strong>Feedback (saved)</strong><p>{feedback.feedback}</p></div>}</section></>;
}
