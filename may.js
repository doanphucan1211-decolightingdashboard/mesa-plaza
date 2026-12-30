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
  const b = u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.length), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)).trim()), S = {}, K = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array, f4: Float32Array };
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
uniform vec3 uEye;uniform float uE;uniform float uPx;uniform float uCat;uniform float uHat;uniform float uSky;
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
// a lit room behind the pane: picture card at the back, ceiling with small downlights, floor, side walls
vec3 room(vec3 P,vec3 n,vec3 V){
 vec3 t=normalize(vec3(-n.y,n.x,0.)),D=-V;float a=dot(P,t),z=P.z,dz=D.z,da=dot(D,t),dn=max(-dot(D,n),.02);int j=0;for(int i=1;i<uNT;i++)if(z>=uT0[i-1].x)j=i;
 int h=abs(n.x)>abs(n.y)?(n.x>0.?0:2):(n.y>0.?1:3);float z0=uT0[j].y,z1=uT0[j].z,w=uT0[j].w,o=uT1[j][h],dp=uT2[j].x,Lm=uT2[j].w,s=uTs[h];int k0=int(uT2[j].y+.5);
 float u0=(a*s-o)/w+.5,dx=da*s,tb=dp/dn,tz=dz>0.?(z1-z)/max(dz,1e-4):(z-z0)/max(-dz,1e-4),T=min(tb,tz),X=u0*w+dx*T,Z=z+dz*T,Q=dn*T,id=floor(X/w),x=fract(X/w)*w,ed=min(x,w-x);int tex=k0+int(mod(id+uT3[j].x+30.,uT2[j].z));vec3 c;
 float fx=x/w;if(s<0.)fx=1.-fx;vec3 wt=vec3(.50,.40,.30);float lod=max(0.,log2(1024./w*(length(uEye-P)+T)/uPx)-.35);
 if(T==tb){float h=(Z-z0)/(z1-z0);c=pt(vec2(fx,1.-h),tex,lod);c=mix(wt*(.42+.75*h*h),c,smoothstep(.26,.285,ed));c*=1.-.35*smoothstep(.40,.285,ed)*step(.28,ed);}
 else if(dz>0.){vec2 r=fract(vec2(X,Q)/1.35)-.5;float sm=clamp(uPx/(length(uEye-P)+T)*.055/2.2,0.,1.);float dl=mix(.0055,smoothstep(.060,.034,length(r*1.35)),sm);vec3 b=pt(vec2(fx,.03),tex,4.);c=mix(vec3(.95,.80,.62)*.55,b,.30)*(.75+.35*Q/dp)+dl*vec3(9.,7.4,5.2);}
 else{vec3 b=pt(vec2(fx,.93),tex,4.);c=mix(b,vec3(.40,.34,.27),.35)*.8+.10;}
 c*=mix(.62,1.,smoothstep(0.,1.2,Q));return c*Lm*uT3[j].yzw;}
