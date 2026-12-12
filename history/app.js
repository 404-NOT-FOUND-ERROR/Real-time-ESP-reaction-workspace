'use strict';
(() => {
  const catalog = window.ExpressionHistory;
  const {HistoryViewer} = window.ExpressionHistoryPlayers;
  const $ = id => document.getElementById(id);
  const ui = {
    'zh-CN': {
      title:'表情，一路长大。',eyebrow:'FACE ARCHIVE / 2026',intro:'回看每一代造型、微动作与转场。在同一条时间线上，让过去和现在一起动起来。',
      runtime:'实时演算 ↗',archive:'版本演进',nodes:'打开原节点工作台 ↗',views:'对照画面',viewport:'显示范围',device:'设备画幅',fullCanvas:'完整方形',
      complete:'完整一遍',loop:'循环表演',sameTime:'同步时间',sameProgress:'同步进度',liveHint:'实时版本的待机、聆听可拖动追视。快切会在动作途中切换表情。',
      quickCuts:'开心 → 惊讶 → 思考',collection:'每种情绪，都有来路。',provenance:'读取现有原始资源 · EAF / GIF / AFM / DFM1 / 程序绘制',sources:'版本来源 ↗',
      loading:'正在加载历史素材…',notAvailable:'该版本未收录此表情',replay:'从头播放',previous:'前一帧',next:'后一帧',progress:'播放位置',speed:'播放速度',
      play:'播放',pause:'暂停',playback:'播放方式',alignment:'时间对齐',stages:'个阶段',semantics:'种语义',versions:'个版本',frames:'帧',continuous:'连续绘制',sample:'连续时间',
      entry:'进入',performance:'表演',exit:'收尾',done:'完成',held:'停留',body:'表演',idle:'待机',mirror:'镜像',deviceMirror:'设备状态',off:'不镜像',on:'镜像',
      sourceFps:'源帧率',loadingError:'素材读取失败',drag:'拖动试追视',fixed:'固定转场',interrupt:'可打断转场',alias:'共享动作',inherited:'沿用官方',
      current:'当前绘制版',frame:'帧',previewOnly:'浏览器预览',timeMeaning:'同步时间保留原速，同步进度按整段长度对齐。',
    },
    en: {
      title:'A face, growing up.',eyebrow:'FACE ARCHIVE / 2026',intro:'Revisit each shape, micro-movement and transition. Bring past and present to life on one timeline.',
      runtime:'Live preview ↗',archive:'Evolution',nodes:'Open original node workbench ↗',views:'Compare',viewport:'Viewport',device:'Device shape',fullCanvas:'Full square',
      complete:'Play once',loop:'Loop performance',sameTime:'Same time',sameProgress:'Same progress',liveHint:'Drag idle and listening in the live editions to try gaze. Quick cuts interrupt the current motion.',
      quickCuts:'Joy → surprise → thinking',collection:'Every emotion has a history.',provenance:'Plays existing source assets · EAF / GIF / AFM / DFM1 / procedural',sources:'Edition sources ↗',
      loading:'Loading the archive…',notAvailable:'This edition has no matching expression',replay:'Replay from start',previous:'Previous frame',next:'Next frame',progress:'Playback position',speed:'Playback speed',
      play:'Play',pause:'Pause',playback:'Playback mode',alignment:'Time alignment',stages:'stages',semantics:'semantics',versions:'editions',frames:'frames',continuous:'Live geometry',sample:'Continuous time',
      entry:'Entry',performance:'Performance',exit:'Return',done:'Complete',held:'Held',body:'Performance',idle:'Idle',mirror:'Mirror',deviceMirror:'Device default',off:'Mirror off',on:'Mirror on',
      sourceFps:'Source rate',loadingError:'Could not load asset',drag:'Drag to try gaze',fixed:'Fixed transition',interrupt:'Interruptible transition',alias:'Shared performance',inherited:'Original asset',
      current:'Current procedural edition',frame:'frame',previewOnly:'Browser preview',timeMeaning:'Same time keeps original speed. Same progress aligns total clip duration.',
    }
  };
  const semanticNames = {
    idle:['待机','Idle'],listening:['聆听','Listen'],happy:['开心','Joy'],laughing:['大笑','Laugh'],surprised:['惊讶','Surprise'],shocked:['受惊','Startled'],
    thinking:['思考','Thinking'],question:['好奇歪头','Curious tilt'],confused:['晕乎乎','Dizzy'],look_around:['张望','Look around'],sad:['难过','Sad'],crying:['哭泣','Crying'],
    angry:['生气','Angry'],sleepy:['困倦','Sleepy'],tried:['疲惫','Tired'],relaxed:['放松','Relaxed'],confident:['得意','Proud'],silly:['俏皮','Playful'],funny:['搞怪','Goofy'],
    winking:['眨眼','Wink'],beat_swing:['摇摆','Sway'],loving:['喜欢','Affection'],embarrassed:['害羞','Shy'],delicious:['好吃','Delicious'],insert:['登场','Pop in'],
    look_left:['看左','Look left'],look_right:['看右','Look right'],eat:['吃东西','Eating'],neutral:['默认眼神','Neutral'],waiting:['等待','Waiting'],bored:['无聊','Bored'],drowsy:['打盹','Drowsy']
  };
  let saved = {};
  try { saved=JSON.parse(localStorage.getItem('face-evolution')||'{}'); } catch {}
  const query = new URLSearchParams(location.search);
  let lang = query.get('lang') || saved.lang || 'zh-CN';
  if (!ui[lang]) lang='zh-CN';
  let semantic = saved.semantic in semanticNames ? saved.semantic : 'happy';
  let selected = (saved.selected || ['original','procedural']).filter(id=>catalog.editions.some(edition=>edition.id===id)).slice(0,4);
  if (selected.length<2) selected=['original','procedural'];
  let viewport = saved.viewport==='square'?'square':'device';
  let alignment = saved.alignment==='progress'?'progress':'time';
  let playback = 'complete', speed=1, playing=true, clock=0, span=10000, active=1;
  let panels=[], generation=0, lastTick=null, painting=false, quick=false, cueIndex=0;
  let loading=0;
  const cues=[{at:0,name:'happy'},{at:760,name:'surprised'},{at:920,name:'thinking'},{at:1880,name:'idle'}];
  const thumbs = new Map();
  const thumbnailLoads = new Map();
  const favorites=['idle','listening','happy','surprised','thinking'];
  const text = key => ui[lang][key] || catalog.copy[lang][key] || key;
  const name = key => semanticNames[key]?.[lang==='en'?1:0] || key;
  const edition = id => catalog.editions.find(item=>item.id===id);
  const label = id => catalog.label(id,lang)[0];
  const save = () => localStorage.setItem('face-evolution',JSON.stringify({lang,semantic,selected,viewport,alignment}));

  function element(tag,className,content) {
    const item=document.createElement(tag);
    if (className) item.className=className;
    if (content!==undefined) item.textContent=content;
    return item;
  }

  function buildNavigation() {
    $('editions').replaceChildren();
    for (const item of catalog.editions) {
      const button=element('button','edition'+(item.branch==='mosaico'?' branch':''));
      button.type='button';
      button.dataset.edition=item.id;
      const thumb=element('span','edition-thumb');
      const canvas=element('canvas'); canvas.width=canvas.height=72;
      thumb.append(canvas);
      const description=element('span','edition-copy');
      description.append(element('strong','',label(item.id)),element('small','',item.date));
      button.append(thumb,description);
      button.onclick=()=>{
        const existing=selected.indexOf(item.id);
        if (existing>=0) active=existing;
        else { selected[active]=item.id; rebuild(); }
        updateActive(); save();
      };
      $('editions').append(button);
      if (thumbs.has(item.id)) canvas.getContext('2d').drawImage(thumbs.get(item.id),0,0,72,72);
      else createThumbnail(item,canvas);
    }
    updateActive();
  }

  async function createThumbnail(item,canvas) {
    if (!thumbnailLoads.has(item.id)) {
      thumbnailLoads.set(item.id, renderThumbnail(item));
    }
    try {
      const preview=await thumbnailLoads.get(item.id);
      if (preview) canvas.getContext('2d').drawImage(preview,0,0,72,72);
    } catch (error) {
      canvas.title=error.message;
    }
  }

  async function renderThumbnail(item) {
    const view=new HistoryViewer(item,'happy','device');
    try {
      if (!await view.load()) return null;
      const preview=Object.assign(document.createElement('canvas'),{width:72,height:72});
      view.advance(800,'complete');
      await view.draw(preview.getContext('2d'),800,'complete');
      thumbs.set(item.id,preview);
      return preview;
    } finally {view.close();}
  }

  function semanticControls() {
    $('favorites').replaceChildren();
    for (const key of favorites) {
      const button=element('button','',name(key));button.type='button';
      button.dataset.semantic=key;button.onclick=()=>selectSemantic(key);
      $('favorites').append(button);
    }
    $('semantic').replaceChildren();
    for (const key of catalog.semantics) $('semantic').add(new Option(name(key)+' · '+key,key));
    $('semantic').value=semantic;
    $('expression-grid').replaceChildren();
    for (const key of catalog.semantics) {
      const count=catalog.editions.filter(item=>catalog.getProfile(item,key)).length;
      const button=element('button','semantic-button'+(count<catalog.editions.length?' partial':''));
      button.type='button';button.dataset.semantic=key;button.title=key;
      button.append(element('strong','',name(key)),element('small','',`${count}/${catalog.editions.length} ${text('versions')}`));
      button.onclick=()=>selectSemantic(key);$('expression-grid').append(button);
    }
    updateSelectedSemantic();
  }

  function updateSelectedSemantic() {
    document.querySelectorAll('[data-semantic]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.semantic===semantic)));
    $('semantic').value=semantic;
    save();
  }

  function updateLanguage() {
    document.documentElement.lang=lang;
    document.title=lang==='en'?'Face Evolution Workbench':'表情进化工作台';
    document.querySelectorAll('[data-text]').forEach(item=>item.textContent=text(item.dataset.text));
    $('language').textContent=lang==='en'?'中文':'EN';
    $('runtime-link').href='../demo/?mode=procedural&lang='+lang;
    $('edition-count').textContent=String(catalog.editions.length);
    $('semantic-count').textContent=`${catalog.semantics.length} ${text('semantics')}`;
    $('restart').title=text('replay');$('restart').setAttribute('aria-label',text('replay'));
    $('previous-frame').title=text('previous');$('previous-frame').setAttribute('aria-label',text('previous'));
    $('next-frame').title=text('next');$('next-frame').setAttribute('aria-label',text('next'));
    $('time').setAttribute('aria-label',text('progress'));$('semantic').setAttribute('aria-label',text('collection'));
    $('speed').setAttribute('aria-label',text('speed'));$('playback').setAttribute('aria-label',text('playback'));
    $('alignment').setAttribute('aria-label',text('alignment'));$('alignment').title=text('timeMeaning');
    document.querySelector('.expression-toolbar').setAttribute('aria-label',text('collection'));
    $('comparison').setAttribute('aria-label',text('views'));
    document.querySelector('.transport').setAttribute('aria-label',text('playback'));
    document.querySelector('.live-actions').setAttribute('aria-label',text('liveHint'));
    buildNavigation();semanticControls();
    panels.forEach(renderPanelText);
    updateTransport();save();
  }

  function updateActive() {
    document.querySelectorAll('.face-card').forEach((card,index)=>card.classList.toggle('active',index===active));
    document.querySelectorAll('[data-edition]').forEach(button=>button.setAttribute('aria-pressed',String(selected[active]===button.dataset.edition)));
  }

  function rebuild() {
    generation++;
    panels.forEach(panel=>panel.view?.close());
    panels=[];clock=0;lastTick=null;quick=false;playing=true;
    $('comparison').replaceChildren();$('comparison').dataset.count=String(selected.length);
    $('view-count').value=String(selected.length);$('viewport').value=viewport;
    for (const [index,id] of selected.entries()) {
      const card=element('article','face-card');
      card.innerHTML='<div class="card-head"><span class="slot-letter"></span><select class="version-select"></select></div><p class="card-tagline"></p><div class="face-space"><div class="screen"><canvas width="480" height="480"></canvas><div class="screen-error"></div></div></div><div class="card-stats"><span></span><span></span><span></span></div><div class="phase-bar"></div><div class="card-bottom"><span class="phase-state"></span><select class="mirror-select"></select></div><p class="card-note"></p>';
      card.querySelector('.slot-letter').textContent=String.fromCharCode(65+index);
      const view=new HistoryViewer(edition(id),semantic,'device');
      const panel={id,index,card,view,token:0,time:0,gaze:new DeskBotGaze(),pointer:null,status:null,error:null};
      panels.push(panel);$('comparison').append(card);
      card.querySelector('.version-select').onchange=event=>{active=index;selected[index]=event.target.value;rebuild();updateLanguage();save();};
      card.querySelector('.mirror-select').onchange=event=>{panel.view.mirror=event.target.value;paint();};
      card.onpointerdown=()=>{active=index;updateActive();};
      bindGaze(panel);
      renderPanelText(panel);loadPanel(panel);
    }
    updateActive();updateTransport();
  }

  async function loadPanel(panel) {
    const token=++panel.token, batch=generation;
    const view=panel.view;
    loading++;showLoading();
    const loaded=await view.load();
    loading--;showLoading();
    if (batch!==generation||token!==panel.token||panel.view!==view) {view.close();return;}
    panel.error=view.error;
    if (loaded) {
      if (panel.view.isRuntime()) panel.card.querySelector('canvas').width=panel.card.querySelector('canvas').height=360;
      panel.time=0;
    }
    renderPanelText(panel);updateSpan();await paint();
  }

  function renderPanelText(panel) {
    const {card,view,id}=panel;
    const select=card.querySelector('.version-select');
    select.replaceChildren(...catalog.editions.map(item=>new Option(label(item.id),item.id)));select.value=id;
    select.setAttribute('aria-label',text('archive'));
    card.querySelector('.card-tagline').textContent=catalog.label(id,lang)[1];
    const mirror=card.querySelector('.mirror-select');
    const oldMirror=view.mirror;
    mirror.replaceChildren(new Option(text('deviceMirror'),'device'),new Option(text('off'),'off'),new Option(text('on'),'on'));
    mirror.value=oldMirror;mirror.setAttribute('aria-label',text('mirror'));
    const screen=card.querySelector('.screen');
    const shape=viewport==='square'?'full':edition(id).device==='circle'?'circle':edition(id).device==='rounded'?'rounded':'full';
    screen.className='screen '+shape;
    card.querySelector('canvas').setAttribute('aria-label',label(id)+' · '+name(semantic));
    const error=card.querySelector('.screen-error');
    error.hidden=view.ready;
    error.textContent=panel.error?`${text('loadingError')} · ${panel.error.message}`:view.profile?text('loading'):text('notAvailable');
    const stats=card.querySelectorAll('.card-stats span');
    const asset=view.profile?.asset, profile=view.profile?.profile;
    stats[0].textContent=id==='procedural'?text('continuous'):asset?.frames?`${asset.frames} ${text('frames')}`:view.isRuntime()?`${view.player.clips[view.profile.semantic]?.body||0} ${text('frames')}`:'—';
    stats[1].textContent=id==='procedural'?text('sample'):profile?.fps?`${Number(profile.fps.toFixed(1))} fps`:'—';
    stats[2].textContent=asset?`${asset.width} × ${asset.height}`:'—';
    let note=catalog.copy[lang].caption[id];
    if (view.profile?.kind==='eaf'&&id==='trials'&&view.profile.asset.kind==='assets') note+=' · '+text('inherited');
    if (view.profile?.asset.semantic&&view.profile.asset.semantic!==semantic) note+=' · '+text('alias')+' '+name(view.profile.asset.semantic);
    card.querySelector('.card-note').textContent=note;
    const phases=card.querySelector('.phase-bar');phases.replaceChildren();
    for (const [phase,start,end] of view.phaseRanges) {
      if(end<=start)continue;
      const button=element('button');button.type='button';button.dataset.phase=phase;button.style.flexGrow=String(end-start);
      button.title=`${text(phase)} · ${((end-start)/1000).toFixed(2)} s`;button.setAttribute('aria-label',button.title);
      button.onclick=()=>seek(alignment==='progress'?start/view.duration*span:start);
      phases.append(button);
    }
    updatePanelStatus(panel);
  }

  function updatePanelStatus(panel) {
    if (!panel.status)return;
    const result=panel.status;
    const frame=Number.isInteger(result.frameNumber)?` · ${result.frameNumber+1}/${panel.view.profile.asset.frames}`:'';
    panel.card.querySelector('.phase-state').textContent=`${text(result.phase)} · ${(panel.time/1000).toFixed(2)} s${frame}`;
    panel.card.querySelectorAll('.phase-bar button').forEach(button=>button.classList.toggle('active',button.dataset.phase===result.phase||button.dataset.phase==='performance'&&result.phase==='body'));
  }

  function showLoading() { $('load-status').textContent=loading?text('loading'):''; }
  function updateSpan() {
    span=Math.max(1,...panels.filter(panel=>panel.view.ready).map(panel=>panel.view.duration));
    $('time').max=String(span);updateTransport();
  }
  function updateTransport() {
    $('play').textContent=playing?text('pause'):text('play');
    $('time').value=String(Math.min(span,clock));
    $('clock').textContent=(clock/1000).toFixed(2)+' s';
    $('duration').textContent=(span/1000).toFixed(2)+' s';
  }
  function localTime(panel) {
    return alignment==='progress'&&span?clock/span*panel.view.duration:clock;
  }
  function advancePanel(panel,target) {
    if (!panel.view.ready)return;
    if (target<panel.time) {panel.view.reset();panel.time=0;}
    const end=playback==='complete'&&!quick?Math.min(target,panel.view.duration):target;
    if (panel.view.isRuntime()) {
        panel.view.advance(end-panel.time,playback);
    }
    panel.time=end;
  }
  async function paint() {
    if(painting)return;
    painting=true;
    try {
      await Promise.all(panels.map(async panel=>{
        const view=panel.view, token=panel.token;
        if(!view.ready)return;
        try {
          const result=await view.draw(panel.card.querySelector('canvas').getContext('2d'),panel.time,playback);
          if(result&&panel.view===view&&panel.token===token){panel.status=result;updatePanelStatus(panel);}
        } catch(error) {
          if(panel.view===view&&panel.token===token){
            panel.error=error;
            panel.card.querySelector('.screen-error').textContent=`${text('loadingError')} · ${error.message}`;
            panel.card.querySelector('.screen-error').hidden=false;
          }
        }
      }));
    } finally {painting=false;}
  }
  async function seek(at) {
    quick=false;playing=false;clock=Math.max(0,Math.min(span,at));
    for(const panel of panels){if(panel.view.ready)panel.view.reset();panel.time=0;advancePanel(panel,localTime(panel));}
    await paint();updateTransport();
  }
  function replay() {
    quick=false;clock=0;playing=true;lastTick=null;
    for(const panel of panels){if(panel.view.ready)panel.view.reset();panel.time=0;}
    paint();updateTransport();
  }
  async function selectSemantic(key) {
    semantic=key;clock=0;quick=false;playing=true;lastTick=null;
    for(const panel of panels){panel.view.close();panel.view=new HistoryViewer(edition(panel.id),key,panel.view.mirror);panel.time=0;panel.status=null;panel.error=null;renderPanelText(panel);loadPanel(panel);}
    updateSelectedSemantic();
  }
  async function cue(key) {
    semantic=key;updateSelectedSemantic();
    for(const panel of panels){
      const profile=catalog.getProfile(edition(panel.id),key);
      if(panel.view.isRuntime()&&profile){panel.view.request(key);panel.time=0;panel.status=null;renderPanelText(panel);}
      else {panel.view.close();panel.view=new HistoryViewer(edition(panel.id),key,panel.view.mirror);panel.time=0;panel.status=null;panel.error=null;renderPanelText(panel);loadPanel(panel);}
    }
    updateSpan();
  }
  function bindGaze(panel) {
    const canvas=panel.card.querySelector('canvas');
    const point=event=>{
      const bounds=canvas.getBoundingClientRect();
      panel.gaze.point(2*(event.clientX-bounds.left)/bounds.width-1,2*(event.clientY-bounds.top)/bounds.height-1);
    };
    canvas.addEventListener('pointerdown',event=>{
      if(event.button!==0||!event.isPrimary||!panel.view.isRuntime())return;
      panel.pointer=event.pointerId;canvas.setPointerCapture(event.pointerId);point(event);
    });
    canvas.addEventListener('pointermove',event=>{if(event.pointerId===panel.pointer)point(event);});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,()=>{panel.pointer=null;panel.gaze.release();});
  }

  async function tick(now) {
    const delta=lastTick===null?0:Math.min(100,now-lastTick);lastTick=now;
    if(!document.hidden&&!painting&&delta>=0){
      if(playing&&!loading){
        const next=clock+delta*speed;
        if(quick){
          while(cueIndex<cues.length&&cues[cueIndex].at<=next){
            const stop=cues[cueIndex].at;
            for(const panel of panels)advancePanel(panel,panel.time+Math.max(0,stop-clock));
            clock=stop;await cue(cues[cueIndex++].name);
          }
          for(const panel of panels)advancePanel(panel,panel.time+Math.max(0,next-clock));
          clock=next;if(clock>=4200){playing=false;quick=false;}
        }else{
          clock=playback==='complete'?Math.min(span,next):next;
          for(const panel of panels)advancePanel(panel,localTime(panel));
          if(playback==='complete'&&clock>=span)playing=false;
        }
      }
      for(const panel of panels){
        panel.gaze.advance(delta/1000);
        if(panel.view.isRuntime()&&panel.view.player.setGaze)panel.view.player.setGaze({x:panel.gaze.x.position*19,y:panel.gaze.y.position*12,lid:panel.gaze.lid*.10});
      }
      await paint();updateTransport();
    }
    setTimeout(()=>requestAnimationFrame(tick),20);
  }

  $('language').onclick=()=>{lang=lang==='en'?'zh-CN':'en';query.set('lang',lang);window.history.replaceState(null,'','?'+query);updateLanguage();};
  $('view-count').onchange=()=>{const count=Number($('view-count').value);while(selected.length<count)selected.push(catalog.editions.find(item=>!selected.includes(item.id)).id);selected=selected.slice(0,count);active=Math.min(active,count-1);rebuild();save();};
  $('viewport').onchange=()=>{viewport=$('viewport').value;panels.forEach(renderPanelText);save();};
  $('semantic').onchange=()=>selectSemantic($('semantic').value);
  $('play').onclick=()=>{if(!playing&&clock>=span)replay();else playing=!playing;lastTick=null;updateTransport();};
  $('restart').onclick=replay;
  $('previous-frame').onclick=()=>seek(clock-40);
  $('next-frame').onclick=()=>seek(clock+40);
  $('time').oninput=()=>seek(Number($('time').value));
  $('speed').onchange=()=>{speed=Number($('speed').value);};
  $('playback').onchange=()=>{playback=$('playback').value;replay();};
  $('alignment').value=alignment;
  $('alignment').onchange=()=>{alignment=$('alignment').value;replay();save();};
  $('quick-cuts').onclick=()=>{replay();quick=true;cueIndex=0;};
  document.addEventListener('visibilitychange',()=>{lastTick=null;if(document.hidden){playing=false;panels.forEach(panel=>panel.gaze.release());}});
  window.addEventListener('blur',()=>panels.forEach(panel=>panel.gaze.release()));
  window.FaceEvolution={selectSemantic,seek,replay,get panels(){return panels;},get state(){return {lang,semantic,selected,clock,span,playing,quick,loading,alignment,playback};}};
  rebuild();updateLanguage();requestAnimationFrame(tick);
})();
