'use strict';
const $=id=>document.getElementById(id);
const LETTERS=['К','О','Й','Н','І','Р','В','И'];
const ANSWER=['Н','О','В','И','Й','Р','І','К'];
const MODULES=[
 {name:'AUDIO SERVER',title:'Повернути <br>звук',description:'Відновити аудіосервер',side:'right',box:[0,0,1515,900],accent:'#9dc5ff',panel:'#141f32',hotspot:[1050,390,180,245],target:'колонку',hint:'Знайди колонку праворуч від монітора.'},
 {name:'OPERATING SYSTEM',title:'Перезапуск <br>системи',description:'Відновити операційну систему',side:'left',box:[455,0,1465,900],accent:'#e2bcff',panel:'#241a32',hotspot:[900,50,440,320],target:'мозок',hint:'Натисни на мозок.'},
 {name:'BROWSER',title:'Відкрити <br>сторінки',description:'Розблокувати браузер',side:'right',box:[0,0,1490,900],accent:'#8dd9ff',panel:'#112a36',hotspot:[810,610,140,145],target:'білу зірку',hint:'Знайди білу зірку внизу екрана.'},
 {name:'MICROCHIPS',title:'Відновити <br>пам’ять',description:'Запустити мікросхеми',side:'right',box:[0,0,1464,900],accent:'#d7abff',panel:'#271b37',hotspot:[270,145,145,165],target:'білий помпон',hint:'Натисни на білий помпон на шапці Грінча.'},
 {name:'CPU',title:'Запустити <br>процесор',description:'Відновити центральний процесор',side:'left',box:[465,0,1455,900],accent:'#aaa9ff',panel:'#1b1a34',hotspot:[665,795,85,80],target:'червоний ніс',hint:'Знайди червоний ніс Грінча внизу.'},
 {name:'WI-FI',title:'Відновити <br>зв’язок',description:'Увімкнути мережу',side:'left',box:[438,0,1482,900],accent:'#7ee2f4',panel:'#11282f',hotspot:[565,35,185,190],target:'значок 5G',hint:'Знайди круглий значок 5G.'},
 {name:'GPU',title:'Повернути <br>графіку',description:'Відновити зображення',side:'right',box:[0,0,1504,900],accent:'#ffb5a6',panel:'#301b1c',hotspot:[1350,645,145,250],target:'стаканчик із пензлями',hint:'Знайди стаканчик із пензлями праворуч унизу.'},
 {name:'NAVIGATOR SYSTEM',title:'Знайти <br>шлях',description:'Повернутися до реальності',side:'left',box:[438,0,1482,900],restoredBox:[425,0,1495,900],accent:'#c5e486',panel:'#202b15',hotspot:[700,210,245,290],target:'лупу',hint:'Знайди лупу.'}
];
let page='start',puzzleIndex=0,videoOrigin='start',videoMode=null,soundOn=false,toastTimer,resizeFrame,audioContext;
const STORAGE='grinch-party-v2';
function validPage(v){return v==='start'||v==='final'||Number.isInteger(v)&&v>=3&&v<=20}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify({page,puzzleIndex}))}catch{}}
function announce(text){$('announcer').textContent=text}
function toast(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3500)}
function count(){if(page==='start')return 0;if(page==='final'||page>=19)return 8;return Math.floor((page-2)/2)}
function collection(){const n=count();$('collection').replaceChildren();LETTERS.forEach((letter,i)=>{const slot=document.createElement('span');slot.className='letter-slot '+(i<n?'filled':'empty');slot.textContent=i<n?letter:'';slot.setAttribute('aria-label',i<n?'Зібрано літеру '+letter:'Літера ще не знайдена');$('collection').append(slot)});$('collection').setAttribute('aria-label','Зібрано '+n+' із 8 літер')}
function chime(final=false){if(!soundOn)return;try{audioContext??=new(window.AudioContext||window.webkitAudioContext)();audioContext.resume();const now=audioContext.currentTime;const notes=final?[523.25,659.25,783.99,1046.5]:[659.25,880];notes.forEach((f,i)=>{const o=audioContext.createOscillator(),g=audioContext.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,now+i*.12);g.gain.linearRampToValueAtTime(.09,now+i*.12+.01);g.gain.exponentialRampToValueAtTime(.001,now+i*.12+.6);o.connect(g);g.connect(audioContext.destination);o.start(now+i*.12);o.stop(now+i*.12+.65)})}catch{}}
let currentBox=[80,0,1204,900];
function fitArt(){
 if(CSS.supports('width','1cqw'))return;
 cancelAnimationFrame(resizeFrame);
 resizeFrame=requestAnimationFrame(()=>{
  const bounds=$('visual').getBoundingClientRect();
  const width=Math.max(0,Math.min(bounds.width,bounds.height*currentBox[2]/currentBox[3]));
  const height=width*currentBox[3]/currentBox[2];
  $('artboard').style.width=width+'px';$('artboard').style.height=height+'px';
 });
}
function updateViewport(){
 fitArt();
}
new ResizeObserver(fitArt).observe($('visual'));
window.addEventListener('resize',updateViewport);
window.addEventListener('orientationchange',updateViewport);
window.visualViewport?.addEventListener('resize',updateViewport);
function art(src,box,label){currentBox=box;$('artboard').style.setProperty('--art-ratio',box[2]/box[3]);$('artwork').setAttribute('viewBox',box.join(' '));$('artwork').setAttribute('aria-label',label);$('scene').setAttribute('href','assets/'+src+'.webp');$('hotspots').replaceChildren();fitArt()}
function addHotspot(rect,label,action,extra=''){
 const e=document.createElement('button');e.type='button';e.className='hotspot '+extra;e.setAttribute('aria-label',label);
 const x=(rect[0]-currentBox[0])/currentBox[2],y=(rect[1]-currentBox[1])/currentBox[3],w=rect[2]/currentBox[2],h=rect[3]/currentBox[3];
 e.style.setProperty('--target-w','min(100%, max(44px, '+w*100+'%))');
 e.style.setProperty('--target-h','min(100%, max(44px, '+h*100+'%))');
 e.style.left='clamp(calc(var(--target-w) / 2), '+(x+w/2)*100+'%, calc(100% - var(--target-w) / 2))';
 e.style.top='clamp(calc(var(--target-h) / 2), '+(y+h/2)*100+'%, calc(100% - var(--target-h) / 2))';
 e.addEventListener('click',()=>action(e));$('hotspots').append(e);fitArt();return e;
}
function stopMedia(){$('video').pause();$('media-screen').hidden=true;$('play-button').hidden=true;$('media-end').hidden=true;$('visual').inert=false;$('panel').inert=false;videoMode=null}
function setAccent(accent,panel){$('stage').style.setProperty('--accent',accent);$('stage').style.setProperty('--panel',panel)}
function render(next,focus=false){stopMedia();page=next;$('stage').className='stage';$('panel').hidden=false;$('puzzle-progress').hidden=true;$('code').hidden=true;$('status').hidden=false;$('restored-status').hidden=true;$('help').setAttribute('aria-pressed','false');$('toast').hidden=true;setAccent('#b7ed71','#172315');
 if(page==='start'){
  art('start',[80,0,1204,900],'Грінч у новорічній шапці біля комп’ютера');$('module-label').textContent='СИСТЕМНИЙ МОДУЛЬ';$('title').innerHTML='Почати <br>відновлення';$('description').textContent='Повернемо свято?';$('panel-note').textContent='Оберіть стан модуля';$('footer-text').textContent='Відновлення системи';
 }else if(page==='final'){
  $('panel').hidden=true;$('stage').classList.add('success');art('scene-20',[0,0,1920,900],'Новий рік. Грінч і святкові іграшки.');$('footer-text').textContent='З Новим роком!';playMedia('final',true);
 }else if(page===19||page===20){
  $('panel').hidden=true;$('stage').classList.add(page===19?'puzzle':'success');art('scene-'+page,[0,0,1920,900],page===19?'Ялинкові іграшки з літерами':'Ялинкові іграшки з написом НОВИЙ РІК і Грінч');$('footer-text').textContent=page===19?'Збери святковий код':'Код прийнято';
  if(page===19){$('puzzle-progress').hidden=false;drawWord();const balls=[['К',95,72,320,290],['О',412,215,320,300],['Й',740,72,320,290],['Н',1145,215,320,300],['І',1478,72,320,290],['Р',520,600,320,290],['В',870,590,320,300],['И',1300,615,320,280]];balls.forEach(([letter,...rect])=>{const selected=ANSWER.slice(0,puzzleIndex).includes(letter);const b=addHotspot(rect,'Літера '+letter,e=>chooseLetter(letter,e),'ornament'+(selected?' picked':''));b.disabled=selected})}else{addHotspot([50,380,500,500],'Натиснути на Грінча',()=>{chime(true);render('final',true)})}
 }else{
  const index=Math.floor((page-3)/2),m=MODULES[index],recovered=page%2===0;setAccent(m.accent,m.panel);if(m.side==='left')$('stage').classList.add('left');const box=recovered&&m.restoredBox?m.restoredBox:m.box;art('scene-'+page,box,m.name+' — '+m.description);$('module-label').textContent=m.name;$('title').innerHTML=m.title;$('description').textContent=recovered?'Код отримано.':m.description;$('status').hidden=recovered;$('code').hidden=!recovered;$('restored-status').hidden=!recovered;$('code-label').textContent='Код '+(index+1);$('letter').textContent=LETTERS[index];$('panel-note').textContent=recovered?'Знайди прихований предмет':'Оберіть стан модуля';$('footer-text').textContent=(index+1)+' / 8 · '+m.name;if(recovered)addHotspot(m.hotspot,'Натиснути на '+m.target,()=>{chime();render(page===18?19:page+1,true)})
 }
 collection();save();announce(page==='start'?'Перевір стан системи.':page===19?'Збери назву свята з літер на ялинкових іграшках.':page===20?'Код прийнято. Натисни на Грінча.':page==='final'?'Новорічне відео.':$('module-label').textContent+'. '+(page%2===0?'Код отримано. Знайди прихований предмет.':'Оберіть стан модуля.'));if(focus){const target=page==='final'?$('play-button'):page===19||page===20||typeof page==='number'&&page%2===0?$('hotspots').querySelector('button'):$('damaged');target?.focus({preventScroll:true})}}
