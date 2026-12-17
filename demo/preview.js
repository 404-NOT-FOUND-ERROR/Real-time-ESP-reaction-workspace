'use strict';

const intervalMs = 40;

const params = new URLSearchParams(location.search);
const chinese = params.get('lang') === 'zh-CN';
const procedural = params.get('mode') === 'procedural';
const copy = chinese ? {
  title: 'DeskBot 表情转场', guide: '播放对照，观察开心途中切到惊讶，再切到思考。在任一圆屏上拖动可试追视。', gaze: '实时视线',
  baseline: '原转场', retarget: '接续眼部运动', replay: '播放对照',
  proceduralTitle: 'DeskBot 全实时表情', proceduralLabel: '程序绘制', layeredLabel: 'r8 分层表情',
  proceduralGuide: '完整播放看每个表情的起势和收尾。快切对照看中途接续。待机和聆听时可拖动试追视。',
  replayFull: '播放全套', replayCut: '快切对照',
  tryProcedural: '试全实时绘制', tryRetarget: '看转场对照',
  expressions: '全部 29 个表情', history: '历代表情对照', language: 'English',
  loading: '正在加载', error: '表情资源加载失败。请从本地 HTTP 服务打开预览。',
  switching: '切换中', following: '跟随触点', release: '松手回中',
} : {
  title: 'DeskBot expression transitions', guide: 'Run the comparison to cut from joy to surprise to thinking. Drag either face to try gaze tracking.', gaze: 'Live gaze',
  baseline: 'Original transition', retarget: 'Retarget with motion', replay: 'Run comparison',
  proceduralTitle: 'DeskBot procedural expressions', proceduralLabel: 'Procedural rendering', layeredLabel: 'Layered r8',
  proceduralGuide: 'Play each expression in full, or compare mid-motion cuts. Drag either face in idle or listening to try gaze tracking.',
  replayFull: 'Play all expressions', replayCut: 'Compare quick cuts',
  tryProcedural: 'Try procedural rendering', tryRetarget: 'Compare transitions',
  expressions: 'All 29 expressions', history: 'Expression history', language: '中文',
  loading: 'Loading', error: 'The expression pack could not load. Open this preview through the local HTTP server.',
  switching: 'Transitioning', following: 'Following touch', release: 'Returning to center',
};

document.documentElement.lang = chinese ? 'zh-CN' : 'en';
const title = procedural ? copy.proceduralTitle : copy.title;
document.title = title;
document.querySelector('#title').textContent = title;
document.querySelector('#instructions').textContent = procedural ? copy.proceduralGuide : copy.guide;
document.querySelector('#live-label').textContent = copy.gaze;
const indicator = document.querySelector('#status');
const toggle = document.querySelector('#live');
const sequenceButton = document.querySelector('#replay-sequence');
sequenceButton.textContent = procedural ? copy.replayCut : copy.replay;
sequenceButton.disabled = true;
const fullButton = document.querySelector('#replay-full');
fullButton.textContent = copy.replayFull;
fullButton.hidden = !procedural;
document.querySelector('#baseline-label').textContent = procedural ? copy.layeredLabel : copy.baseline;
document.querySelector('#retarget-label').textContent = procedural ? copy.proceduralLabel : copy.retarget;
const modeLink = document.querySelector('#comparison-mode');
const modeParams = new URLSearchParams(params);
if (procedural) modeParams.delete('mode');
else modeParams.set('mode', 'procedural');
modeLink.href = '?' + modeParams.toString();
modeLink.textContent = procedural ? copy.tryRetarget : copy.tryProcedural;
const language = document.querySelector('#language');
const languageParams = new URLSearchParams(params);
languageParams.set('lang', chinese ? 'en' : 'zh-CN');
language.href = '?' + languageParams.toString();
language.textContent = copy.language;
const historyLink = document.querySelector('#history-link');
historyLink.href = '../history/?compare=procedural&lang=' + document.documentElement.lang;
historyLink.textContent = copy.history;
const nameOf = key => window.DeskBotExpressionNames[key]?.[chinese ? 0 : 1] || key;
const picker = document.querySelector('#expression-picker');
picker.hidden = !procedural;
picker.disabled = true;
picker.setAttribute('aria-label', copy.expressions);
if (procedural) {
  picker.add(new Option(copy.expressions, ''));
  picker.options[0].disabled = true;
  for (const key of Object.keys(window.DeskBotExpressionNames)) {
    if (DeskBotProceduralFace.timeline(key)) picker.add(new Option(nameOf(key), key));
  }
}
const buttons = [...document.querySelectorAll('[data-expression]')];
indicator.textContent = copy.loading;
for (const button of buttons) {
  button.textContent = nameOf(button.dataset.expression);
  button.disabled = true;
}

