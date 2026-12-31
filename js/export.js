// PNG boyutları cihazın ekran genişliğinden bağımsızdır.
async function renderPNG(player){
  const image=new Image();
  image.src='banner.jpg';
  await image.decode();
  const {level,current,kd,progress,earned,stats,accent,target}=cardData(player);
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  const font=(size,weight=700)=>ctx.font=weight+' '+size+'px "Segoe UI", Arial, sans-serif';
  const white='#fafaff',soft='#bdc2d2',red='#ff526b';
  font(82);
  const lines=[''];
  for(const ch of player.nick){
    if(ctx.measureText(lines.at(-1)+ch).width>1060)lines.push('');
    lines[lines.length-1]+=ch;
  }
  const top=392+96*(lines.length-1);
  const foot=top+690+(earned.length?108:0);
  canvas.width=1200;
  canvas.height=foot+123;
  function box(x,y,w,h,fill,r=0){
    ctx.fillStyle=fill;
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  }
  function label(value,x,y,size,color=white,weight=700,width=1080){
    font(size,weight);ctx.fillStyle=color;
    ctx.fillText(value,x,y,width);
  }
  function symbol(key,x,y,size,color){
    ctx.save();ctx.translate(x,y);ctx.scale(size/24,size/24);
    ctx.strokeStyle=color;ctx.lineWidth=1.8;ctx.lineJoin=ctx.lineCap='round';
    ctx.stroke(new Path2D(icons[key]));ctx.restore();
  }
  box(0,0,1200,canvas.height,'#161923');
  ctx.save();
  ctx.beginPath();ctx.rect(0,0,1200,top);ctx.clip();
  ctx.drawImage(image,280,top-630,920,920);
  const veil=ctx.createLinearGradient(280,0,1200,0);
  veil.addColorStop(0,'#161923');veil.addColorStop(1,'#16192352');
  box(280,0,920,top,veil);
  const fade=ctx.createLinearGradient(0,top-310,0,top);
  fade.addColorStop(0,'#16192300');fade.addColorStop(1,'#161923');
  box(0,0,1200,top,fade);
  ctx.restore();
  box(0,0,1200,9,red);
  label('ŞEHRİN EFENDİLERİ',60,113,34);
  lines.forEach((line,i)=>label(line,60,253+i*96,82));
  symbol('tier'+level,60,top-100,56,accent);
  label(current[1],130,top-57,43,accent);
  box(60,top,1080,198,'#0b0e16',26);
  label('K/D ORANI',100,top+63,26,soft);
  label(decimal(kd),100,top+149,78,white,700,250);
  label(current[2],390,top+63,34);
  box(390,top+89,708,15,'#343747',7);
  box(390,top+89,708*progress,15,red,7);
  label(target,390,top+157,31,soft,400);
  stats.forEach(([key,name,value],i)=>{
    const x=60+550*(i%2),y=top+226+219*Math.floor(i/2);
    box(x,y,530,199,'#212531',22);
    symbol(key,x+36,y+36,42,red);
    label(name,x+96,y+70,34,soft,500);
    label(value,x+37,y+157,62,white,700,455);
  });
  earned.forEach(([name],i)=>{
    const x=60+365*i,y=top+674;
    box(x,y,350,83,'#481e2c',16);
    symbol('medal',x+20,y+20,43,'#ff93a4');
    label(name,x+78,y+54,32,white,700,254);
  });
  box(60,foot,1080,2,'#383b49');
  label('COUNTER-STRIKE 1.6',60,foot+75,31,soft);
  ctx.textAlign='right';
  label($('ip').textContent.trim(),1140,foot+75,33);
  return canvas.toDataURL('image/png');
}
