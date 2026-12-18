// A conversation belongs to a save. Like the photo journal, the field guide spans routes.
window.Campus = (() => {
  const scenes = ['', 'start','xu','lin','breakfast','bookmark','walk-xu','walk-lin','october-xu','october-lin','third-xu','third-lin','fourth-xu','fourth-lin','fifth-xu','fifth-lin','epilogue-xu','epilogue-lin','chen','first-chen','october-chen','third-chen','fourth-chen','fifth-chen','epilogue-chen','shen','first-shen','october-shen','third-shen','fourth-shen','fifth-shen','epilogue-shen'];
  const newcomers = {
    tang:['唐梨','共振动漫社','右声道','配音','放映会','录雪声','湖边首映','耳机分你一边，听完记得还我。','这次片尾字幕多了一个名字。','classroom-afternoon'],
    lu:['陆星遥','天见天文协会','星图','等第一颗星','观测摊位','看冬夜星空','湖边看星星','今晚的天气，适合把头抬起来。','今天的观测记录多了一个人。','road-night'],
    qin:['秦涵','汉风社','书包上的小燕子','试衣摆','换旧布','送热茶','曲水桥见','明天试装书脊，能把你的帆布包也带来吗？','今天针线包里的白线又少了一截。','osmanthus-path']
  };
  for(const id of Object.keys(newcomers)){
    for(const prefix of ['','first-','october-','third-','fourth-','fifth-','epilogue-'])scenes.push(prefix+id);
  }
  const ids=['','xu','lin','chen','shen',...Object.keys(newcomers)];
  const extraIds=Object.keys(newcomers);
  const missed=()=>v[route+'Ending']===3;
  const cats = [
    ['门卫','东门 · 清晨','新生一来就翻肚皮。今天已经送走了三批家长。','#667586',18,57],
    ['锅贴','梧桐道 · 早饭前后','橘白，左耳缺一小角。听见纸袋响就走在你前面。','#e19a58',76,55],
    ['墨点','教学楼 · 午后','总在窗台听课。老师一点名，它就替最后一排答到。','#514a58',15,59],
    ['小满','小蠡湖 · 日落','喜欢蹲在湖边学天鹅洗脸，爪子却一点也不肯沾水。','#fff4df',8,55],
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
  const person=id=>newcomers[id]?.[0] || (id==='shen'?'沈予安':id==='chen'?'陈映禾':Lihu.people[id].name);
  const avatar=id=>`<i class="face ${id}"></i>`;
  const photo=(name,title)=>button('photo:'+name,`<img src="${img(name)}" alt="${title}">`,'picture');
  const has=i=>!!(found & (1<<i));
  const count=()=>cats.filter((_,i)=>has(i)).length;
  // A date belongs to the person we met that month, even after changing plans.
  const owner = (key,active) => ids[v[key]] || (active ? route : '');
  const october = () => owner('autumnDate',n>=6 && n<=17 || n>=20 && n<=24 || n>=27 && (n-18)%7>=2);
  function messages() {
    const list=[];
    function add(id,who,line,a,b,c,d,pic) {list.push({id,who,line,choices:[a,c],answers:[b,d],pic})}
    for(const [id,info] of Object.entries(newcomers)){
      if(v[id+'Bond'])add(id+'Hi',id,info[7],'收到！','那就说好了。','我能带点什么？','带上你自己。');
      if(v[id+'First'])add(id+'First',id,info[2]+'，记得吗？','当然。','下次见面要抽查。','有新进展？','等你来就知道啦。');
      if(v[id+'Autumn'])add(id+'Oct',id,'十月一起'+info[3]+'的那天，过得好快。','下次慢一点。','那要早点出门。','再来一次？','等你约我。');
      if(v[id+'Fair'])add(id+'Fair',id,'谢谢你来帮忙，终于收摊了。','辛苦啦。','见到你就值了。','一起吃饭？','好呀，等我！');
      if(v[id+'Winter'])add(id+'Win',id,'回去以后有好好暖手吗？','已经暖和了。','那就好。','还差一点。','热茶分你一半。');
      if(v[id+'Ending'] && !missed())add(id+'End',id,v[id+'Ending']===1?'男朋友，今天也一起回去吗？':'老朋友，来招新摊位帮忙吗？','我到了。','看见啦！','等我五分钟。','好，慢慢来。');
      if(route===id && count()===cats.length && !missed())add(id+'Cat',id,'六只猫都认全啦？','还差一张合照。','我来帮你拍。','想看看吗？','下课就来！');
    }
    if(v.xuBond) add('Map','xu','学长，箭头现在朝哪边？','朝设计学院。','答对一半，朝我这边！','跟着你走。','那我走慢一点。','east-gate-morning');
    if(v.linBond) add('Book','lin','给你的那张卡片，别扔。','背面还有字？','嗯，留给你写的。','夹进书里了。','那下次见面，我要检查。','clubs-afternoon');
    if(v.mapDate || v.xuMemory || n===4 || n===2 && bg==='road-night') add('Bun','xu','七点二十，食堂门口见！','闹钟设好了。','我设了三个，分你一个。','豆浆要甜的吗？','要！今天可以多甜一点。');
    if(n===5 || v.bookDate) add('Leaf','lin','明晚七点，图书馆。记得带上那张卡片。','会提前到。','那我也得提前一点了。','可以借多久？','等我想好下一次见面的理由。');
    if(v.shenBond)add('Notes','shen','课表上那格粉色，你猜是什么口味的？','原味蛋挞。','答对了，奖励你一半。','今天想吃抹茶的。','那我们一人买一种，交换半个。');
    if(v.shenFirst)add('Lunch','shen','今天午休的小测验，十六加一等于？','十七。','满分！明天还来吗？','一整本书。','这道题以后有两个标准答案了。');
    if(v.shenTalk)add('Board','shen','下次我站上讲台，你还来吗？','给我留个位子。','第一排，正中间。','我带上水杯。','喝水的时候也算点头。');
    if(v.shenCup)add('Sugar','shen','有个同学拿三个纸杯来找我复仇了。','结果呢？','我们俩把糖吃完了。','我能报名吗？','带上饭团，免报名费。');
    if(v.shenSnow)add('Break','shen','休息了四十五分钟，我还想再休息一会儿。','去散步？','我就在路灯下面。','还有五分钟。','留给你了。');
    if(!missed() && n===31)add('TermShen','shen',v.shenEnding===1?'男朋友，周四也给我留着好吗？':'答疑角的第一位同学，今天吃什么？','老规矩。','你来就好。','让我想想。','慢慢想，我等得起。');
    if(route==='shen' && count()===cats.length)add('CatShen','shen','六只猫两两碰面，一共见几次？','十五次。','满分。我们呢？','看它们愿不愿意。','好吧，这次算你赢。');
    if(v.chenBond)add('Arrow','chen','底片归我，肖像权归你。','能不能给我修一下？','修好了。箭头扶正了。','给照片起个名？','《反方向的你》。','east-gate-morning');
    if(v.photoDate || n>=19 && n<=24)add('Tree','chen','四点五十，梧桐道。别忘了带眼睛。','两只都带来了。','很好，比我的镜头多一只。','眼镜算吗？','那我今天有四只。');
    if(october()==='chen')add('Focus','chen','今天借你相机。手腕带记得套上。','你拍什么？','我拍你学拍照的样子。','摔坏了怎么办？','你站在原地，我过去。');
    if(owner('novemberDate',n===21||!v.firstVisit&&n>=21)==='chen')add('Gallery','chen','摄影展给我留了六十厘米。','挂得下几张？','如果挂证件照，能挂一个年级。','需要帮手吗？','需要一双能把照片贴平的手。');
    if(owner('winterDate',n===22||!v.firstVisit&&n>=22)==='chen')add('Cold','chen','从外面进屋，眼镜又起雾了。','我来接你。','你站住，我循声靠近。','镜头还好吗？','放心，裹得比我暖。');
    if(n===23 || n===24)add('Timer','chen','帮我算算，十秒钟能跑多远？','从三脚架跑到我身边。','那你先站好。','走过来也够了。','我试了。还多出五秒。');
    if(!missed() && n===24)add('Frame','chen',v.chenEnding===1?'男朋友，今年的迎新照想怎么拍？':'搭档，今年的招新照归你啦。','你也要入镜。','这次我站中间。','先把箭头拿来。','不许再指反啦。');
    if(route==='chen' && count()===cats.length)add('CatChen','chen','终于集齐六位模特了！','拍张大合照？','行。你负责说服它们。','选谁做封面？','锅贴。它是唯一没动的。');
    if(Lihu.people[october()]){
      const p=Lihu.people[october()];
      add('Walk',october(),p.line,p.replies[0],p.answers[0],p.replies[1],p.answers[1],'lihu-walk');
    }
    if(v.xuHand && (v.autumnDate || n>=10 || bg==='lakeside-sunset')) add('Hand','xu','今天回去的路好短啊。','明天绕远一点？','要绕两圈。','刚才忘了看路。','好巧，我也是。');
    if(v.linTake && (v.autumnDate || n>=10 || bg!=='classroom-afternoon')) add('Tape','lin',v.linTake===1?'那段录音，只发给你。':'关掉录音机之后的话，你还记得吗？','我会留着。','耳机也先放你那儿。','再录一次好吗？','等下次。只许你一个人听。');
    if(count()===cats.length && (route==='xu'||route==='lin')) {
      if(route==='xu') add('CatXu',route,'六只都找到了！合照怎么还空了一格？','给第七只？','笨蛋，给我们俩呀。','我们也拍一张？','快靠过来，倒计时三秒！');
      else add('CatLin',route,'六只猫的故事都写完了，还缺个书名。','《和你散步》','嗯。作者一栏，写我们两个。','《等我的那盏灯》','其实那天，我也在灯下等你。');
    }
    if(v.xuLeaf)add('Fan','xu',v.xuLeaf===1?'小兔子的伞漏雨了！':'今天的裙子，风一吹就跳舞。','我来补一笔。','记得带你的红笔。','明天再捡一片？','好，银杏树下见。','ginkgo');
    if(v.linMail)add('Post','lin',v.linMail===1?'去年的我托我说一声，谢谢。':'明天的我想问，靠窗那个位置几点开放？','第三扇窗，一直给你留着。','好。那我带两杯热茶。','我也可以来吗？','椅子早就搬过来了。','ginkgo');
    if(owner('winterDate',n>=12)==='xu')add('Term','xu','期末倒计时。你的程序跑完了吗？','进度条还在动。','我的模型也还站着！','我想先吃点东西。','给我带一份，记账上。');
    if(owner('winterDate',n>=12)==='lin')add('Draft','lin','写馄饨的时候，肚子一直叫。','写之前先吃一碗。','这算采风吗？','我念给你听？','那我大概会饿两倍。');
    if((n>14 || n===14 && bg!=='east-gate-morning') && route==='xu')add('Print','xu','今天要把那两本书都带上。','封面归你，扉页归我。','成交。','请问许老师肯签名吗？','那得看你拿什么来换。');
    if(n>=15 && route==='lin')add('Read','lin','第一排有个座，给你的。','需要我带什么？','纸巾。两包。','能提前入场吗？','你来就开门。');
    if(!missed() && n===16)add('Year','xu',v.xuEnding===1?'男朋友，今天听谁指路？':'搭档，今天轮到我举牌了。','听许学姐的。','再叫一遍！','我负责拍照。','那我负责笑。','east-gate-morning');
    if(!missed() && n===17)add('Year','lin',v.linEnding===1?'猜猜今天信箱里会有几封情书？':'老朋友，信箱搭好了。','我写的算吗？','算。请亲自投递。','能寄到明年吗？','可以，我慢慢等。','clubs-afternoon');
    return list;
  }
  function posts(){
    const items=[];
    for(const [id,info] of Object.entries(newcomers)){
      if(v[id+'First'])items.push([id+'Post',id,info[8],info[9],'我也记得。','下次见。']);
      if(v[id+'Ending']===1)items.push([id+'Date',id,'今年还是两个人一起。',id+'-finale','明年呢？','明年也要。']);
    }
    if(v.xuBond) items.push(['Gate','xu','开学第一天，捡到一个会转弯的路标。','east-gate-morning','路标申请转正。','批准，明天也要来！']);
    if(v.linBond) items.push(['Club','lin','今天收到了三句一模一样的开场白。第三句，决定装订起来。','clubs-afternoon','第三句有什么特别？','第三个人问了两遍。']);
    if(v.xuMemory) items.push(['Card','xu',v.xuMemory===1?'两张校园卡，今天开始面对面吃早饭。':'今天的签名是交换来的。加号描了两遍，应该够明显了。','breakfast','明早还来吗？','七点十五，不许迟到。']);
    if(v.linMemory) items.push(['Page','lin',v.linMemory===1?'有人把秋天往前挪了一页。':'书里多了一行铅笔字，舍不得擦了。','bookmark','续借一学期。','记得本人来办。']);
    if(v.shenFirst)items.push(['Pastry','shen','有人把星期三的中午也涂成了粉色。','avenue-afternoon','下次我去排队。','我来占座！']);
    if(v.shenTalk)items.push(['Chalk','shen','今天举手举过了头顶。','classroom-afternoon','后排都听懂了。','第一排也算。']);
    if(v.shenCup)items.push(['Cup','shen','最后一颗柠檬糖，有人猜赢了吗？','ginkgo','允许反悔吗？','当然。']);
    if(v.shenSnow)items.push(['Snow','shen',v.shenSnow===1?'今天就爬到这儿。':'两个土豆，靠在一起。','winter','它们还在吗？','在我相册里。']);
    if(!missed() && n===31)items.push(['NewTerm','shen',v.shenEnding===1?'周三太短，借了个周四。':'欢迎来午间答疑角。',v.shenEnding===1?'shen-finale':'clubs-afternoon','第一排还有空吗？','给你留了。']);
    if(v.chenBond)items.push(['Camera','chen','今天拍了一张很好笑的照片。答应了本人，只发风景。','east-gate-morning','当事人路过。','我可没说是谁。']);
    if(v.chenFirst)items.push(['Class','chen',v.chenFirst===1?'今天的合照，影子也算。':'我在照片背面找到了自己的名字。','avenue-afternoon','地平线合格吗？','明天继续上班。']);
    if(v.chenShot)items.push(['Ride','chen',v.chenShot===1?'今天小蠡湖把光借给了我们。':'有辆单车，正好骑进了十月。','lakeside-sunset','我拍的那张？','对呀，摄影师。']);
    if(v.chenPrint)items.push(['Show','chen','《摄影师在场》。展墙只有六十厘米，欢迎凑近看。','ginkgo','门票多少钱？','两块五，老顾客免票。']);
    if(!missed() && n===24)items.push(['Again','chen',v.chenEnding===1?'今年的合照，我站他旁边。':'今年的摄影师也在照片里。',v.chenEnding===1?'chen-finale':'clubs-afternoon','可以留吗？','当然，洗两份。']);
    if(v.photoSpot)items.push(['Lake',october(),'今天的封面选了'+Lihu.places[v.photoSpot-1][0]+'。摄影师辛苦啦。','lakeside-sunset','模特也辛苦了。','下次换我拍你。']);
    if(v.xuSide)items.push(['Fold','xu','折起来只有一张纸，展开是我们走了一下午的路。','xu-foldout','下次画哪里？','从你宿舍到我宿舍。']);
    if(v.linSound)items.push(['Noise','lin',v.linSound===1?'单车铃响的时候，有人回头了。':'把翻书的声音留给十月。','osmanthus-path','还有空白的磁带吗？','留了一面，给你。']);
    if(v.xuLeaf || v.linMail)items.push(v.xuLeaf?['Nov','xu','十一月，没作业也见了四次面。','ginkgo','下次星期五见。','不用带相机！']:['Nov','lin','每到第三扇窗，我就想往旁边挪一个位置。','ginkgo','两人桌。','嗯，两人桌。']);
    if(v.xuWinter || v.linProof)items.push(v.xuWinter?['Jan','xu','放走两班车以后，冬天就短了一点。','winter','又等到春天了。','这回我先到。']:['Jan','lin','今年最后一天，稿子终于寄出去了。','winter','薄荷糖很好吃。','读者的稿费。']);
    if(!missed() && (n===16 || n===17))items.push(route==='xu'?['End','xu',v.xuEnding===1?'合印本，一共两册。男朋友拿走了一册。':'我的摄影师涨价了。二十一块。',v.xuEnding===1?'xu-finale':'spring','接受预订吗？','你是终身会员。']:['End','lin',v.linEnding===1?'第一次约会。两个人，十二把椅子。':'约好了，一年一本。',v.linEnding===1?'lin-finale':'spring','明年还有吗？','座位留好了。']);
    return items.reverse();
  }
  const memories={
    tang:{First:['塔台看见了阿黑。','一盏等它回家的灯。'],Autumn:['藏在录音里的呼吸。','宿舍宵禁前最后一班。'],Fair:['等到最后一帧。','观众一号的签名。'],Winter:['踩出一串脚印。','雪地里的鼻音。']},
    lu:{First:['长椅上多了一块箭头。','一起发现一颗星。'],Autumn:['飞机先得一分。','云像一块炸鸡。'],Fair:['用乒乓球变出月亮。','外套下面的小星空。'],Winter:['三盏排队的路灯。','给外公打电话。']},
    qin:{First:['白瓷扣做的月亮。','摸得到的暗星。'],Autumn:['欠她一份小笼。','同手同脚走路。'],Fair:['七只练习用的燕子。','缝在一起的口袋。'],Winter:['试穿没缝完的外衣。','藏在袖子里的针脚。']}
  };
  function notes(){
    const rows=[];
    for (const id of ids.slice(1)) {
      const score=v[id+'Bond'];
      if(!score)continue;
      const stage=v[id+'Ending']===3?'错过':v[id+'Ending']===1?'恋人':v[id+'Ending']===2?'挚友':score>=7?'心动':score>=5?'默契':score>=3?'熟悉':'初识';
      rows.push(`<h3>${avatar(id)}${person(id)}　·　${stage}</h3>`);
      if(newcomers[id]){
        const info=newcomers[id];
        rows.push(info[1]+' · '+info[2]);
        for(const [key,pair] of Object.entries(memories[id])){
          if(v[id+key])rows.push(pair[v[id+key]-1]);
        }
        continue;
      }
      if(id==='shen'){
        rows.push('她把吃蛋挞的时间涂成了粉色。');
        if(v.shenFirst)rows.push(v.shenFirst===1?'第一次当沈老师的学生。':'八页的餐巾纸小书。');
        if(v.workshop===4)rows.push('第七只兔子，留给我折。');
        if(v.shenTalk)rows.push(v.shenTalk===1?'替后排问了第三步。':'会点头的小乌龟。');
        if(v.shenCup)rows.push(v.shenCup===1?'换到右边，赢了一颗柠檬糖。':'最后一颗糖留给了她。');
        if(v.shenSnow)rows.push(v.shenSnow===1?'雪地里的一只小乌龟。':'长椅上两个靠在一起的土豆。');
        continue;
      }
      if(id==='chen'){
        rows.push('一张举反了箭头的迎新照。');
        if(v.workshop===3)rows.push('窗玻璃里，一张长着兔耳朵的合影。');
        if(v.chenFirst)rows.push(v.chenFirst===1?'两道影子也进了合照。':'合照背面，给摄影师留了签名的位置。');
        if(v.chenShot)rows.push(v.chenShot===1?'留住了湖面的一束光。':'按下快门，单车正好经过。');
        if(v.chenPrint)rows.push(v.chenPrint===1?'亲手写下照片说明。':'留给观众一张空相纸。');
        if(v.chenWinter)rows.push(v.chenWinter===1?'冬天交换的围巾。':'分着喝完一壶姜茶。');
        continue;
      }
      if(id==='xu'){
        if(v.workshop===1)rows.push('她剪小窗，我替她转动手里的纸。');
        if(v.rabbitStyle)rows.push(v.rabbitStyle===1?'地图上，穿红马甲的兔子身边多了一只小兔子。':'她说一长一短的兔耳朵才像我。');
        if(v.xuMemory)rows.push(v.xuMemory===1?'两张卡套，面对面的两只兔子。':'迎新地图上，我的签名旁多了个加号。');
        if(v.xuPlan)rows.push(v.xuPlan===1?'早八的路，画在地图背面。':'跟着许导游，绕到猫睡醒。');
        if(v.xuHand)rows.push(v.xuHand===1?'小指勾回去了。':'摊开掌心，等她来牵。');
      } else {
        if(v.workshop===2)rows.push('她念了我的名字，我差点写进书里。');
        if(v.linMemory)rows.push(v.linMemory===1?'书签往前挪一页，秋天就能早到二十九分钟。':'用她的铅笔，把见面的时间写进书里。');
        if(v.linSound)rows.push(v.linSound===1?'明信片的开头是单车铃。':'录下她翻书的声音。');
        if(v.linTake)rows.push(v.linTake===1?'背过身，陪她读完。':'关掉录音机，只留给我听。');
      }
      if(id==='xu'){
        if(v.xuLeaf)rows.push(v.xuLeaf===1?'一片银杏叶，两只兔子共用一把伞。':'捡了片银杏叶，给兔子做裙子。');
        if(v.xuWinter)rows.push(v.xuWinter===1?'车窗上画了兔子。':'录下了等校车的声音。');
      }else{
        if(v.linMail)rows.push('第三扇窗边的座位，寄给'+(v.linMail===1?'昨天':'明天')+'的她。');
        if(v.linProof)rows.push(v.linProof===1?'轮流念稿，在想停的地方画圈。':'交换稿纸，留下一整页批注。');
      }
    if(october()===id && v.photoSpot)rows.push('外拍 · '+Lihu.places[v.photoSpot-1][0]);
    }
    return rows;
  }
  function calendar(){
    const items=['九月 · 东门迎新值班'];
    if(v.firstVisit){
      if(v.mapDate || v.firstVisit===1)items.push('周三 07:20 · 和知夏吃生煎');
      if(v.studyDate)items.push('周三 12:30 · 和予安吃蛋挞');
      if(v.dubDate)items.push('周三 15:00 · 听唐梨的配音');
      if(v.photoDate)items.push('周三 16:50 · 梧桐道拍合照');
      if(v.bookDate && v.photoDate)items.push('周三 19:00 · 图书馆借书');
      if(v.lakeDate && v.bookDate)items.push('周四 · 和星遥、秦涵试封底');
      if(v.linMemory)items.push('九月底 · 手工书交稿');
      if(newcomers[october()])items.push('十月 · 和'+person(october())+newcomers[october()][3]);
      else if(october()==='shen')items.push('十月 · 第一排听予安讲题');
      else if(october())items.push('十月 · 和'+person(october())+'去小蠡湖');
      if(v.xuPromise)items.push('周六 · 睡醒了互打电话');
      if(v.linPromise)items.push('下一次 · 听她把书名念完');
      for(const [key,active,entries] of [
        ['novemberDate',[10,11,21,28,35,42,49],['十一月 · 银杏树下','十一月 · 书友协会信箱','十一月 · 摄影展','十一月 · 数学摊位',...extraIds.map(id=>'十一月 · '+newcomers[id][4])]],
        ['winterDate',[12,13,22,29,36,43,50],['一月 · 等校车','十二月 · 陪晚晴改稿','一月 · 车站拍照','一月 · 陪予安休息',...extraIds.map(id=>'一月 · '+newcomers[id][5])]],
        ['springDate',[14,15,23,30,37,44,51],['开春 · 东门碰头','三月 · 朗读会','三月 · 双人照','三月 · 一起填课表',...extraIds.map(id=>'三月 · '+newcomers[id][6])]]
      ]){
        const index=v[key]?v[key]-1:active.indexOf(n);
        if(index>=0)items.push(entries[index]);
      }
      if([16,17,24,31,38,45,52].includes(n))items.push('又到九月 · 迎新日');
      return items;
    }
    if(route==='chen'){
      if(n>18||bg==='lakeside-sunset')items.push('周三 16:50 · 梧桐道');
      if(n>=20)items.push('十月 · 小蠡湖外拍');
      if(n>=21)items.push('十一月 · 摄影展布展');
      if(n>=22)items.push('冬日 · 校车站碰头');
      if(n>=23)items.push('春天 · 两个人的合照');
      if(!missed() && n===24)items.push('九月 · 摄影爱好者协会招新');
      return items;
    }
    if(n===4 || v.xuMemory || n===2 && bg==='road-night')items.push('次日 07:20 · 和知夏吃生煎');
    if(n===5 || v.linMemory || v.bookDate)items.push('次日 19:00 · 图书馆门口借书');
    if(n>=6)items.push('十月周五 · 和'+person(route)+'去小蠡湖');
    if(n>=8 && route==='xu')items.push('下周五 · 手账编辑部见');
    if(n>=9 && route==='lin')items.push('周六 19:00 · 图书馆还书');
    if(n>=9 && route==='lin' && (bg==='osmanthus-path'||v.linSound))items.push('周日 · 收集桂花的声音');
    if(v.linTake && (n>=10 || bg!=='classroom-afternoon'))items.push('16:20 · 桂花树下见');
    if(v.xuPromise)items.push('周六 · 睡醒了互打电话');
    if(v.linPromise)items.push('下一次 · 听她把书名念完');
    if(n>=10)items.push(route==='xu'?'十一月 · 周五留给知夏':'十一月 · 书友协会的信箱');
    if(n>=12)items.push(route==='xu'?'一月 · 等一班校车':'十二月 · 陪晚晴改稿');
    if(n>=14)items.push(route==='xu'?'开春 · 在东门碰头':'开春 · 湖边朗读会');
    if(n>=16)items.push('又到九月 · 迎新日');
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
    if(page==='相册')return '<div class="album">'+(v.chenShot?button('negative',Viewfinder.photo(v.chenShot-1)+(v.chenShot===1?'十月 · 湖光':'十月 · 单车')):'')+Lihu.read().map(({x,y,site},i)=>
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
      <nav><strong>${n===1 && v.sharedMonth?['','十月','十一月','期末','开春'][v.sharedMonth]:n>=18?['九月','九月','十月','十一月','一月','三月','九月'][(n-18)%7]:n>=16?'九月':n>=14?'三月':n===13?'十二月':n===12?'一月':n>=10?'十一月':n>=6?'十月':'九月'}　${Air.label}</strong>`+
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
    else if(op==='negative')zoom=button('close',Viewfinder.photo(v.chenShot-1),'zoom');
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
    route=n>=18?ids[3+Math.floor((n-18)/7)]:n>1?(n%2?'lin':'xu'):'';
    bg=stage.bgName.split('/').pop().split('.')[0];
    const active=g.isEnterGame&&!g.showTitle&&!g.showMenuPanel&&!g.showBacklog&&!g.showExtra&&!g.showFlowchart&&!g.showGlobalDialog&&!g.showPanicOverlay;
    Air.update({scene:scenes[n],line:data.currentSentenceId,bg:stage.bgName,active,volume:o.volumeMain*o.seVolume/10000});
    JnuBlink(pixi,stage.figureAssociatedAnimation,active&&!page);
    const visible=active&&n&&g.showTextBox&&!stage.choose.length&&!document.querySelector('.Choose_item,.li-walk,.october');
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
  return {connect,ending:id=>Number(api.ending(id)),reply:i=>save('replyWalk',i+1)};
})();