async function start() {
  const response = await fetch('./assets/face-motion.dfm');
  if (!response.ok) throw Error('DFM1 HTTP ' + response.status);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const createPlayers = () => procedural
    ? [new DeskBotLayeredFace(bytes), new DeskBotProceduralFace()]
    : [new DeskBotLayeredFace(bytes, false), new DeskBotLayeredFace(bytes)];
  let faces = createPlayers();
  const canvases = ['#baseline', '#face'].map(id => document.querySelector(id));
  const contexts = canvases.map(canvas => canvas.getContext('2d'));
  const quickCuts = [
    {name: 'happy', at: 0}, {name: 'surprised', at: 760},
    {name: 'thinking', at: 920}, {name: 'idle', at: 1880},
  ];
  const fullExpressions = [];
  if (procedural) {
    let at = 0;
    for (const option of [...picker.options].slice(1)) {
      const name = option.value;
      const {entry, body, exit} = DeskBotProceduralFace.timeline(name);
      fullExpressions.push({name, at});
      at += entry + body + exit;
    }
    fullExpressions.push({name: 'idle', at});
  }
  let sequence = quickCuts;
  let sequenceIndex = sequence.length, sequenceTime = 0;
  let gaze = new DeskBotGaze();
  let pointer = null;
  let lastFrame = null;
  let nextFrame = null;

  function updatePoint(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    gaze.point(2 * (event.clientX - bounds.left) / bounds.width - 1,
      2 * (event.clientY - bounds.top) / bounds.height - 1);
  }

  function release() {
    pointer = null;
    gaze.release();
  }

  for (const canvas of canvases) {
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || pointer !== null || !toggle.checked) return;
      pointer = event.pointerId;
      canvas.setPointerCapture(pointer);
      updatePoint(event);
    });
    canvas.addEventListener('pointermove', event => {
      if (event.pointerId === pointer) updatePoint(event);
    });
    for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      canvas.addEventListener(eventName, event => {
        if (event.pointerId === pointer) release();
      });
    }
  }
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      release();
      lastFrame = null;
      nextFrame = null;
    }
  });
  toggle.addEventListener('change', () => {
    if (!toggle.checked) release();
  });

  function select(name) {
    for (const player of faces) {
      player.request(name === 'neutral' && player instanceof DeskBotLayeredFace ? 'idle' : name);
    }
    if (procedural) picker.value = name;
  }

  function selectManually(name) {
    sequenceIndex = sequence.length;
    select(name);
    lastFrame = nextFrame = null;
    if (procedural) {
      languageParams.set('expression', name);
      language.href = '?' + languageParams.toString();
    }
  }

  function play(cues) {
    release();
    faces = createPlayers();
    gaze = new DeskBotGaze();
    sequence = cues;
    sequenceTime = 0;
    sequenceIndex = 0;
    lastFrame = nextFrame = null;
  }
  sequenceButton.disabled = false;
  sequenceButton.addEventListener('click', () => play(quickCuts));
  if (procedural) {
    fullButton.disabled = false;
    fullButton.addEventListener('click', () => play(fullExpressions));
    picker.disabled = false;
    picker.addEventListener('change', () => selectManually(picker.value));
    const remembered = params.get('expression');
    if (DeskBotProceduralFace.timeline(remembered)) selectManually(remembered);
  }

  for (const button of buttons) {
    button.disabled = false;
    button.addEventListener('click', () => selectManually(button.dataset.expression));
  }

  function advancePlayers(elapsed) {
    for (const player of faces) player.advance(elapsed);
  }

  function advanceSequence(elapsed) {
    const end = sequenceTime + elapsed;
    while (sequenceIndex < sequence.length && sequence[sequenceIndex].at <= end) {
      const cue = sequence[sequenceIndex++];
      advancePlayers(cue.at - sequenceTime);
      select(cue.name);
      sequenceTime = cue.at;
    }
    advancePlayers(end - sequenceTime);
    sequenceTime = end;
  }

  function paint(now) {
    const elapsed = lastFrame === null ? 0 : now - lastFrame;
    if (nextFrame === null || now >= nextFrame) {
      nextFrame = nextFrame === null || elapsed > 100 ? now + intervalMs
        : nextFrame + intervalMs * (1 + Math.floor((now - nextFrame) / intervalMs));
      lastFrame = now;
      const elapsedMs = Math.min(elapsed, 100);
      gaze.advance(elapsedMs / 1000);
      if (sequenceIndex < sequence.length) advanceSequence(elapsedMs);
      else advancePlayers(elapsedMs);
      const offset = toggle.checked ? {x: gaze.x.position * 19, y: gaze.y.position * 12, lid: gaze.lid * .10}
        : {x: 0, y: 0, lid: 0};
      for (let index = 0; index < faces.length; ++index) {
        faces[index].setGaze(offset);
        contexts[index].drawImage(faces[index].frame(), 0, 0);
      }

      const face = faces[1];
      const semantic = face.phase === 'exit' ? 'idle' : face.current;
      const state = face.phase === 'entry' || face.phase === 'exit' ? copy.switching
        : face.acceptsGaze() && toggle.checked && gaze.held ? copy.following
        : face.acceptsGaze() && toggle.checked && (gaze.x.velocity || gaze.y.velocity) ? copy.release
        : nameOf(semantic);
      if (indicator.textContent !== state) indicator.textContent = state;
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(semantic === button.dataset.expression));
      }
    }
    requestAnimationFrame(paint);
  }
  requestAnimationFrame(paint);
}

start().catch(error => {
  indicator.textContent = copy.error;
  console.error(error);
});
