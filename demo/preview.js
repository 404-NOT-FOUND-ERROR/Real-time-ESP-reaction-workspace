'use strict';

const side = 360;
const intervalMs = 40;

class LiveFace extends DeskBotLayeredFace {
  constructor(bytes) {
    super(bytes);
    this.displayedPose = this.pose;
    this.weight = 1;
  }

  selectExpression(name) {
    this.freezePose = this.displayedPose;
    this.request(name);
    this.freezePose = null;
    this.weight = 0;
  }

  freeze() {
    const authoredPose = this.pose;
    try {
      if (this.freezePose) this.pose = this.freezePose;
      super.freeze();
    } finally {
      this.pose = authoredPose;
    }
  }

  renderMotion(gaze, enabled, elapsed) {
    const transitioning = this.phase === 'entry' || this.phase === 'exit';
    this.weight = transitioning ? 0 : Math.min(1, this.weight + elapsed / 180);
    const acceptsGaze = this.phase === 'idle' || this.phase === 'body' && this.current === 'listening';
    const weight = enabled && acceptsGaze ? this.weight : 0;
    const shiftX = gaze.x.position * 19 * weight;
    const shiftY = gaze.y.position * 12 * weight;
    const height = 1 - gaze.lid * 0.10 * weight;
    const authoredPose = this.pose;
    if (shiftX || shiftY || height !== 1) {
      this.pose = {
        ...authoredPose,
        eyes: authoredPose.eyes.map((layer, index) => {
          if (!layer.r) return layer;
          const white = authoredPose.eyes[index - index % 2].r;
          if (!white) return layer;
          const [left, top, right, bottom] = layer.r;
          const centerY = (white[1] + white[3]) / 2;
          const dx = index % 2 ? shiftX : 0;
          const dy = index % 2 ? shiftY : 0;
          return {
            ...layer,
            r: [left + dx, centerY + (top - centerY) * height + dy,
              right + dx, centerY + (bottom - centerY) * height + dy],
          };
        }),
      };
    }
    try {
      const frame = this.frame();
      this.displayedPose = this.pose;
      return frame;
    } finally {
      this.pose = authoredPose;
    }
  }
}

const chinese = new URLSearchParams(location.search).get('lang') === 'zh-CN';
const copy = chinese ? {
  title: '实时表情', guide: '在脸上拖动后松手，再试试中途切换表情。', gaze: '实时视线',
  names: { idle: '待机', listening: '聆听', happy: '开心', surprised: '惊讶', thinking: '思考' },
  loading: '正在加载', error: '表情资源加载失败。请从本地 HTTP 服务打开预览。',
  switching: '切换中', following: '跟随触点', release: '松手回中',
} : {
  title: 'Real-time reactions', guide: 'Drag and release to try the gaze. Switch expressions mid-motion.', gaze: 'Live gaze',
  names: { idle: 'Idle', listening: 'Listen', happy: 'Joy', surprised: 'Surprise', thinking: 'Thinking' },
  loading: 'Loading', error: 'The expression pack could not load. Open this preview through the local HTTP server.',
  switching: 'Transitioning', following: 'Following touch', release: 'Returning to center',
};

document.documentElement.lang = chinese ? 'zh-CN' : 'en';
document.title = 'DeskBot · ' + copy.title;
document.querySelector('#title').textContent = copy.title;
document.querySelector('#instructions').textContent = copy.guide;
document.querySelector('#live-label').textContent = copy.gaze;
const indicator = document.querySelector('#status');
const toggle = document.querySelector('#live');
const buttons = [...document.querySelectorAll('[data-expression]')];
indicator.textContent = copy.loading;
for (const button of buttons) {
  button.textContent = copy.names[button.dataset.expression];
  button.disabled = true;
}

async function start() {
  const response = await fetch('./assets/face-motion.dfm');
  if (!response.ok) throw Error('DFM1 HTTP ' + response.status);
  const face = new LiveFace(new Uint8Array(await response.arrayBuffer()));
  const canvas = document.querySelector('#face');
  const context = canvas.getContext('2d');
  const gaze = new DeskBotGaze();
  let pointer = null;
  let lastFrame = null;
  let nextFrame = null;

  function acceptsGaze() {
    return face.phase === 'idle' || face.phase === 'body' && face.current === 'listening';
  }

  function updatePoint(event) {
    const bounds = canvas.getBoundingClientRect();
    gaze.point(2 * (event.clientX - bounds.left) / bounds.width - 1,
      2 * (event.clientY - bounds.top) / bounds.height - 1);
  }

  function release() {
    pointer = null;
    gaze.release();
  }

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

  for (const button of buttons) {
    button.disabled = false;
    button.addEventListener('click', () => face.selectExpression(button.dataset.expression));
  }

  function paint(now) {
    const elapsed = lastFrame === null ? 0 : now - lastFrame;
    if (nextFrame === null || now >= nextFrame) {
      nextFrame = nextFrame === null || elapsed > 100 ? now + intervalMs
        : nextFrame + intervalMs * (1 + Math.floor((now - nextFrame) / intervalMs));
      lastFrame = now;
      const elapsedMs = Math.min(elapsed, 100);
      gaze.advance(elapsedMs / 1000);
      face.advance(elapsedMs);
      context.drawImage(face.renderMotion(gaze, toggle.checked, elapsedMs), 0, 0);

      const semantic = face.phase === 'exit' ? 'idle' : face.current;
      const state = face.phase === 'entry' || face.phase === 'exit' ? copy.switching
        : acceptsGaze() && toggle.checked && gaze.held ? copy.following
        : acceptsGaze() && toggle.checked && (gaze.x.velocity || gaze.y.velocity) ? copy.release
        : copy.names[semantic];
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
