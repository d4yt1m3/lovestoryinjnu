// Original vector sprite study. Render to .cache/legacy with Node and librsvg.
const fs=require('node:fs');
// Keep the original vector studies separate from the finished game art.
for (const dir of ['backgrounds','characters']) fs.mkdirSync('.cache/legacy/'+dir,{recursive:true});
const {execFileSync}=require('node:child_process');
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const path=(d,fill='none',stroke='none',w=1,alpha=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" opacity="${alpha}"/>`;
const circle=(cx,cy,r,fill,stroke='none',w=1)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const group=(t,body)=>`<g transform="${t}">${body}</g>`;
const box=(x,y,w,h,r,fill,stroke='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const grad=(name,...colors)=>`<linearGradient id="${name}" x2="0.22" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const ink='#513545', skin='#ffe2cf', edge='#ad6861', hair='#34455c',gold='#9b6334';
const defs=grad('hair','#496480','#59959e','#243954','#43667a')+grad('fringe','#3d566f','#67adb0','#478e9e','#34475d')+
 grad('skin','#e99a8f','#ffe3d2','#fff2e4','#ffdecd')+grad('knit','#ffdf89','#f3ae4f','#c77134')+grad('cuff','#ffe29b','#e99243')+
 grad('iris','#27192f','#7f392c','#ffaf39','#fff28d')+grad('glass','#acfcff36','#fff2d017','#ffecce08')+grad('steel','#fffefa','#989eac','#f6efe6','#a8a4a1')+
 grad('pupil','#182239','#294959','#9fe9e4')+grad('skirt','#152638','#2f5263','#203848')+
 '<radialGradient id="blush"><stop stop-color="#ff746e" stop-opacity=".86"/><stop offset="1" stop-color="#ff8988" stop-opacity="0"/></radialGradient>';
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>${body}</svg>`;
const outline=(d,c,w=2)=>path(d,c,hair,w);
const lit=(d,w=2,a=.55)=>path(d,'none','#a4eff0',w,a);
const locks=outline('M399 148 Q389 29 502 25 C647 7 647 145 642 203 Q640 264 671 292 Q651 286 644 272 Q646 311 605 322 L610 302 Q581 344 517 326 Q463 349 415 303 L423 327 Q363 299 380 223 Q355 272 383 289 Q339 281 372 196Z','url(#hair)')+
 path('M423 182 Q352 290 445 312 Q401 275 430 218 Q428 308 540 329 Q637 324 623 219 L593 180Z','#18253e')+
 lit('M388 142Q326 296 393 302M636 142Q657 200 656 250T692 274',1.7);
function eye(x,flip,shy,closed){
 const k=shy?5:0;
 const lashes=path('M-28 -3 Q-35 -8 -38 -16 Q-30 -12 -25 -14 Q-13 -29 8 -22 Q20 -18 24 -9 Q3 -24 -15 -13 Q-23 -8 -24 4Z',ink)+
 path('M-23 -13l-7 -10 12 8M-18 -18l-5-9 11 7',ink);
 const iris=group('translate('+k+' 0)',circle(0,0,17,'url(#iris)',ink,1.7)+circle(0,-3,8,'#3b2031')+
   path('M-14 4Q0 19 14 4Q7 19-3 16Q-12 13-14 4','#fbc457')+
   circle(-7,-9,5,'white')+circle(7,5,2.6,'#fff7d9')+circle(-5,10,1.6,'white')+circle(-12,2,1.2,'white'));
 return group('translate('+x+' 191) scale('+flip+' 1)',
 path('M-26-35Q-9-46 17-34','none','#603949',2.6)+
 (closed?path('M-28 7Q-4-17 23 4Q-5-8-23 12L-33 5Z',ink)+path('M-19 9l-9-4','none',ink,3):
 path('M-26-5Q-12-29 16-14Q25-6 21 10Q-4 29-23 9Z','#fffdf7')+iris+lashes+path('M-17 16Q-7 21 4 19M-26-19Q-12-32 8-25','none',edge,1.3)));
}
function face(shy,closed){
 const cheeks=rep(2,i=>group('translate('+(445+i*134)+' 222)',`<g opacity="${shy?.88:.42}"><ellipse rx="43" ry="26" fill="url(#blush)"/></g>`+rep(5,j=>path('M'+(j*6-15)+' 0l-3 6','none','#f57c76',1.3,shy?.85:.45))));
 const glasses=rep(2,i=>group('translate('+(462+100*i)+' 194)',circle(0,0,43,'url(#glass)','#653d38',3.4)+
   path('M-41 9A42 42 0 0 0 41 9','none','#d69b54',2.2)+path('M-38-12A41 41 0 0 1-15-38','none','#fffde8',2.4)+
   path('M-32 -20L-18 -34L-7 -39L-39 -6Z','#ffffff','none',0,.35)))+
   path('M505 191Q512 184 519 191M419 184L399 179M605 184L623 179','none','#78472f',3.7);
 return outline('M404 162Q387 48 514 52Q642 44 616 190C621 249 567 288 515 290C449 290 394 242 404 162Z','url(#skin)',1.7)+
   path('M407 185L419 119L534 83L612 123L610 200L579 150L583 170L534 136L543 162L502 138L481 157L471 147L444 166L448 148Z','#efac99','none',0,.54)+cheeks+
   eye(463,1,shy,closed)+eye(561,-1,shy,closed)+glasses+
   path('M513 219l-2 4 4 1','none','#cb7d72',1.5)+
   (shy?path('M499 249Q507 245 513 249Q519 252 526 246','none','#963e4e',2.3):
     path('M490 243Q512 248 534 241Q516 278 490 243Z','#be5b66','#883747',1.6)+path('M499 252Q512 246 525 252Q512 267 499 252','#ff9b9a')+path('M495 245Q515 248 529 243Q519 250 500 248','#fff8ee'))+
   path('M508 265h8','none','#fff9ed',2);
}
const bangs=outline('M384 221 C357 101 386 30 470 23 Q499 12 533 22 C606 7 656 87 638 187 Q621 244 655 278 Q629 277 618 244 Q635 289 603 310 L608 291 Q596 303 574 305 Q620 267 587 109 Q583 151 608 164 Q567 155 542 87 Q545 125 562 151 Q536 138 527 110 Q527 138 540 155 Q497 141 494 92 Q481 144 446 158 L453 135 Q442 156 420 166 Q442 132 429 106 C393 179 455 275 402 303 Q418 280 407 253 Q414 305 368 292 Q389 279 384 221Z','url(#fringe)')+
 path('M394 141Q406 54 475 40Q433 51 407 132L399 249Q393 281 375 289Q401 244 394 141M510 37Q520 121 551 141Q525 108 535 48Q569 130 591 151Q557 76 570 52Z','#18435a','none',0,.51)+
 lit('M405 123Q433 27 510 35M500 67Q507 128 538 151M538 69Q546 116 566 130M587 103Q613 204 608 253M393 181Q387 252 400 273',1.6)+
 path('M391 107Q426 55 486 62L478 70L497 69L455 82L468 71Q430 79 391 107M508 62L539 60L531 65L583 73L562 73L567 81L526 70Z','#a5e2dc','none',0,.46)+
 rep(16,i=>path('M'+(392+i*15)+' '+(99-18*Math.sin(i/5))+'l6 -6','none','#cdfff2',i%4+1,.45))+
 path('M487 29Q454-2 431 17Q422 27 452 28Q430 19 452 18Q463 20 476 32','#509ba0',hair,1.3)+
 path('M622 124l-27-7M626 134l-26-6','none','#ffc466',4)+
 path('M593 107l5 10 11 2-8 8 1 11-10-6-10 4 3-11-8-9 11-1Z','#ffe885','#985033',1.6);
const fine=rep(2,i=>group(i?'translate(1024 0) scale(-1 1)':'',
  lit('M380 125Q353 191 366 248Q372 269 353 288M406 142Q399 200 412 247M397 149Q373 268 397 287M495 25Q431 19 403 70',1.3,.88)+
  path('M392 93Q359 155 360 231Q360 275 328 283Q367 279 365 218M404 120Q387 194 398 243Q402 286 378 299M422 106Q418 194 440 205Q418 167 435 110','none',hair,1.15,.78)+
  path('M390 238Q405 301 368 312Q415 304 390 238','#477b8c')+
  rep(6,j=>path('M'+(392+j*3)+' '+(149+j*5)+'q-9 46 -1 79','none','#80c2c4',.95,.52))));
const neck=path('M467 255L465 327L414 358L519 427L612 344L556 317L552 255Z','url(#skin)',edge,2)+path('M466 265L467 317Q525 327 555 275Z','#d98275','none',0,.66);
const outfit=outline('M398 754L626 757L755 1220Q530 1315 278 1230Z','url(#skirt)')+
 rep(12,i=>path('M'+(396+i*21)+' 777l'+(i*18-98)+' 471l-24 -4Z','#15283f'))+
 path('M463 314Q510 383 553 317L624 363L633 759Q532 803 395 765L392 367Z','#fff8e9','#9d746c',2)+
 path('M462 300L505 349L463 409L405 343ZM556 302L517 346L553 410L621 339Z','#fffdf4','#af8b7b',2)+
 path('M510 351L456 343L461 394L501 368L473 465L516 440L529 370L563 408L576 356L528 349Z','#275361',hair,2)+
 circle(514,360,14,'#e5ac52',gold,2)+circle(511,355,5,'#fff9cd')+
 rep(2,i=>group(i?'translate(1024 0) scale(-1 1)':'',
 path('M437 321Q384 335 344 355Q305 374 301 460L272 652Q261 727 328 732L361 704L348 861Q390 907 517 888L514 698Q454 529 437 321Z','url(#knit)',gold,2.6)+
 path('M418 327Q448 527 501 706L501 889L521 889L519 688Q455 474 441 319Z','#ffe8a7','#cb8345',2)+
 path('M307 430Q342 491 329 536L382 461L356 559L439 688L376 730L350 850L352 734L302 707L298 571L306 523L319 493Z','#af4b30','none',0,.34)+
 path('M305 469Q321 316 403 343M305 647L328 521M362 808L371 734','none','#fff3bd',5)+
 path('M392 345L441 326L448 358L403 369Z','#fff3b3','#de9442')+
 path('M449 313Q346 342 408 552','none','#452d36',18)+path('M449 313Q346 342 408 552','none','#94503a',13)+path('M452 315Q350 342 411 550','none','#e7965d',2)+
 path('M374 751l83 18-4 76-86-16Z','#ffc467','#ab5d34',2)))+
 rep(3,i=>circle(513,738+i*59,10,'#804634',gold,2)+circle(509,735+i*59,4,'#e6ac72'));
const camera=group('rotate(-7 520 558)',box(376,474,277,165,15,'#1a1e30','#201627',3)+
 box(377,474,275,34,8,'url(#steel)')+box(379,613,271,19,5,'url(#steel)')+
 box(395,457,49,19,5,'#3f4351')+box(593,457,36,17,6,'#b2ac9b',ink,2)+
 path('M466 503L484 454L551 454L577 502Z','url(#steel)',ink,2)+box(501,465,45,16,4,'#283542')+circle(584,487,6,'#da6953')+
 rep(17,i=>path('M'+(399+2.4*i)+' 462v10','none','#a5a4a5',1))+
 box(387,511,56,96,9,'#32323e')+
 [84,79,72,64,59,53,45,37,20].map((r,i)=>circle(521,556,r,['#20232e','#8a8793','#242435','#3c414d','#222430','#76777a','#131927','url(#pupil)','#11172c'][i],ink,1.4)).join('')+
 path('M464 540A60 60 0 0 1 559 510','none','#edf6fb',3)+circle(503,536,8,'#dbfcff')+circle(546,569,4,'#9ff5ff'));
const folds=rep(2,i=>group(i?'translate(1024 0) scale(-1 1)':'',
 path('M315 456Q340 478 352 534L337 490L306 530L318 487L300 510M329 370L366 398L330 384L342 423L312 389M355 758L402 739L384 776L414 802L373 780L356 818M432 372L460 498L456 451L478 535L441 476Z','#af603c','none',0,.28)+
 path('M304 457L315 400L327 441L330 418L352 449L330 439L315 468M400 700L441 723L392 718L437 745L372 739Z','#ffefbb','none',0,.59)+
 path('M359 842L488 868M307 435Q329 470 344 498M396 755L434 763','none','#af7042',1.5)+
 rep(22,j=>path('M'+(358+j*6.3)+' '+(854+j*1.14)+'l-4 19','none','#ffdf91',2,.58))));
const arms=path('M303 607Q343 639 382 565L452 619Q375 772 303 718Q253 680 283 604Z','url(#knit)',gold,2)+
 path('M341 576L370 546L452 606L427 654Z','url(#cuff)',gold,2)+
 path('M376 557Q368 527 373 495L385 463Q401 447 421 454L432 461Q437 470 424 470L401 472L397 495L427 496Q448 507 431 518Q447 527 432 539Q445 555 423 561L415 584Z','url(#skin)',edge,2.3)+
 path('M429 519L402 516M430 539L409 536M391 482L385 502M385 554L408 570','none','#d99480',1.8)+
 path('M722 575Q700 641 626 604L565 666Q677 797 738 695Q752 674 730 585Z','url(#knit)',gold,2)+
 path('M639 599L670 633L603 696L561 656Z','url(#cuff)',gold,2)+
 path('M580 653Q539 649 493 627Q473 619 478 609Q481 605 499 612L532 615Q510 602 521 593Q536 596 561 604L589 590L611 553Q625 546 621 565L611 597L628 611Z','url(#skin)',edge,2.2)+
 path('M530 615L555 622L572 616M502 624L543 636M601 610L611 597','none','#d99480',1.6)+
 rep(9,i=>path('M'+(347+9*i)+' '+(573+7*i)+'l20-22M'+(604+7*i)+' '+(688-6*i)+'l-29-30','none','#ffebac',2,.85));
function sprite(shy,closed,finale=false){
 const tilt='translate(512 305) scale(.91) translate(-512 -305) rotate('+(shy?4:-3)+' 512 309)';
 return group(tilt,locks)+neck+outfit+folds+
 group(tilt,face(shy,closed)+bangs+fine)+camera+(finale?circle(521,556,51,'#252739','#101224',3)+box(485,545,72,23,7,'#37394a'):'')+arms;
}
function render(name,xml){execFileSync('rsvg-convert',['-o','.cache/legacy/'+name+'.png'],{input:xml})}
for(const shy of [false,true])for(const closed of [false,true]){
  render('characters/chen-yinghe-'+(shy?'shy':'smile')+(closed?'-blink':''),svg(1024,1536,sprite(shy,closed)));
}
const spring=fs.readFileSync('assets/backgrounds/spring.png').toString('base64');
render('backgrounds/chen-finale',svg(1920,1080,`<image width="1920" height="1080" xlink:href="data:image/png;base64,${spring}"/>`+
 group('translate(1110 540) rotate(-6) scale(1.45) translate(-512 -335)',sprite(false,true,true))+
 rep(19,i=>group('translate('+(i*257%1920)+' '+(i*173%1080)+') rotate('+(i*53)+')','<ellipse rx="14" ry="6" fill="#fff9ec" opacity=".72"/>'))));
