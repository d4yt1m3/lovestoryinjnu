// Keep WebGAL's original screens for ordinary choices. Patch the pinned build only.
const fs = require('node:fs');
function replace(file, needle, replacement) {
  const path = 'dist/' + file;
  const source = fs.readFileSync(path, 'utf8');
  if (source.split(needle).length !== 2) throw Error('Unexpected WebGAL template: ' + path);
  fs.writeFileSync(path, source.replace(needle, () => replacement));
}
replace('index.html','</head>', '<link rel="stylesheet" href="./game/walk.css"><script src="./game/walk.js"></script><link rel="stylesheet" href="./game/october.css"><script src="./game/october.js"></script></head>');
const screens = 'game/template/screens/';
const choose = screens + 'choose/default/index.js';
const fallback = 'return (_jsx("div", { ...rootProps';
replace(choose, fallback, `const first = props.options[0]?.text;
    const route = first === '知夏的相机' ? 'xu' : first === '晚晴的相机' ? 'lin' : null;
    const widget = route ? window.Lihu.Walk :
      first === '拍下湖面的光' ? window.Viewfinder :
      first === '从桥边折起' ? window.October.Fold :
      first === '单车铃声' ? window.October.Sound :
      ['叶柄朝下，做一把伞','把信投进昨天'].includes(first) ? window.Seasons.Craft :
      ['收好知夏的明信片','收好晚晴的明信片','收好映禾的明信片','收好予安的明信片','收好唐梨的明信片','收好星遥的明信片','收好秦涵的明信片'].includes(first) ? window.Seasons.End : null;
    if (widget) {
      return _jsx('div', {...rootProps, children: _jsx(widget, {route, options:props.options, finish: index => {
        props.playSe.click();
        props.onSelect(props.options[index].id);
      }}, first)});
    }
    ` + fallback);
const title = screens + 'title/default/index.js';
replace(title, "renderButton('exit',", "_jsx(window.Lihu.Shelf, {}, 'journal'), _jsx(window.Seasons.Letters, {}, 'letters'), renderButton('exit',");

// Bridge the pinned runtime's save-aware stage to the campus overlays.
replace('index.html','</head>', ['air','seasons','viewfinder','campus'].map(name =>
  '<link rel="stylesheet" href="./game/'+name+'.css">').join('') +
  ['air','blink','seasons','viewfinder','campus'].map(name=>'<script src="./game/'+name+'.js"></script>').join('')+'</head>');
replace('assets/index-D9DupsMp.js','function P4(){',`function P4(){
  window.Campus.connect({
    ending:id=>Re.getViewStageState().GameVar[id+"Ending"],
    read:()=>({stage:Re.getViewStageState(), data:H.sceneManager.sceneData,
      gui:vt.getState().GUI, options:vt.getState().userData.optionData, pixi:H.gameplay.pixiStage}),
    save:(key,value)=>Re.setStageVarAndCommit({key,value}),
    pause:()=>{kx();qa()}
  });`);

// WebGAL caches hashed bundles indefinitely. Version the entire module graph
// together, including back-imports, so a release loads one engine instance.
const crypto = require('node:crypto');
const hash = crypto.createHash('sha256');
const modules = fs.readdirSync('dist/assets').filter(f => f.endsWith('.js'));
const files = [...modules.map(f=>'assets/'+f), 'index.html',
  ...fs.readdirSync('game').filter(f=>/\.(css|js)$/.test(f)).map(f=>'game/'+f),
  ...fs.readdirSync('game/scene').map(f=>'game/scene/'+f)];
for (const file of files.sort()) hash.update(file).update(fs.readFileSync('dist/'+file));
hash.update(fs.readFileSync('dist/game/config.txt'));
const version = hash.digest('hex').slice(0,12);
replace('assets/index-D9DupsMp.js','Nfe("./game/config.txt")',
  `Nfe("./game/config.txt?v=${version}")`);
for (const name of modules) {
  const path = 'dist/assets/'+name;
  const source = fs.readFileSync(path,'utf8');
  const output = source.replace(/\.\/([\w.-]+\.js)(?=["'])/g,
    (url, file) => modules.includes(file) ? url+'?v='+version : url);
  fs.writeFileSync(path, output);
}
replace('assets/index-D9DupsMp.js','Vr.get(e).then(i=>{const o=i.data.toString()',
  `Vr.get(e,{params:{v:"${version}"}}).then(i=>{const o=i.data.toString()`);
const html = fs.readFileSync('dist/index.html','utf8');
fs.writeFileSync('dist/index.html',html.replace(/(?:src|href)="\.\/(?:assets|game)\/[\w.-]+\.(?:js|css)"/g,
  attr=>attr.slice(0,-1)+'?v='+version+'"'));
