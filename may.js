// Night view of a building: light of every lamp ray traced beforehand, mixed here with the colours chosen by the visitor.
// Everything runs in the visitor's own browser. No outside library, nothing is sent anywhere. No project number in here: all of them come from du_an.json (DA) and the data files.

// ---------------------------------------------------------------- files: numbers and light maps kept as grey PNG
export async function bung(khuc) {
  if (typeof DecompressionStream !== 'undefined') {
    try { return new Uint8Array(await new Response(new Blob(khuc).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); } catch (e) { /* fall through */ }
  }
  let n = 0; for (const k of khuc) n += k.length; const a = new Uint8Array(n); n = 0; for (const k of khuc) { a.set(k, n); n += k.length; } return inflate(a.subarray(2));
}
function inflate(s) { // small inflate for browsers without DecompressionStream
  let o = new Uint8Array(1 << 22), n = 0, p = 0, b = 0, c = 0; const need = k => { if (n + k > o.length) { const t = new Uint8Array(Math.max(o.length * 2, n + k)); t.set(o); o = t; } };
  const bit = k => { while (c < k) { b |= s[p++] << c; c += 8; } const v = b & ((1 << k) - 1); b >>>= k; c -= k; return v; };
  const tree = L => { const N = new Uint16Array(16), S = new Uint16Array(L.length), O = new Uint16Array(16); for (const l of L) N[l]++; N[0] = 0; for (let i = 1; i < 16; i++) O[i] = O[i - 1] + N[i - 1]; L.forEach((l, i) => { if (l) S[O[l]++] = i; }); return { N, S }; };
  const sym = t => { let q = 0, f = 0, i = 0; for (let l = 1; l < 16; l++) { q |= bit(1); const k = t.N[l]; if (q - k < f) return t.S[i + q - f]; i += k; f = (f + k) << 1; q <<= 1; } return -1; };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  for (let last = 0; !last;) {
    last = bit(1); const t = bit(2);
    if (t === 0) { b = c = 0; const l = s[p] | s[p + 1] << 8; p += 4; need(l); o.set(s.subarray(p, p + l), n); n += l; p += l; continue; }
    let lt, dt;
    if (t === 1) { const L = []; for (let i = 0; i < 288; i++) L.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8); lt = tree(L); dt = tree(new Array(30).fill(5)); }
    else {
      const hl = bit(5) + 257, hd = bit(5) + 1, hc = bit(4) + 4, C = new Array(19).fill(0), R = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]; for (let i = 0; i < hc; i++) C[R[i]] = bit(3); const ct = tree(C), L = [];
      while (L.length < hl + hd) { const y = sym(ct); if (y < 16) L.push(y); else { const v = y === 16 ? L[L.length - 1] : 0; let r = y === 16 ? 3 + bit(2) : y === 17 ? 3 + bit(3) : 11 + bit(7); while (r--) L.push(v); } } lt = tree(L.slice(0, hl)); dt = tree(L.slice(hl));
    }
    for (;;) { const y = sym(lt); if (y < 256) { need(1); o[n++] = y; } else if (y === 256) break; else { const i = y - 257, l = LB[i] + bit(LE[i]), d = sym(dt), e = d < 2 ? 0 : (d >> 1) - 1, q = DB[d] + bit(e); need(l); for (let k = 0; k < l; k++, n++) o[n] = o[n - q]; } }
  }
  return o.subarray(0, n);
}
async function docPng(buf) {
  const d = new DataView(buf), u = new Uint8Array(buf), id = []; let p = 8, w = 0, h = 0, ct = 0;
  while (p < u.length) { const n = d.getUint32(p), t = String.fromCharCode(u[p + 4], u[p + 5], u[p + 6], u[p + 7]); if (t === 'IHDR') { w = d.getUint32(p + 8); h = d.getUint32(p + 12); ct = u[p + 17]; } else if (t === 'IDAT') id.push(u.slice(p + 8, p + 8 + n)); p += 12 + n; }
  const c = ct === 2 ? 3 : ct === 6 ? 4 : 1, s = await bung(id), W = w * c, o = new Uint8Array(W * h);
  for (let y = 0, q = 0; y < h; y++) {
    const f = s[q++], r = y * W, up = r - W;
    if (f === 0) o.set(s.subarray(q, q + W), r);
    else if (f === 1) for (let x = 0; x < W; x++) o[r + x] = s[q + x] + (x >= c ? o[r + x - c] : 0);
    else if (f === 2) for (let x = 0; x < W; x++) o[r + x] = s[q + x] + (y ? o[up + x] : 0);
    else if (f === 3) for (let x = 0; x < W; x++) o[r + x] = s[q + x] + (((x >= c ? o[r + x - c] : 0) + (y ? o[up + x] : 0)) >> 1);
    else for (let x = 0; x < W; x++) { const a = x >= c ? o[r + x - c] : 0, b = y ? o[up + x] : 0, e = x >= c && y ? o[up + x - c] : 0, k = a + b - e, pa = Math.abs(k - a), pb = Math.abs(k - b), pc = Math.abs(k - e); o[r + x] = s[q + x] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : e); }
    q += W;
  }
  return { w, h, c, d: o };
}
function moGoi(u8) { // header + sections
  const b = u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.length), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)).trim()), S = {}, K = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array, u4: Uint32Array, f4: Float32Array };
  for (const s of h.sec) { const len = s.s.reduce((a, x) => a * x, 1); S[s.ten] = Object.assign(new K[s.t](b, 4 + n + s.o, len), { info: s }); } return { h, S };
}
function hieu(a, c) { // running differences back to numbers
  const n = a.info.n, o = new Uint16Array(n * c); for (let j = 0; j < c; j++) { let v = 0; for (let i = 0; i < n; i++) { const z = a[j * n + i] << 8 | a[(c + j) * n + i]; v = (v + ((z >> 1) ^ -(z & 1))) & 65535; o[i * c + j] = v; } } return o;
}

// ---------------------------------------------------------------- shaders
const DAU = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler3D;
const float PI=3.14159265;
`;
const CHUNG = `
uniform vec3 uEye;uniform float uE;uniform float uPx;uniform float uHat;uniform float uSky;
uniform sampler2D uTroi;uniform sampler2D uNhieu;uniform sampler3D uCot;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float hat(){return fract(h1(gl_FragCoord.xy*.7317+3.1)+uHat);}
uniform float uTron;uniform vec3 uTam;
vec3 nen(float z){return mix(vec3(.0125,.0135,.0165),vec3(.0065,.0072,.0095),smoothstep(0.,.55,abs(z)));}
vec3 sky(vec3 d){return textureLod(uTroi,vec2(atan(d.y,d.x)/6.2831853,sqrt(clamp(d.z,0.,1.))*.996+.002),0.).rgb*uSky;}
uniform float uDo;uniform vec3 uY;
vec4 ma(vec3 c){float l=max(c.r,max(c.g,c.b));return vec4(c/(1.+l),1.);}
vec4 rox(vec3 E){return ma(vec3(min(dot(E,uY)*.01,9.),.5,0.));}
vec4 ra(vec3 c){if(uDo>.5)return ma(vec3(0.,0.,min(dot(c,vec3(.3,.6,.1)),1.)*.3));c=clamp(c,vec3(0.),vec3(9.));float l=max(c.r,max(c.g,c.b));return vec4(c/(1.+l),1.);}
// street posts: their light kept as a small 3D grid (direction x strength, and strength)
uniform vec3 uC0;uniform vec3 uC1;
vec3 cot(vec3 P,vec3 n,float w){vec4 e=texture(uCot,(P-uC0)/uC1);return max((dot(n,e.xyz)+w*e.w)/(1.+w),0.)*vec3(1.10,.97,.80);}
vec3 vom(vec3 n){return mix(vec3(1.05,.92,.80),vec3(.66,.84,1.28),n.z*.5+.5)*(.72+.28*n.z);}
`;
const PHONG = `
uniform sampler2DArray uPhong;
// storeys: uT0 = top of the panes, floor, ceiling, room width | uT1 = shift of the rooms on the sides +x +y -x -y | uT2 = depth, first picture, number of pictures, brightness | uT3 = shift of the pictures, colour of the room light | uTs = running direction per side
uniform int uNT;uniform vec4 uT0[8];uniform vec4 uT1[8];uniform vec4 uT2[8];uniform vec4 uT3[8];uniform vec4 uTs;
vec3 pt(vec2 q,int k,float l){return pow(textureLod(uPhong,vec3(q,float(k)),l).rgb,vec3(2.2))*4.;}
// rooms with their real size: uH0 = x0 x1 y0 y1, uH1 = floor, ceiling, first layer (-1 = none), length along y in texels | things standing in them: uK0 = x0 x1 y0 y1, uK1 = z0 z1 storey picture, uK2 = colour, side brightness | uG0/uG1 = drawn glazing bars: x0 x1 z0 z1 | y, fields across, fields up, bar width
uniform vec4 uH0[8];uniform vec4 uH1[8];uniform int uNK;uniform vec4 uK0[16];uniform vec4 uK1[16];uniform vec4 uK2[16];uniform float uQuay;uniform int uNG;uniform vec4 uG0[4];uniform vec4 uG1[4];
vec3 hop(vec3 P,vec3 D,int j,float l0){
 vec4 a=uH0[j],b=uH1[j];if(P.z>b.y+.02||P.z<b.x-.02)return vec3(.05,.040,.028);
 float L=a.w-a.z,W=a.y-a.x;if(P.y>a.w+.6||P.y<a.z-1.2)P.y=a.z+mod(P.y-a.z,L);vec3 D1=vec3(abs(D.x)<1e-4?1e-4:D.x,abs(D.y)<1e-4?1e-4:D.y,abs(D.z)<1e-4?1e-4:D.z);
 vec3 m=vec3(D1.x>0.?a.y:a.x,D1.y>0.?a.w:a.z,D1.z>0.?b.y:b.x),q=(m-P)/D1;q=mix(q,vec3(1e6),lessThan(q,vec3(1e-3)));float T=min(q.x,min(q.y,q.z));vec3 X=P+D1*T;int f=T==q.x?(D1.x>0.?0:4):T==q.z?(D1.z>0.?1:2):(D1.y>0.?3:5),kk=-1;
 for(int i=0;i<uNK;i++){if(int(uK1[i].z+.5)!=j)continue;vec3 lo=vec3(uK0[i].x,uK0[i].z,uK1[i].x),hi=vec3(uK0[i].y,uK0[i].w,uK1[i].y),t0=(lo-P)/D1,t1=(hi-P)/D1,tn=min(t0,t1),tx=max(t0,t1);float n0=max(tn.x,max(tn.y,tn.z)),n1=min(tx.x,min(tx.y,tx.z));if(n0>1e-3&&n0<n1&&n0<T){T=n0;kk=i;f=n0==tn.x?0:n0==tn.y?5:2;}}
 X=P+D1*T;float u=clamp((a.w-X.y)/L,.002,.998),v=clamp((b.y-X.z)/(b.y-b.x),.004,.996),s=clamp((X.x-a.x)/W,.004,.996),gc=abs(f==0||f==4?D1.x:f==1||f==2?D1.z:D1.y),lod=max(0.,log2(2048./L*(l0+T)/uPx)+.5*log2(1./max(gc,.06))-.45);vec3 c;int k0=int(b.z+.5);
 if(kk>=0){vec4 k=uK0[kk],e=uK2[kk];float w=uK1[kk].w;v=clamp((uK1[kk].y-X.z)/(uK1[kk].y-uK1[kk].x),.01,.99);c=e.rgb*(f==2?1.:e.w*(.80+.35*(1.-v)));
  if(w>2.5&&f!=2)c=pt(vec2(.505+.49*fract((f==0?X.y-k.z:X.x-k.x)*.9),v*.49+.505),int(uQuay+.5),lod)*(1.1-.35*v);else if(w>1.5&&w<2.5&&f==5)c=pt(vec2(clamp((X.x-k.x)/(k.y-k.x),.004,.996),v),int(uQuay+3.5),lod);else if(w>1.5&&w<2.5&&f==0)c=pt(vec2(u,clamp((b.y-X.z)/(b.y-b.x),.004,.996)),k0,lod);else if(w>-.5&&w<.5&&f==0)c=pt(vec2(clamp((k.w-X.y)/(k.w-k.z),.003,.997),v*.492+.003),int(uQuay+.5),lod);else if(w>.5&&w<1.5&&f==5)c=pt(vec2(clamp((X.x-k.x)/(k.y-k.x),.005,.99)*.5,v*.49+.505),int(uQuay+.5),lod);}
 else if(f==0)c=pt(vec2(u,v),k0,lod);else if(f==1)c=pt(vec2(u,s),k0+1,lod);else if(f==2)c=pt(vec2(u,s),k0+2,lod);else if(f==3)c=pt(vec2(clamp(s*.25,.003,.247),v),k0+3,min(lod,5.));else if(f==5)c=pt(vec2(clamp(.25+s*.25,.253,.497),v),k0+3,min(lod,5.));else c=pt(vec2(.5+u*.5,v),k0+3,lod);
 return c;}
// a lit room behind the pane: picture card at the back, ceiling with small downlights, floor, side walls
vec3 room(vec3 P,vec3 n,vec3 V){
 vec3 t=normalize(vec3(-n.y,n.x,0.)),D=-V;float a=dot(P,t),z=P.z,dz=D.z,da=dot(D,t),dn=max(-dot(D,n),.02);int j=0;for(int i=1;i<uNT;i++)if(z>=uT0[i-1].x)j=i;
 for(int i=0;i<uNG;i++){vec4 g=uG0[i],e=uG1[i];if(abs(P.y-e.x)<.05&&P.x>g.x-.01&&P.x<g.y+.01&&P.z>g.z-.01&&P.z<g.w+.01){vec2 q=vec2((P.x-g.x)/(g.y-g.x)*e.y,(P.z-g.z)/(g.w-g.z)*e.z),d=abs(q-floor(q+.5))*vec2((g.y-g.x)/e.y,(g.w-g.z)/e.z);float px=length(uEye-P)/uPx,b=max(smoothstep(e.w*.5+px,e.w*.5-px,d.x),smoothstep(e.w*.5+px,e.w*.5-px,d.y));if(b>.995)return vec3(.018,.017,.016);float Lk=uT2[j].w;return mix(hop(P,D,j,length(uEye-P))*Lk*uT3[j].yzw,vec3(.018,.017,.016),b);}}
 if(uH1[j].z>-.5)return hop(P,D,j,length(uEye-P))*uT2[j].w*uT3[j].yzw;
 int h=abs(n.x)>abs(n.y)?(n.x>0.?0:2):(n.y>0.?1:3);float z0=uT0[j].y,z1=uT0[j].z,w=uT0[j].w,o=uT1[j][h],dp=uT2[j].x,Lm=uT2[j].w,s=uTs[h];int k0=int(uT2[j].y+.5);
 float u0=(a*s-o)/w+.5,dx=da*s,tb=dp/dn,tz=dz>0.?(z1-z)/max(dz,1e-4):(z-z0)/max(-dz,1e-4),T=min(tb,tz),X=u0*w+dx*T,Z=z+dz*T,Q=dn*T,id=floor(X/w),x=fract(X/w)*w,ed=min(x,w-x);int tex=k0+int(mod(id+uT3[j].x+30.,uT2[j].z));vec3 c;
 float fx=x/w;if(s<0.)fx=1.-fx;vec3 wt=vec3(.50,.40,.30);float lod=max(0.,log2(1024./w*(length(uEye-P)+T)/uPx)-.35);
 if(T==tb){float h=(Z-z0)/(z1-z0);c=pt(vec2(fx,1.-h),tex,lod);c=mix(wt*(.42+.75*h*h),c,smoothstep(.26,.285,ed));c*=1.-.35*smoothstep(.40,.285,ed)*step(.28,ed);}
 else if(dz>0.){vec2 r=fract(vec2(X,Q)/1.35)-.5;float sm=clamp(uPx/(length(uEye-P)+T)*.055/2.2,0.,1.);float dl=mix(.0055,smoothstep(.060,.034,length(r*1.35)),sm);vec3 b=pt(vec2(fx,.03),tex,4.);c=mix(vec3(.95,.80,.62)*.55,b,.30)*(.75+.35*Q/dp)+dl*vec3(9.,7.4,5.2);}
 else{vec3 b=pt(vec2(fx,.93),tex,4.);c=mix(b,vec3(.40,.34,.27),.35)*.8+.10;}
 c*=mix(.62,1.,smoothstep(0.,1.2,Q));return c*Lm*uT3[j].yzw;}
