// Side-on bicycle. The travel, spokes, pedals and knees share a single clock.
window.Viewfinder = (() => {
  const h = (...args) => window.__WEBGAL_UI_SDK__.react.createElement(...args);
  const spokes = Array.from({length:12},(_,i)=>
    '<path d="M0 -39V39" transform="rotate('+i*15+')" stroke="#f7d2bb" stroke-width=".65" opacity=".7"/>').join('');
  const wheel = x => `<g transform="translate(${x} 142)">
      <circle r="41" stroke="#392f44" stroke-width="5"/>
      <circle r="38" stroke="#edb492" stroke-width="1.5"/>
      <g class="vf-wheel">${spokes}<path d="M-3 -33h6" stroke="#ffbb56" stroke-width="4"/></g>
      <circle r="4" fill="#563847"/>
    </g>`;
  const bike = `<svg viewBox="0 0 248 194" class="vf-rider" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <ellipse cx="111" cy="185" rx="110" ry="5" fill="#562f51" opacity=".39"/>
    ${wheel(53)}${wheel(194)}
    <g stroke="#49374a" stroke-width="3">
      <path d="M10 123Q30 82 78 104M153 121Q174 83 220 104M16 88H77M18 89L53 142L74 88"/>
      <path d="M100 76L121 141L53 142L102 88M120 141L179 92L194 142M105 93L178 86M180 94L168 62L156 63" stroke="#394655" stroke-width="6"/>
      <path d="M101 76L121 141L54 141L103 88M121 141L179 92L194 142M105 92L178 85" stroke="#9cc5bd" stroke-width="2"/>
      <path d="M175 80H226L219 103H183Z" fill="#534053" stroke-width="2"/>
      <path d="M181 82H225M188 85L192 99M198 85L201 99M208 85L210 99M219 85L218 99" stroke="#956a64" stroke-width="1.6"/>
      <path d="M86 75H114" stroke-width="8"/>
      <path d="M53 134L120 127A14 14 0 0 1 120 155L53 149Z" fill="#535766"/>
      <circle cx="120" cy="141" r="11" stroke="#c39d86"/>
    </g>
    ${['back','front'].map(side=>`<g class="vf-${side}">
      <path stroke="${side==='front'?'#42354c':'#352c44'}" stroke-width="13"/>
      <path stroke="#ffe2c3" stroke-width="5"/>
      <path stroke="#453040" stroke-width="4"/>
    </g>`).join('')}
    <g fill="#59384b" stroke="#482f42" stroke-width="2">
      <path d="M124 40Q112 27 121 14L142 12L147 26L151 30L147 32L146 40L136 39L136 48Z" fill="#ecac82"/>
      <path d="M119 35Q107 28 118 14Q123 3 141 9L150 15L145 16L150 24L139 19L137 29L131 24L130 33Z"/>
      <path d="M123 15Q108 9 102 18T80 20Q92 32 110 23L120 24"/>
      <path d="M114 34L136 42L126 63L120 78L87 72L96 48Z" fill="#e1a24b"/>
      <path d="M96 43Q104 33 118 36L126 39L113 48Z" fill="#ffcb6b"/>
      <path d="M126 48Q133 44 136 53L144 64L166 61L168 68L139 74L121 59" fill="#e9a747"/>
      <path d="M91 36Q105 31 114 45L101 70L78 60Z" fill="#5a5265"/>
      <path d="M93 38Q112 28 119 53" stroke="#443247" fill="none" stroke-width="4"/>
      <path d="M165 62Q175 58 174 66L167 69Z" fill="#f3b18f"/>
      <path d="M122 11L140 9L149 15M137 51L145 63L165 60M181 79H226" fill="none" stroke="#ffda95" stroke-width="2"/>
    </g></svg>`;
  // Solve the two-segment leg at each pedal angle; the forward knee is the upper intersection.
  function pose(angle){
    const x=120+17*Math.cos(angle), y=141+17*Math.sin(angle);
    const dx=x-103,dy=y-74,len=Math.hypot(dx,dy);
    const bend=Math.sqrt(43*43-len*len/4)/len;
    const kneeX=103+dx/2+dy*bend,kneeY=74+dy/2-dx*bend;
    return [`M103 70L${kneeX} ${kneeY}L${x-4} ${y-4}`,`M${x-9} ${y-3}l15 1`,`M120 141L${x} ${y}h-9h18`];
  }
  function rider(){
    let i=0;
    const curves=pose(Math.PI).concat(pose(0));
    return bike.replace(/<path stroke=/g,()=>'<path d="'+curves[i++]+'" stroke=');
  }
  function photo(index){
    return '<span role="img" aria-label="'+(index===1?'暮色里骑车的人':'小蠡湖的夕照')+'" class="vf-scene">'+
      (index===1?rider():'')+'</span>';
  }

  function Viewfinder({options,finish}){
    const {useEffect,useRef,useState}=window.__WEBGAL_UI_SDK__.react;
    const [target,select]=useState(0);
    const [ready,focus]=useState(true);
    const [armed,queue]=useState(false);
    const [shot,review]=useState(false);
    const [take,repeat]=useState(0);
    const stage=useRef(null);
    useEffect(()=>{
      if(!target || shot || ready)return;
      const svg=stage.current.querySelector('.vf-rider');
      const wheels=svg.querySelectorAll('.vf-wheel');
      const legs=svg.querySelectorAll('.vf-back path,.vf-front path');
      const start=performance.now();
      let id;
      function draw(time){
        const progress=Math.min(1,Math.max(0,(time-start)/1680));
        const remaining=(1-progress)*2.7;
        const angle=-remaining*248/41;
        svg.style.transform='translateX('+(-remaining*100)+'%)';
        for(const wheel of wheels)wheel.setAttribute('transform','rotate('+(angle*180/Math.PI)+')');
        const d=pose(angle/2.5+Math.PI).concat(pose(angle/2.5));
        legs.forEach((leg,i)=>leg.setAttribute('d',d[i]));
        if(progress<1)id=requestAnimationFrame(draw);
        else focus(true);
      }
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)focus(true);
      else draw(start);
      return ()=>cancelAnimationFrame(id);
    },[target,shot,ready,take]);
    useEffect(()=>{if(ready && armed)review(true)},[ready,armed]);
    function aim(i){
      select(i);queue(false);review(false);focus(i===0);repeat(n=>n+1);
    }
    const button=(label,cls,onClick,attrs)=>h('button',{type:'button',className:'vf-'+cls,onClick,...attrs},label);
    return h('section',{className:'october vf'+(shot?' vf-review':''),role:'dialog','aria-label':'映禾的取景器'},
      h('div',{className:'vf-body'},
        h('div',{className:'vf-frame',ref:stage},
          h('div',{className:'vf-print',key:take,dangerouslySetInnerHTML:{__html:photo(target)}}),
          !shot && h('div',{className:'vf-guides','aria-hidden':true},
            h('div',{className:'vf-grid'}),
            h('div',{className:'vf-focus '+(target?'vf-track':'vf-water')+(ready?' vf-locked':'')}),
            h('div',{className:'vf-meter'},target?'AF-C　 1/1000　 F4.0　 ISO 800':'AF-S　 1/250　 F5.6　 ISO 400'))),
        h('div',{className:'vf-tools'},
          h('small',null,'十月　/　小蠡湖'),
          h('h2',null,shot?'这一张？':'借你相机'),
          !shot && options.map((o,i)=>button(o.text,'target',()=>aim(i),{key:i,'aria-pressed':target===i,disabled:armed})),
          h('p',{'aria-live':'polite'},shot?(target?'车轮刚好压着影子。':'水面亮了一下。'):armed?'等她入画……':ready?'已合焦':'跟焦中……'),
          shot ? button('重拍','retry',()=>aim(target)):button('按快门','shutter',()=>queue(true),{disabled:armed}),
          shot && button('就这张','confirm',()=>finish(target)))));
  }
  Viewfinder.photo=photo;
  return Viewfinder;
})();
