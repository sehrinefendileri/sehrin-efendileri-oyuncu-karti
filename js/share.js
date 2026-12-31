let timer;
function notify(msg){
  $('toast').textContent=msg;
  clearTimeout(timer);
  timer=setTimeout(()=>$('toast').textContent='',3200);
}
async function copyText(value){
  try{await navigator.clipboard.writeText(value);notify('Panoya kopyalandı.')}
  catch{window.prompt('Kopyalamak için metni seç:',value)}
}
$('ip').onclick=()=>copyText($('ip').textContent.trim());
$('link').onclick=()=>copyText(location.href);
$('share').hidden=!navigator.share;
$('share').onclick=async()=>{
  try{await navigator.share({title:document.title,url:location.href})}
  catch(e){if(e.name!=='AbortError')notify('Paylaşılamadı. Bağlantıyı kopyalayabilirsin.')}
};
$('download').onclick=async()=>{
  const player=active;
  if(!player)return;
  $('download').disabled=true;
  try{
    const file=document.createElement('a');
    file.download=player.nick.replace(/[\\/:*?"<>|]/g,'_')+'_Kart.png';
    file.href=await renderPNG(player);
    file.click();
  }catch{notify('Görsel oluşturulamadı. Tekrar dene.')}
  finally{$('download').disabled=false}
};
