// Exhaust every branch in the subset of WebGAL commands used by this story.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const scenes = new Map();
const totals = new Map();
const visited = new Set();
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
  scenes.set(file,{lines,labels});
}
function play(file,pc,v,quick,steps=0){
  visited.add(file);
  const {lines,labels}=scenes.get(file);
  function address(name){
    const n = labels.get('label:'+name+';');
    assert.notEqual(n,undefined,file+' missing '+name);
    return n;
  }
  for(;pc<lines.length;pc++){
    assert(++steps<2000,'possible loop in '+file);
    const [cmd,cond]=lines[pc].replace(/;$/,'').split(' -when=');
    if(cond){
      const [,key,op,value]=/^(\w+)(==|>)(\d+)$/.exec(cond);
      if(!(op==='>'?v[key]>+value:v[key]===+value))continue;
    }
    const [action,...args]=cmd.split(':');
    const target=args[0];
    if(action==='jumpLabel')pc=address(target);
    if(action==='changeScene')return play(target,0,v,quick,steps);
    if(action==='choose'){
      for(const opt of args.join(':').split('|')){
        const to=opt.split(':')[1];
        if(to.endsWith('.txt'))play(to,0,{...v},quick,steps);
        else play(file,address(to),{...v},quick,steps);
      }
      return;
    }
    if(action==='setVar'){
      const [key,expr]=target.split('=');
      const [a,b]=expr.split(' + ');
      v[key]=b?v[a]+Number(b):Number(a);
      assert(Number.isFinite(v[key]),cmd);
    }
    if(action==='unlockCg'&&target.includes('finale'))v.cg=target.split('-')[0];
    if(action==='end'){
      const route=file.slice(9,-4),ending=v[route+'Ending'];
      assert(['xu','lin','chen'].includes(route) && [1,2].includes(ending));
      assert.equal(v.cg,ending===1?route:undefined);
      assert.equal(v.campusScene,{xu:16,lin:17,chen:24}[route]);
      if(route==='chen'){
        assert.equal(!v.chenFirst,quick);
        assert(v.chenShot && v.chenPrint && v.chenWinter);
      }else{
        assert.equal(!v[route+'Memory'],quick);
      assert(v[route==='xu'?'xuLeaf':'linMail']&&v[route==='xu'?'xuWinter':'linProof']);
      }
      const id=(quick?'october':'full')+' '+route+' '+ending;
      totals.set(id,(totals.get(id)||0)+1);
      return;
    }
  }
  assert.fail('No ending in '+file);
}
play('start.txt',0,{},false);
for(const id of ['xu','lin','chen'])play('october-'+id+'.txt',0,{photoSpot:0},true);
assert.equal(visited.size,scenes.size);
assert.equal(totals.size,12);
console.log(Object.fromEntries(totals));
