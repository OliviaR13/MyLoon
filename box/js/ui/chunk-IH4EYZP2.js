/* liquid-glass (MIT) https://github.com/bilalgursen/liquid-glass — 由 ui/build.sh 生成，勿手改 */
function Ne(m,a,{omega:M,zeta:U},Q){let N=m.x-a;if(U>.9995){let K=m.v+M*N,le=Math.exp(-M*Q);m.x=a+(N+K*Q)*le,m.v=(m.v-M*K*Q)*le}else{let K=M*Math.sqrt(1-U*U),le=(m.v+U*M*N)/K,H=Math.exp(-U*M*Q),ge=Math.cos(K*Q),Pe=Math.sin(K*Q),Se=(N*ge+le*Pe)*H;m.x=a+Se,m.v=H*K*(le*ge-N*Pe)-U*M*Se}let Me=Math.max(1,Math.abs(a)),ie=Math.abs(m.x-a)<5e-4*Me&&Math.abs(m.v)<.005*Me;return ie&&(m.x=a,m.v=0),!ie}var Ae={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},v={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1},gt={...Ae,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},qt={...Ae,stack:3.5,hold:.5},Fo={...gt,stack:qt.stack,hold:qt.hold},z={on:!0,strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42},No={press:{omega:16,zeta:.6},hoverX:{omega:17,zeta:.42},hoverY:{omega:12,zeta:.34},dropletOut:{omega:5,zeta:.72},dropletIn:{omega:13,zeta:.7},budBody:{omega:9,zeta:.6},budOut:{omega:10.8,zeta:.75},budIn:{omega:31.46,zeta:1},slide:{omega:14,zeta:.75},drag:{omega:40,zeta:.999}},E={on:!0,smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},te={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function Eo(m){return te.on?Math.min(Math.max(te.reach*m,te.reachMin),Math.max(te.reachMin,te.reachMax)):0}var Ao={wait:.117,lead:.05,stagger:.02,from:.5,seed:.35,grown:.55,grownStep:.05,overshoot:.06,softness:.26},pt=new WeakSet,Go={stretch:{open:2.12,close:1.12},morph:{open:3.4,close:2.08},menu:{open:.4,close:.27}},ko="default",$t=new Set;function Po(m){return $t.add(m),()=>void $t.delete(m)}var Do=m=>m??ko,zo=`[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}
[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}`;function jt(m,a,M=.55){return a>0?Math.sign(m)*a*(1-1/(Math.abs(m)*M/a+1)):0}var Uo={weight:6,openSpeed:11,openDamping:1,closeSpeed:26,detachAt:.1,snapSpeed:5.6,neckSoftness:50,neckPull:11,kick:6,recoilSpeed:4,recoilDamping:1,triggerJolt:0,panelJolt:0,triggerSag:6,itemsAt:.85,itemsGap:.06,itemsFade:.22,smallNeckSoftness:14,smallEdgeFade:1,smallEdgeReach:.5,smallNeck:.6,smallNeckWide:1.2},Oo={openSpeed:30,openDamping:1,crossSpeed:16,crossDamping:.58,pinch:0,calmSpeed:12,closePace:1.7,labelOut:.02,contentFade:.75,labelBlur:0,contentBlur:5.5,zoom:1,gooey:0,softness:40,seed:1,cornersFrom:.3,weight:8,kick:8,swingSpeed:17.5,swingDamping:.6,throw:80,openDelay:.1,drop:60,dropDelay:.2,dropSpeed:9,dropDamping:1,closeDelay:0,closeSoft:1,closeSpeed:14,closeFade:.12,closeGlowReach:1,closeKick:1,frostFrom:0,frostTo:.05},Xo={open:.94,openBounce:.18,close:.56,closeBounce:.1,lead:1.6,follow:1.4,round:.34,roundFrom:.35,roundUntil:.8,labelFrom:.02,labelTo:.3,labelBlur:3,contentFrom:.4,contentTo:.9,closeFade:.12,contentBlur:6,frostFrom:0,frostTo:.3},Ge=(m,a,M)=>m+(a-m)*M,x=(m,a=0,M=1)=>Math.max(a,Math.min(M,m)),Je=(m,a,M)=>{let U=x((M-m)/(a-m));return U*U*(3-2*U)},_o=(m,a,M)=>[Ge(m[0],a[0],M),Ge(m[1],a[1],M),Ge(m[2],a[2],M)],Io=m=>`rgb(${Math.round(m[0]*255)} ${Math.round(m[1]*255)} ${Math.round(m[2]*255)})`,To=m=>!!m&&m!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(m)&&!/\/\s*0\)$/.test(m);function Wo(m){for(let a=m;a;a=a.parentElement){let M=getComputedStyle(a).backgroundColor;if(To(M))return M}return getComputedStyle(document.documentElement).colorScheme.includes("dark")?"black":"white"}var Bo=120,Kt=["uDrops[0]","uDrops[1]","uDrops[2]","uDrops[3]"],Ro=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,Lo=`#version 300 es
precision highp float;
uniform vec2 uSize, uCenter, uHalf, uLightDir;
uniform float uUnit, uDevicePx, uRadius, uBevel, uBodyX, uBand, uFieldRadius;
// The body's four corners, where they differ (GlassLens.corners): top left, top right, bottom
// right, bottom left. uCorners is their radius, uFieldCorners the radius the bend follows at each
// (as uRadius and uFieldRadius, which all four equal on every other glass).
uniform vec4 uCorners, uFieldCorners;
uniform vec3 uDrop;
// More droplets (GlassLens.droplets), four at most: centre, radius, bridge softness.
uniform vec4 uDrops[4];
uniform float uDropCount;
uniform vec4 uBlob;
uniform vec2 uBlobShape, uBlobNeck, uBlobFade;
uniform float uRim, uCaustic, uInner, uTopRefl, uTopBase, uRimWidth, uFresnel;
uniform float uShadow, uShadowSoft, uShadowOffset, uShadowFlush;
uniform float uLightMix, uEdgeClear;
uniform vec3 uSurface, uColor, uBorder;
uniform float uBorderWidth, uBorderAlpha;
// An outline (GlassLens.outline): its colour and opacity, and its width.
uniform vec4 uOutline;
uniform float uOutlineWidth;
uniform sampler2D uBack, uFront;
uniform float uTextured, uRefract, uMag, uDisp, uBlurCenter, uBlurEdge, uBlurShift, uFrost, uFrostBlur, uFrostMix;
uniform float uFrostEdge, uSaturation, uBendCurve, uEdgeBand;
uniform vec2 uRadial;
uniform vec4 uBezel;
uniform float uBezelShine;
uniform vec4 uGlow;
uniform vec2 uGlowHalo;
uniform float uGlowBlob;
uniform vec4 uLight;
uniform vec4 uBlobMat;
uniform vec4 uBlobLine;
uniform vec4 uBlobLook;
// The frost of large glass, worked out beforehand at a fraction of the size (FROST_PASS in the
// engine). uFrostPass.x: 0 = no such picture, the frost is worked out here as ever; 1 = this draw
// is that picture; 2 = this draw reads it. Then how many pixels one of its texels covers each
// way, and 1 / (that x the picture's size), to find a pixel in it.
uniform sampler2D uFrostPic;
uniform vec4 uFrostPass;
// How many halvings smaller the picture of the page was painted (BACK_SKIP in the engine): its
// mip levels are read that many lower.
uniform float uBackSkip;
uniform float uCssPx;
uniform sampler2D uAround;
uniform vec4 uAroundBox;
uniform float uAroundScale, uReach;
uniform vec4 uMirror, uSeen;
uniform vec2 uBounce;
uniform float uFall, uSoft;
uniform vec2 uUnder;
// The glass this one melts into (COHESION), up to four, in this glass's design units. uNear: centre
// (from the lens centre) and half size. uNearShape: corner radius, the radius its bend follows (as
// uFieldRadius), the bridge's softness, bevel. What the two share across the bridge: uNearTint
// (tint colour and how much of it covers clear glass, or the colour of tinted glass), uNearLine
// (rim line colour and opacity), uNearLook (bend, 1 = clear, rim line width, cursor light angle),
// uNearShade (shadow, its softness and offset, its design unit in this glass's), uNearMirror (as
// uMirror.z, uReach and uSoft, and how much it mirrors, \xD7 this glass's) and the light of a press,
// uNearGlow and uNearLight (as uGlow and uLight).
// uNearPair: 1 = that glass's canvas lies over this one's; how joined the two are (0 = apart, 1 =
// the bridge between them has some body: the light of a press on either fills both).
uniform float uNearCount;
uniform vec4 uNear[4], uNearShape[4], uNearTint[4], uNearLine[4], uNearLook[4], uNearShade[4], uNearMirror[4], uNearGlow[4], uNearLight[4];
uniform vec2 uNearPair[4];
// How far the light of a press runs into the glass it reaches before it has faded (\xD7 its half height).
uniform float uNearFade;
out vec4 outColor;

// design units -> texture uv (textures are uploaded flipped: top row at v = 1)
vec2 toUv(vec2 d) {
  vec2 q = d * uUnit;
  return clamp(vec2(q.x / uSize.x, 1.0 - q.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 st, float lod) {
  vec4 c = textureLod(uBack, st, max(lod - uBackSkip, 0.0));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// What surrounds the glass (GlassLens.reflection), at a point of the canvas in design units and
// blurred over spread. Where the picture is empty, or there is none, it is the surface colour.
vec3 around(vec2 d, float spread) {
  vec2 st = clamp((d - uAroundBox.xy) / uAroundBox.zw, vec2(0.002), vec2(0.998));
  vec4 c = textureLod(uAround, vec2(st.x, 1.0 - st.y), log2(max(spread * uAroundScale, 1.0)));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// Frosted glass: the backdrop under a gaussian blur of deviation sigma (design units),
// gathered from 32 taps on a golden-angle spiral out to 2.5 deviations. Each tap reads a
// mip about as wide as the gap between taps, so the frost stays smooth while the backdrop moves.
vec3 frosted(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod) * w;
    total += w;
  }
  return sum / total;
}
// The sharp bend: the backdrop at p pushed by bend, its colours split slightly.
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(
    backdrop(toUv(p + bend * (1.0 + split)), lod).r,
    backdrop(toUv(p + bend), lod).g,
    backdrop(toUv(p + bend * (1.0 - split)), lod).b);
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// The body: a rounded box with a radius of its own in each corner. (The four distances agree
// where the quadrants meet: away from a corner, a rounded box does not depend on its radius.)
float bodyRect(vec2 p, vec4 r) {
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
float melt(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}
// The glass shape: a pill body, smoothly unioned with a separating droplet.
float bodyShape(vec2 p) {
  float body = bodyRect(p - vec2(uBodyX, 0.0), uCorners);
  if (uDrop.y > 0.0) {
    float d = length(p - vec2(uDrop.x, 0.0)) - uDrop.y;
    float k = max(uDrop.z, 1e-3);
    float h = clamp(0.5 + 0.5 * (d - body) / k, 0.0, 1.0);
    body = mix(d, body, h) - k * h * (1.0 - h);
  }
  // A row of droplets: each melts into the body and the droplets before it, so they leave as a chain.
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uDropCount) break;
    body = melt(length(p - uDrops[i].xy) - uDrops[i].z, body, max(uDrops[i].w, 1e-3));
  }
  return body;
}
// ...and with the optional second box (uBlobShape.y = its bridge softness, 0 = none).
float blobSoft(vec2 p) {
  float k = uBlobShape.y;
  if (uBlobNeck.y > 0.0) {
    float n = (p.x - uBlobNeck.x) / uBlobNeck.y;
    // A peaked falloff: as the softness drops, the bridge thins into a thread before it breaks.
    k *= exp(0.2 - sqrt(n * n + 0.04));
  }
  // On a small body the bridge belongs to the side that faces the second box: towards the far
  // edge the softness fades out (uBlobFade: how much, and how far in), or it raises a ridge there.
  if (uBlobFade.x > 0.0) {
    float back = smoothstep(-uHalf.y, -uHalf.y + 2.0 * uHalf.y * max(uBlobFade.y, 0.01), p.y * sign(uBlob.y));
    k *= mix(1.0, back, uBlobFade.x);
  }
  return max(k, 1e-3);
}
// The glass's own shape: the body, its droplet and its blob.
float selfShape(vec2 p) {
  float s = bodyShape(p);
  if (uBlobShape.y <= 0.0) return s;
  return melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), s, blobSoft(p));
}
// A glass this one melts into (COHESION): a rounded box.
float nearBox(int i, vec2 p) {
  return roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].x);
}
// The shape: its own, melted into every glass within reach.
float shape(vec2 p) {
  float s = selfShape(p);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    s = melt(nearBox(i, p), s, max(uNearShape[i].z, 1e-3));
  }
  return s;
}
// What casts the drop shadow: the body alone once a blob has a glass of its own.
float caster(vec2 p) {
  return uBlobShape.y > 0.0 && uBlobLine.z > 0.5 ? bodyShape(p) : shape(p);
}
// The body with corners at least as round as the bend is deep (see uBand in main).
float field(vec2 p) {
  float f = bodyRect(p - vec2(uBodyX, 0.0), uFieldCorners);
  if (uBlobShape.y > 0.0) f = melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), f, blobSoft(p));
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    f = melt(roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].y), f, max(uNearShape[i].z, 1e-3));
  }
  return f;
}
// The reference darkens linear colour; on sRGB values the same factor is k^(1/2.2).
float dim(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
vec3 dim(vec3 k) { return pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2)); }
float height(vec2 p, float bevel) {
  float t = pow(clamp(-shape(p) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
// Radial bend (the SVG card's): towards the centre, strongest at the rim, fading over the
// half size. uRadial is the full bend per axis (design units); uEdgeBand / 0.35 = bendDepth.
float radialRatio(float d) {
  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);
}
// d = shape(q): the caller has it already.
vec2 radialBend(vec2 q, float d) {
  vec2 c = q - vec2(uBodyX, 0.0);
  float k = pow(radialRatio(d), uBendCurve) * smoothstep(1.5 * uCssPx, -0.5 * uCssPx, d);
  return -c / max(length(c), 1e-4) * k * uRadial;
}
// Frost after the bend: every tap is bent on its own, and taps outside the glass are left
// out (the SVG filter saw nothing beyond the card), so the rim keeps its colour.
vec3 frostedRadial(vec2 q, float dq, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    vec2 t = q + r * vec2(cos(a), sin(a));
    // One shape per tap: it masks the tap and bends it.
    float dt = shape(t);
    float w = exp(-0.5 * r * r / (sigma * sigma)) * step(dt, 0.0);
    sum += backdrop(toUv(uCenter + t + radialBend(t, dt)), lod) * w;
    total += w;
  }
  return total > 1e-4 ? sum / total : backdrop(toUv(uCenter + q + radialBend(q, dq)), lod);
}
// How much of the frost this deep in the glass is read from the picture (0 = worked out here).
// Within four of the picture's texels of the rim it is worked out in full: it changes too fast
// there for a smaller picture. The picture fades in over the inner half of that band.
float frostDeep(float d) {
  if (uFrostPass.x < 1.5) return 0.0;
  float band = 4.0 * uFrostPass.y * uDevicePx;
  return 1.0 - smoothstep(-band, -0.5 * band, d);
}
vec3 frostPicture() {
  return texture(uFrostPic, gl_FragCoord.xy * uFrostPass.zw).rgb;
}

void main() {
  // The frost's own pass draws one texel for every uFrostPass.y pixels each way, and a little
  // past the rim, so that a pixel on the rim finds its neighbours in the picture.
  bool pre = uFrostPass.x > 0.5 && uFrostPass.x < 1.5;
  vec2 fc = pre ? gl_FragCoord.xy * uFrostPass.y : gl_FragCoord.xy;
  float frostReach = pre ? 1.0 + 2.0 * uFrostPass.y * uDevicePx : 1.0;
  vec2 px = vec2(fc.x, uSize.y - fc.y);
  vec2 local = px / uUnit - uCenter;
  float dist = shape(local);

  // Melted into other glass (COHESION), both canvases draw one body: each its own side of the line
  // where the two glasses are as near (side: how much nearer the nearest neighbour is here). What
  // the look depends on is shared across the bridge: a neighbour takes r / (1 + \u03A3 r) of it, none
  // deep in this glass, half on that line, all of it deep in its own glass. Both canvases work out
  // the same values on the line, so it does not show. Without neighbours, each is this glass's own.
  float side = -1.0;
  float share = 1.0;
  float mine = dist;
  float nearTotal = 1.0;
  float nearT[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float nearD[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float scale = 1.0;
  float bevel = uBevel;
  float refract = uRefract;
  float blurShift = uBlurShift;
  float shadowAmount = uShadow;
  float shadowSoft = uShadowSoft;
  float shadowOffset = uShadowOffset;
  float ny = local.y / uHalf.y;
  float nx = (local.x - uBodyX) / uHalf.x;
  float ly = local.y;
  vec2 lightDir = uLightDir;
  vec3 lineColor = uBorder;
  float lineAlpha = step(1e-4, uBorderWidth) * uBorderAlpha;
  float lineWidth = uBorderWidth;
  vec3 mirrorShape = vec3(uMirror.z, uReach, uSoft);
  float glowNear = 0.0;
  float lightNear = 0.0;
  float ownLight = 1.0;
  if (uNearCount > 0.0) {
    mine = selfShape(local);
    float nearest = 1e9;
    float sumScale = 1.0;
    float sumBevel = uBevel;
    float sumRefract = uRefract;
    vec3 sumShadow = vec3(uShadow, uShadowSoft, uShadowOffset);
    vec3 sumPlace = vec3(ny, nx, ly);
    vec2 sumDir = uLightDir;
    vec3 sumLine = uBorder * lineAlpha;
    float sumAlpha = lineAlpha;
    float sumWidth = uBorderWidth * lineAlpha;
    vec3 sumMirror = mirrorShape;
    float apartAll = 0.0;
    float glowJoined = 0.0;
    float lightJoined = 0.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float d = nearBox(i, local);
      nearD[i] = d;
      nearest = min(nearest, d);
      // How far this point has gone over to the neighbour: 0 to 1 across the bridge's softness.
      float t = clamp(0.5 + (mine - d) / max(uNearShape[i].z, 1e-3), 0.0, 1.0);
      nearT[i] = t;
      float r = t / max(1.0 - t, 1e-4);
      nearTotal += r;
      vec4 n = uNear[i];
      sumScale += r * uNearShade[i].w;
      sumBevel += r * uNearShape[i].w;
      sumRefract += r * uNearLook[i].x;
      sumShadow += r * uNearShade[i].xyz;
      sumPlace += r * vec3((local.y - n.y) / n.w, (local.x - n.x) / n.z, local.y - n.y);
      sumDir += r * vec2(cos(uNearLook[i].w), sin(uNearLook[i].w));
      float a = uNearLine[i].w;
      sumLine += r * a * uNearLine[i].rgb;
      sumAlpha += r * a;
      sumWidth += r * a * uNearLook[i].z;
      sumMirror += r * uNearMirror[i].xyz;
      // The light of a press on either glass: shared like the rest while they are apart, and all of
      // it everywhere once they are joined, so it runs on through the whole body.
      // ...fading as it goes deeper into this glass from the line between them, as a reflection would.
      float join = uNearPair[i].y * exp(-max(d - mine, 0.0) / max(uHalf.y * uNearFade, 0.5));
      float apart = r * (1.0 - join);
      apartAll += apart;
      vec2 gd = (local - uNearGlow[i].xy) / max(uNearGlow[i].z, 1.0);
      float glow = uNearGlow[i].w * exp(-dot(gd, gd));
      float light = uNearLight[i].w * max(1.0 - length(local - uNearLight[i].xy) / max(uNearLight[i].z, 1e-3), 0.0);
      glowNear += apart * glow;
      lightNear += apart * light;
      glowJoined += join * glow;
      lightJoined += join * light;
    }
    side = mine - nearest;
    share = clamp(0.5 - side / (4.0 * uDevicePx), 0.0, 1.0);
    // Lengths built into the look (in design units) follow the shared design unit.
    scale = sumScale / nearTotal;
    bevel = sumBevel / nearTotal;
    refract = sumRefract / nearTotal;
    blurShift = uBlurShift + log2(max(scale, 1e-3));
    shadowAmount = sumShadow.x / nearTotal;
    shadowSoft = sumShadow.y / nearTotal;
    shadowOffset = sumShadow.z / nearTotal;
    ny = sumPlace.x / nearTotal;
    nx = sumPlace.y / nearTotal;
    ly = sumPlace.z / nearTotal;
    if (dot(sumDir, sumDir) > 1e-6) lightDir = normalize(sumDir);
    lineAlpha = sumAlpha / nearTotal;
    if (sumAlpha > 1e-4) {
      lineColor = sumLine / sumAlpha;
      lineWidth = sumWidth / sumAlpha;
    }
    mirrorShape = sumMirror / nearTotal;
    glowNear = glowNear / nearTotal + glowJoined;
    lightNear = lightNear / nearTotal + lightJoined;
    ownLight = 1.0 - apartAll / nearTotal;
  }

  // Drop shadow: tight + ambient, kept near the glass, faded before the canvas edge.
  float vFade = smoothstep(-0.1, 0.9, ny) * 0.92 + 0.08;
  // (uShadowFlush: the shadow is whole from the edge on, with no lighter band between it and the glass.)
  float outside = mix(smoothstep(-4.0 * scale, 14.0 * scale, dist), 1.0, uShadowFlush);
  float near = 1.0 - smoothstep(-6.0 * scale, shadowSoft, caster(local - vec2(0.0, shadowOffset)));
  float far = 1.0 - smoothstep(-10.0 * scale, shadowSoft * 1.5, caster(local - vec2(0.0, shadowOffset * 1.6)));
  float border = min(min(px.x, px.y), min(uSize.x - px.x, uSize.y - px.y));
  float sh = clamp((near + far) * shadowAmount * vFade * outside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, 1.0 - dim(1.0 - sh));

  // Glow (see below): its strength here. It stays inside the glass unless a halo is asked for
  // (uGlowHalo: 1 = around the body, 2 = around the blob; and how much).
  float glowAt = 0.0;
  if (uGlow.w > 0.0) {
    vec2 gd = (local - uGlow.xy) / max(uGlow.z, 1.0);
    glowAt = uGlow.w * exp(-dot(gd, gd));
    if (uGlowHalo.x > 0.5) {
      // Past that edge it brightens the page the same way: the page's own colour at its
      // brightest, laid over just thick enough to lift the surface colour to L^(1 / (1 + halo)).
      float edgeDist = uGlowHalo.x > 1.5 ? roundRect(local - uBlob.xy, uBlob.zw, uBlobShape.x) : bodyRect(local - vec2(uBodyX, 0.0), uCorners);
      float halo = glowAt * uGlowHalo.y * exp(-max(edgeDist, 0.0) / 28.0) * smoothstep(0.0, 14.0, border);
      float pageL = max(dot(uSurface, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
      float pageMax = max(max(uSurface.r, uSurface.g), uSurface.b);
      float cover = clamp((pow(pageL, 1.0 / (1.0 + halo)) / pageL - 1.0) * pageMax / max(1.0 - pageMax, 1e-3), 0.0, 1.0);
      outsideCol = vec4(uSurface / max(pageMax, 1e-3) * cover, cover + outsideCol.a * (1.0 - cover));
    }
  }

  // Outside the glass the shadow (and the halo) is the whole pixel: about half of every canvas
  // stops here, before the bevel, the bend and the light are worked out.
  float aa = max(fwidth(dist), 1e-4);
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  // Past the line, the neighbour's own canvas draws the body: here only this glass's share of the
  // shadow the two cast together. Along the line the two canvases cross-fade over a few px: the
  // one beneath draws its glass a little past the line, and the one above fades in over it, so
  // what little the two pictures differ by (each blurs its own picture of the page) does not show
  // as a line. cover: how much of the glass this canvas draws here.
  float cover = 1.0;
  if (uNearCount > 0.0) {
    outsideCol *= share;
    float fade = 4.0 * uCssPx;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float s = mine - nearD[i];
      if (uNearPair[i].x > 0.5) cover *= step(s, fade + 2.0 * uDevicePx);
      else cover *= smoothstep(fade, -fade, s);
    }
    if (cover <= 0.0 && !pre) {
      outColor = outsideCol * (1.0 - mask);
      return;
    }
  }
  if (mask <= 0.0 && !pre) {
    outColor = outsideCol;
    return;
  }

  // The lighting belongs to the body. A melted blob takes none of it (no reflection, inner
  // shading, rim light or caustic): its face stays flat, and the light fades out where it begins.
  float lit = 1.0;
  if (uBlobShape.y > 0.0) lit = 1.0 - smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners));
  // A blob with a glass of its own: its tint, frost and bend take over where the light leaves.
  float own = (1.0 - lit) * uBlobLine.z;
  float frostCover = mix(uFrost, uBlobMat.x, own);
  float frostBlur = mix(uFrostBlur, uBlobMat.y, own);
  float bendCurve = mix(uBendCurve, uBlobMat.z, own);
  float edgeBand = mix(uEdgeBand, uBlobMat.w, own);

  // Surface normal from the bevel height field.
  float e = 1.25 * scale;
  float h = height(local, bevel);
  vec2 grad = vec2(height(local + vec2(e, 0.0), bevel) - h, height(local + vec2(0.0, e), bevel) - h) / e;
  vec3 normal = normalize(vec3(-grad * 42.0 * scale, 1.0));
  float depth = clamp(1.0 - h, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, bevel * edgeBand, -dist);
  vec2 dir = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);

  vec3 glass;
  if (uTextured > 0.5 && uBezel.x > 0.0) {
    // Bezel bend (Glisse's optics, MIT). uBezel: the bevel's width, the pull at the very edge
    // (design units), the zoom, and how far apart the colours are read along the pull.
    // The way in from the rim turns smoothly round each corner: that of a shape whose corners
    // are at least as round as the bevel is wide (the field; see uFieldRadius).
    float fd = field(local);
    vec2 way = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
    float x = clamp(-dist / uBezel.x, 0.0, 1.0);
    float pull = uBezel.y * (1.0 - sqrt((2.0 - x) * x));
    vec2 middle = uCenter + vec2(uBodyX, 0.0);
    vec2 base = middle + (local - vec2(uBodyX, 0.0)) / uBezel.z - way * pull;
    vec2 spread = way * pull * uBezel.w;
    // (Read apart by under a fifth of a device px, the colours are one reading.)
    bool split = dot(spread, spread) * uUnit * uUnit >= 0.04;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted: each colour gathers its own patch, where the weight of its readings lies.
      // (Deep in large glass it is read from the frost's own picture, as on every other bend.)
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) {
        vec3 here = split
          ? vec3(frosted(base + spread * 0.7778, frostBlur).r, frosted(base, frostBlur).g, frosted(base - spread * 0.7778, frostBlur).b)
          : frosted(base, frostBlur);
        frost = mix(here, frost, deep);
      }
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = frost;
    } else if (split) {
      // Seven readings along the bend: red weighted to the far end, blue to the near, green
      // between, each as soft as the readings are apart, so the colours run into each other.
      float wide = max(log2(max(length(spread) * uUnit / 3.0, 1.0)), 0.0);
      vec3 a = backdrop(toUv(base + spread), wide);
      vec3 b = backdrop(toUv(base + spread * 0.6667), wide);
      vec3 c = backdrop(toUv(base + spread * 0.3333), wide);
      vec3 d = backdrop(toUv(base), wide);
      vec3 f = backdrop(toUv(base - spread * 0.3333), wide);
      vec3 g = backdrop(toUv(base - spread * 0.6667), wide);
      vec3 k = backdrop(toUv(base - spread), wide);
      glass = vec3(
        (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
        (b.g * 0.3333 + c.g * 0.6667 + d.g + f.g * 0.6667 + g.g * 0.3333) / 3.0,
        (f.b * 0.3333 + g.b * 0.6667 + k.b) * 0.5);
    } else {
      glass = backdrop(toUv(base), 0.0);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5 && (uRadial.x > 0.0 || uRadial.y > 0.0)) {
    // Radial bend, then frost: the old SVG card's rim.
    float ratio = radialRatio(dist);
    float sharpLod = max(uBlurShift, 0.0);
    if (uFrostBlur > 0.0 && dist < frostReach) {
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frostedRadial(local, dist, uFrostBlur * mix(1.0, uFrostEdge, pow(ratio, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod), frost, uFrostMix) : frost;
    } else {
      glass = bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5) {
    // Refraction: magnify the middle, bend inwards at the rim, split colours slightly.
    // A lens with square corners (uBand > 0) bends deeper than its corner radius. The
    // bend then follows a shape whose corners are at least that round: on the real
    // shape its direction would break along the diagonals. Mask and light keep the real shape.
    float bendEdge = edge;
    vec2 bendDir = dir;
    if (uBand > 0.0) {
      float fd = field(local);
      bendDir = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
      bendEdge = 1.0 - smoothstep(0.0, uBand, -fd);
    }
    vec2 magnified = local / (uMag * h + 1.0);
    vec2 bend = -bendDir * refract * pow(bendEdge, bendCurve);
    float split = uDisp * 0.35 * (1.0 - own);
    float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.3)) + blurShift, 0.0);
    vec2 at = uCenter + magnified;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted (inside the glass only: outside, nothing of it shows). The frost hides the
      // colour split, so one bent point is enough; uFrostMix lets the sharp bend show through.
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frosted(at + bend, frostBlur * mix(1.0, uFrostEdge, pow(bendEdge, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(at, bend, split, lod), frost, uFrostMix) : frost;
    } else {
      glass = bent(at, bend, split, lod);
    }
    // Vibrancy: what shows through, more (or less) saturated; a blob's own glass has its own.
    float vivid = mix(uSaturation, uBlobLook.w, own);
    if (vivid != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, vivid), 0.0);
  } else {
    // Tinted glass: its own colour in the middle, thinning towards the rim.
    glass = mix(uSurface, uColor, 1.0 - edge * uEdgeClear);
  }

  // (The frost's own pass ends here: where there is no frost, its picture is empty.)
  if (pre) {
    outColor = vec4(0.0);
    return;
  }

  // Top reflection.
  float top = ((1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * uTopRefl * 0.6 + uTopBase) * lit;
  vec3 topDim = dim(1.0 - vec3(1.0, 1.0, 0.72) * top);
  glass *= topDim;
  vec3 seenThrough = glass;

  // Frosted resting state: a still lens is the flat highlight colour.
  glass = mix(glass, mix(uColor, uBlobLook.rgb, own), frostCover * step(0.5, uTextured));
  // Melted into a neighbour (COHESION), the glass turns into that one's tint or colour across the
  // bridge. Clear glass beside tinted turns all the way by the line, for the tinted side cannot
  // draw what lies behind: that one keeps its own look, and the clear side meets it there.
  float mirrorShare = 1.0;
  if (uNearCount > 0.0) {
    vec3 sumLook = glass;
    float sumW = 1.0;
    float sumMirrors = 1.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      bool clearNear = uNearLook[i].y > 0.5;
      float t = clearNear == (uTextured > 0.5) ? nearT[i] : (clearNear ? 0.0 : min(1.0, 2.0 * nearT[i]));
      float w = t / max(1.0 - t, 1e-4);
      vec3 look = clearNear ? mix(seenThrough, uNearTint[i].rgb, uNearTint[i].a) : mix(uSurface, uNearTint[i].rgb, 1.0 - edge * uEdgeClear) * topDim;
      sumLook += w * look;
      sumW += w;
      sumMirrors += w * uNearMirror[i].w;
    }
    glass = sumLook / sumW;
    // What it mirrors is shared the same way: towards tinted glass, which mirrors nothing, it fades
    // out. Each canvas mirrors its own picture of the surroundings, so the mirror fades out across
    // the bridge too, to nothing on the line: the middle of one body mirrors nothing anyway.
    mirrorShare = sumMirrors / sumW;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      mirrorShare *= 1.0 - 4.0 * nearT[i] * (1.0 - nearT[i]);
    }
  }

  // Inner shading: just inside the rim, a wide band on the left, a deep ring.
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float inner = uInner * lit;
  float innerBand = smoothstep(bevel * -0.19, bevel * -0.024, dist);
  glass *= dim(1.0 - innerBand * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  float deepBand = smoothstep(bevel * -0.73, bevel * -0.13, dist);
  glass *= dim(1.0 - deepBand * left * inner * 2.0);
  float hx = (dist + bevel * 0.45) / (bevel * 0.26);
  float ring = exp(-hx * hx);
  glass *= dim(1.0 - ring * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);

  // Rim light + fresnel; leans a little towards the cursor when there is one.
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  float rimW = max(uDevicePx * 1.1, scale) * uRimWidth;
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(dist + rimW * 1.8));
  float fall = exp(-(ly / (30.0 * scale)) * (ly / (30.0 * scale)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  float lightCos = dot(dir, lightDir);
  float facing = clamp(lightCos, 0.0, 1.0);
  float away = clamp(-lightCos, 0.0, 1.0);
  float aimed = facing * facing * 0.9 + away * away * 0.55;
  float lean = uLightMix * 0.4;
  float rimDir = mix(studio, aimed, lean);
  float front = mix(right, facing, lean);
  float back = mix(left, away, lean);
  // What this point of the glass mirrors. The bevel is a curved mirror: its very edge looks far
  // out, the way the rim faces there, and the look shortens with depth, down to nothing at the
  // band's inner end (uMirror.z). So a neighbour's picture is squeezed into the rim, deepest
  // where it is nearest and thinner as the rim turns away from it: a crescent on a round glass,
  // on a pill a band that tapers round the ends. Each point gathers a soft patch of the
  // surroundings (uSoft wide) at three places along its look, so the picture has no hard edge.
  // What the glass lies on is gathered the same way on the rim's inner side, as far in as the
  // look goes out (no further than the glass's shorter half): the mirror shows what differs from
  // that, so a picture the glass lies on is not taken for a neighbour. It counts once it differs
  // from the page's surface by more than a neighbour's colour can reach in through those soft
  // patches (uUnder: from where, and where in full): on a plain page it is the surface itself.
  float into = clamp(-dist / mirrorShape.x, 0.0, 1.0);
  float look = mirrorShape.y * (1.0 - into);
  vec2 rimAt = uCenter + local - dir * dist;
  vec2 across = vec2(-dir.y, dir.x) * mirrorShape.z * 0.7;
  bool mirrors = uMirror.x + uMirror.y > 0.0 && into < 1.0;
  float inside = min(uHalf.x, uHalf.y);
  vec3 seen = vec3(0.0);
  vec3 under = mirrors ? vec3(0.0) : uSurface;
  for (int i = 0; i < 3; i++) {
    float ahead = look * (0.4 + 0.3 * float(i));
    vec2 at = rimAt + dir * ahead;
    seen += (around(at, mirrorShape.z) * 0.4 + around(at + across, mirrorShape.z) * 0.3 + around(at - across, mirrorShape.z) * 0.3) * uSeen[i];
    if (mirrors) {
      vec2 below = rimAt - dir * min(ahead, inside);
      under += (around(below, mirrorShape.z) * 0.4 + around(below + across, mirrorShape.z) * 0.3 + around(below - across, mirrorShape.z) * 0.3) * uSeen[i];
    }
  }
  vec3 lies = abs(under - uSurface);
  under = mix(uSurface, under, smoothstep(uUnder.x, uUnder.y, max(max(lies.r, lies.g), lies.b)));
  // The light is white where it lands; the far side and the bottom are lit by what bounces back
  // from the surroundings, and take their colour (white from anything dark or grey).
  float seenMax = max(max(seen.r, seen.g), seen.b);
  vec3 bounce = mix(vec3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax) * uBounce.y);
  vec3 rimCol = mix(vec3(1.0), bounce, down * 0.6);
  rimCol = mix(rimCol, bounce * uBounce.x, back * 0.85);
  glass += rimCol * (rimLine * rimDir * uRim + fresnel * front * uFresnel * step(0.001, uRim)) * lit;

  // Reflection: the rim mirrors what differs from what the glass lies on (the page's surface, or
  // the picture under it). A neighbour of another colour shows on the rim that faces it; a darker
  // one dims it a little. What lies under the glass itself shows through it and is mirrored
  // nowhere: the tint covers the glass to its edge.
  // (uMirror: on the line, in the band inside it, that band's depth, the dimming. uSeen.w: the gain.)
  // much: how far what is seen differs from what is under; hue: that difference at full strength.
  vec3 differs = (seen - under) * uSeen.w;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  vec3 hue = differs / max(much, 1e-4);
  much = min(much, 1.0);
  // On the rim it is the rim light's own line, no thicker; the band begins inside that line.
  float band = pow(1.0 - into, uFall) * uMirror.y * smoothstep(0.0, rimW * 1.8, -dist);
  float mirror = min(lit * max(rimLine * uMirror.x, band), 1.0) * much * mirrorShare;
  // What it lacks of the colour under the glass is taken out of the glass; then the glass is
  // lifted towards the neighbour's colour: dark glass mirrors it on any page.
  glass *= 1.0 - max(-hue, 0.0) * mirror * uMirror.w;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;

  // Glow: light let in at one point, fading smoothly with distance. It brightens whatever glass
  // is near, evenly from the middle to the rim, a melted blob included (the halo is above),
  // unless the light is kept to the body (uGlowBlob: how much of it the blob takes).
  // Melted, the light of a press on a neighbour runs on into this side of the bridge.
  float glassL = max(dot(glass, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  float glowHere = glowAt * mix(uGlowBlob, 1.0, lit);
  if (uNearCount > 0.0) glowHere = glowHere * ownLight + glowNear;
  glass *= pow(glassL, 1.0 / (1.0 + glowHere)) / glassL;

  // Pointer light (LIGHT): white laid over the glass, strongest where the press landed and falling
  // off evenly to nothing at its radius. (uLight: its centre, its radius, how white.)
  float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
  if (uNearCount > 0.0) white = white * ownLight + lightNear;
  if (white > 0.0) glass = mix(glass, vec3(1.0), min(white, 1.0));

  // Caustic: warm light gathering inside the bottom edge.
  glass += vec3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, depth) * down * uCaustic * lit;

  // Bordered body (outline buttons): a flat line just inside the edge.
  glass = mix(glass, lineColor, smoothstep(-lineWidth - aa, -lineWidth + aa, dist) * lineAlpha);
  // An outline on the very edge, over that line: what is left of the line shows just inside it.
  if (uOutlineWidth > 0.0) glass = mix(glass, uOutline.rgb, smoothstep(-uOutlineWidth - aa, -uOutlineWidth + aa, dist) * uOutline.a);
  // The light on a bezel's rim (Glisse's, as iOS draws it): a line brightest at the very edge
  // and gone 1.22px in, slightly bowed. A light from the upper left lights the left side and the
  // top, its echo the right side and the bottom; it fades out over the corners between and is a
  // little wider on the two it faces.
  if (uBezelShine > 0.0) {
    float toLight = abs(dir.x + dir.y);
    float along = max(-dist, 0.0) / (1.22 * uCssPx * sqrt(max(1.0, toLight)));
    if (along < 1.0) glass = mix(glass, vec3(1.0), uBezelShine * pow(min(1.0, toLight), 1.5) * (1.0 - pow(along, 1.5)));
  }
  // ...and the line of a blob with its own glass, in its own shade.
  glass = mix(glass, vec3(uBlobLine.w), smoothstep(-uBlobLine.x - aa, -uBlobLine.x + aa, dist) * uBlobLine.y * own);
  vec4 col = mix(outsideCol, vec4(clamp(glass, 0.0, 1.0), 1.0), mask * cover);
  // Front layer (selected labels) sits on the frosted pill and fades as the lens clears.
  vec4 fg = texture(uFront, gl_FragCoord.xy / uSize) * mask * cover * uFrost * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;function Co(){let m=document.createElement("canvas"),a=m.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!a)return null;let M=(e,t)=>{let n=a.createShader(e);return n?(a.shaderSource(n,t),a.compileShader(n),n):null},U=M(a.VERTEX_SHADER,Ro),Q=M(a.FRAGMENT_SHADER,Lo),N=a.createProgram();if(!U||!Q||!N)return null;if(a.attachShader(N,U),a.attachShader(N,Q),a.linkProgram(N),!a.getProgramParameter(N,a.LINK_STATUS)){for(let e of[U,Q])a.getShaderParameter(e,a.COMPILE_STATUS)||console.warn("[liquid-glass] shader failed to compile",a.getShaderInfoLog(e));return null}a.useProgram(N),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW);let Me=a.getAttribLocation(N,"a");a.enableVertexAttribArray(Me),a.vertexAttribPointer(Me,2,a.FLOAT,!1,0,0);let ie=()=>{let e=document.createElement("canvas");return{canvas:e,ctx:e.getContext("2d")}},K=e=>{a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,e?a.LINEAR_MIPMAP_LINEAR:a.LINEAR)},le=e=>{let t=a.createTexture();return a.bindTexture(a.TEXTURE_2D,t),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,1,1,0,a.RGBA,a.UNSIGNED_BYTE,new Uint8Array(4)),K(e),e&&a.generateMipmap(a.TEXTURE_2D),t},H=ie(),ge=(e,t,n,s)=>{let o=t.width,r=t.height;if(!e.tex||e.w!==o||e.h!==r?(e.tex&&a.deleteTexture(e.tex),e.tex=a.createTexture(),a.bindTexture(a.TEXTURE_2D,e.tex),K(n),a.texStorage2D(a.TEXTURE_2D,n?Math.floor(Math.log2(Math.max(o,r)))+1:1,a.RGBA8,o,r),e.w=o,e.h=r,s=null):a.bindTexture(a.TEXTURE_2D,e.tex),s&&H.ctx){let i=Math.min(o,Math.max(H.canvas.width,s.w)),u=Math.min(r,Math.max(H.canvas.height,s.h));(H.canvas.width!==i||H.canvas.height!==u)&&(H.canvas.width=i,H.canvas.height=u),s={x:Math.min(s.x,o-i),y:Math.min(s.y,r-u),w:i,h:u};let c=H.ctx;c.globalCompositeOperation="copy",c.imageSmoothingEnabled=!1,c.drawImage(t,s.x,s.y,s.w,s.h,0,0,s.w,s.h),a.texSubImage2D(a.TEXTURE_2D,0,s.x,r-s.y-s.h,a.RGBA,a.UNSIGNED_BYTE,H.canvas)}else s=null,a.texSubImage2D(a.TEXTURE_2D,0,0,0,a.RGBA,a.UNSIGNED_BYTE,t);return n&&a.generateMipmap(a.TEXTURE_2D),s??null},Pe=ie(),Se=ie();if(!Pe.ctx||!Se.ctx)return null;let Jt=12,xe=new Map,Qt=0,xt=(e,t)=>{let n=ie();return n.canvas.width=e,n.canvas.height=t,n},Zt=(e,t,n,s)=>{let o=`${e}x${t}|${n}x${s}`,r=xe.get(o);if(!r){if(xe.size>=Jt){let i="",u=1/0;for(let[b,l]of xe)l.used<u&&([i,u]=[b,l.used]);let c=xe.get(i);for(let b of c?[c.back,c.front]:[])b&&(b.canvas.width=b.canvas.height=0);xe.delete(i)}xe.set(o,r={back:xt(e,t),front:null,used:0})}return n&&!r.front&&(r.front=xt(n,s)),r.used=++Qt,r},eo={most:2},to=(e,t)=>{let n=e.refraction;if(!n||e.blob?.material||x(n.blurMix??1)<1)return 0;let s=Math.max(0,n.blur??0)*Math.min(1,Math.max(.05,e.tune?.frostEdge??1))*t;return s>0?x(Math.floor(Math.log2(s*.8)-.5),0,eo.most):0},De=new Map,me=ie();if(!me.ctx)return null;let Ze=[],ue=new Map,oe=.5,wt=400,oo=2e3,ze=!1,vt=!1,Ee={back:le(!0),front:le(!1)};a.activeTexture(a.TEXTURE3),a.bindTexture(a.TEXTURE_2D,Ee.front),a.activeTexture(a.TEXTURE0);let ao=120;a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,!0),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),a.uniform1i(a.getUniformLocation(N,"uBack"),0),a.uniform1i(a.getUniformLocation(N,"uFront"),1),a.uniform1i(a.getUniformLocation(N,"uAround"),2);let Ue={area:15e4,sigma:5,texel:2.5,most:3};a.uniform1i(a.getUniformLocation(N,"uFrostPic"),3);let et=a.getUniformLocation(N,"uFrostPass"),tt=0,T={tex:null,fbo:null,w:0,h:0,broken:!1},ro=(e,t)=>{if(T.broken)return!1;if(T.tex&&T.w>=e&&T.h>=t)return!0;let n=Math.max(T.w,e),s=Math.max(T.h,t);return T.tex&&a.deleteTexture(T.tex),T.tex=a.createTexture(),a.activeTexture(a.TEXTURE3),a.bindTexture(a.TEXTURE_2D,T.tex),K(!1),a.texStorage2D(a.TEXTURE_2D,1,a.RGBA8,n,s),T.fbo??=a.createFramebuffer(),a.bindFramebuffer(a.FRAMEBUFFER,T.fbo),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,T.tex,0),T.broken=a.checkFramebufferStatus(a.FRAMEBUFFER)!==a.FRAMEBUFFER_COMPLETE,a.bindFramebuffer(a.FRAMEBUFFER,null),T.w=n,T.h=s,!T.broken},ot=new Map,no=e=>(ot.has(e)||ot.set(e,a.getUniformLocation(N,e)),ot.get(e)??null),ae=[],we=[],ke=[],d=(e,t,n,s,o)=>{we.push(e),ke.push(n===void 0?1:s===void 0?2:o===void 0?3:4),ae.push(t,n??0,s??0,o??0)},yt=new Map,so=()=>{for(let e=0;e<we.length;e++){let t=e*4,n=ae[t],s=ae[t+1],o=ae[t+2],r=ae[t+3],i=yt.get(we[e]);if(i&&i[0]===n&&i[1]===s&&i[2]===o&&i[3]===r)continue;i?[i[0],i[1],i[2],i[3]]=[n,s,o,r]:yt.set(we[e],i=[n,s,o,r]);let u=no(we[e]);ke[e]===1?a.uniform1f(u,n):ke[e]===2?a.uniform2f(u,n,s):ke[e]===3?a.uniform3f(u,n,s,o):a.uniform4f(u,n,s,o,r)}},Mt=new WeakMap,re=new Set,St=window.matchMedia("(prefers-reduced-motion: reduce)"),Oe=!1,at=document.createElement("canvas");at.width=at.height=1;let Te=at.getContext("2d",{willReadFrequently:!0}),io=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,Xe=new Map,lo=e=>{if(!Te)return[1,1,1,1];let t=io.test(e)&&!/currentcolor/i.test(e),n=t?Xe.get(e):void 0;if(n)return[n[0],n[1],n[2],n[3]];let s=document.createElement("span");s.style.color=e,document.body.appendChild(s);let o=getComputedStyle(s).color;s.remove(),Te.clearRect(0,0,1,1),Te.fillStyle=o,Te.fillRect(0,0,1,1);let[r,i,u,c]=Te.getImageData(0,0,1,1).data;return t&&(Xe.size>400&&Xe.clear(),Xe.set(e,[r/255,i/255,u/255,c/255])),[r/255,i/255,u/255,c/255]},L={x:0,y:0,active:!1,moved:!1,mix:0},B={x:0,y:0,over:null,id:-1},Z=new Map,rt=!1,V=e=>e.canvas.parentElement,Et=e=>!!e.blob&&Math.abs(B.x-(e.sx-e.bodyX+e.blob.x))<=e.blob.hx&&Math.abs(B.y-(e.sy+e.blob.y))<=e.blob.hy,kt=(e,t)=>{if((Math.abs(B.x-t.sx)>t.hx||Math.abs(B.y-t.sy)>t.hy)&&!Et(t))return!1;if(t.free)return!0;let n=V(e);return!!n&&B.over instanceof Node&&n.contains(B.over)&&!n.matches(':disabled, [data-disabled], [aria-disabled="true"]')},uo=e=>{let t=V(e);for(let[n,s]of Z){let o=V(n);if(n!==e&&!s.free&&n.visible&&t&&o&&o!==t&&t.contains(o)&&kt(n,s))return!1}return!0},ho=(e,t,n)=>{let s=Z.get(e);if(!s)return!1;let o=s.press||s.key,r=z.on&&o?z.press:0;if(n){let i=s.glow.x!==r;return s.glow.x=r,s.glow.v=0,i}return Ne(s.glow,r,o?{omega:2*Math.PI/Math.max(z.rise,.01),zeta:x(1-z.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(z.fade,.01),zeta:1},t)},Tt=":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])",de=new Map,nt=e=>{if(e<=0)return Ae;if(e>=1)return gt;let t={...Ae};for(let n of Object.keys(t))t[n]=Ge(Ae[n],gt[n],e);return t},st=(e,t,n,s)=>{let o=V(e);if(!o)return null;let r=de.get(e);r||de.set(e,r={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1});let i=o.getBoundingClientRect();r.glow.x<.08&&(r.spread.x=r.spread.v=0),r.x=t===void 0?0:x(t-(i.left+i.width/2),-i.width/2,i.width/2),r.y=n===void 0?0:x(n-(i.top+i.height/2),-i.height/2,i.height/2),r.choice=!!s,r.height=(s??o).offsetHeight,r.small=s?0:1-Je(2,2.4,o.offsetWidth/Math.max(r.height,1));let u=nt(r.small);return r.level=Math.min(Math.max(r.glow.x,0)+(s?u.select:1),u.stack),r.hold=u.hold,R(),r},co=(e,t,n)=>{let s=de.get(e);if(!s)return!1;if(n){let b=s.glow.x!==0;return s.glow.x=s.glow.v=s.spread.x=s.spread.v=s.hold=0,b}let o=s.by!==-1||s.key||s.hold>0,r=s.hold>0;s.hold=Math.max(0,s.hold-t);let i=nt(s.small),u=Ne(s.glow,o?s.level:0,{omega:o?i.riseSpeed:i.fadeSpeed,zeta:1},t),c=Ne(s.spread,o||s.glow.x>.004?1:0,{omega:i.spreadSpeed,zeta:1},t);return r||u||c&&s.glow.x>.004},Bt=e=>{let t=de.get(e);if(!t||t.glow.x<=.004)return;let n=nt(t.small),s=Math.max(.5,e.grow??1),o=x(t.spread.x),r=t.choice?n.selectReach+n.selectSpread*o:n.reach+n.spread*o;return{x:t.x/s,y:t.y/s,r:t.height*r,amount:Math.max(0,t.glow.x)*n.amount,blob:1}},ee=new Map,Rt=e=>{let t=ee.get(e);return t||ee.set(e,t={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:"",scaled:""}),t},Lt=(e,t)=>{let n=e.getBoundingClientRect();return{x:n.left+n.width/2-t.x.x,y:n.top+n.height/2-t.y.x}},Ct=(e,t)=>{t.by=null,e.held=!1},fo=(e,t,n)=>{let s=ee.get(e);if(!s&&e.grow===void 0)return!1;let o=V(e);if(!o)return!1;let r=s??Rt(e);r.by&&(e.pull!==!0||!E.on)&&Ct(e,r);let i=1,u=1,c=!1;if(n)r.x.x=r.x.v=r.y.x=r.y.v=r.driftX=r.driftY=0;else if(r.by||r.x.x!==0||r.y.x!==0||r.x.v!==0||r.y.v!==0||r.driftX!==0||r.driftY!==0){let Y=Math.max(o.offsetWidth,1),O=Math.max(o.offsetHeight,1),X=Math.max(Y,O),_=X<=E.smallUntil,q=0,he=0,w=r.by;if(w){let F=Lt(o,r),ye=_?w.nowX-w.x-(F.x-w.cx):w.nowX-x(w.nowX,F.x-Y/2,F.x+Y/2),k=_?w.nowY-w.y-(F.y-w.cy):w.nowY-x(w.nowY,F.y-O/2,F.y+O/2),W=_?E.smallReach+E.smallReachPerPx*X:Math.min(E.reachMax,E.reach+E.reachPerPx*X);q=jt(ye,W,E.resistance),he=jt(k,W,E.resistance),t>0&&(r.driftX+=((F.x-w.lastX)/t-r.driftX)*Math.min(1,t*E.driftIn),r.driftY+=((F.y-w.lastY)/t-r.driftY)*Math.min(1,t*E.driftIn)),w.lastX=F.x,w.lastY=F.y}else r.driftX=Math.abs(r.driftX)<1?0:r.driftX*Math.exp(-t*E.driftOut),r.driftY=Math.abs(r.driftY)<1?0:r.driftY*Math.exp(-t*E.driftOut);let $=w?{omega:2*Math.PI/(E.follow+E.followPerPx*w.size),zeta:1}:{omega:2*Math.PI/E.release,zeta:1-E.releaseBounce},$e=Ne(r.x,q,$,t),be=Ne(r.y,he,$,t),je=_?E.smallStretchMax:E.stretchMax,Re=(F,ye,k)=>Math.min(je,E.stretch*Math.abs(F.x)/ye+E.stretchPerSpeed*Math.abs(F.v)+E.stretchPerDrift*Math.abs(k)),Le=Re(r.x,Y,r.driftX),Ce=Re(r.y,O,r.driftY);i=(1+Le)/Math.sqrt(1+Ce),u=(1+Ce)/Math.sqrt(1+Le),c=!!w||$e||be||r.driftX!==0||r.driftY!==0}let b=Math.abs(r.x.x)>.01||Math.abs(r.y.x)>.01,l=`${r.x.x.toFixed(3)}px`,g=`${r.y.x.toFixed(3)}px`,p=b?r.own?`calc(${r.own[0]} + ${l}) calc(${r.own[1]??"0px"} + ${g})`:`${l} ${g}`:"",f=e.grow??1,y=Math.abs(i-1)<1e-4&&Math.abs(u-1)<1e-4,A=y?f===1?"":f.toFixed(4):`${(f*i).toFixed(5)} ${(f*u).toFixed(5)}`;(p!==r.moved||A!==r.scaled)&&(c=!0),p!==r.moved&&(o.style.translate=r.moved=p),A!==r.scaled&&(o.style.scale=r.scaled=A);let C=e.pulled??(e.pulled={x:0,y:0,sx:1,sy:1});return C.x=b?r.x.x:0,C.y=b?r.y.x:0,C.sx=y?1:i,C.sy=y?1:u,c},Ft=e=>{let t=L.x-e.screenX,n=L.y-e.screenY,s=Math.hypot(t,n),o=e.cursorLight?L.mix:0;return{aim:o>0&&s>.5?Math.round(Math.atan2(n,t)*(360/Math.PI))*Math.PI/360:-Math.PI/2,mix:o}},Nt=(e,t)=>{let n=z.on&&t.pointerLight!==!1?x(e.glow.x):0;if(n<=0)return null;let s=.2126*t.surface[0]+.7152*t.surface[1]+.0722*t.surface[2],o=e.onBlob&&e.blob?Math.max(e.blob.hx,e.blob.hy):Math.max(t.hx,t.hy),r=x(z.size*2*o,z.sizeMin,Math.max(z.sizeMin,z.sizeMax));return[e.x,e.y,r,n*x(Ge(z.strengthDark,z.strength,Je(.25,.6,s)))]},_e=4,At=Array.from({length:_e},(e,t)=>["uNear","uNearShape","uNearTint","uNearLine","uNearLook","uNearShade","uNearMirror","uNearGlow","uNearLight"].map(n=>`${n}[${t}]`)),mo=Array.from({length:_e},(e,t)=>`uNearPair[${t}]`),ve=At[0].length*4+2,it=e=>e.refraction?e.strength*Math.max(0,e.tune?.mirror??1)*x((1-e.refraction.frost)/.4):0,bo=e=>{let t=e.reflection?x(e.reflection.height*v.reach,v.reachMin,Math.max(v.reachMin,v.reachMax)):0;return{deep:Math.max(.01,v.depth)*Math.max(1,Math.min(e.hx,e.hy,t||1/0)),reach:it(e)>0&&e.reflection?t:0,soft:Math.max(0,v.soft)*t}},J=new Map,lt=new Set,Ie=!1,po=(e,t)=>{let n=V(e);if(!n||!t||t.width<2||t.height<2)return null;let s=t.scale&&t.scale>0?t.scale:1,o=Math.max(0,Math.min(t.radius,t.hx-.5,t.hy-.5)),r=t.refraction?(t.band??0)*t.unit:0;return{v:e,m:t,host:n,g:s,sx:t.screenX,sy:t.screenY,x:t.screenX+t.bodyX*s,y:t.screenY,hx:Math.max(t.hx,.5*t.unit)*s,hy:Math.max(t.hy,.5*t.unit)*s,r:o*s,fr:Math.min(Math.max(o,r),Math.max(0,Math.min(t.hx,t.hy)-.5))*s,rest:Bo*t.unit*s,du:t.unit*s}},go=(e,t,n,s,o)=>{let r=1/e.du,i=t.m,u=i.refraction,c=i.border?Math.max(0,i.borderWidth??1):0,b=i.border??i.color;o.push((t.x-e.sx)*r,(t.y-e.sy)*r,t.hx*r,t.hy*r),o.push(t.r*r,t.fr*r,Math.max(n*r,.001),Math.max(i.bevel,2)*t.du*r),o.push(i.color[0],i.color[1],i.color[2],u?x(u.frost):0),o.push(b[0],b[1],b[2],c>0?x(i.borderAlpha??1):0),o.push((u?.refract??0)*t.du*r,u?1:0,c*t.g*r,Ft(i).aim),o.push(i.shadow*i.strength,i.shadowSoftness*t.du*r,i.shadowOffset*t.du*r,t.du*r);let l=bo(i),g=it(e.m);o.push(l.deep*t.g*r,l.reach*t.g*r,l.soft*t.g*r,g>0?it(i)/g:0);let p=i.glow??Bt(t.v);p?o.push((t.sx+p.x*t.g-e.sx)*r,(t.sy+p.y*t.g-e.sy)*r,p.r*t.g*r,Math.max(0,p.amount)):o.push(0,0,1,0);let f=Z.get(t.v),y=f?Nt(f,i):null;y?o.push((t.sx+y[0]*t.g-e.sx)*r,(t.sy+y[1]*t.g-e.sy)*r,y[2]*t.g*r,y[3]):o.push(0,0,1,0),o.push(e.host.compareDocumentPosition(t.host)&Node.DOCUMENT_POSITION_FOLLOWING?1:0,s)},xo=e=>{let t=[],n=new Set;for(let i of re){if(i.button!==!0||!i.visible)continue;n.add(i);let u=e.get(i);u===void 0&&e.set(i,u=i.lens(!1));let c=po(i,u);c&&t.push(c)}lt=n;let s=new Set,o=new Set,r=new Set;for(let i of t){let u=[];for(let p of t){if(p===i||i.host.contains(p.host)||p.host.contains(i.host))continue;let f=Eo(Math.min(i.rest,p.rest));if(f<=0)continue;let y=Math.max(Math.abs(p.x-i.x)-i.hx-p.hx,Math.abs(p.y-i.y)-i.hy-p.hy),A=f*(1-Je(.5,1,y/f));A>.05&&u.push({b:p,gap:y,k:A,join:(1-Je(f/4,f/2,y))*x(te.light)})}u.sort((p,f)=>p.gap-f.gap);let c=[],b=[];for(let{b:p,k:f,join:y}of u.slice(0,_e))go(i,p,f,y,c),b.push(p.host);let l=J.get(i.v);((l?.length??0)!==c.length||c.some((p,f)=>p!==l[f]))&&s.add(i.v),c.length?(J.set(i.v,c),r.add(i.v)):J.delete(i.v);let g=i.v.near??[];(g.length!==b.length||b.some(p=>!g.includes(p)))&&(i.v.near=b.length?b:void 0,o.add(i.v))}for(let i of[...J.keys()])r.has(i)||(J.delete(i),s.add(i));return{changed:s,regrouped:o}},ut={grain:32,most:.85},wo=(e,t,n,s,o,r)=>{let i=t.refraction;if(!i?.part||r||(i.blur??0)>0||(i.radial??0)>0||i.bezel&&i.bezel.depth>0||i.magnify<=-1||t.blob||t.droplet&&t.droplet.r>0||t.droplets?.length||e.button===!0&&te.on&&J.get(e)?.length)return null;let u=t.unit,c=i.magnify>=0?1:1/(1+i.magnify),b=Math.max(t.hx,u/2)+2,l=Math.max(t.hy,u/2)+2,g=Math.abs(i.refract)*(1+.35*Math.abs(i.dispersion))*u,p=Math.max(i.blurCenter,i.blurEdge)+Math.log2(Math.max(u*n/2.27,.001)),f=2**(Math.ceil(Math.max(p,0))+2)+4,y=(X,_,q)=>{let he=Math.max(0,Math.floor(x(X*n,0,q)-f)),w=Math.min(q,Math.ceil(x(_*n,0,q)+f)),$=Math.min(q,Math.ceil((w-he)/ut.grain)*ut.grain);return[Math.max(0,Math.min(he,q-$)),$]},[A,C]=y(t.cx+Math.min(0,c*(t.bodyX-b))-g,t.cx+Math.max(0,c*(t.bodyX+b))+g,s),[Y,O]=y(t.cy-c*l-g,t.cy+c*l+g,o);return C*O<ut.most*s*o?{x:A,y:Y,w:C,h:O}:null},vo=(e,t)=>!e||!!t&&e.x<=t.x&&e.y<=t.y&&e.x+e.w>=t.x+t.w&&e.y+e.h>=t.y+t.h,dt=(e,t,n,s)=>{let o=s!==void 0?s:e.lens(t),r=Mt.get(e);if(r||Mt.set(e,r={sent:[],box:""}),!o||o.width<2||o.height<2){e.ctx.clearRect(0,0,e.canvas.width,e.canvas.height),r.sent.length=0;return}let i=`${o.left}|${o.top}|${o.width}|${o.height}`;if(i!==r.box){r.box=i;let h=e.canvas.style;h.left=`${o.left}px`,h.top=`${o.top}px`,h.width=`${o.width}px`,h.height=`${o.height}px`}let u=Math.min(window.devicePixelRatio||1,2),c=Math.max(2,Math.round(o.width*u)),b=Math.max(2,Math.round(o.height*u));(e.canvas.width!==c||e.canvas.height!==b)&&(e.canvas.width=c,e.canvas.height=b,r.sent.length=0);let l=o.unit,g=o.refraction,p=!0,f,y,A=!!g&&g.paint.length>1,C=to(o,u),Y=g?.part?wo(e,o,u,c,b,C):null;if(g){f=De.get(e),f||De.set(e,f={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0,held:null});let h=performance.now(),G=f.w===c&&f.h===b&&f.skip===C,P=vo(f.held,Y);if(p=!n&&G&&P&&h-f.at<ao,!p){let I=C?Math.max(2,Math.ceil(c/2**C)):c,se=C?Math.max(2,Math.ceil(b/2**C)):b,D=Zt(I,se,A?c:0,A?b:0);D.back.ctx.setTransform(1,0,0,1,0,0),D.back.ctx.clearRect(0,0,I,se),C?D.back.ctx.setTransform(I/o.width,0,0,se/o.height,0,0):D.back.ctx.setTransform(u,0,0,u,0,0),A&&D.front&&(D.front.ctx.setTransform(1,0,0,1,0,0),D.front.ctx.clearRect(0,0,c,b),D.front.ctx.setTransform(u,0,0,u,0,0)),p=g.paint(D.back.ctx,(D.front??Se).ctx)===!1&&G&&P,p||(y=D,f.w=c,f.h=b,f.skip=C,f.at=h)}}ae.length=we.length=ke.length=0;let O=g?x((1-g.frost)/.4):0,X=o.strength*Math.max(0,o.tune?.mirror??1)*O,_=X>.001?o.reflection:void 0;if(t&&o.reflection&&!_){let h=ue.get(e);h&&(h.due=!0)}let q;if(_){let h=ue.get(e);h||ue.set(e,h={pic:{tex:null,w:0,h:0},w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1});let G=h,P=x(_.height*v.reach,v.reachMin,Math.max(v.reachMin,v.reachMax)),I=Math.max(2,Math.ceil((o.width+2*P)*oe)),se=Math.max(2,Math.ceil((o.height+2*P)*oe)),D=performance.now();if((t||_.live&&n||h.w!==I||h.h!==se||h.reach!==P)&&(h.due=!0),h.due&&h.w&&ze&&!_.live&&D-h.at<oo)h.busy=!0;else if(h.due&&h.w&&D-h.at<wt)h.timer||(h.timer=window.setTimeout(()=>{G.timer=0,ue.get(e)===G&&(e.repaint=!0,R())},wt-(D-h.at)));else if(h.due){h.due=!1,(me.canvas.width!==I||me.canvas.height!==se)&&(me.canvas.width=I,me.canvas.height=se);let Ke=me.ctx;Ke.setTransform(1,0,0,1,0,0),Ke.clearRect(0,0,I,se),Ke.setTransform(oe,0,0,oe,P*oe,P*oe),_.paint(Ke,P),q=h,h.w=I,h.h=se,h.at=D,h.left=o.left,h.top=o.top,h.reach=P,Ze.push(h),p=!1}d("uAroundBox",(h.left-o.left-h.reach)/l,(h.top-o.top-h.reach)/l,h.w/oe/l,h.h/oe/l),d("uAroundScale",oe*l),d("uReach",P/l)}else d("uAroundBox",0,0,1,1),d("uAroundScale",1),d("uReach",0);d("uTextured",g?1:0),d("uRefract",g?.refract??0),d("uMag",g?.magnify??0),d("uDisp",g?.dispersion??0),d("uBlurCenter",g?.blurCenter??0),d("uBlurEdge",g?.blurEdge??0),d("uBlurShift",Math.log2(Math.max(l*u/2.27,.001))),d("uFrost",g?.frost??0),d("uBackSkip",C),d("uFrostBlur",Math.max(0,g?.blur??0)/l),d("uFrostMix",x(g?.blurMix??1));let he=Math.max(0,g?.radial??0);d("uRadial",he*window.innerWidth/l,he*window.innerHeight/l);let w=g?.bezel&&g.bezel.depth>0?g.bezel:void 0;d("uBezel",w?w.depth/l:0,w?w.bend/l:0,w?x(w.zoom??1,.25,8):1,w?Math.max(0,w.split??0):0),d("uBezelShine",w?x(w.shine??0):0),d("uCssPx",1/l),d("uSize",c,b),d("uUnit",l*u),d("uDevicePx",1/(l*u)),d("uCenter",o.cx/l,o.cy/l),d("uHalf",Math.max(o.hx/l,.5),Math.max(o.hy/l,.5));let $=Math.max(0,Math.min(o.radius,o.hx-.5,o.hy-.5)/l);d("uRadius",$);let $e=g?w?w.depth/l:o.band??0:0;d("uBand",$e);let be=h=>Math.min(Math.max(h,$e),Math.max(0,(Math.min(o.hx,o.hy)-.5)/l));d("uFieldRadius",be($));let[je,Re,Le,Ce]=o.corners?o.corners.map(h=>Math.max(0,Math.min(h,o.hx-.5,o.hy-.5)/l)):[$,$,$,$];d("uCorners",je,Re,Le,Ce),d("uFieldCorners",be(je),be(Re),be(Le),be(Ce)),d("uBodyX",o.bodyX/l),d("uDrop",(o.droplet?.x??0)/l,(o.droplet?.r??0)/l,(o.droplet?.k??0)/l);let F=o.droplets,ye=F?Math.min(Kt.length,F.length):0;d("uDropCount",ye);for(let h=0;h<ye;h++)d(Kt[h],F[h].x/l,F[h].y/l,F[h].r/l,F[h].k/l);let k=o.blob;d("uBlob",(k?.x??0)/l,(k?.y??0)/l,(k?.hx??0)/l,(k?.hy??0)/l),d("uBlobShape",(k?.r??0)/l,(k?.k??0)/l),d("uBlobNeck",(k?.neck?.x??0)/l,(k?.neck?.w??0)/l),d("uBlobFade",k?.fade?.amount??0,k?.fade?.reach??.5);let W=k?.material;d("uBlobMat",x(W?.frost??0),Math.max(0,W?.blur??0)/l,Math.max(.05,W?.bendCurve??1.6),.35*Math.max(.05,W?.bendDepth??1)),d("uBlobLine",Math.max(0,W?.borderWidth??0)/l,x(W?.borderAlpha??0),W?1:0,x(W?.borderShade??1));let ct=W?.color??o.color;d("uBlobLook",ct[0],ct[1],ct[2],Math.max(0,W?.saturation??o.tune?.saturation??1)),d("uBevel",Math.max(o.bevel,2));let j=o.tune??{};d("uRim",.55*o.strength*(j.rim??1)),d("uCaustic",.08*o.strength*(j.caustic??1)),d("uInner",.1*o.strength*(j.inner??1)),d("uTopRefl",.3*o.strength*(j.reflection??1)),d("uTopBase",.02*o.strength*(j.reflection??1)),d("uRimWidth",Math.max(.05,j.rimWidth??1)),d("uFresnel",.02*(j.fresnel??1));let It=o.reflection?x(o.reflection.height*v.reach,v.reachMin,Math.max(v.reachMin,v.reachMax)):0,Mo=Math.max(.01,v.depth)*Math.max(1,Math.min(o.hx,o.hy,It||1/0))/l;d("uMirror",x(v.line)*X,v.band*X,Mo,x(v.dim)),d("uSoft",Math.max(0,v.soft)*It/l);let ft=Math.max(v.near+v.mid+v.far,.001);d("uSeen",v.near/ft,v.mid/ft,v.far/ft,Math.max(0,v.gain)),d("uBounce",Math.max(0,v.bounce),x(v.tint)*O),d("uFall",Math.max(.05,v.fall)),d("uUnder",Math.max(0,v.under),Math.max(v.under+.001,v.underFull)),d("uBendCurve",Math.max(.05,j.bendCurve??1.6)),d("uEdgeBand",.35*Math.max(.05,j.bendDepth??1)),d("uSaturation",Math.max(0,j.saturation??1)),d("uFrostEdge",Math.max(.05,j.frostEdge??1)),d("uShadow",o.shadow*o.strength),d("uShadowSoft",o.shadowSoftness),d("uShadowOffset",o.shadowOffset),d("uShadowFlush",o.shadowFlush?1:0),d("uSurface",...o.surface),d("uColor",...o.color),d("uEdgeClear",o.edgeClear),d("uBorder",...o.border??o.color);let mt=o.outline&&o.outline.alpha>0?Math.max(0,o.outline.width):0;d("uBorderWidth",o.border?(Math.max(0,o.borderWidth??1)+mt)/l:0),d("uOutline",...o.outline?.color??o.color,mt?x(o.outline.alpha):0),d("uOutlineWidth",mt/l),d("uBorderAlpha",x(o.borderAlpha??1));let{aim:Wt,mix:So}=Ft(o);d("uLightDir",Math.cos(Wt),Math.sin(Wt)),d("uLightMix",So);let ce=o.glow??Bt(e);d("uGlow",(ce?.x??0)/l,(ce?.y??0)/l,(ce?.r??0)/l,Math.max(0,ce?.amount??0)),d("uGlowHalo",ce?.halo?ce.halo.around==="blob"&&k?2:1:0,x(ce?.halo?.amount??0)),d("uGlowBlob",x(ce?.blob??1));let S=Z.get(e),pe=o.lightOf&&o.lightOf!==e?Z.get(o.lightOf):void 0;if(pe)S={...pe,x:pe.x+pe.sx-pe.bodyX-o.screenX,y:pe.y+pe.sy-o.screenY};else if(z.on&&o.pointerLight!==!1){if(!S){let G=V(e);S={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!G&&getComputedStyle(G).pointerEvents==="none",sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},Z.set(e,S)}S.sx=o.screenX+o.bodyX,S.sy=o.screenY,S.hx=o.hx,S.hy=o.hy,S.bodyX=o.bodyX,S.blob=k?{x:k.x,y:k.y,hx:k.hx,hy:k.hy}:null;let h=S.press||B.id!==-1&&kt(e,S)&&uo(e);h!==S.press&&(rt=!0,h&&(S.x=B.x-o.screenX,S.y=B.y-o.screenY,S.onBlob=Et(S)&&(Math.abs(B.x-S.sx)>S.hx||Math.abs(B.y-S.sy)>S.hy))),S.press=h}let Fe=S?Nt(S,o):null;Fe?d("uLight",Fe[0]/l,Fe[1]/l,Fe[2]/l,Fe[3]):d("uLight",0,0,1,0);let fe=e.button===!0&&te.on?J.get(e):void 0,bt=fe?Math.min(_e,fe.length/ve):0;d("uNearCount",bt),bt&&d("uNearFade",Math.max(.01,te.lightFade));for(let h=0;h<bt;h++){let G=At[h];for(let P=0;P<G.length;P++){let I=h*ve+P*4;d(G[P],fe[I],fe[I+1],fe[I+2],fe[I+3])}d(mo[h],fe[h*ve+ve-2],fe[h*ve+ve-1])}if(p&&r.sent.length===ae.length&&ae.every((h,G)=>h===r.sent[G]))return;r.sent=ae.slice(),(m.width<c||m.height<b)&&(m.width=Math.max(m.width,c),m.height=Math.max(m.height,b)),a.viewport(0,0,c,b),a.activeTexture(a.TEXTURE0),f&&y?f.held=ge(f.back,y.back.canvas,!0,Y):a.bindTexture(a.TEXTURE_2D,f?.back.tex??Ee.back),a.activeTexture(a.TEXTURE1),f&&y?.front&&A?ge(f.front,y.front.canvas,!1):a.bindTexture(a.TEXTURE_2D,A&&f?.front.tex||Ee.front),a.activeTexture(a.TEXTURE2),q?ge(q.pic,me.canvas,!0):a.bindTexture(a.TEXTURE_2D,_&&ue.get(e)?.pic.tex||Ee.back),so();let Ht=g&&!k?.material?Math.max(0,g.blur??0)*Math.min(1,Math.max(.05,j.frostEdge??1))*u:0,ne=Ht>=Ue.sigma&&4*o.hx*o.hy*u*u>=Ue.area?Math.min(Ue.most,Math.floor(Ht/Ue.texel)):0,Vt=ne>=2?Math.ceil(c/ne)+1:0,Yt=ne>=2?Math.ceil(b/ne)+1:0;if(ne>=2&&ro(Vt,Yt)){let h=1/(ne*T.w),G=1/(ne*T.h);a.activeTexture(a.TEXTURE3),a.bindTexture(a.TEXTURE_2D,Ee.front),a.bindFramebuffer(a.FRAMEBUFFER,T.fbo),a.invalidateFramebuffer(a.FRAMEBUFFER,[a.COLOR_ATTACHMENT0]),a.viewport(0,0,Vt,Yt),a.uniform4f(et,1,ne,h,G),a.drawArrays(a.TRIANGLES,0,3),a.bindFramebuffer(a.FRAMEBUFFER,null),a.viewport(0,0,c,b),a.bindTexture(a.TEXTURE_2D,T.tex),a.uniform4f(et,2,ne,h,G),tt=2}else tt&&(a.uniform4f(et,0,1,0,0),tt=0);a.drawArrays(a.TRIANGLES,0,3),e.ctx.clearRect(0,0,c,b),e.ctx.drawImage(m,0,m.height-b,c,b,0,0,c,b),e.drawn?.()},Be=new Set,Gt=e=>{let t=!1;for(let n of[...Be])n(e)?t=!0:Be.delete(n);return t},We=!1,He=0,Pt=e=>{let t=He?Math.min((e-He)/1e3,.03333333333333333):.016666666666666666;He=e,We=Gt(t),We?requestAnimationFrame(Pt):He=0},Dt=()=>{We||!Be.size||(We=!0,requestAnimationFrame(Pt))},Ve=0,Ye=0,yo=e=>{if(Ve=0,Oe)return;let t=Ye?Math.min((e-Ye)/1e3,1/30):1/60;Ye=e;let n=St.matches,s=L.active&&!n?1:0,o=L.mix;L.mix+=(s-L.mix)*Math.min(1,t*6),Math.abs(L.mix-s)<.002&&(L.mix=s);let r=L.moved||L.mix!==o;L.moved=!1;let i=L.mix!==s;ze=vt||i,Gt(t)&&(i=ze=!0);let u=te.on;if(!u&&J.size){for(let l of J.keys())l.near=void 0,l.dirty=!0;J.clear()}let c=[],b=Ie;Ie=!1;for(let l of re){let g=l.step(t,n),p=fo(l,t,n),f=g||p,y=ho(l,t,n),A=co(l,t,n),C=y||A;(f||C)&&(i=ze=!0);let Y=u&&l.button===!0;if(Y&&l.visible!==lt.has(l)&&(b=!0),!l.visible)continue;let O=l.repaint===!0;if(f||C||l.dirty||O||r){let X=l.dirty;l.dirty=!1,l.repaint=!1,Y?c.push({v:l,refresh:X,repaint:f||X||O}):dt(l,X,f||X||O)}}if(u&&(c.length||b)){let l=new Map;for(let f of c)l.set(f.v,f.v.lens(f.refresh));let{changed:g,regrouped:p}=xo(l);for(let f of c)dt(f.v,f.refresh,f.repaint||p.has(f.v),l.get(f.v));for(let f of g)f.visible&&!c.some(y=>y.v===f)&&dt(f,!1,p.has(f),l.get(f))}if(rt&&(i=!0),rt=!1,i)for(let l of Ze)l.busy=!0;if(Ze.length=0,vt=i,i)R();else{Ve||(Ye=0);let l=!1;for(let[g,p]of ue)p.busy&&(p.busy=!1,p.due=!0,p.at=0,g.repaint=!0,l=!0);l&&R()}},R=()=>{!Ve&&!Oe&&(Ve=requestAnimationFrame(yo))},qe=()=>{for(let e of re)e.dirty=!0;R()};window.addEventListener("pointermove",e=>{e.pointerType==="mouse"&&(L.x=e.clientX,L.y=e.clientY,L.active=!0,L.moved=!0,R())},{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{L.active=!1,L.moved=!0,R()}),window.addEventListener("pointerdown",e=>{if(!E.on||e.button!==0||St.matches||!(e.target instanceof Node)||pt.has(e))return;let t=null,n=null;for(let r of re){let i=V(r);if(!(r.pull!==!0||!i||!i.contains(e.target)||i.matches(':disabled, [data-disabled], [aria-disabled="true"]'))){if(ee.get(r)?.by)return;(!n||n.contains(i))&&(t=r,n=i)}}if(!t||!n)return;let s=Rt(t);if(!s.moved){let r=getComputedStyle(n).translate;s.own=!r||r==="none"?null:r.split(" ")}let o=Lt(n,s);s.by={id:e.pointerId,x:e.clientX,y:e.clientY,nowX:e.clientX,nowY:e.clientY,cx:o.x,cy:o.y,lastX:o.x,lastY:o.y,size:Math.max(n.offsetWidth,n.offsetHeight)},s.driftX=s.driftY=0,t.held=!0,R()},{passive:!0,capture:!0}),window.addEventListener("pointermove",e=>{for(let t of ee.values())t.by?.id===e.pointerId&&(t.by.nowX=e.clientX,t.by.nowY=e.clientY,R())},{passive:!0,capture:!0});let zt=e=>{for(let[t,n]of ee)n.by?.id===e.pointerId&&(Ct(t,n),R())};window.addEventListener("pointerup",zt,{passive:!0,capture:!0}),window.addEventListener("pointercancel",zt,{passive:!0,capture:!0});let ht=()=>{L.moved=!0,R()};window.addEventListener("pointermove",e=>{!z.on||e.pointerId!==B.id||(B.x=e.clientX,B.y=e.clientY,B.over=e.target,ht())},{passive:!0,capture:!0}),window.addEventListener("pointerdown",e=>{!z.on||e.button!==0||pt.has(e)||(B.x=e.clientX,B.y=e.clientY,B.over=e.target,B.id=e.pointerId,ht())},{passive:!0,capture:!0});let Ut=e=>{if(e.pointerId===B.id){B.id=-1;for(let t of Z.values())t.press=!1;ht()}};window.addEventListener("pointerup",Ut,{passive:!0,capture:!0}),window.addEventListener("pointercancel",Ut,{passive:!0,capture:!0}),window.addEventListener("pointerdown",e=>{if(e.button!==0||pt.has(e)||!(e.target instanceof Node))return;let t=e.target instanceof Element?e.target.closest(Tt):null,n=t&&!t.matches('[data-disabled], [aria-disabled="true"]')?t:null,s=null,o=null;for(let i of re){let u=V(i);!u||u.matches(':disabled, [data-disabled], [aria-disabled="true"]')||(i.button===!0?!(i.pressArea??u).contains(e.target):!n||i.choices===!1||!i.visible||!u.contains(n))||(!o||o.contains(u))&&(s=i,o=u)}let r=s&&st(s,e.clientX,e.clientY,s.button===!0?void 0:n??void 0);r&&(r.by=e.pointerId)},{passive:!0,capture:!0});let Ot=e=>{for(let t of de.values())t.by===e.pointerId&&(t.by=-1,R())};window.addEventListener("pointerup",Ot,{passive:!0,capture:!0}),window.addEventListener("pointercancel",Ot,{passive:!0,capture:!0});let Xt=e=>{if(e.key!==" "&&e.key!=="Enter")return;let t=e.type==="keydown";if(t&&e.repeat)return;if(!t){for(let u of de.values())u.key=!1;return R()}let n=document.activeElement;if(!n)return;let s=n.closest(Tt),o=s&&!s.matches('[data-disabled], [aria-disabled="true"]')?s:null,r=null,i=null;for(let u of re){let c=V(u);if(!(!c||c.matches(':disabled, [data-disabled], [aria-disabled="true"]')))if(u.button===!0){if(!n.contains(u.canvas))continue;let b=st(u);b&&(b.key=!0)}else o&&u.choices!==!1&&u.visible&&c.contains(o)&&(!i||i.contains(c))&&(r=u,i=c)}if(r&&o){let u=o.getBoundingClientRect(),c=st(r,u.left+u.width/2,u.top+u.height/2,o);c&&(c.key=!0)}R()};window.addEventListener("keydown",Xt,!0),window.addEventListener("keyup",Xt,!0),window.addEventListener("focusout",()=>{for(let e of de.values())e.key=!1;R()},!0);let _t=e=>{if(e.key!==" "&&e.key!=="Enter")return;let t=e.type==="keydown";if(t&&(!z.on||e.repeat))return;let n=document.activeElement;for(let[s,o]of Z){let r=t&&!o.free&&!!n&&n.contains(s.canvas);r&&!o.key&&!o.press&&(o.x=o.bodyX,o.y=0),o.key=r}R()};return window.addEventListener("keydown",_t,!0),window.addEventListener("keyup",_t,!0),window.addEventListener("focusout",()=>{for(let e of Z.values())e.key=!1;R()},!0),new MutationObserver(qe).observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme","style"]}),new MutationObserver(qe).observe(document.body,{attributes:!0,attributeFilter:["data-theme"],subtree:!0}),window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",qe),window.addEventListener("resize",qe,{passive:!0}),m.addEventListener("webglcontextlost",()=>{Oe=!0;for(let e of re)e.lost(),e.ctx.clearRect(0,0,e.canvas.width,e.canvas.height);for(let[e,t]of ee){let n=V(e);e.held=!1,n&&t.moved&&(n.style.translate=""),n&&t.scaled&&(n.style.scale="")}ee.clear(),Dt(),Qe=void 0}),{add:e=>{re.add(e),Ie=!0,R()},remove:e=>{re.delete(e),Z.delete(e),de.delete(e),e.button===!0&&(Ie=!0,R()),J.delete(e),lt.delete(e),e.near=void 0;let t=ee.get(e);if(t){ee.delete(e),e.held=!1;let o=V(e);o&&t.moved&&(o.style.translate=""),o&&t.scaled&&(o.style.scale="")}let n=ue.get(e);n&&(ue.delete(e),clearTimeout(n.timer),a.deleteTexture(n.pic.tex));let s=De.get(e);s&&(De.delete(e),a.deleteTexture(s.back.tex),a.deleteTexture(s.front.tex))},wake:R,drive:e=>(Be.add(e),Oe?Dt():R(),()=>void Be.delete(e)),resolveColor:lo}}var Qe;function Ho(){return typeof window>"u"?null:(Qe===void 0&&(Qe=Co()),Qe)}export{Ne as a,Ae as b,gt as c,qt as d,Fo as e,z as f,No as g,E as h,te as i,Eo as j,Ao as k,pt as l,Go as m,Po as n,Do as o,zo as p,Uo as q,Oo as r,Xo as s,Ge as t,x as u,Je as v,_o as w,Io as x,Wo as y,Bo as z,Ho as A};
