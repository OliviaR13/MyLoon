/* glass-sweep, 编译自 https://github.com/bilalgursen/liquid-glass @f7f7c29 (src/components/liquid-glass/glass-sweep.ts)，请勿手改。
   MIT License
   
   Copyright (c) 2026 Bilal Abdullah Gürşen
   
   Permission is hereby granted, free of charge, to any person obtaining a copy
   of this software and associated documentation files (the "Software"), to deal
   in the Software without restriction, including without limitation the rights
   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
   copies of the Software, and to permit persons to whom the Software is
   furnished to do so, subject to the following conditions:
   
   The above copyright notice and this permission notice shall be included in all
   copies or substantial portions of the Software.
   
   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
   SOFTWARE.
   其中注明移植自 glimm (MIT, Noman Ijaz)。 */
var Vt=t=>!!t&&t!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(t)&&!/\/\s*0\)$/.test(t);function St(t,e){let n=[],o=0,a=0;for(let i=0;i<t.length;i++){let d=t[i];d==="("?o++:d===")"?o--:d===e&&o===0&&(n.push(t.slice(a,i)),a=i+1)}return n.push(t.slice(a)),n.map(i=>i.trim()).filter(Boolean)}var Yt=(t,e)=>t.endsWith("%")?e*parseFloat(t)/100:parseFloat(t)||0;function Dt(t,e){if(!t)return e/2;let n=/^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(t);return n?e*Number(n[1])/100+(n[2]==="-"?-1:1)*Number(n[3]):/^-?[\d.]/.test(t)?Yt(t,e):t==="left"||t==="top"?0:t==="right"||t==="bottom"?e:e/2}function Pn(t,e,n){let[o,a,i,d]=St(t," ");return d?[o==="right"?e-Dt(a,e):Dt(a,e),i==="bottom"?n-Dt(d,n):Dt(d,n)]:((o==="top"||o==="bottom"||a==="left"||a==="right")&&([o,a]=[a,o]),[Dt(o,e),Dt(a,n)])}var ea=new WeakMap;function zt(t,e=""){let n=ea.get(t);if(n&&n.key===e)return n.ok;let o=!1;try{let a=document.createElement("canvas");a.width=a.height=1;let i=a.getContext("2d",{willReadFrequently:!0});i&&(i.drawImage(t,0,0,1,1),i.getImageData(0,0,1,1),o=!0)}catch{}return ea.set(t,{key:e,ok:o}),o}var Cn=new WeakMap;function Fn(t,e){if(t.complete)return t.naturalWidth>0;if(!e)return!1;let n=Cn.get(t);if(!n){let o=n=new Set;Cn.set(t,o),t.addEventListener("load",()=>{Cn.delete(t),o.forEach(a=>a())},{once:!0})}return n.add(e),!1}var _a=t=>{try{let e=new URL(t,location.href);return e.protocol==="data:"||e.protocol==="blob:"||e.origin===location.origin}catch{return!1}},cn=new Map;function la(t){let e=cn.get(t);return e||(cn.size>200&&cn.clear(),e=new Image,_a(t)||(e.crossOrigin="anonymous"),e.decoding="async",e.src=t,cn.set(t,e)),e}function ta(t,e,n,o,a,i,d){let h=d.objectFit,s=a.w,l=a.h;if(h!=="fill"){let E=Math.min(a.w/n,a.h/o),A=h==="cover"?Math.max(a.w/n,a.h/o):h==="none"?1:h==="scale-down"?Math.min(1,E):E;s=n*A,l=o*A}let[p,f]=Pn(d.objectPosition,a.w-s,a.h-l),b=i>0||s>a.w+.5||l>a.h+.5;b&&(t.save(),t.beginPath(),t.roundRect(a.x,a.y,a.w,a.h,i),t.clip()),t.drawImage(e,a.x+p,a.y+f,s,l),b&&t.restore()}var na=new WeakMap,aa=!1;function Ua(t,e,n,o,a,i){if(aa)return;let d=`${n}|${i}|${Math.round(o.w)}x${Math.round(o.h)}`,h=na.get(e);if(!h||h.key!==d){let s=e.cloneNode(!0),l=[e,...e.querySelectorAll("*")],p=[s,...s.querySelectorAll("*")];l.forEach((b,E)=>{let A=getComputedStyle(b),B=p[E];B.removeAttribute("class"),B.style.fill=A.fill,B.style.stroke=A.stroke,B.style.animation="none"}),s.setAttribute("xmlns","http://www.w3.org/2000/svg"),s.setAttribute("width",String(o.w)),s.setAttribute("height",String(o.h)),s.style.color=n;let f=new Image;f.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(s))}`,h={key:d,image:f},na.set(e,h)}Fn(h.image,a)&&(zt(h.image)?t.drawImage(h.image,o.x,o.y,o.w,o.h):aa=!0)}function ra(t,e){let n=[];for(let o of t){let a=St(o," "),i=[];for(;a.length&&/^-?[\d.]+(%|px)$/.test(a[a.length-1]);)i.unshift(a.pop());if(!a.length)continue;let d=a.join(" ").replace(/currentcolor/gi,e);i.length||n.push({color:d,at:null,px:!1});for(let h of i)n.push({color:d,at:parseFloat(h),px:h.endsWith("px")})}return n.length>1?n:null}function Na(t,e){let n=/^url\((['"]?)(.*)\1\)$/.exec(t);if(n)return{kind:"url",src:n[2]};let o=/^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(t);if(!o)return null;let a=!!o[1],i=St(o[3],","),d=i[0]??"",h=d.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i,"").trim(),s=h===""&&d!=="";if(o[2]==="linear"){let A=Math.PI,B="",z=s;if(/^to\s/.test(h)){let M=/top/.test(h)?"t":/bottom/.test(h)?"b":"",y=/left/.test(h)?"l":/right/.test(h)?"r":"";M&&y?B=M+y:A={t:0,r:Math.PI/2,b:Math.PI,l:Math.PI*1.5}[M||y]??Math.PI,z=!0}else if(/^-?[\d.]+(deg|grad|rad|turn)$/.test(h)){let M=parseFloat(h);A=h.endsWith("turn")?M*Math.PI*2:h.endsWith("grad")?M*Math.PI/200:h.endsWith("rad")?M:M*Math.PI/180,z=!0}let C=ra(z?i.slice(1):i,e);return C&&{kind:"linear",repeating:a,stops:C,angle:A,corner:B}}let l=s||/^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(h),[p="",f="center"]=l?h.split(/\s*\bat\s+/):[],b=p.match(/-?[\d.]+(px|%)/g)??[],E=ra(l?i.slice(1):i,e);return E&&{kind:"radial",repeating:a,stops:E,circle:/circle/.test(p)||b.length===1,extent:/(closest|farthest)-(side|corner)/.exec(p)?.[0]??"farthest-corner",size:b,at:f}}var hn=new Map;function Wa(t){let e=t.backgroundImage,n=/currentcolor/i.test(e)?`${e}|${t.color}`:e,o=hn.get(n);return o||(hn.size>300&&hn.clear(),o=St(e,",").map(a=>Na(a,t.color)),hn.set(n,o)),o}function oa(t){let e=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(t);if(e)return`rgba(${e[1]}, ${e[2]}, ${e[3]}, 0)`;let n=/^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(t);return n?`${n[1]} / 0)`:t}function ia(t,e,n,o=1){let a=t.map(p=>p.at===null?null:p.px?p.at/Math.max(e,1e-6):p.at/100);a[0]===null&&(a[0]=0),a[a.length-1]===null&&(a[a.length-1]=1);for(let p=1;p<a.length;p++){if(a[p]===null){let f=p;for(;a[f]===null;)f++;let b=a[p-1],E=Math.max(a[f],b);for(let A=p;A<f;A++)a[A]=b+(E-b)*(A-p+1)/(f-p+1)}a[p]=Math.max(a[p],a[p-1])}let i=[];t.forEach((p,f)=>{let b=a[f],E=t[f-1],A=t[f+1],B=!Vt(p.color),z=B&&!!E&&Vt(E.color),C=B&&!!A&&Vt(A.color);z&&i.push([b,oa(E.color)]),C&&i.push([b,oa(A.color)]),!z&&!C&&i.push([b,p.color])});let d=i[0][0],h=i[i.length-1][0],s=h-d;if(n&&s>1e-4){let p=Math.floor(-d/s),f=Math.ceil((o-d)/s)-p;if(f>200)return null;let b=i;i=[];for(let E=p;E<p+f;E++)for(let[A,B]of b)i.push([A+E*s,B]);d+=p*s,h=d+f*s}let l=Math.max(h-d,.02/Math.max(e,1e-6));return{from:d,to:d+l,stops:i.map(([p,f])=>[Math.min(1,Math.max(0,(p-d)/l)),f])}}function Ia(t,e,n,o){if(e.kind==="linear"){let A=e.angle;if(e.corner){let I=Math.atan2(o,n);A={tr:I,br:Math.PI-I,bl:Math.PI+I,tl:-I}[e.corner]??I}let B=Math.sin(A),z=Math.cos(A),C=Math.abs(n*B)+Math.abs(o*z),M=ia(e.stops,C,e.repeating);if(!M)return;let y=I=>n/2+B*C*(I-.5),R=I=>o/2-z*C*(I-.5),w=t.createLinearGradient(y(M.from),R(M.from),y(M.to),R(M.to));for(let[I,W]of M.stops)w.addColorStop(I,W);t.fillStyle=w,t.fillRect(0,0,n,o);return}let[a,i]=Pn(e.at,n,o),d=[Math.abs(a),Math.abs(n-a)],h=[Math.abs(i),Math.abs(o-i)],s=e.extent.startsWith("closest")?Math.min:Math.max,l=s(...d),p=s(...h);if(e.size.length?(l=Yt(e.size[0],n),p=e.size[1]?Yt(e.size[1],o):l):e.circle?l=p=e.extent.endsWith("corner")?Math.hypot(l,p):s(l,p):e.extent.endsWith("corner")&&(l*=Math.SQRT2,p*=Math.SQRT2),l<.01||p<.01)return;let f=ia(e.stops,l,e.repeating,Math.hypot(Math.max(...d)/l,Math.max(...h)/p));if(!f)return;let b=Math.max(0,l*f.from),E=t.createRadialGradient(0,0,b,0,0,Math.max(l*f.to,b+.001));for(let[A,B]of f.stops)E.addColorStop(A,B);t.save(),t.translate(a,i),t.scale(1,p/l),t.fillStyle=E,t.fillRect(-a,-i*l/p,n,o*l/p),t.restore()}function Oa(t,e,n,o,a){let i=Wa(e),d=St(e.backgroundSize,","),h=St(e.backgroundPosition,","),s=St(e.backgroundRepeat,",");for(let l=i.length-1;l>=0;l--){let p=i[l];if(!p)continue;let f=null,b=n.w,E=n.h;if(p.kind==="url"){if(f=la(p.src),!Fn(f,a)||!zt(f))continue;b=f.naturalWidth,E=f.naturalHeight}let A=d[l%d.length]??"auto";if(A==="cover"||A==="contain"){let $=(A==="cover"?Math.max:Math.min)(n.w/b,n.h/E);b*=$,E*=$}else{let[$="auto",H="auto"]=St(A," "),D=b/E;$!=="auto"&&(b=Yt($,n.w)),H!=="auto"&&(E=Yt(H,n.h)),f&&$!=="auto"&&H==="auto"&&(E=b/D),f&&$==="auto"&&H!=="auto"&&(b=E*D)}if(!(b>=.5&&E>=.5))continue;let[B,z]=Pn(h[l%h.length]??"0% 0%",n.w-b,n.h-E),C=s[l%s.length]??"repeat",[M,y=M]=C.split(" "),R=C!=="repeat-y"&&M!=="no-repeat",w=C!=="repeat-x"&&y!=="no-repeat",I=n.x+B,W=n.y+z,O=R?Math.floor((o.x-I)/b):0,Q=R?Math.floor((o.x+o.w-I-.01)/b):0,re=w?Math.floor((o.y-W)/E):0,ae=w?Math.floor((o.y+o.h-W-.01)/E):0;if(!((Q-O+1)*(ae-re+1)>400))try{for(let $=re;$<=ae;$++)for(let H=O;H<=Q;H++)t.save(),t.translate(I+H*b,W+$*E),f?t.drawImage(f,0,0,b,E):Ia(t,p,b,E),t.restore()}catch{t.restore()}}}function Ha(t,e,n,o,a,i,d,h){let s=e.textContent??"",l=s.replace(/\s+/g," ").trim();if(!l)return;h.selectNodeContents(e);let p=[...h.getClientRects()].filter(y=>y.width>.5);if(!p.some(d))return;let f=n.textTransform;f==="uppercase"?l=l.toLocaleUpperCase(i):f==="lowercase"?l=l.toLocaleLowerCase(i):f==="capitalize"&&(l=l.replace(/(^|\s)(\S)/g,(y,R,w)=>R+w.toUpperCase()));let b=n.direction==="rtl";t.font=`${n.fontStyle} ${n.fontWeight} ${n.fontSize} ${n.fontFamily}`,"letterSpacing"in t&&(t.letterSpacing=n.letterSpacing==="normal"?"0px":n.letterSpacing),t.direction=b?"rtl":"ltr",t.textAlign="left",t.fillStyle=n.color,t.textBaseline="alphabetic";let E=t.measureText("Hg\u0130\u015F"),A=E.fontBoundingBoxAscent,B=E.fontBoundingBoxDescent,z=t.measureText(" ").width,C=l.split(" "),M=0;p.forEach((y,R)=>{let w="";if(R===p.length-1)w=C.slice(M).join(" ");else for(;M<C.length;){let O=w?`${w} ${C[M]}`:C[M];if(w&&t.measureText(O).width>y.width+1)break;w=O,M++}if(!w||!d(y))return;let I=R===0&&!b&&/^\s/.test(s)&&y.width-t.measureText(w).width>z*.5?z:0,W=y.top-a+(y.height-(A+B))/2+A;t.fillText(w,y.left-o+I,W)})}var ht;function Xa(t,e,n,o){let a=t.getTransform(),i=a.a,d=a.d,h=Math.max(0,Math.floor(e.x*i+a.e)),s=Math.max(0,Math.floor(e.y*d+a.f)),l=Math.min(t.canvas.width,Math.ceil((e.x+e.w)*i+a.e))-h,p=Math.min(t.canvas.height,Math.ceil((e.y+e.h)*d+a.f))-s;if(l<1||p<1)return;let f=Math.ceil(o*i*3);ht??=document.createElement("canvas"),ht.width=l+2*f,ht.height=p+2*f;let b=ht.getContext("2d");b&&(b.imageSmoothingEnabled=!1,b.drawImage(t.canvas,h,s,l,p,f,f,l,p),b.drawImage(ht,f,f,1,p,0,f,f,p),b.drawImage(ht,f+l-1,f,1,p,f+l,f,f,p),b.drawImage(ht,0,f,l+2*f,1,0,0,l+2*f,f),b.drawImage(ht,0,f+p-1,l+2*f,1,0,f+p,l+2*f,f),t.save(),t.beginPath(),t.roundRect(e.x,e.y,e.w,e.h,n),t.clip(),t.setTransform(1,0,0,1,0,0),t.globalAlpha=1,t.clearRect(h,s,l,p),t.filter=`blur(${o*i}px)`,t.drawImage(ht,h-f,s-f),t.restore())}function qa(t,e){let n=t.position!=="static",o=(n||e)&&t.zIndex!=="auto"&&parseInt(t.zIndex,10)||0;return o?[o<0?0:3,o]:[n||t.opacity!=="1"||t.transform!=="none"||t.filter!=="none"||t.isolation==="isolate"||(t.backdropFilter||"none")!=="none"?2:1,0]}function $a(t,e){if(!t||t==="none")return null;let n=/^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(t);if(n){let B=new Path2D;return B.addPath(new Path2D(n[1]),new DOMMatrix().translate(e.x,e.y)),B}let o=/^inset\((.*)\)$/s.exec(t);if(!o)return null;let[a,i=""]=o[1].split(/\s+round\s+/),d=(B,z)=>B.endsWith("%")?parseFloat(B)/100*z:parseFloat(B)||0,h=a.trim().split(/\s+/),s=d(h[0],e.h),l=d(h[1]??h[0],e.w),p=d(h[2]??h[0],e.h),f=d(h[3]??h[1]??h[0],e.w),b=Math.max(0,e.w-f-l),E=Math.max(0,e.h-s-p),A=new Path2D;return A.roundRect(e.x+f,e.y+s,b,E,Math.min(i?d(i.trim().split(/\s+/)[0],Math.min(b,E)):0,b/2,E/2)),A}var sa=t=>t.width<=0||t.height<=0||t.width<=1&&t.height<=1,Ln;function Va(t){if(Ln?.of===t)return Ln.is;let e;try{e=Intl.getCanonicalLocales(t)[0]}catch{}return Ln={of:t,is:e},e}function dn(t,e,n){let{origin:o,region:a,pinnedIn:i,skip:d,onStale:h,cacheKey:s=document.documentElement.className,found:l}=n,p=o.left,f=o.top,b=[],E=M=>!a||M.right>a.left&&M.left<a.right&&M.bottom>a.top&&M.top<a.bottom,A=Va(document.documentElement.lang),B=document.createRange(),z=(M,y,R=!1,w=getComputedStyle(M),I)=>{if(d?.(M)||w.display==="none"||w.visibility==="hidden")return;let W=y*Number(w.opacity);if(W<.01)return;if(!R&&M!==e&&(w.position==="fixed"||w.position==="sticky")){b.push({element:M,opacity:y}),l?.pinned.push(M);return}let O=()=>{let $=/flex|grid/.test(w.display),H=[];for(let D of M.childNodes){if(!(D instanceof Element)){H.push({node:D,childStyle:null,layer:1,z:0});continue}let ee=getComputedStyle(D),he;if(ee.position!=="fixed"&&ee.position!=="sticky"&&ee.display!=="contents"&&(he=D.getBoundingClientRect(),sa(he)||!E(he)))continue;let[oe,j]=qa(ee,$);H.push({node:D,childStyle:ee,layer:oe,z:j,rect:he})}H.sort((D,ee)=>D.layer-ee.layer||D.z-ee.z);for(let{node:D,childStyle:ee,rect:he}of H)ee?z(D,W,!1,ee,he):D.nodeType===Node.TEXT_NODE&&(t.globalAlpha=W,Ha(t,D,w,p,f,A,E,B))};if(w.display==="contents"){O();return}let Q=I??M.getBoundingClientRect();if(sa(Q)||!E(Q))return;if(l){if(R)l.touched=!0;else if(!l.loose){let $=M.style;l.loose=w.animationName!=="none"||w.backgroundImage!=="none"&&w.backgroundAttachment.includes("fixed")||!!$&&!!($.transform||$.translate||$.rotate||$.scale)}}let re={x:Q.left-p,y:Q.top-f,w:Q.width,h:Q.height},ae=$a(w.clipPath,re);ae&&(t.save(),t.clip(ae));try{C(M,w,Q,re,W,O)}finally{ae&&t.restore()}},C=(M,y,R,w,I,W)=>{let O=Math.min(parseFloat(y.borderTopLeftRadius)||0,R.width/2,R.height/2),Q=/blur\(([\d.]+)px\)/.exec(y.backdropFilter);Q&&Xa(t,w,O,Number(Q[1])),t.globalAlpha=I;let re=y.backgroundClip!=="text";if(re&&Vt(y.backgroundColor)&&(t.beginPath(),t.roundRect(w.x,w.y,w.w,w.h,O),t.fillStyle=y.backgroundColor,t.fill()),re&&y.backgroundImage!=="none"){let H={...w};a&&(H.x=Math.max(w.x,a.left-p),H.y=Math.max(w.y,a.top-f),H.w=Math.min(w.x+w.w,a.right-p)-H.x,H.h=Math.min(w.y+w.h,a.bottom-f)-H.y);let D=y.backgroundAttachment.includes("fixed")?{x:-p,y:-f,w:innerWidth,h:innerHeight}:w;t.save(),t.beginPath(),t.roundRect(w.x,w.y,w.w,w.h,O),t.clip(),Oa(t,y,D,H,h),t.restore()}let ae=parseFloat(y.borderTopWidth)||0;if(ae>0&&y.borderTopStyle!=="none"&&Vt(y.borderTopColor)&&(t.beginPath(),t.roundRect(w.x+ae/2,w.y+ae/2,w.w-ae,w.h-ae,Math.max(0,O-ae/2)),t.lineWidth=ae,t.strokeStyle=y.borderTopColor,t.setLineDash(y.borderTopStyle==="dashed"?[4,3]:[]),t.stroke(),t.setLineDash([])),M instanceof SVGSVGElement){Ua(t,M,y.color,w,h,s);return}if(M instanceof HTMLCanvasElement){M.width&&M.height&&zt(M)&&t.drawImage(M,w.x,w.y,w.w,w.h);return}if(M instanceof HTMLImageElement){let H=M.currentSrc||M.src;if(!H)return;let D=M.complete&&M.naturalWidth&&zt(M,H)?M:la(H);Fn(D,h)&&zt(D,H)&&ta(t,D,D.naturalWidth,D.naturalHeight,w,O,y);return}if(M instanceof HTMLVideoElement){M.readyState>=2&&M.videoWidth&&zt(M,M.currentSrc)&&ta(t,M,M.videoWidth,M.videoHeight,w,O,y);return}let $=M!==e&&y.overflow!=="visible"&&M!==document.body&&M!==document.documentElement;$&&(t.save(),t.beginPath(),t.roundRect(w.x,w.y,w.w,w.h,O),t.clip()),W(),$&&t.restore()};z(e,1);for(let M=0;M<b.length;M++){if(i){let y=b[M].element.getBoundingClientRect();if(!(y.right>i.left&&y.left<i.right&&y.bottom>i.top&&y.top<i.bottom))continue}z(b[M].element,b[M].opacity,!0)}t.globalAlpha=1}function Kt(t,e,{omega:n,zeta:o},a){let i=t.x-e;if(o>.9995){let s=t.v+n*i,l=Math.exp(-n*a);t.x=e+(i+s*a)*l,t.v=(t.v-n*s*a)*l}else{let s=n*Math.sqrt(1-o*o),l=(t.v+o*n*i)/s,p=Math.exp(-o*n*a),f=Math.cos(s*a),b=Math.sin(s*a),E=(i*f+l*b)*p;t.x=e+E,t.v=p*s*(l*f-i*b)-o*n*E}let d=Math.max(1,Math.abs(e)),h=Math.abs(t.x-e)<5e-4*d&&Math.abs(t.v)<.005*d;return h&&(t.x=e,t.v=0),!h}var jt={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},le={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1},Dn={...jt,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},ua={...jt,stack:3.5,hold:.5},Ur={...Dn,stack:ua.stack,hold:ua.hold},De={on:!0,strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42};var ve={on:!0,smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},dt={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function Ya(t){return dt.on?Math.min(Math.max(dt.reach*t,dt.reachMin),Math.max(dt.reachMin,dt.reachMax)):0}var Bn=new WeakSet;function ca(t,e,n=.55){return e>0?Math.sign(t)*e*(1-1/(Math.abs(t)*n/e+1)):0}var ha=(t,e,n)=>t+(e-t)*n,F=(t,e=0,n=1)=>Math.max(e,Math.min(n,t)),fn=(t,e,n)=>{let o=F((n-t)/(e-t));return o*o*(3-2*o)};var Ka=t=>!!t&&t!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(t)&&!/\/\s*0\)$/.test(t);function pn(t){for(let e=t;e;e=e.parentElement){let n=getComputedStyle(e).backgroundColor;if(Ka(n))return n}return getComputedStyle(document.documentElement).colorScheme.includes("dark")?"black":"white"}var ja=120,da=["uDrops[0]","uDrops[1]","uDrops[2]","uDrops[3]"],Za=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,Ja=`#version 300 es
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
`;function Qa(){let t=document.createElement("canvas"),e=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!e)return null;let n=(r,u)=>{let g=e.createShader(r);return g?(e.shaderSource(g,u),e.compileShader(g),g):null},o=n(e.VERTEX_SHADER,Za),a=n(e.FRAGMENT_SHADER,Ja),i=e.createProgram();if(!o||!a||!i)return null;if(e.attachShader(i,o),e.attachShader(i,a),e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS)){for(let r of[o,a])e.getShaderParameter(r,e.COMPILE_STATUS)||console.warn("[liquid-glass] shader failed to compile",e.getShaderInfoLog(r));return null}e.useProgram(i),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let d=e.getAttribLocation(i,"a");e.enableVertexAttribArray(d),e.vertexAttribPointer(d,2,e.FLOAT,!1,0,0);let h=()=>{let r=document.createElement("canvas");return{canvas:r,ctx:r.getContext("2d")}},s=r=>{e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,r?e.LINEAR_MIPMAP_LINEAR:e.LINEAR)},l=r=>{let u=e.createTexture();return e.bindTexture(e.TEXTURE_2D,u),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),s(r),r&&e.generateMipmap(e.TEXTURE_2D),u},p=(r,u,g)=>{let x=u.width,c=u.height;!r.tex||r.w!==x||r.h!==c?(r.tex&&e.deleteTexture(r.tex),r.tex=e.createTexture(),e.bindTexture(e.TEXTURE_2D,r.tex),s(g),e.texStorage2D(e.TEXTURE_2D,g?Math.floor(Math.log2(Math.max(x,c)))+1:1,e.RGBA8,x,c),r.w=x,r.h=c):e.bindTexture(e.TEXTURE_2D,r.tex),e.texSubImage2D(e.TEXTURE_2D,0,0,0,e.RGBA,e.UNSIGNED_BYTE,u),g&&e.generateMipmap(e.TEXTURE_2D)},f=h(),b=h();if(!f.ctx||!b.ctx)return null;let E=12,A=new Map,B=0,z=(r,u)=>{let g=h();return g.canvas.width=r,g.canvas.height=u,g},C=(r,u,g,x)=>{let c=`${r}x${u}|${g}x${x}`,m=A.get(c);if(!m){if(A.size>=E){let v="",L=1/0;for(let[q,T]of A)T.used<L&&([v,L]=[q,T.used]);let N=A.get(v);for(let q of N?[N.back,N.front]:[])q&&(q.canvas.width=q.canvas.height=0);A.delete(v)}A.set(c,m={back:z(r,u),front:null,used:0})}return g&&!m.front&&(m.front=z(g,x)),m.used=++B,m},M={most:2},y=(r,u)=>{let g=r.refraction;if(!g||r.blob?.material||F(g.blurMix??1)<1)return 0;let x=Math.max(0,g.blur??0)*Math.min(1,Math.max(.05,r.tune?.frostEdge??1))*u;return x>0?F(Math.floor(Math.log2(x*.8)-.5),0,M.most):0},R=new Map,w=h();if(!w.ctx)return null;let I=[],W=new Map,O=.5,Q=400,re=2e3,ae=!1,$=!1,H={back:l(!0),front:l(!1)};e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,H.front),e.activeTexture(e.TEXTURE0);let D=120;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.uniform1i(e.getUniformLocation(i,"uBack"),0),e.uniform1i(e.getUniformLocation(i,"uFront"),1),e.uniform1i(e.getUniformLocation(i,"uAround"),2);let ee={area:15e4,sigma:5,texel:2.5,most:3};e.uniform1i(e.getUniformLocation(i,"uFrostPic"),3);let he=e.getUniformLocation(i,"uFrostPass"),oe=0,j={tex:null,fbo:null,w:0,h:0,broken:!1},Ce=(r,u)=>{if(j.broken)return!1;if(j.tex&&j.w>=r&&j.h>=u)return!0;let g=Math.max(j.w,r),x=Math.max(j.h,u);return j.tex&&e.deleteTexture(j.tex),j.tex=e.createTexture(),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,j.tex),s(!1),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA8,g,x),j.fbo??=e.createFramebuffer(),e.bindFramebuffer(e.FRAMEBUFFER,j.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,j.tex,0),j.broken=e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE,e.bindFramebuffer(e.FRAMEBUFFER,null),j.w=g,j.h=x,!j.broken},Me=new Map,ie=r=>(Me.has(r)||Me.set(r,e.getUniformLocation(i,r)),Me.get(r)??null),G=[],_=[],J=[],S=(r,u,g,x,c)=>{_.push(r),J.push(g===void 0?1:x===void 0?2:c===void 0?3:4),G.push(u,g??0,x??0,c??0)},Ge=new Map,Re=()=>{for(let r=0;r<_.length;r++){let u=r*4,g=G[u],x=G[u+1],c=G[u+2],m=G[u+3],v=Ge.get(_[r]);if(v&&v[0]===g&&v[1]===x&&v[2]===c&&v[3]===m)continue;v?[v[0],v[1],v[2],v[3]]=[g,x,c,m]:Ge.set(_[r],v=[g,x,c,m]);let L=ie(_[r]);J[r]===1?e.uniform1f(L,g):J[r]===2?e.uniform2f(L,g,x):J[r]===3?e.uniform3f(L,g,x,c):e.uniform4f(L,g,x,c,m)}},Rt=new WeakMap,ue=new Set,at=window.matchMedia("(prefers-reduced-motion: reduce)"),Ve=!1,nt=document.createElement("canvas");nt.width=nt.height=1;let Ye=nt.getContext("2d",{willReadFrequently:!0}),ft=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,rt=new Map,We=r=>{if(!Ye)return[1,1,1,1];let u=ft.test(r)&&!/currentcolor/i.test(r),g=u?rt.get(r):void 0;if(g)return[g[0],g[1],g[2],g[3]];let x=document.createElement("span");x.style.color=r,document.body.appendChild(x);let c=getComputedStyle(x).color;x.remove(),Ye.clearRect(0,0,1,1),Ye.fillStyle=c,Ye.fillRect(0,0,1,1);let[m,v,L,N]=Ye.getImageData(0,0,1,1).data;return u&&(rt.size>400&&rt.clear(),rt.set(r,[m/255,v/255,L/255,N/255])),[m/255,v/255,L/255,N/255]},fe={x:0,y:0,active:!1,moved:!1,mix:0},de={x:0,y:0,over:null,id:-1},me=new Map,mt=!1,Ee=r=>r.canvas.parentElement,Ie=r=>!!r.blob&&Math.abs(de.x-(r.sx-r.bodyX+r.blob.x))<=r.blob.hx&&Math.abs(de.y-(r.sy+r.blob.y))<=r.blob.hy,Ke=(r,u)=>{if((Math.abs(de.x-u.sx)>u.hx||Math.abs(de.y-u.sy)>u.hy)&&!Ie(u))return!1;if(u.free)return!0;let g=Ee(r);return!!g&&de.over instanceof Node&&g.contains(de.over)&&!g.matches(':disabled, [data-disabled], [aria-disabled="true"]')},je=r=>{let u=Ee(r);for(let[g,x]of me){let c=Ee(g);if(g!==r&&!x.free&&g.visible&&u&&c&&c!==u&&u.contains(c)&&Ke(g,x))return!1}return!0},Ze=(r,u,g)=>{let x=me.get(r);if(!x)return!1;let c=x.press||x.key,m=De.on&&c?De.press:0;if(g){let v=x.glow.x!==m;return x.glow.x=m,x.glow.v=0,v}return Kt(x.glow,m,c?{omega:2*Math.PI/Math.max(De.rise,.01),zeta:F(1-De.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(De.fade,.01),zeta:1},u)},Je=":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])",Te=new Map,_e=r=>{if(r<=0)return jt;if(r>=1)return Dn;let u={...jt};for(let g of Object.keys(u))u[g]=ha(jt[g],Dn[g],r);return u},ot=(r,u,g,x)=>{let c=Ee(r);if(!c)return null;let m=Te.get(r);m||Te.set(r,m={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1});let v=c.getBoundingClientRect();m.glow.x<.08&&(m.spread.x=m.spread.v=0),m.x=u===void 0?0:F(u-(v.left+v.width/2),-v.width/2,v.width/2),m.y=g===void 0?0:F(g-(v.top+v.height/2),-v.height/2,v.height/2),m.choice=!!x,m.height=(x??c).offsetHeight,m.small=x?0:1-fn(2,2.4,c.offsetWidth/Math.max(m.height,1));let L=_e(m.small);return m.level=Math.min(Math.max(m.glow.x,0)+(x?L.select:1),L.stack),m.hold=L.hold,Se(),m},lt=(r,u,g)=>{let x=Te.get(r);if(!x)return!1;if(g){let q=x.glow.x!==0;return x.glow.x=x.glow.v=x.spread.x=x.spread.v=x.hold=0,q}let c=x.by!==-1||x.key||x.hold>0,m=x.hold>0;x.hold=Math.max(0,x.hold-u);let v=_e(x.small),L=Kt(x.glow,c?x.level:0,{omega:c?v.riseSpeed:v.fadeSpeed,zeta:1},u),N=Kt(x.spread,c||x.glow.x>.004?1:0,{omega:v.spreadSpeed,zeta:1},u);return m||L||N&&x.glow.x>.004},pt=r=>{let u=Te.get(r);if(!u||u.glow.x<=.004)return;let g=_e(u.small),x=Math.max(.5,r.grow??1),c=F(u.spread.x),m=u.choice?g.selectReach+g.selectSpread*c:g.reach+g.spread*c;return{x:u.x/x,y:u.y/x,r:u.height*m,amount:Math.max(0,u.glow.x)*g.amount,blob:1}},Ue=new Map,gt=r=>{let u=Ue.get(r);return u||Ue.set(r,u={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:"",scaled:""}),u},bt=(r,u)=>{let g=r.getBoundingClientRect();return{x:g.left+g.width/2-u.x.x,y:g.top+g.height/2-u.y.x}},Et=(r,u)=>{u.by=null,r.held=!1},k=(r,u,g)=>{let x=Ue.get(r);if(!x&&r.grow===void 0)return!1;let c=Ee(r);if(!c)return!1;let m=x??gt(r);m.by&&(r.pull!==!0||!ve.on)&&Et(r,m);let v=1,L=1,N=!1;if(g)m.x.x=m.x.v=m.y.x=m.y.v=m.driftX=m.driftY=0;else if(m.by||m.x.x!==0||m.y.x!==0||m.x.v!==0||m.y.v!==0||m.driftX!==0||m.driftY!==0){let st=Math.max(c.offsetWidth,1),Qe=Math.max(c.offsetHeight,1),Pe=Math.max(st,Qe),xt=Pe<=ve.smallUntil,Ot=0,Ne=0,be=m.by;if(be){let Fe=bt(c,m),ye=xt?be.nowX-be.x-(Fe.x-be.cx):be.nowX-F(be.nowX,Fe.x-st/2,Fe.x+st/2),Xe=xt?be.nowY-be.y-(Fe.y-be.cy):be.nowY-F(be.nowY,Fe.y-Qe/2,Fe.y+Qe/2),Bt=xt?ve.smallReach+ve.smallReachPerPx*Pe:Math.min(ve.reachMax,ve.reach+ve.reachPerPx*Pe);Ot=ca(ye,Bt,ve.resistance),Ne=ca(Xe,Bt,ve.resistance),u>0&&(m.driftX+=((Fe.x-be.lastX)/u-m.driftX)*Math.min(1,u*ve.driftIn),m.driftY+=((Fe.y-be.lastY)/u-m.driftY)*Math.min(1,u*ve.driftIn)),be.lastX=Fe.x,be.lastY=Fe.y}else m.driftX=Math.abs(m.driftX)<1?0:m.driftX*Math.exp(-u*ve.driftOut),m.driftY=Math.abs(m.driftY)<1?0:m.driftY*Math.exp(-u*ve.driftOut);let Ht=be?{omega:2*Math.PI/(ve.follow+ve.followPerPx*be.size),zeta:1}:{omega:2*Math.PI/ve.release,zeta:1-ve.releaseBounce},kt=Kt(m.x,Ot,Ht,u),on=Kt(m.y,Ne,Ht,u),sn=xt?ve.smallStretchMax:ve.stretchMax,Xt=(Fe,ye,Xe)=>Math.min(sn,ve.stretch*Math.abs(Fe.x)/ye+ve.stretchPerSpeed*Math.abs(Fe.v)+ve.stretchPerDrift*Math.abs(Xe)),qt=Xt(m.x,st,m.driftX),ut=Xt(m.y,Qe,m.driftY);v=(1+qt)/Math.sqrt(1+ut),L=(1+ut)/Math.sqrt(1+qt),N=!!be||kt||on||m.driftX!==0||m.driftY!==0}let q=Math.abs(m.x.x)>.01||Math.abs(m.y.x)>.01,T=`${m.x.x.toFixed(3)}px`,ne=`${m.y.x.toFixed(3)}px`,V=q?m.own?`calc(${m.own[0]} + ${T}) calc(${m.own[1]??"0px"} + ${ne})`:`${T} ${ne}`:"",U=r.grow??1,ge=Math.abs(v-1)<1e-4&&Math.abs(L-1)<1e-4,He=ge?U===1?"":U.toFixed(4):`${(U*v).toFixed(5)} ${(U*L).toFixed(5)}`;(V!==m.moved||He!==m.scaled)&&(N=!0),V!==m.moved&&(c.style.translate=m.moved=V),He!==m.scaled&&(c.style.scale=m.scaled=He);let Le=r.pulled??(r.pulled={x:0,y:0,sx:1,sy:1});return Le.x=q?m.x.x:0,Le.y=q?m.y.x:0,Le.sx=ge?1:v,Le.sy=ge?1:L,N},K=r=>{let u=fe.x-r.screenX,g=fe.y-r.screenY,x=Math.hypot(u,g),c=r.cursorLight?fe.mix:0;return{aim:c>0&&x>.5?Math.round(Math.atan2(g,u)*(360/Math.PI))*Math.PI/360:-Math.PI/2,mix:c}},Y=(r,u)=>{let g=De.on&&u.pointerLight!==!1?F(r.glow.x):0;if(g<=0)return null;let x=.2126*u.surface[0]+.7152*u.surface[1]+.0722*u.surface[2],c=r.onBlob&&r.blob?Math.max(r.blob.hx,r.blob.hy):Math.max(u.hx,u.hy),m=F(De.size*2*c,De.sizeMin,Math.max(De.sizeMin,De.sizeMax));return[r.x,r.y,m,g*F(ha(De.strengthDark,De.strength,fn(.25,.6,x)))]},te=4,pe=Array.from({length:te},(r,u)=>["uNear","uNearShape","uNearTint","uNearLine","uNearLook","uNearShade","uNearMirror","uNearGlow","uNearLight"].map(g=>`${g}[${u}]`)),xe=Array.from({length:te},(r,u)=>`uNearPair[${u}]`),Z=pe[0].length*4+2,X=r=>r.refraction?r.strength*Math.max(0,r.tune?.mirror??1)*F((1-r.refraction.frost)/.4):0,se=r=>{let u=r.reflection?F(r.reflection.height*le.reach,le.reachMin,Math.max(le.reachMin,le.reachMax)):0;return{deep:Math.max(.01,le.depth)*Math.max(1,Math.min(r.hx,r.hy,u||1/0)),reach:X(r)>0&&r.reflection?u:0,soft:Math.max(0,le.soft)*u}},ce=new Map,Oe=new Set,it=!1,Tt=(r,u)=>{let g=Ee(r);if(!g||!u||u.width<2||u.height<2)return null;let x=u.scale&&u.scale>0?u.scale:1,c=Math.max(0,Math.min(u.radius,u.hx-.5,u.hy-.5)),m=u.refraction?(u.band??0)*u.unit:0;return{v:r,m:u,host:g,g:x,sx:u.screenX,sy:u.screenY,x:u.screenX+u.bodyX*x,y:u.screenY,hx:Math.max(u.hx,.5*u.unit)*x,hy:Math.max(u.hy,.5*u.unit)*x,r:c*x,fr:Math.min(Math.max(c,m),Math.max(0,Math.min(u.hx,u.hy)-.5))*x,rest:ja*u.unit*x,du:u.unit*x}},Qt=(r,u,g,x,c)=>{let m=1/r.du,v=u.m,L=v.refraction,N=v.border?Math.max(0,v.borderWidth??1):0,q=v.border??v.color;c.push((u.x-r.sx)*m,(u.y-r.sy)*m,u.hx*m,u.hy*m),c.push(u.r*m,u.fr*m,Math.max(g*m,.001),Math.max(v.bevel,2)*u.du*m),c.push(v.color[0],v.color[1],v.color[2],L?F(L.frost):0),c.push(q[0],q[1],q[2],N>0?F(v.borderAlpha??1):0),c.push((L?.refract??0)*u.du*m,L?1:0,N*u.g*m,K(v).aim),c.push(v.shadow*v.strength,v.shadowSoftness*u.du*m,v.shadowOffset*u.du*m,u.du*m);let T=se(v),ne=X(r.m);c.push(T.deep*u.g*m,T.reach*u.g*m,T.soft*u.g*m,ne>0?X(v)/ne:0);let V=v.glow??pt(u.v);V?c.push((u.sx+V.x*u.g-r.sx)*m,(u.sy+V.y*u.g-r.sy)*m,V.r*u.g*m,Math.max(0,V.amount)):c.push(0,0,1,0);let U=me.get(u.v),ge=U?Y(U,v):null;ge?c.push((u.sx+ge[0]*u.g-r.sx)*m,(u.sy+ge[1]*u.g-r.sy)*m,ge[2]*u.g*m,ge[3]):c.push(0,0,1,0),c.push(r.host.compareDocumentPosition(u.host)&Node.DOCUMENT_POSITION_FOLLOWING?1:0,x)},Rn=r=>{let u=[],g=new Set;for(let v of ue){if(v.button!==!0||!v.visible)continue;g.add(v);let L=r.get(v);L===void 0&&r.set(v,L=v.lens(!1));let N=Tt(v,L);N&&u.push(N)}Oe=g;let x=new Set,c=new Set,m=new Set;for(let v of u){let L=[];for(let V of u){if(V===v||v.host.contains(V.host)||V.host.contains(v.host))continue;let U=Ya(Math.min(v.rest,V.rest));if(U<=0)continue;let ge=Math.max(Math.abs(V.x-v.x)-v.hx-V.hx,Math.abs(V.y-v.y)-v.hy-V.hy),He=U*(1-fn(.5,1,ge/U));He>.05&&L.push({b:V,gap:ge,k:He,join:(1-fn(U/4,U/2,ge))*F(dt.light)})}L.sort((V,U)=>V.gap-U.gap);let N=[],q=[];for(let{b:V,k:U,join:ge}of L.slice(0,te))Qt(v,V,U,ge,N),q.push(V.host);let T=ce.get(v.v);((T?.length??0)!==N.length||N.some((V,U)=>V!==T[U]))&&x.add(v.v),N.length?(ce.set(v.v,N),m.add(v.v)):ce.delete(v.v);let ne=v.v.near??[];(ne.length!==q.length||q.some(V=>!ne.includes(V)))&&(v.v.near=q.length?q:void 0,c.add(v.v))}for(let v of[...ce.keys()])m.has(v)||(ce.delete(v),x.add(v));return{changed:x,regrouped:c}},Ft=(r,u,g,x)=>{let c=x!==void 0?x:r.lens(u),m=Rt.get(r);if(m||Rt.set(r,m={sent:[],box:""}),!c||c.width<2||c.height<2){r.ctx.clearRect(0,0,r.canvas.width,r.canvas.height),m.sent.length=0;return}let v=`${c.left}|${c.top}|${c.width}|${c.height}`;if(v!==m.box){m.box=v;let P=r.canvas.style;P.left=`${c.left}px`,P.top=`${c.top}px`,P.width=`${c.width}px`,P.height=`${c.height}px`}let L=Math.min(window.devicePixelRatio||1,2),N=Math.max(2,Math.round(c.width*L)),q=Math.max(2,Math.round(c.height*L));(r.canvas.width!==N||r.canvas.height!==q)&&(r.canvas.width=N,r.canvas.height=q,m.sent.length=0);let T=c.unit,ne=c.refraction,V=!0,U,ge,He=!!ne&&ne.paint.length>1,Le=y(c,L);if(ne){U=R.get(r),U||R.set(r,U={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0});let P=performance.now(),Be=U.w===N&&U.h===q&&U.skip===Le;if(V=!g&&Be&&P-U.at<D,!V){let ke=Le?Math.max(2,Math.ceil(N/2**Le)):N,qe=Le?Math.max(2,Math.ceil(q/2**Le)):q,Ae=C(ke,qe,He?N:0,He?q:0);Ae.back.ctx.setTransform(1,0,0,1,0,0),Ae.back.ctx.clearRect(0,0,ke,qe),Le?Ae.back.ctx.setTransform(ke/c.width,0,0,qe/c.height,0,0):Ae.back.ctx.setTransform(L,0,0,L,0,0),He&&Ae.front&&(Ae.front.ctx.setTransform(1,0,0,1,0,0),Ae.front.ctx.clearRect(0,0,N,q),Ae.front.ctx.setTransform(L,0,0,L,0,0)),V=ne.paint(Ae.back.ctx,(Ae.front??b).ctx)===!1&&Be,V||(ge=Ae,U.w=N,U.h=q,U.skip=Le,U.at=P)}}G.length=_.length=J.length=0;let st=ne?F((1-ne.frost)/.4):0,Qe=c.strength*Math.max(0,c.tune?.mirror??1)*st,Pe=Qe>.001?c.reflection:void 0;if(u&&c.reflection&&!Pe){let P=W.get(r);P&&(P.due=!0)}let xt;if(Pe){let P=W.get(r);P||W.set(r,P={pic:{tex:null,w:0,h:0},w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1});let Be=P,ke=F(Pe.height*le.reach,le.reachMin,Math.max(le.reachMin,le.reachMax)),qe=Math.max(2,Math.ceil((c.width+2*ke)*O)),Ae=Math.max(2,Math.ceil((c.height+2*ke)*O)),ln=performance.now();if((u||Pe.live&&g||P.w!==qe||P.h!==Ae||P.reach!==ke)&&(P.due=!0),P.due&&P.w&&ae&&!Pe.live&&ln-P.at<re)P.busy=!0;else if(P.due&&P.w&&ln-P.at<Q)P.timer||(P.timer=window.setTimeout(()=>{Be.timer=0,W.get(r)===Be&&(r.repaint=!0,Se())},Q-(ln-P.at)));else if(P.due){P.due=!1,(w.canvas.width!==qe||w.canvas.height!==Ae)&&(w.canvas.width=qe,w.canvas.height=Ae);let un=w.ctx;un.setTransform(1,0,0,1,0,0),un.clearRect(0,0,qe,Ae),un.setTransform(O,0,0,O,ke*O,ke*O),Pe.paint(un,ke),xt=P,P.w=qe,P.h=Ae,P.at=ln,P.left=c.left,P.top=c.top,P.reach=ke,I.push(P),V=!1}S("uAroundBox",(P.left-c.left-P.reach)/T,(P.top-c.top-P.reach)/T,P.w/O/T,P.h/O/T),S("uAroundScale",O*T),S("uReach",ke/T)}else S("uAroundBox",0,0,1,1),S("uAroundScale",1),S("uReach",0);S("uTextured",ne?1:0),S("uRefract",ne?.refract??0),S("uMag",ne?.magnify??0),S("uDisp",ne?.dispersion??0),S("uBlurCenter",ne?.blurCenter??0),S("uBlurEdge",ne?.blurEdge??0),S("uBlurShift",Math.log2(Math.max(T*L/2.27,.001))),S("uFrost",ne?.frost??0),S("uBackSkip",Le),S("uFrostBlur",Math.max(0,ne?.blur??0)/T),S("uFrostMix",F(ne?.blurMix??1));let Ot=Math.max(0,ne?.radial??0);S("uRadial",Ot*window.innerWidth/T,Ot*window.innerHeight/T);let Ne=ne?.bezel&&ne.bezel.depth>0?ne.bezel:void 0;S("uBezel",Ne?Ne.depth/T:0,Ne?Ne.bend/T:0,Ne?F(Ne.zoom??1,.25,8):1,Ne?Math.max(0,Ne.split??0):0),S("uBezelShine",Ne?F(Ne.shine??0):0),S("uCssPx",1/T),S("uSize",N,q),S("uUnit",T*L),S("uDevicePx",1/(T*L)),S("uCenter",c.cx/T,c.cy/T),S("uHalf",Math.max(c.hx/T,.5),Math.max(c.hy/T,.5));let be=Math.max(0,Math.min(c.radius,c.hx-.5,c.hy-.5)/T);S("uRadius",be);let Ht=ne?Ne?Ne.depth/T:c.band??0:0;S("uBand",Ht);let kt=P=>Math.min(Math.max(P,Ht),Math.max(0,(Math.min(c.hx,c.hy)-.5)/T));S("uFieldRadius",kt(be));let[on,sn,Xt,qt]=c.corners?c.corners.map(P=>Math.max(0,Math.min(P,c.hx-.5,c.hy-.5)/T)):[be,be,be,be];S("uCorners",on,sn,Xt,qt),S("uFieldCorners",kt(on),kt(sn),kt(Xt),kt(qt)),S("uBodyX",c.bodyX/T),S("uDrop",(c.droplet?.x??0)/T,(c.droplet?.r??0)/T,(c.droplet?.k??0)/T);let ut=c.droplets,Fe=ut?Math.min(da.length,ut.length):0;S("uDropCount",Fe);for(let P=0;P<Fe;P++)S(da[P],ut[P].x/T,ut[P].y/T,ut[P].r/T,ut[P].k/T);let ye=c.blob;S("uBlob",(ye?.x??0)/T,(ye?.y??0)/T,(ye?.hx??0)/T,(ye?.hy??0)/T),S("uBlobShape",(ye?.r??0)/T,(ye?.k??0)/T),S("uBlobNeck",(ye?.neck?.x??0)/T,(ye?.neck?.w??0)/T),S("uBlobFade",ye?.fade?.amount??0,ye?.fade?.reach??.5);let Xe=ye?.material;S("uBlobMat",F(Xe?.frost??0),Math.max(0,Xe?.blur??0)/T,Math.max(.05,Xe?.bendCurve??1.6),.35*Math.max(.05,Xe?.bendDepth??1)),S("uBlobLine",Math.max(0,Xe?.borderWidth??0)/T,F(Xe?.borderAlpha??0),Xe?1:0,F(Xe?.borderShade??1));let Bt=Xe?.color??c.color;S("uBlobLook",Bt[0],Bt[1],Bt[2],Math.max(0,Xe?.saturation??c.tune?.saturation??1)),S("uBevel",Math.max(c.bevel,2));let et=c.tune??{};S("uRim",.55*c.strength*(et.rim??1)),S("uCaustic",.08*c.strength*(et.caustic??1)),S("uInner",.1*c.strength*(et.inner??1)),S("uTopRefl",.3*c.strength*(et.reflection??1)),S("uTopBase",.02*c.strength*(et.reflection??1)),S("uRimWidth",Math.max(.05,et.rimWidth??1)),S("uFresnel",.02*(et.fresnel??1));let Kn=c.reflection?F(c.reflection.height*le.reach,le.reachMin,Math.max(le.reachMin,le.reachMax)):0,za=Math.max(.01,le.depth)*Math.max(1,Math.min(c.hx,c.hy,Kn||1/0))/T;S("uMirror",F(le.line)*Qe,le.band*Qe,za,F(le.dim)),S("uSoft",Math.max(0,le.soft)*Kn/T);let Tn=Math.max(le.near+le.mid+le.far,.001);S("uSeen",le.near/Tn,le.mid/Tn,le.far/Tn,Math.max(0,le.gain)),S("uBounce",Math.max(0,le.bounce),F(le.tint)*st),S("uFall",Math.max(.05,le.fall)),S("uUnder",Math.max(0,le.under),Math.max(le.under+.001,le.underFull)),S("uBendCurve",Math.max(.05,et.bendCurve??1.6)),S("uEdgeBand",.35*Math.max(.05,et.bendDepth??1)),S("uSaturation",Math.max(0,et.saturation??1)),S("uFrostEdge",Math.max(.05,et.frostEdge??1)),S("uShadow",c.shadow*c.strength),S("uShadowSoft",c.shadowSoftness),S("uShadowOffset",c.shadowOffset),S("uShadowFlush",c.shadowFlush?1:0),S("uSurface",...c.surface),S("uColor",...c.color),S("uEdgeClear",c.edgeClear),S("uBorder",...c.border??c.color);let kn=c.outline&&c.outline.alpha>0?Math.max(0,c.outline.width):0;S("uBorderWidth",c.border?(Math.max(0,c.borderWidth??1)+kn)/T:0),S("uOutline",...c.outline?.color??c.color,kn?F(c.outline.alpha):0),S("uOutlineWidth",kn/T),S("uBorderAlpha",F(c.borderAlpha??1));let{aim:jn,mix:Ga}=K(c);S("uLightDir",Math.cos(jn),Math.sin(jn)),S("uLightMix",Ga);let vt=c.glow??pt(r);S("uGlow",(vt?.x??0)/T,(vt?.y??0)/T,(vt?.r??0)/T,Math.max(0,vt?.amount??0)),S("uGlowHalo",vt?.halo?vt.halo.around==="blob"&&ye?2:1:0,F(vt?.halo?.amount??0)),S("uGlowBlob",F(vt?.blob??1));let we=me.get(r),At=c.lightOf&&c.lightOf!==r?me.get(c.lightOf):void 0;if(At)we={...At,x:At.x+At.sx-At.bodyX-c.screenX,y:At.y+At.sy-c.screenY};else if(De.on&&c.pointerLight!==!1){if(!we){let Be=Ee(r);we={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!Be&&getComputedStyle(Be).pointerEvents==="none",sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},me.set(r,we)}we.sx=c.screenX+c.bodyX,we.sy=c.screenY,we.hx=c.hx,we.hy=c.hy,we.bodyX=c.bodyX,we.blob=ye?{x:ye.x,y:ye.y,hx:ye.hx,hy:ye.hy}:null;let P=we.press||de.id!==-1&&Ke(r,we)&&je(r);P!==we.press&&(mt=!0,P&&(we.x=de.x-c.screenX,we.y=de.y-c.screenY,we.onBlob=Ie(we)&&(Math.abs(de.x-we.sx)>we.hx||Math.abs(de.y-we.sy)>we.hy))),we.press=P}let $t=we?Y(we,c):null;$t?S("uLight",$t[0]/T,$t[1]/T,$t[2]/T,$t[3]):S("uLight",0,0,1,0);let yt=r.button===!0&&dt.on?ce.get(r):void 0,An=yt?Math.min(te,yt.length/Z):0;S("uNearCount",An),An&&S("uNearFade",Math.max(.01,dt.lightFade));for(let P=0;P<An;P++){let Be=pe[P];for(let ke=0;ke<Be.length;ke++){let qe=P*Z+ke*4;S(Be[ke],yt[qe],yt[qe+1],yt[qe+2],yt[qe+3])}S(xe[P],yt[P*Z+Z-2],yt[P*Z+Z-1])}if(V&&m.sent.length===G.length&&G.every((P,Be)=>P===m.sent[Be]))return;m.sent=G.slice(),(t.width<N||t.height<q)&&(t.width=Math.max(t.width,N),t.height=Math.max(t.height,q)),e.viewport(0,0,N,q),e.activeTexture(e.TEXTURE0),U&&ge?p(U.back,ge.back.canvas,!0):e.bindTexture(e.TEXTURE_2D,U?.back.tex??H.back),e.activeTexture(e.TEXTURE1),U&&ge?.front&&He?p(U.front,ge.front.canvas,!1):e.bindTexture(e.TEXTURE_2D,He&&U?.front.tex||H.front),e.activeTexture(e.TEXTURE2),xt?p(xt.pic,w.canvas,!0):e.bindTexture(e.TEXTURE_2D,Pe&&W.get(r)?.pic.tex||H.back),Re();let Zn=ne&&!ye?.material?Math.max(0,ne.blur??0)*Math.min(1,Math.max(.05,et.frostEdge??1))*L:0,ct=Zn>=ee.sigma&&4*c.hx*c.hy*L*L>=ee.area?Math.min(ee.most,Math.floor(Zn/ee.texel)):0,Jn=ct>=2?Math.ceil(N/ct)+1:0,Qn=ct>=2?Math.ceil(q/ct)+1:0;if(ct>=2&&Ce(Jn,Qn)){let P=1/(ct*j.w),Be=1/(ct*j.h);e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,H.front),e.bindFramebuffer(e.FRAMEBUFFER,j.fbo),e.invalidateFramebuffer(e.FRAMEBUFFER,[e.COLOR_ATTACHMENT0]),e.viewport(0,0,Jn,Qn),e.uniform4f(he,1,ct,P,Be),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,N,q),e.bindTexture(e.TEXTURE_2D,j.tex),e.uniform4f(he,2,ct,P,Be),oe=2}else oe&&(e.uniform4f(he,0,1,0,0),oe=0);e.drawArrays(e.TRIANGLES,0,3),r.ctx.clearRect(0,0,N,q),r.ctx.drawImage(t,0,t.height-q,N,q,0,0,N,q),r.drawn?.()},wt=new Set,In=r=>{let u=!1;for(let g of[...wt])g(r)?u=!0:wt.delete(g);return u},en=!1,tn=0,On=r=>{let u=tn?Math.min((r-tn)/1e3,.03333333333333333):.016666666666666666;tn=r,en=In(u),en?requestAnimationFrame(On):tn=0},Hn=()=>{en||!wt.size||(en=!0,requestAnimationFrame(On))},nn=0,an=0,Da=r=>{if(nn=0,Ve)return;let u=an?Math.min((r-an)/1e3,1/30):1/60;an=r;let g=at.matches,x=fe.active&&!g?1:0,c=fe.mix;fe.mix+=(x-fe.mix)*Math.min(1,u*6),Math.abs(fe.mix-x)<.002&&(fe.mix=x);let m=fe.moved||fe.mix!==c;fe.moved=!1;let v=fe.mix!==x;ae=$||v,In(u)&&(v=ae=!0);let L=dt.on;if(!L&&ce.size){for(let T of ce.keys())T.near=void 0,T.dirty=!0;ce.clear()}let N=[],q=it;it=!1;for(let T of ue){let ne=T.step(u,g),V=k(T,u,g),U=ne||V,ge=Ze(T,u,g),He=lt(T,u,g),Le=ge||He;(U||Le)&&(v=ae=!0);let st=L&&T.button===!0;if(st&&T.visible!==Oe.has(T)&&(q=!0),!T.visible)continue;let Qe=T.repaint===!0;if(U||Le||T.dirty||Qe||m){let Pe=T.dirty;T.dirty=!1,T.repaint=!1,st?N.push({v:T,refresh:Pe,repaint:U||Pe||Qe}):Ft(T,Pe,U||Pe||Qe)}}if(L&&(N.length||q)){let T=new Map;for(let U of N)T.set(U.v,U.v.lens(U.refresh));let{changed:ne,regrouped:V}=Rn(T);for(let U of N)Ft(U.v,U.refresh,U.repaint||V.has(U.v),T.get(U.v));for(let U of ne)U.visible&&!N.some(ge=>ge.v===U)&&Ft(U,!1,V.has(U),T.get(U))}if(mt&&(v=!0),mt=!1,v)for(let T of I)T.busy=!0;if(I.length=0,$=v,v)Se();else{nn||(an=0);let T=!1;for(let[ne,V]of W)V.busy&&(V.busy=!1,V.due=!0,V.at=0,ne.repaint=!0,T=!0);T&&Se()}},Se=()=>{!nn&&!Ve&&(nn=requestAnimationFrame(Da))},rn=()=>{for(let r of ue)r.dirty=!0;Se()};window.addEventListener("pointermove",r=>{r.pointerType==="mouse"&&(fe.x=r.clientX,fe.y=r.clientY,fe.active=!0,fe.moved=!0,Se())},{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{fe.active=!1,fe.moved=!0,Se()}),window.addEventListener("pointerdown",r=>{if(!ve.on||r.button!==0||at.matches||!(r.target instanceof Node)||Bn.has(r))return;let u=null,g=null;for(let m of ue){let v=Ee(m);if(!(m.pull!==!0||!v||!v.contains(r.target)||v.matches(':disabled, [data-disabled], [aria-disabled="true"]'))){if(Ue.get(m)?.by)return;(!g||g.contains(v))&&(u=m,g=v)}}if(!u||!g)return;let x=gt(u);if(!x.moved){let m=getComputedStyle(g).translate;x.own=!m||m==="none"?null:m.split(" ")}let c=bt(g,x);x.by={id:r.pointerId,x:r.clientX,y:r.clientY,nowX:r.clientX,nowY:r.clientY,cx:c.x,cy:c.y,lastX:c.x,lastY:c.y,size:Math.max(g.offsetWidth,g.offsetHeight)},x.driftX=x.driftY=0,u.held=!0,Se()},{passive:!0,capture:!0}),window.addEventListener("pointermove",r=>{for(let u of Ue.values())u.by?.id===r.pointerId&&(u.by.nowX=r.clientX,u.by.nowY=r.clientY,Se())},{passive:!0,capture:!0});let Xn=r=>{for(let[u,g]of Ue)g.by?.id===r.pointerId&&(Et(u,g),Se())};window.addEventListener("pointerup",Xn,{passive:!0,capture:!0}),window.addEventListener("pointercancel",Xn,{passive:!0,capture:!0});let En=()=>{fe.moved=!0,Se()};window.addEventListener("pointermove",r=>{!De.on||r.pointerId!==de.id||(de.x=r.clientX,de.y=r.clientY,de.over=r.target,En())},{passive:!0,capture:!0}),window.addEventListener("pointerdown",r=>{!De.on||r.button!==0||Bn.has(r)||(de.x=r.clientX,de.y=r.clientY,de.over=r.target,de.id=r.pointerId,En())},{passive:!0,capture:!0});let qn=r=>{if(r.pointerId===de.id){de.id=-1;for(let u of me.values())u.press=!1;En()}};window.addEventListener("pointerup",qn,{passive:!0,capture:!0}),window.addEventListener("pointercancel",qn,{passive:!0,capture:!0}),window.addEventListener("pointerdown",r=>{if(r.button!==0||Bn.has(r)||!(r.target instanceof Node))return;let u=r.target instanceof Element?r.target.closest(Je):null,g=u&&!u.matches('[data-disabled], [aria-disabled="true"]')?u:null,x=null,c=null;for(let v of ue){let L=Ee(v);!L||L.matches(':disabled, [data-disabled], [aria-disabled="true"]')||(v.button===!0?!(v.pressArea??L).contains(r.target):!g||v.choices===!1||!v.visible||!L.contains(g))||(!c||c.contains(L))&&(x=v,c=L)}let m=x&&ot(x,r.clientX,r.clientY,x.button===!0?void 0:g??void 0);m&&(m.by=r.pointerId)},{passive:!0,capture:!0});let $n=r=>{for(let u of Te.values())u.by===r.pointerId&&(u.by=-1,Se())};window.addEventListener("pointerup",$n,{passive:!0,capture:!0}),window.addEventListener("pointercancel",$n,{passive:!0,capture:!0});let Vn=r=>{if(r.key!==" "&&r.key!=="Enter")return;let u=r.type==="keydown";if(u&&r.repeat)return;if(!u){for(let L of Te.values())L.key=!1;return Se()}let g=document.activeElement;if(!g)return;let x=g.closest(Je),c=x&&!x.matches('[data-disabled], [aria-disabled="true"]')?x:null,m=null,v=null;for(let L of ue){let N=Ee(L);if(!(!N||N.matches(':disabled, [data-disabled], [aria-disabled="true"]')))if(L.button===!0){if(!g.contains(L.canvas))continue;let q=ot(L);q&&(q.key=!0)}else c&&L.choices!==!1&&L.visible&&N.contains(c)&&(!v||v.contains(N))&&(m=L,v=N)}if(m&&c){let L=c.getBoundingClientRect(),N=ot(m,L.left+L.width/2,L.top+L.height/2,c);N&&(N.key=!0)}Se()};window.addEventListener("keydown",Vn,!0),window.addEventListener("keyup",Vn,!0),window.addEventListener("focusout",()=>{for(let r of Te.values())r.key=!1;Se()},!0);let Yn=r=>{if(r.key!==" "&&r.key!=="Enter")return;let u=r.type==="keydown";if(u&&(!De.on||r.repeat))return;let g=document.activeElement;for(let[x,c]of me){let m=u&&!c.free&&!!g&&g.contains(x.canvas);m&&!c.key&&!c.press&&(c.x=c.bodyX,c.y=0),c.key=m}Se()};return window.addEventListener("keydown",Yn,!0),window.addEventListener("keyup",Yn,!0),window.addEventListener("focusout",()=>{for(let r of me.values())r.key=!1;Se()},!0),new MutationObserver(rn).observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme","style"]}),new MutationObserver(rn).observe(document.body,{attributes:!0,attributeFilter:["data-theme"],subtree:!0}),window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",rn),window.addEventListener("resize",rn,{passive:!0}),t.addEventListener("webglcontextlost",()=>{Ve=!0;for(let r of ue)r.lost(),r.ctx.clearRect(0,0,r.canvas.width,r.canvas.height);for(let[r,u]of Ue){let g=Ee(r);r.held=!1,g&&u.moved&&(g.style.translate=""),g&&u.scaled&&(g.style.scale="")}Ue.clear(),Hn(),mn=void 0}),{add:r=>{ue.add(r),it=!0,Se()},remove:r=>{ue.delete(r),me.delete(r),Te.delete(r),r.button===!0&&(it=!0,Se()),ce.delete(r),Oe.delete(r),r.near=void 0;let u=Ue.get(r);if(u){Ue.delete(r),r.held=!1;let c=Ee(r);c&&u.moved&&(c.style.translate=""),c&&u.scaled&&(c.style.scale="")}let g=W.get(r);g&&(W.delete(r),clearTimeout(g.timer),e.deleteTexture(g.pic.tex));let x=R.get(r);x&&(R.delete(r),e.deleteTexture(x.back.tex),e.deleteTexture(x.front.tex))},wake:Se,drive:r=>(wt.add(r),Ve?Hn():Se(),()=>void wt.delete(r)),resolveColor:We}}var mn;function Gt(){return typeof window>"u"?null:(mn===void 0&&(mn=Qa()),mn)}var $e={span:420,reach:1.15,in:360,release:220,run:1100,ramp:140,ringIn:120,peek:.08,tight:28,pull:.16,falloff:.45,haze:16,crest:22,trough:8,wake:14,split:2},er=120,tr=`#version 300 es
in vec2 aPos;
out vec2 vUV;
void main() {
  vUV = aPos * 0.5 + 0.5;
  vUV.y = 1.0 - vUV.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,nr=`#version 300 es
precision highp float;
in vec2 vUV;
out vec4 outColor;
uniform sampler2D uPage;
uniform vec2  uRes;     // the field, CSS px
uniform float uDpr;
uniform vec2  uO;       // the point, CSS px from the field's top left
uniform float uSpan;    // the length the lean is measured by, CSS px
uniform float uReach;   // where the field ends, CSS px from the point
uniform float uScale;   // 0..1, how hard the page moves, by the span
uniform float uGather;  // 0..1, pull towards the point (a lean its caller drives: up to 2)
uniform float uHaze;    // 0..1, how much the gather softens
uniform float uFront;   // the crest, CSS px from the point
uniform float uWidth;   // crest half-width, CSS px
uniform float uRing;    // 0..1, ripple strength (fades as it travels)
uniform vec2  uLean;    // the pull at the point, and the share of the span it fades over
uniform vec4  uWave;    // the haze, the crest, the trough and the wake, CSS px
uniform float uSplit;   // how far apart the colours are read at the crest, CSS px
uniform vec4  uKeep;    // what is left as it is: its centre and its half size, CSS px (no size: nothing is)
uniform float uKeepR;   // its corner radius, CSS px

vec4 page(vec2 p, float lod) {
  return textureLod(uPage, clamp(p / uRes, vec2(0.0), vec2(1.0)), lod);
}

vec4 soft(vec2 p, float r) {
  if (r < 0.4) return page(p, 0.0);
  float lod = max(0.0, log2(r * uDpr / 5.0));
  vec4 acc = page(p, lod);
  for (int i = 1; i < 16; i++) {
    float fi = float(i);
    float a = fi * 2.39996;
    acc += page(p + vec2(cos(a), sin(a)) * sqrt(fi / 16.0) * r, lod);
  }
  return acc / 16.0;
}

void main() {
  vec2 px = vUV * uRes;
  vec2 d = px - uO;
  float dist = length(d);
  vec2 dir = dist > 0.001 ? d / dist : vec2(0.0);
  // The field ends where nothing is moved any more: past it the page itself shows.
  float within = 1.0 - smoothstep(0.6 * uReach, uReach, dist);

  // Gather: read further out near the point, so the page there is drawn in towards it. The
  // softening rings it: the point is where something is about to stand, and the blur comes in around it.
  float near = exp(-dist / (uLean.y * uSpan));
  vec2 move = d * uGather * uLean.x * near;
  float blur = uHaze * uWave.x * uScale * near * near * smoothstep(48.0, 48.0 + 0.22 * uSpan, dist);

  // The crest pushes the page on as it passes and a weaker trough behind it pulls back, so the
  // surface ripples and springs flat. It runs out of the point, every way alike.
  float u = (dist - uFront) / uWidth;
  float crest = exp(-u * u);
  float trough = exp(-pow((u + 2.6) / 1.4, 2.0));
  move -= dir * (crest * uWave.y - trough * uWave.z) * uRing * uScale;
  // Heaviest just behind the crest, easing out ahead of it and over a longer run behind.
  blur += uWave.w * uScale * uRing * exp(-pow((u * 0.5 + 0.2) / 0.9, 2.0));

  move *= within;
  blur *= within;
  vec2 sp = px + move;
  vec4 col = soft(sp, blur);

  // A hairline of colour either side of the crest, as soft as the page around it.
  float split = crest * uRing * uSplit * uScale * within;
  if (split > 0.3) {
    float lod = max(0.0, log2(blur * uDpr / 5.0));
    col.r = page(sp + dir * split, lod).r;
    col.b = page(sp - dir * split, lod).b;
  }

  // The picture shows only where it differs from the page under it.
  float shown = smoothstep(0.2, 1.2, length(move) + blur);
  // What was pressed is left as it is, live: the page leans in around it.
  if (uKeep.z > 0.0) {
    vec2 q = abs(px - uKeep.xy) - uKeep.zw + uKeepR;
    shown *= smoothstep(-0.5, 0.5, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uKeepR);
  }
  outColor = vec4(col.rgb * shown, shown);
}`,_t;function ma(){if(_t!==void 0)return _t;_t=null;let t=document.createElement("canvas"),e=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1}),n=document.createElement("canvas"),o=n.getContext("2d");if(!e||!o)return null;let a=(p,f)=>{let b=e.createShader(p);return b?(e.shaderSource(b,f),e.compileShader(b),b):null},i=a(e.VERTEX_SHADER,tr),d=a(e.FRAGMENT_SHADER,nr),h=e.createProgram();if(!i||!d||!h)return null;if(e.attachShader(h,i),e.attachShader(h,d),e.linkProgram(h),!e.getProgramParameter(h,e.LINK_STATUS)){for(let p of[i,d])e.getShaderParameter(p,e.COMPILE_STATUS)||console.warn("[liquid-glass] gather shader failed to compile",e.getShaderInfoLog(p));return null}e.useProgram(h),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let s=e.getAttribLocation(h,"aPos");e.enableVertexAttribArray(s),e.vertexAttribPointer(s,2,e.FLOAT,!1,0,0),e.uniform1i(e.getUniformLocation(h,"uPage"),0);let l={};for(let p of["uRes","uDpr","uO","uSpan","uReach","uScale","uGather","uHaze","uFront","uWidth","uRing","uLean","uWave","uSplit","uKeep","uKeepR"])l[p]=e.getUniformLocation(h,p);return t.setAttribute("aria-hidden","true"),t.setAttribute("data-glass-skip",""),t.setAttribute("data-glass-gather",""),t.style.cssText="position:fixed;z-index:2147482999;pointer-events:none;margin:0",t.addEventListener("webglcontextlost",()=>{Ut?.end(),_t=null}),_t={canvas:t,gl:e,at:l,tex:null,tw:0,th:0,picture:n,ctx:o},_t}var Ut=null;function ar(t,e,n,o){if(!rr())return null;let a=Gt(),i=ma();if(!a||!i)return null;let{canvas:d,gl:h,at:s,picture:l,ctx:p}=i,f=Math.max(120,e.span??$e.span),b=f*$e.reach,E=Math.max(0,Math.floor(t.x-b)),A=Math.max(0,Math.ceil(e.above??0),Math.floor(t.y-b)),B=Math.min(innerWidth,Math.ceil(t.x+b)),z=Math.min(innerHeight,Math.ceil(t.y+b)),C=B-E,M=z-A;if(C<8||M<8)return null;let y=Math.min(2,devicePixelRatio||1),R=Ut?.gather??0;Ut?.end();let w=G=>G.hasAttribute("data-glass-skip")||!!e.skip?.(G),I=!1,W=()=>{I=!1,p.setTransform(y,0,0,y,0,0),p.fillStyle=pn(document.body),p.fillRect(0,0,C,M),dn(p,document.body,{origin:{left:E,top:A},region:{left:E,top:A,right:B,bottom:z},skip:w,onStale:()=>void(I=!0)}),h.texSubImage2D(h.TEXTURE_2D,0,0,0,h.RGBA,h.UNSIGNED_BYTE,l),h.generateMipmap(h.TEXTURE_2D)},O=()=>document.getAnimations().some(G=>{if(G.playState!=="running")return!1;let _=G.effect?.target;if(!_)return!1;for(let S=_;S;S=S.parentElement)if(w(S))return!1;let J=_.getBoundingClientRect();return J.width>0&&J.height>0&&J.right>E&&J.left<B&&J.bottom>A&&J.top<z});l.width=Math.round(C*y),l.height=Math.round(M*y),d.width=l.width,d.height=l.height,d.style.left=`${E}px`,d.style.top=`${A}px`,d.style.width=`${C}px`,d.style.height=`${M}px`,h.viewport(0,0,d.width,d.height),h.activeTexture(h.TEXTURE0),!i.tex||i.tw!==l.width||i.th!==l.height?(i.tex&&h.deleteTexture(i.tex),i.tex=h.createTexture(),h.bindTexture(h.TEXTURE_2D,i.tex),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_WRAP_S,h.CLAMP_TO_EDGE),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_WRAP_T,h.CLAMP_TO_EDGE),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_MAG_FILTER,h.LINEAR),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_MIN_FILTER,h.LINEAR_MIPMAP_LINEAR),h.texStorage2D(h.TEXTURE_2D,Math.floor(Math.log2(Math.max(l.width,l.height)))+1,h.RGBA8,l.width,l.height),i.tw=l.width,i.th=l.height):h.bindTexture(h.TEXTURE_2D,i.tex),W();let Q=performance.now(),re=F(f/600,.25,1),ae=.5*b/Math.sqrt($e.tight);h.uniform2f(s.uRes,C,M),h.uniform1f(s.uDpr,y),h.uniform2f(s.uO,t.x-E,t.y-A),h.uniform1f(s.uSpan,f),h.uniform1f(s.uReach,b),h.uniform1f(s.uScale,re),h.uniform1f(s.uWidth,ae),h.uniform2f(s.uLean,$e.pull,$e.falloff),h.uniform4f(s.uWave,e.haze??$e.haze,$e.crest,$e.trough,$e.wake),h.uniform1f(s.uSplit,$e.split);let $=e.keep&&parseFloat(getComputedStyle(e.keep).borderTopLeftRadius)||0,H="",D=()=>{let G=e.keep?.getBoundingClientRect(),_=G?`${G.left},${G.top},${G.width},${G.height}`:"";!G||_===H||(H=_,h.uniform4f(s.uKeep,G.left+G.width/2-E,G.top+G.height/2-A,G.width/2,G.height/2),h.uniform1f(s.uKeepR,Math.min(G.width/2,G.height/2,$)))};h.uniform4f(s.uKeep,0,0,0,0),h.uniform1f(s.uKeepR,0),D();let ee=performance.now(),he=!1,oe=()=>{},j=()=>{he||(he=!0,oe(),removeEventListener("scroll",Ce,{capture:!0}),removeEventListener("resize",j),d.remove(),Ut===Me&&(Ut=null))},Ce=()=>{o?.()||j()},Me={end:j,gather:R};Ut=Me;let ie=()=>{if(he)return!1;let G=performance.now();o?.()||(I?W():G-Q>=er&&(Q=G,O()&&W())),e.keep?.isConnected&&!o?.()&&D();let _=n(G-ee,R,b);return _?(Me.gather=_.gather,h.uniform1f(s.uGather,_.gather),h.uniform1f(s.uHaze,_.haze),h.uniform1f(s.uFront,_.front),h.uniform1f(s.uRing,_.ring),h.clearColor(0,0,0,0),h.clear(h.COLOR_BUFFER_BIT),h.drawArrays(h.TRIANGLES,0,3),!0):(j(),!1)};return addEventListener("scroll",Ce,{capture:!0,passive:!0}),addEventListener("resize",j),h.clearColor(0,0,0,0),h.clear(h.COLOR_BUFFER_BIT),document.body.appendChild(d),oe=a.drive(ie),{end:j,canvas:d}}function rr(){return typeof window>"u"||document.hidden||matchMedia("(prefers-reduced-motion: reduce)").matches?!1:!!Gt()&&!!ma()}var fa=2;function pa(t,e={}){let n=0,o=0,a=0,i=0,d=!1,h=ar(t,e,(s,l,p)=>({gather:n,haze:o,front:a*p,ring:i}),()=>d);return h&&{lean:(s,l=s)=>{n=F(s,0,fa),o=F(l)},ripple:(s,l)=>{a=F(s),i=F(l,0,fa)},still:()=>void(d=!0),end:h.end,canvas:h.canvas}}var ga={colorful:{colors:[[255,201,21],[126,196,255],[180,40,230],[235,100,160],[255,176,122],[154,160,255],[127,217,238]],ahead:[255,122,182],behind:[90,190,255]},green:{colors:[[53,186,0],[140,235,90],[0,196,110],[190,250,130],[40,160,60],[110,225,160],[90,210,40]],ahead:[196,255,120],behind:[0,150,70]},ocean:{colors:[[40,120,255],[90,200,255],[20,80,200],[120,230,240],[60,150,255],[150,180,255],[0,180,220]],ahead:[150,230,255],behind:[30,70,220]},sunset:{colors:[[255,140,60],[255,90,120],[255,200,80],[240,70,90],[255,170,120],[220,90,200],[255,120,80]],ahead:[255,220,120],behind:[200,60,160]},mono:{colors:[[240,240,245],[200,205,215],[255,255,255],[170,175,190],[225,228,235],[190,195,205],[245,245,250]],ahead:[255,255,255],behind:[160,165,180]}};function xa(t){let e={type:t,anticipation:.5,travel:2.28,launchGap:0,linger:-.35,rimFade:3.03,returnSpeed:1.45,pull:24,inhale:56,gatherGlow:.33,gatherDots:1,amplitude:34,lensWidth:150,aberration:.78,swell:22,blur:18,blurAhead:90,blurBehind:240,lead:130,tail:300,strength:.92,rimWidth:14,rimUnevenness:1,rimStrength:.82,rimSoftness:343,cornerRadius:62,rimPulse:.6,hairlineWidth:1.5,hairlineOpacity:.9,hairlineWhite:.95,hairlineLinger:.47,hairlineFade:3,orientation:.5,particleCount:64,particleSize:1.8,particleReach:150,particleFlight:30,particleGap:24,particleLife:2.19,particleSpread:1,palette:ga.colorful};return t!=="center"?e:{...e,anticipation:.25,travel:3.43,rimFade:2.51,hairlineLinger:.96,strength:.6,rimStrength:.6,aberration:0,gatherGlow:0,gatherDots:0,particleCount:89,particleLife:3.93,particleSpread:.64,palette:ga.green,cornerRadius:48,pull:14.4,inhale:33.6,amplitude:20.4,lensWidth:90,swell:13.2,blur:10.8,blurAhead:54,blurBehind:144,lead:78,tail:180,rimSoftness:205.8,particleReach:90,particleFlight:18,particleGap:11}}function Gn(t){return t.anticipation+Math.max(t.travel*.6,t.linger+t.rimFade,t.linger+t.hairlineLinger+t.hairlineFade,t.particleLife)}function _n(t,e,n,o){let a=(i,d,h)=>{let s=1-i;return 3*s*s*i*d+3*s*i*i*h+i*i*i};return i=>{if(i<=0)return 0;if(i>=1)return 1;let d=0,h=1;for(let s=0;s<24;s++){let l=(d+h)/2;a(l,t,n)<i?d=l:h=l}return a((d+h)/2,e,o)}}var va=_n(.22,1,.36,1),Zt=[.22,1,.36,1],ba=va;function or(t){let e=t.easeX1??.22,n=t.easeY1??1,o=t.easeX2??.36,a=t.easeY2??1;return e===.22&&n===1&&o===.36&&a===1?va:((e!==Zt[0]||n!==Zt[1]||o!==Zt[2]||a!==Zt[3])&&(Zt=[e,n,o,a],ba=_n(Math.min(Math.max(e,0),1),n,Math.min(Math.max(o,0),1),a)),ba)}var wa=_n(.42,0,.58,1),ze=(t,e,n)=>{let o=Math.min(Math.max((n-t)/(e-t),0),1);return o*o*(3-2*o)};function Un(){return{ox:0,oy:0,tilt:0,spine:0,radius:0,moved:0,squash:1,time:0,energy:0,swell:0,width:0,height:0,gravity:0,glow:0,clearRadius:0,hairClearRadius:0,rim:0,sparkle:0,flying:0,launched:!1,hasCleared:!1,ring:!1,sideways:!1,hold:0}}var Nt=60,ir=1.4,sr=.22,lr=.5,ur=100,cr=.45,hr=.2,dr=.55;function ya(t,e,n,o,a,i,d){let h=Gn(a),s=Math.min(Math.max(t,0),1)*h,l=s-a.anticipation,p=ze(0,Math.max(a.anticipation,.001),s),f=Math.min(Math.max(l/a.travel,0),1),b=or(a)(f),E=a.type==="center",A=a.type==="horizontal",B=E?1:ir,z=e.x+e.w/2,C=e.y+e.h/2,M=Math.min(e.w,e.h)/2,y=A?e.h:e.w,R=E?0:Math.max(0,y/2-M),w=A?Math.PI/2:0,I=Math.cos(w),W=Math.sin(w),O=0;if(!E&&i){let S=A?i.y-C:i.x-z;O=Math.min(Math.max(S/Math.max(y/2,1),-1),1)}let Q=O*y/2*a.orientation,re=O*a.orientation*cr,ae=w+re,$=ze(0,.45,b),H=Math.cos(ae),D=Math.sin(ae),ee=0;for(let S=0;S<4;S++){let Ge=(S&1?n:0)-z-Q*I,Re=(S&2?o:0)-C-Q*W;ee=Math.max(ee,Math.hypot((H*Ge+D*Re)*B,-D*Ge+H*Re))}let he=ee+(a.swell+Nt)*B,oe=1-ze(hr,dr,f),j=M+Math.max(a.launchGap,0),Ce=l<0?j+a.inhale*(1-p):j+(he+ur-j)*b,Me=Math.min(lr*Math.max(a.gatherGlow,0),1),ie=M-a.rimSoftness,G=ee+(a.rimSoftness+a.swell)*B,_=d??Un(),J=ze(0,.1,b);return _.ox=z+Q*J*I,_.oy=C+Q*J*W,_.tilt=w+re*J,_.spine=R*(1-$),_.radius=Ce,_.moved=b,_.squash=1+(B-1)*ze(0,.5,b),_.time=s,_.energy=ze(0,.05,f)*oe,_.swell=a.swell*ze(0,.3,b),_.width=n,_.height=o,_.gravity=a.pull*p*(1-ze(0,sr,l)),_.glow=l<0?Me*p:(Me+(1-Me)*ze(0,.07,f))*oe,_.clearRadius=ie+(G-ie)*wa((l-a.linger)/Math.max(a.rimFade,.01)),_.hairClearRadius=ie+(G-ie)*wa((l-a.linger-a.hairlineLinger)/Math.max(a.hairlineFade,.01)),_.rim=a.rimStrength*ze(0,.1,f)*(1-ze(.9,1,s/h)),_.sparkle=ze(0,Math.max(a.anticipation,.001)*.35,s),_.flying=Math.max(l,0),_.launched=l>0,_.hasCleared=Ce>he,_.ring=E,_.sideways=A,_.hold=E?M:0,_}var Ct=7,fr=new Float32Array(Ct*3),zn=(t,e,n)=>{let o=Math.sin(t*e+n)*43758.5453;return o-Math.floor(o)};function Sa(t,e,n,o,a){let i=Math.max(e/2-o,0),d=Math.max(n/2-o,0),h=4*(i+d+.5*Math.PI*o),s=fr;for(let l=0;l<Ct;l++){let p=zn(l,12.9898,1.3),f=zn(l,78.233,4.1),b=zn(l,39.425,2.7),E=h*(l+.35*p)/Ct+t*(-22+44*f)*(1+2*a),A=h/Ct*(.2+.25*b),B=(.25+.3*a)*Math.sin(t*(1.1+1.2*p)*(1+a)+l*2.4);s[l*3]=E,s[l*3+1]=A,s[l*3+2]=(.2+2.6*f)*(1+B)}return s}var mr=.22,pr=.3,gn=(t,e,n)=>{let o=Math.sin(t*12.9898+e*78.233+n*37.719)*43758.5453;return o-Math.floor(o)};function Ma(t){let e=[];for(let n=0;n<Math.round(t.particleCount);n++){let o=n+1,a=d=>o*d%1,i=a(.5497004779);e.push({index:o,column:(a(.7548776662)*2-1)*.92,heading:a(.7548776662)*2*Math.PI,pace:.35+.72*Math.sqrt(a(.8191725134)),drift:15+50*a(.6710436067),sway:3+11*a(.4142135624),swayRate:2.5+3.5*a(.7320508076),twinkleRate:8+12*a(.2360679775),phase:a(.6180339887)*2*Math.PI,life:t.particleLife*(.4+.6*a(.6457513111)),size:t.particleSize*(.55+.45*i*i),brightness:.3+.7*a(.6055512755),hop:.16+.14*a(.1231056256),hopOffset:a(.472135955)})}return e}function Ra(t,e,n,o,a={x:0,y:0,a:0}){let i=.5+.5*Math.sin(e.time*t.twinkleRate+t.phase),d=t.brightness*(.7+.3*i),h=Math.min(Math.max(o.particleSpread,0),1),s=n.x+n.w/2,l=n.y+n.h/2;if(!e.launched){let y=e.time/t.hop+t.hopOffset,R=Math.floor(y),w=y-R,I=ze(0,.25,w)*(1-ze(.55,1,w)),W=1-ze(o.anticipation*.75,o.anticipation,e.time),O=e.sparkle*I*W*d*o.gatherDots;if(e.ring){let _=gn(t.index,R,1)*2*Math.PI,J=Math.min(n.w,n.h)/2+o.particleGap+o.particleFlight,Ge=J+Math.max(o.particleReach-J,0)*gn(t.index,R,2)-o.particleFlight*w*w;return a.x=s+Math.cos(_)*Ge,a.y=l+Math.sin(_)*Ge,a.a=O,a}let Q=(e.sideways?n.h:n.w)/2,re=(e.sideways?n.w:n.h)/2,ae=(gn(t.index,R,1)*2-1)*(Q+24),$=o.particleGap+o.particleFlight,H=$+Math.max(o.particleReach-$,0)*gn(t.index,R,2),D=Math.min(n.w,n.h)/2,ee=re+H,he=Math.min(Math.max(ae,-Q+D),Q-D),oe=e.sideways?s+ee:s+ae,j=e.sideways?l+ae:l-ee,Ce=(e.sideways?s+re:s+he)-oe,Me=(e.sideways?l+he:l-re)-j,ie=Math.max(Math.hypot(Ce,Me),1),G=o.particleFlight*w*w;return a.x=oe+Ce/ie*G,a.y=j+Me/ie*G,a.a=O,a}let f=(1-ze(t.life*.55,t.life,e.flying))*d,b=t.sway*Math.sin(t.swayRate*e.flying+t.phase)*Math.min(e.flying/.25,1);if(e.ring){let y=Math.min(n.w,n.h)/2,R=y+((e.radius-y)*t.pace+t.drift*e.flying)*h,w=Math.cos(t.heading),I=Math.sin(t.heading);return a.x=e.ox+w*R-I*b,a.y=e.oy+I*R+w*b,a.a=f,a}let E=Math.min(n.w,n.h)/2,A=1+mr*e.moved*t.pace*h,B=t.column*(e.sideways?n.h:n.w)/2*A+b,z=(E+(e.radius-E)*t.pace*h)*(1-pr*t.column*t.column)+t.drift*e.flying*h,C=Math.cos(e.tilt),M=Math.sin(e.tilt);return a.x=e.ox+C*B+M*z,a.y=e.oy+M*B-C*z,a.a=f,a}function bn(t){let e=s=>{let l=s/255;return l<=.04045?l/12.92:Math.pow((l+.055)/1.055,2.4)},[n,o,a]=[e(t[0]),e(t[1]),e(t[2])],i=Math.cbrt(.4122214708*n+.5363325363*o+.0514459929*a),d=Math.cbrt(.2119034982*n+.6806995451*o+.1073969566*a),h=Math.cbrt(.0883024619*n+.2817188376*o+.6299787005*a);return[.2104542553*i+.793617785*d-.0040720468*h,1.9779984951*i-2.428592205*d+.4505937099*h,.0259040371*i+.7827717662*d-.808675766*h]}var Nn=`#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,gr=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uStep;
uniform float uSigma;
out vec4 outColor;
void main() {
  float r = ceil(uSigma * 3.0);
  vec4 acc = vec4(0.0);
  float wsum = 0.0;
  for (float i = -48.0; i <= 48.0; i += 1.0) {
    if (abs(i) > r) continue;
    float w = exp(-0.5 * i * i / (uSigma * uSigma));
    acc += texture(uTex, vUv + uStep * i) * w;
    wsum += w;
  }
  outColor = acc / wsum;
}`,br=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uLod;
out vec4 outColor;
void main() { outColor = textureLod(uTex, vUv, uLod); }`,wr=`#version 300 es
precision highp float;
uniform vec2 uSize;
uniform vec2 uPx;
uniform float uF[19];
uniform sampler2D uC0;
uniform sampler2D uC1;
uniform sampler2D uC2;
uniform sampler2D uR0;
uniform sampler2D uR1;
uniform sampler2D uR2;
uniform int uContent;
uniform int uRevealed;
uniform int uLens;
uniform int uLive;
uniform int uSame;
uniform int uRound;
uniform float uFloor;
uniform float uRelease;
uniform float uAmplitude;
uniform float uLensWidth;
uniform float uAberration;
uniform float uBlur;
uniform float uBlurAhead;
uniform float uBlurBehind;
uniform float uNear;
uniform vec3 uPal[9];
uniform int uPalCount;
uniform vec3 uAhead;
uniform vec3 uBehind;
uniform float uLead;
uniform float uTail;
uniform float uStrength;
uniform float uRimWidth;
uniform float uRimSoftness;
uniform float uCorner;
uniform float uUneven;
uniform float uPulse;
uniform float uHairW;
uniform float uHairO;
uniform float uHairWhite;
uniform vec3 uLumps[${Ct}];
out vec4 outColor;

