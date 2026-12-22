"use strict";
const $ = id => document.getElementById(id);
const fmt = (value, digits = 1) => new Intl.NumberFormat("uk-UA", { maximumFractionDigits: digits }).format(value);
const signed = (value, digits = 1) => `${value > 0 ? "+" : ""}${fmt(value, digits)}`;
const shortLabel = id => ({ BASELINE:"Базова система", LLM:"LLM", RAG:"RAG", KG_LLM:"KG + LLM" }[id] || id);
const storeKey = "ai-evaluation-mcp-history-v2";
let rows = [], history = [], latestScenario = null;
try {
  const saved = JSON.parse(localStorage.getItem(storeKey) || "[]");
  if (Array.isArray(saved)) history = saved.filter(x => x && ["direct","groq"].includes(x.mode) &&
    typeof x.query === "string" && typeof x.time === "string" && x.result && Array.isArray(x.trace)).slice(0,50);
} catch (_) { $("storage-message").hidden = false; }

function node(tag, text, cls) {
  const n = document.createElement(tag);
  if (text !== undefined && text !== null) n.textContent = String(text);
  if (cls) n.className = cls;
  return n;
}
function error(id, text) {
  const target = $(id);
  target.textContent = text || "";
  target.hidden = !text;
}
async function request(path, options = {}) {
  const res = await fetch(path, {cache:"no-store", ...options});
  let data;
  try { data = await res.json(); } catch (_) { throw new Error("Сервер повернув неочікувану відповідь."); }
  if (!res.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail :
      "Некоректний запит. Перевірте параметри.");
  }
  return data;
}
function busy(button, state, label) {
  if (state) {
    button.dataset.previous = button.textContent;
    button.textContent = label;
    button.disabled = true;
  } else {
    button.textContent = button.dataset.previous || button.textContent;
    button.disabled = false;
  }
}
function kpi(label, value, caption, emphasis = false) {
  const card = node("article", null, "kpi" + (emphasis ? " emphasis" : ""));
  card.append(node("p",label),node("strong",value),node("small",caption));
  return card;
}
function renderKpis() {
  const maxIdx = rows.reduce((a,b)=>a.efficiency_index>=b.efficiency_index?a:b);
  const maxAcc = rows.reduce((a,b)=>a.metrics.accuracy_percent>=b.metrics.accuracy_percent?a:b);
  const minTime = rows.reduce((a,b)=>a.metrics.mean_latency_seconds<=b.metrics.mean_latency_seconds?a:b);
  $("kpis").replaceChildren(
    kpi("Конфігурації",rows.length,`${rows[0].metrics.sample_size} завдань на кожну`),
    kpi("Найвищий індекс",fmt(maxIdx.efficiency_index),shortLabel(maxIdx.metrics.id) + " · 0–100",true),
    kpi("Найвища точність",fmt(maxAcc.metrics.accuracy_percent)+"%",shortLabel(maxAcc.metrics.id)),
    kpi("Найкоротший час",fmt(minTime.metrics.mean_latency_seconds)+" с",shortLabel(minTime.metrics.id))
  );
}
const metricTypes = {
  index: {value:r=>r.efficiency_index, hint:"Індекс ефективності (0–100) · більше краще", unit:"", domain:100},
  accuracy: {value:r=>r.metrics.accuracy_percent, hint:"Точність (%) · більше краще", unit:"%",domain:100},
  success: {value:r=>r.metrics.success_percent, hint:"Успішність (%) · більше краще",unit:"%",domain:100},
  latency: {value:r=>r.metrics.mean_latency_seconds, hint:"Середній час (с) · менше краще",unit:" с",lower:true}
};
function renderChart() {
  if (!rows.length) return;
  const t = metricTypes[$("metric").value] || metricTypes.index;
  const values=rows.map(t.value), domain=t.domain || Math.max(...values)*1.12 || 1;
  const best=t.lower?Math.min(...values):Math.max(...values);
  $("metric-hint").textContent=t.hint;
  const chart = $("chart");
  chart.replaceChildren();
  rows.forEach((r, i)=>{
    const row=node("div",null,"chart-row");
    const track=node("div",null,"chart-track");
    const bar=node("div",null,"chart-bar"+(values[i]===best?" best":""));
    bar.style.width=`${Math.max(0,Math.min(100,values[i]/domain*100))}%`;
    track.append(bar);
    row.append(node("span",shortLabel(r.metrics.id),"chart-label"),track,node("span",fmt(values[i])+t.unit,"chart-value"));
    chart.append(row);
  });
}
function renderTable(){
  const max=Math.max(...rows.map(r=>r.efficiency_index));
  const tbody=$("metrics-table").querySelector("tbody");
  tbody.replaceChildren(...rows.map(r=>{
    const tr=node("tr"), m=r.metrics;
    tr.append(node("td",shortLabel(m.id)),node("td",fmt(m.accuracy_percent)+"%"),node("td",fmt(m.success_percent)+"%"),
      node("td",fmt(m.mean_latency_seconds)),node("td",fmt(r.efficiency_index),r.efficiency_index===max?"best-value":""));
    return tr;
  }));
}
function resetWeights() {
  if (!rows.length) return;
  const w=rows[0].weights;
  $("w-accuracy").value=Math.round(w.accuracy*1000000)/10000;
  $("w-success").value=Math.round(w.success*1000000)/10000;
  $("w-speed").value=Math.round(w.speed*1000000)/10000;
  updateTotal();
  latestScenario=null;
  $("preview-results").replaceChildren(node("p","Змініть ваги та розрахуйте сценарій.","muted small"));
  error("weight-error","");
}
function weights(){
  const fields=["w-accuracy","w-success","w-speed"].map(id=>$(id));
  return fields.map(x=>x.value.trim()===""?NaN:Number(x.value));
}
function updateTotal(){
  const vals=weights(),total=vals.reduce((a,b)=>a+b,0);
  const valid=vals.every(x=>Number.isFinite(x)&&x>=0&&x<=100)&&Math.abs(total-100)<1e-6;
  $("weight-total").textContent=Number.isFinite(total)?fmt(total,4)+"%":"—";
  $("weight-total").parentElement.classList.toggle("invalid",!valid);
  return valid;
}
function preview(){
  if (!rows.length) return;
  if(!updateTotal()){error("weight-error","Кожна вага має бути від 0 до 100%, сума — 100%.");return;}
  error("weight-error","");
  const [a,s,t]=weights();
  const items=rows.map(r=>{
    const m=r.metrics;
    const speed=Math.max(0,1-m.mean_latency_seconds/r.latency_limit_seconds);
    return {configuration:m.id,index:Number((a*m.correct/m.sample_size+s*m.successful/m.sample_size+t*speed).toFixed(6))};
  });
  latestScenario={mode:"local_what_if",synthetic:true,weights_percent:{accuracy:a,success:s,speed:t},items};
  const max=Math.max(...items.map(x=>x.index));
  const panel=$("preview-results");
  panel.replaceChildren(node("p","Умовний індекс 0–100","small muted"));
  items.forEach(x=>{
    const line=node("div",null,"preview-line");
    line.append(node("span",shortLabel(x.configuration)),node("strong",fmt(x.index),x.index===max?"winner":""));
    panel.append(line);
  });
}
function renderTrace(trace,result,context) {
  $("trace-context").textContent=context;
  const list=$("trace");list.replaceChildren();
  trace.forEach(x=>{
    const li=node("li"), data=x.data;
    li.append(node("p",x.event,"event"));
    li.append(node("pre",Array.isArray(data)?data.join("\n"):JSON.stringify(data,null,2)));
    list.append(li);
  });
  $("raw-result").textContent=JSON.stringify(result,null,2);
  $("raw-details").hidden=false;
}
function delta(label,value,help,good){
  const el=node("div",null,"delta");
  el.append(node("p",label),node("strong",value,good===true?"positive":good===false?"negative":""),node("small",help));
  return el;
}
function comparisonPanel(r) {
  const fragment=document.createDocumentFragment();
  fragment.append(node("p",`${shortLabel(r.candidate.metrics.id)} − ${shortLabel(r.reference.metrics.id)}`,"comparison-heading"));
  const g=node("div",null,"delta-grid");
  const positive=n=>n===0?undefined:n>0;
  g.append(
    delta("Точність",signed(r.accuracy_delta_pp)+" в. п.",`${fmt(r.candidate.metrics.accuracy_percent)}% проти ${fmt(r.reference.metrics.accuracy_percent)}%`,positive(r.accuracy_delta_pp)),
    delta("Успішність",signed(r.success_delta_pp)+" в. п.",`${fmt(r.candidate.metrics.success_percent)}% проти ${fmt(r.reference.metrics.success_percent)}%`,positive(r.success_delta_pp)),
    delta("Скорочення часу",signed(r.latency_reduction_percent,2)+"%",`${fmt(r.candidate.metrics.mean_latency_seconds)} с проти ${fmt(r.reference.metrics.mean_latency_seconds)} с`,positive(r.latency_reduction_percent)),
    delta("Зміна індексу",signed(r.efficiency_delta),`${fmt(r.candidate.efficiency_index)} проти ${fmt(r.reference.efficiency_index)}`,positive(r.efficiency_delta))
  );
  fragment.append(g,node("p","Різниці обчислені зі знаком кандидат мінус еталон; додатне скорочення часу означає прискорення.","footnote"));
  return fragment;
}
function resultPanel(r){
  if(r.candidate && r.reference) return comparisonPanel(r);
  const m=r.metrics || r, frag=document.createDocumentFragment();
  frag.append(node("p",shortLabel(m.id),"comparison-heading"));
  const g=node("div",null,"delta-grid");
  g.append(delta("Точність",fmt(m.accuracy_percent)+"%",`${m.correct} із ${m.sample_size}`),
    delta("Успішність",fmt(m.success_percent)+"%",`${m.successful} із ${m.sample_size}`),
    delta("Середній час",fmt(m.mean_latency_seconds)+" с","Синтетичне значення"));
  if(typeof r.efficiency_index==="number") g.append(delta("Умовний індекс",fmt(r.efficiency_index),"Шкала 0–100"));
  frag.append(g);
  return frag;
}
function writeHistory(){
  try { localStorage.setItem(storeKey,JSON.stringify(history)); } catch (_) { $("storage-message").hidden=false; }
}
function addHistory(mode,query,report){
  history.unshift({mode,query,time:new Date().toISOString(),result:report.result,trace:report.trace,
    answer:report.answer||null,explanation_error:report.explanation_error||null});
  history=history.slice(0,50);
  writeHistory();renderHistory();
}
function toolName(entry){
  return entry.trace.find(t=>t.event==="MCP tools/call")?.data?.name || "—";
}
function renderHistory(){
  $("history-count").textContent=`${history.length} / 50 останніх запитів`;
  $("export").disabled=!(history.length||rows.length);
  $("clear").disabled=!history.length;
  const body=$("history-table").querySelector("tbody");
  body.replaceChildren();
  if(!history.length){const tr=node("tr"),td=node("td","Журнал порожній.");td.colSpan=5;tr.append(td);body.append(tr);return;}
  history.forEach((entry)=>{
    const tr=node("tr"), date=new Date(entry.time);
    tr.append(node("td",Number.isNaN(date.valueOf())?"—":date.toLocaleString("uk-UA",{dateStyle:"short",timeStyle:"short"})),
      node("td",entry.mode==="groq"?"Groq":"Прямий MCP"),node("td",entry.query),node("td",toolName(entry)));
    const td=node("td"), b=node("button","Переглянути","history-open");b.type="button";
    b.addEventListener("click",()=>{
      renderTrace(entry.trace,entry.result,"Запис із журналу · "+(entry.mode==="groq"?"Groq":"Прямий MCP"));
      if(entry.mode==="direct"){
        $("candidate").value=entry.result.candidate.metrics.id;
        $("reference").value=entry.result.reference.metrics.id;
        $("comparison").replaceChildren(comparisonPanel(entry.result));
        $("compare").scrollIntoView({behavior:"smooth"});
      } else {
        renderChat(entry.query,entry);
        $("agent").scrollIntoView({behavior:"smooth"});
      }
    });
    td.append(b);tr.append(td);body.append(tr);
  });
}
function exportJson(){
  const data={exported_at:new Date().toISOString(),synthetic:true,dashboard:rows,scenario:latestScenario,history};
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
  const a=node("a");a.href=url;a.download="ai-evaluation-results.json";document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function renderChat(question,report){
  const out=$("chat-output");out.replaceChildren(node("p",question,"query"));
  if(report.answer){
    out.append(node("h4","Пояснення Groq (звіряйте з MCP)"),node("p",report.answer,"answer"));
  } else {
    out.append(node("p","Пояснення недоступне. "+(report.explanation_error||"Фактичний результат MCP показано нижче."),"muted"));
  }
  out.append(node("h4","Фактичні дані MCP"),resultPanel(report.result));
}
async function load(){
  busy($("refresh"),true,"Оновлення…");error("global-error","");
  $("mcp-state").textContent="Підключення MCP…";
  $("mcp-state").closest(".sidebar-foot").classList.remove("online","offline");
  try {
    const payload=await request("/api/dashboard");
    rows=payload.configurations;
    if(!Array.isArray(rows)||!rows.length||!payload.synthetic) throw new Error("Немає синтетичних даних.");
    renderKpis();renderChart();renderTable();resetWeights();renderHistory();
    $("preview").disabled=false;$("reset-weights").disabled=false;
    $("mcp-state").textContent="MCP підключено";
    $("mcp-state").closest(".sidebar-foot").classList.add("online");
    renderTrace(payload.trace,rows,"Огляд даних · прямі MCP-виклики");
  }catch(e){
    error("global-error",e.message);$("mcp-state").textContent="MCP недоступний";
    $("mcp-state").closest(".sidebar-foot").classList.add("offline");
    if(!rows.length) $("chart").replaceChildren(node("p","Не вдалося отримати показники.","muted"));
  }finally{busy($("refresh"),false);}
  try{
    const status=await request("/api/status");
    $("groq-status").textContent=status.groq_configured?"Groq налаштовано · "+status.model:
       "Groq не налаштовано · додайте ключ у .env";
  }catch(_){$("groq-status").textContent="Статус Groq недоступний";}
}
$("metric").addEventListener("change",renderChart);
$("refresh").addEventListener("click",load);
["w-accuracy","w-success","w-speed"].forEach(id=>$(id).addEventListener("input",()=>{
  updateTotal();error("weight-error","");latestScenario=null;
  $("preview-results").replaceChildren(node("p","Ваги змінено. Виконайте перерахунок.","muted small"));
}));
$("preview").addEventListener("click",preview);
$("reset-weights").addEventListener("click",resetWeights);
$("swap").addEventListener("click",()=>{const a=$("candidate").value;$("candidate").value=$("reference").value;$("reference").value=a;});
$("compare-form").addEventListener("submit",async e=>{
  e.preventDefault();error("compare-error","");
  const candidate=$("candidate").value,reference=$("reference").value;
  if(candidate===reference){error("compare-error","Оберіть різні конфігурації.");return;}
  busy($("compare-submit"),true,"Обчислення…");
  try{
    const result=await request("/api/compare?"+new URLSearchParams({candidate,reference}));
    $("comparison").replaceChildren(comparisonPanel(result.result));
    renderTrace(result.trace,result.result,"Пряме порівняння через MCP");
    addHistory("direct",`${candidate} − ${reference}`,result);
  }catch(err){error("compare-error",err.message);}
  finally{busy($("compare-submit"),false);}
});
document.querySelectorAll("[data-prompt]").forEach(el=>el.addEventListener("click",()=>{$("prompt").value=el.dataset.prompt;$("prompt").focus();}));
$("chat-form").addEventListener("submit",async e=>{
  e.preventDefault();error("chat-error","");
  const question=$("prompt").value.trim();
  if(!question){error("chat-error","Введіть запит.");return;}
  if(!$("consent").checked){error("chat-error","Підтвердіть передавання лише синтетичних даних до Groq.");return;}
  busy($("chat-submit"),true,"Виконання запиту…");
  $("chat-output").replaceChildren(node("p","Агент отримує каталог MCP та обирає інструмент. Це може тривати до двох хвилин.","status-loading muted"));
  try{
    const report=await request("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({question,confirm_synthetic:true})});
    renderChat(question,report);renderTrace(report.trace,report.result,"Реальний виклик MCP за вибором Groq");
    addHistory("groq",question,report);
  }catch(err){error("chat-error",err.message);$("chat-output").replaceChildren(node("p","Запит не завершено. Перевірте повідомлення вище.","muted"));}
  finally{busy($("chat-submit"),false);}
});
$("export").addEventListener("click",exportJson);
$("clear").addEventListener("click",()=>{if(confirm("Видалити локальний журнал запитів?")){history=[];writeHistory();renderHistory();}});
document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>{
  document.querySelectorAll(".nav-link").forEach(x=>x.classList.remove("active"));
  link.classList.add("active");
}));
renderHistory();
load();
