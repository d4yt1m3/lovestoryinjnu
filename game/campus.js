// A conversation belongs to a save. Like the photo journal, the field guide spans routes.
window.Campus = (() => {
  const scenes = ['', 'start','xu','lin','breakfast','bookmark','walk-xu','walk-lin','october-xu','october-lin'];
  const cats = [
    ['门卫','东门 · 清晨','新生一来就翻肚皮。今天已经送走了三批家长。','#667586',18,57],
    ['锅贴','梧桐道 · 早饭前后','橘白，左耳缺一小角。听见纸袋响就走在你前面。','#e19a58',76,55],
    ['墨点','教学楼 · 午后','总在窗台听课。老师一点名，它就替最后一排答到。','#514a58',15,59],
    ['小满','小蠡湖 · 日落','喜欢蹲在湖边学天鹅洗脸，爪子却一点也不肯沾水。','#fff4df',82,56],
    ['路灯','回宿舍的路 · 夜里','每盏灯下都要停一下。走到岔路口，它会回头等人。','#a58272',22,58],
    ['桂圆','桂花小径 · 十月','自行车筐是它的午睡专座。醒了还要再赖五分钟。','#d58a40',78,58]
  ];
  const backgrounds=['east-gate-morning','avenue-afternoon','classroom-afternoon','lakeside-sunset','road-night','osmanthus-path'];
  const key=['LoveStoryInJNU','cats',1].join('.');
  let found=0;
  try {found=Number(localStorage.getItem(key))&63} catch {}
  function cat(i) {
    const c=cats[i][3];
    return `<svg viewBox="0 0 160 148" aria-hidden="true"><ellipse cx="80" cy="137" rx="74" ry="8" fill="#30264544"/>
      <g stroke="#473847" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="${c}">
      <path class="tail" d="M96 130Q154 148 151 96Q148 83 138 94Q145 122 98 114Z"/>
      <path d="M42 79Q10 140 46 136H107Q134 134 104 77Z"/>
      <path fill="#fff8ed" d="M51 133Q53 78 74 86Q98 89 97 133"/>
      <path d="M25 48L${i===1?'20 32L30 29L20 22':'20 16'}Q18 2 32 9L54 23Q73 17 92 23L119 7Q128 4 124 47Q147 99 74 99Q2 97 25 48Z"/>
      <path fill="#ffb6a7" stroke="none" d="M30 20L46 30L32 36ZM116 20L100 30L114 36Z"/>
      <path fill="#fff8ed" stroke="none" d="M33 76Q64 87 73 46Q81 83 117 76Q109 96 73 96Q43 95 33 76"/>
      <path fill="none" d="${i===5?'M41 59Q48 65 55 59M91 59Q98 65 105 59':'M48 55v9M98 55v9'}M64 72q4 7 9 0q4 7 9 0M12 66l19 4M115 70l20-4M60 114v19M86 114v19"/>
      ${i===0?'<path d="M40 94Q74 109 108 94L105 105Q73 118 44 105Z" fill="#ea7160"/><circle cx="73" cy="112" r="7" fill="#ffd372"/>':''}
      ${i===2?'<path d="M55 27L69 51L83 26" fill="#fffaf4" stroke="none"/>':''}
      ${i===3?'<path d="M50 100Q73 84 73 104Q73 84 96 100V120L73 108L50 120Z" fill="#8cc8da"/>':''}
      ${i===4?'<path d="M30 47Q50 33 61 52T37 70Z" stroke="none" fill="#47384788"/><circle cx="47" cy="58" r="4" fill="#ffdf83" stroke="none"/>':''}
      ${i===1||i===5?'<path d="M57 27l4 10M72 24v11M87 27l-4 10" stroke="#9f633d"/>':''}
      </g></svg>`;
  }
  let api,root,v,bg,n,route,page='',last='',detail=-1,zoom='',notice='';
  const save=(k,value)=>{api.save(k,value); v={...v,[k]:value}};
  const img=name=>'./game/background/'+name+'.webp';
  const button=(action,label,cls='')=>`<button type="button" class="${cls}" data-action="${action}">${label}</button>`;
  const person=id=>Lihu.people[id].name;
  const avatar=id=>`<i class="face ${id}"></i>`;
  const photo=(name,title)=>button('photo:'+name,`<img src="${img(name)}" alt="${title}">`,'picture');
  const has=i=>!!(found & (1<<i));
  const count=()=>cats.filter((_,i)=>has(i)).length;
  function messages() {
    const list=[];
    function add(id,who,line,a,b,c,d,pic) {list.push({id,who,line,choices:[a,c],answers:[b,d],pic})}
    if(v.xuBond) add('Map','xu','学长，箭头现在朝哪边？','朝设计学院。','答对一半，朝我这边！','跟着你走。','那我走慢一点。','east-gate-morning');
    if(v.linBond) add('Book','lin','给你的那张卡片，别扔。','背面还有字？','嗯，留给你写的。','夹进书里了。','那下次见面，我要检查。','clubs-afternoon');
    if(v.xuMemory || n===4 || n===2 && bg==='road-night') add('Bun','xu','七点二十，食堂门口见！','闹钟设好了。','我设了三个，分你一个。','豆浆要甜的吗？','要！今天可以多甜一点。');
    if(n===5 || v.bookDate) add('Leaf','lin','明晚七点，图书馆。记得带上那张卡片。','会提前到。','那我也得提前一点了。','可以借多久？','等我想好下一次见面的理由。');
    if(n>=6){
      const p=Lihu.people[route];
      add('Walk',route,p.line,p.replies[0],p.answers[0],p.replies[1],p.answers[1],'lihu-walk');
    }
    if(v.xuHand && bg==='lakeside-sunset') add('Hand','xu','今天回去的路好短啊。','明天绕远一点？','要绕两圈。','刚才忘了看路。','好巧，我也是。');
    if(v.linTake && bg!=='classroom-afternoon') add('Tape','lin',v.linTake===1?'那段录音，只发给你。':'关掉录音机之后的话，你还记得吗？','我会留着。','耳机也先放你那儿。','再录一次好吗？','等下次。只许你一个人听。');
    if(count()===cats.length && route) {
      if(route==='xu') add('CatXu',route,'六只都找到了！合照怎么还空了一格？','给第七只？','笨蛋，给我们俩呀。','我们也拍一张？','快靠过来，倒计时三秒！');
      else add('CatLin',route,'六只猫的故事都写完了，还缺个书名。','《和你散步》','嗯。作者一栏，写我们两个。','《等我的那盏灯》','其实那天，我也在灯下等你。');
    }
    return list;
  }
  function posts(){
    const items=[];
    if(v.xuBond) items.push(['Gate','xu','开学第一天，捡到一个会转弯的路标。','east-gate-morning','路标申请转正。','批准，明天也要来！']);
    if(v.linBond) items.push(['Club','lin','今天收到了三句一模一样的开场白。第三句，决定装订起来。','clubs-afternoon','第三句有什么特别？','第三个人问了两遍。']);
    if(v.xuMemory) items.push(['Card','xu',v.xuMemory===1?'两张校园卡，今天开始面对面吃早饭。':'今天的签名是交换来的。加号描了两遍，应该够明显了。','breakfast','明早还来吗？','七点十五，不许迟到。']);
    if(v.linMemory) items.push(['Page','lin',v.linMemory===1?'有人把秋天往前挪了一页。':'书里多了一行铅笔字，舍不得擦了。','bookmark','续借一学期。','记得本人来办。']);
    if(v.photoSpot)items.push(['Lake',route,'今天的封面选了'+Lihu.places[v.photoSpot-1][0]+'。摄影师辛苦啦。','lakeside-sunset','模特也辛苦了。','下次换我拍你。']);
    if(v.xuSide)items.push(['Fold','xu','折起来只有一张纸，展开是我们走了一下午的路。','xu-foldout','下次画哪里？','从你宿舍到我宿舍。']);
    if(v.linSound)items.push(['Noise','lin',v.linSound===1?'单车铃响的时候，有人回头了。':'把翻书的声音留给十月。','osmanthus-path','还有空白的磁带吗？','留了一面，给你。']);
    return items.reverse();
  }
  function notes(){
    const rows=[];
    for (const id of ['xu','lin']) {
      const score=v[id+'Bond'];
      if(!score)continue;
      const stage=score>=7?'心动':score>=5?'默契':score>=3?'熟悉':'初识';
      rows.push(`<h3>${avatar(id)}${person(id)}　·　${stage}</h3>`);
      if(id==='xu'){
        if(v.rabbitStyle)rows.push(v.rabbitStyle===1?'地图上，穿红马甲的兔子身边多了一只小兔子。':'她说一长一短的兔耳朵才像我。');
        if(v.xuMemory)rows.push(v.xuMemory===1?'两张卡套，面对面的两只兔子。':'迎新地图上，我的签名旁多了个加号。');
        if(v.xuPlan)rows.push(v.xuPlan===1?'早八的路，画在地图背面。':'跟着许导游，绕到猫睡醒。');
        if(v.xuHand)rows.push(v.xuHand===1?'小指勾回去了。':'摊开掌心，等她来牵。');
      } else {
        if(v.linMemory)rows.push(v.linMemory===1?'书签往前挪一页，秋天就能早到二十九分钟。':'用她的铅笔，把见面的时间写进书里。');
        if(v.linSound)rows.push(v.linSound===1?'明信片的开头是单车铃。':'录下她翻书的声音。');
        if(v.linTake)rows.push(v.linTake===1?'背过身，陪她读完。':'关掉录音机，只留给我听。');
      }
      if(route===id && v.photoSpot)rows.push('外拍 · '+Lihu.places[v.photoSpot-1][0]);
    }
    return rows;
  }
  function calendar(){
    const items=['九月 · 东门迎新值班'];
    if(n===4 || v.xuMemory || n===2 && bg==='road-night')items.push('次日 07:20 · 和知夏吃生煎');
    if(n===5 || v.linMemory || v.bookDate)items.push('次日 19:00 · 图书馆门口借书');
    if(n>=6)items.push('十月周五 · 和'+person(route)+'去小蠡湖');
    if(n===8)items.push('下周五 · 手账编辑部见');
    if(n===9)items.push('周六 19:00 · 图书馆还书');
    if(n===9 && (bg==='osmanthus-path'||v.linSound))items.push('周日 · 收集桂花的声音');
    if(v.linTake && bg!=='classroom-afternoon')items.push('16:20 · 桂花树下见');
    if(v.xuPromise)items.push('周六 · 睡醒了互打电话');
    if(v.linPromise)items.push('下一次 · 听她把书名念完');
    return items;
  }
  const tabs=['消息','朋友圈','相册','日历','备忘录','猫咪图鉴'];
  function content(){
    if(page==='消息')return messages().reverse().map(({id,who,line,choices,answers,pic})=>{
      const a=v['reply'+id]-1;
      return `<article><h3>${avatar(who)}${person(who)}</h3><p>${line}</p>${pic?photo(pic,line):''}`+
        (a>=0?`<p class="me">${choices[a]}</p><p>${answers[a]}</p>`:choices.map((s,i)=>button('reply:'+id+':'+(i+1),s)).join(''))+'</article>';
    }).join('')||'暂时没有新消息';
    if(page==='朋友圈')return posts().map(([id,who,line,pic,comment,answer])=>
      `<article><h3>${avatar(who)}${person(who)}</h3><p>${line}</p>${photo(pic,line)}<div>`+
      button('like:'+id,v['like'+id]?'♥ 已赞':'♡ 赞')+ (v['comment'+id]?`<p>我　${comment}</p><p>${person(who)}　${answer}</p>`:button('comment:'+id,'评论 · '+comment))+'</div></article>').join('')||'还没有动态';
    if(page==='相册')return '<div class="album">'+Lihu.read().map(({x,y,site},i)=>
      button('print:'+i,`<span><img style="left:${50-x*2.5}%;top:${50-y*2.5}%" src="${img('lihu-walk')}"></span>${Lihu.places[site][0]}`)).join('')+
      [...new Set([bg,...posts().map(p=>p[3])])].map(pic=>photo(pic,'校园留影')).join('')+'</div>';
    if(page==='日历')return calendar().map((s,i)=>button('mark:'+i,(v['mark'+i]?'✓　':'○　')+s,'entry')).join('');
    if(page==='备忘录')return notes().map(s=>'<div class="memo">'+s+'</div>').join('')||'今天，开始写第一篇日记。';
    if(detail>=0){
      const [name,place,desc]=cats[detail];
      return `<div class="specimen">${cat(detail)}<h2>${name}</h2>${place}<p>${desc}</p>${count()===6?'全员到齐 · 六只猫的合照':''}</div>`;
    }
    return `<div class="grid">${cats.map(([name,place],i)=>button('cat:'+i,cat(i)+(has(i)?name:place.split(' · ')[0]),has(i)?'':'hidden-cat')).join('')}</div><p>已遇见　${count()} / 6　${notice}</p>`;
  }
  function render(){
    const reminder=calendar().some((_,i)=>!v['seenDate'+i]);
    const unread=messages().some(m=>!v['seen'+m.id]), fresh=posts().some(p=>!v['read'+p[0]]);
    if(!page){
      const i=backgrounds.indexOf(bg);
      root.innerHTML=button(unread?'消息':fresh?'朋友圈':reminder?'日历':'消息','<svg viewBox="0 0 48 48"><rect x="11" y="4" width="26" height="40" rx="6"/><path d="M21 37h6"/></svg>手机'+(unread||fresh||reminder?'<b></b>':''),'launch')+
        (i>=0 && !has(i)?button('find:'+i,cat(i),'stray'):'');
      const stray=root.querySelector('.stray');
      if(stray){stray.style.left=cats[i][4]+'%';stray.style.top=cats[i][5]+'%';stray.setAttribute('aria-label','发现猫咪')}
      return;
    }
    root.innerHTML=`<div class="veil"><section role="dialog" aria-label="校园手机">
      <nav><strong>${n>=6?'十月':'九月'}　${Air.label}</strong>`+
      tabs.map(t=>button(t,t+((t==='消息'&&unread)||(t==='朋友圈'&&fresh)||(t==='日历'&&reminder)?'<b></b>':''),t===page?'current':'')).join('')+
      button('sound','环境音　'+(Air.enabled?'开':'关'),'sound')+'</nav><main><header>'+
      (detail>=0?button('猫咪图鉴','‹ 图鉴'):page)+button('close','收起 ×')+'</header><div class="stream">'+content()+'</div></main></section></div>'+zoom;
  }
  function act(action){
    const [op,id,num]=action.split(':');
    const scroll=root.querySelector('.stream')?.scrollTop||0;
    if(op==='close'){
      if(zoom)zoom='';else {page='';detail=-1}
    }else if(tabs.includes(op)){
      page=op;detail=-1;notice='';
      if(op==='日历')calendar().forEach((_,i)=>{if(!v['seenDate'+i])save('seenDate'+i,1)});
      if(op==='消息')for(const m of messages())if(!v['seen'+m.id])save('seen'+m.id,1);
      if(op==='朋友圈')for(const p of posts())if(!v['read'+p[0]])save('read'+p[0],1);
    }else if(op==='find'||op==='cat'){
      page='猫咪图鉴';
      if(op==='find'){
        found|=1<<id;
        try{localStorage.setItem(key,String(found))}catch{notice='本次收集仅当前页面有效'}
      }
      if(has(+id))detail=+id;else notice=cats[id][1];
    }else if(op==='sound')Air.toggle();
    else if(op==='photo')zoom=button('close',`<img src="${img(id)}" alt="收起照片">`,'zoom');
    else if(op==='print'){
      const p=Lihu.read()[id];
      if(p)zoom=button('close',`<span><img src="${img('lihu-walk')}" style="left:${50-p.x*2.5}%;top:${50-p.y*2.5}%"></span>`,'zoom');
    }else save(op+id,num?Number(num):Number(!v[op+id]));
    render();
    if(page&&!tabs.includes(op))root.querySelector('.stream').scrollTop=scroll;
  }
  function tick(){
    if(!root.isConnected)document.getElementById('root').append(root);
    const {stage,data,gui:g,options:o,pixi}=api.read();
    v=stage.GameVar;
    // Pre-campus saves have no scene marker. Recover it from the loaded script.
    const file=data.currentScene.sceneUrl.split('/').pop().split('.')[0];
    n=Number(v.campusScene) || Math.max(0,scenes.indexOf(file));
    route=n>1?(n%2?'lin':'xu'):'';
    bg=stage.bgName.split('/').pop().split('.')[0];
    const active=g.isEnterGame&&!g.showTitle&&!g.showMenuPanel&&!g.showBacklog&&!g.showExtra&&!g.showFlowchart&&!g.showGlobalDialog&&!g.showPanicOverlay;
    Air.update({scene:scenes[n],line:data.currentSentenceId,bg:stage.bgName,active,volume:o.volumeMain*o.seVolume/10000});
    JnuBlink(pixi,stage.figureAssociatedAnimation,active&&!page);
    const visible=active&&n&&g.showTextBox&&!stage.choose.length&&!document.querySelector('.Choose_item,.li-walk,.oct-track,.oct-edge');
    if(!visible){root.hidden=true;page=zoom=last='';detail=-1;return}
    root.hidden=false;
    const sig=[n,bg,data.currentSentenceId,stage.currentDialogKey].join('/');
    if(sig!==last){last=sig;render()}
  }
  function connect(engine){
    if(api)return;
    api=engine;
    root=document.createElement('div');
    root.id='campus';
    document.getElementById('root').append(root);
    root.addEventListener('click',e=>{
      e.stopPropagation();
      const target=e.target.closest('[data-action]');
      if(target){api.pause();act(target.dataset.action)}
      else if(e.target.classList.contains('veil'))act('close');
    });
    for(const type of ['pointerdown','pointerup','touchstart','touchend','wheel','contextmenu'])
      root.addEventListener(type,e=>{e.stopPropagation();if(type==='contextmenu')e.preventDefault()});
    for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
      if(!page)return;
      e.stopImmediatePropagation();
      if(e.key==='Escape'&&type==='keyup')act('close');
    },true);
    setInterval(tick,100);
  }
  return {connect,reply:i=>save('replyWalk',i+1)};
})();