const float coverZone = ${Nt.toFixed(1)};
const float PI = 3.14159265;

struct Field { float d; vec2 n; vec2 q; vec2 raw; float g; };

float heldAt(vec2 p) {
  if (uF[16] <= 0.0) return 1.0;
  return smoothstep(uF[16] * 0.9, uF[16] * 1.8, length(p - vec2(uF[0], uF[1])));
}

Field fieldAt(vec2 p) {
  vec2 raw = p - vec2(uF[0], uF[1]);
  float cs = cos(uF[14]), sn = sin(uF[14]);
  vec2 q = vec2(cs * raw.x + sn * raw.y, -sn * raw.x + cs * raw.y);
  float spine = uF[2], radius = uF[3], squash = uF[4], time = uF[5], swell = uF[7];
  float mx = q.x * squash;
  vec2 v = vec2(max(abs(mx) - spine, 0.0), q.y);
  float l = max(length(v), 1e-3);
  vec2 grad = vec2(v.x * sign(q.x) * squash, v.y) / l;
  float g = max(length(grad), 1e-3);
  float bend;
  if (uF[15] > 0.5) {
    float a = atan(q.y, q.x);
    bend = 0.62 * sin(2.0 * a + time * 1.1) + 0.38 * sin(3.0 * a - time * 1.5 + 1.7);
  } else {
    float s = mx * 0.0058;
    bend = 0.62 * sin(s + time * 1.1) + 0.38 * sin(s * 2.1 - time * 1.5 + 1.7);
  }
  vec2 n = grad / g;
  Field o;
  o.d = (l - radius) / g + swell * bend;
  o.n = vec2(cs * n.x - sn * n.y, sn * n.x + cs * n.y);
  o.q = q;
  o.raw = raw;
  o.g = g;
  return o;
}

