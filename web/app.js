"use strict";
const $ = id => document.getElementById(id);
const translations = {
  "AI Evaluation MCP | Аналітична панель": "AI Evaluation MCP | Dashboard",
  "Розділи": "Sections",
  "Оцінювання": "Evaluation",
  "Порівняння": "Comparison",
  "Журнал": "History",
  "Підключення MCP…": "Connecting to MCP…",
  "Оцінювання технологій ШІ": "AI Technology Evaluation",
  "Порівняльний аналіз конфігурацій освітніх інформаційних систем": "Comparative analysis of educational information system configurations",
  "↻ Оновити дані": "↻ Refresh data",
  "Синтетичний набір даних.": "Synthetic dataset.",
  "Огляд показників": "Metrics overview",
  "Конфігурації": "Configurations",
  "Очікування MCP": "Waiting for MCP",
  "Найвищий індекс": "Highest index",
  "Найвища точність": "Highest accuracy",
  "Найкоротший час": "Shortest response time",
  "Порівняння конфігурацій": "Configuration comparison",
  "Індекс ефективності (0–100)": "Efficiency index (0–100)",
  "Показник": "Metric",
  "Індекс": "Index",
  "Точність": "Accuracy",
  "Успішність": "Success rate",
  "Час відповіді": "Response time",
  "Завантаження показників…": "Loading metrics…",
  "Найкраще значення": "Best value",
  "Конфігурація": "Configuration",
  "Час, с": "Time, s",
  "Завантаження…": "Loading…",
  "Ваги показників": "Metric weights",
  "Локальний сценарій чутливості": "Local sensitivity scenario",
  "Швидкодія": "Speed",
  "Сума ваг": "Total weight",
  "Перерахувати": "Recalculate",
  "Скинути": "Reset",
  "Змініть ваги та розрахуйте сценарій.": "Change the weights and recalculate the scenario.",
  "Порівняння двох конфігурацій": "Compare two configurations",
  "Прямий MCP-виклик · без Groq": "Direct MCP call · no Groq",
  "Кандидат": "Candidate",
  "Базова система": "Baseline system",
  "Поміняти конфігурації місцями": "Swap configurations",
  "Еталон": "Reference",
  "Порівняти →": "Compare →",
  "Оберіть різні конфігурації та виконайте аналіз.": "Select different configurations and run the comparison.",
  "Інструмент": "Tool",
  "Виконати MCP-інструмент": "Execute MCP tool",
  "Трасування MCP": "MCP trace",
  "Очікування MCP-виклику…": "Waiting for an MCP call…",
  "Структурований результат JSON": "Structured JSON result",
  "Журнал запитів": "Request history",
  "Зберігається лише в цьому браузері": "Stored only in this browser",
  "0 записів": "0 entries",
  "Експорт JSON": "Export JSON",
  "Очистити": "Clear",
  "Локальне збереження недоступне; записи зберігаються до перезавантаження.": "Local storage is unavailable; entries are retained until reload.",
  "Час": "Time",
  "Режим": "Mode",
  "Запит / сценарій": "Request / scenario",
  "Результат": "Result",
  "Журнал порожній.": "History is empty.",
  "Сервер повернув неочікувану відповідь.": "The server returned an unexpected response.",
  "Некоректний запит. Перевірте параметри.": "Invalid request. Check the parameters.",
  "Індекс ефективності (0–100) · більше краще": "Efficiency index (0–100) · higher is better",
  "Точність (%) · більше краще": "Accuracy (%) · higher is better",
  "Успішність (%) · більше краще": "Success rate (%) · higher is better",
  "Середній час (с) · менше краще": "Average response time (s) · lower is better",
  "Кожна вага має бути від 0 до 100%, сума — 100%.": "Each weight must be between 0 and 100%, and the total must be 100%.",
  "Умовний індекс 0–100": "Illustrative index 0–100",
  "Скорочення часу": "Response time reduction",
  "Зміна індексу": "Index change",
  "Різниці обчислені зі знаком кандидат мінус еталон; додатне скорочення часу означає прискорення.": "Differences are calculated as candidate minus reference; positive time reduction means a faster response.",
  "Середній час": "Average response time",
  "Синтетичне значення": "Synthetic value",
  "Умовний індекс": "Illustrative index",
  "Шкала 0–100": "Scale 0–100",
  "Прямий MCP": "Direct MCP",
  "Переглянути": "View",
  "Запис із журналу · Прямий MCP": "History entry · Direct MCP",
  "Оновлення…": "Refreshing…",
  "Немає синтетичних даних.": "No synthetic data available.",
  "Огляд даних · прямі MCP-виклики": "Data overview · direct MCP calls",
  "MCP недоступний": "MCP unavailable",
  "Не вдалося отримати показники.": "Could not retrieve metrics.",
  "Ваги змінено. Виконайте перерахунок.": "Weights changed. Recalculate the scenario.",
  "Оберіть різні конфігурації.": "Select different configurations.",
  "Обчислення…": "Calculating…",
  "Пряме порівняння через MCP": "Direct comparison via MCP",
  "Оберіть дві різні конфігурації.": "Select two different configurations.",
  "Виконання…": "Executing…",
  "Видалити локальний журнал запитів?": "Clear the local request history?",
  "Невідома конфігурація.": "Unknown configuration.",
  "Невідомий MCP-інструмент.": "Unknown MCP tool.",
  "Аргументи мають бути об’єктом.": "Arguments must be an object.",
  "Некоректні аргументи MCP.": "Invalid MCP arguments.",
  "Потрібен JSON.": "JSON is required.",
  "Запит завеликий.": "Request too large.",
  "Запит з іншого сайту відхилено.": "Cross-origin request rejected.",
  "Не знайдено.": "Not found.",
  "Не вдалося виконати запит.": "Request failed.",
  "Мова інтерфейсу": "Interface language",
  "AI-агент": "AI agent",
  "Локальний робочий простір": "Local workspace",
  "100 умовних навчальних завдань на конфігурацію. Індекс демонстраційний, а не валідований науковий результат.": "100 illustrative educational tasks per configuration. The index is illustrative, not a validated scientific result.",
  "Дані з реального MCP-сервера": "Data from the MCP server",
  "Сценарій використовує нормовані показники MCP. Дані та ваги сервера залишаються незмінними.": "This scenario uses normalized MCP metrics. Server data and weights remain unchanged.",
  "AI-агент Groq": "Groq AI agent",
  "Перевірка налаштувань…": "Checking settings…",
  "Запит природною мовою": "Natural-language query",
  "Агент обирає один інструмент MCP для кожного нового запиту.": "The agent selects one MCP tool for each new query.",
  "Приклади запитів": "Example queries",
  "Порівняй RAG і базову систему": "Compare RAG and the baseline system",
  "Оціни KG + LLM": "Evaluate KG + LLM",
  "Показники LLM": "LLM metrics",
  "Запит": "Query",
  "Підтверджую передавання лише синтетичного запиту та результату до Groq.": "I confirm that only a synthetic query and result are sent to Groq.",
  "Надіслати запит →": "Send query →",
  "Відповідь агента з’явиться після реального виклику MCP.": "The agent's response will appear after an actual MCP call.",
  "Останній виконаний запит": "Latest query",
  "AI Evaluation MCP v2.0 · Демонстраційний дослідницький прототип": "AI Evaluation MCP v2.0 · Research demonstration prototype",
  "MCP підключено": "MCP connected",
  "Groq налаштовано": "Groq configured",
  "Groq не налаштовано · додайте ключ у .env": "Groq not configured · add key to .env",
  "Статус Groq недоступний": "Groq status unavailable",
  "Запис із журналу · Groq": "History entry · Groq",
  "Пояснення Groq (звіряйте з MCP)": "Groq explanation (verify against MCP)",
  "Пояснення недоступне.": "Explanation unavailable.",
  "Фактичний результат MCP показано нижче.": "The actual MCP result is shown below.",
  "Фактичні дані MCP": "Actual MCP data",
  "Введіть запит.": "Enter a query.",
  "Підтвердіть передавання лише синтетичних даних до Groq.": "Confirm that only synthetic data is sent to Groq.",
  "Виконання запиту…": "Processing query…",
  "Агент отримує каталог MCP та обирає інструмент. Це може тривати до двох хвилин.": "The agent retrieves the MCP catalog and selects a tool. This may take up to two minutes.",
  "Реальний виклик MCP за вибором Groq": "Actual MCP call selected by Groq",
  "Запит не завершено. Перевірте повідомлення вище.": "Query not completed. Check the message above.",
  "MCP недоступний або дані некоректні. Перевірте probe.py.": "MCP is unavailable or the data is invalid. Check probe.py.",
  "Не вдалося виконати MCP-порівняння.": "MCP comparison failed.",
  "Потрібне підтвердження передавання лише синтетичного запиту до Groq.": "Confirmation is required that only a synthetic query is sent to Groq.",
  "Groq або MCP недоступний. Перевірте локальне середовище.": "Groq or MCP is unavailable. Check the local environment.",
  "Наприклад, порівняй RAG із BASELINE.": "For example, compare RAG with BASELINE.",
  "Порівняй RAG із BASELINE.": "Compare RAG with BASELINE.",
  "Розрахуй індекс ефективності KG_LLM.": "Calculate the efficiency index of KG_LLM.",
  "Покажи показники конфігурації LLM.": "Show the metrics of the LLM configuration.",
  "Синтетична демонстрація. Ваги та масштаб часу є умовними параметрами; індекс не є валідованою науковою методикою. Не встановлює причинності або статистичної значущості.": "Synthetic demonstration. The weights and time scale are illustrative parameters; the index is not a validated scientific methodology. It does not establish causality or statistical significance.",
  "Одна умовна сукупність із 100 навчальних завдань; точність та успішність є окремими умовними показниками.": "One illustrative set of 100 educational tasks; accuracy and success rate are separate illustrative metrics.",
  "Локалізоване відображення JSON. Початкові значення та експорт залишаються незмінними.": "Localized JSON display. Switch to UA to inspect the original text. JSON export remains unchanged.",
  "Оригінальний JSON": "Original JSON",
  "Оригінальна відповідь (мовою джерела)": "Original response (source language)",
  "Оригінальне повідомлення (мовою джерела)": "Original message (source language)"
};
const reverseTranslations = Object.fromEntries(Object.entries(translations).map(([uk,en])=>[en,uk]));
const languageKey = "ai-evaluation-mcp-language";
let language = "uk";
try { if(localStorage.getItem(languageKey)==="en") language="en"; } catch (_) {}
const t = value => {
  const dictionary = language==="en" ? translations : reverseTranslations;
  return Object.hasOwn(dictionary,value) ? dictionary[value] : value;
};
// Only display known strings in the selected language. Stored requests stay verbatim.
const displayQuery = query => t(query);
// Localize only the three built-in sample phrases on screen. Keep the selected
// source text intact, and never replace text the user has edited.
let displayedSample = null;
function fillSampleText(sourceText){
  displayedSample={sourceText,displayText:displayQuery(sourceText)};
  $("prompt").value=displayedSample.displayText;
}
function syncSampleText(){
  if(displayedSample && $("prompt").value===displayedSample.displayText){
    fillSampleText(displayedSample.sourceText);
  }
}
function sourceQueryText(){
  const field=$("prompt").value;
  return displayedSample && field===displayedSample.displayText
    ? displayedSample.sourceText : field.trim();
}
const jsonDisplay = result => JSON.stringify(result,(key,value) =>
  language==="en" && typeof value==="string" && ["label","limitation","scope"].includes(key)
    ? t(value) : value,2);
