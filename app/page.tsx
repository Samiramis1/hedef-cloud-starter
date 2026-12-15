 "use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Goal = {id:string; title:string; exam_type:string; current_value:number; target_value:number};
type Question = {id:string; title:string; subject:string|null; solution:string|null; visibility:string; image_path:string|null; solution_image_path:string|null};
type Exam = {id:string; title:string; exam_type:string; total_net:number; exam_date:string};
type Task = {id:string; title:string; due_date:string|null; completed:boolean};

export default function Home() {
 const [session,setSession] = useState<any>(null);
 const [profile,setProfile] = useState<any>(null);
 const [tab,setTab] = useState("overview");
 const [goals,setGoals] = useState<Goal[]>([]);
 const [questions,setQuestions] = useState<Question[]>([]);
 const [exams,setExams] = useState<Exam[]>([]);
 const [tasks,setTasks] = useState<Task[]>([]);
 const [busy,setBusy] = useState(false);
 const [message,setMessage] = useState("");
 const [email,setEmail] = useState("");
 const [password,setPassword] = useState("");
 const [newPassword,setNewPassword] = useState("");
 const [recoveryMode,setRecoveryMode] = useState(false);
 const [resetMode,setResetMode] = useState(false);
 const [fullName,setFullName] = useState("");
 const [examTrack,setExamTrack] = useState("YKS");
 const [goalTitle,setGoalTitle] = useState("");
 const [goalType,setGoalType] = useState("TYT");
 const [goalCurrent,setGoalCurrent] = useState("0");
 const [goalTarget,setGoalTarget] = useState("30");
 const [qTitle,setQTitle] = useState("");
 const [qSubject,setQSubject] = useState("");
 const [qSolution,setQSolution] = useState("");
 const [qVisibility,setQVisibility] = useState("private");
 const [qFile,setQFile] = useState<File|null>(null);
 const [qSolutionFile,setQSolutionFile] = useState<File|null>(null);
 const [examTitle,setExamTitle] = useState("");
 const [examType,setExamType] = useState("TYT");
 const [examNet,setExamNet] = useState("");
 const [examDate,setExamDate] = useState(new Date().toISOString().slice(0,10));
 const [taskTitle,setTaskTitle] = useState("");
 const [taskDate,setTaskDate] = useState("");

 useEffect(()=>{
  if(!supabase){setMessage("Supabase ayarları eksik. .env.local dosyasını doldur.");return;}
  supabase.auth.getSession().then(({data})=>setSession(data.session));
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event,s)=>{setSession(s);if(event==="PASSWORD_RECOVERY")setRecoveryMode(true);});
  return ()=>subscription.unsubscribe();
 },[]);
 useEffect(()=>{if(session?.user) loadData();},[session]);
 async function loadData(){
  if(!supabase)return;
  const uid=session.user.id;
  const [p,g,q,e,t]=await Promise.all([
   supabase.from("profiles").select("*").eq("id",uid).single(),
   supabase.from("goals").select("*").eq("user_id",uid).order("created_at",{ascending:false}),
   supabase.from("questions").select("*").eq("user_id",uid).order("created_at",{ascending:false}),
   supabase.from("exams").select("*").eq("user_id",uid).order("exam_date",{ascending:false}),
   supabase.from("study_tasks").select("*").eq("user_id",uid).order("due_date",{ascending:true})
  ]);
  if(p.data)setProfile(p.data); if(g.data)setGoals(g.data); if(q.data)setQuestions(q.data); if(e.data)setExams(e.data); if(t.data)setTasks(t.data);
 }
 async function auth(mode:"signin"|"signup"){
  if(!supabase)return;
  setBusy(true);setMessage("");
  const result=mode==="signup"
   ? await supabase.auth.signUp({email,password,options:{data:{full_name:fullName,exam_track:examTrack}}})
   : await supabase.auth.signInWithPassword({email,password});
  setBusy(false);
  if(result.error)setMessage(result.error.message);
  else if(mode==="signup"&&!result.data.session)setMessage("Kayıt oluşturuldu. E-posta doğrulama bağlantısını kontrol et.");
  else setMessage("Giriş başarılı.");
 }
 async function sendPasswordReset(){
  if(!supabase)return;
  if(!email.trim()){setMessage("Önce e-posta adresini gir.");return;}
  setBusy(true);setMessage("");
  const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin});
  setBusy(false);
  if(error)setMessage(error.message);
  else setMessage("Şifre sıfırlama bağlantısı e-posta adresine gönderildi. Gelen kutunu ve spam klasörünü kontrol et.");
 }
 async function saveNewPassword(){
  if(!supabase)return;
  if(newPassword.length<8){setMessage("Yeni şifre en az 8 karakter olmalı.");return;}
  setBusy(true);setMessage("");
  const {error}=await supabase.auth.updateUser({password:newPassword});
  setBusy(false);
  if(error)setMessage(error.message);
  else{setRecoveryMode(false);setResetMode(false);setNewPassword("");setPassword("");setMessage("Şifren başarıyla güncellendi.");}
 }
 async function addGoal(e:React.FormEvent){e.preventDefault();if(!supabase||!session)return;const {error}=await supabase.from("goals").insert({user_id:session.user.id,title:goalTitle,exam_type:goalType,current_value:Number(goalCurrent),target_value:Number(goalTarget)});if(error)setMessage(error.message);else{setGoalTitle("");await loadData();}}
 async function addQuestion(e:React.FormEvent){
  e.preventDefault();if(!supabase||!session)return;
  const allowed=["image/jpeg","image/png","image/webp"];
  for(const file of [qFile,qSolutionFile]){
   if(file&&(file.size>8*1024*1024||!allowed.includes(file.type))){
    setMessage("Fotoğraflar JPG, PNG veya WEBP olmalı ve en fazla 8 MB olabilir.");return;
   }
  }
  const uploaded:string[]=[];
  async function uploadQuestionImage(file:File|null){
   if(!file)return null;
   const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
   const path=`${session.user.id}/${crypto.randomUUID()}.${ext}`;
   const {error}=await supabase!.storage.from("question-images").upload(path,file,{upsert:false,contentType:file.type});
   if(error)throw error;
   uploaded.push(path);return path;
  }
  setBusy(true);setMessage("");
  try{
   const questionPath=await uploadQuestionImage(qFile);
   const solutionPath=await uploadQuestionImage(qSolutionFile);
   const {error}=await supabase.from("questions").insert({
    user_id:session.user.id,title:qTitle,subject:qSubject||null,
    solution:qSolution||null,visibility:qVisibility,
    image_path:questionPath,solution_image_path:solutionPath
   });
   if(error)throw error;
   setQTitle("");setQSubject("");setQSolution("");setQFile(null);setQSolutionFile(null);
   setMessage("Soru arşive kaydedildi.");await loadData();
  }catch(error:any){
   if(uploaded.length)await supabase.storage.from("question-images").remove(uploaded);
   setMessage(error.message||"Soru kaydedilemedi.");
  }finally{setBusy(false);}
 }
 async function addExam(e:React.FormEvent){e.preventDefault();if(!supabase||!session)return;const {error}=await supabase.from("exams").insert({user_id:session.user.id,title:examTitle,exam_type:examType,total_net:Number(examNet),exam_date:examDate});if(error)setMessage(error.message);else{setExamTitle("");setExamNet("");await loadData();}}
 async function addTask(e:React.FormEvent){e.preventDefault();if(!supabase||!session)return;const {error}=await supabase.from("study_tasks").insert({user_id:session.user.id,title:taskTitle,due_date:taskDate||null});if(error)setMessage(error.message);else{setTaskTitle("");setTaskDate("");await loadData();}}
 async function toggleTask(task:Task){if(!supabase)return;await supabase.from("study_tasks").update({completed:!task.completed}).eq("id",task.id);await loadData();}
 async function deleteRow(table:string,id:string){if(!supabase)return;await supabase.from(table).delete().eq("id",id);await loadData();}
 async function updateGoal(g:Goal){const next=prompt("Güncel değer",String(g.current_value));if(next===null||!supabase||!Number.isFinite(Number(next)))return;await supabase.from("goals").update({current_value:Number(next)}).eq("id",g.id);await loadData();}
 async function imageUrl(path:string|null){if(!supabase||!path)return "";const {data}=await supabase.storage.from("question-images").createSignedUrl(path,300);return data?.signedUrl||"";}

 if(recoveryMode)return <main className="auth-wrap"><section className="auth-card"><div className="brand"><span className="brand-icon">H</span><span>HEDEF</span></div><h1>Yeni şifreni belirle</h1><label>Yeni şifre<input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="En az 8 karakter"/></label><button disabled={busy} onClick={saveNewPassword}>Şifremi güncelle</button>{message&&<p className="notice">{message}</p>}</section></main>;
 if(!session)return <main className="auth-wrap"><section className="auth-card"><div className="brand"><span className="brand-icon">H</span><span>HEDEF</span></div><p className="muted">YKS ve LGS yolculuğunun kontrolü sende.</p><h1>{resetMode?"Şifreni sıfırla":"Hesabına giriş yap"}</h1>
  <label>E-posta<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="ornek@eposta.com"/></label>
  {resetMode?<><button disabled={busy} onClick={sendPasswordReset}>Sıfırlama bağlantısı gönder</button><button className="link" onClick={()=>{setResetMode(false);setMessage("");}}>Giriş ekranına dön</button></>:<>
  <label>Şifre<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="En az 8 karakter"/></label>
  <div className="signup-fields"><label>Ad soyad<input value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Adın soyadın"/></label><label>Hazırlandığın sınav<select value={examTrack} onChange={e=>setExamTrack(e.target.value)}><option>YKS</option><option>LGS</option></select></label></div>
  <div className="actions"><button disabled={busy} onClick={()=>auth("signin")}>Giriş yap</button><button className="secondary" disabled={busy} onClick={()=>auth("signup")}>Kayıt ol</button></div>
  <button type="button" className="link" onClick={()=>{setResetMode(true);setMessage("");}}>Şifremi unuttum</button></>}
  {message&&<p className="notice">{message}</p>}
  <small>Hesap oluşturarak kullanım koşullarını ve gizlilik politikasını kabul etmiş olursun. Üretim öncesinde bu metinler tamamlanmalıdır.</small>
 </section></main>;

 const nav=[["overview","Genel Bakış"],["goals","Hedeflerim"],["questions","Soru Defterim"],["exams","Denemelerim"],["tasks","Çalışma Planım"],["community","Topluluk"]];
 return <div className="shell"><aside className="sidebar"><div className="brand"><span className="brand-icon">H</span> HEDEF</div><nav>{nav.map(([id,label])=><button key={id} className={tab===id?"selected":""} onClick={()=>setTab(id)}>{label}</button>)}</nav><div className="side-foot">Her gün biraz daha ileri.</div></aside>
 <main className="content"><header className="top"><div><span className="muted">ÖĞRENCİ PANELİ</span><h1>{nav.find(x=>x[0]===tab)?.[1]}</h1></div><div className="user"><span>{profile?.full_name||session.user.email}</span><button className="outline" onClick={()=>supabase?.auth.signOut()}>Çıkış</button></div></header>
 {message&&<div className="notice">{message}<button className="link" onClick={()=>setMessage("")}>Kapat</button></div>}
 {tab==="overview"&&<><section className="hero"><span>BUGÜNÜN ODAĞI</span><h2>Küçük adımlar, büyük hedefler.</h2><p>Hedeflerini takip et, çalışmanı kaydet, gelişimini gör.</p></section><div className="stats"><Stat label="Aktif hedef" value={goals.length}/><Stat label="Soru arşivi" value={questions.length}/><Stat label="Deneme" value={exams.length}/><Stat label="Tamamlanan görev" value={tasks.filter(t=>t.completed).length}/></div><div className="panel"><h2>Hedeflerime ilerleme</h2>{goals.length?goals.map(g=><GoalRow key={g.id} goal={g}/>):<p className="muted">Henüz hedef eklemedin.</p>}</div></>}
 {tab==="goals"&&<><div className="panel"><h2>Yeni hedef oluştur</h2><form onSubmit={addGoal} className="form-grid"><label>Hedef adı<input required value={goalTitle} onChange={e=>setGoalTitle(e.target.value)} placeholder="Örn. TYT Matematik 25 net"/></label><label>Sınav türü<select value={goalType} onChange={e=>setGoalType(e.target.value)}><option>TYT</option><option>AYT</option><option>YDT</option><option>LGS</option><option>Kişisel</option></select></label><label>Mevcut değer<input type="number" min="0" value={goalCurrent} onChange={e=>setGoalCurrent(e.target.value)}/></label><label>Hedef değer<input type="number" min="1" required value={goalTarget} onChange={e=>setGoalTarget(e.target.value)}/></label><button>Hedefi kaydet</button></form></div><div className="panel"><h2>Hedef listem</h2>{goals.map(g=><div className="row" key={g.id}><GoalRow goal={g}/><button className="secondary" onClick={()=>updateGoal(g)}>Güncelle</button><button className="danger" onClick={()=>deleteRow("goals",g.id)}>Sil</button></div>)}</div></>}
 {tab==="questions"&&<><div className="panel"><h2>Soru fotoğrafı ve çözüm ekle</h2><form onSubmit={addQuestion} className="form-grid"><label>Soru başlığı<input required value={qTitle} onChange={e=>setQTitle(e.target.value)} placeholder="Örn. Parabol sorusu"/></label><label>Ders / konu<input value={qSubject} onChange={e=>setQSubject(e.target.value)} placeholder="Matematik / Parabol"/></label><label className="full">Soru fotoğrafı<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setQFile(e.target.files?.[0]||null)}/></label><label className="full">Çözüm fotoğrafı (isteğe bağlı)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setQSolutionFile(e.target.files?.[0]||null)}/></label><label className="full">Çözümüm<textarea value={qSolution} onChange={e=>setQSolution(e.target.value)} placeholder="Çözüm adımlarını yaz..."/></label><label>Paylaşım<select value={qVisibility} onChange={e=>setQVisibility(e.target.value)}><option value="private">Özel — sadece ben</option><option value="public">Herkese açık</option></select></label><button disabled={busy}>Arşive kaydet</button></form></div><div className="panel"><h2>Soru arşivim</h2>{questions.map(q=><QuestionCard key={q.id} q={q} onDelete={()=>deleteRow("questions",q.id)} getImage={imageUrl}/>)}</div></>}
 {tab==="exams"&&<><div className="panel"><h2>Deneme sonucu ekle</h2><form onSubmit={addExam} className="form-grid"><label>Deneme adı<input required value={examTitle} onChange={e=>setExamTitle(e.target.value)}/></label><label>Sınav<select value={examType} onChange={e=>setExamType(e.target.value)}><option>TYT</option><option>AYT</option><option>YDT</option><option>LGS</option></select></label><label>Toplam net<input required type="number" step=".25" min="0" value={examNet} onChange={e=>setExamNet(e.target.value)}/></label><label>Tarih<input required type="date" value={examDate} onChange={e=>setExamDate(e.target.value)}/></label><button>Kaydet</button></form></div><div className="panel"><h2>Deneme geçmişim</h2>{exams.map(x=><div className="row" key={x.id}><div><b>{x.title}</b><p className="muted">{x.exam_type} · {x.exam_date}</p></div><b>{x.total_net} net</b><button className="danger" onClick={()=>deleteRow("exams",x.id)}>Sil</button></div>)}</div></>}
 {tab==="tasks"&&<><div className="panel"><h2>Çalışma görevi ekle</h2><form onSubmit={addTask} className="form-grid"><label>Görev<input required value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} placeholder="40 problem sorusu çöz"/></label><label>Tarih<input type="date" value={taskDate} onChange={e=>setTaskDate(e.target.value)}/></label><button>Görev ekle</button></form></div><div className="panel"><h2>Görevlerim</h2>{tasks.map(t=><div className="row" key={t.id}><label className="check"><input type="checkbox" checked={t.completed} onChange={()=>toggleTask(t)}/><span className={t.completed?"done":""}>{t.title}<small>{t.due_date||"Tarih yok"}</small></span></label><button className="danger" onClick={()=>deleteRow("study_tasks",t.id)}>Sil</button></div>)}</div></>}
 {tab==="community"&&<div className="panel"><span className="tag">Topluluk modülü — sonraki faz</span><h2>Birlikte öğren, birlikte ilerle.</h2><p className="muted">Herkese açık gönderiler, yorumlar, raporlama ve moderasyon güvenlik kontrolleri tamamlandığında etkinleştirilecek. LGS öğrencileri için yaşa uygun koruma ve mesajlaşma kısıtları ayrıca uygulanmalıdır.</p></div>}
 <footer>HEDEF · YKS & LGS hazırlık platformu <span>İlk geliştirme sürümü</span></footer></main><nav className="mobile-nav" aria-label="Mobil ana menü">{nav.map(([id,label])=><button key={id} type="button" className={tab===id?"active":""} aria-current={tab===id?"page":undefined} onClick={()=>setTab(id)}><span className="mobile-nav-icon">{id==="overview"?"⌂":id==="goals"?"◎":id==="questions"?"▤":id==="exams"?"▥":id==="tasks"?"☑":"◉"}</span><span>{label}</span></button>)}</nav></div>;
}
function Stat({label,value}:{label:string;value:number}){return <div className="stat"><span>{label}</span><b>{value}</b></div>}
function GoalRow({goal}:{goal:Goal}){const pct=Math.min(100,Math.round(goal.current_value/goal.target_value*100));return <div className="goal"><div className="goal-top"><b>{goal.title}</b><span>{goal.current_value}/{goal.target_value} · {pct}%</span></div><div className="progress"><i style={{width:pct+"%"}}/></div></div>}
function QuestionCard({q,onDelete,getImage}:{q:Question;onDelete:()=>void;getImage:(p:string|null)=>Promise<string>}){
 const [questionUrl,setQuestionUrl]=useState("");const [solutionUrl,setSolutionUrl]=useState("");
 useEffect(()=>{let active=true;getImage(q.image_path).then(url=>{if(active)setQuestionUrl(url)});getImage(q.solution_image_path).then(url=>{if(active)setSolutionUrl(url)});return()=>{active=false};},[q.image_path,q.solution_image_path]);
 return <article className="question"><div><b>{q.title}</b><p className="muted">{q.subject||"Konu belirtilmedi"} · {q.visibility==="public"?"Herkese açık":"Özel"}</p>
 {questionUrl&&<div><p><b>Soru fotoğrafı</b></p><img src={questionUrl} alt="Yüklenen soru"/></div>}
 <p>{q.solution||"Çözüm notu eklenmedi."}</p>
 {solutionUrl&&<div><p><b>Çözüm fotoğrafı</b></p><img src={solutionUrl} alt="Yüklenen çözüm"/></div>}
 </div><button className="danger" onClick={onDelete}>Sil</button></article>
}