/* The progressive blur, as the stacked blurred copies: near over sharp, far
   over that, each taking over where the last ends.

   Every read names its level. These calls sit inside branches that differ
   from one pixel to the next, where the derivatives a plain texture() picks
   its mip level from are undefined: along each branch's boundary it would
   read a far smaller level, and draw the boundary as a thin dotted line. */
vec3 side(sampler2D a, sampler2D b, sampler2D c, vec2 s, float tn, float tf) {
  vec2 uv = clamp(s, vec2(0.5), uSize - 0.5) / uSize;
  vec3 col = textureLod(a, uv, 0.0).rgb;
  if (tn > 0.0) col = mix(col, textureLod(b, uv, 0.0).rgb, tn);
  if (tf > 0.0) col = mix(col, textureLod(c, uv, 0.0).rgb, tf);
  return col;
}

const vec3 spectrum[5] = vec3[5](
  vec3(0.571, 0.0, 0.0), vec3(0.343, 0.206, 0.0), vec3(0.086, 0.588, 0.086), vec3(0.0, 0.206, 0.343), vec3(0.0, 0.0, 0.571)
);

vec3 lensed(int which, vec2 s, vec2 split, float tn, float tf) {
  if (dot(split, split) < 0.0625) {
    return which == 0 ? side(uC0, uC1, uC2, s, tn, tf) : side(uR0, uR1, uR2, s, tn, tf);
  }
  vec3 o = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float along = float(i) / 4.0 * 2.0 - 1.0;
    vec3 c = which == 0 ? side(uC0, uC1, uC2, s + split * along, tn, tf) : side(uR0, uR1, uR2, s + split * along, tn, tf);
    o += c * spectrum[i];
  }
  return o;
}

