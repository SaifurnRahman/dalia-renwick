import { DataUtils,
  BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, ClampToEdgeWrapping, Color, FloatType, HalfFloatType, LinearFilter, LinearMipmapLinearFilter,
  LinearSRGBColorSpace, Mesh, NoColorSpace, OrthographicCamera, PerspectiveCamera, PlaneGeometry, RawShaderMaterial, GLSL3, DataTexture, RGBAFormat, Scene,
  Texture, Vector2, Vector3, WebGLRenderTarget, WebGLRenderer,
} from "three";
import { bus, NUM_KEYS, type Cam } from "./bus";

const W = 150, L = 200, HS = 12;                       // map size and height scale, in world units
const P = { x: 0, z: 45, w: 44, h: 55 };               // where the portrait lies on the map
const SEA = 0.12;

const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}vec2 mod289(vec2 x){return x-floor(x*(1./289.))*289.;}vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
float sn(vec2 v){const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=mod289(i);vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);m=m*m;m=m*m;vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;m*=1.79284291400159-.85373472095314*(a0*a0+h*h);vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.*dot(m,g);}
`;

const BAKE_F = /* glsl */ `precision highp float; precision highp sampler2D;
in vec2 vUv; out vec4 o; uniform sampler2D tRelief; uniform vec3 uRoute[200];
const float W=${W}.,L=${L}.;
${NOISE}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*sn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.48;}return s;}
float ridge(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){float n=1.-abs(sn(p));s+=a*n*n;p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float blob(vec2 p,vec2 c,float r){vec2 d=p-c;return exp(-dot(d,d)/(r*r));}
void main(){
  vec2 p=vec2((vUv.x-.5)*W,(.5-vUv.y)*L);
  vec2 q=p+4.*vec2(sn(p*.03),sn(p*.03+9.));
  float h=.225+.17*fbm(q*.019);
  float r=ridge(q*.042);
  // summits for the three talks, foothills for the booking stops
  h+=.62*blob(p,vec2(36.,-14.),13.)*(.45+.75*r);
  h+=.72*blob(p,vec2(-36.,-42.),14.)*(.4+.8*r);
  h+=.66*blob(p,vec2(35.,-70.),12.)*(.4+.8*r);
  h+=.34*blob(p,vec2(-58.,2.),12.)*(.5+.7*r);
  h+=.42*blob(p,vec2(60.,-54.),11.)*(.5+.7*r);
  h+=.24*blob(p,vec2(60.,30.),16.)*(.5+.7*r);
  // quiet water around the portrait, and lakes where words sit
  vec2 e=(p-vec2(${P.x}.,${P.z}.))/vec2(43.,41.); float isle=1.-smoothstep(.62,1.25,length(e)+.10*fbm(p*.045));
  h=mix(h,.035+.05*fbm(p*.03),isle);
  h-=.20*blob(p,vec2(-2.,-14.),17.); h-=.22*blob(p,vec2(4.,-46.),17.); h-=.2*blob(p,vec2(-6.,-76.),15.);
  h=max(h,0.); h=h>.86?.86+(h-.86)*.4:h;
  // the portrait
  vec2 f=(p-vec2(${P.x}.-${P.w / 2}.,${P.z}.-${P.h / 2}))/vec2(${P.w}.,${P.h}.);
  float m=0.;
  if(f.x>0.&&f.x<1.&&f.y>0.&&f.y<1.){
    vec3 t=texture(tRelief,vec2(f.x,1.-f.y)).rgb; m=t.b;
    m*=1.-smoothstep(.80,.985,f.y+.03*fbm(p*.2)); m*=smoothstep(0.,.02,f.x)*smoothstep(1.,.98,f.x);
    float rel=t.r; h=mix(h,.24+.60*rel,m);
  }
  float d=1e3,tt=0.;
  for(int i=0;i<199;i++){vec2 a=uRoute[i].xy,b=uRoute[i+1].xy;vec2 pa=p-a,ba=b-a;float k=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);float dd=length(pa-ba*k);if(dd<d){d=dd;tt=mix(uRoute[i].z,uRoute[i+1].z,k);}}
  o=vec4(h,min(d,8.)/8.,tt,m);
}`;

const V = /* glsl */ `precision highp float; precision highp sampler2D;
in vec3 position; uniform mat4 projectionMatrix,modelViewMatrix; uniform sampler2D tBake; uniform float uFig; out vec2 vUv; out float vD;
void main(){ vUv=vec2(position.x/${W}.+.5,.5-position.z/${L}.); vec4 b=texture(tBake,vUv); vec3 p=position; p.y=max(b.r,${SEA})*${HS}.; p.y=mix(p.y,${SEA}*${HS}.+(p.y-${SEA}*${HS}.)*.5*uFig,b.a); vec4 mv=modelViewMatrix*vec4(p,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`;

const F = /* glsl */ `precision highp float; precision highp sampler2D;
in vec2 vUv; in float vD; out vec4 o;
uniform sampler2D tBake,tPhoto,tInk,tTrail,tTone; uniform vec2 uTex; uniform float uRouteT,uMist,uFar,uOpen,uFig,uSeam; uniform vec2 uHead;
const float W=${W}.,L=${L}.,HS=${HS}.,SEA=${SEA};
const vec3 CHART=vec3(.957,.965,.945),INK=vec3(.078,.129,.169),BLUE=vec3(.122,.306,.549),ROUTE=vec3(.761,.094,.478);
float H(vec2 u){return texture(tBake,u).r;}
vec3 tones(float t){
  vec3 c=mix(vec3(.098,.212,.329),vec3(.153,.361,.553),smoothstep(0.,.20,t)); c=mix(c,vec3(.447,.647,.745),smoothstep(.18,.36,t)); c=mix(c,vec3(.741,.835,.729),smoothstep(.34,.50,t));
  c=mix(c,vec3(.894,.851,.667),smoothstep(.48,.66,t)); c=mix(c,vec3(.949,.910,.800),smoothstep(.64,.82,t)); return mix(c,vec3(.985,.975,.935),smoothstep(.82,1.,t)); }
vec3 ramp(float t){
  vec3 c=mix(vec3(.925,.945,.905),vec3(.815,.876,.765),smoothstep(0.,.22,t));
  c=mix(c,vec3(.706,.800,.655),smoothstep(.18,.40,t)); c=mix(c,vec3(.862,.806,.620),smoothstep(.40,.58,t));
  c=mix(c,vec3(.875,.745,.505),smoothstep(.56,.74,t)); c=mix(c,vec3(.945,.880,.780),smoothstep(.76,.90,t)); return mix(c,vec3(.985,.978,.955),smoothstep(.90,1.,t)); }
void main(){
  vec4 b=texture(tBake,vUv); float h=b.r,m=b.a; vec2 px=1./uTex;
  vec2 wp=vec2((vUv.x-.5)*W,(.5-vUv.y)*L);
  float hx=H(vUv+vec2(px.x,0.))-H(vUv-vec2(px.x,0.)),hz=H(vUv+vec2(0.,px.y))-H(vUv-vec2(0.,px.y));
  vec3 n=normalize(vec3(-hx*HS/(2.*W*px.x),1.,hz*HS/(2.*L*px.y)));
  float N=mix(26.,44.,m);
  float e=(h-SEA)/(1.-SEA),f=e*N,lv=floor(f);
  float land=smoothstep(0.,.002,h-SEA);
  float pt=clamp((lv/N-.20)/.62,0.,1.); vec3 c=mix(ramp(clamp(lv/N,0.,1.)),ramp(.14+.64*pt),m);
  // light from the north-west, like every printed relief map
  float sh=dot(n,normalize(vec3(-.55,.95,-.6)));
  c*=mix(.70,1.09,smoothstep(.15,1.,sh));
  // each contour is a sheet of paper that throws a small shadow
  vec2 ld=vec2(-1.1,1.1)*px*1.6; float up=floor((H(vUv+ld)-SEA)/(1.-SEA)*N)-lv; c*=1.-.13*clamp(up,0.,1.)*land;
  float w=fwidth(f)+1e-5; float dl=abs(fract(f-.5)-.5)/w; float ln=(1.-smoothstep(.35,1.25,dl))*(1.-smoothstep(.45,1.1,w));
  float idx=step(.5,1.-abs(mod(floor(f+.5),5.))); c=mix(c,INK*1.5,ln*mix(.26,.55,idx)*land);
  c=mix(c,c*.72,smoothstep(.5,1.4,w)*.55*land);
  // water
  vec3 sea=vec3(.862,.914,.938); float bd=(SEA-h)*46.,bw=fwidth(bd)+1e-5; float bl=(1.-smoothstep(.2,1.2,abs(fract(bd-.5)-.5)/bw))*step(.5,bd)*(1.-smoothstep(2.6,4.2,bd));
  sea=mix(sea,BLUE,bl*.20); c=mix(sea,c,land);
  float cw=fwidth(h)+1e-6; c=mix(c,BLUE,(1.-smoothstep(.5,1.7,abs(h-SEA)/cw))*.75*(1.-m));
  // graticule, 10 units
  vec2 g=abs(fract(wp/10.-.5)-.5)/(fwidth(wp/10.)+1e-6); float gl=1.-smoothstep(.0,1.,min(g.x,g.y)); c=mix(c,BLUE,gl*.16*(1.-m));
  // printed names
  vec4 ink=texture(tInk,vUv); c=mix(c,ink.rgb/max(ink.a,.001),ink.a*.92*(1.-m));
  // haze that clears where you point
  float seen=texture(tTrail,vUv).r; float mist=uMist*(1.-seen)*(1.-m)*smoothstep(-.1,.4,h-SEA+.14); c=mix(c,CHART,mist);
  // the portrait printed as a map: dark hair is deep water, light skin is high ground
  vec2 q=(wp-vec2(${P.x}.-${P.w / 2}.,${P.z}.-${P.h / 2}))/vec2(${P.w}.,${P.h}.);
  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){
    vec2 tu=vec2(q.x,1.-q.y); float cover=texture(tPhoto,tu).a*(1.-smoothstep(.80,.97,q.y));
    // nothing is printed under the photo, so no contour shows through her face while it fades
    float eg=q.x+.016*sin(q.y*21.+1.)+.008*sin(q.y*47.)-(q.y-.35)*.10; cover*=smoothstep(uSeam-.036,uSeam-.022,eg);
    float tf=texture(tTone,tu).r*14.,tl=floor(tf),tw=fwidth(tf)+1e-5; vec3 pc=tones(tl/13.);
    float up2=step(tl+.5,floor(texture(tTone,tu+vec2(-.0042,.0036)).r*14.)); pc*=1.-.085*up2;
    float td=abs(fract(tf-.5)-.5)/tw; float five=step(mod(floor(tf+.5),4.),.5); float tn=(1.-smoothstep(.45,1.45,td))*(1.-smoothstep(.55,1.3,tw));
    pc=mix(pc,vec3(.07,.15,.24),tn*mix(.26,.55,five)); pc*=mix(.86,1.05,smoothstep(.25,.95,sh));
    vec3 around=mix(sea,c,1.-smoothstep(.02,.25,m)); around=mix(around,sea,max(1.-uFig,1.-smoothstep(uSeam-.036,uSeam-.022,eg))*smoothstep(0.,.01,m)); c=mix(around,pc,cover*uFig);
  }
  // the route
  float d=b.g*8.,aw=fwidth(d)+1e-5; float lw=max(.19*mix(.45,1.,n.y),aw*1.1); float on=step(b.b,uRouteT);
  float cas=(1.-smoothstep(lw+.13,lw+.13+aw*1.2,d))*on; c=mix(c,CHART,cas*.85);
  float rt=(1.-smoothstep(lw-aw*.6,lw+aw*.6,d))*on; c=mix(c,ROUTE,rt);
  float hd=length(wp-uHead),ha=fwidth(hd)+1e-5; float dot1=1.-smoothstep(.85-ha,.85+ha,hd),ring=1.-smoothstep(1.35-ha,1.35+ha,hd);
  c=mix(c,CHART,ring*step(.02,uRouteT)); c=mix(c,ROUTE,dot1*step(.02,uRouteT));
  // the page is the horizon
  vec2 ed=smoothstep(vec2(0.),vec2(.10,.08),vUv)*smoothstep(vec2(0.),vec2(.10,.08),1.-vUv);
  float far=smoothstep(uFar*1.05,uFar*2.05,vD); c=mix(CHART,c,(1.-far)*ed.x*ed.y*uOpen);
  o=vec4(c,1.);
}`;

const PY = 4.6; // height of the photo sheet, level with the middle of the face on the relief
const PV = /* glsl */ `precision highp float; in vec3 position; in vec2 uv; uniform mat4 projectionMatrix,modelViewMatrix; out vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const PF = /* glsl */ `precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o; uniform sampler2D tPhoto; uniform float uSeam,uOpen,uFig;
void main(){ vec2 q=vec2(vUv.x,1.-vUv.y); vec4 ph=texture(tPhoto,vUv); float fade=1.-smoothstep(.80,.97,q.y);
  float edge=q.x+.016*sin(q.y*21.+1.)+.008*sin(q.y*47.)-(q.y-.35)*.10; float ew=fwidth(edge)+1e-5; float rev=smoothstep(-ew,ew,uSeam-edge);
  float a=ph.a*rev*fade; float sl=(1.-smoothstep(1.2,2.6,abs(uSeam-edge)/ew))*smoothstep(.35,.75,ph.a)*fade;
  o=vec4(mix(ph.rgb,vec3(.702,.086,.439),sl),max(a,sl)*uOpen*uFig); }`;

const ROUTE_PTS: [number, number][] = [
  [-66, 92], [-40, 82], [-27, 62], [-31, 38], [-22, 14], [-4, 9], [12, 6], [20, -6], [30, -14], [40, -22], [30, -32], [8, -30], [-10, -34], [-26, -40], [-38, -46], [-36, -58],
  [-16, -62], [4, -60], [18, -64], [28, -70], [40, -78], [48, -66], [44, -48], [54, -28], [62, 0], [48, 14], [34, 4], [10, -2], [-18, -6], [-34, 6], [-46, 26], [-60, 30], [-64, 14], [-52, 2], [-56, -14],
  [-56, -30], [-58, -50], [-46, -66], [-28, -80], [-6, -86], [16, -90], [34, -87], [50, -78], [56, -66], [54, -56],
];

function names(size: number) {
  const c = document.createElement("canvas"); c.width = size; c.height = Math.round((size * L) / W);
  const x = c.getContext("2d")!, s = size / W;
  const put = (t: string, wx: number, wz: number, fs: number, rot = 0, water = false, sp = 0.08) => {
    x.save(); x.translate((wx + W / 2) * s, (wz + L / 2) * s); x.rotate((rot * Math.PI) / 180);
    x.font = water ? `italic 400 ${fs * s}px "Libre Caslon Text", Georgia, serif` : `600 ${fs * s}px "Instrument Sans Variable", sans-serif`;
    try { (x as any).letterSpacing = `${fs * s * (water ? sp * 2.4 : sp)}px`; } catch {}
    x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
    if (!water) { x.strokeStyle = "rgba(244,246,241,.85)"; x.lineWidth = fs * s * 0.22; x.strokeText(t, 0, 0); }
    x.fillStyle = water ? "#1F4E8C" : "#14212B"; x.fillText(t, 0, 0); x.restore();
  };
  put("The Quiet Water", 0, 80, 2.6, 0, true, 0.2); put("Bay of", -31, 66, 1.7, -8, true); put("Second Thoughts", -31, 68.8, 1.7, -8, true);
  put("Lake Perhaps", -2, -15, 2.3, -6, true); put("Lake Later", 5, -47, 2.2, 5, true); put("Lake We'll See", -7, -76, 2, -3, true);
  put("The Blank Quarter", 47, -8, 1.9); put("Mount Hindsight", -42, -34.5, 2); put("Wrong Turn Ridge", 40, -62.5, 1.9, -5);
  put("Old plan (abandoned)", 57, 18, 1.4); put("Shortcut (long)", 18, -34, 1.4, 12); put("Here, probably", -55, 34, 1.6); put("Point of No Plan", 32, 28, 1.5);
  put("Hold Hill", -60, -5, 1.7); put("Detail Downs", -62, -34, 1.6); put("Sign Here", -8, -90, 1.5); put("Deposit Pass", 33, -92, 1.5); put("Showday", 63, -60, 2);
  const t = new CanvasTexture(c); t.colorSpace = NoColorSpace; t.minFilter = LinearMipmapLinearFilter; t.premultiplyAlpha = true; return t;
}

function image(src: string) { return new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = no; i.src = src; }); }

