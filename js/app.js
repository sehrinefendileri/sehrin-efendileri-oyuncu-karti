const saved={history:[],favorites:[]};
let tab='history', active=null, request;
for(const key of Object.keys(saved)){
  try{
    const arr=JSON.parse(localStorage.getItem('se.card.'+key));
    if(Array.isArray(arr))saved[key]=arr.filter(x=>typeof x==='string');
  }catch{}
  $(key).onclick=()=>{tab=key;renderList()};
}
function save(key){
  try{localStorage.setItem('se.card.'+key,JSON.stringify(saved[key]))}
  catch{notify('Tarayıcı kayıt izni vermedi. Değişiklik bu sekmede kalacak.')}
  renderList();
}
function toggleFavorite(nick){
  const fav=saved.favorites;
  saved.favorites=fav.includes(nick)?fav.filter(x=>x!==nick):[nick,...fav];
  save('favorites');
}
function renderList(){
  for(const key of Object.keys(saved))$(key).setAttribute('aria-pressed',tab===key);
  const list=$('list');
  list.replaceChildren();
  if(!saved[tab].length) list.textContent=tab==='history'?'Sorguladığın oyuncular burada görünecek.':'Karttaki yıldıza dokunarak favorilerine ekleyebilirsin.';
  for(const nick of saved[tab]){
    const btn=document.createElement('button');
    btn.textContent=nick;
    btn.onclick=()=>load(nick);
    list.append(btn);
  }
  if(tab==='history'&&saved.history.length){
    const clear=document.createElement('button');
    clear.className='clear';
    clear.textContent='Geçmişi temizle';
    clear.onclick=()=>{saved.history=[];save(tab)};
    list.append(clear);
  }
}
function display(player){
  active=player;
  $('result').hidden=!player;
  document.body.classList.toggle('has-card',!!player);
  $('profile').replaceChildren();
  if(player)$('profile').append(drawCard(player));
}
function playerURL(nick){
  const url=new URL(location.href);url.search="";url.hash="";
  if(nick)url.searchParams.set('nick',nick);
  return url.href;
}
async function load(nick,restore=false){
  request?.abort();
  const controller=request=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  $('problem').textContent='';
  $('nick').value=nick;
  $('search').classList.add('loading');
  $('search').querySelector('button').disabled=true;
  try{
    const player=await lookup(nick,controller.signal);
    if(controller!==request)return;
    $('nick').value=player.nick;
    display(player);
    saved.history=[...new Set([player.nick,...saved.history])].slice(0,8);
    save('history');
    const url=playerURL(player.nick);
    if(url!==location.href)window.history[restore?'replaceState':'pushState']({},'',url);
    if(!restore&&$("search").getBoundingClientRect().top<0)window.scrollTo(0,0);
  }catch(e){
    if(controller!==request)return;
    display(null);
    $('problem').textContent=controller.signal.aborted?'Sorgu zaman aşımına uğradı. Tekrar dene.':e.message;
    if(!restore&&location.search)window.history.pushState({},'',location.pathname);
  }finally{
    clearTimeout(timeout);
    if(controller===request)endLoading();
  }
}
function endLoading(){
  $('search').classList.remove('loading');
  $('search').querySelector('button').disabled=false;
}
$('search').onsubmit=e=>{
  e.preventDefault();
  const nick=$('nick').value.trim();
  if(nick)load(nick);else $('problem').textContent='Bir nick yaz.';
};
function restorePage(){
  const nick=new URLSearchParams(location.search).get('nick');
  if(nick)load(nick,true);
  else{
    request?.abort();request=null;
    endLoading();
    $('nick').value=$('problem').textContent='';
    display(null);
  }
}
window.addEventListener('popstate',restorePage);
renderList();
restorePage();