float continuousRectSDF(vec2 p, vec2 halfSize, float radius) {
  float a = min(radius * 1.528665, min(halfSize.x, halfSize.y));
  vec2 q = abs(p) - (halfSize - a);
  if (q.x <= 0.0 || q.y <= 0.0) return max(abs(p.x) - halfSize.x, abs(p.y) - halfSize.y);
  const float n = 3.26;
  vec2 u = q / a;
  float norm = pow(pow(u.x, n) + pow(u.y, n), 1.0 / n);
  vec2 gg = pow(u / max(norm, 1e-4), vec2(n - 1.0));
  return (norm - 1.0) * a / max(length(gg), 1e-3);
}

/* The area's edge: the continuous corners of an iOS screen, or the circular
   ones CSS draws. */
float edgeSDF(vec2 p, vec2 halfSize, float radius) {
  if (uRound == 0) return continuousRectSDF(p, halfSize, radius);
  float r = min(radius, min(halfSize.x, halfSize.y));
  vec2 q = abs(p) - (halfSize - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 perimeterAt(vec2 p, vec2 halfSize, float r) {
  float ex = max(halfSize.x - r, 0.0);
  float ey = max(halfSize.y - r, 0.0);
  float arc = 0.5 * PI * r;
  float P = 4.0 * (ex + ey + arc);
  float ax = abs(p.x), ay = abs(p.y);
  if (ax > ex && ay > ey) {
    vec2 v = p - vec2(sign(p.x) * ex, sign(p.y) * ey);
    float a, base;
    if (p.x >= 0.0 && p.y < 0.0) { a = atan(v.x, -v.y); base = ex; }
    else if (p.x >= 0.0) { a = atan(v.y, v.x); base = ex + arc + 2.0 * ey; }
    else if (p.y >= 0.0) { a = atan(-v.x, v.y); base = 3.0 * ex + 2.0 * arc + 2.0 * ey; }
    else { a = atan(-v.y, -v.x); base = 3.0 * ex + 3.0 * arc + 4.0 * ey; }
    return vec2(base + r * clamp(a, 0.0, 0.5 * PI), P);
  }
  bool sideHit = ax > ex ? true : (ay > ey ? false : (halfSize.x - ax) < (halfSize.y - ay));
  if (sideHit) return vec2(p.x >= 0.0 ? ex + arc + (p.y + ey) : 3.0 * ex + 3.0 * arc + 2.0 * ey + (ey - p.y), P);
  return vec2(p.y < 0.0 ? (p.x >= 0.0 ? p.x : P + p.x) : ex + 2.0 * arc + 2.0 * ey + (ex - p.x), P);
}

float rimThickness(float s, float P) {
  float t = 0.08;
  for (int i = 0; i < ${Ct}; i++) {
    float ds = s - uLumps[i].x;
    ds -= P * floor(ds / P + 0.5);
    float k = ds / uLumps[i].y;
    t += uLumps[i].z * exp(-k * k);
  }
  return t / 1.0498;
}

float dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }

vec3 paletteAt(float u) {
  float x = fract(u) * float(uPalCount);
  int i = min(int(x), uPalCount - 1);
  int j = i + 1 == uPalCount ? 0 : i + 1;
  float m = fract(x);
  m = m * m * (3.0 - 2.0 * m);
  return mix(uPal[i], uPal[j], m);
}

vec3 oklabToSRGB(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  vec3 lin = clamp(vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ), 0.0, 1.0);
  return mix(12.92 * lin, 1.055 * pow(lin, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), lin));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uPx.y - gl_FragCoord.y) * (uSize.x / uPx.x);

  if (uLive == 0) {
    outColor = vec4(uRevealed == 1 ? textureLod(uR0, p / uSize, 0.0).rgb : textureLod(uC0, p / uSize, 0.0).rgb, 1.0);
    return;
  }

  Field w = fieldAt(p);
  float energy = uF[6], gravity = uF[10];
  float held = heldAt(p);

  // \u2500\u2500\u2500 The two screens, through the swell (waveLens) \u2500\u2500\u2500
  vec2 s = p;
  vec2 split = vec2(0.0);
  if (uLens == 1) {
    float u = w.d / (uLensWidth * (w.d > 0.0 ? 0.85 : 1.5));
    float lift = exp(-u * u);
    float r = max(length(w.raw), 1.0);
    vec2 swollen = w.n * energy * uAmplitude * lift * held;
    vec2 inward = w.raw / r;
    s = p - swollen + inward * gravity * exp(-r / 900.0) * held;
    split = (swollen - inward * gravity * exp(-r / 240.0) * held) * uAberration;
  }
  // The progressive blur, read where the pixel is (waveBlurMask).
  float bu = w.d / (w.d > 0.0 ? uBlurAhead : uBlurBehind);
  float radius = energy * uBlur * exp(-bu * bu) * held;
  float tn = clamp(radius / max(uNear, 1e-3), 0.0, 1.0);
  tn = tn * tn * (3.0 - 2.0 * tn);
  float tf = clamp((radius - uNear) / max(uBlur - uNear, 1e-3), 0.0, 1.0);
  tf = tf * tf * (3.0 - 2.0 * tf);

  float cover = 1.0;
  if (uContent == 1 && uF[17] > 0.5) cover = smoothstep(-coverZone, coverZone, w.d);
  if (uContent == 0) cover = 0.0;

  // How much of this pixel the canvas owns. All of it when opaque; over a
  // page, only what the wave changes: where the lens moves, splits or blurs
  // the screen, and where the revealed screen has taken over from the
  // content the page is still showing. Each reaches 1 well before its
  // effect can be seen, so the hand-over to the page has no seam.
  float own = uFloor;
  if (own < 1.0) {
    float moved = max(smoothstep(0.03, 0.4, length(s - p)), smoothstep(0.03, 0.4, length(split)));
    own = max(own, max(moved, smoothstep(0.0, 0.6, radius)));
    // (Ours, for a whole page: behind the front the page itself is the revealed screen already, so
    // the canvas lets go of it uRelease points behind the front. 0: it keeps all of it, as the package does.)
    float kept = uRelease > 0.0 ? smoothstep(-uRelease - 40.0, -uRelease, w.d) : 1.0;
    if (uSame == 0 && uContent == 1) own = max(own, (1.0 - smoothstep(0.9, 1.0, cover)) * kept);
  }

  vec3 col = vec3(0.0);
  if (own > 0.0) {
    if (uSame == 1) {
      col = lensed(0, s, split, tn, tf);
    } else {
      bool showRevealed = uRevealed == 1 && w.d <= coverZone + 6.0 && cover < 1.0;
      if (showRevealed) col = lensed(1, s, split, tn, tf);
      if (cover > 0.0) col = mix(col, lensed(0, s, split, tn, tf), cover);
    }
  }

  // \u2500\u2500\u2500 The colour (waveBand) \u2500\u2500\u2500
  float d = w.d, time = uF[5], glow = uF[11], rim = uF[13];
  vec2 c = p - uSize * 0.5;
  float inset = max(-edgeSDF(c, uSize * 0.5, uCorner), 0.0);
  bool nearEdge = rim > 0.0 && inset < max(uRimWidth * 2.2 * (1.0 + 1.9 * uUneven), uHairW * 0.5 + 0.75);
  if (glow <= 0.0 && !nearEdge) {
    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);
    return;
  }
  bool ring = uF[15] > 0.5;
  float turn = atan(w.q.y, w.q.x);
  float along = w.q.x * 0.0068;
  float lobes = ring
    ? 0.5 + 0.5 * sin(2.0 * turn + time * 1.4) * cos(turn - time * 0.7 + 1.2)
    : 0.5 + 0.5 * sin(along * 1.3 + time * 1.4) * cos(along * 0.6 - time * 0.7 + 1.2);
  float bandA = 0.0;
  if (glow > 0.0 && d < uLead) {
    if (d >= 0.0) {
      float k = 1.0 - d / uLead;
      bandA = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
    } else {
      bandA = pow(1.0 - clamp(-d / (uTail * mix(0.6, 1.3, lobes)), 0.0, 1.0), 2.3);
    }
    bandA *= glow * uStrength * mix(0.6, 1.0, exp(-inset / 140.0)) * held;
  }
  float aroundA = atan(c.y / uSize.y, c.x / uSize.x);
  float rimA = 0.0;
  float hairA = 0.0;
  float shimmer = 0.5;
  if (nearEdge) {
    vec2 edge = perimeterAt(c, uSize * 0.5, uCorner);
    float thickness = 1.0;
    if (uUneven > 0.0) thickness = max(1.0 + (rimThickness(edge.x, edge.y) - 1.0) * uUneven, 0.04);
    float hk = inset / (uRimWidth * thickness);
    float hug = exp(-hk * hk);
    float reached = 1.0 - smoothstep(-uLead * 0.7, uLead * 0.5, d);
    float kept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[12]) / w.g);
    shimmer = 0.5 + 0.5 * sin(time * 3.4 - edge.x / edge.y * 4.0 * PI);
    rimA = hug * reached * kept * rim * mix(1.0, 0.7 + 0.3 * shimmer, uPulse);
    if (uHairW > 0.0) {
      float line = 1.0 - smoothstep(uHairW * 0.5, uHairW * 0.5 + 0.75, inset);
      float hairKept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[18]) / w.g);
      hairA = line * reached * hairKept * rim * uHairO
        * mix(0.5, 1.0, smoothstep(0.1, 1.5, thickness))
        * mix(1.0, 0.55 + 0.45 * shimmer, uPulse);
    }
  }
  float a = 1.0 - (1.0 - bandA) * (1.0 - rimA);
  float total = 1.0 - (1.0 - a) * (1.0 - hairA);
  if (total <= 0.0005) {
    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);
    return;
  }
  float flow = 0.62 + (ring ? turn / (2.0 * PI) : along * 0.2) + time * 0.13 + d * 0.0015 + (ring ? 0.0 : 0.05 * sin(w.q.y * 0.009 + time));
  vec3 lab = paletteAt(flow);
  lab = mix(lab, uAhead, 0.5 * exp(-pow((d - 30.0) / 50.0, 2.0)));
  lab = mix(lab, uBehind, 0.5 * exp(-pow((d + 84.0) / 72.0, 2.0)));
  lab.yz *= 1.22;
  lab = mix(lab, vec3(0.99, 0.0, 0.0), 0.7 * exp(-pow((d + 8.0) / 26.0, 2.0)));
  vec3 rimLab = paletteAt(aroundA / (2.0 * PI) + time * (0.12 + 0.25 * uPulse) + inset * 0.0012);
  rimLab.yz *= 1.1;
  lab = mix(lab, rimLab, rimA / (rimA + bandA + 1e-4));
  vec3 rgb = oklabToSRGB(lab);
  if (hairA > 0.0) {
    vec3 hair = mix(oklabToSRGB(rimLab), vec3(1.0), uHairWhite * (0.5 + 0.5 * shimmer));
    rgb = (rgb * a * (1.0 - hairA) + hair * hairA) / total;
  }
  float noise = dither(gl_FragCoord.xy) * 2.0 / 255.0;
  // The colour over the screens, as the band view over the transition \u2014
  // premultiplied, so it lies as well over the page where the canvas is clear.
  float over = clamp(total + noise, 0.0, 1.0);
  outColor = vec4(col * own * (1.0 - over) + clamp(rgb + noise, 0.0, 1.0) * over, 1.0 - (1.0 - own) * (1.0 - over));
}`,xr=`#version 300 es
in vec3 aDot;
uniform vec2 uSize;
uniform float uPoint;
out float vA;
void main() {
  vec2 clip = vec2(aDot.x / uSize.x * 2.0 - 1.0, 1.0 - aDot.y / uSize.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  gl_PointSize = uPoint;
  vA = aDot.z;
}`,vr=`#version 300 es
precision highp float;
in float vA;
uniform float uScale;
uniform float uPoint;
out vec4 outColor;
void main() {
  float a = fract(vA);
  float size = floor(vA) / 10.0;
  float r = length(gl_PointCoord - 0.5) * uPoint;
  float edge = size * uScale * 0.5;
  float cov = clamp(edge - r + 0.5, 0.0, 1.0);
  outColor = vec4(vec3(1.0) * a * cov, a * cov);
}`;function Ea(t,e,n){let o=t.createShader(e);if(t.shaderSource(o,n),t.compileShader(o),!t.getShaderParameter(o,t.COMPILE_STATUS))throw new Error(`${e===t.VERTEX_SHADER?"vertex":"fragment"} shader: ${t.isContextLost()?"context lost":t.getShaderInfoLog(o)}`);return o}function wn(t,e,n){let o=t.createProgram();if(t.attachShader(o,Ea(t,t.VERTEX_SHADER,e)),t.attachShader(o,Ea(t,t.FRAGMENT_SHADER,n)),t.bindAttribLocation(o,0,"aPos"),t.bindAttribLocation(o,0,"aDot"),t.linkProgram(o),!t.getProgramParameter(o,t.LINK_STATUS))throw new Error(t.getProgramInfoLog(o)||"link");let a=new Map;return{p:o,loc:d=>(a.has(d)||a.set(d,t.getUniformLocation(o,d)),a.get(d))}}var yr=["uC0","uC1","uC2","uR0","uR1","uR2"],Lt=7;function Ta(t){let e=t;return{w:e.naturalWidth||e.videoWidth||e.displayWidth||e.width||1,h:e.naturalHeight||e.videoHeight||e.displayHeight||e.height||1}}var xn=class{constructor(e,n={}){this.canvas=e;this.alpha=!!n.alpha;let o=e.getContext("webgl2",{antialias:!1,premultipliedAlpha:!0,alpha:this.alpha,depth:!1,stencil:!1,preserveDrawingBuffer:!1});if(this.ok=!!o,this.gl=o,!o){this.quad=this.dots=null,this.main=this.blur=this.copy=this.dot=null;return}this.main=wn(o,Nn,wr),this.blur=wn(o,Nn,gr),this.copy=wn(o,Nn,br),this.dot=wn(o,xr,vr),this.quad=o.createBuffer(),o.bindBuffer(o.ARRAY_BUFFER,this.quad),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),o.STATIC_DRAW),this.dots=o.createBuffer()}gl;quad;dots;main;blur;copy;dot;screens={content:null,revealed:null};blank=null;sizePt={w:1,h:1};farBlur=-1;field=new Float32Array(19);dotsSize=0;pal=new Float32Array(27);palKey=null;ahead=new Float32Array(3);behind=new Float32Array(3);alpha;ok;get lost(){return!this.ok||this.gl.isContextLost()}get maxTextureSize(){return this.ok?this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE):0}has(e){return!!this.screens[e]}texture(e,n,o,a=!1){let i=this.gl,d=i.createTexture();return i.bindTexture(i.TEXTURE_2D,d),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),o?i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,o):i.texImage2D(i.TEXTURE_2D,0,i.RGBA,e,n,0,i.RGBA,i.UNSIGNED_BYTE,null),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,a?i.LINEAR_MIPMAP_LINEAR:i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),a&&i.generateMipmap(i.TEXTURE_2D),d}target(e,n){let o=this.gl,a=this.texture(e,n),i=o.createFramebuffer();return o.bindFramebuffer(o.FRAMEBUFFER,i),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,a,0),{tex:a,fb:i,w:e,h:n}}drop(e){e&&(this.gl.deleteTexture(e.tex),this.gl.deleteFramebuffer(e.fb))}quadDraw(e){let n=this.gl;n.useProgram(e.p),n.bindBuffer(n.ARRAY_BUFFER,this.quad),n.enableVertexAttribArray(0),n.vertexAttribPointer(0,2,n.FLOAT,!1,0,0),n.drawArrays(n.TRIANGLE_STRIP,0,4)}blurred(e,n,o,a,i){let d=this.gl,h=n/this.sizePt.w,s=a*h,l=Math.max(1,Math.round(s/5)),p=Math.max(1,Math.round(n/l)),f=Math.max(1,Math.round(o/l)),b=i;(!b||b.w!==p||b.h!==f)&&(this.drop(b),b=this.target(p,f));let E=this.scratch(p,f);d.viewport(0,0,p,f),d.bindFramebuffer(d.FRAMEBUFFER,b.fb),d.activeTexture(d.TEXTURE0),d.bindTexture(d.TEXTURE_2D,e),d.useProgram(this.copy.p),d.uniform1i(this.copy.loc("uTex"),0),d.uniform1f(this.copy.loc("uLod"),Math.log2(l)),this.quadDraw(this.copy);let A=s/l;return d.useProgram(this.blur.p),d.uniform1i(this.blur.loc("uTex"),0),d.uniform1f(this.blur.loc("uSigma"),Math.max(A,.01)),d.bindFramebuffer(d.FRAMEBUFFER,E.fb),d.bindTexture(d.TEXTURE_2D,b.tex),d.uniform2f(this.blur.loc("uStep"),1/p,0),this.quadDraw(this.blur),d.bindFramebuffer(d.FRAMEBUFFER,b.fb),d.bindTexture(d.TEXTURE_2D,E.tex),d.uniform2f(this.blur.loc("uStep"),0,1/f),this.quadDraw(this.blur),d.bindFramebuffer(d.FRAMEBUFFER,null),b}scratches=new Map;scratch(e,n){let o=`${e}x${n}`,a=this.scratches.get(o);return a||(a=this.target(e,n),this.scratches.set(o,a)),a}setScreen(e,n,o,a,i="content"){if(!this.ok)return;let d=this.gl,{w:h,h:s}=Ta(e);this.sizePt.w=n,this.sizePt.h=o;let l=this.screens[i];l&&(l.w!==h||l.h!==s)&&(this.dropScreen(l),l=null),l?(d.bindTexture(d.TEXTURE_2D,l.sharp),d.pixelStorei(d.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),d.texImage2D(d.TEXTURE_2D,0,d.RGBA,d.RGBA,d.UNSIGNED_BYTE,e),d.generateMipmap(d.TEXTURE_2D)):l={sharp:this.texture(h,s,e,!0),near:null,far:null,w:h,h:s},l.near=this.blurred(l.sharp,l.w,l.h,Lt,l.near),l.far=this.blurred(l.sharp,l.w,l.h,Math.max(a,Lt),l.far),this.screens[i]=l,this.farBlur=a}setSize(e,n){this.sizePt.w=Math.max(e,1),this.sizePt.h=Math.max(n,1)}clearScreen(e){this.ok&&(this.dropScreen(this.screens[e]),this.screens[e]=null)}dropScreen(e){e&&(this.gl.deleteTexture(e.sharp),this.drop(e.near),this.drop(e.far))}patchScreen(e,n,o,a){if(!this.ok)return;let i=this.screens[e];if(!i)return;let{w:d,h}=Ta(n);if(o<0||a<0||o+d>i.w||a+h>i.h)return;let s=this.gl;s.bindTexture(s.TEXTURE_2D,i.sharp),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.texSubImage2D(s.TEXTURE_2D,0,o,a,s.RGBA,s.UNSIGNED_BYTE,n),s.generateMipmap(s.TEXTURE_2D)}reblur(e){if(!this.ok)return;let n=this.screens[e];n&&(n.near=this.blurred(n.sharp,n.w,n.h,Lt,n.near),n.far=this.blurred(n.sharp,n.w,n.h,Math.max(this.farBlur,Lt),n.far))}setBlur(e){if(!(!this.ok||e===this.farBlur)){this.farBlur=e;for(let n of[this.screens.content,this.screens.revealed])n&&(n.far=this.blurred(n.sharp,n.w,n.h,Math.max(e,Lt),n.far))}}clear(){if(!this.ok)return;let e=this.gl;e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,this.canvas.width,this.canvas.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT)}blankTexture(){if(!this.blank){let e=this.gl;this.blank=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.blank),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST)}return this.blank}render(e,n,o,a,i={}){if(!this.ok)return;let d=this.screens.content;if(!d&&!this.alpha)return;if(!e&&this.alpha){this.clear();return}let h=i.same?d:this.screens.revealed??d,s=this.gl,l=this.canvas.width,p=this.canvas.height;s.bindFramebuffer(s.FRAMEBUFFER,null),s.viewport(0,0,l,p),s.disable(s.BLEND);let f=this.main;s.useProgram(f.p);let b=d?null:this.blankTexture();for(let R=0;R<6;R++){let w=R<3?d:h,I=w?R%3===0?w.sharp:R%3===1?w.near.tex:w.far.tex:b;s.activeTexture(s.TEXTURE0+R),s.bindTexture(s.TEXTURE_2D,I),s.uniform1i(f.loc(yr[R]),R)}s.uniform2f(f.loc("uSize"),this.sizePt.w,this.sizePt.h),s.uniform2f(f.loc("uPx"),l,p);let E=!!e;if(s.uniform1i(f.loc("uLive"),E?1:0),!e){s.uniform1i(f.loc("uRevealed"),0),this.quadDraw(f);return}let A=d?Math.min(Math.max(i.gain??1,0),1):0,B=e.energy*A,z=e.gravity*A,C=this.field;C[0]=e.ox,C[1]=e.oy,C[2]=e.spine,C[3]=e.radius,C[4]=e.squash,C[5]=e.time,C[6]=B,C[7]=e.swell,C[8]=e.width,C[9]=e.height,C[10]=z,C[11]=e.glow,C[12]=e.clearRadius,C[13]=e.rim,C[14]=e.tilt,C[15]=e.ring?1:0,C[16]=e.hold,C[17]=e.launched?1:0,C[18]=e.hairClearRadius,s.uniform1fv(f.loc("uF"),C);let M=B>0;s.uniform1i(f.loc("uContent"),e.hasCleared?0:1),s.uniform1i(f.loc("uRevealed"),e.launched?1:0),s.uniform1i(f.loc("uLens"),M||z>0?1:0),s.uniform1i(f.loc("uSame"),i.same||h===d?1:0),s.uniform1i(f.loc("uRound"),i.round?1:0),s.uniform1f(f.loc("uFloor"),Math.min(Math.max(i.floor??(this.alpha?0:1),0),1)),s.uniform1f(f.loc("uRelease"),Math.max(i.release??0,0)),s.uniform1f(f.loc("uAmplitude"),n.amplitude),s.uniform1f(f.loc("uLensWidth"),n.lensWidth),s.uniform1f(f.loc("uAberration"),n.aberration),s.uniform1f(f.loc("uBlur"),M?Math.max(n.blur,Lt):0),s.uniform1f(f.loc("uBlurAhead"),n.blurAhead),s.uniform1f(f.loc("uBlurBehind"),n.blurBehind),s.uniform1f(f.loc("uNear"),Lt);let y=Math.min(n.palette.colors.length,9);if(this.palKey!==n.palette){this.palKey=n.palette;for(let R=0;R<y;R++)this.pal.set(bn(n.palette.colors[R]),R*3);this.ahead.set(bn(n.palette.ahead)),this.behind.set(bn(n.palette.behind))}if(s.uniform3fv(f.loc("uPal"),this.pal),s.uniform1i(f.loc("uPalCount"),Math.max(y,1)),s.uniform3fv(f.loc("uAhead"),this.ahead),s.uniform3fv(f.loc("uBehind"),this.behind),s.uniform1f(f.loc("uLead"),n.lead),s.uniform1f(f.loc("uTail"),n.tail),s.uniform1f(f.loc("uStrength"),n.strength),s.uniform1f(f.loc("uRimWidth"),n.rimWidth),s.uniform1f(f.loc("uRimSoftness"),n.rimSoftness),s.uniform1f(f.loc("uCorner"),n.cornerRadius),s.uniform1f(f.loc("uUneven"),n.rimUnevenness),s.uniform1f(f.loc("uPulse"),n.rimPulse),s.uniform1f(f.loc("uHairW"),n.hairlineWidth),s.uniform1f(f.loc("uHairO"),n.hairlineOpacity),s.uniform1f(f.loc("uHairWhite"),n.hairlineWhite),s.uniform3fv(f.loc("uLumps"),o),this.quadDraw(f),a&&a.count>0){let R=this.dot;s.enable(s.BLEND),s.blendFunc(s.ONE,s.ONE_MINUS_SRC_ALPHA),s.useProgram(R.p),s.uniform2f(R.loc("uSize"),this.sizePt.w,this.sizePt.h);let w=l/this.sizePt.w;s.uniform1f(R.loc("uScale"),w),s.uniform1f(R.loc("uPoint"),Math.ceil((n.particleSize+1)*w)+2),s.bindBuffer(s.ARRAY_BUFFER,this.dots),this.dotsSize<a.data.length&&(s.bufferData(s.ARRAY_BUFFER,a.data.byteLength,s.DYNAMIC_DRAW),this.dotsSize=a.data.length),s.bufferSubData(s.ARRAY_BUFFER,0,a.data,0,a.count*3),s.enableVertexAttribArray(0),s.vertexAttribPointer(0,3,s.FLOAT,!1,0,0),s.drawArrays(s.POINTS,0,a.count),s.disable(s.BLEND)}}prime(e,n,o,a,i={}){if(!this.ok)return;let d=this.gl;d.enable(d.SCISSOR_TEST),d.scissor(0,0,1,1),this.render(e,n,o,a,i),d.disable(d.SCISSOR_TEST),this.clear()}dispose(){if(!this.ok)return;let e=this.gl;this.dropScreen(this.screens.content),this.dropScreen(this.screens.revealed),this.screens={content:null,revealed:null},this.blank&&e.deleteTexture(this.blank),this.blank=null;for(let n of this.scratches.values())this.drop(n);this.scratches.clear();for(let n of[this.main,this.blur,this.copy,this.dot])e.deleteProgram(n.p);e.deleteBuffer(this.quad),e.deleteBuffer(this.dots)}};var Sr=["top","bottom","left","right","center"],Pt={look:"wave",wave:{},letGo:240,from:"top",colors:null,edge:0,tones:1,soft:0,dusk:0,wake:600,line:30,dots:.5,linger:.5,drag:.2,dragCurve:3,dragHaze:1,gather:1500,hold:1.35,strike:1.8,snap:700,ripple:1,rippleRun:900,release:1200,run:1700,ramp:140,peek:.08,tight:15,curve:.4,alpha:1.1,brightness:1.8,dim:1.8,swell:.3,palette:{a:[.3868,.4775,.9051],b:[.3987,.2431,.0931],c:[.5,.5,.5],d:[.4333,.0268,.7671]}},Mr=`
html[data-sweep] { view-transition-name: root !important; }
html[data-sweep] [data-sweep-unnamed] { view-transition-name: none !important; }
html[data-sweep] [data-glass-gather] { view-transition-name: sweep-lean !important; }
html[data-sweep] [data-sweep-band] { view-transition-name: sweep-band !important; }
html[data-sweep] [data-sweep-kept] { view-transition-name: sweep-keep !important; }
@keyframes sweep-hold { from { opacity: 1; } to { opacity: 1; } }
html[data-sweep]::view-transition { pointer-events: none; }
html[data-sweep]::view-transition-group(*) { animation: sweep-hold 86400s linear both; }
html[data-sweep]::view-transition-image-pair(*) { isolation: auto; }
html[data-sweep]::view-transition-old(*),
html[data-sweep]::view-transition-new(*) { animation: none; mix-blend-mode: normal; opacity: 1; }
html[data-sweep]::view-transition-old(root) { z-index: 2; }
html[data-sweep]::view-transition-new(root) { z-index: 1; }
html[data-sweep]::view-transition-group(sweep-lean) { z-index: 2147483645; }
html[data-sweep]::view-transition-group(sweep-band) { z-index: 2147483646; }
html[data-sweep]::view-transition-group(sweep-keep) { z-index: 2147483647; }
html[data-sweep]::view-transition-old(sweep-lean),
html[data-sweep]::view-transition-old(sweep-band),
html[data-sweep]::view-transition-old(sweep-keep) { display: none; }
html[data-sweep]::view-transition-old(sweep-keep):only-child { display: block; }
`,ka=200,yn=["pointerdown","wheel","keydown"],Rr=`
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`,Er=`
precision mediump float;
uniform vec2  uRes;
uniform float uTime;
uniform float uProgress;    // 0..1 along the travel
uniform float uAlpha;
uniform float uTight;
uniform vec2  uTravel;      // where the crest starts and ends, in screens from the side it leaves
uniform float uFrom;        // 0 top, 1 bottom, 2 left, 3 right, 4 a ring from uOrigin
uniform vec2  uOrigin;      // where the ring opens, in pixels from the top left corner
uniform float uEdge;        // how far in from the edges its colour is left, in pixels (0: none)
uniform float uWake;        // how long the wake behind the front is, in pixels (0: a crest)
uniform float uLine;        // how thick the pale line at the front is, in pixels
uniform float uDots;        // how many specks of light the wake carries, 0..1
uniform float uDpr;
uniform float uLinger;      // how far past an edge the front is when its colour has gone, in screens
uniform vec4  uUnder;       // what a ring comes out from under: its centre and half size, in pixels (no size: nothing)
uniform float uUnderR;      // its corner radius, in pixels
uniform float uUnderA;      // 0..1, how much of it is still kept clear of the band
uniform float uDusk;        // 0..1, how much the page away from uOrigin darkens (while it leans in)
uniform float uTones;       // how far the colours run across the band and along it
uniform float uStops;       // 1: four colours of its own, 0: the palette
uniform vec3  uC0;
uniform vec3  uC1;
uniform vec3  uC2;
uniform vec3  uC3;
uniform float uHue;
uniform float uBrightness;
uniform float uSwell;
uniform float uCurve;       // how far the ends trail the middle, in screen heights
uniform float uCenter;      // where the curve centres, 0..1 across
uniform vec3  uPalA;
uniform vec3  uPalB;
uniform vec3  uPalC;
uniform vec3  uPalD;

#define PI 3.14159265359

vec3 pal(float t) {
  if (uStops < 0.5) return uPalA + uPalB * cos(2.0 * PI * (uPalC * t + uPalD));
  // Four colours in a ring, each run into the next.
  float f = fract(t) * 4.0;
  float k = smoothstep(0.0, 1.0, fract(f));
  if (f < 1.0) return mix(uC0, uC1, k);
  if (f < 2.0) return mix(uC1, uC2, k);
  if (f < 3.0) return mix(uC2, uC3, k);
  return mix(uC3, uC0, k);
}

// The page under the band darkens a little while it leans in, least at the point it leans towards.
vec4 dusked(vec4 c) {
  if (uDusk <= 0.0) return c;
  vec2 at = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float near = exp(-distance(at, uOrigin) / (0.45 * min(uRes.x, uRes.y)));
  return vec4(c.rgb, c.a + (1.0 - c.a) * uDusk * (1.0 - near));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 s = vec2(uv.x, 1.0 - uv.y);   // from the top left corner
  // What a ring comes out from under is left clear: the band is drawn around it, not over it.
  float clear = 1.0;
  if (uUnder.z > 0.0) {
    vec2 q = abs(s * uRes - uUnder.xy) - uUnder.zw + uUnderR;
    float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uUnderR;
    clear = mix(1.0, smoothstep(-0.5 * uDpr, 0.5 * uDpr, edge), uUnderA);
  }
  float pos = uTravel.x + uProgress * (uTravel.y - uTravel.x);
  float cross = s.x;
  float unit = uRes.y;   // what d is measured in, in pixels
  float d;
  if (uFrom > 3.5) {
    // A ring: how far out from where it opened, in screen heights.
    d = distance(s * uRes, uOrigin) / uRes.y - pos;
  } else {
    // A band: away from the side it leaves, down the screen from the top.
    bool sideways = uFrom > 1.5;
    float axis = sideways ? s.x : s.y;
    if (sideways) cross = s.y;
    if (mod(uFrom, 2.0) > 0.5) axis = 1.0 - axis;
    float shape = sideways ? uRes.x / uRes.y : uRes.y / uRes.x;
    if (sideways) unit = uRes.x;

    // The ends trail the middle on a parabola.
    float c = (cross - uCenter) / 0.5;
    float cc = clamp(c, -1.0, 1.0);
    d = axis - pos + uCurve * cc * cc;
    // Measured square to the band, not along its travel: its slanted ends would come out thinner.
    // Past the end of the curve (a band centred on something near a side of the screen runs
    // straight from there on) the measure is let go over a quarter of the screen, not at once:
    // the band would change its width along a line.
    float bend = 2.0 * uCurve * cc / 0.5 * (1.0 - smoothstep(1.0, 1.5, abs(c))) * shape;
    d /= sqrt(1.0 + bend * bend);
  }
  if (uWake > 0.5 && uStops > 0.5) {
    // A front with a wake. From the front back: a pale line, the light colour, the vivid one,
    // then the deep one thinning out; ahead of it, a faint dark haze.
    float far = d * unit;
    vec2 at = s * uRes;
    float turn = uFrom > 3.5 ? atan(at.y - uOrigin.y, at.x - uOrigin.x) / (2.0 * PI) : cross;
    float uneven = 1.0 + uTones * (sin(turn * 2.0 * PI * 3.0 + uTime * 0.6) * 0.18 + sin(turn * 2.0 * PI * 7.0 - uTime * 0.4) * 0.08);
    float b = max(-far, 0.0) / (uWake * uneven);
    float a = max(far, 0.0) / (uWake * 0.3);
    vec3 wakeCol = b < 0.07 ? mix(uC3, uC2, b / 0.07) : b < 0.22 ? mix(uC2, uC1, (b - 0.07) / 0.15) : mix(uC1, uC0, clamp((b - 0.22) / 0.4, 0.0, 1.0));
    float wakeA = step(far, 0.0) * min(0.9 * exp(-b * 4.5) + 0.35 * (1.0 - smoothstep(0.35, 1.0, b)), 1.0);
    float hazeA = step(0.0, far) * 0.45 * exp(-a * a * 1.6);
    vec3 rgb = uC0 * 0.45 * hazeA + wakeCol * wakeA;
    float alpha = hazeA + wakeA;

    // Specks of light in the wake, each in a cell of its own, coming and going.
    vec2 cell = floor(at / (16.0 * uDpr));
    float h = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
    vec2 spot = (cell + 0.2 + 0.6 * vec2(fract(h * 17.0), fract(h * 71.0))) * 16.0 * uDpr;
    float speck = step(1.0 - uDots * 0.35, h) * (1.0 - smoothstep(0.5 * uDpr, 1.5 * uDpr, distance(at, spot)));
    speck *= (0.5 + 0.5 * sin(uTime * 3.0 + h * 40.0)) * step(far, 0.0) * (1.0 - smoothstep(0.1, 1.0, b));
    rgb = rgb * (1.0 - speck) + vec3(speck);
    alpha = alpha * (1.0 - speck) + speck;

    // The colour it leaves on the edges of the screen: pale as it arrives, then vivid, then deep, then gone.
    float behindIt = max(-d, 0.0);
    float inset = min(min(at.x, uRes.x - at.x), min(at.y, uRes.y - at.y)) / max(uEdge, 1.0);
    float age = clamp(behindIt / uLinger, 0.0, 1.0);
    vec3 rimCol = age < 0.12 ? mix(uC3, uC2, age / 0.12) : age < 0.4 ? mix(uC2, uC1, (age - 0.12) / 0.28) : mix(uC1, uC0, (age - 0.4) / 0.6);
    rimCol = mix(rimCol, uC0, clamp(inset * 0.6, 0.0, 1.0));
    float rimA = exp(-inset * inset) * smoothstep(0.0, 0.04, behindIt) * (1.0 - smoothstep(0.55, 1.0, age)) * step(0.5, uEdge);
    rgb = rgb * (1.0 - rimA) + rimCol * rimA;
    alpha = alpha * (1.0 - rimA) + rimA;

    // The line at the front, over all of it.
    float line = 0.85 * exp(-far * far / (uLine * uLine));
    rgb = rgb * (1.0 - line) + mix(uC3, vec3(1.0), 0.6) * line;
    alpha = alpha * (1.0 - line) + line;

    float k = min(uAlpha, 1.0);
    gl_FragColor = dusked(vec4(rgb * uBrightness * k, alpha * k) * clear);
    return;
  }

  float band = exp(-d * d * uTight);

  // The slope of the crest, as if it stood up from the page: the colours turn with it.
  float slope = -2.0 * d * uTight * band;
  vec3 N = normalize(vec3(0.0, -slope * 0.18, 1.0));

  // A short, faint wake behind the crest, and a halo while it is mid-screen.
  float behind = max(-d, 0.0);
  float trail = smoothstep(0.0, 0.08, behind) * (1.0 - smoothstep(0.12, 0.65, behind)) * 0.10;
  float halo = exp(-d * d * 2.5) * 0.05 * 4.0 * uProgress * (1.0 - uProgress);
  // The colour it leaves on the edges of the screen, where it has passed.
  vec2 px = s * uRes;
  float inset = min(min(px.x, uRes.x - px.x), min(px.y, uRes.y - px.y)) / max(uEdge, 1.0);
  float rim = exp(-inset * inset) * smoothstep(0.0, 0.12, behind) * step(0.5, uEdge);
  float intensity = clamp(max(band, trail) + halo * (1.0 - band) + rim, 0.0, 1.0);

  float ripple = sin(cross * 12.0 + uv.y * 3.0 + uTime * 0.40) * 0.015;
  float t = N.y * 0.08 + uv.y * 0.90 + cross * 0.16 + ripple + uHue + uTime * 0.04;
  // Several tones at once: the colours run across the band, front to back, and drift along it.
  float along = uFrom > 3.5 ? atan(s.y * uRes.y - uOrigin.y, s.x * uRes.x - uOrigin.x) / (2.0 * PI) : cross;
  t += uTones * (d * 2.4 + sin(along * 2.0 * PI * 2.0 + uTime * 0.30) * 0.14 + sin(along * 2.0 * PI * 5.0 - uTime * 0.22) * 0.06);
  // Neighbouring hues run into one another instead of standing in lanes (less so with tones on: they would run into one).
  float near = mix(0.18, 0.05, clamp(uTones, 0.0, 1.0));
  vec3 col = (pal(t) * 0.50 + pal(t - near) * 0.25 + pal(t + near) * 0.25) * uBrightness;

  vec3 H = normalize(normalize(vec3(0.35, 0.55, 0.9)) + vec3(0.0, 0.0, 1.0));
  float fresnel = pow(1.0 - clamp(N.z, 0.0, 1.0), 3.0);
  float spec = pow(clamp(dot(N, H), 0.0, 1.0), 80.0);

  // Weaker as it comes on and as it leaves the screen.
  float entry = mix(0.2, 1.0, 4.0 * uProgress * (1.0 - uProgress));
  float bodyA = intensity * uAlpha * entry;
  float high = band * uAlpha * entry * uSwell;
  vec3 emit = (col * fresnel * 0.55 + vec3(spec) * 1.1) * high;
  gl_FragColor = dusked(vec4(col * bodyA + emit, min(bodyA + (fresnel * 0.4 + spec * 0.9) * high, 1.0)) * clear);
}`,Wt;function Tr(){if(Wt!==void 0)return Wt;Wt=null;let t=document.createElement("canvas"),e=t.getContext("webgl",{alpha:!0,antialias:!1,premultipliedAlpha:!0});if(!e)return null;let n=(s,l)=>{let p=e.createShader(s);return p?(e.shaderSource(p,l),e.compileShader(p),p):null},o=n(e.VERTEX_SHADER,Rr),a=n(e.FRAGMENT_SHADER,Er),i=e.createProgram();if(!o||!a||!i)return null;if(e.attachShader(i,o),e.attachShader(i,a),e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))return console.warn("[sweep] the band shader failed to compile",e.getShaderInfoLog(a)),null;e.useProgram(i),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);let d=e.getAttribLocation(i,"a");e.enableVertexAttribArray(d),e.vertexAttribPointer(d,2,e.FLOAT,!1,0,0);let h={};for(let s of["uRes","uTime","uProgress","uAlpha","uTight","uTravel","uHue","uBrightness","uSwell","uCurve","uCenter","uFrom","uOrigin","uEdge","uWake","uLine","uDots","uDpr","uLinger","uUnder","uUnderR","uUnderA","uDusk","uTones","uStops","uC0","uC1","uC2","uC3","uPalA","uPalB","uPalC","uPalD"])h[s]=e.getUniformLocation(i,s);return t.setAttribute("aria-hidden","true"),t.setAttribute("data-glass-skip",""),t.setAttribute("data-sweep-band",""),t.style.cssText="position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0",t.addEventListener("webglcontextlost",()=>{t.remove(),Wt=void 0}),Aa(),Wt={canvas:t,gl:e,at:h,hue:Math.random()*.4,born:performance.now()},Wt}function Aa(){if(document.querySelector("style[data-sweep-css]"))return;let t=document.createElement("style");t.setAttribute("data-sweep-css",""),t.textContent=Mr,document.head.appendChild(t)}function Sn(t){let e=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_ELEMENT),n=e.nextNode();for(;n;){let o=!0;if(!t.has(n)&&!n.hasAttribute("data-glass-gather")&&!n.hasAttribute("data-sweep-band")){let a=getComputedStyle(n),i=a.getPropertyValue("view-transition-name");i&&i!=="none"&&(n.setAttribute("data-sweep-unnamed",""),t.add(n)),o=a.display!=="none"}n=o?e.nextNode():kr(e)}}function kr(t){do if(t.nextSibling())return t.currentNode;while(t.parentNode());return null}function Ca(t){for(let e of t)e.removeAttribute("data-sweep-unnamed");t.clear()}var Jt,Ar=393*852,Cr=9e6,Lr={anticipation:0,pull:0,inhale:0,gatherGlow:0,gatherDots:0};function Pr(){if(Jt!==void 0)return Jt;Jt=null;let t=document.createElement("canvas"),e=new xn(t,{alpha:!0});if(!e.ok)return null;t.setAttribute("aria-hidden","true"),t.setAttribute("data-glass-skip",""),t.setAttribute("data-sweep-band",""),t.style.cssText="position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0";let n=()=>{let a=document.createElement("canvas");return a.setAttribute("aria-hidden","true"),a.setAttribute("data-glass-skip",""),a.style.cssText="position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none",a},o={canvas:t,renderer:e,pictures:[n(),n()],cut:null};t.addEventListener("webglcontextlost",()=>{t.remove();for(let a of o.pictures)a.remove();Jt=void 0}),Aa();try{let a=document.createElement("style");a.setAttribute("data-sweep-cut",""),document.head.appendChild(a);let i=a.sheet;i&&(i.insertRule("html[data-sweep]::view-transition-old(root) {}",0),i.insertRule("html[data-sweep]::view-transition-new(sweep-lean) {}",1),o.cut=[i.cssRules[0],i.cssRules[1]])}catch{}return Jt=o,o}var Fr=t=>{let[e,n,o]=Pa(t);return[e*255,n*255,o*255]},vn=(t,e,n)=>[t[0]+(e[0]-t[0])*n,t[1]+(e[1]-t[1])*n,t[2]+(e[2]-t[2])*n];function Br(t,e){if(t){let[o,a,i,d]=[0,1,2,3].map(h=>Fr(t[h%t.length]));return{colors:[a,i,o,d,a,vn(i,d,.5),vn(a,o,.5)],ahead:d,behind:o}}let n=o=>[0,1,2].map(a=>F(e.a[a]+e.b[a]*Math.cos(2*Math.PI*(e.c[a]*o+e.d[a])))*255);return{colors:[0,1,2,3,4,5,6].map(o=>n(o/7)),ahead:vn(n(.2),[255,255,255],.45),behind:vn(n(.7),[0,0,0],.3)}}function Dr({point:t,keep:e,under:n,span:o,above:a,work:i,change:d,S:h,from:s,colors:l,taken:p,engine:f,w:b}){Mt=!0;let E=e instanceof HTMLElement?e:null,A=E?.contains(document.activeElement)?document.activeElement:null;E&&(E.inert=!0);let B=()=>{!E||!E.inert||(E.inert=!1,A?.isConnected&&document.activeElement===document.body&&A.focus({preventScroll:!0}))},{canvas:z,renderer:C,pictures:M}=b,y=document.documentElement,R=innerWidth,w=innerHeight,I=p?.lean.canvas.isConnected?p:null,W=I?I.lean:Wn(t,o,e,a),O=I?.gather??0,Q=I?.haze??0,re=s==="center",ae=re?"center":s==="left"||s==="right"?"horizontal":"vertical",$=s==="right",H=s==="top",D=F(Math.sqrt(R*w/Ar),.6,2.2),ee=R/D,he=w/D,oe=xa(ae),j=oe;for(let[k,K]of Object.entries({...Lr,...h.wave}))typeof K=="number"&&Number.isFinite(K)&&(j[k]=K);oe.palette=Br(l,h.palette),oe.cornerRadius=0,oe.hairlineWidth/=Math.sqrt(D),oe.particleSize/=Math.sqrt(D);let Ce=Gn(oe),Me=Ma(oe),ie={data:new Float32Array(Me.length*3),count:0},G=Un(),_={x:0,y:0,a:0},J=re&&n?.isConnected?n.getBoundingClientRect():null,S=$?R-t.x:t.x,Ge=H?w-t.y:t.y,Re;if(re)Re=J&&J.width>0?{x:J.left,y:J.top,w:J.width,h:J.height}:{x:S-29*D,y:Ge-29*D,w:58*D,h:58*D};else if(ae==="horizontal"){let k=Math.min(w*.5,240*D);Re={x:-20*D,y:Ge-k/2,w:40*D,h:k}}else{let k=Math.min(R-48*D,345*D);Re={x:S-k/2,y:w-20*D,w:k,h:40*D}}let Rt={x:Re.x/D,y:Re.y/D,w:Re.w/D,h:Re.h/D},ue=Math.min(2,devicePixelRatio||1,Math.sqrt(Cr/(R*w))),at=Math.max(1,Math.round(R*ue)),Ve=Math.max(1,Math.round(w*ue)),nt=k=>k.hasAttribute("data-glass-skip")||k===e,Ye=(k,K)=>{let Y=M[k];Y.isConnected||document.body.appendChild(Y),(Y.width!==at||Y.height!==Ve)&&(Y.width=at,Y.height=Ve);let te=Y.getContext("2d");return te?(te.setTransform($?-ue:ue,0,0,H?-ue:ue,$?at:0,H?Ve:0),te.globalAlpha=1,te.fillStyle=pn(document.body),te.fillRect(0,0,R,w),dn(te,document.body,{origin:{left:0,top:0},region:{left:0,top:0,right:R,bottom:w},skip:nt}),C.setScreen(Y,ee,he,oe.blur,K),!0):!1};z.width=at,z.height=Ve,z.style.width=`${R}px`,z.style.height=`${w}px`,z.style.transform=$||H?`scale(${$?-1:1}, ${H?-1:1})`:"",C.clear();let ft=(k=0,K=0)=>{let Y=G.radius-Nt;if(Y<=0)return"none";let te=[],pe=(X,se)=>te.push(`${(X-k).toFixed(1)}px ${(se-K).toFixed(1)}px`);for(let[X,se]of[[-.02,-.02],[1.02,-.02],[1.02,1.02],[-.02,1.02],[-.02,-.02]])pe(X*R,se*w);let xe=Math.cos(G.tilt),Z=Math.sin(G.tilt);for(let X=0;X<=56;X++){let se=X/56*Math.PI*2,ce=((Math.cos(se)>=0?G.spine:-G.spine)+Y*Math.cos(se))/G.squash,Oe=Y*Math.sin(se),it=(G.ox+xe*ce-Z*Oe)*D,Tt=(G.oy+Z*ce+xe*Oe)*D;pe($?R-it:it,H?w-Tt:Tt)}return`polygon(evenodd, ${te.join(", ")})`},rt=Nt+oe.swell+12,We="waiting",fe=performance.now(),de=0,me=0,mt=0,Ee=1,Ie={gather:O,haze:Q},Ke=!1,je=null,Ze=null,Je=new Set,Te=()=>{for(let k of b.cut??[])k.style.clipPath=""},_e=()=>{let k=!!je&&!G.hasCleared;je?.skipTransition(),W?.end(),W=null,B(),k&&Ke&&(Ke=!1,Ye(1,"content"))},ot=k=>{_e(),k instanceof PointerEvent&&k.isPrimary&&k.button===0&&Fa(k)},lt=()=>{je=null,Ze?.cancel(),Ze=null,Te();for(let k of yn)removeEventListener(k,ot,!0);y.removeAttribute("data-sweep"),Ca(Je),e?.removeAttribute("data-sweep-kept"),We==="run"&&_e()},pt=()=>{mt=performance.now(),Ee=Ie.gather,We="run"},Ue=k=>k.catch(()=>{}).then(()=>{_e(),Ke=!1,Ye(0,"content"),requestAnimationFrame(pt)}),gt=()=>{We="turn",W?.still(),Ye(0,"content"),document.body.appendChild(z),Sn(Je),y.setAttribute("data-sweep",""),J&&e?.setAttribute("data-sweep-kept","");let k=Promise.resolve(),K=!1,Y=document.startViewTransition(async()=>{k=Promise.resolve().then(d),K=!await Promise.race([k.then(()=>!0,()=>!0),Mn(ka).then(()=>!1)]),K||(Ke=Ye(1,"revealed"),Sn(Je))});je=Y,Y.finished.catch(()=>{}).then(lt),Y.ready.then(()=>{if(K){Y.skipTransition(),Ue(k);return}if(J)try{Ze=y.animate({opacity:[1,0]},{duration:1e3,fill:"both",easing:"linear",pseudoElement:"::view-transition-old(sweep-keep)"}),Ze.pause()}catch{}for(let te of yn)addEventListener(te,ot,{capture:!0,passive:!0});pt()},()=>void Ue(k))},bt=()=>{W?.end(),W=null,je?.skipTransition(),Te(),C.lost||C.clear(),z.remove(),Mt=!1,B()};Promise.all([i,Mn(h.gather)]).then(()=>{de=performance.now(),me=Ie.gather,We="snap"},bt);let Et=J?Math.max(...[J.left,J.right].flatMap(k=>[J.top,J.bottom].map(K=>Math.hypot(k-(J.left+J.width/2),K-(J.top+J.height/2))))):0;return f.drive(()=>{if(!Mt)return!1;let k=performance.now(),{gather:K,haze:Y}=Ie;if(We==="waiting"||We==="snap"){let te=F((k-fe)/h.gather);if(K=O+Math.max(0,h.hold-O)*tt(te)*te,Y=Q,We==="snap"){let pe=Math.max(h.strike,me),xe=pe>0?h.snap*(1-me/pe):0,Z=xe>0?F((k-de)/xe):1;if(K=me+(pe-me)*La(Z),Y=Q+(1-Q)*tt(Z),Z>=1)return Ie={gather:K,haze:Y},W?.lean(K,Y),gt(),!0}}else if(We==="run"){if(C.lost)return bt(),!1;let te=k-mt,pe=F(te/(Ce*1e3)),xe=Math.max(0,1-te/Math.max(1,h.letGo))**2;if(K=Ee*xe,Y=Math.min(1,Ee)*xe,pe>=1)return bt(),!1;if(ya(pe,Rt,ee,he,oe,null,G),je){if(G.hasCleared)_e();else if(b.cut){b.cut[0].style.clipPath=ft();let X=W?.canvas.getBoundingClientRect();b.cut[1].style.clipPath=X?ft(X.left,X.top):""}Ze&&(Ze.currentTime=tt(F((G.radius*D-Et-24)/(.3*w)))*1e3)}let Z=0;for(let X of Me)Ra(X,G,Rt,oe,_),!(_.a<=.002)&&(ie.data[Z*3]=_.x,ie.data[Z*3+1]=_.y,ie.data[Z*3+2]=Math.floor(X.size*10)+Math.min(_.a,.999),Z++);ie.count=Z,C.setSize(ee,he),C.setBlur(oe.blur),C.render(G,oe,Sa(pe*Ce,ee,he,0,oe.rimPulse),ie,{floor:0,gain:1,round:!0,same:!Ke,release:Ke?rt:0})}return Ie={gather:K,haze:Y},W?.lean(K,Y),!0}),!0}var tt=t=>t*t*(3-2*t),La=t=>1-(1-t)**3,Pa=t=>{let e=t.replace("#",""),n=parseInt(e.length===3?e.replace(/./g,"$&$&"):e,16)||0;return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]},Mn=t=>new Promise(e=>setTimeout(e,t));function Fa(t){let e=a=>{if(o(),a.target!==document.documentElement)return;let i=document.elementFromPoint(t.clientX,t.clientY);!(i instanceof HTMLElement)||i===document.documentElement||(a.stopImmediatePropagation(),i.closest("a[href], button, input, select, textarea, summary, [tabindex]")?.focus({preventScroll:!0}),i.click())},n=setTimeout(()=>o(),1500),o=()=>{clearTimeout(n),removeEventListener("click",e,!0)};addEventListener("click",e,!0)}function zr({zone:t,along:e,lag:n,center:o,sideways:a,far:i}){let s=n+t,l=Math.ceil((s+t+1.5*e)/4),p=l*4,f=document.createElement("canvas");f.width=a?l:96,f.height=a?96:l;let b=f.getContext("2d");if(!b)return null;let E=b.createImageData(f.width,f.height);for(let z=0;z<96;z++){let C=F(((z+.5)/96-o)/.5,-1,1),M=s-n*C*C;for(let y=0;y<l;y++){let R=F(((y+.5)*4-M+t)/(2*t)),w=i?l-1-y:y;E.data[(a?z*f.width+w:w*f.width+z)*4+3]=Math.round(255*R*R*(3-2*R))}}b.putImageData(E,0,0);let A=f.toDataURL("image/png"),B=new Image;return B.src=A,B.decode?.().catch(()=>{}),{url:A,length:p,crest:s,read:B}}var Mt=!1,Ba=()=>typeof document<"u"&&!document.hidden&&typeof document.startViewTransition=="function"&&!matchMedia("(prefers-reduced-motion: reduce)").matches,Wn=(t,e,n,o)=>pa(t,{span:e??Math.min(innerWidth,innerHeight),keep:n,above:o,skip:n&&(a=>a===n)}),It=null;function Zr({at:t,keep:e,under:n=e,span:o,above:a,tune:i,work:d,change:h,...s}){let l={...Pt,...i},p=s.from??l.from,f=s.colors!==void 0?s.colors:l.colors,b=It;It=null;let E=Ba()&&!Mt?Gt():null,A=E&&(s.look??l.look)==="wave"?Pr():null;if(E&&A)return Dr({point:t,keep:e,under:n,span:o,above:a,work:d,change:h,S:l,from:p,colors:f?.length?f:null,taken:b,engine:E,w:A});let B=E&&Tr();if(!E||!B)return b?.lean.end(),!1;Mt=!0;let z=e instanceof HTMLElement?e:null,C=z?.contains(document.activeElement)?document.activeElement:null;z&&(z.inert=!0);let{canvas:M,gl:y,at:R}=B,w=document.documentElement,I=innerWidth,W=innerHeight,O=Math.min(2,devicePixelRatio||1),Q=b?.lean.canvas.isConnected?b:null,re=Q?Q.lean:Wn(t,o,e,a),ae=Q?.gather??0,$=Q?.haze??0,H=f?.length?f:null,D=p==="center",ee=p==="left"||p==="right",he=p==="bottom"||p==="right",oe=l.wake>0&&!!H,j=Math.max(.2,l.linger),Ce=oe?j:Math.max(.2,Math.sqrt(4.6/l.tight)),Me=Math.hypot(Math.max(t.x,I-t.x),Math.max(t.y,W-t.y))/W,ie=D?{start:0,end:Me+Ce}:{start:-.2,end:1+Ce+l.curve},G=F(ee?t.y/W:t.x/I),_=(k,K)=>{let Y=he?1-K:K;return ee?[Y*I,k*W]:[k*I,Y*W]},J=(k,K=0,Y=0)=>{let te=ie.start+(ie.end-ie.start)*k,pe=[],xe=(Z,X)=>pe.push(`${(Z-K).toFixed(1)}px ${(X-Y).toFixed(1)}px`);if(D){let Z=[[-.02,-.02],[1.02,-.02],[1.02,1.02],[-.02,1.02],[-.02,-.02]];for(let[X,se]of Z)xe(X*I,se*W);for(let X=0;X<=48;X++){let se=X/48*Math.PI*2;xe(t.x+Math.cos(se)*te*W,t.y+Math.sin(se)*te*W)}return`polygon(evenodd, ${pe.join(", ")})`}for(let Z=0;Z<=32;Z++){let X=-.02+1.04*Z/32,se=F((X-G)/.5,-1,1);xe(..._(X,te-l.curve*se*se))}return xe(..._(1.02,te+3)),xe(..._(-.02,te+3)),`polygon(${pe.join(", ")})`},S=ee?I:W,Ge=D?0:Math.max(0,l.soft)*.5*S/Math.sqrt(l.tight),Re=Ge>0?zr({zone:Ge,along:S,lag:l.curve*S,center:G,sideways:ee,far:he}):null,Rt=((D?Me:1+l.curve+Ge/S)-ie.start)/(ie.end-ie.start);M.width=Math.round(I*O),M.height=Math.round(W*O),M.style.width=`${I}px`,M.style.height=`${W}px`,y.viewport(0,0,M.width,M.height),y.uniform2f(R.uRes,M.width,M.height),y.uniform1f(R.uTight,l.tight),y.uniform2f(R.uTravel,ie.start,ie.end),y.uniform1f(R.uHue,B.hue),y.uniform1f(R.uBrightness,w.getAttribute("data-theme")==="dark"?l.dim:l.brightness),y.uniform1f(R.uSwell,l.swell),y.uniform1f(R.uCurve,l.curve),y.uniform1f(R.uCenter,G),y.uniform1f(R.uFrom,Sr.indexOf(p)),y.uniform2f(R.uOrigin,t.x*O,t.y*O),y.uniform1f(R.uEdge,l.edge*O),y.uniform1f(R.uTones,l.tones),y.uniform1f(R.uWake,l.wake*O),y.uniform1f(R.uLine,Math.max(.5,l.line)*O),y.uniform1f(R.uDots,l.dots),y.uniform1f(R.uDpr,O),y.uniform1f(R.uLinger,j);let ue=D&&n?n.getBoundingClientRect():null,at=()=>{let k=n?.isConnected?n.getBoundingClientRect():null;if(!n||!k||k.width<=0)return;let K=Math.min(k.width/2,k.height/2,parseFloat(getComputedStyle(n).borderTopLeftRadius)||0);y.uniform4f(R.uUnder,(k.left+k.width/2)*O,(k.top+k.height/2)*O,k.width/2*O,k.height/2*O),y.uniform1f(R.uUnderR,K*O)};y.uniform4f(R.uUnder,0,0,0,0),ue&&at();let Ve=ue?Math.max(Math.hypot(ue.left-t.x,ue.top-t.y),Math.hypot(ue.right-t.x,ue.top-t.y),Math.hypot(ue.left-t.x,ue.bottom-t.y),Math.hypot(ue.right-t.x,ue.bottom-t.y)):0,nt=[(Ve+24)/(ie.end*W),(Ve+24)/(ie.end*W)+.3/ie.end].map(k=>F(k,0,.98)),Ye=k=>1-tt(F((k-nt[0])/Math.max(.001,nt[1]-nt[0])));if(y.uniform1f(R.uStops,H?1:0),H)for(let k=0;k<4;k++)y.uniform3f(R[`uC${k}`],...Pa(H[k%H.length]));let{a:ft,b:rt,c:We,d:fe}=l.palette;y.uniform3f(R.uPalA,ft[0],ft[1],ft[2]),y.uniform3f(R.uPalB,rt[0],rt[1],rt[2]),y.uniform3f(R.uPalC,We[0],We[1],We[2]),y.uniform3f(R.uPalD,fe[0],fe[1],fe[2]),y.clearColor(0,0,0,0),y.clear(y.COLOR_BUFFER_BIT),document.body.appendChild(M);let de=l.hold>=l.strike,me="waiting",mt=performance.now(),Ee=0,Ie=0,Ke=0,je=1,Ze=1,Je={gather:ae,haze:$,progress:0,strength:0},Te=null,_e=[],ot=new Set,lt=()=>{Te?.skipTransition(),re?.end(),re=null},pt=k=>{lt(),k instanceof PointerEvent&&k.isPrimary&&k.button===0&&Fa(k)},Ue=()=>{Te=null;for(let k of _e)k.cancel();_e=[];for(let k of yn)removeEventListener(k,pt,!0);w.removeAttribute("data-sweep"),Ca(ot),e?.removeAttribute("data-sweep-kept"),me==="run"&&lt()},gt=()=>{Ke=performance.now(),je=Je.strength,Ze=Je.gather,me="run"},bt=()=>{me="turn",re?.still(),Sn(ot),w.setAttribute("data-sweep",""),ue&&e?.setAttribute("data-sweep-kept","");let k=Promise.resolve(),K=!1,Y=document.startViewTransition(async()=>{k=Promise.resolve().then(h),K=!await Promise.race([k.then(()=>!0,()=>!0),Mn(ka).then(()=>!1)]),K||Sn(ot)});Te=Y,Y.finished.catch(()=>{}).then(Ue),Y.ready.then(()=>{if(K){Y.skipTransition(),k.catch(()=>{}).then(()=>{lt(),requestAnimationFrame(gt)});return}let te=(X,se=0,ce=0)=>{try{let Oe=w.animate({clipPath:[J(0,se,ce),J(1,se,ce)]},{duration:1e3,fill:"both",easing:"linear",pseudoElement:X});Oe.pause(),_e.push(Oe)}catch{}},pe=(X,se=0,ce=0)=>{if(!Re)return!1;try{let Oe=Rn=>{let Ft=(ie.start+(ie.end-ie.start)*Rn)*S-Re.crest,wt=he?S-Ft-Re.length:Ft;return ee?`${(wt-se).toFixed(1)}px ${-ce}px`:`${-se}px ${(wt-ce).toFixed(1)}px`},it=ee?`${Re.length}px ${W}px`:`${I}px ${Re.length}px`,Tt=`url("${Re.url}")`,Qt=w.animate({maskImage:[Tt,Tt],maskSize:[it,it],maskRepeat:["no-repeat","no-repeat"],maskPosition:[Oe(0),Oe(1)]},{duration:1e3,fill:"both",easing:"linear",pseudoElement:X});return Qt.pause(),_e.push(Qt),!0}catch{return!1}},xe=(X,se=0,ce=0)=>void(pe(X,se,ce)||te(X,se,ce));xe("::view-transition-old(root)");let Z=re?.canvas.getBoundingClientRect();if(Z&&xe("::view-transition-new(sweep-lean)",Z.left,Z.top),ue)try{let X=w.animate({opacity:[1,1,0,0],offset:[0,nt[0],nt[1],1]},{duration:1e3,fill:"both",easing:"linear",pseudoElement:"::view-transition-old(sweep-keep)"});X.pause(),_e.push(X)}catch{}for(let X of yn)addEventListener(X,pt,{capture:!0,passive:!0});gt()},()=>k.catch(()=>{}).then(()=>{lt(),gt()}))},Et=()=>{re?.end(),re=null,Te?.skipTransition(),M.remove(),Mt=!1,z&&(z.inert=!1,C?.isConnected&&document.activeElement===document.body&&C.focus({preventScroll:!0}))};return Promise.all([d,Mn(l.gather)]).then(()=>{Ee=performance.now(),Ie=Je.gather,me="snap"},Et),E.drive(()=>{if(!Mt)return!1;let k=performance.now(),{gather:K,haze:Y,progress:te,strength:pe}=Je,xe={along:0,ring:0};if(me==="waiting"||me==="snap"){let Z=F((k-mt)/l.gather);if(K=ae+Math.max(0,l.hold-ae)*tt(Z)*Z,Y=de?Math.max($,Math.min(1,K)):$,pe=(de?1:.55)*tt(Z),te=l.peek*tt(Z),me==="snap"){let X=Math.max(l.strike,Ie),se=X>0?l.snap*(1-Ie/X):0,ce=se>0?F((k-Ee)/se):1;K=Ie+(X-Ie)*La(ce),Y=$+(1-$)*tt(ce),pe=Math.max(pe,tt(ce)),ce>=1&&bt()}}else if(me==="run"){let Z=k-Ke,X=F(Z/l.run),se=Math.max(0,1-Z/l.release)**2;K=Ze*se,Y=Math.min(1,Ze)*se;let ce=l.rippleRun>0?F(Z/l.rippleRun):1;xe={along:$e.peek+(1-$e.peek)*(1-(1-ce)**2.4),ring:l.ripple*(1-ce)**1.2*tt(F(Z/l.ramp))},te=l.peek+(1-l.peek)*(1-(1-X)**2.4),pe=(oe?1-tt(F((X-.7)/.3)):(1-X)**1.2)*(je+(1-je)*tt(F(Z/l.ramp)));for(let Oe of _e)Oe.currentTime=F(te)*1e3;if(Te&&te>=Rt&&lt(),X>=1)return Et(),!1}return Je={gather:K,haze:Y,progress:te,strength:pe},re?.lean(K,Y),re?.ripple(xe.along,xe.ring),y.uniform1f(R.uTime,(k-B.born)/1e3),y.uniform1f(R.uProgress,te),y.uniform1f(R.uAlpha,F(pe*l.alpha,0,1.5)),y.uniform1f(R.uUnderA,me==="run"?Ye(te):1),y.uniform1f(R.uDusk,F(l.dusk)*F(K)),ue&&at(),y.clear(y.COLOR_BUFFER_BIT),y.drawArrays(y.TRIANGLE_STRIP,0,4),!0}),!0}function Gr(t,e=Pt.from){let n=t.getBoundingClientRect(),o=e==="center"&&t.matches('[role="slider"]'),a={x:o?n.right-n.height/2:n.left+n.width/2,y:n.top+n.height/2},i=0;for(let p of document.querySelectorAll("[data-sweep-above]"))i=Math.max(i,p.getBoundingClientRect().bottom);let d=i<a.y?i:0,h=e==="top"?{x:a.x,y:d}:e==="bottom"?{x:a.x,y:innerHeight}:e==="left"?{x:0,y:a.y}:e==="right"?{x:innerWidth,y:a.y}:a,s=e==="center"&&i<a.y?(a.y-i)/$e.reach:1/0,l=o&&t.querySelector('[data-glass-slide="disc"]')||t;return{at:h,keep:t.closest("[data-sweep-keep]")??t,under:l,span:Math.min(innerWidth,innerHeight,s),above:d,from:e}}function Jr(t,e=Pt.from){let n=!1,o=!1,a=null,i=()=>{},d=()=>{a&&It===a&&(It=null,a.lean.end()),a=null},h=()=>{if(a&&It!==a)a=null;else{let b=F(Number(t.getAttribute("aria-valuenow"))/100||0);if(!a&&b>0&&Pt.drag>0){let{at:E,keep:A,span:B,above:z}=Gr(t,e),C=Wn(E,B,A,z);C?a=It={lean:C,gather:0,haze:0}:n=!1}if(a&&(b<=0&&!n||!a.lean.canvas.isConnected)&&(d(),n=!1),a){let E=b**Math.max(.05,Pt.dragCurve);return a.gather=Pt.drag*E,a.haze=Pt.dragHaze*E,a.lean.lean(a.gather,a.haze),!0}if(n)return!0}return o=!1},s=()=>{if(n=!0,o||!Ba()||Mt)return;let b=Gt();b&&(o=!0,i=b.drive(h))},l=()=>void(n=!1),p=["pointerdown","keydown"],f=["pointerup","pointercancel","keyup","blur"];for(let b of p)t.addEventListener(b,s);for(let b of f)t.addEventListener(b,l);return()=>{for(let b of p)t.removeEventListener(b,s);for(let b of f)t.removeEventListener(b,l);i(),d()}}export{Pt as SWEEP,Mr as SWEEP_CSS,Jr as pullPage,Gr as sweepFrom,Zr as sweepPage};
