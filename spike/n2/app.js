"use strict";
const materials = [
  {id:"DEMO-001",name:"Mapa de arquitetura",summary:"Demonstra como uma visão sintética pode apresentar componentes fictícios e suas fronteiras.",detail:"Fixture: três componentes imaginários ligados por relações ilustrativas. Nenhum componente, nome ou relação representa a arquitetura oficial AIO."},
  {id:"DEMO-002",name:"Estrutura institucional",summary:"Demonstra a apresentação de unidades e papéis fictícios sem atribuir autoridade real.",detail:"Fixture: Escritório Alfa, Núcleo Beta e papel de demonstração. Não representa organograma, responsável ou mandato real."},
  {id:"DEMO-003",name:"Roadmap de evolução",summary:"Demonstra uma sequência visual de marcos fictícios e estados claramente identificados.",detail:"Fixture: marco Aurora, marco Brisa e marco Cais. Datas, prazos e estados reais foram deliberadamente omitidos."},
  {id:"DEMO-004",name:"Proveniência e fluxo",summary:"Demonstra como indicar origem sintética e caminho ilustrativo de um dado.",detail:"Fixture: registro de demonstração originado em uma fonte fictícia local e apresentado sem conexão externa."},
  {id:"DEMO-005",name:"Segurança e governança",summary:"Demonstra uma área de referência para controles e limites, sem implementar segurança.",detail:"Fixture: política ilustrativa de acesso negado por padrão. Não há autenticação, autorização ou enforcement neste protótipo."},
  {id:"DEMO-006",name:"Painel executivo",summary:"Demonstra uma síntese de leitura executiva com informação fictícia e contextualizada.",detail:"Fixture: indicador sintético sem métrica real, cálculo operacional ou dado empresarial."},
  {id:"DEMO-007",name:"Processos operacionais",summary:"Demonstra a navegação por etapas fictícias de um processo.",detail:"Fixture: receber, analisar e concluir são rótulos demonstrativos, não um workflow executável."},
  {id:"DEMO-008",name:"Ciclo de vida",summary:"Demonstra a apresentação de estados fictícios para projeto, produto ou escritório.",detail:"Fixture: estados ilustrativos sem efeito sobre entidades ou sistemas reais."},
  {id:"DEMO-009",name:"Integrações e fronteiras",summary:"Demonstra a distinção visual entre referência e integração efetivamente conectada.",detail:"Fixture: conectores são apenas formas visuais. Não há API, credencial, rede ou integração."},
  {id:"DEMO-010",name:"Riscos e dependências",summary:"Demonstra a apresentação de relações hipotéticas sem afirmar causalidade.",detail:"Fixture: relação potencial ilustrativa, sem dependência real, risco avaliado ou impacto calculado."}
];
const $ = id => document.getElementById(id);
let activeIndex = 0;
let view = "executive";
let filtered = materials.map((_, index) => index);
let searchQuery = "";
function parseHash(){
  const match = location.hash.match(/(?:^|[&#])material=(\d{1,2})/);
  const v = location.hash.match(/(?:^|[&#])view=(executive|detailed)/);
  if(match){const n=Number(match[1]);if(n>=1&&n<=materials.length)activeIndex=n-1;}
  if(v)view=v[1];
}
function writeHash(){
  const hash="#material="+String(activeIndex+1).padStart(2,"0")+"&view="+view;
  if(location.hash!==hash)history.pushState(null,"",hash);
}
function renderNav(){
  const nav=$("material-nav");nav.replaceChildren();
  filtered.forEach(index=>{
    const item=materials[index],button=document.createElement("a");
    button.href="#material="+String(index+1).padStart(2,"0")+"&view="+view;button.className="nav-item";button.setAttribute("aria-current",index===activeIndex?"page":"false");
    const number=document.createElement("span");number.className="nav-number";number.textContent=String(index+1).padStart(2,"0");
    const name=document.createElement("span");name.className="nav-name";name.textContent=item.name;
    button.append(number,name);nav.append(button);
  });
  $("count").textContent=filtered.length+(filtered.length===1?" item":" itens");
}
function render(){
  const item=materials[activeIndex];
  $("crumb").textContent=String(activeIndex+1).padStart(2,"0")+" · "+item.name;
  $("eyebrow").textContent="MATERIAL "+String(activeIndex+1).padStart(2,"0")+" / 10";
  $("title").textContent=item.name;$("summary").textContent=item.summary;
  $("record-id").textContent=item.id;$("state").textContent="Exemplo ilustrativo";
  $("detail-text").textContent=item.detail;$("details").hidden=view!=="detailed";
  $("position").textContent=String(activeIndex+1).padStart(2,"0")+" / 10";
  document.querySelectorAll("[data-view]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.view===view)));
  renderNav();
}
function selectMaterial(index){activeIndex=index;render();writeHash();}
function move(delta){activeIndex=(activeIndex+delta+materials.length)%materials.length;searchQuery="";$("search").value="";filtered=materials.map((_,i)=>i);render();writeHash();}
function applySearch(query){
  searchQuery=query.trim().toLocaleLowerCase("pt-BR");
  filtered=materials.map((item,index)=>({item,index})).filter(({item})=>(item.name+" "+item.summary+" "+item.detail).toLocaleLowerCase("pt-BR").includes(searchQuery)).map(({index})=>index);
  const nav=$("material-nav");
  if(filtered.length){if(!filtered.includes(activeIndex))activeIndex=filtered[0];render();}
  else {nav.replaceChildren();const empty=document.createElement("p");empty.textContent="Nenhum material encontrado.";empty.className="sidebar-note";nav.append(empty);$("count").textContent="0 itens";}
}
$("previous").addEventListener("click",()=>move(-1));$("next").addEventListener("click",()=>move(1));
document.querySelectorAll("[data-view]").forEach(button=>button.addEventListener("click",()=>{view=button.dataset.view;render();writeHash();}));
$("search").addEventListener("input",event=>applySearch(event.target.value));
window.addEventListener("popstate",()=>{parseHash();filtered=materials.map((_,i)=>i);searchQuery="";$("search").value="";render();});
window.addEventListener("hashchange",()=>{parseHash();filtered=materials.map((_,i)=>i);searchQuery="";$("search").value="";render();});
parseHash();render();
