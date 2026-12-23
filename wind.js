// A photograph that moves: slow wind bends the picture, and the pointer pushes it like a hand through flowers.
const VS = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;varying vec2 v;uniform sampler2D a,b;uniform vec4 fa,fb;uniform float t,k,asp;uniform vec2 m,d;
vec2 wind(vec2 p){float g=.55+.45*sin(t*.42+p.x*1.7);return vec2(sin(t*1.05+p.x*3.1+p.y*2.3)*.6+sin(t*1.9+p.x*6.7-p.y*4.1)*.3,cos(t*.9+p.x*4.3)*.28)*g;}
void main(){vec2 q=vec2(v.x*asp,v.y);float lift=smoothstep(-.1,.85,v.y);vec2 o=wind(q)*.0085*(.35+lift);vec2 r=q-vec2(m.x*asp,m.y);o+=d*exp(-dot(r,r)*14.);
vec2 u=(v-.5)*.955+.5-o;vec3 A=texture2D(a,u*fa.xy+fa.zw).rgb,B=texture2D(b,u*fb.xy+fb.zw).rgb;
float e=length((v-.5)*vec2(asp,1.))+sin(atan(v.y-.5,v.x-.5)*6.+t)*.03;float w=smoothstep(k*1.5-.12,k*1.5,e);gl_FragColor=vec4(mix(B,A,k>=1.?0.:w),1.);}`;
export function windy(canvas) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), un = { t: U("t"), k: U("k"), asp: U("asp"), m: U("m"), d: U("d"), fa: U("fa"), fb: U("fb"), a: U("a"), b: U("b") };
  gl.uniform1i(un.a, 0); gl.uniform1i(un.b, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  let A = null, B = null, k = 1, raf = 0, last = 0, token = 0; const m = [.5, .5], d = [0, 0], vel = [0, 0];
  const tex = im => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [q, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, q, w); return t; };
  const fit = s => { const ca = canvas.width / canvas.height, ia = s.w / s.h; let x = 1, y = 1; if (ia > ca) x = ca / ia; else y = ia / ca; return [x, y, Math.max(0, Math.min(1 - x, s.f - x / 2)), (1 - y) / 2]; };
  const size = () => { const r = canvas.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width * q), h = Math.round(r.height * q); if (w && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); } };
  const frame = now => { raf = requestAnimationFrame(frame); if (!B) return; const dt = Math.min(.05, (now - last) / 1000); last = now; size(); k = Math.min(1, k + dt / .9);
    for (let i = 0; i < 2; i++) { vel[i] += (-d[i] * 46 - vel[i] * 5) * dt; d[i] += vel[i] * dt; }
    gl.uniform1f(un.t, now / 1000); gl.uniform1f(un.k, 1 - Math.pow(1 - k, 2)); gl.uniform1f(un.asp, canvas.width / canvas.height); gl.uniform2fv(un.m, m); gl.uniform2fv(un.d, d); const a = A || B; gl.uniform4fv(un.fa, fit(a)); gl.uniform4fv(un.fb, fit(B)); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.t); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  canvas.parentElement.addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect(); m[0] = (e.clientX - r.left) / r.width; m[1] = 1 - (e.clientY - r.top) / r.height; vel[0] = Math.max(-.55, Math.min(.55, vel[0] + e.movementX / r.width * 1.6)); vel[1] = Math.max(-.55, Math.min(.55, vel[1] - e.movementY / r.height * 1.6)); });
  return {
    show(src, focus) { const me = ++token, im = new Image(); im.onload = () => { if (me !== token) return; if (A) gl.deleteTexture(A.t); A = B; B = { t: tex(im), w: im.width, h: im.height, f: focus }; k = A ? 0 : 1; canvas.style.opacity = 1; }; im.src = src; },
    start() { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); },
    stop() { cancelAnimationFrame(raf); token++; if (A) gl.deleteTexture(A.t); if (B) gl.deleteTexture(B.t); A = B = null; canvas.style.opacity = 0; },
  };
}
