// Keep WebGAL's original screens for ordinary choices. Patch the pinned build only.
const fs = require('node:fs');
function replace(file, needle, replacement) {
  const path = 'dist/' + file;
  const source = fs.readFileSync(path, 'utf8');
  if (source.split(needle).length !== 2) throw Error('Unexpected WebGAL template: ' + path);
  fs.writeFileSync(path, source.replace(needle, () => replacement));
}
replace('index.html','</head>', '<link rel="stylesheet" href="./game/walk.css"><script src="./game/walk.js"></script></head>');
const screens = 'game/template/screens/';
const choose = screens + 'choose/default/index.js';
const fallback = 'return (_jsx("div", { ...rootProps';
replace(choose, fallback, `if (props.options[0]?.text === '知夏的相机' || props.options[0]?.text === '晚晴的相机') {
      const route = props.options[0].text === '知夏的相机' ? 'xu' : 'lin';
      return _jsx('div', {...rootProps, children: _jsx(window.Lihu.Walk, {route, finish: index => {
        props.playSe.click();
        props.onSelect(props.options[index].id);
      }}, route)});
    }
    ` + fallback);
const title = screens + 'title/default/index.js';
replace(title, "renderButton('exit',", "_jsx(window.Lihu.Shelf, {}, 'journal'), renderButton('exit',");
