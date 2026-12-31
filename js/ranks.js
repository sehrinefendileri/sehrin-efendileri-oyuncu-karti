const ranks=[
  [0,'Acemi','Başlangıç seviyesinde.'],
  [1.2,'Yetenekli','Dengeli performans.'],
  [1.8,'Usta','Kontrolü elinde tutuyor.'],
  [2.5,'Efsane','Oyuna yön veriyor.']
];
const badges=[
  ['HS Makinesi','En az %35 HS',p=>p.hs_percent>=35],
  ['Durdurulamaz','En az 2,00 K/D',(_,kd)=>kd>=2],
  ['Savaşçı','1.000.000 üzeri hasar',p=>p.total_damage>1000000]
];
const decimal=x=>x.toFixed(2).replace('.',',');
function performanceOf(p){
  const kd=Number(p.total_kills)/(Number(p.total_deaths)||1);
  const level=ranks.reduce((n,[min],i)=>kd>=min?i:n,0);
  const next=ranks[level+1],current=ranks[level];
  return {kd,level,current,next,progress:next?(kd-current[0])/(next[0]-current[0]):1,
    earned:badges.filter(b=>b[2](p,kd))};
}
