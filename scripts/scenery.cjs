// Original seasonal studies. Render to .cache/legacy with Node and librsvg.
const fs=require('node:fs');
// Keep the original vector studies separate from the finished game art.
for (const dir of ['backgrounds','characters']) fs.mkdirSync('.cache/legacy/'+dir,{recursive:true});
const {execFileSync}=require('node:child_process');
let seed=44;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const group=(transform,body)=>'<g transform="'+transform+'">'+body+'</g>';
const dot=(x,y,r,c,alpha=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${alpha}"/>`;
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const line=(x,y,a,b,w,c)=>`<path d="M${x} ${y}L${a} ${b}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
function picture(file,x,y,w,h){
  const png=fs.readFileSync('assets/'+file+'.png').toString('base64');
  return `<image x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" xlink:href="data:image/png;base64,${png}"/>`;
}
function gradient(id,a,b,radial=false){
  const tag=radial?'radialGradient':'linearGradient';
  return `<${tag} id="${id}" ${radial?'':'x1="0" y1="0" x2="0" y2="1"'}><stop stop-color="${a}"/><stop offset="100%" stop-color="${b}" stop-opacity="${radial?0:1}"/></${tag}>`;
}
const defs=gradient('sky','#6985b5','#ffe6cf')+gradient('ice','#939db9','#d9ddec')+
  gradient('light','#fff6d8','#ffe3a3',true)+gradient('mist','#fff7f8','#ffdfec',true)+gradient('glass','#7b90a8','#fdf0cf');
function winter(){
  let body=rect(0,0,1920,740,'url(#sky)')+rect(0,710,1920,370,'url(#ice)');
  for(let i=0;i<24;i++){
    const x=i*92-30,y=430+rand()*180;
    body+=rect(x,y,116,740-y,'#8992ac')+rect(x-6,y-6,126,9,'#d4d8e4');
    for(let j=0;j<6;j++)body+=rect(x+14,y+14+j*42,77,24,j>1&&rand()<.4?'#edc89e':'#677995');
  }
  body+=rect(0,710,1920,50,'#b9c4db');
  function tree(x,y,len,angle,d){
    const ax=x+Math.sin(angle)*len,ay=y-Math.cos(angle)*len;
    let t=line(x,y,ax,ay,Math.max(1,len*.08),d>4?'#37415a':'#525570');
    if(d>0)for(const s of [-1,1])t+=tree(ax,ay,len*(.57+rand()*.22),angle+s*rand()*.8,d-1);
    return t;
  }
  for(let i=0;i<21;i++)body+=tree(96*i+30,750,100+rand()*140,rand()*.3-.15,6);
  body+=dot(1170,490,680,'url(#light)',.92);
  for(let i=0;i<24;i++)body+=line(i*280-2000,1080,1010+(i-12)*48,750,2,'#828cac');
  for(const y of [775,818,886,1000])body+=line(0,y,1920,y,3,'#9aa3bb');
  for(const x of [55,1530,1860]){
    body+=tree(x,925,365,rand()*.3-.15,8);
    body+=line(x,925,x-360,1080,23,'#939cb6');
  }
  body+='<path d="M0 0H920L769 101H0Z" fill="#283955"/>'+rect(0,94,772,32,'#51617a')+rect(0,124,755,7,'#fff2c9');
  body+='<g opacity=".45">'+rect(0,138,714,600,'url(#glass)')+'</g>';
  for(const x of [75,685])body+=rect(x,104,28,770,'#32405a')+rect(x+25,104,7,762,'#a6a6af');
  for(let i=0;i<5;i++)body+=rect(0,598+26*i,597,21,'#775257')+rect(0,598+26*i,597,4,'#d79878');
  for(const x of [73,527])body+=rect(x,743,22,138,'#34435b');
  body+=rect(0,746,627,30,'#473c4b')+rect(0,732,627,15,'#e4b698');
  for(const x of [1290,1720]){
    body+=rect(x,277,12,568,'#424960')+dot(x+6,259,36,'#fff7db')+dot(x+6,259,170,'url(#light)');
  }
  return body+repeat(690,()=>dot(rand()*1920,rand()*1080,rand()**4*5+.6,'#fff',rand()*.78));
}
function canopy(gold){
  const palette=gold?['#c27c22','#eda52f','#ffc740','#ffdc5d','#fff2a4']:['#c27589','#ec9bb0','#ffaec4','#ffd2db','#fff1ef'];
  function spray(x,y,len,angle,depth){
    const a=x+len*Math.cos(angle),b=y+len*Math.sin(angle);
    let s=line(x,y,a,b,len*.065,'#66484a')+line(x,y-3,a,b-4,len*.019,'#cc8765');
    if(depth){
      for(let i=-1;i<=1;i++)s+=spray(a,b,len*(.42+rand()*.29),angle+i*.65+rand()*.4-.2,depth-1);
    }else{
      for(let j=0;j<32;j++){
        const px=a+rand()*122-61,py=b+rand()*84-42;
        const k=Math.min(4,Math.floor(j/7));
        s+=group('translate('+px+' '+py+') rotate('+rand()*360+') scale('+(.5+rand())+')',
          gold?'<path d="M0 0L-15-15Q-15-24-3-22L0-17L2-24Q17-26 16-15Z" fill="'+palette[k]+'"/>':
          repeat(5,i=>group('rotate('+i*72+')','<ellipse cy="-6" rx="4.6" ry="6.9" fill="'+palette[k]+'"/>'))+dot(0,0,2,'#ffe6a1'));
      }
    }
    return s;
  }
  return spray(-35,230,350,-.39,4)+group('translate(1920 0) scale(-1 1)',spray(-25,310,332,-.51,4));
}
for(const name of ['winter','ginkgo','spring','xu-finale','lin-finale']){
  const gold=name==='ginkgo',xu=name==='xu-finale',lin=name==='lin-finale';
  let body;
  if(name==='winter')body=winter();
  else{
    const base=gold?'avenue-afternoon':xu?'east-gate-morning':'lakeside-sunset';
    body=picture('backgrounds/'+base,0,0,1920,1080);
    body+='<g opacity=".22">'+rect(0,0,1920,1080,gold?'#ffae24':'#ffe6f6')+'</g>'+canopy(gold);
    body+=dot(xu?520:1350,300,680,'url(#light)',.83);
    if(xu||lin){
      const who=xu?'xu-zhixia':'lin-wanqing';
      body+=group(xu?'rotate(5 1150 540)':'rotate(-4 900 450)',picture('characters/'+who+(xu?'-smile':'-shy'),xu?40:-290,xu?-50:-128,2280,3420));
      body+=dot(115,1050,610,'url(#mist)',.86)+dot(1860,950,560,'url(#mist)',.74);
    }
    body+=repeat(185,i=>{
      const x=rand()*1920,y=gold&&i<105?790+rand()*290:rand()*1080;
      if((xu||lin)&&x>515&&x<1530&&y<700)return '';
      return group('translate('+x+' '+y+') rotate('+rand()*360+') scale('+(.3+rand()**3*2.2)+')',gold?'<path fill="#ffcf44" d="M0 0L-14-12Q-11-20-2-18L0-12L2-17Q12-19 15-11Z"/>':'<path fill="#fff1f8" d="M0 0Q-13-9-5-22L0-18L4-23Q15-13 0 0Z"/>');
    });
  }
  const svg='<svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><defs>'+defs+'</defs>'+body+'</svg>';
  execFileSync('rsvg-convert',['-o','.cache/legacy/backgrounds/'+name+'.png'],{input:svg});
}
