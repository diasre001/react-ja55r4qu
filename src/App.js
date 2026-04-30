import { useState, useEffect, useCallback, useRef } from "react";
import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, set } from "firebase/database";

// ── Firebase config ──
const firebaseConfig = {
  apiKey: "AIzaSyAwYeWWJ1JZ1kAqIzgdR17ACvDdMGdO85s",
  authDomain: "disney-trip-2026-f36f0.firebaseapp.com",
  databaseURL: "https://disney-trip-2026-f36f0-default-rtdb.firebaseio.com",
  projectId: "disney-trip-2026-f36f0",
  storageBucket: "disney-trip-2026-f36f0.firebasestorage.app",
  messagingSenderId: "293702633596",
  appId: "1:293702633596:web:c8e61add3b56841f58a1f9"
};
const fbApp = initializeApp(firebaseConfig);
const db = getDatabase(fbApp);

const MEMBERS = ["Renan","Tamires","Mariana","Ricardo","Patricia","Fabricio","Giovanna"];
const COLORS = {Renan:"#818cf8",Tamires:"#f472b6",Mariana:"#34d399",Ricardo:"#fbbf24",Patricia:"#c084fc",Fabricio:"#38bdf8",Giovanna:"#fb7185"};
const GRAD = {Renan:"135deg,#4f46e5,#818cf8",Tamires:"135deg,#be185d,#f472b6",Mariana:"135deg,#059669,#34d399",Ricardo:"135deg,#b45309,#fbbf24",Patricia:"135deg,#7e22ce,#c084fc",Fabricio:"135deg,#0369a1,#38bdf8",Giovanna:"135deg,#be123c,#fb7185"};
const CATS = ["🎟️ Ingressos","🍔 Alimentação","🏨 Hotel","🛍️ Compras","🚗 Transporte","🎡 Extras"];
const EMOJIS = ["🏰","🎢","🎡","🌍","🎬","🦁","✈️","🏊","🛍️","🍔","🚗","🎭","🎠","🎪","⚡","🌟","🎆","🎈","🏖️","🌴","👑","🐭","🦸","🎵","🍕","🍦","☀️","🌙","🎯","🚀","🎂","🥳","🩺","🛒","❤️","🌿","👨‍👩‍👧","👨‍👩‍👦","👨‍👩‍👧‍👦"];
const SC = {confirmed:"#22c55e",pending:"#f59e0b",cancelled:"#ef4444"};
const SL = {confirmed:"Confirmado",pending:"Pendente",cancelled:"Cancelado"};
const MASTER = "9900";

const ITINERARY = [
  {id:101,date:"2026-05-09",title:"Viagem Brasil → EUA",time:"",location:"Aeroporto",notes:"Grupo: Ricardo, Patricia, Mariana / Giovanna, Fabricio",status:"confirmed",emoji:"✈️"},
  {id:201,date:"2026-05-10",title:"Dia das Mães ❤️",time:"",location:"",notes:"",status:"confirmed",emoji:"❤️"},
  {id:301,date:"2026-05-11",title:"Viagem Brasil → EUA",time:"",location:"Aeroporto",notes:"Grupo: Tamires, Ricardo, Renan",status:"confirmed",emoji:"✈️"},
  {id:302,date:"2026-05-11",title:"Walmart + Conhecer o condomínio",time:"",location:"Orlando, FL",notes:"",status:"confirmed",emoji:"🛒"},
  {id:401,date:"2026-05-12",title:"EPCOT (Disney)",time:"09:00",location:"EPCOT",notes:"",status:"confirmed",emoji:"🌍"},
  {id:501,date:"2026-05-13",title:"Animal Kingdom (Disney)",time:"09:00",location:"Animal Kingdom",notes:"Avatar World",status:"confirmed",emoji:"🦁"},
  {id:601,date:"2026-05-14",title:"Praia",time:"",location:"",notes:"",status:"confirmed",emoji:"🏖️"},
  {id:701,date:"2026-05-15",title:"Universal Studios",time:"09:00",location:"Universal Orlando",notes:"",status:"confirmed",emoji:"🎢"},
  {id:801,date:"2026-05-16",title:"Aniversário de 15 anos – Mari 🎉",time:"",location:"",notes:"Parabéns Mariana!",status:"confirmed",emoji:"🎂"},
  {id:901,date:"2026-05-17",title:"Epic Universe",time:"09:00",location:"Universal Epic Universe",notes:"Novo parque da Universal",status:"confirmed",emoji:"🚀"},
  {id:1001,date:"2026-05-18",title:"Outlets",time:"",location:"Orlando Premium Outlets",notes:"",status:"confirmed",emoji:"🛍️"},
  {id:1101,date:"2026-05-19",title:"Universal Studios",time:"09:00",location:"Universal Orlando",notes:"",status:"confirmed",emoji:"🎢"},
  {id:1201,date:"2026-05-20",title:"Ocala",time:"",location:"Ocala, FL",notes:"",status:"confirmed",emoji:"🌿"},
  {id:1301,date:"2026-05-21",title:"Praia",time:"",location:"",notes:"",status:"confirmed",emoji:"🏖️"},
  {id:1401,date:"2026-05-22",title:"Ultrassom – Gi",time:"",location:"",notes:"",status:"confirmed",emoji:"🩺"},
  {id:1402,date:"2026-05-22",title:"Aniversário do Renan 🎉",time:"",location:"",notes:"Parabéns Renan!",status:"confirmed",emoji:"🥳"},
  {id:1501,date:"2026-05-23",title:"Universal Studios",time:"09:00",location:"Universal Orlando",notes:"",status:"confirmed",emoji:"🎢"},
  {id:1601,date:"2026-05-24",title:"Viagem de Volta – EUA → Brasil",time:"",location:"Aeroporto MCO",notes:"Grupo: Ricardo, Patricia, Mariana",status:"confirmed",emoji:"✈️"},
  {id:1701,date:"2026-05-25",title:"Viagem de Volta – EUA → Brasil",time:"",location:"Aeroporto MCO",notes:"Grupo: Tami, Renan / Gi, Fáfá",status:"confirmed",emoji:"✈️"},
];

const MAY_DAYS = Array.from({length:17},(_,i)=>{
  const d=new Date(2026,4,9+i);
  return {day:9+i,date:`2026-05-${String(9+i).padStart(2,"0")}`,weekday:d.toLocaleDateString("pt-BR",{weekday:"short"})};
});

function initData(){
  return {
    users:MEMBERS.reduce((a,m)=>({...a,[m]:{pin:"0000",budget:2000,personalExpenses:[]}}),{}),
    groupExpenses:[],itinerary:ITINERARY,dayNotes:{},paidDebts:[]
  };
}

const T=dark=>dark?{bg:"#07090f",card:"#0d1117",card2:"#111827",border:"#1e2433",text:"#f1f5f9",text2:"#94a3b8",text3:"#4b5563",inp:"#111827",inpB:"#1e2433",sheet:"#0b0f1a",overlay:"rgba(0,0,0,0.88)",tag:"#1e2433",hero:"linear-gradient(160deg,#1a1744 0%,#07090f 65%)"}:{bg:"#f5f7fa",card:"#ffffff",card2:"#f1f5f9",border:"#e2e8f0",text:"#0f172a",text2:"#64748b",text3:"#94a3b8",inp:"#f8fafc",inpB:"#e2e8f0",sheet:"#ffffff",overlay:"rgba(15,23,42,0.55)",tag:"#e2e8f0",hero:"linear-gradient(160deg,#dde4ff 0%,#f5f7fa 65%)"};

const Av=({name,size=36})=><div style={{width:size,height:size,borderRadius:"50%",background:`linear-gradient(${GRAD[name]})`,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:size*0.33,flexShrink:0,boxShadow:`0 2px 10px ${COLORS[name]}44`}}>{name.slice(0,2).toUpperCase()}</div>;

const PinDots=({value,color})=><div style={{display:"flex",gap:12,justifyContent:"center",margin:"16px 0"}}>{[0,1,2,3].map(i=><div key={i} style={{width:54,height:54,borderRadius:16,border:`2px solid ${value.length>i?color:"#64748b"}`,background:value.length>i?`${color}15`:"transparent",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,color:value.length>i?color:"transparent",transition:"all 0.2s"}}>●</div>)}</div>;

