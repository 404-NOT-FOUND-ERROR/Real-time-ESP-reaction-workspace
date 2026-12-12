'use strict';

(() => {
  const side = 360;
  const transitionMs = 360;
  const noGaze = {x: 0, y: 0, lid: 0};
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const mix = (from, to, amount) => from + (to - from) * amount;
  const smooth = amount => amount * amount * (3 - 2 * amount);

  const neutral = {x: 112, y: 176, w: 124, h: 132, radius: 58, tilt: 0,
    px: 0, py: 21, pw: 65, ph: 61, pupilArc: 0};
  const eye = (changes = {}) => ({...neutral, ...changes});
  const mirror = changes => ({...changes, x: side - (changes.x ?? neutral.x),
    px: -(changes.px ?? 0), tilt: -(changes.tilt ?? 0)});

  function pose(color, left, right = mirror(left), accent = 0) {
    return {eyes: [eye(left), eye(right)], color, accent};
  }

  const green = [40, 207, 96];
  const lime = [168, 249, 0];
  const yellow = [248, 246, 0];
  const violet = [102, 121, 255];
  const idle = pose(green, {});
  const listen = pose(green, {y: 187, h: 125, py: 1, pw: 66, ph: 69});
  const joyCoil = pose(lime, {x: 110, y: 198, w: 131, h: 82, py: -4,
    pw: 78, ph: 38, pupilArc: 11, tilt: -.12});
  const joyRest = pose(lime, {y: 174, h: 105, py: -1,
    pw: 78, ph: 28, pupilArc: 21, tilt: -.12});
  const surpriseHit = pose(yellow, {x: 108, y: 164, w: 134, h: 176, py: 6, pw: 27, ph: 34},
    {x: 252, y: 170, w: 136, h: 175, py: 1, pw: 29, ph: 36}, .45);
  const surpriseRest = pose(yellow, {y: 179, w: 127, h: 145, py: 2, pw: 37, ph: 40});
  const thought = pose(violet, {px: 20, py: 2}, {x: 248, px: 20, py: 3});
  const clips = {
    idle: {loop: true, keys: [
      [0, idle], [420, idle],
      [650, pose(green, {y: 172, h: 141, py: 18})],
      [920, idle],
      [1010, pose(green, {y: 183, w: 135, h: 9, py: 0, ph: 4},
        {x: 248, y: 179, w: 130, h: 30, py: 1, ph: 11})],
      [1090, pose(green, {y: 179, h: 57, py: 8, ph: 27},
        {x: 248, y: 183, h: 10, py: 0, ph: 4})],
      [1240, pose(green, {y: 170, h: 145}, {x: 248, y: 174, h: 139})],
      [1510, idle], [2190, idle],
      [2310, pose(green, {px: -24, py: 6}, {x: 248, px: -23, py: 7})],
      [2530, pose(green, {x: 107, y: 174, h: 124, px: -20, py: 8, tilt: -.13},
        {x: 243, y: 178, h: 131, px: -19, py: 6, tilt: -.10})],
      [2890, pose(green, {x: 107, y: 174, h: 124, px: -20, py: 8, tilt: -.13},
        {x: 243, y: 178, h: 131, px: -19, py: 6, tilt: -.10})],
      [3090, pose(green, {px: 8, py: 17}, {x: 248, px: 9, py: 18})],
      [3390, idle], [4440, idle],
      [4590, pose(green, {px: 18, py: 8}, {x: 248, px: 18, py: 9})],
      [4790, pose(green, {x: 117, y: 175, h: 139, px: 15, py: 7, tilt: .09},
        {x: 252, y: 180, h: 91, px: 14, py: 9, tilt: .12})],
      [5100, pose(green, {x: 117, y: 174, h: 143, px: 14, py: 7, tilt: .08},
        {x: 252, y: 181, h: 89, px: 13, py: 9, tilt: .12})],
      [5360, pose(green, {y: 171, h: 140, py: 16})],
      [5680, idle], [6400, idle],
    ]},
    listening: {loop: true, pupilLead: .45, keys: [
      [0, listen],
      [200, pose(green, {x: 116, y: 172, w: 119, h: 152, py: -7, pw: 70, ph: 75},
        {x: 247, y: 176, w: 120, h: 143, py: -6, pw: 69, ph: 72})],
      [410, pose(green, {y: 189, h: 122, py: 4, pw: 66, ph: 65})],
      [600, listen], [970, listen],
      [1100, pose(green, {y: 197, h: 83, py: 2, pw: 66, ph: 44},
        {x: 248, y: 192, h: 105, py: 2, pw: 66, ph: 52})],
      [1260, pose(green, {y: 177, h: 145, py: -3, pw: 68, ph: 71})],
      [1540, listen], [1840, listen],
    ]},
    happy: {pupilLead: .20, keys: [
      [0, joyCoil],
      [175, pose(lime, {x: 104, y: 135, w: 127, h: 91, py: -3, pw: 82, ph: 22, pupilArc: 27, tilt: -.23},
        {x: 255, y: 142, w: 126, h: 102, py: -4, pw: 84, ph: 25, pupilArc: 24, tilt: .17}, 1)],
      [360, pose(lime, {x: 109, y: 195, w: 132, h: 82, py: -1, pw: 80, ph: 24, pupilArc: 20, tilt: -.06},
        {x: 251, y: 190, w: 131, h: 87, py: -2, pw: 81, ph: 26, pupilArc: 22, tilt: .06}, .38)],
      [525, pose(lime, {y: 154, w: 126, h: 97, py: -1, pw: 79, ph: 24, pupilArc: 24, tilt: -.15},
        {x: 250, y: 159, w: 123, h: 92, py: -1, pw: 82, ph: 25, pupilArc: 24, tilt: .16}, .68)],
      [710, joyRest],
      [915, pose(lime, {y: 165, h: 98, py: -1, pw: 79, ph: 26, pupilArc: 23, tilt: -.14})],
      [1170, joyRest],
      [1440, pose(lime, {y: 171, h: 88, py: -1, pw: 78, ph: 24, pupilArc: 21, tilt: -.07},
        {x: 248, y: 167, h: 114, py: -2, pw: 78, ph: 29, pupilArc: 22, tilt: .09})],
      [1710, joyRest], [2120, joyRest],
    ]},
    surprised: {shapeLead: .82, pupilLead: .95, keys: [
      [0, surpriseHit],
      [95, pose(yellow, {x: 113, y: 162, w: 126, h: 182, tilt: -.10, px: -7, py: 2, pw: 24, ph: 29},
        {x: 254, y: 166, w: 134, h: 178, tilt: .05, px: -5, py: 3, pw: 27, ph: 31}, 1)],
      [190, pose(yellow, {x: 105, y: 177, w: 138, h: 148, tilt: .09, px: 6, py: 8, pw: 32, ph: 38},
        {x: 243, y: 176, w: 129, h: 155, tilt: -.04, px: 5, py: 6, pw: 30, ph: 37}, .68)],
      [290, pose(yellow, {x: 110, y: 169, w: 129, h: 161, tilt: -.06, px: -4, py: 3, pw: 34, ph: 37},
        {x: 251, y: 172, w: 131, h: 163, tilt: .04, px: -3, py: 1, pw: 34, ph: 37}, .49)],
      [425, pose(yellow, {y: 181, h: 141, px: 2, py: 8, pw: 39, ph: 43},
        {x: 247, y: 181, h: 143, px: 1, py: 7, pw: 38, ph: 43}, .22)],
      [580, surpriseRest], [730, surpriseRest],
      [835, pose(yellow, {h: 51, py: 2, pw: 40, ph: 24},
        {x: 248, h: 80, py: 3, pw: 41, ph: 28})],
      [1010, surpriseRest], [1680, surpriseRest],
    ]},
    thinking: {pupilLead: .94, keys: [
      [0, thought],
      [135, pose(violet, {px: 29, py: -29, pw: 60}, {x: 248, px: 28, py: -24, pw: 58})],
      [405, pose(violet, {x: 115, y: 185, h: 97, px: 27, py: -13, tilt: -.21},
        {x: 253, y: 150, h: 135, px: 24, py: -16, tilt: -.22})],
      [590, pose(violet, {x: 117, y: 183, h: 102, px: 23, py: -10, tilt: -.16},
        {x: 251, y: 157, h: 128, px: 25, py: -18, tilt: -.17})],
      [765, pose(violet, {x: 117, y: 183, h: 102, px: 21, py: -8, tilt: -.16},
        {x: 251, y: 157, h: 128, px: 22, py: -17, tilt: -.17})],
      [900, pose(violet, {x: 117, y: 183, h: 102, px: -25, py: 11, tilt: -.16},
        {x: 251, y: 157, h: 128, px: -22, py: 14, tilt: -.17})],
      [1140, pose(violet, {x: 110, y: 172, h: 115, px: -22, py: 10, tilt: .12},
        {x: 247, y: 181, h: 90, px: -22, py: 10, tilt: .18})],
      [1400, pose(violet, {x: 110, y: 172, h: 115, px: -20, py: 10, tilt: .12},
        {x: 247, y: 181, h: 86, px: -22, py: 10, tilt: .18})],
      [1530, pose(violet, {x: 110, y: 175, h: 99, px: 8, py: -10, tilt: .09},
        {x: 247, y: 184, h: 22, px: 7, py: -1, ph: 10, tilt: .12})],
      [1750, pose(violet, {x: 116, y: 173, h: 132, px: 24, py: -15, tilt: -.12},
        {x: 249, y: 164, h: 125, px: 22, py: -15, tilt: -.10})],
      [2520, pose(violet, {px: 12, py: 5}, {x: 248, px: 12, py: 5})],
    ]},
  };

  function blend(from, to, amount, pupilAmount = amount, colorAmount = amount, carry = 0, velocity) {
    return {
      eyes: from.eyes.map((source, index) => {
        const target = to.eyes[index];
        const result = {};
        for (const key of Object.keys(source)) {
          const weight = key.startsWith('p') ? pupilAmount : amount;
          result[key] = mix(source[key], target[key], weight) + carry * (velocity?.[index]?.[key] ?? 0);
        }
        return result;
      }),
      color: from.color.map((channel, index) => mix(channel, to.color[index], colorAmount)),
      accent: mix(from.accent, to.accent, colorAmount),
    };
  }

  function sample(clip, time) {
    const {keys} = clip;
    const last = keys[keys.length - 1];
    const at = clip.loop ? time % last[0] : Math.min(time, last[0]);
    for (let index = 1; index < keys.length; ++index) {
      const [end, target] = keys[index];
      if (at > end) continue;
      const [start, from] = keys[index - 1];
      return blend(from, target, smooth((at - start) / (end - start)));
    }
    return last[1];
  }

  class DeskBotProceduralFace {
    constructor() {
      this.current = 'idle';
      this.phase = 'idle';
      this.clock = 0;
      this.gazeElapsed = 160;
      this.gaze = noGaze;
      this.pose = idle;
      this.velocity = undefined;
      this.output = Object.assign(document.createElement('canvas'), {width: side, height: side});
      this.ctx = this.output.getContext('2d', {alpha: false});
    }

    acceptsGaze() {
      return this.phase === 'idle' || this.phase === 'body' && this.current === 'listening';
    }

    setGaze(gaze) {
      this.gaze = this.acceptsGaze() ? gaze : noGaze;
      if (this.acceptsGaze()) this.updatePose();
    }

    begin(name, phase) {
      this.from = this.pose;
      this.incomingVelocity = this.velocity;
      this.current = name;
      this.phase = phase;
      this.clock = 0;
    }

    request(name) {
      if (!clips[name]) throw new RangeError('Unknown procedural expression ' + name);
      if (name === 'idle' && (this.phase === 'idle' || this.phase === 'exit')) return;
      this.begin(name, name === 'idle' ? 'exit' : 'entry');
    }

    updatePose() {
      const clip = clips[this.current];
      if (this.phase === 'entry' || this.phase === 'exit') {
        const t = this.clock / transitionMs;
        const lead = t * (1 - t);
        const carry = transitionMs * t * (1 - t) ** 3;
        this.pose = blend(this.from, clip.keys[0][1], smooth(t + lead * (clip.shapeLead ?? 0)),
          smooth(t + lead * (clip.pupilLead ?? 0)), smooth(t), carry, this.incomingVelocity);
        return;
      }
      this.pose = sample(clip, this.clock);
      if (this.acceptsGaze()) {
        const gain = smooth(Math.min(1, this.gazeElapsed / 160));
        this.pose.eyes = this.pose.eyes.map(source => ({
          ...source,
          h: source.h * (1 - this.gaze.lid * gain),
          px: source.px + this.gaze.x * gain,
          py: source.py * (1 - this.gaze.lid * gain) + this.gaze.y * gain,
        }));
      }
    }

    advance(elapsed) {
      if (elapsed <= 0) return;
      const before = this.pose;
      let left = elapsed;
      while (left > 0) {
        const clip = clips[this.current];
        const transition = this.phase === 'entry' || this.phase === 'exit';
        const duration = transition ? transitionMs : clip.keys[clip.keys.length - 1][0];
        const step = Math.min(left, duration - this.clock);
        this.clock += step;
        if (this.acceptsGaze()) this.gazeElapsed = Math.min(160, this.gazeElapsed + step);
        left -= step;
        this.updatePose();
        if (this.clock < duration) break;
        this.clock = 0;
        if (transition) {
          this.phase = this.current === 'idle' ? 'idle' : 'body';
          this.gazeElapsed = 0;
          this.updatePose();
        } else if (!clip.loop) {
          this.velocity = undefined;
          this.begin('idle', 'exit');
        }
      }
      this.velocity = elapsed > 120 ? undefined : this.pose.eyes.map((target, index) => {
        const source = before.eyes[index];
        return Object.fromEntries(Object.entries(target).map(([key, value]) => {
          const limit = key === 'tilt' ? .002 : .31;
          return [key, clamp((value - source[key]) / elapsed, -limit, limit)];
        }));
      });
    }

    frame() {
      const {ctx, pose: {eyes, color, accent}} = this;
      ctx.fillStyle = 'rgb(' + color.map(Math.round).join(',') + ')';
      ctx.fillRect(0, 0, side, side);
      if (accent > 0) {
        ctx.save();
        ctx.globalAlpha = accent * .85;
        ctx.fillStyle = '#fff';
        for (const [index, eye] of eyes.entries()) {
          const x = eye.x + (index === 0 ? -20 : 20) * accent;
          const y = eye.y - eye.h / 2 - 24 - 6 * accent;
          const size = (index === 0 ? 13 : 16) * (.55 + .45 * accent);
          ctx.beginPath();
          ctx.moveTo(x, y - size);
          ctx.quadraticCurveTo(x + 2, y - 2, x + size, y);
          ctx.quadraticCurveTo(x + 2, y + 2, x, y + size);
          ctx.quadraticCurveTo(x - 2, y + 2, x - size, y);
          ctx.quadraticCurveTo(x - 2, y - 2, x, y - size);
          ctx.fill();
        }
        ctx.restore();
      }
      for (const {x, y, w, h, radius, tilt, px, py, pw, ph, pupilArc} of eyes) {
        const width = Math.max(1, w);
        const height = Math.max(1, h);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(tilt);
        ctx.beginPath();
        ctx.roundRect(-width / 2, -height / 2, width, height, clamp(radius, 0, Math.min(width, height) / 2));
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.clip();
        ctx.beginPath();
        // Bend the same pupil into a smile as it flattens.
        const halfPupil = Math.max(.5, pw / 2);
        const pupilHeight = Math.max(.5, ph / 2);
        const arch = 4 / 3 * Math.max(0, pupilArc);
        ctx.moveTo(px - halfPupil, py);
        ctx.bezierCurveTo(px - halfPupil, py - pupilHeight * 4 / 3 - arch,
          px + halfPupil, py - pupilHeight * 4 / 3 - arch, px + halfPupil, py);
        ctx.bezierCurveTo(px + halfPupil, py + pupilHeight * 4 / 3 - arch,
          px - halfPupil, py + pupilHeight * 4 / 3 - arch, px - halfPupil, py);
        ctx.fillStyle = '#000';
        ctx.fill();
        ctx.restore();
      }
      return this.output;
    }
  }

  window.DeskBotProceduralFace = DeskBotProceduralFace;
})();