const locale = () => language==="en" ? "en-GB" : "uk-UA";
const seconds = () => language==="en" ? " s" : " с";
const pp = () => language==="en" ? " pp" : " в. п.";
const versus = () => language==="en" ? " vs " : " проти ";
const of = () => language==="en" ? " of " : " із ";
const fmt = (value, digits = 1) => new Intl.NumberFormat(locale(), { maximumFractionDigits: digits }).format(value);
const signed = (value, digits = 1) => `${value > 0 ? "+" : ""}${fmt(value, digits)}`;
const shortLabel = id => ({ BASELINE:t("Базова система"), LLM:"LLM", RAG:"RAG", KG_LLM:"KG + LLM" }[id] || id);
const storeKey = "ai-evaluation-mcp-history-v2";
let rows = [], history = [], latestScenario = null;
let lastComparison = null, lastChat = null, lastTrace = null;
let groqStatus;
let previewMessage = "Змініть ваги та розрахуйте сценарій.";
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
  target.textContent = text ? t(text) : "";
  target.hidden = !text;
}
async function request(path, options = {}) {
  const res = await fetch(path, {cache:"no-store", ...options});
  let data;
  try { data = await res.json(); } catch (_) { throw new Error(t("Сервер повернув неочікувану відповідь.")); }
  if (!res.ok) {
    throw new Error(typeof data.detail === "string" ? t(data.detail) :
      t("Некоректний запит. Перевірте параметри."));
  }
  return data;
}
function busy(button, state, label) {
  if (state) {
    button.dataset.previous = button.textContent;
    button.textContent = label;
    button.disabled = true;
  } else {
    button.textContent = t(button.dataset.previous || button.textContent);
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
    kpi(t("Конфігурації"),rows.length,`${rows[0].metrics.sample_size} ${language==="en"?"tasks per configuration":"завдань на кожну"}`),
    kpi(t("Найвищий індекс"),fmt(maxIdx.efficiency_index),shortLabel(maxIdx.metrics.id) + " · 0–100",true),
    kpi(t("Найвища точність"),fmt(maxAcc.metrics.accuracy_percent)+"%",shortLabel(maxAcc.metrics.id)),
    kpi(t("Найкоротший час"),fmt(minTime.metrics.mean_latency_seconds)+seconds(),shortLabel(minTime.metrics.id))
  );
}
const metricTypes = {
  index: {value:r=>r.efficiency_index, hint:("Індекс ефективності (0–100) · більше краще"), unit:"", domain:100},
  accuracy: {value:r=>r.metrics.accuracy_percent, hint:("Точність (%) · більше краще"), unit:"%",domain:100},
  success: {value:r=>r.metrics.success_percent, hint:("Успішність (%) · більше краще"),unit:"%",domain:100},
  latency: {value:r=>r.metrics.mean_latency_seconds, hint:("Середній час (с) · менше краще"),unit:" с",lower:true}
};
const translateMetricHint = value => t(value);
function renderChart() {
  if (!rows.length) return;
  const t = metricTypes[$("metric").value] || metricTypes.index;
  const values=rows.map(t.value), domain=t.domain || Math.max(...values)*1.12 || 1;
  const best=t.lower?Math.min(...values):Math.max(...values);
  $("metric-hint").textContent=translateMetricHint(t.hint);
  const chart = $("chart");
  chart.replaceChildren();
  rows.forEach((r, i)=>{
    const row=node("div",null,"chart-row");
    const track=node("div",null,"chart-track");
    const bar=node("div",null,"chart-bar"+(values[i]===best?" best":""));
    bar.style.width=`${Math.max(0,Math.min(100,values[i]/domain*100))}%`;
    track.append(bar);
    row.append(node("span",shortLabel(r.metrics.id),"chart-label"),track,node("span",fmt(values[i])+(t.lower?seconds():t.unit),"chart-value"));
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
  previewMessage="Змініть ваги та розрахуйте сценарій.";
  renderScenario();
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
  if(!updateTotal()){error("weight-error",t("Кожна вага має бути від 0 до 100%, сума — 100%."));return;}
  error("weight-error","");
  const [a,s,t]=weights();
  const items=rows.map(r=>{
    const m=r.metrics;
    const speed=Math.max(0,1-m.mean_latency_seconds/r.latency_limit_seconds);
    return {configuration:m.id,index:Number((a*m.correct/m.sample_size+s*m.successful/m.sample_size+t*speed).toFixed(6))};
  });
  latestScenario={mode:"local_what_if",synthetic:true,weights_percent:{accuracy:a,success:s,speed:t},items};
  renderScenario();
}
function renderScenario(){
  const panel=$("preview-results");
  if(!latestScenario){panel.replaceChildren(node("p",t(previewMessage),"muted small"));return;}
  const items=latestScenario.items;
  const max=Math.max(...items.map(x=>x.index));
  panel.replaceChildren(node("p",t("Умовний індекс 0–100"),"small muted"));
  items.forEach(x=>{
    const line=node("div",null,"preview-line");
    line.append(node("span",shortLabel(x.configuration)),node("strong",fmt(x.index),x.index===max?"winner":""));
    panel.append(line);
  });
}
function renderTrace(trace,result,context) {
  lastTrace={trace,result,context};
  $("trace-context").textContent=t(context);
  const list=$("trace");list.replaceChildren();
  trace.forEach(x=>{
    const li=node("li"), data=x.data;
    li.append(node("p",x.event,"event"));
    li.append(node("pre",Array.isArray(data)?data.join("\n"):JSON.stringify(data,null,2)));
    list.append(li);
  });
  const original=JSON.stringify(result,null,2), localized=jsonDisplay(result);
  $("raw-result").textContent=localized;
  // Do not imply that translated JSON is the original protocol response.
  const panel=$("raw-details");
  let source=$("original-json-details");
  if(!source){
    source=node("details");source.id="original-json-details";
    source.append(node("summary",t("Оригінальний JSON")),node("pre",null,"original-json"));
    panel.append(source);
  }
  let note=$("json-localization-note");
  if(!note){
    note=node("p",null,"small muted");note.id="json-localization-note";
    $("raw-result").before(note);
  }
  source.querySelector("summary").textContent=t("Оригінальний JSON");
  source.querySelector("pre").textContent=original;
  note.textContent=t("Локалізоване відображення JSON. Початкові значення та експорт залишаються незмінними.");
  // The English display contains no expandable Ukrainian source text.
  // The original result is still available in UA mode and the unchanged export.
  source.hidden=true;
  source.open=false;
  note.hidden=localized===original;
  panel.hidden=false;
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
    delta(t("Точність"),signed(r.accuracy_delta_pp)+pp(),`${fmt(r.candidate.metrics.accuracy_percent)}%${versus()}${fmt(r.reference.metrics.accuracy_percent)}%`,positive(r.accuracy_delta_pp)),
    delta(t("Успішність"),signed(r.success_delta_pp)+pp(),`${fmt(r.candidate.metrics.success_percent)}%${versus()}${fmt(r.reference.metrics.success_percent)}%`,positive(r.success_delta_pp)),
    delta(t("Скорочення часу"),signed(r.latency_reduction_percent,2)+"%",`${fmt(r.candidate.metrics.mean_latency_seconds)}${seconds()}${versus()}${fmt(r.reference.metrics.mean_latency_seconds)}${seconds()}`,positive(r.latency_reduction_percent)),
    delta(t("Зміна індексу"),signed(r.efficiency_delta),`${fmt(r.candidate.efficiency_index)}${versus()}${fmt(r.reference.efficiency_index)}`,positive(r.efficiency_delta))
  );
  fragment.append(g,node("p",t("Різниці обчислені зі знаком кандидат мінус еталон; додатне скорочення часу означає прискорення."),"footnote"));
  return fragment;
}
function resultPanel(r){
  if(r.candidate && r.reference) return comparisonPanel(r);
  const m=r.metrics || r, frag=document.createDocumentFragment();
  frag.append(node("p",shortLabel(m.id),"comparison-heading"));
  const g=node("div",null,"delta-grid");
  g.append(delta(t("Точність"),fmt(m.accuracy_percent)+"%",`${m.correct}${of()}${m.sample_size}`),
    delta(t("Успішність"),fmt(m.success_percent)+"%",`${m.successful}${of()}${m.sample_size}`),
    delta(t("Середній час"),fmt(m.mean_latency_seconds)+seconds(),t("Синтетичне значення")));
  if(typeof r.efficiency_index==="number") g.append(delta(t("Умовний індекс"),fmt(r.efficiency_index),t("Шкала 0–100")));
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
  $("history-count").textContent=`${history.length} / 50 ${language==="en"?"recent requests":"останніх запитів"}`;
  $("export").disabled=!(history.length||rows.length);
  $("clear").disabled=!history.length;
  const body=$("history-table").querySelector("tbody");
  body.replaceChildren();
  if(!history.length){const tr=node("tr"),td=node("td",t("Журнал порожній."));td.colSpan=5;tr.append(td);body.append(tr);return;}
  history.forEach((entry)=>{
    const tr=node("tr"), date=new Date(entry.time);
    tr.append(node("td",Number.isNaN(date.valueOf())?"—":date.toLocaleString(locale(),{dateStyle:"short",timeStyle:"short"})),
      node("td",entry.mode==="groq"?"Groq":t("Прямий MCP")),node("td",displayQuery(entry.query)),node("td",toolName(entry)));
    const td=node("td"), b=node("button",t("Переглянути"),"history-open");b.type="button";
    b.addEventListener("click",()=>{
      renderTrace(entry.trace,entry.result,entry.mode==="groq"?"Запис із журналу · Groq":"Запис із журналу · Прямий MCP");
      if(entry.mode==="direct"){
        $("candidate").value=entry.result.candidate.metrics.id;
        $("reference").value=entry.result.reference.metrics.id;
        renderComparison(entry.result);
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
function renderComparison(result){
  lastComparison=result;
  $("comparison").replaceChildren(comparisonPanel(result));
}
// English presentation is derived from the stored MCP result, not a new model call.
function englishResultSummary(r){
  // A presentation-only report from structured MCP data. No extra service call.
  const report=document.createDocumentFragment();
  const n=(value,digits=2)=>Number.isFinite(value)?fmt(value,digits):"—";
  const pct=value=>Number.isFinite(value)?n(value)+"%":"—";
  const count=value=>n(value,0);
  const sec=value=>Number.isFinite(value)?n(value)+" s":"—";
  const diff=(value,suffix)=>Number.isFinite(value)?signed(value,2)+suffix:"—";
  const table=(headers,data)=>{
    const wrap=node("div",null,"table-wrap");
    const el=node("table"),thead=node("thead"),tbody=node("tbody"),head=node("tr");
    headers.forEach(value=>{const th=node("th",value);th.scope="col";head.append(th);});
    thead.append(head);
    data.forEach(values=>{const tr=node("tr");values.forEach(value=>tr.append(node("td",value)));tbody.append(tr);});
    el.append(thead,tbody);wrap.append(el);return wrap;
  };
  if(r.candidate && r.reference){
    const a=r.candidate.metrics,b=r.reference.metrics;
    const candidate=shortLabel(a.id),reference=shortLabel(b.id);
    report.append(node("h4",candidate+" vs "+reference),
      node("p","The table compares the candidate configuration with the reference configuration using the synthetic evaluation data."),
      table(["Metric",candidate,reference,"Difference"],[
        ["Accuracy",pct(a.accuracy_percent),pct(b.accuracy_percent),diff(r.accuracy_delta_pp," pp")],
        ["Success rate",pct(a.success_percent),pct(b.success_percent),diff(r.success_delta_pp," pp")],
        ["Average response time",sec(a.mean_latency_seconds),sec(b.mean_latency_seconds),diff(r.latency_delta_seconds," s")],
        ["Efficiency index",n(r.candidate.efficiency_index),n(r.reference.efficiency_index),diff(r.efficiency_delta," points")]
      ]),
      node("h4","Interpretation"),
      node("p",`The difference is calculated as candidate minus reference. Accuracy changed by ${diff(r.accuracy_delta_pp," percentage points")}, and success rate changed by ${diff(r.success_delta_pp," percentage points")}. The response time reduction is ${diff(r.latency_reduction_percent,"%")}; a positive value indicates faster responses. The difference in the illustrative efficiency index is ${diff(r.efficiency_delta," points")}.`));
  } else {
    const m=r.metrics || r,label=shortLabel(m.id);
    const metrics=[
      ["Sample size",count(m.sample_size)+" tasks"],
      ["Correct results",count(m.correct)],
      ["Successful tasks",count(m.successful)],
      ["Accuracy",pct(m.accuracy_percent)],
      ["Success rate",pct(m.success_percent)],
      ["Average response time",sec(m.mean_latency_seconds)]
    ];
    if(Number.isFinite(r.efficiency_index))metrics.push(["Efficiency index",n(r.efficiency_index)+" / 100"]);
    report.append(node("h4",label+" — configuration metrics"),
      node("p",`The MCP server returned the following metrics for the ${label} configuration.`),
      table(["Metric","Value"],metrics),
      node("h4","Interpretation"),
      node("p",`Of ${count(m.sample_size)} illustrative educational tasks, ${count(m.correct)} were marked correct and ${count(m.successful)} were marked successful. The corresponding accuracy and success rate are ${pct(m.accuracy_percent)} and ${pct(m.success_percent)}. The average response time is ${sec(m.mean_latency_seconds)}. Accuracy and success rate are separate indicators.`));
    if(Number.isFinite(r.efficiency_index)){
      const w=r.weights,normalized=[r.accuracy_normalized,r.success_normalized,r.speed_normalized];
      const weightValues=w?[w.accuracy,w.success,w.speed]:[];
      report.append(node("h4","Efficiency index calculation"),
        node("p",`The illustrative efficiency index is ${n(r.efficiency_index)} out of 100.`));
      if(normalized.every(Number.isFinite)&&weightValues.length===3&&weightValues.every(Number.isFinite)){
        report.append(table(["Normalized indicator","Value","Weight"],[
          ["Accuracy",n(normalized[0],4),n(weightValues[0]*100)+"%"],
          ["Success rate",n(normalized[1],4),n(weightValues[1]*100)+"%"],
          ["Speed",n(normalized[2],4),n(weightValues[2]*100)+"%"]
        ]),
        node("p","The index combines these normalized indicators using the server's existing weights. The result is on a scale from 0 to 100."));
      }
    }
  }
  report.append(node("p","The dataset and weights are illustrative. These results do not establish real-world effectiveness, causality or statistical significance.","footnote"));
  return report;
}
function sourceDetails(title,text){
  const details=node("details");
  details.append(node("summary",title),node("p",text,"answer"));
  return details;
}
function renderChat(question,report){
  lastChat={question,report};
  const out=$("chat-output");
  out.replaceChildren(node("p",displayQuery(question),"query"));
  if(report.answer){
    if(language==="en" && /[\p{Script=Cyrillic}]/u.test(report.answer)){
      out.append(node("h4","Detailed MCP report (English)"),
        englishResultSummary(report.result),
        node("p","This report is generated locally from the actual MCP data. The original response remains available in UA mode and in the unchanged history export.","footnote"));
    } else {
      out.append(node("h4",t("Пояснення Groq (звіряйте з MCP)")),node("p",report.answer,"answer"));
    }
  } else {
    const detail=report.explanation_error;
    out.append(node("p",t("Пояснення недоступне.")+" "+(detail?t(detail):t("Фактичний результат MCP показано нижче.")),"muted"));
    if(language==="en" && detail && /[\p{Script=Cyrillic}]/u.test(t(detail))){
      out.lastChild.textContent=t("Пояснення недоступне.")+" "+t("Фактичний результат MCP показано нижче.");
      // Preserve the raw message in history, without displaying its source-language text in EN.
    }
  }
  out.append(node("h4",t("Фактичні дані MCP")),resultPanel(report.result));
}
async function load(){
  busy($("refresh"),true,t("Оновлення…"));error("global-error","");
  $("mcp-state").textContent=t("Підключення MCP…");
  $("mcp-state").closest(".sidebar-foot").classList.remove("online","offline");
  try {
    const payload=await request("/api/dashboard");
    rows=payload.configurations;
    if(!Array.isArray(rows)||!rows.length||!payload.synthetic) throw new Error(t("Немає синтетичних даних."));
    renderKpis();renderChart();renderTable();resetWeights();renderHistory();
    $("preview").disabled=false;$("reset-weights").disabled=false;
    $("mcp-state").textContent=t("MCP підключено");
    $("mcp-state").closest(".sidebar-foot").classList.add("online");
    renderTrace(payload.trace,rows,t("Огляд даних · прямі MCP-виклики"));
  }catch(e){
    error("global-error",e.message);$("mcp-state").textContent=t("MCP недоступний");
    $("mcp-state").closest(".sidebar-foot").classList.add("offline");
    if(!rows.length) $("chart").replaceChildren(node("p",t("Не вдалося отримати показники."),"muted"));
  }finally{busy($("refresh"),false);}
  try{
    const status=await request("/api/status");
    groqStatus=status;
  }catch(_){groqStatus=null;}
  renderGroqStatus();
}
$("metric").addEventListener("change",renderChart);
$("refresh").addEventListener("click",load);
["w-accuracy","w-success","w-speed"].forEach(id=>$(id).addEventListener("input",()=>{
  updateTotal();error("weight-error","");latestScenario=null;
  previewMessage="Ваги змінено. Виконайте перерахунок.";
  renderScenario();
}));
$("preview").addEventListener("click",preview);
$("reset-weights").addEventListener("click",resetWeights);
$("swap").addEventListener("click",()=>{const a=$("candidate").value;$("candidate").value=$("reference").value;$("reference").value=a;});
$("compare-form").addEventListener("submit",async e=>{
  e.preventDefault();error("compare-error","");
  const candidate=$("candidate").value,reference=$("reference").value;
  if(candidate===reference){error("compare-error",t("Оберіть різні конфігурації."));return;}
  busy($("compare-submit"),true,t("Обчислення…"));
  try{
    const result=await request("/api/compare?"+new URLSearchParams({candidate,reference}));
    renderComparison(result.result);
    renderTrace(result.trace,result.result,t("Пряме порівняння через MCP"));
    addHistory("direct",`${candidate} − ${reference}`,result);
  }catch(err){error("compare-error",err.message);}
  finally{busy($("compare-submit"),false);}
});
document.querySelectorAll("[data-prompt]").forEach(el=>el.addEventListener("click",()=>{fillSampleText(el.dataset.prompt);$("prompt").focus();}));
$("prompt").addEventListener("input",()=>{displayedSample=null;});
$("chat-form").addEventListener("submit",async e=>{
  e.preventDefault();error("chat-error","");
  const question=sourceQueryText();
  if(!question){error("chat-error","Введіть запит.");return;}
  if(!$("consent").checked){error("chat-error","Підтвердіть передавання лише синтетичних даних до Groq.");return;}
  lastChat=null;
  busy($("chat-submit"),true,t("Виконання запиту…"));
  $("chat-output").replaceChildren(node("p",t("Агент отримує каталог MCP та обирає інструмент. Це може тривати до двох хвилин."),"status-loading muted"));
  try{
    const report=await request("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({question,confirm_synthetic:true})});
    renderChat(question,report);renderTrace(report.trace,report.result,"Реальний виклик MCP за вибором Groq");
    addHistory("groq",question,report);
  }catch(err){error("chat-error",err.message);$("chat-output").replaceChildren(node("p",t("Запит не завершено. Перевірте повідомлення вище."),"muted"));}
  finally{busy($("chat-submit"),false);}
});
$("export").addEventListener("click",exportJson);
$("clear").addEventListener("click",()=>{if(confirm(t("Видалити локальний журнал запитів?"))){history=[];writeHistory();renderHistory();}});
document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>{
  document.querySelectorAll(".nav-link").forEach(x=>x.classList.remove("active"));
  link.classList.add("active");
}));
function renderGroqStatus(){
  if(groqStatus===undefined) return;
  $("groq-status").textContent=groqStatus===null?t("Статус Groq недоступний"):
    groqStatus.groq_configured?t("Groq налаштовано")+" · "+groqStatus.model:
    t("Groq не налаштовано · додайте ключ у .env");
}
function translatePage(){
  document.documentElement.lang=language;
  document.title=t("AI Evaluation MCP | Аналітична панель");
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
    const n=walker.currentNode;
    if(n.parentElement?.closest("pre, code, script, style, textarea, .query, .answer"))continue;
    const raw=n.nodeValue, key=raw.trim();
    if(key) n.nodeValue=raw.replace(key,t(key));
  }
  document.querySelectorAll("[placeholder]").forEach(el=>{el.placeholder=t(el.placeholder);});
  document.querySelectorAll("[aria-label]").forEach(el=>{
    const current=el.getAttribute("aria-label");
    el.setAttribute("aria-label",t(current));
  });
  $("lang-uk").setAttribute("aria-pressed",String(language==="uk"));
  $("lang-en").setAttribute("aria-pressed",String(language==="en"));
}
function setLanguage(next){
  language=next==="en"?"en":"uk";
  try{localStorage.setItem(languageKey,language);}catch(_){}
  translatePage();
  syncSampleText();
  renderGroqStatus();
  if(rows.length){renderKpis();renderChart();renderTable();updateTotal();renderScenario();}
  if(lastComparison)renderComparison(lastComparison);
  if(lastChat)renderChat(lastChat.question,lastChat.report);
  if(lastTrace)renderTrace(lastTrace.trace,lastTrace.result,lastTrace.context);
  renderHistory();
}
$("lang-uk").addEventListener("click",()=>setLanguage("uk"));
$("lang-en").addEventListener("click",()=>setLanguage("en"));
setLanguage(language);
load();
