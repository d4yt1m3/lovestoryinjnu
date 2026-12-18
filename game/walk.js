// The choice IDs are supplied by WebGAL in the same order as the scene scripts.
window.Lihu = (() => {
  const key = ['LoveStoryInJNU', 'journal', 1].join('.');
  const places = [
    ['黑天鹅小岛', 33, 44, '两位湖主正在碰头。', '一只等另一只，等到水纹都散了。'],
    ['曲水桥', 44, 61, '桥拐了好几个弯，还是被我画出了界。', '走得慢一点，就能在桥上多待一会儿。'],
    ['史记亭', 60, 40, '亭子旁边那一点红，是我！', '风把背书声吹到了水面上。'],
    ['图书馆', 83, 31, '下次把我们也画进窗子里吧。', '第三扇窗，去年秋天的座位。']
  ];
  const people = {
    xu: { name:'许知夏', time:'16:12', line:'学长，十月的手账还缺一张封面！', hint:'帮我找找小蠡湖那两位黑乎乎的湖主？', replies:['收到，许主编！','我可以自由发挥吗？'], answers:['工资是两份生煎，见面结算。','可以呀，拍一张你想带我去的地方。'], goal:0 },
    lin: { name:'林晚晴', time:'16:35', line:'看到借阅卡上那座桥了吗？', hint:'桥在小蠡湖上。猜到了就拍给我，我来找你。', replies:['我猜到是哪座桥了。','如果我找错了呢？'], answers:['那我先带着第二卷出发了。','那就以你的照片为准。'], goal:1 }
  };
  const read = () => {
    try {
      const book = JSON.parse(localStorage.getItem(key));
      return Array.isArray(book) ? book.filter(p => p && Object.hasOwn(people,p.route) &&
        Number.isInteger(p.site) && places[p.site] && Number.isFinite(p.x) && Number.isFinite(p.y)) : [];
    } catch { return []; }
  };
  function write(photo) {
    const rest = read().filter(p => p.route !== photo.route || p.site !== photo.site);
    try { localStorage.setItem(key, JSON.stringify([photo,...rest])); return true; }
    catch { return false; }
  }
  const h = (...args) => window.__WEBGAL_UI_SDK__.react.createElement(...args);
  const useValue = initial => window.__WEBGAL_UI_SDK__.react.useState(initial);
  const btn = (label, onClick, cls='', extra={}) => h('button',{type:'button',className:cls,onClick,...extra},label);
  const map = './game/background/lihu-walk.webp';
  function Print({photo}) {
    const {x,y,route,site} = photo, place = places[site];
    return h('article',{className:'li-print'},
      h('div',{className:'li-photo'},h('img',{src:map,alt:place[0],style:{left:(50-x*2.5)+'%',top:(50-y*2.5)+'%'}})),
      h('h2',null,place[0]), h('p',null,place[route==='xu'?3:4]),
      h('small',null,'10 月  ·  '+people[route].name));
  }
  function Shelf() {
    const [i,set] = useValue(-1), book = read();
    if (!book.length) return null;
    if (i < 0) return btn(h('span',{className:'Title_button_text'},'江南手账'),()=>set(0),'Title_button');
    return h('div',{className:'li-walk li-shelf',role:'dialog','aria-label':'江南手账'},
      h('section',{className:'li-paper'},h('header',null,'江南手账',btn('合上 ×',()=>set(-1))),
        h(Print,{photo:book[i] || book[0]}),
        h('footer',null,btn('‹ 上一页',()=>set(i-1),'',{disabled:i===0}), (i+1)+' / '+book.length,
          btn('下一页 ›',()=>set(i+1),'',{disabled:i>=book.length-1}))));
  }
  function Walk({route,finish}) {
    const person=people[route], [step,go]=useValue('phone'), [reply,answer]=useValue(-1);
    const [photo,frame]=useValue(null), [error,fail]=useValue(false);
    const exit=()=>finish(4);
    const collected = read().filter(p=>p.route===route).map(p=>p.site);
    function move(dx,dy) {
      frame({...photo,x:Math.min(80,Math.max(20,photo.x+dx)),y:Math.min(80,Math.max(20,photo.y+dy))});
    }
    function pan(e) {
      const delta = {ArrowUp:[0,-2],ArrowDown:[0,2],ArrowLeft:[-2,0],ArrowRight:[2,0]}[e.key];
      if (delta) { e.preventDefault(); e.stopPropagation(); move(...delta); }
    }
    function aim(site) {
      const [,x,y]=places[site];
      frame({route,site,x:Math.min(x,80),y});
      go('camera');
    }
    function focus(e) {
      const r=e.currentTarget.getBoundingClientRect();
      const x=Math.max(20,Math.min(80,(e.clientX-r.left)*100/r.width));
      const y=Math.max(20,Math.min(80,(e.clientY-r.top)*100/r.height));
      frame({...photo,x,y});
    }
    const [name,px,py]=places[photo?.site ?? 0];
    const inside=photo && Math.abs(photo.x-px)<20 && Math.abs(photo.y-py)<20;
    function keep(send){
      if (!write(photo)) return fail(true);
      if (send) finish(photo.site);
      else go('map');
    }
    const header = (title,back) => h('header',null,btn('‹ 返回',back),title,btn('直接赴约',exit));
    return h('div',{className:'li-walk li-'+route+' li-step-'+step,role:'dialog','aria-label':'十月 · 小蠡湖'},
      step==='phone' && h('section',{className:'li-chat'},
        h('header',null,h('time',null,person.time),person.name,btn('直接赴约',exit)),
        h('div',{className:'li-thread'},
          h('div',{className:'li-avatar'}),h('p',null,person.line),h('p',null,person.hint),
          reply<0 ? btn(h('img',{src:map,alt:'小蠡湖手绘地图'}),()=>go('map'),'li-attachment') :
            h('div',{className:'li-chat-reply'},h('p',{className:'mine'},person.replies[reply]),h('p',null,person.answers[reply]))),
        h('footer',null,reply<0 ? person.replies.map((s,i)=>btn(s,()=>{window.Campus.reply(i);answer(i)},'',{key:i})) :
          btn('打开小蠡湖地图  →',()=>go('map'),'primary'))),
      step==='map' && h('section',{className:'li-full'},
        header('小蠡湖  /  十月',()=>go('phone')),
        places.map(([label,x,y],i)=>btn((collected.includes(i)?'✓ ':'')+label,()=>aim(i),'li-pin',{key:i,style:{left:x+'%',top:y+'%'}})),
        h('footer',null,collected.length ? '已贴入手账 '+collected.length+' / 4　·　选个地点再拍一张' : reply===1?'选一处你想和她见面的地方':person.hint)),
      step==='camera' && h('section',{className:'li-full'},
        h('div',{className:'li-view',onClick:focus,tabIndex:0,onKeyDown:pan,'aria-label':'取景框，使用方向键移动'},h('div',{className:'li-frame',style:{left:photo.x+'%',top:photo.y+'%'}})),
        header(name,()=>go('map')),
        h('footer',null,h('span',null,inside?'轻点画面调整构图':'把'+name+'放回取景框'),btn('拍照',()=>go('print'),'primary',{disabled:!inside}))),
      step==='print' && h('section',{className:'li-paper'},
        h('header',null,photo.site===person.goal?'江南手账 · 找到啦':'江南手账',btn('重拍',()=>go('camera'))),
        h(Print,{photo}), h('footer',null,error ? '浏览器未允许保存' : btn(collected.includes(photo.site)?'替换照片，继续逛':'贴好，再逛逛',()=>keep(false)),
          btn(error?'不保存，继续':collected.includes(photo.site)?'替换并发给她':'贴好，发给她',error?()=>finish(photo.site):()=>keep(true),'primary'))));
  }
  return {Walk,Shelf,read,people,places};
})();