const Numpad=({onPress,color})=>{
  const [pr,setPr]=useState(null);
  const tap=k=>{if(k==="")return;setPr(k);setTimeout(()=>setPr(null),130);onPress(k);};
  return <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:14}}>{[1,2,3,4,5,6,7,8,9,"",0,"⌫"].map((k,i)=><button key={i} onClick={()=>tap(k)} style={{padding:"16px 0",borderRadius:14,border:`1.5px solid ${pr===k?color+"99":"#e2e8f0"}`,background:k===""?"transparent":pr===k?`${color}20`:"#f8faff",color:k===""?"transparent":k==="⌫"?"#64748b":pr===k?color:"#1e293b",fontWeight:700,fontSize:19,cursor:k===""?"default":"pointer",transition:"all 0.13s",boxShadow:pr===k?`0 0 0 3px ${color}22`:"none"}}>{k}</button>)}</div>;
};

function settlDebts(expenses,members){
  const bal={};members.forEach(m=>bal[m]=0);
  expenses.forEach(({paidBy,amount,splitAmong})=>{if(!splitAmong?.length)return;const s=amount/splitAmong.length;bal[paidBy]+=amount;splitAmong.forEach(m=>bal[m]-=s);});
  const pos=[],neg=[];Object.entries(bal).forEach(([m,v])=>{if(v>0.01)pos.push({m,v});else if(v<-0.01)neg.push({m,v:-v});});
  const txs=[];let i=0,j=0;
  while(i<pos.length&&j<neg.length){const a=Math.min(pos[i].v,neg[j].v);txs.push({from:neg[j].m,to:pos[i].m,amount:a,key:`${neg[j].m}->${pos[i].m}`});pos[i].v-=a;neg[j].v-=a;if(pos[i].v<0.01)i++;if(neg[j].v<0.01)j++;}
  return txs;
}

