'use strict';

(() => {
  const side = 360;
  const transitionMs = 360;
  const noGaze = {x: 0, y: 0, lid: 0};
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const mix = (from, to, amount) => from + (to - from) * amount;
  const smooth = value => {
    const amount = clamp(value, 0, 1);
    return amount * amount * (3 - 2 * amount);
  };

  const {clips, aliases} = window.DeskBotProceduralMotion;
  const clipFor = name => Object.hasOwn(aliases, name) ? aliases[name] : name;
  const durationOf = clip => clip.keys.at(-1)[0];
  const neutralName = name => clipFor(name) === 'idle';
  const semantics = Object.freeze([...Object.keys(clips), ...Object.keys(aliases)]);
  const continues = name => clips[clipFor(name)].loop || name === 'thinking' || name === 'sleepy';

  function blend(from, to, amount, pupilAmount = amount, colorAmount = amount, carry = 0, velocity) {
    return {
      eyes: from.eyes.map((source, index) => {
        const target = to.eyes[index];
        const result = {};
        for (const key of Object.keys(source)) {
          const weight = key.startsWith('p') ? pupilAmount : amount;
          result[key] = mix(source[key], target[key], weight) + carry * (velocity?.[index]?.[key] ?? 0);
        }
        result.radius = clamp(result.radius, 0, Math.max(0, Math.min(result.w, result.h) / 2));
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
      const progress = (at - start) / (end - start);
      const shape = smooth(progress);
      const pupils = smooth(mix(progress, shape, 1 - clip.pupilLead));
      return blend(from, target, shape, pupils);
    }
    return last[1];
  }

  class DeskBotProceduralFace {
    static semantics = semantics;

    static timeline(name) {
      const clip = clips[clipFor(name)];
      if (!clip || !semantics.includes(name)) return null;
      const entry = neutralName(name) ? 0 : transitionMs;
      const loop = continues(name);
      const body = durationOf(clip) + (loop && !clip.loop ? transitionMs : 0);
      return {entry, body, exit: loop ? 0 : transitionMs, loop, visual: clipFor(name)};
    }

    constructor() {
      this.current = 'idle';
      this.phase = 'idle';
      this.clock = 0;
      this.gaze = noGaze;
      this.pose = sample(clips.idle, 0);
      this.loop = true;
      this.velocity = undefined;
      this.output = Object.assign(document.createElement('canvas'), {width: side, height: side});
      this.ctx = this.output.getContext('2d', {alpha: false});
    }

    acceptsGaze() {
      return this.phase === 'idle' || this.phase === 'body' && this.current === 'listening';
    }

    setGaze(gaze) {
      this.gaze = this.acceptsGaze() ? gaze : noGaze;
      this.updatePose();
    }

    begin(name, phase) {
      this.from = this.pose;
      this.incomingVelocity = this.velocity;
      this.current = name;
      this.phase = phase;
      this.clock = 0;
      if (!this.acceptsGaze()) this.gaze = noGaze;
    }

    request(name, replay = true) {
      const timeline = DeskBotProceduralFace.timeline(name);
      if (!timeline) throw new RangeError('Unknown procedural expression ' + name);
      this.loop = timeline.loop;
      if (!replay && this.phase !== 'exit' && clipFor(this.current) === timeline.visual) {
        this.current = name;
        return;
      }
      if (neutralName(name) && (this.phase === 'idle' || this.phase === 'exit')) return;
      this.begin(neutralName(name) ? 'idle' : name, neutralName(name) ? 'exit' : 'entry');
    }

    updatePose() {
      const clip = clips[clipFor(this.current)];
      if (this.phase === 'entry' || this.phase === 'exit') {
        const t = this.clock / transitionMs;
        const lead = t * (1 - t);
        const carry = transitionMs * t * (1 - t) ** 3;
        this.pose = blend(this.from, sample(clip, 0), smooth(t + lead * clip.shapeLead),
          smooth(t + lead * clip.pupilLead), smooth(t), carry, this.incomingVelocity);
        return;
      }
      const duration = durationOf(clip);
      if (this.loop && !clip.loop && this.clock >= duration) {
        this.pose = blend(clip.keys.at(-1)[1], clip.keys[0][1], smooth((this.clock - duration) / transitionMs));
      } else {
        this.pose = sample(clip, this.clock);
      }
      if (this.acceptsGaze()) {
        const height = 1 - this.gaze.lid;
        this.pose = {...this.pose, eyes: this.pose.eyes.map(source => ({
          ...source, h: source.h * height, ph: source.ph * height,
          px: source.px + this.gaze.x, py: source.py * height + this.gaze.y,
          radius: Math.min(source.radius, source.h * height / 2),
        }))};
      }
    }

    advance(elapsed) {
      if (elapsed <= 0) return;
      const before = this.pose;
      let crossedBoundary = false;
      let left = elapsed;
      while (left > 0) {
        const clip = clips[clipFor(this.current)];
        const transition = this.phase === 'entry' || this.phase === 'exit';
        const duration = transition ? transitionMs : durationOf(clip) + (this.loop && !clip.loop ? transitionMs : 0);
        const step = Math.min(left, duration - this.clock);
        this.clock += step;
        left -= step;
        this.updatePose();
        if (this.clock < duration) break;
        this.clock = 0;
        crossedBoundary = true;
        this.velocity = undefined;
        if (transition) {
          this.phase = neutralName(this.current) ? 'idle' : 'body';
          this.updatePose();
        } else if (!this.loop) {
          this.loop = true;
          this.begin('idle', 'exit');
        } else {
          this.updatePose();
        }
      }
      this.velocity = crossedBoundary || elapsed > 120 ? undefined : this.pose.eyes.map((target, index) => {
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
