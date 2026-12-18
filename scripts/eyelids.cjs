// Eyelid artwork in 3× coordinates of the face crop at (400,100).
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const art = {
  'xu-zhixia': {
    skin: ['M154 286 Q178 268 187 234 Q245 176 303 229 L317 265 Q320 302 285 312 Q191 344 154 286Z',
           'M403 227 Q423 165 471 158 L497 162 Q534 181 559 202 Q538 263 456 268 Q415 272 403 227Z'],
    lashes: ['M161 276 Q218 308 295 263 Q226 330 161 276Z M189 290 L170 273 L190 282Z M205 296 L183 278 L205 287Z',
             'M418 237 Q489 255 551 197 Q506 268 418 237Z M523 229 L546 193 L517 222Z M501 241 L527 209 L495 233Z']
  },
  'lin-wanqing': {
    skin: ['M116 230 L133 219 L141 202 Q201 142 264 201 L263 248 Q164 293 116 230Z',
           'M353 185 Q383 103 473 123 L520 143 Q503 215 388 227Z'],
    lashes: ['M121 221 Q186 250 251 218 Q195 267 121 221Z M158 239 L133 218 L163 232Z M174 243 L151 225 L181 237Z',
             'M365 192 Q446 199 510 149 Q465 210 365 192Z M477 181 L497 150 L467 180Z M456 189 L477 165 L449 186Z']
  }
};
for (const [name, {skin, lashes}] of Object.entries(art)) {
  for (const emotion of ['smile','shy']) {
    const base = name + '-' + emotion;
    const src = 'assets/characters/' + base + '.png';
    const dst = 'dist/game/figure/' + base + '-blink.webp';
    if (fs.existsSync(dst) && fs.statSync(dst).mtimeMs > Math.max(fs.statSync(src).mtimeMs, fs.statSync(__filename).mtimeMs)) continue;
    const pink = name.startsWith('xu');
    const shy = emotion === 'shy';
    const fill = pink ? shy ? '#ffc5be' : '#ffe0cf' : shy ? '#faccbf' : '#f9ded3';
    const path = shapes => shapes.flatMap(s => s.split(/ (?=M)/)).map(s => "path '" + s + "'").join(' ');
    execFileSync('magick', [src, '-crop','1024x920+0+0','+repage',
      '(', '-size','630x465','xc:none','-fill',fill,'-draw',path(skin),'-blur','0x5',
      '-fill',pink ? '#572120' : '#442034','-draw',path(lashes),'-resize','210x155',')',
      '-geometry','+400+100','-composite','-gravity','north','-background','none',
      '-splice','0x50','-resize','x1440','-quality','96',dst]);
  }
}
