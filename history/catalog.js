"use strict";
(() => {
  const data = window.AIRBOAT_EXPRESSIONS;
  const copy = {
    "zh-CN": {
      versions: {
        original: ["官方 EAF 原版", "原始 Espressif / VOCAT 动画库"],
        artwork: ["第一套 480 美术", "用户原创 GIF · 20 fps"],
        trials: ["彩色首轮试制", "240 px 彩色 EAF · 三种表情"],
        generated: ["首轮生成稿", "原生 GIF · 各表情的初始演绎"],
        complete: ["完整表演版", "240 px · 进入、表演、收尾"],
        optimized: ["高清分层版", "480 px · 共享图层与新轮廓"],
        contour: ["微动作版 · DeskBot", "480 px · 29 个语义入口"],
        square: ["Square Pop · Mosaico", "480 px · 软方造型 · 分支版本"],
        layered: ["圆屏 DFM1 · DeskBot", "360 px · 真实运行资源"],
        published: ["圆屏固定转场", "2026.12.09 · 发布版播放器"],
        procedural: ["DeskBot 全实时表情", "360 px · 29 个语义 · 可打断转场"]
      },
      branch: "Mosaico 分支",
      defaultLabel: "默认选择",
      selection: "加载至对照",
      available: "可预览",
      unavailable: "该版本没有此语义",
      waiting: "等待",
      joyful: "开心",
      surprised: "惊讶",
      shocked: "受惊",
      sad: "难过",
      thinking: "思考",
      idle: "待机",
      listening: "聆听",
      confused: "困惑",
      angry: "生气",
      tired: "疲惫",
      neutral: "默认",
      relaxed: "放松",
      curious: "好奇",
      caption: {
        original: "官方素材以逐帧 EAF 播放。小尺寸眼形按原播放器规则合成为双眼。",
        artwork: "第一套用户原创视觉稿，保留独立 GIF 导出的原始节奏。",
        trials: "彩色首轮仅制作待机、开心与惊讶，其他语义继续沿用官方资源。",
        generated: "首轮生成的 GIF 动作原稿，保留原始画面和帧间时长。",
        complete: "统一绿色起势，按进入 → 完整表演 → 收尾播放。",
        optimized: "将眼白、瞳孔和背景拆层，复用相同图形资源。",
        contour: "保留搞怪微动作的 480 px 母版，作为 DeskBot 圆屏 DFM1 的来源。",
        square: "为 Mosaico 的圆角矩形屏设计软方待机，沿用独立语义映射。",
        layered: "DeskBot 360 px DFM1 圆屏运行资源，含分层表情与过渡。",
        published: "首次发布的圆屏播放器与 r8 资源配对，按当时的固定转场播放。",
        procedural: "直接计算眼形、瞳孔、颜色与回弹，保持连续动作并支持快速接续。"
      },
      stats: { frames: "帧", fps: "fps", size: "显示", total: "总时长", loop: "循环" },
      error: "素材读取失败。请使用项目内的 scripts/serve.py 启动工作台。",
      loaded: "版本素材已加载",
      hold: "已暂停",
      play: "播放",
      pause: "暂停",
      phases: {entry:"进入",performance:"表演",exit:"收尾",idle:"待机",body:"表演",transition:"转场",loop:"循环",done:"完成"},
      mirrors: {device:"设备镜像",off:"关闭镜像",on:"开启镜像"},
      quickStatus: "逐次打断：开心 → 惊讶 → 思考 → 待机",
      versionsCount: "个版本"
    },
    en: {
      versions: {
        original: ["Original EAF", "Espressif / VOCAT source animations"],
        artwork: ["First 480 artwork", "User-authored GIFs · 20 fps"],
        trials: ["First color trials", "240 px color EAF · three expressions"],
        generated: ["First generated artwork", "Native GIF · initial performances"],
        complete: ["Complete performances", "240 px · entry, performance, return"],
        optimized: ["Layered 480", "480 px · shared layers and refined contours"],
        contour: ["Micro-motion · DeskBot", "480 px · 29 semantic entries"],
        square: ["Square Pop · Mosaico", "480 px · soft-square shape · branch"],
        layered: ["Round DFM1 · DeskBot", "360 px · runtime resource"],
        published: ["Fixed round-screen transitions", "2026.12.09 · published player"],
        procedural: ["DeskBot all-procedural", "360 px · 29 expressions · interruptible transitions"]
      },
      branch: "Mosaico branch",
      defaultLabel: "Default",
      selection: "Compare slot",
      available: "Preview",
      unavailable: "Semantic is not present in this edition",
      waiting: "Waiting",
      joyful: "Joy",
      surprised: "Surprise",
      shocked: "Startled",
      sad: "Sad",
      thinking: "Thinking",
      idle: "Idle",
      listening: "Listen",
      confused: "Confused",
      angry: "Angry",
      tired: "Tired",
      neutral: "Neutral",
      relaxed: "Relaxed",
      curious: "Curious",
      caption: {
        original: "Source EAFs play frame by frame. Small eye assets pair according to the original player layout.",
        artwork: "The first user-authored look, retaining the original timing from each exported GIF.",
        trials: "The first color pass covers idle, joy and surprise. Other semantics still use the source assets.",
        generated: "The first generated GIF performances, retaining original pixels and frame timing.",
        complete: "A shared green start followed by entry → full performance → return.",
        optimized: "Whites, pupils and backgrounds use separate layers with reusable artwork.",
        contour: "The 480 px micro-motion master used to derive DeskBot's round-screen DFM1 pack.",
        square: "Soft-square idle built for Mosaico's rounded rectangle display, with distinct semantic bindings.",
        layered: "DeskBot's 360 px circular DFM1 runtime pack with layered expressions and transitions.",
        published: "The first published round-screen player paired with r8 artwork and its original fixed transitions.",
        procedural: "Eyes, pupils, color and rebound are calculated continuously, with interruptible motion."
      },
      stats: { frames: "frames", fps: "fps", size: "canvas", total: "duration", loop: "loop" },
      error: "Assets could not load. Start the workbench with scripts/serve.py.",
      loaded: "Edition assets ready",
      hold: "Paused",
      play: "Play",
      pause: "Pause",
      phases: {entry:"Entry",performance:"Performance",exit:"Return",idle:"Idle",body:"Performance",transition:"Transition",loop:"Loop",done:"Complete"},
      mirrors: {device:"Device mirror",off:"Mirror off",on:"Mirror on"},
      quickStatus: "Interrupt in sequence: joy → surprise → thinking → idle",
      versionsCount: "editions"
    }
  };
  const userArt = [
    ["idle", "idle.eaf", 480, 480, 208, 20, true, [0,208]],
    ["waiting", "waiting.eaf", 480, 480, 228, 20, true, [10,218]],
    ["confused", "confused.eaf", 480, 480, 240, 20, true, [16,224]],
    ["happy", "happy.eaf", 480, 480, 240, 20, true, [16,224]],
    ["surprised", "surprised.eaf", 480, 480, 240, 20, true, [16,224]],
    ["angry", "angry.eaf", 480, 480, 240, 20, true, [16,224]],
    ["sad", "sad.eaf", 480, 480, 240, 20, true, [16,224]],
    ["bored", "bored.eaf", 480, 480, 240, 20, true, [16,224]],
    ["drowsy", "drowsy.eaf", 480, 480, 240, 20, true, [16,224]]
  ];
  const normalize = (key, profile) => {
    const asset = data.assets[profile.file];
    if (!asset) return null;
    return {key,profile,asset,kind:asset.kind || "eaf"};
  };
  window.ExpressionHistory = {
    copy,
    userArt,
    editions: [
      {id:"original", date:"SOURCE", branch:"main", group:"original", profileSet:"original", device:"square"},
      {id:"artwork", date:"ART / 480", branch:"main", group:"artwork", device:"square"},
      {id:"trials", date:"EAF / 240", branch:"main", group:"trials", profileSet:"current", device:"square"},
      {id:"generated", date:"GIF / 2026.11", branch:"main", group:"generated", device:"square"},
      {id:"complete", date:"EAF / 240", branch:"main", group:"complete", profileSet:"complete", device:"square"},
      {id:"optimized", date:"AFM / 480", branch:"main", group:"optimized", profileSet:"optimized", device:"square"},
      {id:"contour", date:"MICRO-MOTION", branch:"deskbot", group:"contour", profileSet:"contour", device:"square"},
      {id:"square", date:"SQUARE POP", branch:"mosaico", group:"square", profileSet:"square", device:"rounded"},
      {id:"published", date:"2026.12.09", branch:"deskbot", group:"published", device:"circle"},
      {id:"layered", date:"2026.12.11", branch:"deskbot", group:"layered", device:"circle"},
      {id:"procedural", date:"LIVE GEOMETRY", branch:"deskbot", group:"procedural", device:"circle"}
    ],
    semantics: ["idle","listening","happy","laughing","surprised","shocked","thinking","question","confused","look_around","sad","crying","angry","sleepy","tried","relaxed","confident","silly","funny","winking","beat_swing","loving","embarrassed","delicious","insert","look_left","look_right","eat","neutral","waiting","bored","drowsy"],
    normalize,
    getProfile(edition, key) {
      if (edition.id === "artwork") {
        const row = userArt.find(item => item[0] === key);
        if (!row) return null;
        const [semantic, file, width, height, frames, fps, loop, range] = row;
        const gif = file.replace(/\.eaf$/, semantic === "idle" ? ".gif" : `[${range[0]},${range[1]}].gif`);
        const asset = {kind:"gif",width,height,frames};
        const segments = range[0] ? {entry:[0,range[0]],performance:range,exit:[range[1],frames]} : undefined;
        return {key,semantic,asset,profile:{file,fps,loop,range,fill:true,segments},kind:"gif",
          gifPath:`/library/mosaico-eaf-480/source-gif/${gif}`};
      }
      if (edition.id === "generated") {
        if (![...Object.keys(data.complete)].includes(key)) return null;
        return {key,semantic:key,kind:"gif",asset:{width:480,height:480,kind:"gif",frames:0},profile:{fill:true,fps:0},
          gifPath:`/library/output/imagegen/airboat-expression-study-20261120/gif/${key}.gif`};
      }
      if (edition.id === "procedural") {
        const timeline = window.DeskBotProceduralFace.timeline(key);
        if (!timeline) return null;
        return {key,semantic:key,kind:"procedural",timeline,
          asset:{width:360,height:360,semantic:timeline.visual},profile:{loop:timeline.loop}};
      }
      if (["layered","published"].includes(edition.id)) {
        const actual = key;
        if (!data.contour[key]) return null;
        const layered = {width:360,height:360,fps:25,frames:0,kind:"dfm",semantic:actual};
        return {key,semantic:actual,asset:layered,profile:{fps:25,loop:actual === "idle" || actual === "listening"},kind:edition.id};
      }
      const set = data[edition.profileSet];
      if (!set) return null;
      const profile = set[key] || (["original","current"].includes(edition.profileSet) && key === "listening"
        ? {...set.neutral, overlay:"listen.eaf"} : null);
      if (!profile) return null;
      return normalize(key, profile);
    },
    label(id, language) { return copy[language].versions[id]; }
  };
})();
