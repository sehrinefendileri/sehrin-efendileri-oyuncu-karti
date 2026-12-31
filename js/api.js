async function lookup(nick,signal){
  const {data,error}=await supabaseClient.rpc('search_player',{search_input:nick}).abortSignal(signal);
  if(error) throw new Error('Sorgu tamamlanamadı. Bağlantını kontrol edip tekrar dene.');
  if(!data?.length) throw new Error('Oyuncu bulunamadı. Nickini kontrol et.');
  const p=data[0];
  if(!p.nick || [p.total_kills,p.total_deaths].some(x=>x==null || !Number.isFinite(Number(x))))
    throw new Error('Oyuncunun istatistikleri eksik.');
  return p;
}