`;
const VS_T = DAU + `in vec3 p;in vec4 nk;in vec2 uv;uniform mat4 uM;out vec3 P;out vec3 N;out vec2 U;flat out int K;void main(){P=p;N=nk.xyz/127.;K=int(nk.w+.5);U=uv;gl_Position=uM*vec4(p,1.);}`;
const FS_T = DAU + CHUNG + PHONG + `in vec3 P;in vec3 N;in vec2 U;flat in int K;out vec4 o;uniform sampler2D uL;uniform sampler2D uBien;uniform float uTinh;uniform vec4 uVm[32];uniform vec4 uVp[32];
void main(){vec3 E=texture(uL,U).rgb;float bi=texture(uBien,U).r;vec3 m=uVm[K].rgb;vec4 p=uVp[K];int t=int(uVm[K].w+.5);
 if(t==12){float f=smoothstep(.5-.5*fwidth(bi)-.02,.5+.5*fwidth(bi)+.02,bi);if(uTinh>.5){if(f<max(hat(),.02))discard;o=ra(m);return;}if(f<.02)discard;o=ra(m)*f;return;}
 if(t==13){o=ra(m*(abs(dot(N,p.xyz))>.7?1.:.25));return;}
 vec3 V=normalize(uEye-P);vec3 n=normalize(N);
 if(t==9){float cv=dot(n,V);if(cv<=0.){o=ra(vec3(.004));return;}float F=.035+.9*pow(clamp(1.-cv,0.,1.),5.);vec3 r=reflect(-V,n);o=ra(room(P,n,V)*(1.-F)*.86+sky(r.z<0.?vec3(r.xy,-r.z*.2):r)*F);return;}
 vec2 q=abs(n.z)>.8?P.xy:vec2(abs(n.x)>abs(n.y)?P.y:P.x,P.z);vec4 n0=texture(uNhieu,q*.297),n1=texture(uNhieu,q*.742+.37),n2=texture(uNhieu,q*.081);float g=n0.r*.5+n1.r*.5,b=n2.b,d=texture(uNhieu,q*.0703).r;vec3 a;
 if(t==0)a=m*(1.+(g-.5)*p.x+(b-.5)*p.y);
 else if(t==2){vec2 br=q/p.xy;br.x+=.5*mod(floor(br.y),2.);vec2 f=abs(fract(br)-.5);float w=clamp(length(fwidth(br))*.7,.0,.4),j=smoothstep(.492+w*.02,.482-w,max(f.x,f.y));a=m*(.72+.55*d+.35*(g-.5))*(.55+.45*mix(j,.96,smoothstep(.1,.4,w)))*(.85+.3*h1(floor(br)));}
 else if(t==3){float w=texture(uNhieu,vec2(q.x*7.,q.y*.7)/128.).r*.6+texture(uNhieu,vec2(q.x*42.,q.y*1.6)/128.).r*.4;a=mix(p.xyz,m,w);}
 else a=m;
 o=uDo>.5?rox(E):ra(a*E*uE);}`;
const VS_N = DAU + `in vec3 p;in vec4 nk;in uint li;uniform mat4 uM;uniform sampler2D uL;uniform int uHV;out vec3 P;out vec3 N;flat out int K;out vec3 E;void main(){P=p;N=nk.xyz/127.;K=int(nk.w+.5);int i=int(li),b=i>>8;E=texelFetch(uL,ivec2((b&255)*16+(i&15),uHV+(b>>8)*16+((i>>4)&15)),0).rgb;gl_Position=uM*vec4(p,1.);}`;
const FS_N = DAU + CHUNG + `in vec3 P;in vec3 N;flat in int K;in vec3 E;out vec4 o;uniform vec4 uVm[32];uniform vec4 uVp[32];
void main(){vec3 V=normalize(uEye-P);vec3 n=normalize(N);if(dot(n,V)<0.)n=-n;vec3 a;float s=0.;
 int t=int(uVm[K].w+.5);a=uVm[K].rgb;if(t==6)s=uVp[K].x;else if(t==7){float l=texture(uNhieu,P.xy*.36+P.z*.21).r*.6+texture(uNhieu,P.yz*.94+P.x*.4).r*.4;a=mix(uVp[K].xyz,a,l*l*1.3);}else if(t==13){o=ra(a*(abs(dot(n,uVp[K].xyz))>.7?1.:.25));return;}
 vec3 r=reflect(-V,n);float F=s*(1.+6.*pow(clamp(1.-dot(n,V),0.,1.),5.));o=uDo>.5?rox(E):ra(a*E*uE+sky(vec3(r.xy,abs(r.z)))*F);}`;
const FS_KINH = DAU + CHUNG + `in vec3 P;in vec3 N;in vec2 U;flat in int K;out vec4 o;void main(){vec3 V=normalize(uEye-P);vec3 n=normalize(N);if(dot(n,V)<0.)n=-n;float F=.05+.9*pow(clamp(1.-dot(n,V),0.,1.),5.);vec3 r=reflect(-V,n);o=vec4(ra(sky(vec3(r.xy,abs(r.z)))*F*1.6).rgb,F+.10);}`;
// lamp bodies and lenses: brightness of the lens towards the eye from the maker's light distribution
const VS_D = DAU + `in vec3 p;in vec4 nk;in vec2 uv;in vec4 g3;uniform mat4 uM;out vec3 P;out vec3 N;out vec4 G;flat out vec2 U;flat out int K;void main(){P=p;N=nk.xyz/127.;K=int(nk.w+.5);U=uv;G=g3;gl_Position=uM*vec4(p,1.);}`;
// lamps are drawn as built. K 3 = the glass with its LEDs (G: metres along, metres across, length, distance between two LEDs, minus = all chips behind each lens), 4 = bracket, 5 = painted body of a wall or garden lamp,
// 6 = its glass (G.w 1 round lens, 2 slot with the lens in the middle). The number of LEDs is the maker's. A dot shines as hard as its own DMX channel works (linear, so a film dims it exactly); an unused dot stays dark.
// From far away the dots melt into the even line of light the maker's distribution gives
const FS_D = DAU + CHUNG + `in vec3 P;in vec3 N;in vec4 G;flat in vec2 U;flat in int K;out vec4 o;uniform sampler2D uMau;uniform sampler2D uLd;uniform float uKi[8];uniform float uNL;uniform vec3 uChip[16];uniform vec3 uLed[4];
float tron1(vec2 p,float r,float w){return 1.-smoothstep(r-w,r+w,length(p));}
void main(){vec3 n=normalize(N);int g=int(U.y+.5),t=int(U.x+.5);vec3 L=texelFetch(uMau,ivec2(g,0),0).rgb*uE,xa=vec3(0.),e=normalize(uEye-P);
 if(K==2||K==3){float cs=dot(n,e);if(cs>.004){float an=degrees(acos(min(cs,1.)));float I=texture(uLd,vec2((an+.5)/181.,(U.x+.5)/uNL)).r;vec3 c=L*I*uKi[t]/max(cs,.02);float mx=max(max(c.r,c.g),max(c.b,1e-6));xa=c*min(1.,6./mx);}else if(K==2)xa=vec3(.0025)*uSky;
  if(K==2){o=ra(xa);return;}
  float b=abs(G.w),w=max(fwidth(G.x),fwidth(G.y))*.6,gan=1.-smoothstep(b*.08,b*.30,w);if(gan<=0.||cs<=.004){o=ra(xa);return;}
  float le=.009,k=(G.x-le)/b,i=floor(k),R=uLed[t].x;int nc=int(uLed[t].y+.5);vec2 q=vec2((k-i-.5)*b,G.y);vec3 c=vec3(.006,.0065,.007)*uSky+L*.0012;vec4 lv=texelFetch(uMau,ivec2(g,1),0);
  if(G.x>le&&G.x<G.z-le){
   if(G.w>0.){int j=nc==1?0:int(mod(i,4.)+.5);vec3 mk=uChip[t*4+j];float d=length(q),v=tron1(q,R,w),m=tron1(q,R*.86,w),h=max(d-R*.8,0.);c=mix(c,vec3(.010)*uSky,v);c=mix(c,vec3(.075)*uSky*mix(vec3(1.),mk,.88),m);c+=mk*lv[j]*(m*(1.25+.55*exp(-d*d/(R*R*.2)))+.22*exp(-h*h/(R*R*.16)));}
   else{float v=tron1(q,R,w);c=mix(c,vec3(.012,.0125,.013)*uSky+L*.004,v);for(int j=0;j<nc;j++){vec2 s=nc==1?vec2(0.):R*vec2(j==0||j==2?-.42:.42,j<2?.42:-.42);float r=R*(nc==1?.62:.34),d=length(q-s),m=tron1(q-s,r,w),h=max(d-r,0.);vec3 mk=uChip[t*4+j];c=mix(c,vec3(.060)*uSky*mix(vec3(1.),mk,.85),m);c+=mk*lv[j]*(1.7*m+.25*exp(-h*h/(r*r*.5)));}}}
  o=ra(mix(xa,c,gan));return;}
 if(K==6){float s=pow(max(dot(n,e),0.),6.);if(G.w<1.5){float d=length(G.xy),m=1.-smoothstep(.0150,.0168,d);o=ra(vec3(.010)*uSky+L*uKi[t]*(m*(.35+s)+.03));}
  else{float d=length(G.xy),m=1.-smoothstep(.0098,.0112,d);o=ra(vec3(.012)*uSky+L*uKi[t]*(m*(.9+.7*s)+.13*exp(-abs(G.x)/.016)));}return;}
 if(K==5){o=ra(G.rgb*((.10+.40*max(n.z,0.)+.10*max(dot(n,e),0.))*uSky+L*uKi[t]*G.w));return;}
 vec3 a=K==4?vec3(.20,.205,.20):K==1?vec3(.150,.156,.148):vec3(.05,.05,.052);if(K==1&&G.z>0.&&min(G.x,G.z-G.x)<.009)a*=.55;
 o=ra(a*((.05+.4*max(n.z,0.))*uSky+(G.z>0.?L*(.020+.012*max(n.z,0.)):vec3(0.))));}`;
// street
const VS_P = DAU + `in vec3 p;in vec4 nk;in vec2 uv;in float g;uniform mat4 uM;uniform float uAn[40];out vec3 P;out vec3 N;out vec2 U;flat out int K;flat out float A;void main(){P=p;N=nk.xyz/127.;K=int(nk.w+.5);U=uv;A=uAn[int(g+.5)];gl_Position=A<.004?vec4(2.,2.,2.,1.):uM*vec4(p,1.);}`;
// neighbours. Pictures of real 3D facades (rendered from straight in front: colour x shade; alpha = the lit room behind each pane), every window on or off by itself; the light is the street's own
const FS_P = DAU + CHUNG + `in vec3 P;in vec3 N;in vec2 U;flat in int K;flat in float A;out vec4 o;uniform vec4 uVl[64];uniform vec4 uVa[64];uniform vec4 uVb[64];uniform sampler2DArray uMat;uniform vec4 uLop[16];uniform vec3 uTb[16];uniform vec3 uDai[3];
void main(){if(A<.996&&hat()>=A||uTron>0.&&hat()<uTron)discard;int t=int(uVl[K].w+.5);vec3 a=uVl[K].rgb,n=normalize(N),V=normalize(uEye-P);if(dot(n,V)<0.)n=-n;float dist=length(uEye-P);vec4 v1=uVa[K],v2=uVb[K];
 if(t==5){o=ra(a*(n.z<-.5?7.:.02));return;}
 vec2 q=abs(n.z)>.8?P.xy:vec2(abs(n.x)>abs(n.y)?P.y:P.x,P.z);float ns=texture(uNhieu,q*.041).b;vec3 em=vec3(0.),Ex=vec3(0.);float ga=0.;
 if(t==7){vec2 z=vec2(P.x/13.8,1.-mix(uDai[1].x,uDai[1].y,clamp((P.z-.5)/4.2,.01,.99)));vec4 c=texture(uMat,vec3(z,2.));a=pow(c.rgb,vec3(2.2));em=vec3(1.,.80,.58)*max(c.a-.10,0.)*.42;ga=step(.12,c.a)*.6;}
 else if(t==6){int l=int(v1.x+.5);vec2 z=U/uLop[l].xy;vec2 gx=dFdx(z),gy=dFdy(z);z.y=-z.y;gx.y=-gx.y;gy.y=-gy.y;if(l==2){vec3 d=v1.z>5.?uDai[0]:uDai[2];float k=(d.y-d.x)*uLop[2].y/d.z;gx.y*=k;gy.y*=k;z.y=1.-(d.x+clamp(fract(U.y/d.z),.004,.996)*(d.y-d.x));}
  vec4 c=textureGrad(uMat,vec3(z,v1.x),gx,gy);a*=pow(c.rgb,vec3(2.2))*(.80+.40*ns);ga=smoothstep(.095,.125,c.a);
  vec2 id=floor(U/v1.yz+1e-3);float sd=float(K)*.73+(abs(n.x)>.5?7.3:0.)+(n.x+n.y>0.?3.1:0.),r=h1(id*vec2(1.37,2.11)+sd*3.7+.31),r2=h1(id*vec2(2.31,1.17)+sd*1.9+.77),on=step(1.-v1.w,r);
  vec3 co=r2<v2.y?mix(vec3(1.,.66,.36),vec3(1.,.80,.56),r2/max(v2.y,.01)):vec3(.84,.94,1.);em=on*co*v2.x*(.30+.70*fract(r2*7.3))*(ga*max(c.a-.12,0.)*1.14+(1.-ga)*c.a*.8)*.34;}
 else if(t==9){vec4 c=texture(uMat,vec3(U/100.,15.));if(c.a<.5)discard;a=pow(c.rgb,vec3(2.2));em=a*v1.x*.16;Ex=vec3(1.05,.92,.76)*v1.y;}
 else if(v1.x>.5){int l=int(v1.x+.5)-1;vec3 c=pow(texture(uMat,vec3(U.x/uLop[l].x,-U.y/uLop[l].y,float(l))).rgb,vec3(2.2));a=(v1.y>.5?c*a:a*c/uTb[l])*(.80+.40*ns);}
 else a*=.88+.24*ns;
 vec3 E=(vom(n)*(6.6+3.2*exp(-max(P.z,0.)/9.))+cot(P,n,.16))*1.38+Ex;vec3 c=a*E*uE*(1.-.6*ga)+em;if(ga>0.){float F=.05+.75*pow(clamp(1.-dot(n,V),0.,1.),5.);vec3 r=reflect(-V,n);c+=ga*sky(normalize(vec3(r.xy,max(r.z,.02)+.12)))*F*1.5;}
 float hz=1.-exp(-dist/520.);c=mix(c,sky(vec3(-V.xy,.05))*.9,hz*.8);o=ra(c);}`;
// ground: photographs of asphalt and paving, shadows of trees and buildings under the street lamps, light of the house. Dry and matt: nothing is mirrored (asked for on 30/12)
const FS_G = DAU + CHUNG + `in vec3 P;in vec3 N;in vec2 U;flat in int K;flat in float A;out vec4 o;uniform vec4 uVl[64];uniform sampler2D uDat;uniform vec4 uDR;uniform sampler2DArray uGa;uniform sampler2D uBong;uniform vec4 uBr;
vec3 anh(vec2 q,float s,float l){vec3 a=pow(texture(uGa,vec3(q/s,l)).rgb,vec3(2.2)),b=pow(textureLod(uGa,vec3(.5,.5,l),9.).rgb,vec3(2.2));return a/max(b,vec3(.004));}
void main(){int t=int(uVl[K].w+.5);vec3 a=uVl[K].rgb,V=normalize(uEye-P);float dist=length(uEye-P);vec2 q=P.xy,g=(q-uDR.xy)/uDR.zw;vec3 E=texture(uDat,g).rgb;vec2 ov=max(max(-g,g-1.),0.)*uDR.zw;E*=1./pow(1.+length(ov)/22.,2.);vec3 n=vec3(0.,0.,1.);
 float big=texture(uNhieu,q*.0219).b,mid=texture(uNhieu,q*.0731+.3).b;vec3 as=mix(anh(q,3.1,0.),anh(mat2(.8,.6,-.6,.8)*q+1.7,4.7,0.),smoothstep(.35,.65,mid));
 if(t==1)a*=mix(vec3(1.),anh(q,3.,1.),.9)*(.74+.52*big);else if(t==2)a*=mix(vec3(1.),anh(q,2.,2.),.9)*(.74+.52*big);
 else if(t==3){float ve=smoothstep(.52,.60,texture(uNhieu,q*.013+.61).b);a*=as*(.66+.62*big)*mix(1.,.80,ve);}
 else if(t==4){float mo=smoothstep(.25,.62,as.g*.42+mid*.5);a=mix(vec3(.085)*as,a*(.72+.4*big),mo);}
 vec4 b=texture(uBong,vec2((q.x-uBr.x)/uBr.z,1.-(q.y-uBr.y)/uBr.w));a=mix(a,vec3(.085,.085,.09),uTron);E+=(vom(n)*5.6*mix(1.,b.g,.85)+cot(P,n,0.)*b.r)*1.42*(1.-.80*uTron);
 vec3 c=a*E*uE;float hz=1.-exp(-dist/420.);c=mix(c,sky(vec3(-V.xy,.04))*.8,hz*.75);if(uTron>0.)c=mix(c,nen(0.),uTron*smoothstep(uTam.z*1.05,uTam.z*2.3,length(q-uTam.xy)));o=ra(c);}`;
// trees: real branches, and about two thousand leafy twigs each (twig pictures from the same 3D trees). i0 = place, turn | i1 = scale, height scale | uK0/uK1 = box of the model
const DAT_C = `in vec4 p;in vec4 nk;in float an;in vec4 i0;in vec2 i1;uniform mat4 uM;uniform vec3 uCh0;uniform vec3 uCh1;out vec3 P;out vec3 N;flat out float A;void dat_(){vec3 q=mix(uCh0,uCh1,p.xyz)*vec3(i1.x,i1.x,i1.y),n=nk.xyz/127.;float a=cos(i0.w),b=sin(i0.w);mat2 m=mat2(a,b,-b,a);P=i0.xyz+vec3(m*q.xy,q.z);N=vec3(m*n.xy,n.z);A=an;gl_Position=an<.004?vec4(2.,2.,2.,1.):uM*vec4(P,1.);}`;
const VS_C = DAU + DAT_C + `void main(){dat_();}`;
const FS_C = DAU + CHUNG + `in vec3 P;in vec3 N;flat in float A;out vec4 o;void main(){if(A<.996&&hat()>=A)discard;vec3 n=normalize(N);float w=texture(uNhieu,vec2(atan(n.y,n.x)*.5+P.x*.3,P.z*.35)).b,f=texture(uNhieu,vec2(atan(n.y,n.x)*1.7,P.z*1.3)).r;vec3 a=vec3(.150,.122,.098)*(.45+.75*w+.35*f),E=(vom(n)*4.6+cot(P,n,.10))*1.5;float d=length(uEye-P),hz=1.-exp(-d/520.);o=ra(mix(a*E*uE,sky(vec3(normalize(P-uEye).xy,.05))*.8,hz*.7));}`;
const VS_LA = DAU + DAT_C + `out vec2 G;flat out float I;out float O;void main(){dat_();int k=gl_VertexID&3;G=vec2(k==1||k==2?1.:0.,k>1?0.:1.);I=nk.w;O=p.w;}`;
const FS_LA = DAU + CHUNG + `in vec3 P;in vec3 N;flat in float A;in vec2 G;flat in float I;in float O;out vec4 o;uniform sampler2D uLa;uniform float uTinh;
void main(){int k=int(I+.5);vec4 c=texture(uLa,(vec2(float(k&3),float(k>>2))+clamp(G,.012,.988))/4.);float al=smoothstep(.10,.72,c.a)*A;if(al<mix(.30,max(hat(),.03),max(uTinh,step(A,.99))))discard;
 vec3 n=normalize(N),V=normalize(uEye-P),a=pow(c.rgb,vec3(2.2));float v=texture(uNhieu,P.xy*.021+P.z*.013).b;a*=vec3(.82,.80,.78)*(.72+.56*v);
 vec3 E=(vom(n)*(1.6+7.0*O)+cot(P,n,.55)*(.30+.75*O))*1.75;float d=length(uEye-P),hz=1.-exp(-d/520.);o=vec4(ra(mix(a*E*uE,sky(vec3(-V.xy,.05))*.8,hz*.7)).rgb,uTinh>.5?1.:al);}`;
const VS_TR = DAU + `in vec2 v;uniform mat4 uInv;out vec3 D;void main(){vec4 a=uInv*vec4(v,1.,1.),b=uInv*vec4(v,-1.,1.);D=a.xyz/a.w-b.xyz/b.w;gl_Position=vec4(v,.999999,1.);}`;
const TROI = `
// the sky at dusk with drifting clouds: two layers of one tiling cloud map, lit from below by the town. t = seconds of drift
uniform sampler2D uMay;
vec3 troi(vec3 d,float t){float z=max(d.z,0.);vec3 c=mix(vec3(.056,.057,.080),vec3(.0215,.0280,.0560),pow(clamp(z*1.5,0.,1.),.55))+vec3(.026,.016,.009)*exp(-z*7.);
 vec2 q=d.xy/(z+.16)*.075,w1=t*vec2(.0030,.0011),w2=t*vec2(.0047,.0014),h=normalize(d.xy+1e-4)*.011;float a=textureLod(uMay,q+w1,0.).r*.72+textureLod(uMay,q*2.6+w2+.3,0.).g*.28,b=textureLod(uMay,q+w1+h,0.).r*.72+textureLod(uMay,q*2.6+w2+.3+h*1.6,0.).g*.28;
 float k=smoothstep(.42,.66,a),l=clamp(.45+(a-b)*7.+(1.-k)*.35,0.,1.);vec3 m=mix(vec3(.026,.029,.043),vec3(.132,.127,.152)+vec3(.070,.040,.017)*exp(-z*3.),l);return mix(c*.82,m,k*.92*smoothstep(-.02,.10,z));}
