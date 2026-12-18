// Exercise all date sequences with two choice profiles in the subset of WebGAL commands used by this story.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const scenes = new Map();
const totals = new Map();
const visited = new Set();
const rotations = new Set();
const invitations = new Set();
const routes=['xu','lin','chen','shen','tang','lu','qin'];
let profile=0;
for (const file of fs.readdirSync('game/scene')) {
  const lines = fs.readFileSync('game/scene/'+file,'utf8').trim().split(/\r?\n/);
  const labels = new Map();
  lines.forEach((line,i)=>{
    if(line.startsWith('label:')){
      assert(!labels.has(line),file+' duplicate '+line);
      labels.set(line,i);
    }
    const asset = /^(changeFigure|changeBg|unlockCg|bgm):([^ ;]+)/.exec(line);
    if(asset && asset[2]!=='none'){
      const folder = {changeFigure:'figure',changeBg:'background',unlockCg:'background',bgm:'bgm'}[asset[1]];
      assert(fs.existsSync('dist/game/'+folder+'/'+asset[2]),asset[2]);
    }
  });
  const ops = lines.map(line=>{
    const [cmd,cond]=line.replace(/;$/,'').split(' -when=');
    const [action,...args]=cmd.split(':');
    if(!['jumpLabel','changeScene','choose','setVar','unlockCg','end'].includes(action))return null;
    const target=args[0] || '';
    const test=cond && /^(\w+)(==|>)(\d+)$/.exec(cond);
    if(cond)assert(test,cond);
    const [key,expr='']=target.split('=');
    const [a,b]=expr.split(' + ');
    return {action,target,test,key,a,b,choices:action==='choose'?args.join(':').split('|').map(opt=>opt.split(':')[1]):null};
  });
  scenes.set(file,{ops,labels});
}
function play(file,pc,v,quick,steps=0){
  visited.add(file);
  const {ops,labels}=scenes.get(file);
  function address(name){
    const n = labels.get('label:'+name+';');
    assert.notEqual(n,undefined,file+' missing '+name);
    return n;
  }
  for(;pc<ops.length;pc++){
    assert(++steps<2000,'possible loop in '+file);
    if(!ops[pc])continue;
    const {action,target,test,key,a,b,choices}=ops[pc];
    if(test){
      const [,name,op,value]=test;
      if(!(op==='>'?v[name]>+value:v[name]===+value))continue;
    }
    if(action==='jumpLabel'){
      if(file.startsWith('invite-') && target.endsWith('Call'))invitations.add(file+target);
      pc=address(target);
    }
    if(action==='changeScene')return play(target,0,v,quick,steps);
    if(action==='choose'){
      for(const to of (!quick && choices.length===2?[choices[profile]]:choices)){
        if(to.endsWith('.txt'))play(to,0,{...v},quick,steps);
        else play(file,address(to),{...v},quick,steps);
      }
      return;
    }
    if(action==='setVar'){
      v[key]=b?v[a]+Number(b):Number(a);
      assert(Number.isFinite(v[key]),target);
    }
    if(action==='unlockCg'&&target.includes('finale'))v.cg=target.split('-')[0];
    if(action==='end'){
      const route=file.slice(9,-4),ending=v[route+'Ending'];
      assert(routes.includes(route) && [1,2,3].includes(ending));
      assert.equal(v.cg,ending===1?route:undefined);
      assert.equal(v.campusScene,{xu:16,lin:17,chen:24,shen:31,tang:38,lu:45,qin:52}[route]);
      const dates=[v.autumnDate,v.novemberDate,v.winterDate];
      const events=[['xuHand','linTake','chenShot','shenTalk','tangAutumn','luAutumn','qinAutumn'],['xuLeaf','linMail','chenPrint','shenCup','tangFair','luFair','qinFair'],['xuWinter','linProof','chenWinter','shenSnow','tangWinter','luWinter','qinWinter']];
      if(quick){
        for(const event of events)assert(v[event[routes.indexOf(route)]]);
      }else{
        assert(v.xuMemory && v.linMemory && v.chenFirst && v.shenFirst && v.tangFirst && v.luFirst && v.qinFirst && v.workshop);
        assert.equal(routes[v.springDate-1],route);
        for(let i=0;i<3;i++){
          for(let j=0;j<routes.length;j++)assert.equal(!!v[events[i][j]],dates[i]===j+1);
        }
        rotations.add(''+v.firstVisit+v.workshop+v.autumnDate+v.novemberDate+v.winterDate+v.springDate+ending);
      }
      const id=(quick?'october':'full')+' '+route+' '+ending;
      totals.set(id,(totals.get(id)||0)+1);
      return;
    }
  }
  assert.fail('No ending in '+file);
}
for(profile=0;profile<2;profile++)play('start.txt',0,{},false);
for(const id of ['xu','lin','chen'])play('october-'+id+'.txt',0,{photoSpot:0},true);
assert.equal(visited.size,scenes.size);
assert.equal(totals.size,30);
assert.equal(invitations.size,28,'Every heroine can initiate a date in each season');
assert.equal(rotations.size,routes.length**6*3,'A prior choice blocked a later invitation or ending');
console.log(Object.fromEntries(totals));
