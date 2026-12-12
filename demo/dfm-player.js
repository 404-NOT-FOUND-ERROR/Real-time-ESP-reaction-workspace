/* DFM1 preview: the installed binary is the only animation source. */
'use strict';
(() => {
const mix=(a,b,u)=>a+(b-a)*u,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x));
const canvas=()=>Object.assign(document.createElement('canvas'),{width:360,height:360});
function blendBackground(from, to, progress) {
  const position = clamp(progress);
  const weight = mix(position, ease(position), 1 / 3);
  return from.map((channel, index) => Math.round(mix(channel, to[index], weight)));
}
class LayeredFace {
  constructor(bytes, carryMotion = true){
    this.carryMotion = carryMotion;
    this.sampleMs = 0;
    this.velocity = Array.from({length: 4}, () => [0, 0, 0, 0]);
    this.gaze = {x: 0, y: 0, lid: 0};
    this.bytes=bytes;this.view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);this.cache=new Map();
    const v=this.view,u32=at=>v.getUint32(at,true),u16=at=>v.getUint16(at,true);
    if(new TextDecoder().decode(bytes.slice(0,4))!=='DFM1'||u16(6)!==360||u32(12)!==bytes.length)throw Error('分层资源版本不匹配');
    this.sprites=Array.from({length:u32(16)},(_,i)=>{let p=u32(20)+i*24;return{w:u16(p),h:u16(p+2),channels:bytes[p+4],rows:u32(p+8),data:u32(p+12),bytes:u32(p+16)};});
    this.clips={};this.names=[];for(let i=0;i<u32(24);i++){let p=u32(28)+i*48,name=new TextDecoder().decode(bytes.slice(p,p+32)).split('\0')[0];
      this.names.push(name);this.clips[name]={first:u32(p+32),count:u32(p+36),body:u16(p+40),loop:!!bytes[p+42],mirror:!!bytes[p+43],color:[...bytes.slice(p+44,p+47)]};}
    this.transitionMs=u16(10);this.flags=u32(48);this.keys=u32(36);this.current=this.wanted='idle';this.phase='idle';this.clock=0;this.planes=Array.from({length:4},canvas);
    this.scratch=canvas();this.eyeMask=canvas();this.output=canvas();this.pose=this.bodyPose(0);
  }
  sprite(index){
    if(this.cache.has(index))return this.cache.get(index);
    const s=this.sprites[index],pixels=new Uint8ClampedArray(s.w*s.h*4);
    for(let y=0;y<s.h;y++){let at=this.view.getUint32(s.rows+y*4,true)+s.data,end=this.view.getUint32(s.rows+(y+1)*4,true)+s.data,x=0;
      while(at<end){let token=this.bytes[at++],n,color;
        if(s.channels===1){n=(token&15)+1;if(n===16)n+=this.bytes[at++];color=[255,255,255,(token>>4)*17];}
        else{n=token;let [r,g,b,a]=this.bytes.slice(at,at+4);at+=4;color=[a?Math.round(r*255/a):0,a?Math.round(g*255/a):0,a?Math.round(b*255/a):0,a];}
        for(let j=0;j<n;j++)pixels.set(color,(y*s.w+x++)*4);
      }if(x!==s.w)throw Error('分层资源行长度不符');}
    const c=document.createElement('canvas');c.width=s.w;c.height=s.h;c.getContext('2d').putImageData(new ImageData(pixels,s.w,s.h),0,0);
    this.cache.set(index,c);if(this.cache.size>32)this.cache.delete(this.cache.keys().next().value);return c;
  }
  ref(clip,frame,layer){
    const original=clip.mirror&&layer<4?(1-Math.floor(layer/2))*2+layer%2:layer,p=this.keys+frame*100+original*20,index=this.view.getUint16(p,true);
    if(index===65535)return null;let r=[4,8,12,16].map(x=>this.view.getFloat32(p+x,true)),flip=!!this.bytes[p+2];
    if(clip.mirror){r=[360-r[2],r[1],360-r[0],r[3]];flip=!flip;}return {index,r,flip};
  }
  between(a,b,u){return{a,b,u,r:a&&b?a.r.map((v,i)=>mix(v,b.r[i],u)):(a||b)?.r};}
  bodyPose(progress){let c=this.clips[this.current],t=this.flags&2?Math.min(progress*c.body/(c.body-1),1)*(c.count-1):progress*c.count,i=Math.floor(t)%c.count,j=this.flags&2?Math.min(i+1,c.count-1):(i+1)%c.count,u=t-Math.floor(t);
    const eyes = Array.from({length: 4}, (_, layer) =>
      this.between(this.ref(c,c.first+i,layer), this.ref(c,c.first+j,layer), u));
    if (this.acceptsGaze() && (this.gaze.x || this.gaze.y || this.gaze.lid)) {
      for (let eye = 0; eye < 4; eye += 2) {
        if (!eyes[eye].r || !eyes[eye + 1].r) continue;
        const center = (eyes[eye].r[1] + eyes[eye].r[3]) / 2;
        const height = 1 - this.gaze.lid;
        for (let layer = eye; layer <= eye + 1; ++layer) {
          const [x, y, r, b] = eyes[layer].r;
          const dx = layer % 2 ? this.gaze.x : 0, dy = layer % 2 ? this.gaze.y : 0;
          eyes[layer].r = [x + dx, center + (y - center) * height + dy,
            r + dx, center + (b - center) * height + dy];
        }
      }
    }
    return {eyes, accent:[this.ref(c,c.first+i,4),this.ref(c,c.first+j,4)],au:u,color:c.color};}
  acceptsGaze() {
    return Boolean(this.flags & 1) && (this.phase === 'idle' || this.phase === 'body' && this.current === 'listening');
  }
  setGaze(gaze) {
    if (!this.acceptsGaze()) gaze = {x: 0, y: 0, lid: 0};
    if (gaze.x === this.gaze.x && gaze.y === this.gaze.y && gaze.lid === this.gaze.lid) return;
    this.gaze = gaze;
    if (this.acceptsGaze()) this.pose = this.bodyPose(this.clock / (this.clips[this.current].body * 40));
  }
  transitionPose(progress) {
    const c = this.clips[this.current];
    const remaining = 1 - progress;
    const carry = this.transitionMs * progress * remaining * remaining * remaining;
    const eyes = Array.from({length: 4}, (_, layer) => {
      const eye = Math.floor(layer / 2), pupil = layer % 2;
      const u = ease((progress - (pupil ? eye * 35 / 360 : .12 + eye * 25 / 360)) / (pupil ? .75 : .8));
      const blend = this.between(this.frozen[layer], this.ref(c, c.first, layer), u);
      const [dx, dy, dw, dh] = this.velocity[layer];
      if (!carry || !blend.a || !blend.b || !(dx || dy || dw || dh)) return blend;
      const [left, top, right, bottom] = blend.r;
      const width = Math.max(.5, Math.min(180, (right - left) * .5 + dw * carry));
      const height = Math.max(.5, Math.min(180, (bottom - top) * .5 + dh * carry));
      const x = (left + right) * .5 + dx * carry, y = (top + bottom) * .5 + dy * carry;
      blend.r = [x - width, y - height, x + width, y + height];
      return blend;
    });
    return {eyes, accent: [this.frozen[4], this.ref(c, c.first, 4)],
      au: ease((progress - .12) / .8), color: blendBackground(this.fromColor, c.color, progress)};
  }
  drawRef(ctx,ref,r,alpha){if(!ref||!alpha||!r)return;let [x,y,right,bottom]=r,w=right-x,h=bottom-y;
    ctx.save();ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    if(ref.flip){ctx.translate(x+w,y);ctx.scale(-1,1);ctx.drawImage(ref.image||this.sprite(ref.index),0,0,w,h);}
    else ctx.drawImage(ref.image||this.sprite(ref.index),x,y,w,h);ctx.restore();}
  drawBlend(ctx,blend){ctx.clearRect(0,0,360,360);ctx.globalCompositeOperation='source-over';
    this.drawRef(ctx,blend.a,blend.r,1-blend.u);ctx.globalCompositeOperation='lighter';this.drawRef(ctx,blend.b,blend.r,blend.u);ctx.globalCompositeOperation='source-over';}
  drawAccent(ctx,pose){ctx.clearRect(0,0,360,360);ctx.globalCompositeOperation='source-over';
    this.drawRef(ctx,pose.accent[0],pose.accent[0]?.r,1-pose.au);ctx.globalCompositeOperation='lighter';
    this.drawRef(ctx,pose.accent[1],pose.accent[1]?.r,pose.au);ctx.globalCompositeOperation='source-over';}
  freeze() {
    this.frozen = [];
    for (let layer = 0; layer < 5; ++layer) {
      const eye = this.pose.eyes[layer];
      const rects = layer < 4 ? [eye.r].filter(Boolean)
        : this.pose.accent.filter((ref, index) => ref && (index ? this.pose.au > 0 : this.pose.au < 1))
          .map(ref => ref.r);
      if (!rects.length) { this.frozen.push(null); continue; }
      const r = [Math.max(0, Math.floor(Math.min(...rects.map(rect => rect[0])))),
        Math.max(0, Math.floor(Math.min(...rects.map(rect => rect[1])))),
        Math.min(360, Math.ceil(Math.max(...rects.map(rect => rect[2])))),
        Math.min(360, Math.ceil(Math.max(...rects.map(rect => rect[3]))))];
      if (r[2] <= r[0] || r[3] <= r[1]) { this.frozen.push(null); continue; }
      const ctx = this.scratch.getContext('2d');
      if (layer < 4) this.drawBlend(ctx, eye);
      else this.drawAccent(ctx, this.pose);
      const image = document.createElement('canvas');
      image.width = r[2] - r[0];
      image.height = r[3] - r[1];
      image.getContext('2d').drawImage(this.scratch, r[0], r[1], image.width, image.height,
        0, 0, image.width, image.height);
      this.frozen.push({image, r, flip: false});
    }
    this.fromColor = [...this.pose.color];
  }
  discardMotionSample() {
    this.sampleMs = 0;
    if (!this.clock) this.velocity = Array.from({length: 4}, () => [0, 0, 0, 0]);
  }
  begin(target, phase) {
    if (this.sampleMs || this.clock || (this.phase !== 'entry' && this.phase !== 'exit')) {
      this.velocity = this.pose.eyes.map((eye, layer) => {
        const before = this.previousEyes?.[layer], now = eye.r;
        if (!this.sampleMs || !before || !now || before[2] <= before[0] || before[3] <= before[1] ||
            now[2] <= now[0] || now[3] <= now[1]) return [0, 0, 0, 0];
        const [left, top, right, bottom] = now.map((value, index) => (value - before[index]) / this.sampleMs);
        return [(left + right) * .5, (top + bottom) * .5, (right - left) * .5, (bottom - top) * .5]
          .map((value, index) => Math.max(index < 2 ? -.24 : -.12, Math.min(index < 2 ? .24 : .12, value)));
      });
    }
    this.sampleMs = 0;
    this.freeze();
    this.current = this.wanted = target;
    this.phase = phase;
    this.clock = 0;
    this.pose = this.transitionPose(0);
  }
  request(name,replay=true){if(!this.clips[name])throw Error('表情不存在');if(!replay&&name===this.wanted)return;
    if(name==='idle'||name==='neutral')this.cancel();else this.begin(name,'entry');}
  cancel(){if((this.phase==='idle'||this.phase==='exit')&&this.wanted==='idle')return;this.begin('idle','exit');}
  advance(ms) {
    if (ms <= 0) return;
    ms = Math.min(60000, ms);
    this.sampleMs = this.carryMotion && ms <= 120 ? ms : 0;
    this.previousEyes = this.pose.eyes.map(eye => eye.r);
    while (ms > 0) {
      const c = this.clips[this.current], transition = this.phase === 'entry' || this.phase === 'exit';
      const duration = transition ? this.transitionMs : c.body * 40;
      const step = Math.min(ms, duration - this.clock);
      this.clock += step;
      ms -= step;
      this.pose = transition ? this.transitionPose(this.clock / duration) : this.bodyPose(this.clock / duration);
      if (this.clock !== duration) break;
      this.clock = 0;
      this.discardMotionSample();
      if (this.phase === 'entry') { this.phase = 'body'; this.pose = this.bodyPose(0); }
      else if (this.phase === 'exit') { this.phase = 'idle'; this.current = 'idle'; this.pose = this.bodyPose(0); }
      else if (c.loop || this.phase === 'idle') this.pose = this.bodyPose(0);
      else { this.freeze(); this.current = 'idle'; this.phase = 'exit'; this.pose = this.transitionPose(0); }
    }
  }
  frame(){let ctx=this.output.getContext('2d');ctx.fillStyle=`rgb(${this.pose.color})`;ctx.fillRect(0,0,360,360);
    let sc=this.scratch.getContext('2d');this.drawAccent(sc,this.pose);ctx.drawImage(this.scratch,0,0);
    for(let l=0;l<4;l++){this.drawBlend(sc,this.pose.eyes[l]);sc.globalCompositeOperation='source-in';sc.fillStyle=l%2?'#000':'#fff';sc.fillRect(0,0,360,360);if(this.flags&1){if(l%2){sc.globalCompositeOperation='destination-in';sc.drawImage(this.eyeMask,0,0);}else{let m=this.eyeMask.getContext('2d');m.clearRect(0,0,360,360);m.drawImage(this.scratch,0,0);}}sc.globalCompositeOperation='source-over';ctx.drawImage(this.scratch,0,0);}
    let im=ctx.getImageData(0,0,360,360),p=im.data;for(let i=0;i<p.length;i+=4){p[i]=(p[i]>>3)*255/31;p[i+1]=(p[i+1]>>2)*255/63;p[i+2]=(p[i+2]>>3)*255/31;}ctx.putImageData(im,0,0);return this.output;}
}
window.DeskBotLayeredFace=LayeredFace;
})();
