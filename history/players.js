"use strict";
(() => {
  const rawFiles = new Map();
  let dfmBytesPromise;

  async function readBytes(path) {
    if (!rawFiles.has(path)) {
      rawFiles.set(path, fetch(path).then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status} · ${path}`);
        return new Uint8Array(await response.arrayBuffer());
      }));
    }
    return rawFiles.get(path);
  }

  async function getDfmBytes() {
    if (!dfmBytesPromise) {
      dfmBytesPromise = fetch("../demo/assets/face-motion.dfm").then(async response => {
        if (!response.ok) throw new Error(`DFM1 HTTP ${response.status}`);
        return new Uint8Array(await response.arrayBuffer());
      });
    }
    return dfmBytesPromise;
  }

  class HistoryViewer {
    constructor(edition, semantic, mirror) {
      this.edition = edition;
      this.semantic = semantic;
      this.mirror = mirror;
      this.profile = window.ExpressionHistory.getProfile(edition, semantic);
      this.player = null;
      this.duration = 0;
      this.phaseRanges = [];
      this.ready = false;
      this.error = null;
      this.closed = false;
    }

    async load() {
      if (!this.profile) return false;
      try {
        if (["layered","published"].includes(this.edition.id)) {
          this.dfmBytes = await getDfmBytes();
          this.runtimeClass = this.edition.id === "published" ? window.DeskBotPublishedFace : window.DeskBotLayeredFace;
          this.player = new this.runtimeClass(this.dfmBytes);
          this.player.request(this.profile.semantic, true);
          this.updateRuntimeTimeline();
        } else if (this.edition.id === "procedural") {
          this.player = new window.DeskBotProceduralFace();
          this.player.request(this.profile.semantic);
          this.updateRuntimeTimeline();
        } else if (this.profile.kind === "gif") {
          this.player = await GifFrames.open(this.profile.gifPath);
          this.duration = this.player.duration;
          this.profile.asset.width = this.player.width;
          this.profile.asset.height = this.player.height;
          this.profile.asset.frames = this.player.frames.length;
          this.profile.profile.fps = this.player.frames.length * 1000 / this.duration;
          const segments = this.profile.profile.segments;
          this.phaseRanges = segments
            ? Object.entries(segments).map(([name, range]) => [name, this.player.timeAtFrame(range[0]), this.player.timeAtFrame(range[1])])
            : [["performance",0,this.duration]];
        } else {
          if (this.profile.asset.rawPath) {
            this.profile.asset.rawBytes = await readBytes(this.profile.asset.rawPath);
          }
          this.player = new window.AirboatEaf(this.profile.asset);
          const asset = this.profile.asset;
          this.duration = asset.frames * 1000 / this.profile.profile.fps;
          const segments = this.profile.profile.segments;
          this.phaseRanges = segments
            ? Object.entries(segments).map(([name, range]) => [name, range[0] * 1000 / this.profile.profile.fps, range[1] * 1000 / this.profile.profile.fps])
            : [["performance", 0, this.duration]];
        }
        this.ready = true;
        return true;
      } catch (error) {
        this.error = error;
        return false;
      }
    }

    reset() {
      if (["layered","published"].includes(this.edition.id)) {
        this.player = new this.runtimeClass(this.dfmBytes);
        this.player.request(this.profile.semantic, true);
      } else if (this.edition.id === "procedural") {
        this.player = new window.DeskBotProceduralFace();
        this.player.request(this.profile.semantic);
      }
    }

    updateRuntimeTimeline() {
      const semantic = this.profile.semantic;
      if (this.edition.id === "procedural") {
        this.duration = measureProceduralDuration(semantic);
        this.phaseRanges = semantic === "idle" ? [["performance",0,this.duration]]
          : semantic === "listening" ? [["entry",0,360],["performance",360,this.duration]]
            : [["entry",0,360],["performance",360,this.duration-360],["exit",this.duration-360,this.duration]];
        return;
      }
      const clip = this.player.clips[semantic === "neutral" ? "idle" : semantic];
      const transition = this.player.transitionMs ?? 360;
      const start = ["idle","neutral"].includes(semantic) ? 0 : transition;
      const bodyEnd = start + clip.body * 40;
      this.duration = bodyEnd + (clip.loop || !start ? 0 : transition);
      this.phaseRanges = (start ? [["entry",0,transition]] : [])
        .concat([["performance",start,bodyEnd]],
          clip.loop || !start ? [] : [["exit",bodyEnd,this.duration]]);
    }

    request(semantic) {
      const profile = window.ExpressionHistory.getProfile(this.edition, semantic);
      if (!this.isRuntime() || !profile) return false;
      this.semantic = semantic;
      this.profile = profile;
      this.player.request(profile.semantic, true);
      this.updateRuntimeTimeline();
      return true;
    }

    advance(elapsed, playbackMode) {
      if (!this.isRuntime()) return;
      let remaining = elapsed;
      while (remaining > 0) {
        const step = Math.min(remaining,40);
        this.player.advance(step);
        remaining -= step;
        const semantic = this.profile.semantic;
        if (playbackMode === "loop" && !["idle","listening"].includes(semantic) &&
            this.player.phase === "idle" && this.player.current === "idle") {
          this.player.request(semantic,true);
        }
      }
    }

    frameAt(milliseconds, playbackMode) {
      if (this.isRuntime()) return this.player.frame();
      if (this.profile.kind === "gif") return this.player.at(milliseconds, playbackMode, this.profile.profile.segments);
      const asset = this.profile.asset;
      const state = playbackMode === "complete" && milliseconds >= this.duration
        ? {frame:asset.frames-1,phase:"done"}
        : window.AirboatEaf.previewAt(this.profile.profile, asset, milliseconds, playbackMode);
      return {frame: this.player.frame(state.frame), phase: state.phase, frameNumber: state.frame, duration: this.duration};
    }

    isRuntime() {
      return Boolean(this.player) && ["layered","published","procedural"].includes(this.edition.id);
    }

    async draw(context, milliseconds, playbackMode) {
      if (this.closed) return null;
      const result = await this.frameAt(milliseconds, playbackMode);
      if (this.closed) return null;
      if (this.isRuntime()) {
        context.save();
        if (this.mirror === "on") {
          context.translate(context.canvas.width, 0);
          context.scale(-1, 1);
        }
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = "high";
        context.drawImage(result, 0, 0, context.canvas.width, context.canvas.height);
        context.restore();
        return {phase:this.player.phase,frameNumber:null};
      }
      window.AirboatEaf.draw(context, result.frame, this.profile.profile, this.mirror);
      if (this.profile.profile.overlay) {
        if (!this.overlay) this.overlay = new window.AirboatEaf(window.AIRBOAT_EXPRESSIONS.assets[this.profile.profile.overlay]);
        const asset = this.overlay.asset;
        const frame = this.overlay.frame(Math.floor(milliseconds * 15 / 1000) % asset.frames);
        const scale = context.canvas.width / 360;
        context.drawImage(frame,130*scale,25*scale,frame.width*scale,frame.height*scale);
      }
      return result;
    }

    close() {
      this.closed = true;
      this.player?.close?.();
    }
  }

  function measureProceduralDuration(name) {
    const face = new window.DeskBotProceduralFace();
    face.request(name);
    let elapsed = 0, previousClock = 0, bodyStarted = name === "idle";
    while (elapsed < 15000) {
      face.advance(20);
      elapsed += 20;
      if (name === "idle" || name === "listening") {
        if (bodyStarted && face.clock < previousClock) return elapsed;
        if (face.phase === "body") bodyStarted = true;
        previousClock = face.clock;
      } else if (face.current === "idle" && face.phase === "idle") return elapsed;
    }
    return 15000;
  }

  class GifFrames {
    static async open(path) {
      if (!window.ImageDecoder) throw new Error("GIF frame preview requires ImageDecoder");
      const bytes = await readBytes(path);
      const decoder = new ImageDecoder({data:bytes,type:"image/gif",preferAnimation:true});
      await decoder.tracks.ready;
      const output = new GifFrames(decoder);
      for (let index=0; index<decoder.tracks.selectedTrack.frameCount; index++) {
        const {image} = await decoder.decode({frameIndex:index});
        output.frames.push({at:output.duration,duration:(image.duration || 100000)/1000});
        output.width = image.displayWidth;
        output.height = image.displayHeight;
        output.duration += (image.duration || 100000)/1000;
        image.close();
      }
      return output;
    }

    constructor(decoder) {
      this.decoder = decoder;
      this.frames = [];
      this.duration = 0;
      this.cache = new Map();
    }

    timeAtFrame(index) {
      return index >= this.frames.length ? this.duration : this.frames[Math.max(0,index)]?.at ?? 0;
    }

    async at(milliseconds, mode, segments) {
      const entry = segments?.entry;
      const performance = segments?.performance;
      let at;
      let phase = "performance";
      if (mode === "loop" && performance) {
        const entryEnd = entry ? this.timeAtFrame(entry[1]) : 0;
        const performanceStart = this.timeAtFrame(performance[0]);
        const performanceEnd = this.timeAtFrame(performance[1]);
        const performanceDuration = Math.max(1, performanceEnd - performanceStart);
        if (entry && milliseconds < entryEnd) {
          at = Math.min(milliseconds, entryEnd - 1);
          phase = "entry";
        } else {
          at = performanceStart + Math.max(0, milliseconds - entryEnd) % performanceDuration;
        }
      } else {
        at = mode === "loop" ? milliseconds % this.duration : Math.min(milliseconds,this.duration-1);
        if (segments) {
          const currentPhase = Object.entries(segments).find(([, range]) => {
            const start = this.timeAtFrame(range[0]);
            const end = this.timeAtFrame(range[1]);
            return at >= start && at < end;
          });
          if (currentPhase) phase = currentPhase[0];
        }
      }
      const index = Math.max(0,this.frames.findLastIndex(frame=>frame.at <= at));
      if (!this.cache.has(index)) {
        const {image} = await this.decoder.decode({frameIndex:index});
        const canvas = Object.assign(document.createElement("canvas"),{width:this.width,height:this.height});
        canvas.getContext("2d").drawImage(image,0,0);
        image.close();
        this.cache.set(index,canvas);
        if (this.cache.size>3) this.cache.delete(this.cache.keys().next().value);
      }
      return {frame:this.cache.get(index),frameNumber:index,phase:milliseconds>=this.duration && mode!=="loop" ? "done":phase};
    }

    close() {
      if (this.decoder.state !== "closed") this.decoder.close();
      this.cache.clear();
    }
  }

  window.ExpressionHistoryPlayers = {HistoryViewer, getDfmBytes};
})();
