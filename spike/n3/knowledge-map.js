"use strict";
const baseEntities=[
 {id:"ORG-AIO-001",name:"AIO Digital Office",type:"organization",scope:"global",x:285,y:22,w:190,h:66,state:"Estrutura institucional declarada",description:"Ecossistema institucional no qual a capacidade transversal de Inteligência Visual e Navegação está posicionada.",source:"AIO-DO-ADR-ATLAS-001; AIO-DO-ATLAS-HIERARCHY-001.",limit:"Este nó representa posicionamento documental. Não descreve o estado de execução de todos os componentes do ecossistema."},
 {id:"CAP-ATLAS-001",name:"Inteligência Visual e Navegação",type:"capability",scope:"global",x:24,y:160,w:220,h:74,state:"Capacidade transversal aprovada",description:"Capacidade compartilhada de visualização, navegação e contextualização do conhecimento documental do AIO Digital Office.",source:"AIO-DO-ADR-ATLAS-001; AIO-DO-ATLAS-HIERARCHY-001, 25/11/2026.",limit:"Capacidade arquitetural transversal; não é módulo M15, produto autônomo, autoridade ou orquestrador."},
 {id:"PRJ-VAT-001",name:"AIO Digital Office — Visual Atlas",type:"project",scope:"project",x:285,y:160,w:220,h:74,state:"Instância documental identificada",description:"Instância concreta desta frente: dez materiais oficiais, fontes canônicas, evidências, estados e navegação.",source:"AIO Digital Office — Atlas Visual do Projeto — Escopo e Registro v1.0; AIO-DO-ATLAS-HIERARCHY-001.",limit:"A presença da instância documental não comprova integração dinâmica, runtime ou sincronização com fontes."},
 {id:"SRC-ATLAS-001",name:"Fonte canônica do Visual Atlas",type:"source",scope:"project",x:548,y:160,w:190,h:74,state:"Referência documental declarada",description:"Registro canônico que define escopo, catálogo, hierarquia, decisões e evolução do Visual Atlas.",source:"Página canônica AIO Digital Office — Atlas Visual do Projeto — Escopo e Registro v1.0.",limit:"O protótipo não consulta a página nem verifica atualizações; esta referência é estática."},
 {id:"CAP-N3-KM-001",name:"Mapa de Conhecimento",type:"capability",scope:"project",x:105,y:345,w:205,h:72,state:"Direção N3 aprovada",description:"Representar entidades, conceitos, capacidades, módulos, projetos, ferramentas, documentos, decisões e relações, distinguindo vínculos confirmados de inferidos.",source:"AIO-DO-VISUAL-ATLAS-EVOLUTION-001, 25/11/2026.",limit:"Aprovação como direção de produto não significa capacidade implementada ou testada no aplicativo principal."},
 {id:"CAP-N3-NAV-001",name:"Navegação Inteligente por Contexto",type:"capability",scope:"project",x:390,y:345,w:235,h:72,state:"Direção N3 aprovada",description:"Adaptar descoberta e navegação ao contexto autorizado — escritório, projeto, módulo, assunto, entidade ou documento.",source:"AIO-DO-VISUAL-ATLAS-EVOLUTION-001, 25/11/2026.",limit:"A fixture demonstra seleção contextual local. Não aplica autorização real nem lê fontes externas."}
];
const moduleNames=[
 ["M01","Hub / Command & Orchestration","O AIO Hub representa autoridade institucional, governança, políticas, contratos e aprovações humanas; não é o orquestrador operacional."],
 ["M02","Second Brain","Contexto e conhecimento organizacional."],
 ["M03","Agent Ecosystem","Ecossistema de agentes e suas especializações."],
 ["M04","Digital Ops","Operações digitais e rotinas organizacionais."],
 ["M05","Universal Product Factory","Estruturação e ciclo de criação de produtos."],
 ["M06","Security & Risk","Segurança, governança e gestão de riscos."],
 ["M07","Decision Intelligence","Apoio à análise e às decisões."],
 ["M08","Integration & Tool Center","Catálogo e fronteiras de ferramentas e integrações."],
 ["M09","Business & Portfolio Management","Gestão de negócios e portfólio."],
 ["M10","Financial & Resource Intelligence","Inteligência financeira e de recursos."],
 ["M11","Product Lifecycle & Quality Management","Ciclo de vida e qualidade de produtos."],
 ["M12","Customer & Partner Experience","Experiência de clientes e parceiros."],
 ["M13","Growth & Market Intelligence","Crescimento e inteligência de mercado."],
 ["M14","Innovation & Research","Inovação e pesquisa."]
];
const moduleEntities=moduleNames.map(([id,name,note],i)=>({id:"MOD-AIO-"+id,name:id+" — "+name,type:"module",scope:"module",moduleId:id,x:i%2?390:20,y:112+Math.floor(i/2)*58,w:350,h:48,state:"Módulo declarado na estrutura institucional",description:note+" Contexto documental do módulo; relações internas ainda não mapeadas neste incremento.",source:"Catálogo institucional dos 14 módulos do AIO Digital Office; estrutura documental recuperada em 26/11/2026.",limit:"A presença do módulo no mapa não comprova implementação, integração, owner, dependências ou estado operacional."}));
const relations=[
 {from:"ORG-AIO-001",to:"CAP-ATLAS-001",label:"contém capacidade transversal",status:"confirmed",source:"AIO-DO-ADR-ATLAS-001"},
 {from:"CAP-ATLAS-001",to:"PRJ-VAT-001",label:"instanciada nesta frente",status:"confirmed",source:"AIO-DO-ATLAS-HIERARCHY-001"},
 {from:"PRJ-VAT-001",to:"SRC-ATLAS-001",label:"documentado por",status:"confirmed",source:"Fonte canônica do Visual Atlas"},
 {from:"PRJ-VAT-001",to:"CAP-N3-KM-001",label:"direção N3 aprovada",status:"confirmed",source:"AIO-DO-VISUAL-ATLAS-EVOLUTION-001"},
 {from:"PRJ-VAT-001",to:"CAP-N3-NAV-001",label:"direção N3 aprovada",status:"confirmed",source:"AIO-DO-VISUAL-ATLAS-EVOLUTION-001"},
 ...moduleEntities.map(e=>({from:"ORG-AIO-001",to:e.id,label:"módulo declarado na estrutura",status:"confirmed",source:"Catálogo institucional dos 14 módulos do AIO Digital Office"}))
];
const $=id=>document.getElementById(id);
let selected="ORG-AIO-001";
const navigationHistory=[];let historyIndex=-1;let restoringHistory=false;
function snapshot(){return {context:$("context").value,module:$("moduleSelect").value,type:$("typeFilter").value,search:$("search").value,selected};}
function pushHistory(){if(restoringHistory)return;const s=snapshot();if(historyIndex>=0&&JSON.stringify(navigationHistory[historyIndex])===JSON.stringify(s))return;navigationHistory.splice(historyIndex+1);navigationHistory.push(s);if(navigationHistory.length>50)navigationHistory.shift();historyIndex=navigationHistory.length-1;syncHistoryControls();}
function syncHistoryControls(){$("historyBack").disabled=historyIndex<=0;$("historyForward").disabled=historyIndex<0||historyIndex>=navigationHistory.length-1;}
function restoreHistory(delta){const next=historyIndex+delta;if(next<0||next>=navigationHistory.length)return;historyIndex=next;const s=navigationHistory[historyIndex];restoringHistory=true;$("context").value=s.context;$("moduleSelect").value=s.module;$("typeFilter").value=s.type;$("search").value=s.search;selected=s.selected;render();restoringHistory=false;syncHistoryControls();}