`;
const VS_T = DAU + `in vec3 p;in vec4 nk;in vec2 uv;uniform mat4 uM;out vec3 P;out vec3 N;out vec2 U;flat out int K;void main(){P=p;N=nk.xyz/127.;K=int(nk.w+.5);U=uv;gl_Position=uM*vec4(p,1.);}`;
const FS_T = DAU + CHUNG + PHONG + `in vec3 P;in vec3 N;in vec2 U;flat in int K;out vec4 o;uniform sampler2D uL;uniform sampler2D uBien;uniform vec4 uVm[32];uniform vec4 uVp[32];
void main(){if(P.z<uCat)discard;vec3 E=texture(uL,U).rgb;float bi=texture(uBien,U).r;vec3 m=uVm[K].rgb;vec4 p=uVp[K];int t=int(uVm[K].w+.5);
 if(t==12){float f=smoothstep(.5-.5*fwidth(bi)-.02,.5+.5*fwidth(bi)+.02,bi);if(f<.02)discard;o=ra(m)*f;return;}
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
void main(){if(P.z<uCat)discard;vec3 V=normalize(uEye-P);vec3 n=normalize(N);if(dot(n,V)<0.)n=-n;vec3 a;float s=0.;
 int t=int(uVm[K].w+.5);a=uVm[K].rgb;if(t==6)s=uVp[K].x;else if(t==7){float l=texture(uNhieu,P.xy*.36+P.z*.21).r*.6+texture(uNhieu,P.yz*.94+P.x*.4).r*.4;a=mix(uVp[K].xyz,a,l*l*1.3);}else if(t==13){o=ra(a*(abs(dot(n,uVp[K].xyz))>.7?1.:.25));return;}
 vec3 r=reflect(-V,n);float F=s*(1.+6.*pow(clamp(1.-dot(n,V),0.,1.),5.));o=uDo>.5?rox(E):ra(a*E*uE+sky(vec3(r.xy,abs(r.z)))*F);}`;
const FS_KINH = DAU + CHUNG + `in vec3 P;in vec3 N;in vec2 U;flat in int K;out vec4 o;void main(){if(P.z<uCat)discard;vec3 V=normalize(uEye-P);vec3 n=normalize(N);if(dot(n,V)<0.)n=-n;float F=.05+.9*pow(clamp(1.-dot(n,V),0.,1.),5.);vec3 r=reflect(-V,n);o=vec4(ra(sky(vec3(r.xy,abs(r.z)))*F*1.6).rgb,F+.10);}`;
// lamp bodies and lenses: brightness of the lens towards the eye from the maker's light distribution
const VS_D = DAU + `in vec3 p;in vec4 nk;in vec2 uv;uniform mat4 uM;out vec3 P;out vec3 N;flat out vec2 U;flat out int K;void main(){P=p;N=nk.xyz/127.;K=int(nk.w+.5);U=uv;gl_Position=uM*vec4(p,1.);}`;
const FS_D = DAU + CHUNG + `in vec3 P;in vec3 N;flat in vec2 U;flat in int K;out vec4 o;uniform sampler2D uMau;uniform sampler2D uLd;uniform float uKi[8];uniform float uNL;
void main(){if(P.z<uCat)discard;vec3 n=normalize(N);if(K==2){float cs=dot(n,normalize(uEye-P));if(cs<=.004){o=ra(vec3(.0025)*uSky);return;}float an=degrees(acos(min(cs,1.)));float I=texture(uLd,vec2((an+.5)/181.,(U.x+.5)/uNL)).r;vec3 c=texelFetch(uMau,ivec2(int(U.y+.5),0),0).rgb*uE*I*uKi[int(U.x+.5)]/max(cs,.02);float mx=max(max(c.r,c.g),max(c.b,1e-6));o=ra(c*min(1.,6./mx));}else o=ra((K==1?vec3(.135,.140,.135):vec3(.05,.05,.052))*(.05+.4*max(n.z,0.))*uSky);}`;
// street
const VS_P = DAU + `in vec3 p;in vec4 nk;in float g;uniform mat4 uM;uniform float uAn[40];out vec3 P;out vec3 N;flat out int K;flat out float A;void main(){P=p;N=nk.xyz/127.;K=int(nk.w+.5);A=uAn[int(g+.5)];gl_Position=A<.004?vec4(2.,2.,2.,1.):uM*vec4(p,1.);}`;
const FS_P = DAU + CHUNG + PHONG + `in vec3 P;in vec3 N;flat in int K;flat in float A;out vec4 o;uniform vec4 uVl[48];uniform vec4 uVa[48];uniform vec4 uVb[48];
void main(){if(P.z<uCat||A<.996&&hat()>=A||uTron>0.&&hat()<uTron)discard;int t=int(uVl[K].w+.5);vec3 a=uVl[K].rgb,n=normalize(N),V=normalize(uEye-P);if(dot(n,V)<0.)n=-n;float dist=length(uEye-P);
 if(t==5){o=ra(a*(n.z<-.5?7.:.02));return;}
 if(t==7){o=ra(room(P+vec3(0.,0.,0.),n,V)*1.1);return;}
 vec2 q=abs(n.z)>.8?P.xy:vec2(abs(n.x)>abs(n.y)?P.y:P.x,P.z);float ns=texture(uNhieu,q*.081).b,n2=texture(uNhieu,q*.61).r;a*=.88+.24*ns+.10*(n2-.5);vec3 em=vec3(0.);
 if(t==6&&abs(n.z)<.5){vec2 b=vec2(q.x/uVa[K].x,(q.y-uVb[K].w)/uVa[K].y),id=floor(b+1e-4),f=fract(b),e=fwidth(b)*.75+1e-4;float w0=uVa[K].z,w1=uVa[K].w,h0=uVb[K].x,h1_=uVb[K].y;float w=smoothstep(w0-e.x,w0+e.x,f.x)*smoothstep(w1+e.x,w1-e.x,f.x)*smoothstep(h0-e.y,h0+e.y,f.y)*smoothstep(h1_+e.y,h1_-e.y,f.y);float sd=float(K)+(abs(n.x)>.5?7.3:0.),r=h1(id*vec2(1.37,2.11)+sd*3.7+.31),r2=h1(id*vec2(2.31,1.17)+sd*1.9+.77),lit=step(1.-uVb[K].z,r);vec3 col=mix(vec3(1.,.72,.44),vec3(.86,.93,1.),step(.62,r2));float cu=.55+.9*texture(uNhieu,q*vec2(.21,.13)+id*.37).b;em=w*lit*col*(.10+.36*r2*r2)*cu*mix(.6,1.15,f.y)*(.75+.5*smoothstep(.1,.5,abs(f.x-.5)));a=mix(a,vec3(.022,.034,.038),w);float F=.04+.7*pow(clamp(1.-dot(n,V),0.,1.),5.);em+=w*(1.-lit)*sky(reflect(-V,n)*vec3(1.,1.,.5)+vec3(0.,0.,.25))*F*1.3;}
 else if(t==8){float f=abs(fract((abs(n.y)>abs(n.x)?q.x:P.y)/.24)-.5);a*=.75+.5*f;}
 vec3 E=vom(n)*(6.6+1.6*exp(-max(P.z,0.)/7.))+cot(P,n,.12);vec3 c=a*E*uE+em*.42;float hz=1.-exp(-dist/520.);c=mix(c,sky(vec3(-V.xy,.05))*.9,hz*.8);o=ra(c);}`;
// ground: pavements, road, markings; light of the lamps + street posts, damp road mirrors the house
const FS_G = DAU + CHUNG + `in vec3 P;in vec3 N;flat in int K;flat in float A;out vec4 o;uniform vec4 uVl[48];uniform sampler2D uDat;uniform vec4 uDR;uniform sampler2D uSoi;uniform vec2 uCo;uniform int uTap;
void main(){int t=int(uVl[K].w+.5);vec3 a=uVl[K].rgb,V=normalize(uEye-P);float dist=length(uEye-P);vec2 q=P.xy,g=(q-uDR.xy)/uDR.zw;vec3 E=texture(uDat,g).rgb;vec2 ov=max(max(-g,g-1.),0.)*uDR.zw;E*=1./pow(1.+length(ov)/22.,2.);vec3 n=vec3(0.,0.,1.);
 float big=texture(uNhieu,q*.0219).b,fine=texture(uNhieu,q*.47).r*.5+texture(uNhieu,q*1.09).r*.5,wet=0.,rough=.1,F0=.04;
 if(t==1||t==2){vec2 s=t==1?vec2(.90,.45):vec2(.4,.2),b=q/s;b.x+=.5*mod(floor(b.y),2.);vec2 f=abs(fract(b)-.5),w=fwidth(b);float fw=clamp(max(w.x,w.y)*1.6,0.,1.);float j=mix(smoothstep(.492,.470,max(f.x,1.-(1.-f.y*2.)*.5*s.y/s.x-.5+.0)),.96,fw);j=mix(1.-smoothstep(.5-.012/s.x-w.x,.5-.004/s.x,f.x)*.45-smoothstep(.5-.012/s.y-w.y,.5-.004/s.y,f.y)*.45,.95,fw);float tl=h1(floor(b)+.17);a*=(.86+.28*tl*(1.-fw*.6))*j*(.82+.36*big)*(.94+.12*fine);wet=.18+.42*smoothstep(.40,.64,big);rough=mix(.22,.12,wet);}
 else if(t==3){a*=(.70+.55*big)*(.80+.40*fine);wet=smoothstep(.34,.66,big);rough=mix(.21,.085,wet);}
 else if(t==4){a*=.60+.55*fine;a*=.8+.3*big;wet=.45;rough=.15;}
 a=mix(a,vec3(.085,.085,.09),uTron);wet=mix(wet,.40,uTron);rough=mix(rough,.13,uTron);E+=(vom(n)*5.2+cot(P,n,0.))*(1.-.80*uTron);
 float cv=max(V.z,.02),F=F0+(1.-F0)*pow(clamp(1.-cv,0.,1.),5.);F*=mix(.62,1.,wet);F=min(F*1.35,.70);float ld=clamp(log2(rough*float(textureSize(uSoi,0).y)*.055*clamp(20./dist,.25,1.3))+.4,0.,5.);vec2 px=gl_FragCoord.xy/uCo;vec3 R=vec3(0.);float ws=0.;
 for(int i=0;i<uTap;i++){vec2 r1=fract(vec2(h1(gl_FragCoord.xy*.731+float(i)*7.7),h1(gl_FragCoord.yx*.517+3.7+float(i)*3.3))+vec2(uHat,uHat*1.618));float rr=sqrt(-2.*log(max(r1.x,1e-3)));vec2 gs=rr*vec2(cos(6.2832*r1.y),sin(6.2832*r1.y)),of=gs*rough*vec2(.05,.42)*clamp(16./dist,.12,1.4);vec3 s=textureLod(uSoi,clamp(px+of,.001,.999),ld).rgb;R+=s;ws+=1.;}
 R/=ws;float l=max(R.r,max(R.g,R.b));R/=max(1.-l,.08);
 float hi=smoothstep(.22,.60,V.z);F*=1.-.86*hi;vec3 c=a*E*uE*(1.-F)+R*F;float hz=1.-exp(-dist/420.);c=mix(c,sky(vec3(-V.xy,.04))*.8,hz*.75);if(uTron>0.)c=mix(c,nen(0.),uTron*smoothstep(uTam.z*1.05,uTam.z*2.3,length(q-uTam.xy)));o=ra(c);}`;
// trees: 8 pictures of a real 3D tree each, turned to the eye
const VS_C = DAU + `in vec2 g;in vec4 t0;in vec4 t1;in float an;uniform mat4 uM;uniform vec3 uEye;uniform vec4 uKt[5];out vec3 P;out vec3 T;out vec2 G;flat out vec3 S;flat out vec4 I;void main(){vec2 d=uEye.xy-t0.yz;float l=length(d);d/=max(l,.01);vec2 r=vec2(-d.y,d.x);float hw=uKt[int(t0.x+.5)].x*t1.y,h=uKt[int(t0.x+.5)].y*t1.z;P=vec3(t0.yz+r*g.x*hw,t0.w+g.y*h);T=vec3(t0.yz,t0.w+h*.68);G=vec2(g.x*.5+.5,1.-g.y);float a=mod((atan(d.y,d.x)-t1.x)/.78539816+16.,8.);S=vec3(floor(a),mod(floor(a)+1.,8.),fract(a));I=vec4(t0.x,an,h,l);gl_Position=an<.004?vec4(2.,2.,2.,1.):uM*vec4(P,1.);}`;
const FS_C = DAU + CHUNG + `in vec3 P;in vec3 T;in vec2 G;flat in vec3 S;flat in vec4 I;out vec4 o;uniform sampler2D uCay;uniform float uTinh;
vec4 lay(float k){vec2 c=vec2((k+clamp(G.x,.004,.996))/8.,(I.x+clamp(G.y,.004,.996))/5.);vec2 dx=dFdx(G)/vec2(8.,5.),dy=dFdy(G)/vec2(8.,5.);return textureGrad(uCay,c,dx,dy);}
void main(){vec4 a=lay(S.x),b=lay(S.y);float f=smoothstep(.25,.75,S.z);float al=mix(a.a,b.a,f);vec3 c=mix(a.rgb*a.a,b.rgb*b.a,f)/max(al,.004);al=smoothstep(.12,.72,al)*I.y;float h=hat();if(al<mix(.42,max(h,.02),max(uTinh,step(I.y,.99))))discard;
 vec3 V=normalize(uEye-P),n=normalize(vec3((P.xy-T.xy)*.5,(P.z-T.z)*.55)+V*1.1);vec3 r=pow(c,vec3(2.2));r=mix(vec3(dot(r,vec3(.3,.6,.1))),r,.50)*vec3(.74,.62,.66);vec3 E=vom(n)*(8.2-3.0*smoothstep(.0,.5,-n.z))+cot(P,n,.45)*.8;float d=I.w;float hz=1.-exp(-d/520.);o=ra(mix(r*E*uE,sky(vec3(-V.xy,.05))*.8,hz*.7));}`;
const VS_TR = DAU + `in vec2 v;uniform mat4 uInv;out vec3 D;void main(){vec4 a=uInv*vec4(v,1.,1.),b=uInv*vec4(v,-1.,1.);D=a.xyz/a.w-b.xyz/b.w;gl_Position=vec4(v,.999999,1.);}`;
const FS_TR = DAU + CHUNG + `in vec3 D;out vec4 o;void main(){vec3 d=normalize(D);o=ra(mix(sky(vec3(d.xy,abs(d.z))),nen(d.z),uTron));}`;
const VS_Q = DAU + `in vec2 v;out vec2 u;void main(){u=v*.5+.5;gl_Position=vec4(v,0.,1.);}`;
const FS_MAY = DAU + `in vec2 u;out vec4 o;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<6;i++){s+=a*vn(p);p=m*p*2.03+17.3;a*=.5;}return s;}
void main(){float z=u.y*u.y,a=u.x*6.2831853,r=sqrt(max(1.-z*z,0.));vec3 d=vec3(cos(a)*r,sin(a)*r,z);vec3 c=mix(vec3(.056,.062,.092),vec3(.0260,.0320,.0600),pow(clamp(z*1.5,0.,1.),.60));vec2 q=d.xy/(z+.22);vec2 w=vec2(fbm(q*.9+vec2(3.1,1.7)),fbm(q*.9+vec2(8.3,2.8)));float f=fbm(q*1.15+w*1.5),g=fbm(q*3.4+w*2.2);float cl=smoothstep(.30,.68,f*.78+g*.26);vec3 lit=vec3(.0760,.0830,.1290)+vec3(.016,.012,.007)*exp(-z*5.);c=mix(c,mix(vec3(.0230,.0285,.0480),lit,smoothstep(.34,.70,g*.55+f*.5)),cl*.92);c+=vec3(.016,.012,.009)*exp(-z*9.);o=vec4(c,1.);}`;
// light map = patterns x amounts, added up
const VS_K = DAU + `in vec2 dt;in vec3 c;uniform vec2 uCo;out vec2 S;flat out vec3 C;void main(){vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));int i=gl_InstanceID;S=vec2(float(int(c.r>=0.?0:0)),0.);C=c;S=q*16.;gl_Position=vec4((dt+q*16.)/uCo*2.-1.,0.,1.);}`;
const FS_ACC = DAU + 'in vec2 u;out vec4 o;uniform sampler2D a;void main(){vec4 c=texture(a,u);if(!(c.r>=0.&&c.g>=0.&&c.b>=0.))c=vec4(0.);o=vec4(min(c.rgb,vec3(1.)),1.);}';
const FS_RES = DAU + 'in vec2 u;out vec4 o;uniform sampler2D a;void main(){vec4 t=texture(a,u);vec3 c=t.rgb/max(t.a,1e-4);float l=max(c.r,max(c.g,c.b));o=vec4(c/max(1.-l,.05),1.);}';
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
const FS_PHIM = FS_TONE.replace('uniform sampler2D a;uniform sampler2D b;', 'uniform sampler2DArray a3;uniform sampler2DArray b3;uniform float uPw[8];uniform float uPl[8];uniform int uPn;vec3 lay3(sampler2DArray s){vec3 r=vec3(0.);for(int i=0;i<uPn;i++)r+=texture(s,vec3(u,uPl[i])).rgb*uPw[i];return max(r,vec3(0.));}').replaceAll('texture(a,u).rgb', 'lay3(a3)').replaceAll('texture(b,u).rgb', 'lay3(b3)');
// ---------------------------------------------------------------- engine
export async function taoMay(cv, DA, goc, bao) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) throw new Error('webgl2');
  const f16 = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); if (!f16) throw new Error('float');
  gl.getExtension('EXT_float_blend'); const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  // ---- download with progress
  const TEP = ['khoi.png', 'nha.png', 'phong.webp', 'cay.webp', 'pho.png', 'bien.png'], NANG = TEP.map(t => DA.nang && DA.nang[t] || 100), coDa = TEP.map(() => 0); const bc = () => bao && bao(coDa.reduce((s, x, i) => s + Math.min(x, 1) * NANG[i], 0) / NANG.reduce((s, x) => s + x, 0));
  const tai = async (t, i) => {
    const r = await goc(t); if (!r.ok) throw new Error(t + ' ' + r.status); if (!r.body || !r.body.getReader) { const b = await r.arrayBuffer(); coDa[i] = 1; bc(); return b; }
    const rd = r.body.getReader(), K = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; K.push(value); n += value.length; coDa[i] = Math.min(.98, n / 1000 / NANG[i]); bc(); } const o = new Uint8Array(n); n = 0; for (const k of K) { o.set(k, n); n += k.length; } coDa[i] = 1; bc(); return o.buffer;
  };
  const [bK, bN, bP, bC, bS, bB] = await Promise.all(TEP.map(tai));
  const anh = b => createImageBitmap(new Blob([b]), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => createImageBitmap(new Blob([b])));
  const [khoi, nha_, pho_, bien, phong, cay] = await Promise.all([docPng(bK), docPng(bN), docPng(bS), docPng(bB), anh(bP), anh(bC)]);
  const { h: H, S: N } = moGoi(nha_.d), { h: HP, S: PH } = moGoi(pho_.d); for (const [k, q] of Object.entries(DA.loai_den)) q.id = k;

  // ---- GL helpers
  const lap = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const TT = ['p', 'nk', 'uv', 'li', 'g', 't0', 't1', 'an', 'v', 'dt', 'c', 'e', 's', 'w'], VT = { p: 0, nk: 1, uv: 2, li: 3, g: 3, t0: 1, t1: 2, an: 3, v: 0, dt: 0, c: 1, e: 1, s: 2, w: 3 };
  const chuongtrinh = (v, f) => { const p = gl.createProgram(), a = lap(gl.VERTEX_SHADER, v), b = lap(gl.FRAGMENT_SHADER, f); gl.attachShader(p, a); gl.attachShader(p, b); for (const n of TT) if (new RegExp('in \\w+ ' + n + ';').test(v)) gl.bindAttribLocation(p, n === 'g' && /in vec2 g;/.test(v) ? 0 : VT[n], n); gl.linkProgram(p); return { p, a, b, u: {} }; };
  const xong = q => { if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) throw new Error('shader: ' + (gl.getShaderInfoLog(q.a) || '') + (gl.getShaderInfoLog(q.b) || '') + (gl.getProgramInfoLog(q.p) || '')); const n = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(q.p, i), t = k.name.replace('[0]', ''); q.u[t] = { l: gl.getUniformLocation(q.p, k.name), t: k.type }; } };
  const VK = DAU + `in vec2 dt;in vec3 c;uniform vec2 uCo;uniform int uDau;uniform sampler2D uKhoi;out vec2 S;flat out vec3 C;void main(){vec2 q=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));int i=gl_InstanceID+uDau;S=vec2(float(i&255),float(i>>8))*16.+q*16.;C=c;gl_Position=(c.r+c.g+c.b)<=0.?vec4(2.,2.,2.,1.):vec4((dt+q*16.)/uCo*2.-1.,0.,1.);}`, FK = DAU + 'in vec2 S;flat in vec3 C;out vec4 o;uniform sampler2D uKhoi;void main(){float w=texelFetch(uKhoi,ivec2(S),0).r;o=vec4(w*w*C,1.);}';
  const CT = { T: chuongtrinh(VS_T, FS_T), N: chuongtrinh(VS_N, FS_N), KI: chuongtrinh(VS_T, FS_KINH), D: chuongtrinh(VS_D, FS_D), P: chuongtrinh(VS_P, FS_P), G: chuongtrinh(VS_P, FS_G), C: chuongtrinh(VS_C, FS_C), TR: chuongtrinh(VS_TR, FS_TR), MAY: chuongtrinh(VS_Q, FS_MAY), K: chuongtrinh(VK, FK), ACC: chuongtrinh(VS_Q, FS_ACC), RES: chuongtrinh(VS_Q, FS_RES), DN: chuongtrinh(VS_Q, FS_DN), UP: chuongtrinh(VS_Q, FS_UP), TO: chuongtrinh(VS_Q, FS_TONE), PH: chuongtrinh(VS_Q, FS_PHIM) };
  Object.values(CT).forEach(xong);
  const dat = (q, o) => { for (const k in o) { const u = q.u[k]; if (!u) continue; const v = o[k]; switch (u.t) { case gl.FLOAT: v.length ? gl.uniform1fv(u.l, v) : gl.uniform1f(u.l, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(u.l, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(u.l, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(u.l, v); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.l, false, v); break; default: gl.uniform1i(u.l, v); } } };
  const O = {}; let oKe = 0; const O_TEN = ['uL', 'uDat', 'uPhong', 'uBien', 'uTroi', 'uNhieu', 'uMau', 'uLd', 'uCay', 'uSoi', 'uKhoi', 'uCot', 'a', 'b', 'a3', 'b3']; O_TEN.forEach((n, i) => { O[n] = i; }); for (const q of Object.values(CT)) { gl.useProgram(q.p); dat(q, O); }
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
  const tCay = tex('uCay', cay.width, cay.height, gl.RGBA8, LM, LI); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cay); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 4);
  const tPhong = gl.createTexture(); gan('uPhong', tPhong, gl.TEXTURE_2D_ARRAY); { const nP = DA.so_phong || 9, w = phong.width, h = phong.height / nP; gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h, nP); const m = await Promise.all([...Array(nP).keys()].map(i => createImageBitmap(phong, 0, i * h, w, h))); gan('uPhong', tPhong, gl.TEXTURE_2D_ARRAY); m.forEach((b, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, b)); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); tham(gl.TEXTURE_2D_ARRAY, LM, LI, CE, CE); }
  const tNhieu = tex('uNhieu', 512, 512, gl.RGBA8, LM, LI, RE, RE); { // tiling noise: fine, medium, cloudy, single points
    let sd = 7; const rd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, W = 512, lop = c => { const n = W / c, g = Float32Array.from({ length: n * n }, rd), o = new Float32Array(W * W); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const u = x / c, v = y / c, i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const i1 = (i + 1) % n, j1 = (j + 1) % n; o[y * W + x] = (g[j * n + i] * (1 - a) + g[j * n + i1] * a) * (1 - b) + (g[j1 * n + i] * (1 - a) + g[j1 * n + i1] * a) * b; } return o; };
    const a = lop(4), b = lop(8), f = new Float32Array(W * W); let am = .5; for (const c of [128, 64, 32, 16, 8, 4]) { const l = lop(c); for (let i = 0; i < f.length; i++) f[i] += am * l[i]; am *= .5; } const d = new Uint8Array(W * W * 4); for (let i = 0; i < W * W; i++) { d[i * 4] = a[i] * 255; d[i * 4 + 1] = b[i] * 255; d[i * 4 + 2] = Math.min(255, f[i] * 258); d[i * 4 + 3] = rd() * 255; } gan('uNhieu', tNhieu); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, W, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 2);
  }
  const nLd = N.ld.info.s[0], tLd = tex('uLd', 181, nLd, gl.R16F); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 181, nLd, gl.RED, gl.FLOAT, new Float32Array(N.ld));
  const nF = H.n_den, NM = nF + H.co_dinh.length + 2, tMau = tex('uMau', NM, 1, gl.RGBA32F, NE, NE), tL = tex('uL', H.W, H.H, gl.RGBA16F), fL = khung(tL), tD = tex('uDat', H.gw, H.gh, gl.RGBA16F), fD = khung(tD), tTroi = tex('uTroi', 2048, 384, gl.RGBA16F, LI, LI, RE, CE), fTroi = khung(tTroi);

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
  const DEN = H.den.map(d => ({ ...d })), LOAI = DA.loai_den, KI = new Float32Array(8); let vDen, nDen; for (const [id, q] of Object.entries(LOAI)) if (!q.than.an) KI[q.hang_ld || 0] = Math.PI * (H.chuan[id] || 1) / (q.than.kinh_s || 1); // lens: brightness = intensity / lens area
  {
    const F = [], K = []; const mat = (o, u, v, k, x, id) => { const n = chuan(cross(u, v)), q = (a, b) => [0, 1, 2].map(j => o[j] + u[j] * a + v[j] * b); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { F.push(...q(a, b)); K.push([...n, k, x, id]); } }, nh = (a, s) => a.map(x => x * s), cg = (...a) => [0, 1, 2].map(j => a.reduce((s, x) => s + x[j], 0));
    for (const r of DEN) { const th = LOAI[r.t].than; if (!th || th.an) continue; const { c, a, d } = r, b = cross(d, a), L = r.L / 2, w = th.rong / 2, h = th.cao, k = th.sang ? 1 : 0; mat(c, nh(a, L), nh(b, -w), k, 0, r.g); mat(cg(c, nh(d, .0015)), nh(a, L - .012), nh(b, -w * .62), 2, LOAI[r.t].hang_ld || 0, r.g); for (const [o, u, v] of [[cg(nh(b, w), nh(d, -h / 2)), nh(a, L), nh(d, h / 2)], [cg(nh(b, -w), nh(d, -h / 2)), nh(a, L), nh(d, -h / 2)], [cg(nh(a, L), nh(d, -h / 2)), nh(b, w), nh(d, -h / 2)], [cg(nh(a, -L), nh(d, -h / 2)), nh(b, w), nh(d, h / 2)]]) mat(cg(c, o), u, v, k, 0, r.g); }
    nDen = K.length; const A = new Float32Array(nDen * 6), I8 = new Int8Array(A.buffer); K.forEach((k, i) => { A.set(F.slice(i * 3, i * 3 + 3), i * 6); for (let j = 0; j < 3; j++) I8[(i * 6 + 3) * 4 + j] = Math.round(k[j] * 127); I8[(i * 6 + 3) * 4 + 3] = k[3]; A[i * 6 + 4] = k[4]; A[i * 6 + 5] = k[5]; }); vDen = vT(dem(A));
  }
  // ---- street
  let vPho, nPho, nDat; const NHOM = HP.nhom, an = new Float32Array(40).fill(1), Vl = new Float32Array(192), Va = new Float32Array(192), Vb = new Float32Array(192), hop = NHOM.map(() => [1e9, 1e9, -1e9, -1e9, -1e9]);
  HP.bang.forEach((m, i) => { Vl.set([...m.m, m.k], i * 4); Va.set(m.p.slice(0, 4), i * 4); Vb.set([m.p[4], m.p[5], m.p[6], m.p[8]], i * 4); });
  {
    const q = hieu(PH.p_xyz, 3), nt = PH.p_m.length, la = [], kh = []; for (let t = 0; t < nt; t++) { const k = HP.bang[PH.p_m[t]].k; (k >= 1 && k <= 4 ? la : kh).push(t); } const ds = la.concat(kh), F = new Float32Array(nt * 15), I8 = new Int8Array(F.buffer); nDat = la.length * 3; nPho = nt * 3;
    ds.forEach((t, i) => { const p = [0, 1, 2].map(k => [0, 1, 2].map(j => q[(t * 3 + k) * 3 + j] / HP.Q + HP.OF[j])), n = chuan(cross([0, 1, 2].map(j => p[1][j] - p[0][j]), [0, 1, 2].map(j => p[2][j] - p[0][j]))), g = PH.p_g[t], h = hop[g]; for (let k = 0; k < 3; k++) { const o = (i * 3 + k) * 5; F.set(p[k], o); for (let j = 0; j < 3; j++) I8[(o + 3) * 4 + j] = Math.round(n[j] * 127); I8[(o + 3) * 4 + 3] = PH.p_m[t]; F[o + 4] = g; h[0] = Math.min(h[0], p[k][0]); h[1] = Math.min(h[1], p[k][1]); h[2] = Math.max(h[2], p[k][0]); h[3] = Math.max(h[3], p[k][1]); h[4] = Math.max(h[4], p[k][2]); } });
    const b = dem(F); vPho = vao([[0, b, 3, gl.FLOAT, 20, 0], [1, b, 4, gl.BYTE, 20, 12], [3, b, 1, gl.FLOAT, 20, 16]]);
  }
  const CAY = HP.cay, cayA = new Float32Array(CAY.length).fill(1); let vCay, bCayA; { const g = dem(new Float32Array([-1, 0, 1, 0, -1, 1, 1, 1])), t = new Float32Array(CAY.length * 8); CAY.forEach((c, i) => t.set([c[0], c[1], c[2], c[3], c[4], c[5], c[6], 0], i * 8)); const b = dem(t); bCayA = dem(cayA, gl.DYNAMIC_DRAW); vCay = vao([[0, g, 2, gl.FLOAT, 8, 0], [1, b, 4, gl.FLOAT, 32, 0, 1], [2, b, 4, gl.FLOAT, 32, 16, 1], [3, bCayA, 1, gl.FLOAT, 4, 0, 1]]); }
  const KT = new Float32Array(20); HP.anh.forEach((a, i) => KT.set([a[0], a[1], 0, 0], i * 4));
  const vQ = vao([[0, dem(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])), 2, gl.FLOAT, 8, 0]]);

  const [C0, C1] = DA.luoi_cot, tCot = gl.createTexture(); { // light of the street posts on a grid of about 1.6 m
    const X = 96, Y = 128, Z = 14, d = new Float32Array(X * Y * Z * 4), ds = HP.cot.map(c => [c[1], c[2], c[3], typeof c[0] === 'number' ? c[0] : c[0] === 'duong' ? 1150 : 1000]); let o = 0; for (let k = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++, o += 4) { const x = C0[0] + (i + .5) / X * C1[0], y = C0[1] + (j + .5) / Y * C1[1], z = C0[2] + (k + .5) / Z * C1[2], m = Math.min(1, Math.min(i, X - 1 - i, j, Y - 1 - j) / 5); for (const c of ds) { const a = c[0] - x, b = c[1] - y, e = c[2] - z, r2 = a * a + b * b + e * e; if (r2 > 3600) continue; const r = Math.sqrt(r2); let s = Math.min(1, Math.max(0, (e / r - .02) / .32)); s = s * s * (3 - 2 * s) * c[3] * m / (r2 + 1.2); d[o] += a / r * s; d[o + 1] += b / r * s; d[o + 2] += e / r * s; d[o + 3] += s; } }
    gan('uCot', tCot, gl.TEXTURE_3D); gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA16F, X, Y, Z); gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, X, Y, Z, gl.RGBA, gl.FLOAT, d); tham(gl.TEXTURE_3D, LI, LI, CE, CE); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_WRAP_R, CE);
  }

  // ---- light: amounts per block from the lamp colours
  const nO = N.o_so.length, oD = hieu(N.o_khoi, 1), W0 = H.W0, he = new Float32Array(N.o_he.length), ct = new Float32Array(nO * 3), dt = new Float32Array(nO * 2); let nTg = nO; { let k = 0; for (let i = 0; i < nO; i++) { const b = oD[i]; if (b < H.NBW) dt.set([(b & 255) * 16, (b >> 8) * 16], i * 2); else { if (nTg === nO) nTg = i; const c = b - H.NBW, r = H.gw / 16; dt.set([c % r * 16, Math.floor(c / r) * 16], i * 2); } for (let j = N.o_so[i]; j--; k++) { const q = N.o_he[k] / 255; he[k] = q * q * N.o_co[i] / W0[N.o_den[k]]; } } }
  const bDt = dem(dt), bCt = dem(ct, gl.DYNAMIC_DRAW), vK = vao([[0, bDt, 2, gl.FLOAT, 8, 0, 1], [1, bCt, 3, gl.FLOAT, 12, 0, 1]]), vKd = vao([[0, bDt, 2, gl.FLOAT, 8, nTg * 8, 1], [1, bCt, 3, gl.FLOAT, 12, nTg * 12, 1]]);
  // lights that nobody controls here (street, entrance, sky, windows): colour x strength from the project, behind the lamps in the same table
  const WB = DA.can_trang, EX = DA.phoi_sang, SKY = DA.troi, mau = new Float32Array(NM * 3); let banMau = true; H.co_dinh.concat(['troi', 'cua_so']).forEach((t, i) => mau.set(DA.anh_co_dinh[t] || [0, 0, 0], (nF + i) * 3));
  const TG = DA.phong, u4 = f => new Float32Array(TG.flatMap(f)), PHONG_U = { uNT: TG.length, uT0: u4(t => [t.den, t.san, t.tran, t.rong]), uT1: u4(t => t.lech), uT2: u4(t => [t.sau, t.anh, t.so_anh, Math.PI * EX * t.sang * .5]), uT3: u4(t => [t.doi || 0, ...(t.am || [1.03, .875, .70])]), uTs: DA.phong_chieu || [1, 1, 1, 1] };
  const VMt = new Float32Array(128), VPt = new Float32Array(128); DA.vat_lieu.forEach((m, i) => { VMt.set([...m.m, m.k], i * 4); VPt.set([...(m.p || []), 0, 0, 0, 0].slice(0, 4), i * 4); });
  const iTroi = nF + H.co_dinh.length, boSan = new Set([iTroi]); (DA.co_dinh_bo_san || []).forEach(t => { const i = H.co_dinh.indexOf(t); if (i >= 0) boSan.add(nF + i); });
  function tinhDen(M = mau) {
    banMau = false; const ids = N.o_den, so = N.o_so; let k = 0;
    for (let i = 0; i < nO; i++) { let r = 0, g = 0, b = 0; const e = k + so[i], san = i >= nTg; for (; k < e; k++) { const c = ids[k]; if (san && boSan.has(c)) continue; const w = he[k], j = c * 3; r += w * M[j]; g += w * M[j + 1]; b += w * M[j + 2]; } ct[i * 3] = r; ct[i * 3 + 1] = g; ct[i * 3 + 2] = b; }
    gl.bindBuffer(gl.ARRAY_BUFFER, bCt); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ct); const t4 = new Float32Array(NM * 4); for (let i = 0; i < NM; i++) t4.set([M[i * 3], M[i * 3 + 1], M[i * 3 + 2], 1], i * 4); gan('uMau', tMau); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NM, 1, gl.RGBA, gl.FLOAT, t4);
    gan('uKhoi', tKhoi); gan('uL', null); gan('uDat', null); gl.useProgram(CT.K.p); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);
    for (const [f, w, h, v, d, n] of [[fL, H.W, H.H, vK, 0, nTg], [fD, H.gw, H.gh, vKd, nTg, nO - nTg]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT); dat(CT.K, { uCo: [w, h], uDau: d }); gl.bindVertexArray(v); gio_('khoi', () => gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n)); } gl.disable(gl.BLEND);
  }
  { gl.bindFramebuffer(gl.FRAMEBUFFER, fTroi); gl.viewport(0, 0, 2048, 384); gl.disable(gl.DEPTH_TEST); gl.useProgram(CT.MAY.p); gl.bindVertexArray(vQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

  // ---- frame buffers
  const mm = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES), SM = mm && mm.length ? Math.min(4, mm[0]) : 0, rb = (w, h, f, s) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); s ? gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, f, w, h) : gl.renderbufferStorage(gl.RENDERBUFFER, f, w, h); return r; };
  const taoBo = (w, h, ms) => {
    const b = { w, h, x: [] }, T = (w, h, f = gl.RGBA16F, mi = LI) => { const t = tex('a', w, h, f, mi); b.x.push(['deleteTexture', t]); return t; }, F = (t, z) => { const f = khung(t, z); b.x.push(['deleteFramebuffer', f]); return f; }, R = (...a) => { const r = rb(...a); b.x.push(['deleteRenderbuffer', r]); return r; };
    b.rw = Math.max(2, w >> 1); b.rh = Math.max(2, h >> 1); b.tS = T(b.rw, b.rh, gl.RGBA16F, LM); b.fS = F(b.tS, R(b.rw, b.rh, gl.DEPTH_COMPONENT24)); b.tM = T(w, h);
    if (ms) { b.fV = F(null, R(w, h, gl.DEPTH_COMPONENT24, ms)); const c = R(w, h, gl.RGBA16F, ms); gl.bindFramebuffer(gl.FRAMEBUFFER, b.fV); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); b.fM = F(b.tM); } else b.fM = b.fV = F(b.tM, R(w, h, gl.DEPTH_COMPONENT24));
    b.ms = ms; b.tA = ms ? null : T(w, h); b.fA = ms ? null : F(b.tA); b.tR = T(w, h); b.fR = F(b.tR); b.kim = []; let a = w >> 1, c = h >> 1; for (let i = 0; i < 6 && a > 3 && c > 3; i++) { const t = T(a, c), u = T(a, c); b.kim.push({ w: a, h: c, t, f: F(t), t2: u, f2: F(u) }); a >>= 1; c >>= 1; } return b;
  }, xoaBo = b => b && b.x.forEach(([k, o]) => gl[k](o));

  // ---- camera
  const MD = DA.mat_dat, GZ = (x, y) => { const D = MD.diem, v = MD.theo === 'x' ? x : y; if (v <= D[0][0]) return D[0][1]; for (let i = 1; i < D.length; i++) if (v <= D[i][0]) return D[i - 1][1] + (D[i][1] - D[i - 1][1]) * (v - D[i - 1][0]) / (D[i][0] - D[i - 1][0]); return D[D.length - 1][1]; };
  function maTran(v, w, h, jx = 0, jy = 0, lat = null) {
    const asp = w / h, [ex, ey, ez] = v.mat, [tx, ty, tz] = v.dich, dx = tx - ex, dy = ty - ey, dh = Math.hypot(dx, dy), pit = Math.atan2(tz - ez, dh), giu = v.dung === undefined ? 1 - (q => q * q * (3 - 2 * q))(Math.min(1, Math.max(0, (Math.abs(pit) - .38) / .45))) : v.dung, pv = pit * (1 - giu), Fv = 1 / Math.tan(v.goc / 2), sh = v.lech !== undefined ? v.lech : Fv * Math.tan(pit - pv), f = [dx / dh * Math.cos(pv), dy / dh * Math.cos(pv), Math.sin(pv)], r = chuan(cross(f, [0, 0, 1])), u = cross(r, f), n = .3, F = 700, e = v.mat;
    const Vm = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -(r[0] * e[0] + r[1] * e[1] + r[2] * e[2]), -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]), f[0] * e[0] + f[1] * e[1] + f[2] * e[2], 1], P = [Fv / asp, 0, 0, 0, 0, Fv, 0, 0, 2 * jx / w - (v.ox || 0), 2 * jy / h + sh - (v.oy || 0), -(F + n) / (F - n), -1, 0, 0, -2 * F * n / (F - n), 0]; let M = nhan(P, Vm); if (lat !== null) M = nhan(M, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 2 * lat, 1]); return M;
  }
  function nhan(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
  function nghich(m) { const a = m, o = new Array(16), b = [a[0] * a[5] - a[1] * a[4], a[0] * a[6] - a[2] * a[4], a[0] * a[7] - a[3] * a[4], a[1] * a[6] - a[2] * a[5], a[1] * a[7] - a[3] * a[5], a[2] * a[7] - a[3] * a[6], a[8] * a[13] - a[9] * a[12], a[8] * a[14] - a[10] * a[12], a[8] * a[15] - a[11] * a[12], a[9] * a[14] - a[10] * a[13], a[9] * a[15] - a[11] * a[13], a[10] * a[15] - a[11] * a[14]], d = 1 / (b[0] * b[11] - b[1] * b[10] + b[2] * b[9] + b[3] * b[8] - b[4] * b[7] + b[5] * b[6]); o[0] = (a[5] * b[11] - a[6] * b[10] + a[7] * b[9]) * d; o[1] = (a[2] * b[10] - a[1] * b[11] - a[3] * b[9]) * d; o[2] = (a[13] * b[5] - a[14] * b[4] + a[15] * b[3]) * d; o[3] = (a[10] * b[4] - a[9] * b[5] - a[11] * b[3]) * d; o[4] = (a[6] * b[8] - a[4] * b[11] - a[7] * b[7]) * d; o[5] = (a[0] * b[11] - a[2] * b[8] + a[3] * b[7]) * d; o[6] = (a[14] * b[2] - a[12] * b[5] - a[15] * b[1]) * d; o[7] = (a[8] * b[5] - a[10] * b[2] + a[11] * b[1]) * d; o[8] = (a[4] * b[10] - a[5] * b[8] + a[7] * b[6]) * d; o[9] = (a[1] * b[8] - a[0] * b[10] - a[3] * b[6]) * d; o[10] = (a[12] * b[4] - a[13] * b[2] + a[15] * b[0]) * d; o[11] = (a[9] * b[2] - a[8] * b[4] - a[11] * b[0]) * d; o[12] = (a[5] * b[7] - a[4] * b[9] - a[6] * b[6]) * d; o[13] = (a[0] * b[9] - a[1] * b[7] + a[2] * b[6]) * d; o[14] = (a[13] * b[1] - a[12] * b[3] - a[14] * b[0]) * d; o[15] = (a[8] * b[3] - a[9] * b[1] + a[10] * b[0]) * d; return o; }

  // ---- what stands between the eye and the house fades away
  let hienCay = true, hienPho = true, tron = 0; const cat2 = (ax, ay, bx, by, cx, cy, dx, dy) => { const r = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx); if (Math.abs(r) < 1e-9) return null; const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / r, u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / r; return t > 0 && u > -.02 && u < 1.02 ? [t, u] : null; };
  // points of the building that must stay in sight, with the direction they are seen from; footprint lines (left end, right end as seen from outside)
  const DICHNHIN = DA.nhin_thay, CHAN = DA.chan_nha;
  function anHien(v) { // targets 0..1 for trees and neighbours
    const [ex, ey, ez] = v.mat, T = new Float32Array(CAY.length), G = new Float32Array(40).fill(1);
    CAY.forEach((c, i) => { let a = hienCay ? 1 : 0; const x = c[1], y = c[2], dd = Math.hypot(x - ex, y - ey); if (dd < 13) a = 0; else if (a) { const k = 1 + 60 / dd; let che = 0; for (const s of [-.55, 0, .55]) { const r = HP.anh[c[0]][0] * c[5] * s, nx = -(y - ey) / dd * r, ny = (x - ex) / dd * r; for (const [cx, cy, dx, dy] of CHAN) { const h = cat2(ex, ey, ex + (x + nx - ex) * k, ey + (y + ny - ey) * k, cx, cy, dx, dy); if (h && h[0] * k * dd > dd) che++; } } if (che > 1 || che && dd < 30) a = 0; } T[i] = a; });
    const truoc = (x, y) => { const dd = Math.hypot(x - ex, y - ey), k = 1 + 70 / dd; return dd < 26 || CHAN.some(q => { const h = cat2(ex, ey, ex + (x - ex) * k, ey + (y - ey) * k, ...q); return h && h[0] * k > 1; }); };
    HP.cot.forEach((c, i) => { if (truoc(c[1], c[2])) G[HP.ncot + i] = 0; });
    hop.forEach((h, g) => { if (!g || g >= HP.ncot || h[0] > 1e8) return; const m = 1.5; let hit = ex > h[0] - m && ex < h[2] + m && ey > h[1] - m && ey < h[3] + m && ez < h[4] + 4; if (!hit) for (const [tx, ty, tz, a, b, c] of DICHNHIN) { if (a * ex + b * ey <= c) continue; let t0 = 0, t1 = 1; for (const [a, b, lo, hi] of [[ex, tx, h[0], h[2]], [ey, ty, h[1], h[3]], [ez, tz, -5, h[4]]]) { const d = b - a; if (Math.abs(d) < 1e-6) { if (a < lo || a > hi) { t0 = 2; break; } } else { let p = (lo - a) / d, q = (hi - a) / d; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); } } if (t0 < t1 && t1 > .02 && t0 < .97) { hit = true; break; } } if (hit) G[g] = 0; }); if (!hienPho) { T.fill(0); G.fill(0, 1); } return { T, G };
  }

  // ---- one picture of the scene
  const TAM = (h => { const x = h.flatMap(q => q[0]), y = h.flatMap(q => q[1]), a = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; return [(a[0] + a[1]) / 2, (a[2] + a[3]) / 2, Math.hypot(a[1] - a[0], a[3] - a[2]) / 2]; })(DA.khung.hop);
  const gio_ = (n, f) => { const q = window.__do; if (!q) return f(); q(gl, n, f); }; const YW = [.2126 / WB[0], .7152 / WB[1], .0722 / WB[2]]; let kieuXem = 0, NG = [1, 1, 1]; const chung = () => ({ uDo: kieuXem === 2 ? 1 : 0, uY: YW, uE: EX, uSky: SKY, uC0: C0, uC1: C1, uVm: VMt, uVp: VPt, uKi: KI, uNL: nLd, uTron: tron, uTam: TAM, ...PHONG_U });
  function canh(v, b, M, mat, cat, soi, hatN, tap, tinh) { const g0 = soi ? 's:' : '';
    const q = { ...chung(), uM: M, uEye: mat, uCat: cat, uHat: hatN, uPx: (soi ? b.rh : b.h) / (2 * Math.tan(v.goc / 2)), uHV: H.HV, uTinh: tinh, uAn: an }; const ve = (p, va, n, k = gl.TRIANGLES, d = 0) => { gl.useProgram(p.p); dat(p, q); gl.bindVertexArray(va); gl.drawArrays(k, d, n); };
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.disable(gl.BLEND); gio_(g0 + 'tuong', () => { gl.useProgram(CT.T.p); dat(CT.T, q); gl.bindVertexArray(vTuong); gl.drawElements(gl.TRIANGLES, nTuong, gl.UNSIGNED_INT, 0); }); if (b.ms && !soi) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gio_(g0 + 'cua', () => { gl.bindVertexArray(vCua); gl.drawArrays(gl.TRIANGLES, 0, nCua); }); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); if (!soi) gio_('nho', () => ve(CT.N, vNho, nNho)); ve(CT.D, vDen, nDen); gl.useProgram(CT.P.p); dat(CT.P, { uVl: Vl, uVa: Va, uVb: Vb }); gio_(g0 + 'pho', () => ve(CT.P, vPho, nPho - nDat, gl.TRIANGLES, nDat));
    if (!soi) { gan('uSoi', b.tS); gl.useProgram(CT.G.p); dat(CT.G, { uVl: Vl, uDR: [H.GX[0], H.GY[0], H.GX[1] - H.GX[0], H.GY[1] - H.GY[0]], uCo: [b.w, b.h], uTap: tap }); gio_('dat', () => ve(CT.G, vPho, nDat)); gl.useProgram(CT.C.p); dat(CT.C, q); dat(CT.C, { uKt: KT }); gl.bindVertexArray(vCay); if (b.ms) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gio_('cay', () => gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, CAY.length)); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); }
    gl.depthFunc(gl.LEQUAL); gl.useProgram(CT.TR.p); dat(CT.TR, q); dat(CT.TR, { uInv: nghich(M) }); gio_(g0 + 'troi', () => { gl.bindVertexArray(vQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); ve(CT.KI, vKinh, nKinh); gl.depthMask(true); gl.disable(gl.BLEND);
  }
  function mot(v, b, i, phan = -1, n = 1) { // sample i of a picture into b.tM; in small pieces: phan 0 = the mirror picture, 1..n = strips
    const jx = b.ms ? 0 : halton(i + 1, 2) - .5, jy = b.ms ? 0 : halton(i + 1, 3) - .5, hn = i * .61803399 % 1, mx = v.mat[0] * .45 + v.dich[0] * .55, my = v.mat[1] * .45 + v.dich[1] * .55, le = MD.via_he, zg = GZ(mx, my) - (le && (my < le.y0 || v.mat[0] < le.x0) ? .15 : 0), er = [v.mat[0], v.mat[1], 2 * zg - v.mat[2]], M = maTran(v, b.w, b.h, jx, jy), Ms = maTran(v, b.w, b.h, jx, jy, zg);
    for (const [n, t] of [['uL', tL], ['uDat', tD], ['uBien', tBien], ['uTroi', tTroi], ['uNhieu', tNhieu], ['uMau', tMau], ['uLd', tLd], ['uCay', tCay]]) gan(n, t); gan('uPhong', tPhong, gl.TEXTURE_2D_ARRAY); gan('uCot', tCot, gl.TEXTURE_3D); gan('uSoi', null); gan('a', null); gan('b', null); gl.clearColor(0, 0, 0, 1);
    if (phan <= 0) { gl.bindFramebuffer(gl.FRAMEBUFFER, b.fS); gl.viewport(0, 0, b.rw, b.rh); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); canh(v, b, Ms, er, zg + .02, true, hn, 0, 1); gan('a', b.tS); gl.generateMipmap(gl.TEXTURE_2D); gan('a', null); } if (!phan) return; if (phan > 0) { const y = Math.round(b.h * (phan - 1) / n); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, y, b.w, Math.round(b.h * phan / n) - y); } gl.bindFramebuffer(gl.FRAMEBUFFER, b.fV); gl.viewport(0, 0, b.w, b.h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); canh(v, b, M, v.mat, -1e9, false, hn, b.ms ? 7 : 3, b.ms ? 0 : 1); gl.disable(gl.SCISSOR_TEST);
    if (b.ms) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, b.fV); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b.fM); gio_('blit', () => gl.blitFramebuffer(0, 0, b.w, b.h, 0, 0, b.w, b.h, gl.COLOR_BUFFER_BIT, gl.NEAREST)); if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); }
  }
  function cong(b, i) { gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, b.fA); gl.viewport(0, 0, b.w, b.h); if (!i) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gan('a', b.tM); gl.useProgram(CT.ACC.p); gl.bindVertexArray(vQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); }
  function trinh(b, dich, W, H_, nguon) { // glow, tone, to screen or target; dich false: stop before the tone, the glow is then in b.kim[0].f2
    const ve = (p, f, w, h, o) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.useProgram(p.p); if (o) dat(p, o); gio_('hau', () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)); }; gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(vQ); gan('b', null); gan('a', nguon || (b.ms ? b.tM : b.tA)); ve(CT.RES, b.fR, b.w, b.h); let s = b.tR, sw = b.w, sh = b.h; for (const k of b.kim) { gan('a', s); ve(CT.DN, k.f, k.w, k.h, { px: [1 / sw, 1 / sh] }); s = k.t; sw = k.w; sh = k.h; } let up = b.kim[b.kim.length - 1].t, uk = b.kim[b.kim.length - 1]; for (let i = b.kim.length - 2; i >= 0; i--) { const k = b.kim[i]; gan('a', k.t); gan('b', up); ve(CT.UP, k.f2, k.w, k.h, { px: [1 / uk.w, 1 / uk.h], k: .85 }); up = k.t2; uk = k; } if (dich === false) { gan('a', null); gan('b', null); return; } gan('a', b.tR); gan('b', up); ve(CT.TO, dich, W, H_, { uBloom: .045 / 4, uVig: .28, uDo: kieuXem === 2 ? 1 : 0, uNg: kieuXem === 1 ? NG : [1, 1, 1] }); gan('a', null); gan('b', null);
  }
  function halton(i, b) { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }

  // ---- running
  let bo = null, boTinh = null, khX = 0, khY = 0, tyLe = 1, ban = true, lan = 0, luc = 0, v0 = null, dangChup = false, gio = 0, moDau = 0, cham = 12, lienTuc = 0, soMau = 24; const dd = (navigator.maxTouchPoints || 0) > 1 && Math.min(screen.width, screen.height) < 900;
  function doiCo() { // sizes: light one while moving, full one when still
    const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, dd ? 2 : 2), W = Math.max(2, Math.round(r.width * dpr)), H_ = Math.max(2, Math.round(r.height * dpr)); if (W < 4 || H_ < 4) return false; const mt = Math.min(1, Math.sqrt((dd ? 1.5e6 : 3.9e6) / (W * H_))), mg = Math.min(1, Math.sqrt((dd ? .75e6 : 2.1e6) / (W * H_))) * tyLe, a = [Math.round(W * mg) & ~1, Math.round(H_ * mg) & ~1], c = [Math.round(W * mt) & ~1, Math.round(H_ * mt) & ~1]; if (cv.width !== W || cv.height !== H_) { cv.width = W; cv.height = H_; ban = true; } if (!bo || bo.w !== a[0] || bo.h !== a[1]) { xoaBo(bo); bo = taoBo(a[0], a[1], SM); ban = true; } if (!boTinh || boTinh.w !== c[0] || boTinh.h !== c[1]) { huyViec(); xoaBo(boTinh); boTinh = taoBo(c[0], c[1], 0); ban = true; } soMau = dd ? 14 : 24; return true;
  }
  function khung1(t) { // called every animation frame
    if (dangChup || gl.isContextLost()) return; if (api.truocKhung) api.truocKhung(t); if (!bo && !doiCo()) return; if (!v0) return; let dong = false; const e = anHien(v0), dtt = t - (moDau = moDau || t) < 2500 ? 9 : Math.min(60, t - gio) / 220; gio = t; /* nothing fades while the page opens */ for (let i = 0; i < cayA.length; i++) { const d = e.T[i] - cayA[i]; if (d) { cayA[i] = Math.abs(d) < dtt ? e.T[i] : cayA[i] + Math.sign(d) * dtt; dong = true; } } for (let i = 1; i < 40; i++) { const d = e.G[i] - an[i]; if (d) { an[i] = Math.abs(d) < dtt ? e.G[i] : an[i] + Math.sign(d) * dtt; dong = true; } } { const d = (hienPho ? 0 : 1) - tron; if (d) { tron = Math.abs(d) < dtt * .7 ? 1 - +hienPho : tron + Math.sign(d) * dtt * .7; ban = true; } }
    if (dong) { gl.bindBuffer(gl.ARRAY_BUFFER, bCayA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, cayA); ban = true; }
    if (banMau) { tinhDen(); ban = true; }
    if (P && chayPhim(t)) return;
    if (ban) { huyViec(); ban = false; lan = 0; lang = false; mot(v0, bo, 0); trinh(bo, null, cv.width, cv.height); if (luc && t - luc < 200) { cham = cham * .9 + (t - luc) * .1; if (++lienTuc > 30 && cham > 21 && tyLe > .5) { lienTuc = 0; tyLe = Math.max(.5, tyLe * (cham > 32 ? .74 : .86)); cham = 12; doiCo(); } } else { lienTuc = 0; cham = 12; } luc = t; return; }
    if (lan < soMau && t - luc > 110) { if (!viecM) viecM = tinhAnh(); if (!henB) bom(); }
  }
  // ---- background work for the graphics chip, in portions of about 13 ms measured on the chip itself, so the page never waits. A generator gives back which part of one full sample it has just asked for
  let viecM = null, rao = null, raoT = 0, raoC = 0, henB = 0, msMau = 10; const huyViec = () => { viecM = null; if (rao) gl.deleteSync(rao); rao = null; }, manh = () => msMau > 18 ? 3 : 0;
  function bom() {
    henB = 0; if (!viecM || dangChup || gl.isContextLost()) return; if (rao) { if (gl.clientWaitSync(rao, 0, 0) === gl.TIMEOUT_EXPIRED) { henB = setTimeout(bom, 2); return; } gl.deleteSync(rao); rao = null; if (raoC > .05) msMau = msMau * .5 + (performance.now() - raoT) / raoC * .5; } if (P && P.dong) return;
    raoC = 0; while (raoC * msMau < 13) { const r = viecM.next(); if (r.done) { viecM = null; break; } raoC += r.value; } rao = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); raoT = performance.now(); gl.flush(); henB = setTimeout(bom, 2);
  }
  function* mauAnh(b, i) { const n = manh(); if (!n) { mot(v0, b, i); yield 1; } else for (let j = 0; j <= n; j++) { mot(v0, b, i, j, n); yield 1 / (n + 1); } cong(b, i); }
  function* tinhAnh() { while (lan < soMau) { yield* mauAnh(boTinh, lan); lan++; if (!lang && (lan === 5 || lan === 10) || lan === soMau) trinh(boTinh, null, cv.width, cv.height); } }

  // ---- moving scenes: light adds up, so all pictures that a scene needs are made once in full quality; after that a frame is only their mix, which any graphics chip does 60 times a second
  let P = null, lang = false; const boPhim = () => { if (!P) return; huyViec(); if (P.bo) xoaBo(P.bo); for (const k of ['tA', 'tB']) if (P[k]) gl.deleteTexture(P[k]); if (P.f) gl.deleteFramebuffer(P.f); P.bo = P.tA = P.tB = P.f = P.cu = null; P.co = P.tienDo = 0; P.dong = false; };
  function* nuong() {
    const n = P.lop.length + 1, W = cv.width, H_ = cv.height, k0 = Math.min(1, Math.sqrt(Math.min(dd ? 1.2e6 : 2.6e6, (dd ? 11e6 : 30e6) / n) / (W * H_))), w = Math.round(W * k0) & ~1, h = Math.round(H_ * k0) & ~1, b = P.bo = taoBo(w, h, 0), q = b.kim[0], so = msMau > 18 ? 10 : soMau;
    const mang = (k, w, h) => { const t = gl.createTexture(); gan(k, t, gl.TEXTURE_2D_ARRAY); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA16F, w, h, n); tham(gl.TEXTURE_2D_ARRAY, LI, LI, CE, CE); return t; }; P.tA = mang('a3', w, h); P.tB = mang('b3', q.w, q.h); P.f = gl.createFramebuffer(); yield .2;
    const cat = (k, nguon) => { trinh(b, false, 0, 0, nguon); for (const [f, t, w1, h1] of [[b.fR, P.tA, w, h], [q.f2, P.tB, q.w, q.h]]) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, P.f); gl.framebufferTextureLayer(gl.DRAW_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, k); gl.blitFramebuffer(0, 0, w1, h1, 0, 0, w1, h1, gl.COLOR_BUFFER_BIT, gl.NEAREST); } P.co = k + 1; };
    cat(0, boTinh.tA); tron_([1]); yield .3;
    for (let k = 0; k < P.lop.length; k++) { const M = mau.slice(), a = P.lop[k]; for (let i = 0; i < a.length; i++) M[i] = a[i] * WB[i % 3]; tinhDen(M); yield .3; for (let i = 0; i < so; i++) { yield* mauAnh(b, i); P.tienDo = (k + (i + 1) / so) / P.lop.length; } cat(k + 1); yield .3; }
    xoaBo(b); P.bo = null; P.am = 1; // touch every picture once while the colour still stands: the first use of a picture can take the driver a quarter of a second
  }
  function chayPhim(t) { // true: this frame is done
    const dt = Math.min(100, t - P.t); P.t = t; if (P.tt !== 'cho' && (ban || banMau)) { if (P.tt === 'chay') P.tam(); boPhim(); P.tt = 'cho'; banMau = true; return false; } // somebody turned the building: show it live, then make the pictures again
    if (P.tt === 'cho') { if (ban || banMau || lan < soMau) return false; huyViec(); P.tt = 'nuong'; viecM = nuong(); }
    if (P.tt === 'nuong' && P.co >= (P.som() ? 2 : P.lop.length + 1)) P.tt = 'chay'; if (P.tt === 'chay') P.dong = tron_(P.khung(dt / 1000, P.co > P.lop.length)); if (viecM && !henB && !P.dong) bom(); return true;
  }
  function tron_(w) { // one frame of a moving scene
    const K = [], cham = P.am ? Array.from({ length: 4 }, (_, j) => P.am + j).filter(i => i < w.length) : []; if (P.am) { P.am += 4; P.cu = ''; if (P.am >= w.length) P.am = 0; } for (let i = 0; i < w.length; i++) if (Math.abs(w[i]) > 1e-5) K.push(i); const ma = K.map(i => i + ':' + w[i]).join(); if (ma === P.cu) return false; P.cu = ma; const pw = new Float32Array(8), pl = new Float32Array(8); for (const i of cham) if (!K.includes(i)) K.push(i); K.slice(0, 8).forEach((i, j) => { pw[j] = w[i]; pl[j] = i; });
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gan('a3', P.tA, gl.TEXTURE_2D_ARRAY); gan('b3', P.tB, gl.TEXTURE_2D_ARRAY); gl.useProgram(CT.PH.p); dat(CT.PH, { uPw: pw, uPl: pl, uPn: Math.min(8, K.length), uBloom: .045 / 4, uVig: .28, uDo: kieuXem === 2 ? 1 : 0, uNg: kieuXem === 1 ? NG : [1, 1, 1] }); gl.bindVertexArray(vQ); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); return true;
  }
  const lap_ = t => { khung1(t); requestAnimationFrame(lap_); }; Promise.resolve().then(() => requestAnimationFrame(lap_));
  const api = {
    H, DEN, gl, thongTin: { ms: SM, dd, may: (() => { const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; })() }, get tyLe() { return tyLe; }, get dangTinh() { return lan >= soMau; }, get lan() { return lan; },
    mau: (i, rgb) => { mau[i * 3] = rgb[0] * WB[0]; mau[i * 3 + 1] = rgb[1] * WB[1]; mau[i * 3 + 2] = rgb[2] * WB[2]; banMau = true; }, 
    /** starts a moving scene: lop = light of all lamps for each picture, khung(seconds, all pictures ready) = parts of the mix (0 = the picture now on the screen), som() = the first two pictures are enough to begin, tam() = give the lamps of this moment through mau() */ chieu: q => { boPhim(); P = { ...q, tt: 'cho', t: performance.now(), tienDo: 0, co: 0 }; },
    /** ends it; the lamps were set through mau() before. The last frame stays until the still picture is ready */ thoi: () => { if (!P) return; const c = P.tt !== 'cho'; boPhim(); huyViec(); P = null; if (c && !ban) { tinhDen(); lan = 0; luc = -1e9; lang = true; } }, get phim() { return P && { tt: P.tt, tienDo: P.tienDo }; },
    nhin: v => { v0 = v; ban = true; }, cay: b => { hienCay = b; ban = true; }, /** street, trees and neighbours in the picture or not; the light on the house stays the same */ canhQuan: b => { hienPho = b; ban = true; }, get coCanhQuan() { return hienPho; }, veLai: () => { ban = true; }, /** 0 photo, 1 eye adapted to the warm street (colours look paler; not offered on the page), 2 lux on the walls */ xem: (k, ng) => { kieuXem = k; if (ng) NG = ng; ban = true; }, get kieuXem() { return kieuXem; }, doiCo, maTran, truocKhung: null, get matNguCanh() { return gl.isContextLost(); },
    async chup(v, w, h, n = 16) { // still picture for the PDF
      dangChup = true; huyViec(); try { if (P && P.tt !== 'cho') { if (P.tt === 'chay') P.tam(); banMau = true; } if (banMau) tinhDen(); const a0 = an.slice(), c0 = cayA.slice(), e = anHien(v); an.set(e.G); cayA.set(e.T); gl.bindBuffer(gl.ARRAY_BUFFER, bCayA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, cayA); const b = taoBo(w & ~1, h & ~1, 0); for (let i = 0; i < n; i++) { mot(v, b, i); cong(b, i); if (i % 3 === 2) { gl.flush(); await new Promise(r => setTimeout(r, 0)); } } const t = tex('b', b.w, b.h, gl.RGBA8), f = khung(t); trinh(b, f, b.w, b.h); const d = new Uint8Array(b.w * b.h * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.readPixels(0, 0, b.w, b.h, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.deleteFramebuffer(f); gl.deleteTexture(t); xoaBo(b); an.set(a0); cayA.set(c0); gl.bindBuffer(gl.ARRAY_BUFFER, bCayA); gl.bufferSubData(gl.ARRAY_BUFFER, 0, cayA); const c = document.createElement('canvas'); c.width = b.w; c.height = b.h; const g = c.getContext('2d'), m = g.createImageData(b.w, b.h); for (let y = 0; y < b.h; y++) m.data.set(d.subarray((b.h - 1 - y) * b.w * 4, (b.h - y) * b.w * 4), y * b.w * 4); for (let i = 3; i < m.data.length; i += 4) m.data[i] = 255; g.putImageData(m, 0, 0); return c; } finally { dangChup = false; ban = true; }
    }
  };
  return api;
}