`;
// alpha 0 = open sky: a moving scene lets the clouds drift there
const FS_TR = DAU + CHUNG + TROI + `in vec3 D;out vec4 o;uniform float uGio;void main(){vec3 d=normalize(D);o=vec4(ra(mix(troi(vec3(d.xy,abs(d.z)),uGio)*uSky,nen(d.z),uTron)).rgb,uTron>.5?1.:0.);}`;
const VS_Q = DAU + `in vec2 v;out vec2 u;void main(){u=v*.5+.5;gl_Position=vec4(v,0.,1.);}`;
const FS_MAY = DAU + TROI + `in vec2 u;out vec4 o;void main(){float z=u.y*u.y,a=u.x*6.2831853,r=sqrt(max(1.-z*z,0.));o=vec4(troi(vec3(cos(a)*r,sin(a)*r,z),0.),1.);}`;
const FS_BM = DAU + `in vec2 u;out vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,n),b=mod(i+1.,n);return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}
float fbm(vec2 p,float n){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*vn(p*n+float(i)*3.7*0.,n);n*=2.;a*=.52;}return s;}
void main(){vec2 w=vec2(fbm(u+.37,4.),fbm(u+.71,4.))-.5;float a=fbm(u+w*.22,5.),b=fbm(u+w*.10+.13,9.);o=vec4(clamp((a-.24)*1.75,0.,1.),clamp((b-.22)*1.7,0.,1.),0.,1.);}`;
// light map = patterns x amounts, added up
const VS_K = DAU + `in vec2 dt;in vec3 c;uniform vec2 uCo;out vec2 S;flat out vec3 C;void main(){vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));int i=gl_InstanceID;S=vec2(float(int(c.r>=0.?0:0)),0.);C=c;S=q*16.;gl_Position=vec4((dt+q*16.)/uCo*2.-1.,0.,1.);}`;
const FS_ACC = DAU + 'in vec2 u;out vec4 o;uniform sampler2D a;void main(){vec4 c=texture(a,u);if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))c=vec4(0.);o=vec4(min(c.rgb,vec3(1.)),clamp(c.a,0.,1.));}';
const FS_RES = DAU + 'in vec2 u;out vec4 o;uniform sampler2D a;uniform float uSo;void main(){vec4 t=texture(a,u)/uSo;vec3 c=t.rgb;float l=max(c.r,max(c.g,c.b));o=vec4(c/max(1.-l,.05),t.a);}';
const FS_DN = DAU + 'in vec2 u;out vec4 o;uniform sampler2D a;uniform vec2 px;void main(){vec3 s=texture(a,u).rgb*.36;for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.);s+=texture(a,u+d*px*1.5).rgb*.16;}o=vec4(s,1.);}';
const FS_UP = DAU + 'in vec2 u;out vec4 o;uniform sampler2D a;uniform sampler2D b;uniform vec2 px;uniform float k;void main(){vec3 s=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(b,u+vec2(i,j)*px).rgb*(i==0?2.:1.)*(j==0?2.:1.);o=vec4(texture(a,u).rgb+s/16.*k,1.);}';
const FS_TONE = DAU + `in vec2 u;out vec4 o;uniform sampler2D a;uniform sampler2D b;uniform float uBloom;uniform float uVig;uniform float uDo;uniform vec3 uNg;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 curve(vec3 c){float m=max(c.r,max(c.g,c.b));if(m<=1e-6)return vec3(0.);float a=.55,t=m<a?m:a+(1.-a)*(1.-exp(-(m-a)/(1.-a)));vec3 h=c/m;float s=.30*smoothstep(1.2,9.,m);h=mix(h,vec3(1.),s);return h*t;}
const vec3 B[8]=vec3[8](vec3(.055,.06,.10),vec3(.10,.13,.42),vec3(.05,.36,.66),vec3(.04,.58,.50),vec3(.33,.70,.22),vec3(.93,.80,.16),vec3(.94,.46,.10),vec3(.80,.12,.12));
vec3 bang(float x){x=clamp(x,0.,7.);int i=int(min(floor(x),6.));return mix(B[i],B[i+1],x-float(i));}
void main(){if(uDo>.5){vec3 q=texture(a,u).rgb;float f=clamp(q.g*2.,0.,1.),lx=q.r/max(f,.02)*100.;o=vec4(bang(max(0.,log2(max(lx,.01)/2.5)+1.))*f+vec3(.62,.64,.68)*pow(q.b,.6)*.5,1.);return;}
 vec3 c=texture(a,u).rgb*(1.-uBloom)+texture(b,u).rgb*uBloom;c*=uNg;vec2 q=u-.5;c*=1.-uVig*dot(q,q);c=curve(c);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-7)),vec3(1./2.4))-.055,step(vec3(.0031308),c));float r=h1(gl_FragCoord.xy)+h1(gl_FragCoord.yx*1.37+5.77)-1.;o=vec4(c+r/255.,1.);}`;
// a moving scene: the finished pictures mixed, then the same last step as above
const FS_GOP = DAU + 'in vec2 u;out vec4 o;uniform sampler2DArray a3;uniform vec3 uGw[10];uniform int uPn;void main(){vec4 t=texture(a3,vec3(u,0.));vec3 c=t.rgb*uGw[0];for(int i=1;i<uPn;i++)c+=texture(a3,vec3(u,float(i))).rgb*uGw[i];o=vec4(max(c,vec3(0.)),t.a);}';
const FS_PHIM = FS_TONE.replace('uniform sampler2D a;uniform sampler2D b;', TROI + 'uniform mat4 uInv;uniform vec3 uGi;uniform sampler2D xe;uniform vec4 uXo;uniform vec4 uXr;uniform sampler2DArray a3;uniform sampler2DArray b3;uniform float uPw[8];uniform float uPl[8];uniform int uPn;vec3 lay3(sampler2DArray s){vec3 r=vec3(0.);for(int i=0;i<uPn;i++)r+=texture(s,vec3(u,uPl[i])).rgb*uPw[i];return max(r,vec3(0.));}').replaceAll('texture(a,u).rgb', 'lay3(a3)').replaceAll('texture(b,u).rgb', 'lay3(b3)').replace('c*=uNg;', 'if(uGi.z>0.){float s=1.-texture(a3,vec3(u,uPl[0])).a;if(s>.002){vec2 k=u*2.-1.;vec4 p=uInv*vec4(k,1.,1.),q=uInv*vec4(k,-1.,1.);vec3 d=normalize(p.xyz/p.w-q.xyz/q.w);d.z=abs(d.z);c=max(c+(troi(d,uGi.y)-troi(d,uGi.x))*uGi.z*s,vec3(0.));}}vec2 z=u*uXo.xy-uXo.zw;if(z.x>uXr.x&&z.y>uXr.y&&z.x<uXr.z&&z.y<uXr.w){vec4 x=textureLod(xe,z,0.);c=c*(1.-x.a)+x.rgb;}c*=uNg;');
// how far away the thing in a pixel is, packed in three bytes; alpha 0 = nothing there
const VS_DO = DAU + `in vec3 p;uniform mat4 uM;out vec3 P;void main(){P=p;gl_Position=uM*vec4(p,1.);}`;
const FS_DO = DAU + `in vec3 P;out vec4 o;uniform vec3 uEye;void main(){vec3 e=fract(min(length(P-uEye)/800.,.9999)*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);o=vec4(e,1.);}`;
// ---------------------------------------------------------------- engine
import { taoXe } from './xe.js?v=4c55e64ec2';
export async function taoMay(cv, DA, goc, bao) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) throw new Error('webgl2');
  const f16 = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); if (!f16) throw new Error('float');
  gl.getExtension('EXT_float_blend'); const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  // ---- download with progress
  const TEP = ['khoi.png', 'nha.png', 'phong.webp', 'cay.png', 'pho.png', 'bien.png', 'mat.webp', 'la.webp', 'dat.webp', 'bong.webp'], NANG = TEP.map(t => DA.nang && DA.nang[t] || 100), coDa = TEP.map(() => 0); const bc = () => bao && bao(coDa.reduce((s, x, i) => s + Math.min(x, 1) * NANG[i], 0) / NANG.reduce((s, x) => s + x, 0));
  const tai = async (t, i) => {
    const r = await goc(t); if (!r.ok) throw new Error(t + ' ' + r.status); if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); coDa[i] = 1; bc(); return b; }
    const rd = r.body.getReader(), K = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; K.push(value); n += value.length; coDa[i] = Math.min(.98, n / 1000 / NANG[i]); bc(); } const o = new Uint8Array(n); n = 0; for (const k of K) { o.set(k, n); n += k.length; } coDa[i] = 1; bc(); return o.buffer;
  };
  const [bK, bN, bP, bC, bS, bB, bM, bL, bG, bO] = await Promise.all(TEP.map(tai));
  const anh = b => createImageBitmap(new Blob([b]), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => createImageBitmap(new Blob([b])));
  const [khoi, nha_, pho_, bien, cay_, phong, mat_, la, dat_, bong] = await Promise.all([...[bK, bN, bS, bB, bC].map(docPng), ...[bP, bM, bL, bG, bO].map(anh)]);
  const { h: H, S: N } = moGoi(nha_.d), { h: HP, S: PH } = moGoi(pho_.d), { h: HC, S: CH } = moGoi(cay_.d); for (const [k, q] of Object.entries(DA.loai_den)) q.id = k;

  // ---- GL helpers
  const lap = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const TT = ['p', 'nk', 'uv', 'li', 'g', 't0', 't1', 'an', 'v', 'dt', 'c', 'e', 's', 'w', 'g3', 'i0', 'i1', 'bx', 'bw'], VT = { bx: 3, bw: 4, i0: 4, i1: 5, g3: 3, p: 0, nk: 1, uv: 2, li: 3, g: 3, t0: 1, t1: 2, an: 3, v: 0, dt: 0, c: 1, e: 1, s: 2, w: 3 };
  const chuongtrinh = (v, f) => { const p = gl.createProgram(), a = lap(gl.VERTEX_SHADER, v), b = lap(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); for (const n of TT) if (new RegExp('in \\w+ ' + n + ';').test(v)) gl.bindAttribLocation(p, n === 'g' && /in vec2 g;/.test(v) ? 0 : VT[n], n); gl.linkProgram(p); return { p, a, b, u: {} }; };
  const xong = q => { if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) throw new Error('shader: ' + (gl.getShaderInfoLog(q.a) || '') + (gl.getShaderInfoLog(q.b) || '') + (gl.getProgramInfoLog(q.p) || '')); const n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(q.p, i), t = k.name.replace('[0]', ''); q.u[t] = { l: gl.getUniformLocation(q.p, k.name), t: k.type }; } };
  const VK = DAU + `in vec2 dt;in vec3 c;uniform vec2 uCo;uniform int uDau;uniform sampler2D uKhoi;out vec2 S;flat out vec3 C;void main(){vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));int i=gl_InstanceID+uDau;S=vec2(float(i&255),float(i>>8))*16.+q*16.;C=c;gl_Position=(c.r+c.g+c.b)<=0.?vec4(2.,2.,2.,1.):vec4((dt+q*16.)/uCo*2.-1.,0.,1.);}`, FK = DAU + 'in vec2 S;flat in vec3 C;out vec4 o;uniform sampler2D uKhoi;void main(){float w=texelFetch(uKhoi,ivec2(S),0).r;o=vec4(w*w*C,1.);}';
  const CT = { T: chuongtrinh(VS_T, FS_T), N: chuongtrinh(VS_N, FS_N), KI: chuongtrinh(VS_T, FS_KINH), D: chuongtrinh(VS_D, FS_D), P: chuongtrinh(VS_P, FS_P), G: chuongtrinh(VS_P, FS_G), C: chuongtrinh(VS_C, FS_C), LA: chuongtrinh(VS_LA, FS_LA), BM: chuongtrinh(VS_Q, FS_BM), TR: chuongtrinh(VS_TR, FS_TR), MAY: chuongtrinh(VS_Q, FS_MAY), K: chuongtrinh(VK, FK), ACC: chuongtrinh(VS_Q, FS_ACC), RES: chuongtrinh(VS_Q, FS_RES), DN: chuongtrinh(VS_Q, FS_DN), UP: chuongtrinh(VS_Q, FS_UP), TO: chuongtrinh(VS_Q, FS_TONE), PH: chuongtrinh(VS_Q, FS_PHIM), GOP: chuongtrinh(VS_Q, FS_GOP), DO: chuongtrinh(VS_DO, FS_DO) };
  Object.values(CT).forEach(xong);
  const dat = (q, o) => { for (const k in o) { const u = q.u[k]; if (!u) continue; const v = o[k]; switch (u.t) { case gl.FLOAT: v.length ? gl.uniform1fv(u.l, v) : gl.uniform1f(u.l, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(u.l, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(u.l, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(u.l, v); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.l, false, v); break; default: gl.uniform1i(u.l, v); } } };
  const O = {}; let oKe = 0; const O_TEN = ['uL', 'uDat', 'uPhong', 'uBien', 'uTroi', 'uNhieu', 'uMau', 'uLd', 'uLa', 'uKhoi', 'uCot', 'a', 'b', 'a3', 'b3', 'uMat', 'uGa', 'uBong', 'uMay', 'uSau', 'xe', 'uAx', 'uXg', 'uXuong']; O_TEN.forEach((n, i) => { O[n] = i; }); for (const q of Object.values(CT)) { gl.useProgram(q.p); dat(q, O); }
  const gan = (n, t, k = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + O[n]); gl.bindTexture(k, t); };
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const tham = (k, mi, ma, ws, wt) => { gl.texParameteri(k, gl.TEXTURE_MIN_FILTER, mi); gl.texParameteri(k, gl.TEXTURE_MAG_FILTER, ma); gl.texParameteri(k, gl.TEXTURE_WRAP_S, ws); gl.texParameteri(k, gl.TEXTURE_WRAP_T, wt); };
  const { LINEAR: LI, NEAREST: NE, CLAMP_TO_EDGE: CE, REPEAT: RE, LINEAR_MIPMAP_LINEAR: LM } = gl;
  const tex = (n, w, h, f, mi = LI, ma = LI, ws = CE, wt = CE) => { const t = gl.createTexture(); gan(n, t); gl.texStorage2D(gl.TEXTURE_2D, mi === LM ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, f, w, h); tham(gl.TEXTURE_2D, mi, ma, ws, wt); return t; };
  const khung = (t, z) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (t) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (z) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z); return f; };
  const dem = (d, k = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, k); return b; };

  // ---- textures
  const tKhoi = tex('uKhoi', khoi.w, khoi.h, gl.R8, NE, NE); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, khoi.w, khoi.h, gl.RED, gl.UNSIGNED_BYTE, khoi.d);
  const tBien = tex('uBien', bien.w, bien.h, gl.R8, LM, LI); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, bien.w, bien.h, gl.RED, gl.UNSIGNED_BYTE, bien.d); gl.generateMipmap(gl.TEXTURE_2D);
  // a picture cut into the layers of a texture stack; half size on phones
  const gon = matchMedia('(pointer:coarse)').matches, chong = async (n, anh, cot, w0, h0, so, nua = 1, ws = RE, an = 4) => { const t = gl.createTexture(), w = w0 / nua, h = h0 / nua; gan(n, t, gl.TEXTURE_2D_ARRAY); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h, so); const o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, m = await Promise.all([...Array(so).keys()].map(i => { const x = i % cot * w0, y = Math.floor(i / cot) * h0; return createImageBitmap(anh, x, y, w0, h0, nua > 1 ? { ...o, resizeWidth: w, resizeHeight: h, resizeQuality: 'high' } : o).catch(() => createImageBitmap(anh, x, y, w0, h0)); })); gan(n, t, gl.TEXTURE_2D_ARRAY); m.forEach((b, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, b)); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); tham(gl.TEXTURE_2D_ARRAY, LM, LI, ws, ws); if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, an); return t; };
  const tMat = await chong('uMat', mat_, 4, mat_.width / 4, mat_.height / 4, 16, gon ? 2 : 1), tGa = await chong('uGa', dat_, 1, dat_.width, dat_.height / 3, 3, 1, RE, 8);
  const tLa = tex('uLa', la.width, la.height, gl.RGBA8, LM, LI); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, la); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 5);
  const tBong = tex('uBong', bong.width, bong.height, gl.RGBA8); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, bong); const tMay = tex('uMay', 1024, 1024, gl.RGBA8, LI, LI, RE, RE), fMay = khung(tMay);
  const tPhong = gl.createTexture(); gan('uPhong', tPhong, gl.TEXTURE_2D_ARRAY); { const nP = DA.so_phong || 9, w0 = phong.width, h0 = phong.height / nP, nua = w0 > 1024 && matchMedia('(pointer:coarse)').matches ? 2 : 1, w = w0 / nua, h = h0 / nua; gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h, nP); const m = await Promise.all([...Array(nP).keys()].map(i => createImageBitmap(phong, 0, i * h0, w0, h0, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => createImageBitmap(phong, 0, i * h0, w0, h0)))); gan('uPhong', tPhong, gl.TEXTURE_2D_ARRAY); m.forEach((b, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, b)); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); tham(gl.TEXTURE_2D_ARRAY, LM, LI, CE, CE); }
  const tNhieu = tex('uNhieu', 512, 512, gl.RGBA8, LM, LI, RE, RE); { // tiling noise: fine, medium, cloudy, single points
    let sd = 7; const rd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, W = 512, lop = c => { const n = W / c, g = Float32Array.from({ length: n * n }, rd), o = new Float32Array(W * W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const u = x / c, v = y / c, i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const i1 = (i + 1) % n, j1 = (j + 1) % n; o[y * W + x] = (g[j * n + i] * (1 - a) + g[j * n + i1] * a) * (1 - b) + (g[j1 * n + i] * (1 - a) + g[j1 * n + i1] * a) * b; } return o; };
    const a = lop(4), b = lop(8), f = new Float32Array(W * W); let am = .5; for (const c of [128, 64, 32, 16, 8, 4]) { const l = lop(c); for (let i = 0; i < f.length; i++) f[i] += am * l[i]; am *= .5; } const d = new Uint8Array(W * W * 4); for (let i = 0; i < W * W; i++) { d[i * 4] = a[i] * 255; d[i * 4 + 1] = b[i] * 255; d[i * 4 + 2] = Math.min(255, f[i] * 258); d[i * 4 + 3] = rd() * 255; } gan('uNhieu', tNhieu); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, W, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 2);
  }
  const nLd = N.ld.info.s[0], tLd = tex('uLd', 181, nLd, gl.R16F); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 181, nLd, gl.RED, gl.FLOAT, new Float32Array(N.ld));
  const nF = H.n_den, NM = nF + H.co_dinh.length + 2, tMau = tex('uMau', NM, 2, gl.RGBA32F, NE, NE), tL = tex('uL', H.W, H.H, gl.RGBA16F), fL = khung(tL), tD = tex('uDat', H.gw, H.gh, gl.RGBA16F), fD = khung(tD), tTroi = tex('uTroi', 2048, 384, gl.RGBA16F, LI, LI, RE, CE), fTroi = khung(tTroi);

  // ---- geometry of the house
  const OF = H.OF, QS = 1 / H.Q, vao = (tt, chi) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); for (const [i, b, n, k, s, o, d, nr] of tt) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); if (k === gl.UNSIGNED_INT) gl.vertexAttribIPointer(i, n, k, s, o); else gl.vertexAttribPointer(i, n, k, !!nr, s, o); if (d) gl.vertexAttribDivisor(i, d); } if (chi) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, chi); gl.bindVertexArray(null); return v; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], chuan = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  let vTuong, nTuong, vNho, nNho, vCua, nCua, vKinh, nKinh;
  {
    const xyz = hieu(N.v_xyz, 3), xy = hieu(N.m_xy, 2), nv = N.v_k.length, F = new Float32Array(nv * 6), I8 = new Int8Array(F.buffer), dz = N.m_xoay.info.d, idx = new Uint32Array(N.f_i.length); let v = 0, t = 0;
    for (let c = 0; c < N.m_so.length; c++) {
      const no = chuan([N.m_phap[c * 3], N.m_phap[c * 3 + 1], N.m_phap[c * 3 + 2]]), r = N.m_xoay[c] & 3, d = dz[N.m_xoay[c] >> 2]; const U0 = Math.abs(no[2]) > .999 ? [1, 0, 0] : chuan(cross([0, 0, 1], no)), W0 = cross(no, U0); let A = r % 2 ? W0 : U0; if (r > 1) A = [-A[0], -A[1], -A[2]]; const B = cross(no, A); let mu = 1e9, mw = 1e9; const n = N.m_so[c], v0 = v;
      for (let i = 0; i < n; i++, v++) { const o = v * 6; for (let k = 0; k < 3; k++) F[o + k] = xyz[v * 3 + k] * QS + OF[k]; F[o + 4] = F[o] * A[0] + F[o + 1] * A[1] + F[o + 2] * A[2]; F[o + 5] = F[o] * B[0] + F[o + 1] * B[1] + F[o + 2] * B[2]; mu = Math.min(mu, F[o + 4]); mw = Math.min(mw, F[o + 5]); for (let k = 0; k < 3; k++) I8[(o + 3) * 4 + k] = Math.round(no[k] * 127); I8[(o + 3) * 4 + 3] = N.v_k[v]; }
      for (let i = v0; i < v; i++) { F[i * 6 + 4] = (xy[c * 2] + 1 + (F[i * 6 + 4] - mu) * d) / H.W; F[i * 6 + 5] = (xy[c * 2 + 1] + 1 + (F[i * 6 + 5] - mw) * d) / H.H; } for (let k = N.f_m[c] * 3; k--; t++) idx[t] = N.f_i[t] + v0;
    }
    const b = dem(F), e = gl.createBuffer(); vTuong = vao([[0, b, 3, gl.FLOAT, 24, 0], [1, b, 4, gl.BYTE, 24, 12], [2, b, 2, gl.FLOAT, 24, 16]]); gl.bindVertexArray(vTuong); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindVertexArray(null); nTuong = idx.length;
  }
  {
    const xyz = hieu(N.n_xyz, 3), nt = N.n_k.length, lx = hieu(N.l_xyz, 3), nl = N.l_s.length, nv = nt * 3 + nl * 6, B = new ArrayBuffer(nv * 20), F = new Float32Array(B), I8 = new Int8Array(B), U = new Uint32Array(B), n1 = H.n1, n3 = (nt - n1) * 3; let o = 0; const p = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    const ghi = (q, n, k, li) => { F[o] = q[0]; F[o + 1] = q[1]; F[o + 2] = q[2]; const j = (o + 3) * 4; I8[j] = Math.round(n[0] * 127); I8[j + 1] = Math.round(n[1] * 127); I8[j + 2] = Math.round(n[2] * 127); I8[j + 3] = k; U[o + 4] = li; o += 5; };
    for (let t = 0; t < nt; t++) { for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) p[k][j] = xyz[(t * 3 + k) * 3 + j] * QS + OF[j]; const n = chuan(cross([p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]])); for (let k = 0; k < 3; k++) ghi(p[k], n, N.n_k[t], t < n1 ? n3 + t : (t - n1) * 3 + k); }
    for (let i = 0; i < nl; i++) { const c = [0, 1, 2].map(j => lx[i * 3 + j] * QS + OF[j]), a = chuan([N.l_a[i * 3], N.l_a[i * 3 + 1], N.l_a[i * 3 + 2]]), b = chuan([N.l_b[i * 3], N.l_b[i * 3 + 1], N.l_b[i * 3 + 2]]), s = N.l_s[i] / 2000, n = chuan(cross(a, b)), q = [[-1, 0], [0, -.5], [1, 0], [0, .5]].map(([x, y]) => [0, 1, 2].map(j => c[j] + (a[j] * x + b[j] * y) * s)); for (const k of [0, 1, 2, 0, 2, 3]) ghi(q[k], n, 7, nt * 3 - n1 * 3 + n1 + i); }
    const b = dem(B); vNho = vao([[0, b, 3, gl.FLOAT, 20, 0], [1, b, 4, gl.BYTE, 20, 12], [3, b, 1, gl.UNSIGNED_INT, 20, 16]]); nNho = nv;
  }
  const tamgiac = (P, k, uv) => { const n = P.length / 3, F = new Float32Array(n * 6), I8 = new Int8Array(F.buffer); for (let t = 0; t < n / 3; t++) { const q = [0, 1, 2].map(i => [P[(t * 3 + i) * 3], P[(t * 3 + i) * 3 + 1], P[(t * 3 + i) * 3 + 2]]), m = chuan(cross([0, 1, 2].map(j => q[1][j] - q[0][j]), [0, 1, 2].map(j => q[2][j] - q[0][j]))); for (let i = 0; i < 3; i++) { const v = t * 3 + i, o = v * 6; F.set(q[i], o); for (let j = 0; j < 3; j++) I8[(o + 3) * 4 + j] = Math.round(m[j] * 127); I8[(o + 3) * 4 + 3] = typeof k === 'function' ? k(t) : k; if (uv) { F[o + 4] = uv[v * 2]; F[o + 5] = uv[v * 2 + 1]; } } } return F; };
  const m3 = a => { const q = hieu(a, 3), F = new Float32Array(q.length); for (let i = 0; i < q.length; i++) F[i] = q[i] * QS + OF[i % 3]; return F; }, vT = b => vao([[0, b, 3, gl.FLOAT, 24, 0], [1, b, 4, gl.BYTE, 24, 12], [2, b, 2, gl.FLOAT, 24, 16]]);
  { // lit rooms, signs (quads: corner, along, up; picture bien.png)
    const c = m3(N.c_xyz), BI = DA.bien || [], P = new Float32Array(c.length + BI.length * 18), cong3 = (a, b, k = 1) => a.map((v, i) => v + b[i] * k); P.set(c); const n = P.length / 3, uv = new Float32Array(n * 2); BI.forEach((q, j) => { const a = q.goc, b = cong3(a, q.ngang), d = cong3(b, q.dung), e = cong3(a, q.dung), o = c.length / 3 + j * 6; P.set([...a, ...b, ...d, ...a, ...d, ...e], o * 3); [[0, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0]].forEach((t, i) => uv.set(t, (o + i) * 2)); }); const cu = c.length / 9; vCua = vT(dem(tamgiac(P, t => t >= cu ? H.k_bien : H.k_phong, uv))); nCua = n; const g = m3(N.g_xyz); vKinh = vT(dem(tamgiac(g, 0))); nKinh = g.length / 3;
  }
  // ---- lamps
  // colour of each LED chip on the screen, from its measured colour point
  const CHIP = new Float32Array(48), LED = new Float32Array(12); for (const q of Object.values(DA.loai_den)) if (q.than && q.than.led) { const t = q.than.hang_ld || 0; LED.set([q.than.led.r, q.than.led.chip, 0], t * 3); q.xy.forEach(([x, y], j) => { const X = x / y, Z = (1 - x - y) / y, c = [3.2406 * X - 1.5372 - .4986 * Z, -.9689 * X + 1.8758 + .0415 * Z, .0557 * X - .204 + 1.057 * Z].map(v => Math.max(0, v)), m = Math.max(...c); CHIP.set(c.map(v => Math.max(.02, v / m)), (t * 4 + j) * 3); }); }
  const DEN = H.den.map(d => ({ ...d })), LOAI = DA.loai_den, KI = new Float32Array(8), WB0 = DA.can_trang, EX0 = DA.phoi_sang, soLed = {}; let vDen, nDen; for (const [id, q] of Object.entries(LOAI)) if (!q.than.an) KI[q.hang_ld || 0] = Math.PI * (H.chuan[id] || 1) / (q.than.kinh_s || 1); // lens: brightness = intensity / lens area
  {
    const F = [], K = []; const mat = (o, u, v, k, x, id, le = 0, ng = 0, dai = 0, buoc = 0) => { const n = chuan(cross(u, v)), q = (a, b) => [0, 1, 2].map(j => o[j] + u[j] * a + v[j] * b); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { F.push(...q(a, b)); K.push([...n, k, x, id, dai / 2 + a * le, b * ng, dai, buoc]); } }, nh = (a, s) => a.map(x => x * s), cg = (...a) => [0, 1, 2].map(j => a.reduce((s, x) => s + x[j], 0));
    // a box: middle, half sizes along three axes, which sides (bit 1 = top, 2 = bottom)
    const hopK = (c, x, y, z, k, h, id, dai) => { const [u, v, w] = [x, y, z], f = [[w, u, v, 1], [nh(w, -1), v, u, 2], [v, w, u, 4], [nh(v, -1), u, w, 4], [u, v, w, 4], [nh(u, -1), w, v, 4]]; f.forEach(([o, p, q], j) => { const doc = j < 2 || j === 2 || j === 3, pLaU = p === u; if (doc && !pLaU) { mat(cg(c, o), q, nh(p, -1), k, h, id, dai / 2, 0, dai); } else mat(cg(c, o), p, q, k, h, id, doc ? dai / 2 : 0, 0, dai); }); };
    for (const r of DEN) {
      const th = LOAI[r.t].than; if (!th || th.an) continue; const { c, a, d } = r, b = cross(d, a), hl = LOAI[r.t].hang_ld || 0, go = th.led && (DA.go || {})[r.g];
      if (th.led) { // a line lamp as built: on two brackets, the lens at the maker's height above the ledge, or held on the wall
        const lt = th.led, nang = go && go[0] != null ? Math.max(0, th.cao_pat - go[0] / 1000) : 0, o = [c[0], c[1], c[2] + nang], dai = lt.so ? r.L + .01 : Math.round((r.L + .02) * 20) / 20, L = dai / 2, w = th.rong / 2, h = th.cao, km = th.sang ? 1 : 0, kinh = Math.min(w * .8, .022), so = lt.so || Math.round(dai / .3) * lt.so_300;
        soLed[r.g] = so; hopK(cg(o, nh(d, -h / 2)), nh(a, L), nh(b, w), nh(d, h / 2), km, hl, r.g, dai); const phai = go && (go[1] ? nh(b, go[1]) : go[3] != null ? [-go[3], -go[4], 0] : null), dao = phai && a[0] * phai[1] - a[1] * phai[0] > 0 ? -1 : 1; /* seen from the street the dots read red, green, blue, white from left to right */ mat(cg(o, nh(d, .0008)), nh(a, dao * (L - .009)), nh(b, dao * kinh), 3, hl, r.g, L - .009, kinh, dai, (dai - .018) / so * (lt.kieu === 'o' ? -1 : 1));
        if (go && go[0] != null) { const day = o[2] - th.cao_pat; for (const s of [-1, 1]) { const g = cg(o, nh(a, s * dai * .32), nh(d, -h)), z = [0, 0, 1], n = nh(chuan([b[0], b[1], 0]), go[1]), t = cross(n, z), cao = g[2] - day; hopK([g[0], g[1], day + cao / 2], nh(t, .0145), nh(n, .006), nh(z, cao / 2 + .004), 4, hl, r.g, .03); hopK([g[0] + n[0] * .007, g[1] + n[1] * .007, day + .0015], nh(t, .0145), nh(n, .022), nh(z, .0015), 4, hl, r.g, .03); } }
        else if (go && go[2]) { const n = [go[3], go[4], 0], z = [0, 0, 1], t = cross(n, z), xa = go[2] / 1000; for (const s of [-1, 1]) { const g = cg(o, nh(a, s * dai * .32), nh(d, -h)); hopK([g[0], g[1], g[2] - .012], nh(t, .021), nh(n, .012), nh(z, .014), 0, hl, r.g, .03); hopK([g[0] + n[0] * xa / 2, g[1] + n[1] * xa / 2, g[2] - .020], nh(t, .021), nh(n, xa / 2), nh(z, .006), 0, hl, r.g, .03); hopK([g[0] + n[0] * (xa - .003), g[1] + n[1] * (xa - .003), g[2] - .020], nh(t, .021), nh(n, .003), nh(z, .028), 0, hl, r.g, .03); } }
        continue;
      }
      const L = r.L / 2, w = th.rong / 2, h = th.cao, k = th.sang ? 1 : 0; mat(c, nh(a, L), nh(b, -w), k, 0, r.g); mat(cg(c, nh(d, .0015)), nh(a, L - .012), nh(b, -w * .62), 2, hl, r.g); for (const [o, u, v] of [[cg(nh(b, w), nh(d, -h / 2)), nh(a, L), nh(d, h / 2)], [cg(nh(b, -w), nh(d, -h / 2)), nh(a, L), nh(d, -h / 2)], [cg(nh(a, L), nh(d, -h / 2)), nh(b, w), nh(d, -h / 2)], [cg(nh(a, -L), nh(d, -h / 2)), nh(b, w), nh(d, h / 2)]]) mat(cg(c, o), u, v, k, 0, r.g);
    }
    { // small lamps drawn from the maker's sheet. x = along the wall or the slot, y = away from the wall, z = up
      const tam = (O, X, Y, Z, pt, k, h, id, G) => { for (const [p, n, g] of pt) { F.push(...[0, 1, 2].map(j => O[j] + X[j] * p[0] + Y[j] * p[1] + Z[j] * p[2])); K.push([...chuan([0, 1, 2].map(j => X[j] * n[0] + Y[j] * n[1] + Z[j] * n[2])), k, h, id, ...(g || G)]); } };
      const tu = (a, b, c, d) => [a, b, c, a, c, d];
      const intono = (O, X, Y, q, h, id) => { const R = q.rong / 2, ym = q.sau - R, H2 = q.cao / 2, T = []; for (let i = 0; i <= 8; i++) { const s = i / 8, y = .010 + (ym - .017 - .010) * s, k = s * s * (3 - 2 * s); T.push([R + (Math.sqrt(R * R - .017 * .017) - R) * k, y]); } T.unshift([R, 0]); const a0 = Math.asin(-.017 / R); for (let i = 1; i <= 14; i++) { const a = a0 + (Math.PI / 2 - a0) * i / 14; T.push([R * Math.cos(a), ym + R * Math.sin(a)]); }
        const V = [...T, ...T.slice(0, -1).reverse().map(([x, y]) => [-x, y])], n = V.length, N = V.map((p, i) => { const a = V[Math.max(0, i - 1)], b = V[Math.min(n - 1, i + 1)]; return [b[1] - a[1], a[0] - b[0], 0]; }), Z = [0, 0, 1], G = [...q.mau, .07];
        for (let i = 0; i < n - 1; i++) { const a = V[i], b = V[i + 1]; tam(O, X, Y, Z, tu([[a[0], a[1], -H2], N[i]], [[b[0], b[1], -H2], N[i + 1]], [[b[0], b[1], H2], N[i + 1]], [[a[0], a[1], H2], N[i]]), 5, h, id, G); for (const s of [-1, 1]) tam(O, X, Y, Z, [[[0, ym / 2, s * H2], [0, 0, s]], [[a[0], a[1], s * H2], [0, 0, s]], [[b[0], b[1], s * H2], [0, 0, s]]], 5, h, id, G); }
        for (const s of [-1, 1]) tam(O, X, Y, Z, [[[0, ym / 2, s * H2], [0, 0, s]], [[-R, 0, s * H2], [0, 0, s]], [[R, 0, s * H2], [0, 0, s]]], 5, h, id, G);
        const r0 = R * .86; for (const s of [-1, 1]) for (let i = 0; i < 28; i++) { const p = [i, i + 1].map(j => [r0 * Math.cos(j * Math.PI / 14), r0 * Math.sin(j * Math.PI / 14)]), e = (x, y) => [[x, ym + y, s * (H2 + .0006)], [0, 0, s], [x, y, 0, 1]]; tam(O, X, Y, Z, [e(0, 0), e(...p[0]), e(...p[1])], 6, h, id); } };
      const tropez = (O, X, Y, q, h, id) => { const L = q.dai / 2, W = q.rong / 2, s = q.cao - q.dau, R = (L * L + s * s) / (2 * s), zt = x => q.cao - R + Math.sqrt(R * R - x * x), Z = [0, 0, 1], G = [...q.mau, .02], n = 28, kr = .011, kl = L - .013, sau = .005;
        for (const e of [-1, 1]) tam(O, X, Y, Z, tu([[e * L, -W, 0], [e, 0, 0]], [[e * L, W, 0], [e, 0, 0]], [[e * L, W, q.dau], [e, 0, 0]], [[e * L, -W, q.dau], [e, 0, 0]]), 5, h, id, G);
        const mep = []; for (let i = 0; i <= n; i++) mep.push(-L + 2 * L * i / n); mep.push(-kl, kl); mep.sort((a, b) => a - b);
        for (let i = 0; i < mep.length - 1; i++) { const a = mep[i], b = mep[i + 1], za = zt(a), zb = zt(b), na = [a, 0, za - q.cao + R], nb = [b, 0, zb - q.cao + R], trong = (a + b) / 2 > -kl && (a + b) / 2 < kl;
          for (const e of [-1, 1]) { tam(O, X, Y, Z, tu([[a, e * W, 0], [0, e, 0]], [[b, e * W, 0], [0, e, 0]], [[b, e * W, zb], [0, e, 0]], [[a, e * W, za], [0, e, 0]]), 5, h, id, G); const m = trong ? kr : 0; tam(O, X, Y, Z, tu([[a, e * m, za], na], [[b, e * m, zb], nb], [[b, e * W, zb], nb], [[a, e * W, za], na]), 5, h, id, G);
            if (trong) { const y = e * kr, f = (x, z) => [[x, y, z], [0, -e, 0], [x, .016, 0, 2]]; tam(O, X, Y, Z, tu(f(a, za), f(b, zb), f(b, zb - sau), f(a, za - sau)), 6, h, id); } }
          if (trong) { const f = (x, y, z) => [[x, y, z - sau], [0, 0, 1], [x, y, 0, 2]]; tam(O, X, Y, Z, tu(f(a, -kr, za), f(b, -kr, zb), f(b, kr, zb), f(a, kr, za)), 6, h, id); } } };
      const DUNG = { intono, tropez }, sang = (id, rgb) => 3 / Math.max(1e-6, EX0 * Math.max(...rgb)); let hv = 4; const HV = {};
      for (const r of DEN) { const th = LOAI[r.t].than, go = (DA.go || {})[r.g]; if (!th || !th.ve || !go) continue; if (!(r.t in HV)) { HV[r.t] = hv++; const q = LOAI[r.t]; KI[HV[r.t]] = sang(r.g, [0, 1, 2].map(j => (H.chuan[r.t] || 1) * WB0[j])); } const n = [-go[3], -go[4], 0]; DUNG[th.ve.kieu]([r.c[0] - n[0] * go[2] / 1000, r.c[1] - n[1] * go[2] / 1000, r.c[2]], cross(n, [0, 0, 1]), n, th.ve, HV[r.t], r.g); }
      for (const q of DA.den_co_dinh || []) { const id = H.n_den + H.co_dinh.indexOf(q.nhom); if (!(q.nhom in HV)) { HV[q.nhom] = hv++; KI[HV[q.nhom]] = sang(id, (DA.anh_co_dinh[q.nhom] || [1, 1, 1]).map((v, j) => v * WB0[j])); } DUNG[q.ve.kieu]([q.c[0], q.c[1], q.c[2] - q.ve.cao], q.x, cross([0, 0, 1], q.x), q.ve, HV[q.nhom], id); }
    }
    nDen = K.length; const A = new Float32Array(nDen * 10), I8 = new Int8Array(A.buffer); K.forEach((k, i) => { A.set(F.slice(i * 3, i * 3 + 3), i * 10); for (let j = 0; j < 3; j++) I8[(i * 10 + 3) * 4 + j] = Math.round(k[j] * 127); I8[(i * 10 + 3) * 4 + 3] = k[3]; for (let j = 4; j < 10; j++) A[i * 10 + j] = k[j]; }); { const q = dem(A); vDen = vao([[0, q, 3, gl.FLOAT, 40, 0], [1, q, 4, gl.BYTE, 40, 12], [2, q, 2, gl.FLOAT, 40, 16], [3, q, 4, gl.FLOAT, 40, 24]]); }
  }
  // ---- street
  let vPho, nPho, nDat; const NHOM = HP.nhom, an = new Float32Array(40).fill(1), Vl = new Float32Array(256), Va = new Float32Array(256), Vb = new Float32Array(256), hop = NHOM.map(() => [1e9, 1e9, -1e9, -1e9, -1e9]);
  HP.bang.forEach((m, i) => { Vl.set([...m.m, m.k], i * 4); Va.set(m.p.slice(0, 4), i * 4); Vb.set([m.p[4], m.p[5], m.p[6], m.p[8]], i * 4); });
  {
    const q = hieu(PH.p_xyz, 3), qu = hieu(PH.p_uv, 2), nt = PH.p_m.length, la = [], kh = []; for (let t = 0; t < nt; t++) { const k = HP.bang[PH.p_m[t]].k; (k >= 1 && k <= 4 ? la : kh).push(t); } const ds = la.concat(kh), F = new Float32Array(nt * 21), I8 = new Int8Array(F.buffer); nDat = la.length * 3; nPho = nt * 3;
    ds.forEach((t, i) => { const p = [0, 1, 2].map(k => [0, 1, 2].map(j => q[(t * 3 + k) * 3 + j] / HP.Q + HP.OF[j])), n = chuan(cross([0, 1, 2].map(j => p[1][j] - p[0][j]), [0, 1, 2].map(j => p[2][j] - p[0][j]))), g = PH.p_g[t], h = hop[g]; for (let k = 0; k < 3; k++) { const o = (i * 3 + k) * 7, u = (t * 3 + k) * 2; F.set(p[k], o); F[o + 5] = qu[u] / 100; F[o + 6] = qu[u + 1] / 100; for (let j = 0; j < 3; j++) I8[(o + 3) * 4 + j] = Math.round(n[j] * 127); I8[(o + 3) * 4 + 3] = PH.p_m[t]; F[o + 4] = g; h[0] = Math.min(h[0], p[k][0]); h[1] = Math.min(h[1], p[k][1]); h[2] = Math.max(h[2], p[k][0]); h[3] = Math.max(h[3], p[k][1]); h[4] = Math.max(h[4], p[k][2]); } });
    const b = dem(F); vPho = vao([[0, b, 3, gl.FLOAT, 28, 0], [1, b, 4, gl.BYTE, 28, 12], [2, b, 2, gl.FLOAT, 28, 20], [3, b, 1, gl.FLOAT, 28, 16]]);
  }
  const CAY = HP.cay, cayA = new Float32Array(CAY.length).fill(1); let bCayA; const VC = [];
  { const t = new Float32Array(CAY.length * 6), nQ = Math.max(...HC.kieu.map(k => k.nc)), I = new Uint32Array(nQ * 6); for (let i = 0; i < nQ; i++) I.set([0, 1, 2, 0, 2, 3].map(j => i * 4 + j), i * 6); CAY.forEach((c, i) => t.set([c[1], c[2], c[3], c[4], c[5], c[6]], i * 6)); const b = dem(t), chi = d => { const e = gl.createBuffer(); gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d, gl.STATIC_DRAW); return e; }, eQ = chi(I), eT = chi(new Uint32Array(CH.t_i)), tp = dem(CH.t_p), tn = dem(CH.t_n), lp = dem(CH.l_p), ln = dem(CH.l_n); bCayA = dem(cayA, gl.DYNAMIC_DRAW);
    HC.kieu.forEach((k, i) => { const j = CAY.findIndex(c => c[0] === i), n = CAY.filter(c => c[0] === i).length; if (!n) return; const inst = [[3, bCayA, 1, gl.FLOAT, 4, j * 4, 1], [4, b, 4, gl.FLOAT, 24, j * 24, 1], [5, b, 2, gl.FLOAT, 24, j * 24 + 16, 1]], v = (a, c, o, e) => vao([[0, a, 4, gl.UNSIGNED_SHORT, 8, o * 8, 0, 1], [1, c, 4, gl.BYTE, 4, o * 4], ...inst], e); VC.push({ n, k, canh: k.ni && v(tp, tn, 0, eT), la: v(lp, ln, k.c0 * 4, eQ) }); }); }
  const vQ = vao([[0, dem(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), 2, gl.FLOAT, 8, 0]]);

  const [C0, C1] = DA.luoi_cot, tCot = gl.createTexture(); { // light of the street posts on a grid of about 1.6 m
    const X = 96, Y = 128, Z = 14, d = new Float32Array(X * Y * Z * 4), ds = HP.cot.map(c => [c[1], c[2], c[3], typeof c[0] === 'number' ? c[0] : c[0] === 'duong' ? 1150 : 1000]); let o = 0; for (let k = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++, o += 4) { const x = C0[0] + (i + .5) / X * C1[0], y = C0[1] + (j + .5) / Y * C1[1], z = C0[2] + (k + .5) / Z * C1[2], m = Math.min(1, Math.min(i, X - 1 - i, j, Y - 1 - j) / 5); for (const c of ds) { const a = c[0] - x, b = c[1] - y, e = c[2] - z, r2 = a * a + b * b + e * e; if (r2 > 3600) continue; const r = Math.sqrt(r2); let s = Math.min(1, Math.max(0, (e / r - .02) / .32)); s = s * s * (3 - 2 * s) * c[3] * m / (r2 + 1.2); d[o] += a / r * s; d[o + 1] += b / r * s; d[o + 2] += e / r * s; d[o + 3] += s; } }
    gan('uCot', tCot, gl.TEXTURE_3D); gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA16F, X, Y, Z); gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, X, Y, Z, gl.RGBA, gl.FLOAT, d); tham(gl.TEXTURE_3D, LI, LI, CE, CE); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_R, CE);
  }

  // ---- light: amounts per block from the lamp colours
  const nO = N.o_so.length, oD = hieu(N.o_khoi, 1), W0 = H.W0, he = new Float32Array(N.o_he.length), ct = new Float32Array(nO * 3), dt = new Float32Array(nO * 2); let nTg = nO; { let k = 0; for (let i = 0; i < nO; i++) { const b = oD[i]; if (b < H.NBW) dt.set([(b & 255) * 16, (b >> 8) * 16], i * 2); else { if (nTg === nO) nTg = i; const c = b - H.NBW, r = H.gw / 16; dt.set([c % r * 16, Math.floor(c / r) * 16], i * 2); } for (let j = N.o_so[i]; j--; k++) { const q = N.o_he[k] / 255; he[k] = q * q * N.o_co[i] / W0[N.o_den[k]]; } } }
  const bDt = dem(dt), bCt = dem(ct, gl.DYNAMIC_DRAW), vK = vao([[0, bDt, 2, gl.FLOAT, 8, 0, 1], [1, bCt, 3, gl.FLOAT, 12, 0, 1]]), vKd = vao([[0, bDt, 2, gl.FLOAT, 8, nTg * 8, 1], [1, bCt, 3, gl.FLOAT, 12, nTg * 12, 1]]);
  // lights that nobody controls here (street, entrance, sky, windows): colour x strength from the project, behind the lamps in the same table
  const WB = DA.can_trang, EX = DA.phoi_sang, SKY = DA.troi, mau = new Float32Array(NM * 3); let banMau = true, lech = false; /* lech: the light in the buffers belongs to a picture made in advance */ const kenh = new Float32Array(nF * 4); H.co_dinh.concat(['troi', 'cua_so']).forEach((t, i) => mau.set(DA.anh_co_dinh[t] || [0, 0, 0], (nF + i) * 3));
  const TG = DA.phong, u4 = f => new Float32Array(TG.flatMap(f)), PHONG_U = { uNT: TG.length, uT0: u4(t => [t.den, t.san, t.tran, t.rong]), uT1: u4(t => t.lech), uT2: u4(t => [t.sau, t.anh, t.so_anh, Math.PI * EX * t.sang * .5]), uT3: u4(t => [t.doi || 0, ...(t.am || [1.03, .875, .70])]), uTs: DA.phong_chieu || [1, 1, 1, 1] }; { const KP = DA.khoi_phong || [], KG = DA.khung_kinh || [], v4 = (A, f, n) => { const o = new Float32Array(n * 4); A.forEach((q, i) => o.set(f(q), i * 4)); return o; }; Object.assign(PHONG_U, { uH0: v4(TG, t => t.hop ? t.hop.slice(0, 4) : [0, 1, 0, 1], 8), uH1: v4(TG, t => t.hop ? [t.hop[4], t.hop[5], t.anh, 0] : [0, 1, -1, 0], 8), uNK: KP.length, uK0: v4(KP, k => k.o.slice(0, 4), 16), uK1: v4(KP, k => [k.o[4], k.o[5], k.t, k.lop], 16), uK2: v4(KP, k => [...k.mau, k.ben], 16), uQuay: DA.lop_quay || 0, uNG: KG.length, uG0: v4(KG, k => k.o, 4), uG1: v4(KG, k => [k.y, ...k.chia, k.day], 4) }); }
  const VMt = new Float32Array(128), VPt = new Float32Array(128); DA.vat_lieu.forEach((m, i) => { VMt.set([...m.m, m.k], i * 4); VPt.set([...(m.p || []), 0, 0, 0, 0].slice(0, 4), i * 4); });
  const iTroi = nF + H.co_dinh.length, boSan = new Set([iTroi]); (DA.co_dinh_bo_san || []).forEach(t => { const i = H.co_dinh.indexOf(t); if (i >= 0) boSan.add(nF + i); });
  function tinhDen(M = mau, KN = kenh) {
    banMau = false; lech = M !== mau; const ids = N.o_den, so = N.o_so; let k = 0;
    for (let i = 0; i < nO; i++) { let r = 0, g = 0, b = 0; const e = k + so[i], san = i >= nTg; for (; k < e; k++) { const c = ids[k]; if (san && boSan.has(c)) continue; const w = he[k], j = c * 3; r += w * M[j]; g += w * M[j + 1]; b += w * M[j + 2]; } ct[i * 3] = r; ct[i * 3 + 1] = g; ct[i * 3 + 2] = b; }
    gl.bindBuffer(gl.ARRAY_BUFFER, bCt); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ct); const t4 = new Float32Array(NM * 8); t4.set(KN, NM * 4); for (let i = 0; i < NM; i++) t4.set([M[i * 3], M[i * 3 + 1], M[i * 3 + 2], 1], i * 4); gan('uMau', tMau); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NM, 2, gl.RGBA, gl.FLOAT, t4);
    gan('uKhoi', tKhoi); gan('uL', null); gan('uDat', null); gl.useProgram(CT.K.p); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);
    for (const [f, w, h, v, d, n] of [[fL, H.W, H.H, vK, 0, nTg], [fD, H.gw, H.gh, vKd, nTg, nO - nTg]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT); dat(CT.K, { uCo: [w, h], uDau: d }); gl.bindVertexArray(v); gio_('khoi', () => gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n)); } gl.disable(gl.BLEND);
  }
  { gl.bindFramebuffer(gl.FRAMEBUFFER, fMay); gl.viewport(0, 0, 1024, 1024); gl.disable(gl.DEPTH_TEST); gl.useProgram(CT.BM.p); gl.bindVertexArray(vQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gan('uMay', tMay); }
  { gl.bindFramebuffer(gl.FRAMEBUFFER, fTroi); gl.viewport(0, 0, 2048, 384); gl.disable(gl.DEPTH_TEST); gl.useProgram(CT.MAY.p); gl.bindVertexArray(vQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

  // ---- frame buffers
  const mm = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES), SM = mm && mm.length ? Math.min(4, mm[0]) : 0, rb = (w, h, f, s) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); s ? gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, f, w, h) : gl.renderbufferStorage(gl.RENDERBUFFER, f, w, h); return r; };
  const taoBo = (w, h, ms) => {
    const b = { w, h, x: [] }, T = (w, h, f = gl.RGBA16F, mi = LI) => { const t = tex('a', w, h, f, mi); b.x.push(['deleteTexture', t]); return t; }, F = (t, z) => { const f = khung(t, z); b.x.push(['deleteFramebuffer', f]); return f; }, R = (...a) => { const r = rb(...a); b.x.push(['deleteRenderbuffer', r]); return r; };
    b.tM = T(w, h);
    if (ms) { b.fV = F(null, R(w, h, gl.DEPTH_COMPONENT24, ms)); const c = R(w, h, gl.RGBA16F, ms); gl.bindFramebuffer(gl.FRAMEBUFFER, b.fV); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); b.fM = F(b.tM); } else b.fM = b.fV = F(b.tM, R(w, h, gl.DEPTH_COMPONENT24));
    b.ms = ms; b.tA = ms ? null : T(w, h); b.fA = ms ? null : F(b.tA); b.tR = T(w, h); b.fR = F(b.tR); b.kim = []; let a = w >> 1, c = h >> 1; for (let i = 0; i < 6 && a > 3 && c > 3; i++) { const t = T(a, c), u = T(a, c); b.kim.push({ w: a, h: c, t, f: F(t), t2: u, f2: F(u) }); a >>= 1; c >>= 1; } return b;
  }, xoaBo = b => b && b.x.forEach(([k, o]) => gl[k](o));

  // ---- camera
  function maTran(v, w, h, jx = 0, jy = 0) {
    const asp = w / h, [ex, ey, ez] = v.mat, [tx, ty, tz] = v.dich, dx = tx - ex, dy = ty - ey, dh = Math.hypot(dx, dy), pit = Math.atan2(tz - ez, dh), giu = v.dung === undefined ? 1 - (q => q * q * (3 - 2 * q))(Math.min(1, Math.max(0, (Math.abs(pit) - .38) / .45))) : v.dung, pv = pit * (1 - giu), Fv = 1 / Math.tan(v.goc / 2), sh = v.lech !== undefined ? v.lech : Fv * Math.tan(pit - pv), f = [dx / dh * Math.cos(pv), dy / dh * Math.cos(pv), Math.sin(pv)], r = chuan(cross(f, [0, 0, 1])), u = cross(r, f), n = Math.min(.3, Math.max(.02, Math.hypot(dh, tz - ez) * .1)), F = 700, e = v.mat;
    const Vm = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -(r[0] * e[0] + r[1] * e[1] + r[2] * e[2]), -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]), f[0] * e[0] + f[1] * e[1] + f[2] * e[2], 1], P = [Fv / asp, 0, 0, 0, 0, Fv, 0, 0, 2 * jx / w - (v.ox || 0), 2 * jy / h + sh - (v.oy || 0), -(F + n) / (F - n), -1, 0, 0, -2 * F * n / (F - n), 0]; return nhan(P, Vm);
  }
  function nhan(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
  function nghich(m) { const a = m, o = new Array(16), b = [a[0] * a[5] - a[1] * a[4], a[0] * a[6] - a[2] * a[4], a[0] * a[7] - a[3] * a[4], a[1] * a[6] - a[2] * a[5], a[1] * a[7] - a[3] * a[5], a[2] * a[7] - a[3] * a[6], a[8] * a[13] - a[9] * a[12], a[8] * a[14] - a[10] * a[12], a[8] * a[15] - a[11] * a[12], a[9] * a[14] - a[10] * a[13], a[9] * a[15] - a[11] * a[13], a[10] * a[15] - a[11] * a[14]], d = 1 / (b[0] * b[11] - b[1] * b[10] + b[2] * b[9] + b[3] * b[8] - b[4] * b[7] + b[5] * b[6]); o[0] = (a[5] * b[11] - a[6] * b[10] + a[7] * b[9]) * d; o[1] = (a[2] * b[10] - a[1] * b[11] - a[3] * b[9]) * d; o[2] = (a[13] * b[5] - a[14] * b[4] + a[15] * b[3]) * d; o[3] = (a[10] * b[4] - a[9] * b[5] - a[11] * b[3]) * d; o[4] = (a[6] * b[8] - a[4] * b[11] - a[7] * b[7]) * d; o[5] = (a[0] * b[11] - a[2] * b[8] + a[3] * b[7]) * d; o[6] = (a[14] * b[2] - a[12] * b[5] - a[15] * b[1]) * d; o[7] = (a[8] * b[5] - a[10] * b[2] + a[11] * b[1]) * d; o[8] = (a[4] * b[10] - a[5] * b[8] + a[7] * b[6]) * d; o[9] = (a[1] * b[8] - a[0] * b[10] - a[3] * b[6]) * d; o[10] = (a[12] * b[4] - a[13] * b[2] + a[15] * b[0]) * d; o[11] = (a[9] * b[2] - a[8] * b[4] - a[11] * b[0]) * d; o[12] = (a[5] * b[7] - a[4] * b[9] - a[6] * b[6]) * d; o[13] = (a[0] * b[9] - a[1] * b[7] + a[2] * b[6]) * d; o[14] = (a[13] * b[1] - a[12] * b[3] - a[14] * b[0]) * d; o[15] = (a[8] * b[3] - a[9] * b[1] + a[10] * b[0]) * d; return o; }

  // ---- what stands between the eye and the house fades away
  let hienCay = true, hienPho = true, tron = 0; const cat2 = (ax, ay, bx, by, cx, cy, dx, dy) => { const r = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (Math.abs(r) < 1e-9) return null; const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / r, u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / r; return t > 0 && u > -.02 && u < 1.02 ? [t, u] : null; };
  // points of the building that must stay in sight, with the direction they are seen from; footprint lines (left end, right end as seen from outside)
  const DICHNHIN = DA.nhin_thay, CHAN = DA.chan_nha;
  function anHien(v) { // targets 0..1 for trees and neighbours
    const [ex, ey, ez] = v.mat, T = new Float32Array(CAY.length), G = new Float32Array(40).fill(1);
    CAY.forEach((c, i) => { let a = hienCay ? 1 : 0; if (c[0] > 4) { T[i] = a; return; } const x = c[1], y = c[2], dd = Math.hypot(x - ex, y - ey); if (dd < 13) a = 0; else if (a) { const k = 1 + 60 / dd; let che = 0; for (const s of [-.55, 0, .55]) { const r = HP.anh[c[0]][0] * c[5] * s, nx = -(y - ey) / dd * r, ny = (x - ex) / dd * r; for (const [cx, cy, dx, dy] of CHAN) { const h = cat2(ex, ey, ex + (x + nx - ex) * k, ey + (y + ny - ey) * k, cx, cy, dx, dy); if (h && h[0] * k * dd > dd) che++; } } if (che > 1 || che && dd < 30) a = 0; } T[i] = a; });
    const truoc = (x, y) => { const dd = Math.hypot(x - ex, y - ey), k = 1 + 70 / dd; return dd < 26 || CHAN.some(q => { const h = cat2(ex, ey, ex + (x - ex) * k, ey + (y - ey) * k, ...q); return h && h[0] * k > 1; }); };
    HP.cot.forEach((c, i) => { if (truoc(c[1], c[2])) G[HP.ncot + i] = 0; });
    hop.forEach((h, g) => { if (!g || g >= HP.ncot || h[0] > 1e8) return; const m = 1.5; let hit = ex > h[0] - m && ex < h[2] + m && ey > h[1] - m && ey < h[3] + m && ez < h[4] + 4; if (!hit) for (const [tx, ty, tz, a, b, c] of DICHNHIN) { if (a * ex + b * ey <= c) continue; let t0 = 0, t1 = 1; for (const [a, b, lo, hi] of [[ex, tx, h[0], h[2]], [ey, ty, h[1], h[3]], [ez, tz, -5, h[4]]]) { const d = b - a; if (Math.abs(d) < 1e-6) { if (a < lo || a > hi) { t0 = 2; break; } } else { let p = (lo - a) / d, q = (hi - a) / d; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); } } if (t0 < t1 && t1 > .02 && t0 < .97) { hit = true; break; } } if (hit) G[g] = 0; }); if (!hienPho) { T.fill(0); G.fill(0, 1); } return { T, G };
  }

  // ---- one picture of the scene
  const TAM = (h => { const x = h.flatMap(q => q[0]), y = h.flatMap(q => q[1]), a = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; return [(a[0] + a[1]) / 2, (a[2] + a[3]) / 2, Math.hypot(a[1] - a[0], a[3] - a[2]) / 2]; })(DA.khung.hop);
  const gio_ = (n, f) => { const q = window.__do; if (!q) return f(); q(gl, n, f); }; const YW = [.2126 / WB[0], .7152 / WB[1], .0722 / WB[2]]; let kieuXem = 0, NG = [1, 1, 1]; const chung = () => ({ uDo: kieuXem === 2 ? 1 : 0, uY: YW, uE: EX, uSky: SKY, uC0: C0, uC1: C1, uVm: VMt, uVp: VPt, uKi: KI, uNL: nLd, uChip: CHIP, uLed: LED, uTron: tron, uTam: TAM, ...PHONG_U });
  let troiGio = 0; const LOP = { uLop: new Float32Array(HP.lop.flatMap(l => [l[0], l[1], 0, 0])), uTb: new Float32Array(HP.lop.flatMap(l => l.slice(2, 5).map(x => Math.max(.02, x)))), uDai: new Float32Array(HP.dai.flat()) };
  function canh(v, b, M, mat, hatN, tinh) {
    const q = { ...chung(), uM: M, uEye: mat, uHat: hatN, uPx: b.h / (2 * Math.tan(v.goc / 2)), uHV: H.HV, uTinh: tinh, uAn: an }; const ve = (p, va, n, k = gl.TRIANGLES, d = 0) => { gl.useProgram(p.p); dat(p, q); gl.bindVertexArray(va); gl.drawArrays(k, d, n); };
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.BLEND); gio_('tuong', () => { gl.useProgram(CT.T.p); dat(CT.T, q); gl.bindVertexArray(vTuong); gl.drawElements(gl.TRIANGLES, nTuong, gl.UNSIGNED_INT, 0); }); if (b.ms) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gio_('cua', () => { gl.bindVertexArray(vCua); gl.drawArrays(gl.TRIANGLES, 0, nCua); }); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gio_('nho', () => ve(CT.N, vNho, nNho)); ve(CT.D, vDen, nDen); gl.useProgram(CT.P.p); dat(CT.P, { uVl: Vl, uVa: Va, uVb: Vb, ...LOP }); gio_('pho', () => ve(CT.P, vPho, nPho - nDat, gl.TRIANGLES, nDat));
    gl.useProgram(CT.G.p); dat(CT.G, { uVl: Vl, uBr: HP.bong, uDR: [H.GX[0], H.GY[0], H.GX[1] - H.GX[0], H.GY[1] - H.GY[0]] }); gio_('dat', () => ve(CT.G, vPho, nDat)); gio_('cay', () => { for (const [c, ten] of [[CT.C, 'canh'], [CT.LA, 'la']]) { gl.useProgram(c.p); dat(c, q); if (ten === 'la' && b.ms) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); for (const k of VC) if (k[ten]) { dat(c, { uCh0: k.k.hop[0], uCh1: k.k.hop[1] }); gl.bindVertexArray(k[ten]); gl.drawElementsInstanced(gl.TRIANGLES, ten === 'la' ? k.k.nc * 6 : k.k.ni, gl.UNSIGNED_INT, ten === 'la' ? 0 : k.k.i0 * 4, k.n); } } }); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.depthFunc(gl.LEQUAL); gl.useProgram(CT.TR.p); dat(CT.TR, q); dat(CT.TR, { uInv: nghich(M), uGio: troiGio }); gio_('troi', () => { gl.bindVertexArray(vQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); ve(CT.KI, vKinh, nKinh); gl.depthMask(true); gl.disable(gl.BLEND);
  }
  // ---- asking the picture: what is under a pixel, how much room there is around a point
  let oDo = null; const CO_DO = 24;
  function doSau(viec, w, h, coDen) { if (!oDo) { const t = gl.createTexture(); gan('a', t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, CO_DO * 6, CO_DO); tham(gl.TEXTURE_2D, NE, NE, CE, CE); gan('a', null); const z = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, CO_DO * 6, CO_DO); oDo = khung(t, z); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, oDo); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(CT.DO.p);
    for (const [x, M, mat] of viec) { gl.viewport(x, 0, w, h); dat(CT.DO, { uM: M, uEye: mat }); gl.bindVertexArray(vTuong); gl.drawElements(gl.TRIANGLES, nTuong, gl.UNSIGNED_INT, 0); gl.bindVertexArray(vCua); gl.drawArrays(gl.TRIANGLES, 0, nCua); if (coDen) { gl.bindVertexArray(vNho); gl.drawArrays(gl.TRIANGLES, 0, nNho); gl.bindVertexArray(vDen); gl.drawArrays(gl.TRIANGLES, 0, nDen); } }
    const n = viec.length * w, o = new Uint8Array(n * h * 4); gl.readPixels(0, 0, n, h, gl.RGBA, gl.UNSIGNED_BYTE, o); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 1); const d = new Float32Array(n * h); for (let i = 0; i < d.length; i++) d[i] = o[i * 4 + 3] ? (o[i * 4] / 255 + o[i * 4 + 1] / 65025 + o[i * 4 + 2] / 16581375) * 800 : 1e9; return d; }
  /** distance from the eye to what is seen at x, y (px of a w x h picture), 1e9 = nothing */
  function sau(v, x, y, w, h) { const M = maTran(v, w, h), q = M.slice(), nx = x / w * 2 - 1, ny = 1 - y / h * 2; for (let j = 0; j < 16; j += 4) { q[j] = w * (M[j] - nx * M[j + 3]); q[j + 1] = h * (M[j + 1] - ny * M[j + 3]); } return doSau([[0, q, v.mat]], 1, 1, true)[0]; }
  /** free distance around a point: six small pictures once, then f(direction) is a lookup (the nearest of the pixels around it). Lamps, leaves and railings do not count */
  function quanh(O) {
    const TR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], n = .01, F = 90, BO = TR.map(f => { const u0 = Math.abs(f[2]) > .5 ? [0, 1, 0] : [0, 0, 1], r = chuan(cross(f, u0)), u = cross(r, f); return { f, r, u }; }), d = doSau(BO.map(({ f, r, u }, i) => { const V = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -(r[0] * O[0] + r[1] * O[1] + r[2] * O[2]), -(u[0] * O[0] + u[1] * O[1] + u[2] * O[2]), f[0] * O[0] + f[1] * O[1] + f[2] * O[2], 1]; return [i * CO_DO, nhan([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -(F + n) / (F - n), -1, 0, 0, -2 * F * n / (F - n), 0], V), O]; }), CO_DO, CO_DO, false), ch = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    return q => { let k = 0, m = -1; BO.forEach(({ f }, i) => { const z = ch(f, q); if (z > m) { m = z; k = i; } }); const { r, u } = BO[k], X = (ch(r, q) / m * .5 + .5) * CO_DO - .5, Y = (ch(u, q) / m * .5 + .5) * CO_DO - .5; let s = 1e9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const x = Math.round(X) + i, y = Math.round(Y) + j; if (x >= 0 && y >= 0 && x < CO_DO && y < CO_DO) s = Math.min(s, d[y * CO_DO * 6 + k * CO_DO + x]); } return s; };
  }
  function mot(v, b, i, phan = -1, n = 1) { // sample i of a picture into b.tM; in small pieces: phan 1..n = strips
    const jx = b.ms ? 0 : halton(i + 1, 2) - .5, jy = b.ms ? 0 : halton(i + 1, 3) - .5, hn = i * .61803399 % 1, M = maTran(v, b.w, b.h, jx, jy);
    for (const [n, t] of [['uL', tL], ['uDat', tD], ['uBien', tBien], ['uTroi', tTroi], ['uNhieu', tNhieu], ['uMau', tMau], ['uLd', tLd], ['uLa', tLa], ['uBong', tBong], ['uMay', tMay]]) gan(n, t); gan('uPhong', tPhong, gl.TEXTURE_2D_ARRAY); gan('uMat', tMat, gl.TEXTURE_2D_ARRAY); gan('uGa', tGa, gl.TEXTURE_2D_ARRAY); gan('uCot', tCot, gl.TEXTURE_3D); gan('a', null); gan('b', null); gl.clearColor(0, 0, 0, 1);
    if (phan > 0) { const y = Math.round(b.h * (phan - 1) / n); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, y, b.w, Math.round(b.h * phan / n) - y); } gl.bindFramebuffer(gl.FRAMEBUFFER, b.fV); gl.viewport(0, 0, b.w, b.h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); canh(v, b, M, v.mat, hn, b.ms ? 0 : 1); gl.disable(gl.SCISSOR_TEST);
    if (b.ms) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, b.fV); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b.fM); gio_('blit', () => gl.blitFramebuffer(0, 0, b.w, b.h, 0, 0, b.w, b.h, gl.COLOR_BUFFER_BIT, gl.NEAREST)); if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); }
  }
  function cong(b, i) { b.n = i + 1; gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, b.fA); gl.viewport(0, 0, b.w, b.h); if (!i) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gan('a', b.tM); gl.useProgram(CT.ACC.p); gl.bindVertexArray(vQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); }
  function trinh(b, dich, W, H_, nguon, so = b.ms ? 1 : b.n || 1) { // glow, tone, to screen or target; dich false: stop before the tone, the glow is then in b.kim[0].f2
    const ve = (p, f, w, h, o) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.useProgram(p.p); if (o) dat(p, o); gio_('hau', () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)); }; gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(vQ); gan('b', null); gan('a', nguon || (b.ms ? b.tM : b.tA)); ve(CT.RES, b.fR, b.w, b.h, { uSo: so }); let s = b.tR, sw = b.w, sh = b.h; for (const k of b.kim) { gan('a', s); ve(CT.DN, k.f, k.w, k.h, { px: [1 / sw, 1 / sh] }); s = k.t; sw = k.w; sh = k.h; } let up = b.kim[b.kim.length - 1].t, uk = b.kim[b.kim.length - 1]; for (let i = b.kim.length - 2; i >= 0; i--) { const k = b.kim[i]; gan('a', k.t); gan('b', up); ve(CT.UP, k.f2, k.w, k.h, { px: [1 / uk.w, 1 / uk.h], k: .85 }); up = k.t2; uk = k; } if (dich === false) { gan('a', null); gan('b', null); return; } gan('a', b.tR); gan('b', up); ve(CT.TO, dich, W, H_, { uBloom: .045 / 4, uVig: .28, uDo: kieuXem === 2 ? 1 : 0, uNg: kieuXem === 1 ? NG : [1, 1, 1] }); gan('a', null); gan('b', null);
  }
  function halton(i, b) { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }

  // ---- running
  let coCv = [2, 2], bo = null, boTinh = null, khX = 0, khY = 0, tyLe = 1, ban = true, lan = 0, luc = 0, v0 = null, dangChup = false, gio = 0, moDau = 0, cham = 12, lienTuc = 0, soMau = 24; const dd = (navigator.maxTouchPoints || 0) > 1 && Math.min(screen.width, screen.height) < 900;
  function doiCo() { // sizes: light one while moving, full one when still
    const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, dd ? 2 : 2), W = Math.max(2, Math.round(r.width * dpr)), H_ = Math.max(2, Math.round(r.height * dpr)); if (W < 4 || H_ < 4) return false; coCv = [W, H_]; const mt = Math.min(1, Math.sqrt((dd ? 1.5e6 : 3.9e6) / (W * H_))), mg = Math.min(1, Math.sqrt((dd ? .75e6 : 2.1e6) / (W * H_))) * tyLe, a = [Math.round(W * mg) & ~1, Math.round(H_ * mg) & ~1], c = [Math.round(W * mt) & ~1, Math.round(H_ * mt) & ~1]; if (cv.width !== W || cv.height !== H_) { cv.width = W; cv.height = H_; ban = true; } if (!bo || bo.w !== a[0] || bo.h !== a[1]) { xoaBo(bo); bo = taoBo(a[0], a[1], SM); ban = true; } if (!boTinh || boTinh.w !== c[0] || boTinh.h !== c[1]) { huyViec(); xoaBo(boTinh); boTinh = taoBo(c[0], c[1], 0); ban = true; } soMau = dd ? 14 : 24; return true;
  }
  function khung1(t) { // called every animation frame
    if (dangChup || gl.isContextLost()) return; if (api.truocKhung) api.truocKhung(t); if (!bo && !doiCo()) return; if (!v0) return; let dong = false; const e = anHien(v0), dtt = t - (moDau = moDau || t) < 2500 ? 9 : Math.min(60, t - gio) / 220; gio = t; /* nothing fades while the page opens */ for (let i = 0; i < cayA.length; i++) { const d = e.T[i] - cayA[i]; if (d) { cayA[i] = Math.abs(d) < dtt ? e.T[i] : cayA[i] + Math.sign(d) * dtt; dong = true; } } for (let i = 1; i < 40; i++) { const d = e.G[i] - an[i]; if (d) { an[i] = Math.abs(d) < dtt ? e.G[i] : an[i] + Math.sign(d) * dtt; dong = true; } } { const d = (hienPho ? 0 : 1) - tron; if (d) { tron = Math.abs(d) < dtt * .7 ? 1 - +hienPho : tron + Math.sign(d) * dtt * .7; ban = true; } }
    if (dong) { gl.bindBuffer(gl.ARRAY_BUFFER, bCayA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, cayA); ban = true; }
    if (banMau) { tinhDen(); ban = true; }
    if (P && chayPhim(t)) return;
    if (ban) { huyViec(); ban = false; lan = 0; lang = false; if (banMau || lech) tinhDen(); mot(v0, bo, 0); trinh(bo, null, cv.width, cv.height); if (luc && t - luc < 200) { cham = cham * .9 + (t - luc) * .1; if (++lienTuc > 30 && cham > 21 && tyLe > .5) { lienTuc = 0; tyLe = Math.max(.5, tyLe * (cham > 32 ? .74 : .86)); cham = 12; doiCo(); } } else { lienTuc = 0; cham = 12; } luc = t; return; }
    if (lan < soMau && t - luc > 110) { if (!viecM) viecM = tinhAnh(); if (!henB) bom(); } else if (lan >= soMau && !viecM && !P && !document.hidden && t - luc > (dd ? 2000 : 1200) && nenThieu()) { viecM = nenAnh(); if (!henB) bom(); }
  }
  // ---- background work for the graphics chip, in portions of about 13 ms measured on the chip itself, so the page never waits. A generator gives back which part of one full sample it has just asked for
  let viecM = null, rao = null, raoT = 0, raoC = 0, henB = 0, msMau = 10; const huyViec = () => { viecM = null; if (rao) gl.deleteSync(rao); rao = null; }, manh = () => msMau > 18 ? 3 : 0;
  function bom() {
    henB = 0; if (!viecM || dangChup || gl.isContextLost()) return; if (rao) { if (gl.clientWaitSync(rao, 0, 0) === gl.TIMEOUT_EXPIRED) { henB = setTimeout(bom, 2); return; } gl.deleteSync(rao); rao = null; if (raoC > .05) msMau = msMau * .5 + (performance.now() - raoT) / raoC * .5; } if (P && P.dong && P.co <= P.lop.length) return;
    raoC = 0; while (raoC * msMau < 13) { const r = viecM.next(); if (r.done) { viecM = null; break; } raoC += r.value; } rao = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); raoT = performance.now(); gl.flush(); henB = setTimeout(bom, 2);
  }
  function* mauAnh(b, i) { const n = manh(); if (!n) { mot(v0, b, i); yield 1; } else for (let j = 1; j <= n; j++) { mot(v0, b, i, j, n); yield 1 / n; } cong(b, i); }
  function* tinhAnh() { while (lan < soMau) { yield* mauAnh(boTinh, lan); lan++; if (!lang && (lan === 5 || lan === 10) || lan === soMau) trinh(boTinh, null, cv.width, cv.height); } }

  // ---- moving scenes: light adds up, so all pictures that a scene needs are made once in full quality; after that a frame is only their mix, which any graphics chip does 60 times a second
  // street life (xe.js): models come after the first picture, so the page opens as fast as before
  const sauTrong = tex('uSau', 1, 1, gl.DEPTH_COMPONENT24, gl.NEAREST, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); tex('xe', 1, 1, gl.RGBA16F);
  const XE = DA.xe ? taoXe({ gl, DA, DAU, CHUNG, chuongtrinh, xong, dat, gan, O, vao, dem, tex, rb, khung, SM, maTran, tham, aniso, sauTrong, canh: (...a) => { canh(...a); }, nenDung: () => ({ ...chung(), uDR: [H.GX[0], H.GY[0], H.GX[1] - H.GX[0], H.GY[1] - H.GY[0]] }) }) : null; let xeHen = null;
  const goiXe = () => xeHen || (xeHen = XE ? (async () => { try { const [a, b, c] = await Promise.all(['nguoixe.png', 'nguoixe.webp', 'nguoixe_mr.webp'].map(async n => { const r = await goc(n); if (!r.ok) throw new Error(n + ' ' + r.status); return r.arrayBuffer(); })); const [p, m, k] = await Promise.all([docPng(a), anh(b), anh(c)]), { h: H, S } = moGoi(p.d); await XE.nhan({ H, S, mau: m, bong: k }); } catch (e) { console.warn('street life', e); } })() : Promise.resolve());
  // the layer of cars adapts to the chip: steps of size (px) and edge smoothing, one step down when the film falls under 57 pictures a second for a while. Remembered while the page is open
  // [pixels, edge smoothing, sharpness of the whole picture while it moves, a new street picture every n-th frame (0 = no cars and people)]: so the light of the house runs smoothly on an office laptop and an old phone too
  const NET_XE = [...(dd ? [[.5e6, 4, 1, 1], [.32e6, 4, 1, 1], [.2e6, 0, 1, 1]] : [[1.5e6, 4, 1, 1], [.7e6, 4, 1, 1], [.3e6, 0, 1, 1]]), [dd ? .2e6 : .3e6, 0, .72, 1], [dd ? .15e6 : .2e6, 0, .72, 2], [.1e6, 0, .72, 0], [.1e6, 0, .5, 0]]; let netXe = 0, chamXe = 0, demXe = 0; const daiXe = () => XE.dai(P.v, P.kt[0], P.kt[1], NET_XE[netXe][0], Math.min(SM, NET_XE[netXe][1]));
  const doXe = dt => { if (P.tienDo < 1 || P.co <= P.lop.length || NET_XE[netXe][3] && (!P.x || XE.hien < .99) || netXe >= NET_XE.length - 1) { demXe = chamXe = 0; return; } chamXe += dt; if (++demXe < 45) return; const tb = chamXe / demXe; if (tb > 17.6) { netXe = Math.min(NET_XE.length - 1, netXe + (tb > 40 ? 3 : tb > 26 ? 2 : 1)); datNet(); } demXe = chamXe = 0; };
  const datNet = () => { if (P && P.x) { P.x.xoa(); P.x = null; } if (P) P.vtXe = null; const f = NET_XE[netXe][2], w = Math.round(coCv[0] * f), h = Math.round(coCv[1] * f); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; if (P) P.cu = ''; } };
  let P = null, lang = false; const boPhim = () => { if (!P) return; huyViec(); if (P.x) P.x.xoa(); P.x = null; if (P.gio !== undefined) troiGio = P.gio; if (XE) XE.hien = 0; if (P.bo) xoaBo(P.bo); for (const k of ['tA', 'tB']) if (P[k]) gl.deleteTexture(P[k]); if (P.f) gl.deleteFramebuffer(P.f); P.bo = P.tA = P.tB = P.f = P.cu = null; P.co = P.tienDo = 0; P.dong = false; };
  // light adds up and every colour is made of red, green and blue: one picture without facade light and one per floor in the standard setting are enough for every colour of every scene from this camera. They are made while nobody touches the page, so a scene starts at once
  let NEN = null; const khoaNen = () => JSON.stringify([v0, coCv, hienPho, hienCay, kieuXem]), coNen = () => !!(api.nen && api.nen.vung.length < 10 && !api.nen.gan()), nenThieu = () => !coNen() || hong > 1 ? 0 : NEN && NEN.khoa === khoaNen() ? NEN.n - NEN.co : api.nen.vung.length + 1;
  const coAnh = (n, tong) => { const [W, H_] = coCv, k0 = Math.min(1, Math.sqrt(Math.min(dd ? 1.2e6 : 2.6e6, (dd ? 11e6 : 30e6) / tong) / (W * H_))); return [Math.round(W * k0) & ~1, Math.round(H_ * k0) & ~1]; }, soAnh = () => msMau > 18 ? 10 : msMau > 8 ? 16 : soMau;
  const mang = (k, w, h, n) => { const t = gl.createTexture(); gan(k, t, gl.TEXTURE_2D_ARRAY); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA16F, w, h, n); tham(gl.TEXTURE_2D_ARRAY, LI, LI, CE, CE); return t; };
  const catVao = (T, b, k, nguon, so) => { const q = b.kim[0]; trinh(b, false, 0, 0, nguon, so); for (const [f, t, w1, h1] of [[b.fR, T.tA, b.w, b.h], [q.f2, T.tB, q.w, q.h]]) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.f); gl.framebufferTextureLayer(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, k); gl.blitFramebuffer(0, 0, w1, h1, 0, 0, w1, h1, gl.COLOR_BUFFER_BIT, gl.NEAREST); } };
  function* nenAnh(tien = () => {}) {
    const Q = api.nen, n = Q.vung.length + 1, khoa = khoaNen(), [w, h] = coAnh(n, n), b = taoBo(w, h, 0), q = b.kim[0]; try {
      if (!NEN || NEN.khoa !== khoa) { if (NEN) { gl.deleteTexture(NEN.tA); gl.deleteTexture(NEN.tB); gl.deleteFramebuffer(NEN.f); } NEN = { khoa, n, co: 0, tA: mang('a3', w, h, n), tB: mang('b3', q.w, q.h, n), f: gl.createFramebuffer() }; yield .2; }
      const trong = new Set(Q.vung.flat()); while (NEN.co < n) { const M = mau.slice(), K = new Float32Array(kenh.length), sang = NEN.co ? new Set(Q.vung[NEN.co - 1]) : null; for (let i = 0; i < Q.goc.length / 3; i++) { const on = !trong.has(i) || sang && sang.has(i); for (let c = 0; c < 3; c++) M[i * 3 + c] = on ? Q.goc[i * 3 + c] * WB[c] : 0; if (on) for (let c = 0; c < 4; c++) K[i * 4 + c] = Q.goc.kenh[i * 4 + c]; }
        tinhDen(M, K); yield .3; const so = soAnh(); for (let i = 0; i < so; i++) { yield* mauAnh(b, i); tien(1 / so); } catVao(NEN, b, NEN.co, null, undefined); NEN.co++; yield .3; }
    } finally { xoaBo(b); } tinhDen(); }
  /** how the light a of all lamps is made from the pictures of nenAnh: three weights per picture; null = it cannot be, some lamp of a floor differs from the others */
  function tach(a) {
    const Q = api.nen, g = Q.goc, W = new Float32Array(30), trong = new Set(Q.vung.flat()); W.fill(1, 0, 3); for (let i = 0; i < g.length; i++) if (!trong.has(Math.floor(i / 3)) && Math.abs(a[i] - g[i]) > .004 * Math.max(...g.subarray(i - i % 3, i - i % 3 + 3), .01)) return null;
    for (let z = 0; z < Q.vung.length; z++) for (let c = 0; c < 3; c++) { const ds = Q.vung[z], m = ds.reduce((x, i) => g[i * 3 + c] > g[x * 3 + c] ? i : x), t = g[m * 3 + c] > 1e-6 ? a[m * 3 + c] / g[m * 3 + c] : 0, lon = Math.max(...ds.map(i => Math.max(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]))); if (ds.some(i => Math.abs(a[i * 3 + c] - t * g[i * 3 + c]) > .012 * lon + 1e-6)) return null; W[z * 3 + 3 + c] = t; W[c] -= t; }
    return W;
  }
  function* nuong() {
    const n = P.lop.length + 1, [w, h] = coAnh(n, n), b = P.bo = taoBo(w, h, 0), q = b.kim[0]; P.tA = mang('a3', w, h, n); P.tB = mang('b3', q.w, q.h, n); P.f = gl.createFramebuffer(); yield .2; const cat = (k, nguon, so) => { catVao(P, b, k, nguon, so); P.co = k + 1; };
    const gop = (k, G) => { gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(CT.GOP.p); dat(CT.GOP, { uGw: G, uPn: NEN.n }); gl.bindVertexArray(vQ); gl.bindFramebuffer(gl.FRAMEBUFFER, P.f); for (const [t, d, w1, h1] of [[NEN.tA, P.tA, w, h], [NEN.tB, P.tB, q.w, q.h]]) { gan('a3', t, gl.TEXTURE_2D_ARRAY); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, d, 0, k); gl.viewport(0, 0, w1, h1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } P.co = k + 1; };
    P.v = v0; P.inv = nghich(maTran(v0, w, h)); P.kt = [w, h]; P.gio0 = P.gio = troiGio; if (P.w0) gop(0, P.w0); else cat(0, boTinh.tA, boTinh.n); if (XE && XE.san && hienPho) P.x = daiXe(); tron_([1]); yield .3;
    // 0: the same light as now, the picture is there already. Weights: mixed from the floors. null: made on its own
    const nay = a => a.every((v, i) => Math.abs(v * WB[i % 3] - mau[i]) < 1e-4) && (!a.kenh || a.kenh.every((v, i) => Math.abs(v - kenh[i]) < 1e-3)), Z = P.lop.map(a => nay(a) ? 0 : coNen() ? tach(a) : null), can = Z.filter(z => z).length, thieu = nenThieu(), pha = can > 0 && thieu <= can, tong = Math.max(1, Z.filter(z => z === null || z && !pha).length + (pha ? thieu : 0)); let xong_ = 0; const tien = d => { xong_ += d; P.tienDo = Math.min(.99, xong_ / tong); };
    for (let k = 0; k < P.lop.length; k++) { const z = Z[k], a = P.lop[k]; if (z === 0) { if (P.w0) gop(k + 1, P.w0); else cat(k + 1, boTinh.tA, boTinh.n); yield .2; continue; } if (z && pha) { if (nenThieu()) yield* nenAnh(tien); gop(k + 1, z); yield .2; continue; } const M = mau.slice(), so = soAnh(); for (let i = 0; i < a.length; i++) M[i] = a[i] * WB[i % 3]; tinhDen(M, a.kenh || kenh); yield .3; for (let i = 0; i < so; i++) { yield* mauAnh(b, i); tien(1 / so); } cat(k + 1); yield .3; }
    if (lech) tinhDen(); P.tienDo = 1;
    xoaBo(b); P.bo = null; P.am = 1; // touch every picture once while the colour still stands: the first use of a picture can take the driver a quarter of a second
  }
  function chayPhim(t) { // true: this frame is done
    const dt = Math.min(100, t - P.t), toc = P.toc ? P.toc() : 1, coDoi = hienPho && kieuXem !== 2 && P.tienDo >= 1; /* street life starts when all pictures are there: until then the whole chip works on them */ P.t = t; if (XE) XE.di(dt / 1000, toc, coDoi && (P.tt === 'chay' || P.tt === 'nuong')); if (P.gio !== undefined && P.tt !== 'cho' && coDoi) P.gio += dt / 1000 * toc; P.tocNay = toc; if (XE && P.tt === 'chay') doXe(dt); if (P.tt !== 'cho' && (ban || banMau)) { if (P.tt === 'chay') P.tam(); boPhim(); P.tt = 'cho'; banMau = true; if (cv.width !== coCv[0]) doiCo(); return false; } // somebody turned the building: show it live, then make the pictures again
    if (hong > 1) { if (ban) { ban = false; doiCo(); P.cu = ''; } if (viecM) huyViec(); P.tt = 'chay'; P.tienDo = 1; const w = P.khung(dt / 1000, true).join(); if (w === P.cu && !ban) return true; P.cu = w; ban = false; veThang(); return true; } // the direct way: every frame drawn with the lamps of that moment
    if (P.tt === 'cho') { if (ban || banMau) return false; P.w0 = null; if (lan < soMau && !(coNen() && !nenThieu() && (P.w0 = tach(mau.subarray(0, api.nen.goc.length).map((v, i) => v / WB[i % 3]))))) return false; huyViec(); P.tt = 'nuong'; viecM = nuong(); }
    if (P.tt === 'nuong' && P.co >= (P.som() ? 2 : P.lop.length + 1)) { P.tt = 'chay'; if (P.co > P.lop.length) P.tienDo = 1; if (netXe) datNet(); } if (P.tt === 'chay') P.dong = tron_(P.w = P.khung(dt / 1000, P.co > P.lop.length)); else if (P.tt === 'nuong' && P.co && XE && XE.san) tron_([1]); if (viecM && !henB && (!P.dong || P.co > P.lop.length)) bom(); if (P.tt === 'chay' && P.tienDo >= 1 && !viecM) { P.soiT = (P.soiT || 0) + dt; if (P.soiT > [50, 2500, 12000, 30000, 1e9][P.soiN || 0]) { P.soiN = (P.soiN || 0) + 1; if (dd || P.soiN < 2) soi(); } } return true;
  }
  function tron_(w) { // one frame of a moving scene
    const K = [], cham = P.am ? Array.from({ length: 4 }, (_, j) => P.am + j).filter(i => i < w.length) : []; if (P.am) { P.am += 4; P.cu = ''; if (P.am >= w.length) P.am = 0; } for (let i = 0; i < w.length; i++) if (Math.abs(w[i]) > 1e-5) K.push(i); const ma = K.map(i => i + ':' + w[i]).join(), doi = ma !== P.cu, song = !hong && hienPho && kieuXem !== 2 && P.kt && P.tienDo >= 1; if (!doi && !song) return false; P.cu = ma; const pw = new Float32Array(8), pl = new Float32Array(8); for (const i of cham) if (!K.includes(i)) K.push(i); K.slice(0, 8).forEach((i, j) => { pw[j] = w[i]; pl[j] = i; });
    gan('a3', P.tA, gl.TEXTURE_2D_ARRAY); gan('b3', P.tB, gl.TEXTURE_2D_ARRAY); let vt = { uXo: [1, 1, 0, 0], uXr: [2, 2, -1, -1] }; const n8 = Math.min(8, K.length);
    const nhip = NET_XE[netXe][3]; if (XE && XE.san && song && nhip) { for (const [n, t] of [['uTroi', tTroi], ['uNhieu', tNhieu], ['uDat', tD]]) gan(n, t); gan('uCot', tCot, gl.TEXTURE_3D); if (!P.x) { P.x = daiXe(); gan('uTroi', tTroi); } P.nhip = (P.nhip || 0) + 1; if (P.vtXe && P.nhip % nhip) vt = P.vtXe; else vt = P.vtXe = XE.khung(P.x, P.tocNay || 1, XE.hien * (1 - tron), { uPw: pw, uPl: pl, uPn: n8 }); } gan('uMay', tMay);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(CT.PH.p); dat(CT.PH, { ...vt, uInv: P.inv, uGi: [P.gio0, P.gio, song ? (SKY.length ? SKY[0] : SKY) * (1 - tron) : 0], uPw: pw, uPl: pl, uPn: Math.min(8, K.length), uBloom: .045 / 4, uVig: .28, uDo: kieuXem === 2 ? 1 : 0, uNg: kieuXem === 1 ? NG : [1, 1, 1] }); gl.bindVertexArray(vQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return doi;
  }
  // ---- does the moving picture show what it should? Some phone chips draw the prepared pictures or the street wrong (a black building). The same moment is drawn the direct way, as when somebody drags a colour, and both are compared on the house. Wrong: first the street goes, then the prepared pictures (hong 1, 2)
  const KHOA_H = 'fs-ve-1'; let hong = 0; try { hong = +localStorage.getItem(KHOA_H) || 0; } catch (e) { /* private window */ } const nhat = [], doSang = () => { const M = maTran(v0, 100, 100), B = DA.khung && DA.khung.hop || [], h = B.length && [0, 1, 2].map(i => [Math.min(...B.map(q => q[i][0])), Math.max(...B.map(q => q[i][1]))]); let x0 = .3, x1 = .7, y0 = .45, y1 = .75; if (h) { let a = 9, b = -9, c = 9, d = -9; for (const x of h[0]) for (const y of h[1]) for (const z of h[2]) { const q = M[3] * x + M[7] * y + M[11] * z + M[15]; if (q < 1) continue; const u = (M[0] * x + M[4] * y + M[8] * z + M[12]) / q * .5 + .5, v = (M[1] * x + M[5] * y + M[9] * z + M[13]) / q * .5 + .5; a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); d = Math.max(d, v); } if (b > a) { x0 = a; x1 = b; y0 = c; y1 = d; } } const k = v => Math.min(.98, Math.max(.02, v)), X = k(x0), Y = k(y0), W = Math.max(2, Math.floor((k(x1) - X) * cv.width)), n = 16, d = new Uint8Array(W * 4), hang = []; gl.bindFramebuffer(gl.FRAMEBUFFER, null); for (let i = 0; i < n; i++) { gl.readPixels(Math.floor(X * cv.width), Math.floor((Y + (k(y1) - Y) * (i + .5) / n) * cv.height), W, 1, gl.RGBA, gl.UNSIGNED_BYTE, d); let s = 0; for (let j = 0; j < d.length; j += 4) s += d[j] + d[j + 1] + d[j + 2]; hang.push(s / (W * 3)); } return hang; };
  const veThang = () => { const a = P.den(); for (let i = 0; i < a.length / 3; i++) api.mau(i, a.subarray(i * 3, i * 3 + 3), a.kenh.subarray(i * 4, i * 4 + 4)); tinhDen(); mot(v0, bo, 0); trinh(bo, null, cv.width, cv.height); };
  function soi() { const w = P.w || [1], ve = () => { P.cu = ''; tron_(w); }; ve(); const a = doSang(); veThang(); const b = doSang(), tb = q => q.slice(6).reduce((x, y) => x + y, 0) / 10, /* the upper half should be the same; lower down a car may stand in front, but it never darkens whole rows */ sai = Math.abs(tb(a) - tb(b)) > Math.max(4, tb(b) * .25) || a.filter((v, i) => b[i] > 6 && v < b[i] * .4).length > 1 || a.filter((v, i) => v > b[i] * 2.5 + 20).length > 1; nhat.push([hong, Math.round(tb(a)), Math.round(tb(b))]); if (!sai) { ve(); return true; } hong++; try { localStorage.setItem(KHOA_H, hong); } catch (e) { /* private window */ } if (hong < 2) return soi(); P.thang = true; P.cu = ''; return false; }
  const lap_ = t => { khung1(t); requestAnimationFrame(lap_); }; Promise.resolve().then(() => requestAnimationFrame(lap_));
  const api = {
    /** for the pictures made in advance: goc = light of all lamps in the standard setting, vung = the lamps of each floor, gan() = the eye is close to a lamp */ nen: null, get nenCo() { return coNen() && !nenThieu(); },
    H, DEN, gl, sau, quanh, soLed, xe: XE, goiXe, get netXe() { return netXe; }, set netXe(v) { netXe = v; datNet(); }, get soi() { return { hong, nhat }; }, set hong(v) { hong = v; }, thongTin: { ms: SM, dd, may: (() => { const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; })() }, get tyLe() { return tyLe; }, get dangTinh() { return lan >= soMau; }, get lan() { return lan; },
    mau: (i, rgb, k) => { if (k) for (let j = 0; j < 4; j++) kenh[i * 4 + j] = k[j] || 0; mau[i * 3] = rgb[0] * WB[0]; mau[i * 3 + 1] = rgb[1] * WB[1]; mau[i * 3 + 2] = rgb[2] * WB[2]; banMau = true; }, 
    /** starts a moving scene: lop = light of all lamps for each picture, khung(seconds, all pictures ready) = parts of the mix (0 = the picture now on the screen), som() = the first two pictures are enough to begin, tam() = give the lamps of this moment through mau() */ chieu: q => { goiXe(); boPhim(); P = { ...q, tt: 'cho', t: performance.now(), tienDo: 0, co: 0 }; },
    /** ends it; the lamps were set through mau() before. The last frame stays until the still picture is ready */ thoi: () => { if (!P) return; const c = P.tt !== 'cho'; boPhim(); huyViec(); P = null; if (cv.width !== coCv[0]) doiCo(); if (c && !ban) { tinhDen(); lan = 0; luc = -1e9; lang = true; } }, get phim() { return P && { tt: P.tt, tienDo: P.tienDo }; },
    nhin: v => { v0 = v; ban = true; }, cay: b => { hienCay = b; ban = true; }, /** street, trees and neighbours in the picture or not; the light on the house stays the same */ canhQuan: b => { hienPho = b; ban = true; }, get coCanhQuan() { return hienPho; }, veLai: () => { ban = true; }, /** 0 photo, 1 eye adapted to the warm street (colours look paler; not offered on the page), 2 lux on the walls */ xem: (k, ng) => { kieuXem = k; if (ng) NG = ng; ban = true; }, get kieuXem() { return kieuXem; }, doiCo, maTran, truocKhung: null, get matNguCanh() { return gl.isContextLost(); },
    async chup(v, w, h, n = 16) { // still picture for the PDF
      dangChup = true; huyViec(); try { if (P && P.tt !== 'cho') { if (P.tt === 'chay') P.tam(); banMau = true; } if (banMau || lech) tinhDen(); const a0 = an.slice(), c0 = cayA.slice(), e = anHien(v); an.set(e.G); cayA.set(e.T); gl.bindBuffer(gl.ARRAY_BUFFER, bCayA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, cayA); const b = taoBo(w & ~1, h & ~1, 0); for (let i = 0; i < n; i++) { mot(v, b, i); cong(b, i); if (i % 3 === 2) { gl.flush(); await new Promise(r => setTimeout(r, 0)); } } const t = tex('b', b.w, b.h, gl.RGBA8), f = khung(t); trinh(b, f, b.w, b.h); const d = new Uint8Array(b.w * b.h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.readPixels(0, 0, b.w, b.h, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.deleteFramebuffer(f); gl.deleteTexture(t); xoaBo(b); an.set(a0); cayA.set(c0); gl.bindBuffer(gl.ARRAY_BUFFER, bCayA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, cayA); const c = document.createElement('canvas'); c.width = b.w; c.height = b.h; const g = c.getContext('2d'), m = g.createImageData(b.w, b.h); for (let y = 0; y < b.h; y++) m.data.set(d.subarray((b.h - 1 - y) * b.w * 4, (b.h - y) * b.w * 4), y * b.w * 4); for (let i = 3; i < m.data.length; i += 4) m.data[i] = 255; g.putImageData(m, 0, 0); return c; } finally { dangChup = false; ban = true; }
    }
  };
  return api;
}