/** relief.webp packs a 12-bit height in R and G and the figure's soft mask in B */
function reliefTexture(img: HTMLImageElement) {
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(img, 0, 0);
  const s = x.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height, d = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const a = (y * w + i) * 4, b = ((h - 1 - y) * w + i) * 4; d[b] = (s[a] * 256 + s[a + 1]) / 65535; d[b + 2] = s[a + 2] / 255; d[b + 3] = 1; }
  return { d, w, h };
}

function spread(n: number, lo: number, hi: number, a: number, b: number, share: number) {
  // more vertices where the portrait lies, fewer elsewhere
  const inN = Math.round(n * share), l = Math.round((n - inN) * ((a - lo) / (a - lo + hi - b))), r = n - inN - l, out: number[] = [];
  for (let i = 0; i < l; i++) out.push(lo + ((a - lo) * i) / l); for (let i = 0; i < inN; i++) out.push(a + ((b - a) * i) / inN); for (let i = 0; i <= r; i++) out.push(b + ((hi - b) * i) / r);
  return out;
}

export async function start(canvas: HTMLCanvasElement, opts: { reduced: boolean; onReady: () => void; onFail: () => void }) {
  const small = Math.min(innerWidth, innerHeight) < 640, weak = (navigator.hardwareConcurrency || 4) <= 4 && small;
  let renderer: WebGLRenderer;
  try { renderer = new WebGLRenderer({ canvas, antialias: !small, powerPreference: "high-performance", alpha: false, stencil: false }); } catch { opts.onFail(); return () => {}; }
  renderer.outputColorSpace = LinearSRGBColorSpace; renderer.setClearColor(new Color().setRGB(0.957, 0.965, 0.945, LinearSRGBColorSpace), 1);
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const f32 = !!gl.getExtension("EXT_color_buffer_float") && !!gl.getExtension("OES_texture_float_linear");
  if (!f32 && !gl.getExtension("EXT_color_buffer_half_float") && !gl.getExtension("EXT_color_buffer_float")) { renderer.dispose(); opts.onFail(); return () => {}; }
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.6 : 1.75);

  const [rel, photo, tone] = await Promise.all([image("/world/relief.webp"), image(small ? "/world/dalia-sm.webp" : "/world/dalia.webp"), image("/world/tone.webp"),
    Promise.race([Promise.all([document.fonts.load('italic 40px "Libre Caslon Text"'), document.fonts.load('600 40px "Instrument Sans Variable"')]), new Promise((r) => setTimeout(r, 1800))])]) as [HTMLImageElement, HTMLImageElement, HTMLImageElement, unknown];

  // ---- bake the land once, then every frame only reads it
  const curve = new CatmullRomCurve3(ROUTE_PTS.map(([x, z]) => new Vector3(x, 0, z)), false, "centripetal");
  const pts: Vector3[] = []; for (let i = 0; i < 200; i++) { const v = curve.getPointAt(i / 199); pts.push(new Vector3(v.x, v.z, i / 199)); }
  const { d, w, h } = reliefTexture(rel); const rt = new DataTexture(d, w, h, RGBAFormat, FloatType);
  let half: DataTexture | null = null;
  if (!gl.getExtension("OES_texture_float_linear")) { const u = new Uint16Array(d.length); for (let i = 0; i < d.length; i++) u[i] = DataUtils.toHalfFloat(d[i]); half = new DataTexture(u, w, h, RGBAFormat, HalfFloatType); }
  const relief = half ?? rt; relief.minFilter = relief.magFilter = LinearFilter; relief.colorSpace = NoColorSpace; relief.needsUpdate = true;
  const BW = weak ? 768 : small ? 1024 : 1536, BH = Math.round((BW * L) / W);
  const target = new WebGLRenderTarget(BW, BH, { type: f32 ? FloatType : HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: ClampToEdgeWrapping, wrapT: ClampToEdgeWrapping, depthBuffer: false, colorSpace: NoColorSpace });
  const bakeMat = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: "precision highp float;in vec3 position;in vec2 uv;out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: BAKE_F, uniforms: { tRelief: { value: relief }, uRoute: { value: pts } }, depthTest: false });
  const quad = new Mesh(new PlaneGeometry(2, 2), bakeMat); const bs = new Scene(); bs.add(quad);
  renderer.setRenderTarget(target); renderer.render(bs, new OrthographicCamera(-1, 1, 1, -1, 0, 1)); renderer.setRenderTarget(null);
  quad.geometry.dispose(); bakeMat.dispose(); relief.dispose();

  const ph = new Texture(photo); ph.colorSpace = NoColorSpace; ph.minFilter = LinearMipmapLinearFilter; ph.anisotropy = 8; ph.needsUpdate = true;
  const td = reliefTexture(tone), th = new Uint16Array(td.d.length); for (let i = 0; i < th.length; i++) th[i] = DataUtils.toHalfFloat(td.d[i]);
  const tn = new DataTexture(th, td.w, td.h, RGBAFormat, HalfFloatType); tn.colorSpace = NoColorSpace; tn.minFilter = tn.magFilter = LinearFilter; tn.needsUpdate = true;
  const ink = names(small ? 1024 : 2048); ink.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tc = document.createElement("canvas"); tc.width = 96; tc.height = 128; const tx = tc.getContext("2d")!; tx.fillStyle = "#000"; tx.fillRect(0, 0, 96, 128);
  const trail = new CanvasTexture(tc); trail.colorSpace = NoColorSpace; trail.minFilter = LinearFilter; trail.generateMipmaps = false;

  const uni = { tBake: { value: target.texture }, tPhoto: { value: ph }, tInk: { value: ink }, tTone: { value: tn }, tTrail: { value: trail }, uTex: { value: new Vector2(BW, BH) }, uRouteT: { value: 0 }, uMist: { value: 0.5 }, uFar: { value: 120 }, uOpen: { value: opts.reduced ? 1 : 0 }, uFig: { value: 1 }, uSeam: { value: 1.3 }, uHead: { value: new Vector2(-999, 0) } };
  const mat = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: V, fragmentShader: F, uniforms: uni });
  const nx = weak ? 180 : small ? 250 : 460, nz = weak ? 230 : small ? 320 : 580;
  const xs = spread(nx, -W / 2, W / 2, P.x - P.w / 2, P.x + P.w / 2, 0.5), zs = spread(nz, -L / 2, L / 2, P.z - P.h / 2, P.z + P.h / 2, 0.45);
  const cx = xs.length, cz = zs.length, pos = new Float32Array(cx * cz * 3), id = new Uint32Array((cx - 1) * (cz - 1) * 6);
  for (let j = 0, a = 0; j < cz; j++) for (let i = 0; i < cx; i++) { pos[a++] = xs[i]; pos[a++] = 0; pos[a++] = zs[j]; }
  for (let j = 0, a = 0; j < cz - 1; j++) for (let i = 0; i < cx - 1; i++) { const p0 = j * cx + i, p1 = p0 + 1, p2 = p0 + cx, p3 = p2 + 1; id[a++] = p0; id[a++] = p2; id[a++] = p1; id[a++] = p1; id[a++] = p2; id[a++] = p3; }
  const geo = new BufferGeometry(); geo.setAttribute("position", new BufferAttribute(pos, 3)); geo.setIndex(new BufferAttribute(id, 1));
  const land = new Mesh(geo, mat); land.frustumCulled = false; const scene = new Scene(); scene.add(land);
  const pu = { tPhoto: { value: ph }, uSeam: uni.uSeam, uOpen: uni.uOpen, uFig: uni.uFig };
  const sheet = new Mesh(new PlaneGeometry(P.w, P.h), new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: PV, fragmentShader: PF, uniforms: pu, transparent: true, depthTest: false, depthWrite: false }));
  sheet.geometry.rotateX(-Math.PI / 2); sheet.geometry.translate(P.x, PY, P.z); sheet.renderOrder = 2; sheet.frustumCulled = false; scene.add(sheet);

  const cam = new PerspectiveCamera(26, 1, 5, 700);
  let vw = 0, vh = 0, narrow = false;
  const size = () => { vw = canvas.clientWidth || innerWidth; vh = canvas.clientHeight || innerHeight; narrow = vw / vh < 0.9; renderer.setPixelRatio(dpr); renderer.setSize(vw, vh, false); cam.aspect = vw / vh; dirty = true; };
  let dirty = true;
  const want = (): Cam => { const t = bus.target; return narrow && t.m ? { ...t, ...t.m } : t; };
  const cur: Cam = { ...want() }; const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: false, moved: 0 };
  if (!opts.reduced) { cur.seam = 1.25; cur.route = 0; cur.dist *= 1.12; }
  const look = new Vector3(), up = new Vector3(), off = new Vector3(), ray = new Vector3();

  const place = (c: Cam, px: number, py: number) => {
    const T = ((c.tilt + py * 2.2) * Math.PI) / 180, A = ((c.az + px * 2.6) * Math.PI) / 180;
    const st = Math.sin(T), ct = Math.cos(T), sa = Math.sin(A), ca = Math.cos(A);
    off.set(-sa * st, ct, ca * st).multiplyScalar(c.dist); up.set(sa * ct, st, -ca * ct); look.set(c.x, c.y, c.z);
    cam.position.copy(look).add(off); cam.up.copy(up); cam.lookAt(look); cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[8] -= c.sx * 2; cam.projectionMatrix.elements[9] -= c.sy * 2; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
    uni.uFar.value = c.dist;
  };
  const clearHaze = (sx: number, sy: number) => {
    ray.set(sx, sy, 0.5).unproject(cam).sub(cam.position).normalize(); if (ray.y > -0.05) return;
    const t = (3 - cam.position.y) / ray.y, gx = cam.position.x + ray.x * t, gz = cam.position.z + ray.z * t;
    const u = (gx / W + 0.5) * 96, v = (gz / L + 0.5) * 128, r = 11; const g = tx.createRadialGradient(u, v, 0, u, v, r); g.addColorStop(0, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
    tx.fillStyle = g; tx.fillRect(u - r, v - r, r * 2, r * 2); trail.needsUpdate = true;
  };

  let last = 0, raf = 0, slow = 0, frames = 0, alive = true, born = 0;
  const step = (now: number) => {
    raf = 0; if (!alive) return; const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); if (!born) born = now; last = now;
    const t = want(), rate = opts.reduced ? 1 : 1 - Math.exp(-dt * 3.4); let moving = 0;
    const heroNear = Math.max(0, 1 - Math.abs(bus.target.tilt - 2) / 4 - (bus.target.seam > 1 ? 1 : 0) - (1 - bus.target.fig));
    const seamT = ptr.on && heroNear > 0.5 && now - ptr.moved < 6000 ? 0.6 + 0.62 * (ptr.tx * 0.5 + 0.5) : t.seam;
    for (const n of NUM_KEYS) { const goal = n === "seam" ? seamT : n === "fig" ? Math.min(t.fig, Math.max(0, Math.min(1, 1 - (cur.tilt - 6) / 8))) : t[n]; const r = n === "route" ? (opts.reduced ? 1 : 1 - Math.exp(-dt * 1.9)) : n === "seam" && born && now - born < 3200 && !ptr.on ? 1 - Math.exp(-dt * 1.5) : n === "fig" && goal < cur.fig && !opts.reduced ? 1 - Math.exp(-dt * 9) : rate; const dv = goal - cur[n]; cur[n] += dv * r; moving = Math.max(moving, Math.abs(dv) / (n === "dist" || n === "x" || n === "z" || n === "az" || n === "tilt" ? 60 : 1)); }
    ptr.x += (ptr.tx - ptr.x) * (opts.reduced ? 0 : 1 - Math.exp(-dt * 4)); ptr.y += (ptr.ty - ptr.y) * (opts.reduced ? 0 : 1 - Math.exp(-dt * 4)); moving = Math.max(moving, Math.abs(ptr.tx - ptr.x) * 0.1, Math.abs(ptr.ty - ptr.y) * 0.1);
    if (uni.uOpen.value < 1) { uni.uOpen.value = Math.min(1, uni.uOpen.value + dt * 1.3); moving = 1; }
    place(cur, ptr.x, ptr.y);
    pu.uSeam.value = cur.seam; uni.uFig.value = cur.fig; sheet.visible = cur.fig > 0.004; uni.uRouteT.value = cur.route; uni.uMist.value = cur.mist; const hp = curve.getPointAt(Math.min(1, Math.max(0, cur.route))); uni.uHead.value.set(hp.x, hp.z);
    renderer.render(scene, cam); dirty = false; frames++;
    if (frames > 12 && frames < 90 && dt > 0.034) slow++; if (frames === 90 && slow > 45 && dpr > 1) { dpr = Math.max(1, dpr * 0.66); size(); }
    if (moving > 0.0006) ask(); else last = 0;
  };
  const ask = () => { if (!raf && alive && !document.hidden) raf = requestAnimationFrame(step); };
  const onMove = (e: PointerEvent) => { if (e.pointerType === "touch") return; ptr.tx = (e.clientX / vw) * 2 - 1; ptr.ty = (e.clientY / vh) * 2 - 1; ptr.on = true; ptr.moved = performance.now(); if (cur.mist > 0.2) clearHaze(ptr.tx, -ptr.ty); ask(); };
  const onTouch = (e: TouchEvent) => { const a = e.touches[0]; if (!a || cur.mist < 0.2) return; clearHaze((a.clientX / vw) * 2 - 1, 1 - (a.clientY / vh) * 2); ask(); };
  const onSize = () => { size(); ask(); };
  const onVis = () => { last = 0; dirty = true; ask(); };
  addEventListener("pointermove", onMove, { passive: true }); addEventListener("touchmove", onTouch, { passive: true }); addEventListener("resize", onSize); document.addEventListener("visibilitychange", onVis);
  bus.listeners.add(ask);
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); alive = false; opts.onFail(); });
  size(); place(cur, 0, 0); await renderer.compileAsync(scene, cam).catch(() => {});
  if (process.env.NODE_ENV !== "production" || location.hash.includes("probe")) (window as any).__world = { cur, uni, bus, renderer, snap(name?: string, ov?: Partial<Cam>) { if (name) bus.go(name); Object.assign(cur, want(), ov); uni.uOpen.value = 1; place(cur, 0, 0); pu.uSeam.value = cur.seam; uni.uFig.value = cur.fig; sheet.visible = cur.fig > 0.004; uni.uRouteT.value = cur.route; uni.uMist.value = cur.mist; const hp = curve.getPointAt(Math.min(1, Math.max(0, cur.route))); uni.uHead.value.set(hp.x, hp.z); renderer.render(scene, cam); return canvas.toDataURL("image/jpeg", 0.9); } };
  bus.ready = true; opts.onReady(); ask();
  return () => { alive = false; cancelAnimationFrame(raf); bus.listeners.delete(ask); removeEventListener("pointermove", onMove); removeEventListener("touchmove", onTouch); removeEventListener("resize", onSize); document.removeEventListener("visibilitychange", onVis); geo.dispose(); mat.dispose(); target.dispose(); renderer.dispose(); };
}