export default function App(){
  const [data,setData]=useState(null);
  const [me,setMe]=useState(null);
  const [tab,setTab]=useState("home");
  const [dark,setDark]=useState(true);
  const [step,setStep]=useState("select");
  const [sel,setSel]=useState(null);
  const [pin,setPin]=useState("");
  const [err,setErr]=useState("");
  const [np,setNp]=useState("");
  const [cp,setCp]=useState("");
  const [saving,setSaving]=useState(false);
  const [synced,setSynced]=useState(false);
  const [resetMsg,setResetMsg]=useState(null);
  const [itiView,setItiView]=useState("calendar");
  const [expDay,setExpDay]=useState(null);
  const [showItiForm,setShowItiForm]=useState(false);
  const [editItiId,setEditItiId]=useState(null);
  const [iti,setIti]=useState({date:"2026-05-09",title:"",time:"",location:"",notes:"",status:"confirmed",emoji:"🏰"});
  const [showEmoji,setShowEmoji]=useState(false);
  const [editNote,setEditNote]=useState(null);
  const [noteVal,setNoteVal]=useState("");
  const [showGrpForm,setShowGrpForm]=useState(false);
  const [editGrpId,setEditGrpId]=useState(null);
  const [grp,setGrp]=useState({desc:"",amount:"",paidBy:MEMBERS[0],category:CATS[0],splitAmong:[...MEMBERS],receipt:null});
  const [showRec,setShowRec]=useState(null);
  const fileRef=useRef();
  const [showPersForm,setShowPersForm]=useState(false);
  const [pers,setPers]=useState({desc:"",amount:"",category:CATS[0]});
  const [showBudgetForm,setShowBudgetForm]=useState(false);
  const [budgVal,setBudgVal]=useState("");

  const t=T(dark);
  const css=`*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;margin:0;padding:0;}input,select,textarea{-webkit-appearance:none;appearance:none;}button{font-family:inherit;}.tap:active{transform:scale(0.96);transition:transform 0.1s;}@keyframes fadeUp{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}.fu{animation:fadeUp 0.22s ease forwards;}@keyframes blink{0%,100%{opacity:1;}50%{opacity:0.35;}}.blink{animation:blink 1.4s infinite;}`;
  const inp={width:"100%",padding:"13px 14px",background:t.inp,border:`1.5px solid ${t.inpB}`,borderRadius:12,color:t.text,fontSize:15,outline:"none",fontFamily:"inherit"};
  const lbl={color:t.text3,fontSize:11,fontWeight:700,marginBottom:6,display:"block",letterSpacing:0.7,textTransform:"uppercase"};
  const modal={position:"fixed",inset:0,background:t.overlay,zIndex:200,display:"flex",alignItems:"flex-end",justifyContent:"center",backdropFilter:"blur(6px)"};
  const sheet={background:t.sheet,borderRadius:"22px 22px 0 0",padding:"6px 20px 40px",width:"100%",maxWidth:500,maxHeight:"88vh",overflowY:"auto",border:`1px solid ${t.border}`,borderBottom:"none",boxShadow:"0 -12px 48px rgba(0,0,0,0.25)"};
  const handle=<div style={{width:38,height:4,background:t.border,borderRadius:2,margin:"10px auto 18px"}}/>;
  const card={background:t.card,border:`1px solid ${t.border}`,borderRadius:16,padding:"14px 16px",marginBottom:10};

  // ── Firebase: load once + listen ──
  useEffect(()=>{
    const r=ref(db,"tripdata");
    const unsub=onValue(r,snap=>{
      const val=snap.val();
      if(val) setData(val);
      else{ const init=initData(); set(r,init); setData(init); }
    });
    return()=>unsub();
  },[]);

  const persist=useCallback(async nd=>{
    setSaving(true);
    try{ await set(ref(db,"tripdata"),nd); setSynced(true); setTimeout(()=>setSynced(false),2000); }
    catch(e){ console.error("Firebase save error:",e); }
    setSaving(false);
  },[]);

  const upd=useCallback(fn=>{
    setData(prev=>{const n=fn(prev);persist(n);return n;});
  },[persist]);

  const ThemeBtn=()=><button onClick={()=>setDark(d=>!d)} className="tap" style={{background:t.tag,border:`1px solid ${t.border}`,borderRadius:20,padding:"6px 12px",cursor:"pointer",fontSize:15,lineHeight:1}}>{dark?"☀️":"🌙"}</button>;

  if(!data) return(
    <div style={{minHeight:"100vh",background:"#07090f",display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:14,fontFamily:"-apple-system,sans-serif"}}>
      <div style={{fontSize:52}}>🏰</div>
      <div style={{color:"#f1f5f9",fontWeight:800,fontSize:20}}>Disney Family Trip</div>
      <div style={{color:"#4b5563",fontSize:13}}>Conectando...</div>
    </div>
  );

  // ── LOGIN ──
  if(!me) return(
    <div style={{minHeight:"100vh",background:dark?"radial-gradient(ellipse at 30% 0%,#1e1b4b,#07090f 60%)":"radial-gradient(ellipse at 30% 0%,#dde4ff,#f5f7fa 60%)",display:"flex",alignItems:"center",justifyContent:"center",padding:20,fontFamily:"-apple-system,'SF Pro Display',sans-serif"}}>
      <style>{css}</style>
      <div style={{position:"fixed",top:16,right:16}}><ThemeBtn/></div>
      <div style={{width:"100%",maxWidth:390,background:dark?"rgba(13,17,23,0.85)":"rgba(255,255,255,0.88)",borderRadius:26,padding:"28px 24px",border:`1px solid ${t.border}`,backdropFilter:"blur(24px)"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{fontSize:56,lineHeight:1,marginBottom:10,filter:"drop-shadow(0 4px 24px #818cf866)"}}>🏰</div>
          <div style={{fontWeight:900,fontSize:24,background:"linear-gradient(135deg,#818cf8,#c084fc)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",marginBottom:4}}>Disney Family Trip</div>
          <div style={{color:t.text3,fontSize:13}}>09 – 25 de Maio de 2026</div>
        </div>

        {resetMsg&&<div style={{background:"#fbbf2415",border:"1px solid #fbbf2444",borderRadius:12,padding:"12px 14px",marginBottom:16,textAlign:"center"}}><div style={{color:"#fbbf24",fontWeight:700,fontSize:14}}>🔄 Conta de <b>{resetMsg}</b> resetada!</div><div style={{color:t.text2,fontSize:12,marginTop:4}}>Use PIN <b>0000</b> para reconfigurar.</div><button onClick={()=>setResetMsg(null)} className="tap" style={{marginTop:10,padding:"5px 18px",background:"#fbbf24",border:"none",borderRadius:8,color:"#0f172a",fontWeight:700,cursor:"pointer",fontSize:12}}>OK</button></div>}

        {step==="select"&&<>
          <div style={{color:t.text3,textAlign:"center",fontSize:11,fontWeight:700,marginBottom:14,letterSpacing:1,textTransform:"uppercase"}}>Quem é você?</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {MEMBERS.map(m=><button key={m} className="tap" onClick={()=>{setSel(m);setStep("pin");setPin("");setErr("");}} style={{display:"flex",alignItems:"center",gap:10,padding:"11px 13px",background:dark?"rgba(255,255,255,0.04)":t.card2,border:`1.5px solid ${COLORS[m]}33`,borderRadius:14,cursor:"pointer",color:t.text,fontWeight:600,fontSize:14}}><Av name={m} size={30}/>{m}</button>)}
          </div>
        </>}

        {step==="pin"&&sel&&<>
          <button onClick={()=>{setStep("select");setPin("");setErr("");}} style={{background:"none",border:"none",color:t.text2,cursor:"pointer",marginBottom:14,fontSize:13}}>← Voltar</button>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16,padding:"12px 14px",background:dark?"rgba(255,255,255,0.04)":t.card2,borderRadius:14,border:`1.5px solid ${COLORS[sel]}33`}}>
            <Av name={sel} size={44}/><div><div style={{fontWeight:800,fontSize:17,color:t.text}}>{sel}</div><div style={{color:t.text3,fontSize:12,marginTop:2}}>Digite seu PIN de 4 dígitos</div></div>
          </div>
          <PinDots value={pin} color={COLORS[sel]}/>
          <Numpad color={COLORS[sel]} onPress={k=>{
            if(k==="⌫"){setPin(p=>p.slice(0,-1));setErr("");return;}
            setPin(p=>{
              if(p.length>=4)return p;
              const next=p+k;
              if(next.length===4){setTimeout(()=>{
                const stored=data.users[sel]?.pin||"0000";
                if(next===MASTER){upd(prev=>({...prev,users:{...prev.users,[sel]:{...prev.users[sel],pin:"0000",personalExpenses:[]}}}));setResetMsg(sel);setStep("select");setPin("");return;}
                if(next===stored){if(stored==="0000"){setStep("setpin");setNp("");setCp("");}else setMe(sel);}
                else{setErr("PIN incorreto. Tente novamente.");setPin("");}
              },280);}
              return next;
            });
          }}/>
          {err&&<div style={{background:"#ef444415",border:"1px solid #ef444455",borderRadius:10,padding:"9px 12px",color:"#f87171",fontSize:13,textAlign:"center"}}>{err}</div>}
        </>}

        {step==="setpin"&&sel&&(()=>{
          const confirm=np.length===4;
          return <>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16,padding:"12px 14px",background:dark?"rgba(255,255,255,0.04)":t.card2,borderRadius:14}}>
              <Av name={sel} size={44}/><div><div style={{fontWeight:800,fontSize:17,color:t.text}}>{sel}</div><div style={{color:"#fbbf24",fontSize:12,marginTop:2}}>🔐 {confirm?"Confirme seu PIN":"Primeiro acesso — crie seu PIN"}</div></div>
            </div>
            <div style={{color:t.text3,fontSize:12,textAlign:"center",marginBottom:4}}>{confirm?"Repita o PIN escolhido":"Escolha um PIN de 4 dígitos"}</div>
            <PinDots value={confirm?cp:np} color={COLORS[sel]}/>
            <Numpad color={COLORS[sel]} onPress={k=>{
              if(!confirm){
                if(k==="⌫"){setNp(p=>p.slice(0,-1));setErr("");return;}
                setNp(p=>{if(p.length>=4)return p;const next=p+k;if(next==="0000"||next===MASTER){setTimeout(()=>{setErr(next==="0000"?"PIN 0000 não é permitido.":"PIN reservado.");setNp("");},280);}return next;});
              }else{
                if(k==="⌫"){setCp(p=>p.slice(0,-1));setErr("");return;}
                setCp(p=>{if(p.length>=4)return p;const next=p+k;if(next.length===4){setTimeout(()=>{if(next!==np){setErr("PINs não conferem.");setCp("");setNp("");return;}upd(prev=>({...prev,users:{...prev.users,[sel]:{...prev.users[sel],pin:np}}}));setMe(sel);},280);}return next;});
              }
            }}/>
            {confirm&&<button onClick={()=>{setNp("");setCp("");setErr("");}} style={{background:"none",border:"none",color:t.text3,cursor:"pointer",fontSize:12,width:"100%",textAlign:"center",marginBottom:8}}>← Digitar PIN novamente</button>}
            {err&&<div style={{background:"#ef444415",border:"1px solid #ef444455",borderRadius:10,padding:"9px 12px",color:"#f87171",fontSize:13,textAlign:"center"}}>{err}</div>}
          </>;
        })()}
      </div>
    </div>
  );

  const ud=data.users[me];
  const spent=(ud.personalExpenses||[]).reduce((s,e)=>s+e.amount,0);
  const rem=(ud.budget||0)-spent;
  const pct=Math.min(100,(spent/(ud.budget||1))*100);
  const debts=settlDebts(data.groupExpenses,MEMBERS);
  const grpTotal=data.groupExpenses.reduce((s,e)=>s+e.amount,0);

  const saveIti=()=>{if(!iti.date||!iti.title.trim())return;if(editItiId)upd(prev=>({...prev,itinerary:prev.itinerary.map(i=>i.id===editItiId?{...iti,id:editItiId}:i).sort((a,b)=>a.date.localeCompare(b.date))}));else upd(prev=>({...prev,itinerary:[...prev.itinerary,{...iti,id:Date.now()}].sort((a,b)=>a.date.localeCompare(b.date))}));setShowItiForm(false);setEditItiId(null);};
  const delIti=id=>upd(prev=>({...prev,itinerary:prev.itinerary.filter(i=>i.id!==id)}));
  const openEditIti=item=>{setIti({date:item.date,title:item.title,time:item.time||"",location:item.location||"",notes:item.notes||"",status:item.status,emoji:item.emoji||"🏰"});setEditItiId(item.id);setShowEmoji(false);setShowItiForm(true);};
  const moveIti=(id,dir)=>upd(prev=>{const a=[...prev.itinerary];const idx=a.findIndex(i=>i.id===id);const ni=idx+dir;if(ni<0||ni>=a.length)return prev;[a[idx],a[ni]]=[a[ni],a[idx]];return{...prev,itinerary:a};});
  const openGrp=(exp=null)=>{if(exp){setGrp({desc:exp.desc,amount:String(exp.amount),paidBy:exp.paidBy,category:exp.category,splitAmong:exp.splitAmong,receipt:exp.receipt||null});setEditGrpId(exp.id);}else{setGrp({desc:"",amount:"",paidBy:me,category:CATS[0],splitAmong:[...MEMBERS],receipt:null});setEditGrpId(null);}setShowGrpForm(true);};
  const saveGrp=()=>{if(!grp.desc.trim()||!grp.amount)return;const now=new Date();const ts=`${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;if(editGrpId)upd(prev=>({...prev,groupExpenses:prev.groupExpenses.map(e=>e.id===editGrpId?{...e,...grp,amount:parseFloat(grp.amount)}:e)}));else upd(prev=>({...prev,groupExpenses:[...prev.groupExpenses,{id:Date.now(),...grp,amount:parseFloat(grp.amount),date:new Date().toISOString().split("T")[0],addedBy:me,addedAt:ts}]}));setShowGrpForm(false);setEditGrpId(null);};
  const delGrp=id=>upd(prev=>({...prev,groupExpenses:prev.groupExpenses.filter(e=>e.id!==id)}));
  const savePers=()=>{if(!pers.desc.trim()||!pers.amount)return;upd(prev=>({...prev,users:{...prev.users,[me]:{...prev.users[me],personalExpenses:[...(prev.users[me].personalExpenses||[]),{id:Date.now(),...pers,amount:parseFloat(pers.amount),date:new Date().toISOString().split("T")[0]}]}}}));setPers({desc:"",amount:"",category:CATS[0]});setShowPersForm(false);};
  const delPers=id=>upd(prev=>({...prev,users:{...prev.users,[me]:{...prev.users[me],personalExpenses:prev.users[me].personalExpenses.filter(e=>e.id!==id)}}}));
  const toggleDebt=key=>upd(prev=>{const pd=[...(prev.paidDebts||[])];const i=pd.indexOf(key);if(i>=0)pd.splice(i,1);else pd.push(key);return{...prev,paidDebts:pd};});
  const handleReceipt=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>setGrp(p=>({...p,receipt:ev.target.result}));r.readAsDataURL(f);};

  const Hdr=({title})=>(
    <div style={{background:dark?"rgba(7,9,15,0.96)":t.card,padding:"12px 18px",position:"sticky",top:0,zIndex:50,borderBottom:`1px solid ${t.border}`,backdropFilter:"blur(20px)"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",maxWidth:500,margin:"0 auto"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <button onClick={()=>setTab("home")} className="tap" style={{background:t.card2,border:`1px solid ${t.border}`,color:t.text2,borderRadius:10,padding:"7px 13px",cursor:"pointer",fontSize:13,fontWeight:600}}>← Home</button>
          <span style={{fontWeight:800,fontSize:15,color:t.text}}>{title}</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <ThemeBtn/>
          {saving&&<span className="blink" style={{color:"#fbbf24",fontSize:12}}>●</span>}
          {synced&&!saving&&<span style={{color:"#22c55e",fontSize:12}}>●</span>}
          <button onClick={()=>{setMe(null);setStep("select");setTab("home");}} style={{background:"none",border:"none",cursor:"pointer"}} className="tap"><Av name={me} size={30}/></button>
        </div>
      </div>
    </div>
  );

  // ── HOME ──
  if(tab==="home") return(
    <div style={{minHeight:"100vh",background:t.bg,color:t.text,fontFamily:"-apple-system,'SF Pro Display',sans-serif",WebkitFontSmoothing:"antialiased"}}>
      <style>{css}</style>
      <div style={{background:t.hero,padding:"32px 20px 24px",position:"relative",overflow:"hidden"}}>
        {dark&&<><div style={{position:"absolute",top:-60,right:-60,width:220,height:220,background:`radial-gradient(circle,${COLORS[me]}18,transparent 70%)`,borderRadius:"50%",pointerEvents:"none"}}/><div style={{position:"absolute",bottom:-30,left:-30,width:160,height:160,background:"radial-gradient(circle,#818cf810,transparent 70%)",borderRadius:"50%",pointerEvents:"none"}}/></>}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",maxWidth:500,margin:"0 auto",position:"relative"}}>
          <div><div style={{color:t.text3,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:5}}>Bem-vindo(a),</div><div style={{fontSize:27,fontWeight:900,color:t.text,marginBottom:3}}>{me} 👋</div><div style={{color:t.text2,fontSize:12}}>Disney Family Trip • Mai 2026</div></div>
          <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:8}}>
            <div style={{display:"flex",gap:8,alignItems:"center"}}><ThemeBtn/><Av name={me} size={46}/></div>
            <button onClick={()=>{setMe(null);setStep("select");}} className="tap" style={{background:t.tag,border:`1px solid ${t.border}`,color:t.text2,borderRadius:8,padding:"4px 10px",cursor:"pointer",fontSize:11}}>Sair</button>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginTop:20,maxWidth:500,margin:"20px auto 0"}}>
          {[["✈️","17 dias","de viagem"],["💸","$"+grpTotal.toFixed(0),"gasto grupo"],["🗓️",data.itinerary.filter(i=>i.status==="confirmed").length,"confirmados"]].map(([ic,v,l])=>(
            <div key={l} style={{background:dark?"rgba(255,255,255,0.06)":"rgba(255,255,255,0.8)",borderRadius:14,padding:"12px 8px",textAlign:"center",border:`1px solid ${dark?"rgba(255,255,255,0.06)":t.border}`}}>
              <div style={{fontSize:17,marginBottom:3}}>{ic}</div><div style={{fontWeight:900,fontSize:16,color:t.text,lineHeight:1}}>{v}</div><div style={{color:t.text3,fontSize:10,marginTop:3}}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{maxWidth:500,margin:"0 auto",padding:"16px 16px 40px"}}>
        <div style={{...card,marginBottom:16}} className="fu">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div style={{fontSize:12,color:t.text2,fontWeight:700,textTransform:"uppercase",letterSpacing:0.5}}>Meu Orçamento Pessoal</div>
            <div style={{fontWeight:800,fontSize:14,color:rem<0?"#ef4444":"#22c55e"}}>${rem.toFixed(0)} restam</div>
          </div>
          <div style={{background:t.card2,borderRadius:999,height:7,overflow:"hidden"}}><div style={{height:"100%",width:`${pct}%`,background:rem<0?"#ef4444":pct>80?"#f59e0b":`linear-gradient(90deg,${COLORS[me]},#c084fc)`,borderRadius:999,transition:"width 0.5s ease"}}/></div>
          <div style={{display:"flex",justifyContent:"space-between",marginTop:7}}><span style={{color:t.text3,fontSize:11}}>Gasto: ${spent.toFixed(0)}</span><span style={{color:t.text3,fontSize:11}}>Budget: ${(ud.budget||0).toFixed(0)}</span></div>
        </div>
        <div style={{color:t.text3,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:10}}>Navegação</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11}}>
          {[{id:"roteiro",icon:"🗺️",label:"Roteiro",desc:`${data.itinerary.length} atividades`,c:"#818cf8",dg:"135deg,#25224f,#0d1117",lg:"linear-gradient(135deg,#ede9fe,#f5f3ff)"},{id:"grupo",icon:"💸",label:"Gastos Grupo",desc:`$${grpTotal.toFixed(0)} total`,c:"#34d399",dg:"135deg,#062b1e,#0d1117",lg:"linear-gradient(135deg,#d1fae5,#f0fdf4)"},{id:"pessoal",icon:"👤",label:"Meu Orçamento",desc:`$${rem.toFixed(0)} restam`,c:"#c084fc",dg:"135deg,#2e1a4d,#0d1117",lg:"linear-gradient(135deg,#f3e8ff,#faf5ff)"},{id:"resumo",icon:"📊",label:"Resumo",desc:"Visão geral",c:"#fbbf24",dg:"135deg,#3d2200,#0d1117",lg:"linear-gradient(135deg,#fef3c7,#fffbeb)"}].map(c=>(
            <button key={c.id} onClick={()=>setTab(c.id)} className="tap" style={{background:dark?`linear-gradient(${c.dg})`:c.lg,border:`1px solid ${dark?c.c+"22":c.c+"44"}`,borderRadius:20,padding:"18px 16px",cursor:"pointer",textAlign:"left",color:t.text}}>
              <div style={{fontSize:28,marginBottom:9}}>{c.icon}</div><div style={{fontWeight:800,fontSize:14,marginBottom:3}}>{c.label}</div><div style={{color:c.c,fontSize:12,fontWeight:700}}>{c.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // ── ROTEIRO ──
  if(tab==="roteiro") return(
    <div style={{minHeight:"100vh",background:t.bg,color:t.text,fontFamily:"-apple-system,'SF Pro Display',sans-serif"}}>
      <style>{css}</style>
      <Hdr title="🗺️ Roteiro"/>
      <div style={{maxWidth:500,margin:"0 auto",padding:"14px 14px 40px"}}>
        <div style={{display:"flex",gap:8,marginBottom:14}}>
          {[["calendar","📅 Calendário"],["list","📋 Lista"]].map(([v,l])=>(
            <button key={v} onClick={()=>setItiView(v)} className="tap" style={{flex:1,padding:"10px",borderRadius:12,border:`1.5px solid ${itiView===v?"#818cf8":t.border}`,cursor:"pointer",fontWeight:700,fontSize:13,background:itiView===v?dark?"#1e1b4b22":"#ede9fe":t.card,color:itiView===v?"#818cf8":t.text2}}>{l}</button>
          ))}
          <button onClick={()=>{setIti({date:"2026-05-09",title:"",time:"",location:"",notes:"",status:"confirmed",emoji:"🏰"});setEditItiId(null);setShowEmoji(false);setShowItiForm(true);}} className="tap" style={{padding:"10px 15px",borderRadius:12,border:"none",background:"linear-gradient(135deg,#4f46e5,#7c3aed)",color:"#fff",fontWeight:800,cursor:"pointer",fontSize:13}}>+ Novo</button>
        </div>

        {itiView==="calendar"&&MAY_DAYS.map(({day,date,weekday})=>{
          const items=data.itinerary.filter(i=>i.date===date);
          const open=expDay===date;
          const note=data.dayNotes?.[date]||"";
          return(
            <div key={date} style={{marginBottom:5}}>
              <button onClick={()=>setExpDay(open?null:date)} className="tap" style={{width:"100%",background:t.card,border:`1px solid ${open?"#818cf844":t.border}`,borderRadius:open?"14px 14px 0 0":14,padding:"11px 14px",cursor:"pointer",color:t.text,display:"flex",justifyContent:"space-between",alignItems:"center",textAlign:"left"}}>
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <div style={{background:open?"linear-gradient(135deg,#4f46e5,#7c3aed)":t.card2,borderRadius:10,width:40,height:40,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",flexShrink:0,border:`1px solid ${t.border}`}}>
                    <span style={{fontSize:14,fontWeight:900,lineHeight:1,color:open?"#fff":t.text}}>{day}</span>
                    <span style={{fontSize:9,color:open?"#c4b5fd":t.text3,textTransform:"uppercase",fontWeight:600}}>{weekday}</span>
                  </div>
                  <div>
                    <div style={{fontSize:14,fontWeight:600,color:items.length?t.text:t.text2}}>{items.length?items.map(i=>i.emoji).join(" "):"Dia livre"}</div>
                    <div style={{fontSize:11,color:t.text3,marginTop:2}}>{items.length?`${items.length} atividade${items.length>1?"s":""}`:note?"📝 com nota":"Sem atividades"}</div>
                  </div>
                </div>
                <span style={{color:t.text3,fontSize:11,transform:open?"rotate(90deg)":"none",transition:"transform 0.2s",flexShrink:0}}>▶</span>
              </button>
              {open&&(
                <div style={{background:dark?"#090d18":t.card2,borderRadius:"0 0 14px 14px",padding:"8px 10px 10px",border:`1px solid #818cf822`,borderTop:"none"}}>
                  <div style={{padding:"9px 11px",background:t.card,borderRadius:10,border:`1px solid ${t.border}`,marginBottom:8}}>
                    {editNote===date
                      ?<div><textarea value={noteVal} onChange={e=>setNoteVal(e.target.value)} placeholder="Nota do dia..." style={{...inp,height:58,resize:"none",fontSize:13,marginBottom:7}}/><div style={{display:"flex",gap:6}}><button onClick={()=>setEditNote(null)} className="tap" style={{flex:1,padding:"7px",background:t.card2,border:`1px solid ${t.border}`,borderRadius:8,color:t.text2,cursor:"pointer",fontSize:12}}>Cancelar</button><button onClick={()=>{upd(prev=>({...prev,dayNotes:{...prev.dayNotes,[date]:noteVal}}));setEditNote(null);}} className="tap" style={{flex:2,padding:"7px",background:"#4f46e5",border:"none",borderRadius:8,color:"#fff",cursor:"pointer",fontWeight:700,fontSize:12}}>Salvar</button></div></div>
                      :<button onClick={()=>{setEditNote(date);setNoteVal(note);}} className="tap" style={{background:"none",border:"none",cursor:"pointer",color:note?t.text:t.text3,fontSize:12,textAlign:"left",width:"100%",padding:0}}>{note?`📝 ${note}`:"+ Adicionar nota do dia"}</button>
                    }
                  </div>
                  {items.map(item=>(
                    <div key={item.id} style={{background:t.card,borderRadius:12,padding:"11px 12px",marginBottom:7,borderLeft:`3px solid ${SC[item.status]}`}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                        <div style={{flex:1}}>
                          <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:4}}><span style={{fontSize:18}}>{item.emoji}</span><span style={{fontWeight:700,fontSize:14,color:t.text}}>{item.title}</span></div>
                          {item.time&&<div style={{color:t.text2,fontSize:11,marginBottom:1}}>⏰ {item.time}</div>}
                          {item.location&&<div style={{color:t.text3,fontSize:11,marginBottom:1}}>📍 {item.location}</div>}
                          {item.notes&&<div style={{color:t.text3,fontSize:11,fontStyle:"italic"}}>{item.notes}</div>}
                          <div style={{display:"flex",gap:4,flexWrap:"wrap",marginTop:7}}>
                            {["confirmed","pending","cancelled"].map(s=><button key={s} onClick={()=>upd(prev=>({...prev,itinerary:prev.itinerary.map(i=>i.id===item.id?{...i,status:s}:i)}))} className="tap" style={{padding:"3px 9px",borderRadius:20,border:`1px solid ${item.status===s?SC[s]+"66":t.border}`,background:item.status===s?`${SC[s]}18`:"transparent",color:item.status===s?SC[s]:t.text3,fontSize:10,fontWeight:700,cursor:"pointer"}}>{SL[s]}</button>)}
                          </div>
                        </div>
                        <div style={{display:"flex",gap:5,marginLeft:8,flexShrink:0}}>
                          <button onClick={()=>openEditIti(item)} className="tap" style={{background:t.card2,border:`1px solid ${t.border}`,color:t.text2,borderRadius:8,padding:"5px 7px",cursor:"pointer",fontSize:11}}>✏️</button>
                          <div style={{display:"flex",flexDirection:"column",gap:3}}>
                            <button onClick={()=>moveIti(item.id,-1)} className="tap" style={{background:t.card2,border:`1px solid ${t.border}`,color:t.text3,borderRadius:6,padding:"3px 6px",cursor:"pointer",fontSize:10}}>↑</button>
                            <button onClick={()=>moveIti(item.id,1)} className="tap" style={{background:t.card2,border:`1px solid ${t.border}`,color:t.text3,borderRadius:6,padding:"3px 6px",cursor:"pointer",fontSize:10}}>↓</button>
                          </div>
                          <button onClick={()=>delIti(item.id)} className="tap" style={{background:"#ef444415",border:"none",color:"#ef4444",borderRadius:8,padding:"5px 7px",cursor:"pointer",fontSize:11}}>🗑</button>
                        </div>
                      </div>
                    </div>
                  ))}
                  <button onClick={()=>{setIti({date,title:"",time:"",location:"",notes:"",status:"confirmed",emoji:"🏰"});setEditItiId(null);setShowItiForm(true);}} className="tap" style={{width:"100%",padding:"8px",background:"transparent",border:`1px dashed ${t.border}`,borderRadius:10,color:"#818cf8",cursor:"pointer",fontSize:12,fontWeight:700}}>+ Adicionar neste dia</button>
                </div>
              )}
            </div>
          );
        })}

        {itiView==="list"&&data.itinerary.map(item=>(
          <div key={item.id} style={{...card,borderLeft:`3px solid ${SC[item.status]}`}} className="fu">
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div style={{flex:1}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}><span style={{fontSize:19}}>{item.emoji}</span><span style={{fontWeight:700,fontSize:14,color:t.text}}>{item.title}</span><span style={{fontSize:10,background:`${SC[item.status]}18`,color:SC[item.status],padding:"2px 8px",borderRadius:20,fontWeight:700}}>{SL[item.status]}</span></div>
                <div style={{color:t.text2,fontSize:11}}>📅 {new Date(item.date+"T12:00:00").toLocaleDateString("pt-BR",{weekday:"short",day:"2-digit",month:"short"})}{item.time?` • ⏰ ${item.time}`:""}</div>
                {item.location&&<div style={{color:t.text3,fontSize:11,marginTop:2}}>📍 {item.location}</div>}
                {item.notes&&<div style={{color:t.text3,fontSize:11,marginTop:2,fontStyle:"italic"}}>{item.notes}</div>}
              </div>
              <div style={{display:"flex",gap:5,marginLeft:8,flexShrink:0}}>
                <button onClick={()=>openEditIti(item)} className="tap" style={{background:t.card2,border:`1px solid ${t.border}`,color:t.text2,borderRadius:8,padding:"5px 7px",cursor:"pointer",fontSize:11}}>✏️</button>
                <button onClick={()=>delIti(item.id)} className="tap" style={{background:"#ef444415",border:"none",color:"#ef4444",borderRadius:8,padding:"5px 7px",cursor:"pointer",fontSize:11}}>🗑</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showItiForm&&(
        <div style={modal} onClick={e=>{if(e.target===e.currentTarget){setShowItiForm(false);setEditItiId(null);}}}>
          <div style={sheet}>
            {handle}
            <h3 style={{fontWeight:800,fontSize:17,color:t.text,marginBottom:16}}>{editItiId?"✏️ Editar Atividade":"➕ Nova Atividade"}</h3>
            <label style={lbl}>Emoji</label>
            <button onClick={()=>setShowEmoji(v=>!v)} className="tap" style={{fontSize:30,background:t.card2,border:`1px solid ${t.border}`,borderRadius:12,padding:"7px 14px",cursor:"pointer",marginBottom:8,display:"block"}}>{iti.emoji}</button>
            {showEmoji&&<div style={{background:t.card2,border:`1px solid ${t.border}`,borderRadius:14,padding:10,marginBottom:10,display:"flex",flexWrap:"wrap",gap:5}}>{EMOJIS.map(e=><button key={e} onClick={()=>{setIti(p=>({...p,emoji:e}));setShowEmoji(false);}} className="tap" style={{fontSize:22,background:iti.emoji===e?"#4f46e5":"transparent",border:"none",borderRadius:8,padding:"5px 6px",cursor:"pointer"}}>{e}</button>)}</div>}
            <label style={lbl}>Data *</label>
            <input type="date" style={{...inp,marginBottom:9}} value={iti.date} onChange={e=>setIti(p=>({...p,date:e.target.value}))} min="2026-05-09" max="2026-05-25"/>
            <label style={lbl}>Título *</label>
            <input style={{...inp,marginBottom:9}} value={iti.title} onChange={e=>setIti(p=>({...p,title:e.target.value}))} placeholder="Ex: Magic Kingdom"/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:9}}>
              <div><label style={lbl}>Horário</label><input type="time" style={inp} value={iti.time} onChange={e=>setIti(p=>({...p,time:e.target.value}))}/></div>
              <div><label style={lbl}>Status</label><select style={inp} value={iti.status} onChange={e=>setIti(p=>({...p,status:e.target.value}))}><option value="confirmed">✅ Confirmado</option><option value="pending">⏳ Pendente</option><option value="cancelled">❌ Cancelado</option></select></div>
            </div>
            <label style={lbl}>Local</label>
            <input style={{...inp,marginBottom:9}} value={iti.location} onChange={e=>setIti(p=>({...p,location:e.target.value}))} placeholder="Ex: Magic Kingdom Park"/>
            <label style={lbl}>Notas</label>
            <textarea style={{...inp,marginBottom:18,height:65,resize:"none"}} value={iti.notes} onChange={e=>setIti(p=>({...p,notes:e.target.value}))} placeholder="Dicas, observações..."/>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>{setShowItiForm(false);setEditItiId(null);}} className="tap" style={{flex:1,padding:13,background:t.card2,border:`1px solid ${t.border}`,borderRadius:12,color:t.text2,cursor:"pointer",fontWeight:600,fontSize:14}}>Cancelar</button>
              {editItiId&&<button onClick={()=>{delIti(editItiId);setShowItiForm(false);setEditItiId(null);}} className="tap" style={{padding:13,background:"#ef444415",border:"none",borderRadius:12,color:"#ef4444",cursor:"pointer",fontWeight:600,fontSize:14}}>🗑</button>}
              <button onClick={saveIti} className="tap" style={{flex:2,padding:13,background:"linear-gradient(135deg,#4f46e5,#7c3aed)",border:"none",borderRadius:12,color:"#fff",fontWeight:800,cursor:"pointer",fontSize:14}}>{editItiId?"Salvar":"Adicionar"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // ── GRUPO ──
  if(tab==="grupo") return(
    <div style={{minHeight:"100vh",background:t.bg,color:t.text,fontFamily:"-apple-system,'SF Pro Display',sans-serif"}}>
      <style>{css}</style>
      <Hdr title="💸 Gastos do Grupo"/>
      <div style={{maxWidth:500,margin:"0 auto",padding:"14px 14px 40px"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
          <div style={card}><div style={{color:t.text3,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:0.5,marginBottom:5}}>Total Grupo</div><div style={{fontWeight:900,fontSize:22,color:"#f59e0b"}}>${grpTotal.toFixed(2)}</div></div>
          <div style={card}><div style={{color:t.text3,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:0.5,marginBottom:5}}>Lançamentos</div><div style={{fontWeight:900,fontSize:22,color:t.text}}>{data.groupExpenses.length}</div></div>
        </div>
        {debts.length>0&&(
          <div style={{...card,border:`1px solid #f59e0b22`,marginBottom:12}}>
            <div style={{fontWeight:800,marginBottom:10,color:"#f59e0b",fontSize:12,textTransform:"uppercase",letterSpacing:0.5}}>⚖️ Acerto de Contas</div>
            {debts.map((d,i)=>{const paid=(data.paidDebts||[]).includes(d.key);return(
              <div key={i} style={{display:"flex",alignItems:"center",gap:8,marginBottom:7,padding:"9px 11px",background:(d.from===me||d.to===me)?t.card2:"transparent",borderRadius:10,border:(d.from===me||d.to===me)?`1px solid ${t.border}`:"none",opacity:paid?0.45:1}}>
                <Av name={d.from} size={24}/><span style={{color:t.text3,fontSize:12}}>deve</span>
                <span style={{color:"#f59e0b",fontWeight:800,fontSize:13,textDecoration:paid?"line-through":"none"}}>${d.amount.toFixed(2)}</span>
                <span style={{color:t.text3,fontSize:12}}>para</span><Av name={d.to} size={24}/>
                {(d.from===me||d.to===me)&&<button onClick={()=>toggleDebt(d.key)} className="tap" style={{marginLeft:"auto",padding:"3px 10px",borderRadius:20,border:`1px solid ${paid?"#22c55e44":"#334155"}`,background:paid?"#22c55e18":"transparent",color:paid?"#22c55e":t.text3,fontSize:11,fontWeight:700,cursor:"pointer"}}>{paid?"✅ Pago":"Marcar pago"}</button>}
              </div>
            );})}
          </div>
        )}
        <button onClick={()=>openGrp()} className="tap" style={{width:"100%",padding:14,background:"linear-gradient(135deg,#065f46,#059669)",border:"none",borderRadius:14,color:"#fff",fontWeight:800,fontSize:15,cursor:"pointer",marginBottom:14}}>+ Registrar Gasto do Grupo</button>
        {data.groupExpenses.slice().reverse().map(exp=>(
          <div key={exp.id} style={card} className="fu">
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:700,fontSize:14,marginBottom:3,color:t.text}}>{exp.category.split(" ")[0]} {exp.desc}</div>
                <div style={{color:t.text3,fontSize:11,marginBottom:5}}>Pago por <span style={{color:COLORS[exp.paidBy],fontWeight:700}}>{exp.paidBy}</span>{exp.addedBy&&<span> · por {exp.addedBy}{exp.addedAt?` às ${exp.addedAt}`:""}</span>} · {exp.date}</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:3,marginBottom:exp.receipt?8:0}}>{(exp.splitAmong||[]).map(m=><Av key={m} name={m} size={19}/>)}</div>
                {exp.receipt&&<button onClick={()=>setShowRec(exp.receipt)} className="tap" style={{background:t.card2,border:`1px solid ${t.border}`,borderRadius:8,padding:"4px 10px",color:"#818cf8",cursor:"pointer",fontSize:12,fontWeight:600,marginTop:4}}>🧾 Ver recibo</button>}
              </div>
              <div style={{textAlign:"right",flexShrink:0,marginLeft:10}}>
                <div style={{fontWeight:800,fontSize:16,color:"#22c55e"}}>${exp.amount.toFixed(2)}</div>
                <div style={{color:t.text3,fontSize:11,marginBottom:7}}>${(exp.amount/(exp.splitAmong?.length||1)).toFixed(2)}/pessoa</div>
                <div style={{display:"flex",gap:4,justifyContent:"flex-end"}}>
                  <button onClick={()=>openGrp(exp)} className="tap" style={{background:t.card2,border:`1px solid ${t.border}`,color:t.text2,borderRadius:7,padding:"4px 7px",cursor:"pointer",fontSize:11}}>✏️</button>
                  <button onClick={()=>delGrp(exp.id)} className="tap" style={{background:"#ef444415",border:"none",color:"#ef4444",borderRadius:7,padding:"4px 7px",cursor:"pointer",fontSize:11}}>🗑</button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {!data.groupExpenses.length&&<div style={{textAlign:"center",color:t.text3,padding:48,fontSize:14}}>Nenhum gasto registrado ainda</div>}
      </div>
      {showGrpForm&&(
        <div style={modal} onClick={e=>{if(e.target===e.currentTarget){setShowGrpForm(false);setEditGrpId(null);}}}>
          <div style={sheet}>
            {handle}
            <h3 style={{fontWeight:800,fontSize:17,color:t.text,marginBottom:14}}>{editGrpId?"✏️ Editar Gasto":"💸 Novo Gasto do Grupo"}</h3>
            <label style={lbl}>Descrição</label>
            <input style={{...inp,marginBottom:9}} value={grp.desc} onChange={e=>setGrp(p=>({...p,desc:e.target.value}))} placeholder="Ex: Jantar Disney Springs"/>
            <label style={lbl}>Valor (USD $)</label>
            <input type="number" inputMode="decimal" style={{...inp,marginBottom:9,fontSize:22,fontWeight:700}} value={grp.amount} onChange={e=>setGrp(p=>({...p,amount:e.target.value}))} placeholder="0.00"/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:9}}>
              <div><label style={lbl}>Pago por</label><select style={inp} value={grp.paidBy} onChange={e=>setGrp(p=>({...p,paidBy:e.target.value}))}>{MEMBERS.map(m=><option key={m}>{m}</option>)}</select></div>
              <div><label style={lbl}>Categoria</label><select style={inp} value={grp.category} onChange={e=>setGrp(p=>({...p,category:e.target.value}))}>{CATS.map(c=><option key={c}>{c}</option>)}</select></div>
            </div>
            <label style={lbl}>Dividir entre</label>
            <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:14}}>{MEMBERS.map(m=><button key={m} onClick={()=>setGrp(p=>({...p,splitAmong:p.splitAmong.includes(m)?p.splitAmong.filter(x=>x!==m):[...p.splitAmong,m]}))} className="tap" style={{padding:"5px 11px",borderRadius:20,border:`2px solid ${grp.splitAmong.includes(m)?COLORS[m]:t.border}`,background:grp.splitAmong.includes(m)?`${COLORS[m]}20`:"transparent",color:t.text,cursor:"pointer",fontSize:13,fontWeight:600}}>{m}</button>)}</div>
            <label style={lbl}>Recibo (opcional)</label>
            <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={handleReceipt}/>
            <button onClick={()=>fileRef.current.click()} className="tap" style={{width:"100%",padding:"10px",background:t.card2,border:`1.5px dashed ${grp.receipt?"#22c55e":t.border}`,borderRadius:10,color:grp.receipt?"#22c55e":t.text3,cursor:"pointer",fontSize:13,fontWeight:600,marginBottom:grp.receipt?8:16}}>{grp.receipt?"✅ Recibo adicionado — trocar":"📷 Anexar foto do recibo"}</button>
            {grp.receipt&&<div style={{marginBottom:14}}><img src={grp.receipt} alt="recibo" style={{width:"100%",borderRadius:10,maxHeight:140,objectFit:"cover"}}/><button onClick={()=>setGrp(p=>({...p,receipt:null}))} style={{background:"none",border:"none",color:"#ef4444",cursor:"pointer",fontSize:12,marginTop:4}}>× Remover</button></div>}
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>{setShowGrpForm(false);setEditGrpId(null);}} className="tap" style={{flex:1,padding:13,background:t.card2,border:`1px solid ${t.border}`,borderRadius:12,color:t.text2,cursor:"pointer",fontWeight:600,fontSize:14}}>Cancelar</button>
              <button onClick={saveGrp} className="tap" style={{flex:2,padding:13,background:"linear-gradient(135deg,#065f46,#059669)",border:"none",borderRadius:12,color:"#fff",fontWeight:800,cursor:"pointer",fontSize:14}}>{editGrpId?"Salvar":"Adicionar"}</button>
            </div>
          </div>
        </div>
      )}
      {showRec&&<div style={{...modal,alignItems:"center"}} onClick={()=>setShowRec(null)}><div style={{maxWidth:460,width:"92%",padding:12}}><img src={showRec} alt="recibo" style={{width:"100%",borderRadius:16,maxHeight:"78vh",objectFit:"contain"}}/><button onClick={()=>setShowRec(null)} className="tap" style={{width:"100%",marginTop:10,padding:12,background:t.sheet,border:`1px solid ${t.border}`,borderRadius:12,color:t.text,cursor:"pointer",fontWeight:700}}>Fechar</button></div></div>}
    </div>
  );

  // ── PESSOAL ──
  if(tab==="pessoal") return(
    <div style={{minHeight:"100vh",background:t.bg,color:t.text,fontFamily:"-apple-system,'SF Pro Display',sans-serif"}}>
      <style>{css}</style>
      <Hdr title="👤 Meu Orçamento"/>
      <div style={{maxWidth:500,margin:"0 auto",padding:"14px 14px 40px"}}>
        <div style={{background:dark?"linear-gradient(135deg,#1a1744,#0b0f1a)":"linear-gradient(135deg,#ede9fe,#faf5ff)",border:`1.5px solid ${COLORS[me]}33`,borderRadius:20,padding:"18px",marginBottom:14}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:14}}>
            <div><div style={{color:t.text3,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:0.5,marginBottom:5}}>Budget Total</div><div style={{fontWeight:900,fontSize:26,color:t.text}}>${(ud.budget||0).toFixed(0)}</div></div>
            <div style={{textAlign:"right"}}><div style={{color:t.text3,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:0.5,marginBottom:5}}>Gasto</div><div style={{fontWeight:900,fontSize:26,color:"#ef4444"}}>${spent.toFixed(0)}</div></div>
          </div>
          <div style={{background:dark?"#07090f":t.card2,borderRadius:999,height:11,overflow:"hidden",marginBottom:9}}><div style={{height:"100%",width:`${pct}%`,background:rem<0?"#ef4444":pct>80?"#f59e0b":`linear-gradient(90deg,${COLORS[me]},#c084fc)`,transition:"width 0.5s ease",borderRadius:999}}/></div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{fontWeight:800,fontSize:15,color:rem<0?"#ef4444":"#22c55e"}}>{rem<0?"⚠️ Excedeu $"+Math.abs(rem).toFixed(0):"$"+rem.toFixed(0)+" disponível"}</div>
            <button onClick={()=>{setBudgVal(String(ud.budget||""));setShowBudgetForm(true);}} className="tap" style={{background:t.tag,border:`1px solid ${t.border}`,color:t.text2,borderRadius:8,padding:"5px 11px",cursor:"pointer",fontSize:12,fontWeight:600}}>✏️ Editar</button>
          </div>
        </div>
        <button onClick={()=>setShowPersForm(true)} className="tap" style={{width:"100%",background:`linear-gradient(${GRAD[me]})`,border:"none",borderRadius:14,padding:14,cursor:"pointer",fontWeight:800,fontSize:15,color:"#fff",marginBottom:14,boxShadow:`0 4px 18px ${COLORS[me]}33`}}>+ Registrar Gasto Pessoal</button>
        {(ud.personalExpenses||[]).slice().reverse().map(exp=>(
          <div key={exp.id} style={{...card,display:"flex",justifyContent:"space-between",alignItems:"center"}} className="fu">
            <div style={{flex:1,minWidth:0}}><div style={{fontWeight:600,fontSize:14,color:t.text}}>{exp.category.split(" ")[0]} {exp.desc}</div><div style={{color:t.text3,fontSize:11,marginTop:2}}>{exp.date} · {exp.category.split(" ").slice(1).join(" ")}</div></div>
            <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
              <div style={{color:"#ef4444",fontWeight:800,fontSize:15}}>-${exp.amount.toFixed(2)}</div>
              <button onClick={()=>delPers(exp.id)} className="tap" style={{background:"none",border:"none",color:t.text3,cursor:"pointer",fontSize:17}}>×</button>
            </div>
          </div>
        ))}
        {!(ud.personalExpenses||[]).length&&<div style={{textAlign:"center",color:t.text3,padding:40,fontSize:14}}>Nenhum gasto pessoal ainda</div>}
      </div>
      {showPersForm&&<div style={modal} onClick={e=>{if(e.target===e.currentTarget)setShowPersForm(false)}}><div style={sheet}>{handle}<h3 style={{fontWeight:800,fontSize:17,color:t.text,marginBottom:14}}>👤 Gasto Pessoal — {me}</h3><label style={lbl}>Descrição</label><input style={{...inp,marginBottom:9}} value={pers.desc} onChange={e=>setPers(p=>({...p,desc:e.target.value}))} placeholder="Ex: Souvenir Mickey"/><label style={lbl}>Valor (USD $)</label><input type="number" inputMode="decimal" style={{...inp,marginBottom:9,fontSize:22,fontWeight:700}} value={pers.amount} onChange={e=>setPers(p=>({...p,amount:e.target.value}))} placeholder="0.00"/><label style={lbl}>Categoria</label><select style={{...inp,marginBottom:18}} value={pers.category} onChange={e=>setPers(p=>({...p,category:e.target.value}))}>{CATS.map(c=><option key={c}>{c}</option>)}</select><div style={{display:"flex",gap:8}}><button onClick={()=>setShowPersForm(false)} className="tap" style={{flex:1,padding:13,background:t.card2,border:`1px solid ${t.border}`,borderRadius:12,color:t.text2,cursor:"pointer",fontWeight:600,fontSize:14}}>Cancelar</button><button onClick={savePers} className="tap" style={{flex:2,padding:13,background:`linear-gradient(${GRAD[me]})`,border:"none",borderRadius:12,color:"#fff",fontWeight:800,cursor:"pointer",fontSize:14}}>Adicionar</button></div></div></div>}
      {showBudgetForm&&<div style={modal} onClick={e=>{if(e.target===e.currentTarget)setShowBudgetForm(false)}}><div style={sheet}>{handle}<h3 style={{fontWeight:800,fontSize:17,color:t.text,marginBottom:6}}>💰 Meu Budget Pessoal</h3><p style={{color:t.text2,fontSize:13,marginBottom:14}}>Só você vê este valor.</p><label style={lbl}>Budget em USD</label><input type="number" inputMode="decimal" style={{...inp,marginBottom:18,fontSize:24,fontWeight:700}} value={budgVal} onChange={e=>setBudgVal(e.target.value)} placeholder="2000"/><div style={{display:"flex",gap:8}}><button onClick={()=>setShowBudgetForm(false)} className="tap" style={{flex:1,padding:13,background:t.card2,border:`1px solid ${t.border}`,borderRadius:12,color:t.text2,cursor:"pointer",fontWeight:600,fontSize:14}}>Cancelar</button><button onClick={()=>{upd(prev=>({...prev,users:{...prev.users,[me]:{...prev.users[me],budget:parseFloat(budgVal)||0}}}));setShowBudgetForm(false);}} className="tap" style={{flex:2,padding:13,background:`linear-gradient(${GRAD[me]})`,border:"none",borderRadius:12,color:"#fff",fontWeight:800,cursor:"pointer",fontSize:14}}>Salvar</button></div></div></div>}
    </div>
  );

  // ── RESUMO ──
  if(tab==="resumo") return(
    <div style={{minHeight:"100vh",background:t.bg,color:t.text,fontFamily:"-apple-system,'SF Pro Display',sans-serif"}}>
      <style>{css}</style>
      <Hdr title="📊 Resumo Geral"/>
      <div style={{maxWidth:500,margin:"0 auto",padding:"14px 14px 40px"}}>
        <div style={card} className="fu">
          <div style={{fontWeight:800,marginBottom:12,color:"#f59e0b",fontSize:12,textTransform:"uppercase",letterSpacing:0.5}}>💰 Gastos por Pessoa</div>
          {MEMBERS.map(m=>{const paid=data.groupExpenses.filter(e=>e.paidBy===m).reduce((s,e)=>s+e.amount,0);const share=data.groupExpenses.reduce((s,e)=>e.splitAmong?.includes(m)?s+e.amount/e.splitAmong.length:s,0);const diff=paid-share;return(
            <div key={m} style={{display:"flex",alignItems:"center",gap:10,marginBottom:9,padding:"9px 11px",background:t.card2,borderRadius:12,border:`1px solid ${t.border}`}}>
              <Av name={m} size={32}/>
              <div style={{flex:1}}><div style={{fontWeight:700,fontSize:13,marginBottom:2,color:t.text}}>{m}</div><div style={{fontSize:11,color:t.text3}}>Pagou <span style={{color:"#22c55e",fontWeight:700}}>${paid.toFixed(0)}</span> · Cota <span style={{color:"#f59e0b",fontWeight:700}}>${share.toFixed(0)}</span></div></div>
              <div style={{fontWeight:800,fontSize:14,color:diff>0.5?"#22c55e":diff<-0.5?"#ef4444":t.text3}}>{diff>0.5?"+":""}{diff.toFixed(0)}</div>
            </div>
          );})}
        </div>
        <div style={card}>
          <div style={{fontWeight:800,marginBottom:12,color:"#f59e0b",fontSize:12,textTransform:"uppercase",letterSpacing:0.5}}>📂 Por Categoria</div>
          {CATS.map(cat=>{const total=data.groupExpenses.filter(e=>e.category===cat).reduce((s,e)=>s+e.amount,0);if(!total)return null;const p=grpTotal?Math.round((total/grpTotal)*100):0;return(
            <div key={cat} style={{marginBottom:10}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:13,fontWeight:600,color:t.text}}>{cat}</span><span style={{fontWeight:800,color:"#22c55e",fontSize:13}}>${total.toFixed(2)} <span style={{color:t.text3,fontWeight:400,fontSize:11}}>({p}%)</span></span></div>
              <div style={{background:t.card2,borderRadius:999,height:6}}><div style={{height:"100%",width:`${p}%`,background:"linear-gradient(90deg,#22c55e,#818cf8)",borderRadius:999}}/></div>
            </div>
          );})}
          {!data.groupExpenses.length&&<div style={{color:t.text3,fontSize:13}}>Sem gastos ainda</div>}
        </div>
        <div style={card}>
          <div style={{fontWeight:800,marginBottom:12,color:"#f59e0b",fontSize:12,textTransform:"uppercase",letterSpacing:0.5}}>✈️ Estatísticas</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {[["🗺️","Atividades",data.itinerary.length],["✅","Confirmadas",data.itinerary.filter(i=>i.status==="confirmed").length],["💸","Lançamentos",data.groupExpenses.length],["👥","Viajantes",MEMBERS.length]].map(([ic,l,v])=>(
              <div key={l} style={{background:t.card2,borderRadius:12,padding:"13px",textAlign:"center",border:`1px solid ${t.border}`}}>
                <div style={{fontSize:21,marginBottom:4}}>{ic}</div><div style={{fontWeight:900,fontSize:21,color:t.text}}>{v}</div><div style={{color:t.text3,fontSize:11,marginTop:2}}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return null;
}