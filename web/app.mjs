import{checks,chosen,outdated,exportNote}from'./model.mjs';
const $=s=>document.querySelector(s),el=(t,text)=>{const n=document.createElement(t);if(text!==undefined)n.textContent=text;return n};let data,config,selected=[];
function link(parent,text,href){const a=el('a',text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';parent.append(a)}
// Lists never leave this document. Reversing the same pair keeps its progress.
const lists = new Map();
function checklist(topic) {
  const key = [topic,...selected.map(r=>r.id).sort()].join('/');
  const done = lists.get(key) || new Set();
  lists.set(key,done);
  const list = $('#checklist');
  list.replaceChildren();
  $('#swap').disabled = selected.length!==2;
  $('#check-which').textContent = selected.map(r=>r.name).join(' and ')+' · '+config.topics[topic];
  $('#share-status').textContent = '';
  $('#export-here').disabled = false;

  function update() {
    const count = done.size+' of '+checks[topic].length;
    $('#done-count').textContent = count+' completed';
    $('#progress').textContent = 'My checklist · '+count+' ↓';
  }

  checks[topic].forEach((text,i)=>{
    const label = el('label');
    label.className='check';
    const input = el('input');
    input.type='checkbox';
    input.checked=done.has(i);
    input.addEventListener('change',()=>{
      if (input.checked) done.add(i);
      else done.delete(i);
      update();
    });
    label.append(input,document.createTextNode(text));
    list.append(label);
  });
  update();
}

$('#swap').addEventListener('click',()=>{
  if(selected.length!==2)return;
  const first = $('#province').value;
  $('#province').value=$('#compare').value;
  $('#compare').value=first;
  render();
});
$('#export-here').addEventListener('click',()=>$('#export').click());

function render(){const topic=$('#topic').value;selected=chosen(data.jurisdictions,$('#province').value,$('#compare').value);const out=$('#results');out.replaceChildren();$('#status').textContent=selected.map(r=>r.name).join(' and ')+' · '+config.topics[topic]+'. Source summaries reviewed '+data.reviewed_at+'.';for(const r of selected){const card=el('article');card.className='record';card.append(el('h2',r.name));if(r.alert){const p=el('p',r.alert);p.className='notice';card.append(p)}card.append(el('p',topic==='dispute'?'Use the official office’s current forms and dispute instructions. This tool does not file an application or decide whether a notice is valid.':r[topic]));link(card,'Read the source for this topic ↗',r[topic+'_source']||r.office);card.append(el('h3','Check whether these rules fit'),el('p',r.scope));link(card,'Official forms / tenancy office ↗',r.forms||r.office);card.append(el('p','Summary reviewed '+r.reviewed_at));out.append(card)}checklist(topic);$('#review-warning').hidden=!outdated(data.reviewed_at,data.review_after_days);const params=new URLSearchParams({province:$('#province').value,compare:$('#compare').value,topic});history.replaceState(null,'','?'+params)}
for(const id of['province','compare','topic'])$('#'+id).onchange=render;
$('#export').onclick=()=>{const text=exportNote(selected,$('#topic').value)+'\n\n'+[...$('#checklist').querySelectorAll('label')].map(l=>(l.querySelector('input').checked?'[x] ':'[ ] ')+l.textContent).join('\n');const a=el('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download='rental-desk-checklist.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};$('#share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href.split('#')[0]);$('#share-status').textContent='Comparison link copied.'}catch{$('#share-status').textContent='Copy the URL from your address bar.'}};$('#print').onclick=()=>window.print();
try{[data,config]=await Promise.all(['./data/rules.json','./config.json'].map(async url=>{const r=await fetch(url);if(!r.ok)throw Error('The saved reference could not be loaded. Use the source guides below.');return r.json()}));const params=new URLSearchParams(location.search);for(const id of['province','compare']){const n=$('#'+id);if(id==='compare')n.append(new Option('No comparison',''));for(const r of data.jurisdictions)n.append(new Option(r.name,r.id));const selected=params.get(id)??config['default_'+id];n.value=data.jurisdictions.some(r=>r.id===selected)?selected:id==='compare'?'':config.default_province}for(const[k,v]of Object.entries(config.topics))$('#topic').append(new Option(v,k));$('#topic').value=Object.hasOwn(config.topics,params.get('topic'))?params.get('topic'):config.default_topic;render()}catch(e){$('#status').textContent=e.message}

const localScope={
 toronto:'RentSafeTO evaluates registered apartment buildings. A higher score is better. Compare visit dates and follow the city record for details.',
 vancouver:'Vancouver lists unresolved bylaw issues for licensed rental properties with five or more units. Read the issue count and update date. There is no citywide score here.',
 halifax:'Halifax lists residential standards orders. Several bylaw entries can refer to one order.',
 montreal:'Montréal assesses exteriors and shared areas. Lower scores are better on its own scale.'
};
const cityPicker=document.querySelector('#building-city');
function describeCity(){document.querySelector('#building-scope').textContent=localScope[cityPicker.value];document.querySelector('#building-address').placeholder=cityPicker.value==='toronto'?'Try 423 Yonge St':'Street or building number'}
cityPicker.addEventListener('change',describeCity);describeCity();
