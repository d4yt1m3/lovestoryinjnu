window.October = (() => {
  const react = () => window.__WEBGAL_UI_SDK__.react;
  const h = (...args) => react().createElement(...args);

  function Fold({finish, options}) {
    const [first, pick] = react().useState(null);
    const [closed, fold] = react().useState(false);
    const labels = ['桥边', '教学楼'];
    const panels = [0, 1, 2, 3].map(i => {
      const side = i === 0 ? 0 : i === 3 ? 1 : null;
      const turned = side !== null && (first === side || closed);
      const front = h('div',{className:'oct-front',style:{backgroundPosition:i*100/3+'% center'}});
      if (side===null) return h('div',{key:i,className:'oct-panel'},front);
      return h('button',{key:i, className:'oct-panel oct-edge'+(turned?' turned':''),
        disabled:turned, 'aria-label':options[side].text,
        onClick:()=>first===null ? pick(side) : fold(true)},
        front, h('span',{className:'oct-tab'},labels[side]+(side?' ‹':' ›')),
        h('div',{className:'oct-back'},h('span',null,side?'( •ᴗ• )':'( •‿• )')));
    });
    return h('section',{className:'october oct-fold',role:'dialog','aria-label':'口袋折页'},
      h('div',{className:'oct-sheet'},
        h('header',null,'许知夏的工作台',h('small',null,'江南手账　/　十月')),
        h('div',{className:'oct-strip'},panels),
        h('footer',null,
          first===null?'选一头，沿虚线往里折':closed?'两只兔子碰面了。':'再折另一边，看看纸背',
          first!==null && h('button',{onClick:()=>{pick(null);fold(false)}},'摊开'),
          closed && h('button',{className:'oct-confirm',onClick:()=>finish(first)},'看背面的留言'))));
  }

  function Sound({finish,options}) {
    const [track,select] = react().useState(0);
    const [playing,mark] = react().useState(null);
    const [failed,fail] = react().useState(false);
    const ref = react().useRef(null);
    function stop() {
      if (ref.current) ref.current.pause();
      ref.current = null;
    }
    react().useEffect(()=>stop,[]);
    function play(i) {
      stop();
      select(i);
      fail(false);
      if (playing===i) { mark(null); return; }
      const audio = new Audio('./game/vocal/'+(i?'page':'bell')+'.mp3');
      ref.current=audio;
      mark(i);
      audio.onended=()=>{if(ref.current===audio)mark(null)};
      audio.play().catch(()=>{if(ref.current===audio){fail(true);mark(null)}});
    }
    return h('section',{className:'october oct-sound',role:'dialog','aria-label':'声音明信片'},
      h('div',{className:'oct-sheet'},
        h('header',null,'等一朵桂花',h('small',null,'书友协会　/　声音明信片')),
        h('p',null,failed?'当前无法试听，仍可选择片段。':'点一下试听，挑一段做开头。'),
        options.map((o,i)=>h('button',{key:i,className:'oct-track','aria-pressed':track===i,onClick:()=>play(i)},
          h('b',null,playing===i?'Ⅱ':'▶'),o.text,
          h('span',{className:'oct-bars'+(playing===i?' running':''),'aria-hidden':true},
            Array.from({length:48},(_,n)=>h('i',{key:n,style:{height:(10+Math.abs(Math.cos(n*4.2))*(i?80*Math.sin(n*.14)**2:80*Math.exp(-(n%24)/9)))+'%'}}))),
          h('small',null,'00:03'))),
        h('footer',null,'已选 · '+options[track].text,
          h('button',{className:'oct-confirm',onClick:()=>{stop();finish(track)}},'放进明信片'))));
  }
  return {Fold,Sound};
})();
