window.Seasons = (() => {
  const react = () => window.__WEBGAL_UI_SDK__.react;
  const h = (...args) => react().createElement(...args);
  const btn = (text,onClick,className,extra) => h('button',{type:'button',onClick,className,...extra},text);
  function Craft({options,finish}){
    const leaf=options[0].text.startsWith('叶柄');
    const [side,pick]=react().useState(0);
    const [sent,send]=react().useState(false);
    react().useEffect(()=>{
      if(!sent)return;
      const id=setTimeout(()=>finish(side),600);
      return ()=>clearTimeout(id);
    },[sent]);
    const drawing=h('svg',{viewBox:'0 0 700 680',className:'scrap',fill:'none',stroke:'#7c5347',strokeWidth:7,strokeLinecap:'round'},
      h('path',{d:'M206 589Q150 544 198 488Q155 451 193 395Q165 269 201 281Q235 284 243 368L259 368Q277 258 307 282Q325 303 304 393Q353 451 309 490Q354 535 317 589Q353 632 275 612L243 612Q166 634 206 589Z',fill:'#fffcf4'}),
      h('path',{d:'M224 418v10M280 418v10M240 449q6 13 14 0q8 13 15 0M205 498q-65-42-69-8q6 29 53 34M317 514q63-6 70-44q-7-20-31-6l-33 12'}),
      h('path',{d:'M198 443h17M291 443h16',stroke:'#f4aba1',strokeWidth:13}),
      h('g',{className:'fan',transform:side?'translate(257 503) rotate(180) scale(.53)':'translate(377 263) rotate(9)'},
        h('path',{d:side?'M-64 0Q0 16 64 0':'M0 0Q18 95 0 212',strokeWidth:9,stroke:'#ae7928'}),
        h('path',{d:'M0 0C-54-63-191-81-289-134Q-291-172-258-179Q-242-218-209-201Q-190-243-153-222Q-118-263-79-232Q-28-274 1-161Q29-260 70-225Q101-254 144-224Q186-248 207-202Q252-210 256-177Q288-175 286-132C176-82 61-67 0 0Z',fill:'#f6bd37',stroke:'#d99a27'}),
        Array.from({length:15},(_,i)=>h('path',{key:i,d:'M0 0 Q'+(i-7)*14+' -88 '+(i-7)*36+' '+(-213+Math.abs(i-7)*9),stroke:'#ffdf76',strokeWidth:3}))));
    return h('section',{className:'october craft '+(leaf?'leaf':'letter')+(sent?' sent':''),role:'dialog'},
      h('div',{className:'oct-sheet'},
        h('header',null,leaf?'银杏拼贴':'银杏树下的邮局',h('small',null,leaf?'设计学院　/　十一月':'文学社　/　十一月')),
        h('div',{className:'desk'},
          h('div',{className:'stationery'},leaf?drawing:h('div',{className:'post-note'},h('small',null,'林晚晴　收'),h('p',null,'我在第三扇窗边',h('br'),'给你留了个座。'),h('small',null,side?'明天见。':'寄给一年前的你。'))),
          h('div',{className:'directions'},options.map((o,i)=>btn(o.text,()=>pick(i),'craft-option',{key:i,'aria-pressed':side===i,disabled:sent})),
            btn(leaf?'贴好啦':'投递',()=>send(true),'oct-confirm',{disabled:sent})))));
  }

  const cards=[
    ['许知夏','恋人','xu-finale','今天地图上又多了一条小路。','从我这里，到你身边。'],
    ['许知夏','挚友','ginkgo','下一版地图的署名顺序，','石头剪刀布，三局两胜！'],
    ['林晚晴','恋人','lin-finale','这一次，借阅期限由我来填。','写到纸的背面，也还没写完。'],
    ['林晚晴','挚友','spring','靠窗的位子还空着。','新稿子到了，老规矩，你先读。'],
    ['陈映禾','恋人','chen-finale','自拍倒计时只剩一秒。','来得及，再靠近一点。'],
    ['陈映禾','挚友','lakeside-sunset','下次换我给你看包。','地平线就交给你啦。'],
    ['沈予安','恋人','shen-finale','周三那一格画得太满，','喜欢你，写到了星期四。'],
    ['沈予安','挚友','classroom-afternoon','有问题就举手。','第一排，永远给你留座。']
  ];
  const key=['LoveStoryInJNU','letters',1].join('.');
  function collected(){
    try{return Number(localStorage.getItem(key))&((1<<cards.length)-1)}catch{return 0}
  }
  function Card({index,close,archive=false}){
    const [name,relation,pic,a,b]=cards[index];
    const [reverse,flip]=react().useState(false);
    const [error,fail]=react().useState(false);
    react().useEffect(()=>{
      if(!archive){
        try{localStorage.setItem(key,String(collected()|1<<index))}catch{fail(true)}
      }
    },[index]);
    return h('section',{className:'october afterword',role:'dialog','aria-label':'结局明信片'},
      h('div',{className:'oct-sheet'},
        h('header',null,name+'　·　'+relation,h('small',null,'恋在江南　/　又一个九月')),
        btn(reverse?h('div',null,h('strong',null,'恋在江南'),h('p',null,'江南大学 · 蠡湖校区'),h('p',null,'故事与制作　d4yt1m3　／　引擎　WebGAL'),h('p',null,'谢谢你陪她走过这一年。')):
          h('div',{className:'inscription'},a,h('br'),b,h('p',null,'—— '+name)),
          ()=>flip(!reverse),'postcard'+(reverse?' reverse':''),{style:reverse?{}:{backgroundImage:'url(./game/background/'+pic+'.webp)'},'aria-label':'翻面'}),
        h('footer',null,error?'浏览器未允许保存明信片':archive?'江南来信':'故事完　·　已收进江南来信',btn('翻面',()=>flip(!reverse),'turn'),btn(archive?'返回':'回到标题',close,'oct-confirm'))));
  }
  function End({options,finish}){
    const id=options[0].text.includes('予安')?'shen':options[0].text.includes('映禾')?'chen':options[0].text.includes('知夏')?'xu':'lin';
    const index=(id==='xu'?0:id==='lin'?2:id==='chen'?4:6)+(window.Campus.ending(id)===2?1:0);
    return h(Card,{index,close:()=>finish(0)});
  }
  function Letters(){
    const [i,select]=react().useState(-2);
    const bits=collected();
    if(!bits)return null;
    if(i===-2)return btn(h('span',{className:'Title_button_text'},'江南来信'),()=>select(-1),'Title_button');
    if(i>=0)return h(Card,{index:i,archive:true,close:()=>select(-1)});
    return h('section',{className:'october afterword',role:'dialog'},h('div',{className:'oct-sheet'},
      h('header',null,'江南来信',h('small',null,'已收到　'+cards.filter((_,j)=>bits&1<<j).length+' / '+cards.length)),
      h('div',{className:'mailbox'},cards.map(([name,rel,pic],j)=>{
        const open=bits&1<<j;
        return btn(h('span',null,name+'　·　'+(open?rel:'未寄达')),()=>select(j),'envelope',{key:j,disabled:!open,style:open?{backgroundImage:'url(./game/background/'+pic+'.webp)'}:{}});
      })),h('footer',null,btn('合上',()=>select(-2),'oct-confirm'))));
  }
  return {Craft,End,Letters};
})();