function drawWord(){$('word').replaceChildren();ANSWER.forEach((letter,i)=>{const e=document.createElement('span');e.textContent=i<puzzleIndex?letter:'';$('word').append(e)});$('word').setAttribute('aria-label',ANSWER.slice(0,puzzleIndex).join(''))}
let puzzleTransition;
function chooseLetter(letter,button){if(page!==19||puzzleIndex>=8||ANSWER[puzzleIndex]!==letter)return;puzzleIndex++;button.classList.add('picked');button.disabled=true;chime();drawWord();save();announce('Прийнято: '+ANSWER.slice(0,puzzleIndex).join(' '));if(puzzleIndex===8){clearTimeout(puzzleTransition);puzzleTransition=setTimeout(()=>{if(page===19)render(20,true)},500)}}
function playMedia(mode,requireClick=false){videoMode=mode;const video=$('video');video.pause();$('media-screen').hidden=false;$('media-screen').className='media-screen'+(mode==='final'?' final':'');$('visual').inert=true;$('panel').inert=true;$('media-end').hidden=true;video.src='assets/'+(mode==='final'?'finale':'damaged')+'.mp4';video.loop=mode==='damaged';video.muted=!soundOn;video.controls=mode==='final';video.load();$('video-status').textContent=mode==='final'?'З Новим роком!':'Систему пошкоджено';$('media-return').textContent='Повернутися';$('play-button').hidden=!requireClick;if(!requireClick){const p=video.play();if(p)p.catch(()=>{$('play-button').hidden=false})}$('media-return').focus({preventScroll:true})}
$('damaged').addEventListener('click',()=>{videoOrigin=page;playMedia('damaged');announce('Систему пошкоджено. Поверніться до модуля, щоб продовжити.')});$('restored').addEventListener('click',()=>{chime();render(page==='start'?3:page+1,true)});$('media-return').addEventListener('click',()=>render(videoMode==='final'?20:videoOrigin,true));$('play-button').addEventListener('click',()=>{if(videoMode==='final'){soundOn=true;updateSound()}$('video').muted=!soundOn;$('video').play().then(()=>$('play-button').hidden=true).catch(()=>toast('Відео не запустилося. Спробуй ще раз.'))});$('video').addEventListener('ended',()=>{if(videoMode==='final'){$('media-end').hidden=false;$('replay-video').focus({preventScroll:true})}});$('video').addEventListener('error',()=>{if(!$('media-screen').hidden){$('play-button').hidden=false;toast('Не вдалося завантажити відео. Перевір наявність папки assets.')}});$('replay-video').addEventListener('click',()=>{$('media-end').hidden=true;$('video').currentTime=0;$('video').play().catch(()=>$('play-button').hidden=false)});
function requestReset(){$('reset-dialog').showModal()}
$('reset').addEventListener('click',requestReset);$('end-reset').addEventListener('click',requestReset);$('brand').addEventListener('click',e=>{e.preventDefault();requestReset()});$('cancel-reset').addEventListener('click',()=>$('reset-dialog').close());$('confirm-reset').addEventListener('click',()=>{$('reset-dialog').close();clearTimeout(puzzleTransition);puzzleIndex=0;render('start',true)});
function updateSound(){$('sound').setAttribute('aria-label',soundOn?'Вимкнути звук':'Увімкнути звук');$('sound').setAttribute('aria-pressed',String(soundOn));$('sound').innerHTML=soundOn?'<svg viewBox="0 0 24 24"><path d="m11 5-5 4H3v6h3l5 4V5Zm4 3a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/></svg>':'<svg viewBox="0 0 24 24"><path d="m11 5-5 4H3v6h3l5 4V5Zm4 4 6 6m0-6-6 6"/></svg>';$('video').muted=!soundOn}
$('sound').addEventListener('click',()=>{soundOn=!soundOn;updateSound();if(soundOn)chime();toast(soundOn?'Звук увімкнено':'Звук вимкнено')});$('help').addEventListener('click',()=>{if(!$('media-screen').hidden){toast('Натисни «Повернутися», щоб продовжити.');return}if(page===19){toast('Склади назву свята: два слова українською.');return}if(page===20){$('stage').classList.add('show-hint');toast('Натисни на Грінча.');return}if(page==='start'||page%2===1){toast('Обери стан модуля.');return}const show=$('stage').classList.toggle('show-hint');$('help').setAttribute('aria-pressed',String(show));toast(MODULES[Math.floor((page-3)/2)].hint)});
$('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toast('На цьому пристрої режим недоступний.')}catch{toast('Повноекранний режим недоступний у цьому вікні.')}});document.addEventListener('fullscreenchange',()=>{$('fullscreen').setAttribute('aria-label',document.fullscreenElement?'Вийти з повного екрана':'На весь екран');fitArt()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('media-screen').hidden)render(videoMode==='final'?20:videoOrigin,true)});
try{const saved=JSON.parse(localStorage.getItem(STORAGE)||'null');if(saved&&validPage(saved.page)){page=saved.page;puzzleIndex=Number.isInteger(saved.puzzleIndex)?Math.max(0,Math.min(8,saved.puzzleIndex)):0;if(page===19&&puzzleIndex===8)page=20}}catch{}
updateViewport();
render(page);