function activeEntities(){
 const ctx=$("context").value;
 if(ctx==="module"){const chosen=$("moduleSelect").value;return [baseEntities[0],...moduleEntities.filter(e=>chosen==="all"||e.moduleId===chosen)];}
 if(ctx==="project")return baseEntities.filter(e=>e.scope==="project"||e.id==="ORG-AIO-001");
 return baseEntities;
}
function matches(e){const type=$("typeFilter").value,q=$("search").value.trim().toLocaleLowerCase("pt-BR");return(type==="all"||e.type===type)&&(!q||[e.id,e.name,e.description,e.state].join(" ").toLocaleLowerCase("pt-BR").includes(q))}
function addSvg(tag,attrs,parent,text){const n=document.createElementNS("http://www.w3.org/2000/svg",tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));if(text!==undefined)n.textContent=text;parent.appendChild(n);return n}
function render(){
 const ctx=$("context").value,visible=activeEntities().filter(matches),ids=new Set(visible.map(e=>e.id)),svg=$("graph");svg.replaceChildren();
 $("moduleFilter").hidden=ctx!=="module";
 $("count").textContent=visible.length+" entidades documentais";
 $("contextSummary").textContent=ctx==="global"?"Contexto Global · estrutura do ecossistema":ctx==="project"?"Contexto Projeto · Visual Atlas":"Contexto Módulo · estrutura declarada dos 14 módulos";
 relations.filter(r=>ids.has(r.from)&&ids.has(r.to)).forEach(r=>{const a=[...baseEntities,...moduleEntities].find(e=>e.id===r.from),b=[...baseEntities,...moduleEntities].find(e=>e.id===r.to);if(!a||!b)return;const x1=a.x+a.w/2,y1=a.y+a.h,x2=b.x+b.w/2,y2=b.y;addSvg("path",{d:"M "+x1+" "+y1+" C "+x1+" "+((y1+y2)/2)+", "+x2+" "+((y1+y2)/2)+", "+x2+" "+y2,class:"edge"},svg);});
 visible.forEach(e=>{const g=addSvg("g",{class:"node"+(e.id===selected?" selected":""),tabindex:"0",role:"button","aria-label":e.name+" — abrir detalhes","aria-pressed":String(e.id===selected)},svg);addSvg("rect",{x:e.x,y:e.y,width:e.w,height:e.h},g);addSvg("text",{x:e.x+11,y:e.y+(e.type==="module"?20:26)},g,e.name.length>35?e.name.slice(0,34)+"…":e.name);addSvg("text",{x:e.x+11,y:e.y+(e.type==="module"?37:49),class:"kind"},g,e.type.toUpperCase()+" · "+e.id);g.addEventListener("click",()=>select(e.id));g.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();select(e.id)}})});
 if(!visible.length)addSvg("text",{x:380,y:240,"text-anchor":"middle",fill:"#a9bad0","font-size":"14"},svg,"Nenhuma entidade corresponde aos filtros.");
 if(selected&&!ids.has(selected))selected=visible[0]?.id||null;renderDetails();
}
function navigateToEntity(id){
 const target=[...baseEntities,...moduleEntities].find(x=>x.id===id);if(!target)return;
 if(target.type==="module"){$("context").value="module";$("moduleSelect").value=target.moduleId}
 else if(target.scope==="project"){$("context").value="project";$("moduleSelect").value="all"}
 else{$("context").value="global";$("moduleSelect").value="all"}
 $("typeFilter").value="all";$("search").value="";selected=id;render();pushHistory();
 const node=[...document.querySelectorAll(".node")].find(n=>n.getAttribute("aria-label")===target.name+" — abrir detalhes");if(node)node.focus();
}
function select(id){selected=id;render();pushHistory()}
function renderDetails(){
 const e=[...baseEntities,...moduleEntities].find(x=>x.id===selected);
 if(!e){$("detailTitle").textContent="Nenhuma entidade selecionada";$("badges").replaceChildren();$("description").textContent="Ajuste os filtros para explorar o mapa.";$("relations").replaceChildren();$("source").textContent="Nenhuma entidade selecionada.";$("limit").textContent="Dados documentais demonstrativos; nenhuma fonte externa foi consultada.";return}
 $("detailTitle").textContent=e.name;$("description").textContent=e.description;$("source").textContent=e.source;$("limit").textContent=e.limit;
 const badges=$("badges");badges.replaceChildren();[[e.type.toUpperCase(),"ok"],[e.state,""],[e.id,""]].forEach(([label,kind])=>{const span=document.createElement("span");span.className="pill "+kind;span.textContent=label;badges.append(span)});
 const list=$("relations");list.replaceChildren();const links=relations.filter(r=>r.from===e.id||r.to===e.id);
 if(!links.length){const li=document.createElement("li");li.textContent="Nenhuma relação mapeada neste recorte.";list.append(li)}
 else links.forEach(r=>{const other=[...baseEntities,...moduleEntities].find(x=>x.id===(r.from===e.id?r.to:r.from));if(!other)return;const li=document.createElement("li"),button=document.createElement("button");button.type="button";button.className="relation-link";button.textContent=(r.from===e.id?"→ ":"← ")+r.label+": "+other.name;button.setAttribute("aria-label","Navegar para "+other.name+"; vínculo "+r.label+"; classificação "+(r.status==="confirmed"?"confirmada":"inferida"));button.addEventListener("click",()=>navigateToEntity(other.id));const status=document.createElement("span");status.className="relation-status "+(r.status==="confirmed"?"confirmed":"inferred");status.textContent=r.status==="confirmed"?"Confirmada":"Inferida";li.append(button,status);list.append(li)});
}
function selectContext(){const ctx=$("context").value;selected=ctx==="module"?"ORG-AIO-001":ctx==="project"?"PRJ-VAT-001":"ORG-AIO-001";$("moduleSelect").value="all";$("typeFilter").value="all";$("search").value="";render();pushHistory()}
$("context").addEventListener("change",selectContext);
$("moduleSelect").addEventListener("change",()=>{selected=$("moduleSelect").value==="all"?"ORG-AIO-001":"MOD-AIO-"+$("moduleSelect").value;render();pushHistory()});
$("typeFilter").addEventListener("change",()=>{render();pushHistory()});$("search").addEventListener("input",()=>{render();pushHistory()});
$("reset").addEventListener("click",()=>{$("context").value="global";$("moduleSelect").value="all";$("typeFilter").value="all";$("search").value="";selected="ORG-AIO-001";render();navigationHistory.length=0;historyIndex=-1;pushHistory()});
$("backGlobal").addEventListener("click",()=>{$("context").value="global";$("moduleSelect").value="all";$("typeFilter").value="all";$("search").value="";selected="ORG-AIO-001";render();pushHistory()});
$("clearSelection").addEventListener("click",()=>{selected=null;renderDetails();document.querySelectorAll(".node").forEach(n=>{n.classList.remove("selected");n.setAttribute("aria-pressed","false")});pushHistory()});
$("historyBack").addEventListener("click",()=>restoreHistory(-1));$("historyForward").addEventListener("click",()=>restoreHistory(1));
render();pushHistory();
