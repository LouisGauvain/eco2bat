/* Petit moteur WebGL : des photos posées sur des polygones, toutes gardées en mémoire graphique. */
export function painter(cv) {
  const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    },
    pr = gl.createProgram();
  gl.attachShader(
    pr,
    sh(
      gl.VERTEX_SHADER,
      'attribute vec2 p,t;attribute vec4 c;uniform vec2 s;varying vec2 v;varying vec4 k;void main(){v=t;k=c;gl_Position=vec4(p.x/s.x*2.-1.,1.-p.y/s.y*2.,0.,1.);}',
    ),
  );
  gl.attachShader(
    pr,
    sh(
      gl.FRAGMENT_SHADER,
      'precision mediump float;varying vec2 v;varying vec4 k;uniform sampler2D x;void main(){gl_FragColor=texture2D(x,v)*vec4(k.rgb*k.a,k.a);}',
    ),
  );
  gl.linkProgram(pr);
  gl.useProgram(pr);
  const S = gl.getUniformLocation(pr, 's'),
    N = 6000,
    D = new Float32Array(N * 8);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, D.byteLength, gl.DYNAMIC_DRAW);
  [
    ['p', 2, 0],
    ['t', 2, 8],
    ['c', 4, 16],
  ].forEach(([n, z, o]) => {
    const a = gl.getAttribLocation(pr, n);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, z, gl.FLOAT, false, 32, o);
  });
  gl.enable(gl.BLEND);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  let n = 0,
    tex = null,
    add = false;
  const flush = () => {
    if (!n) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.blendFunc(gl.ONE, add ? gl.ONE_MINUS_SRC_COLOR : gl.ONE_MINUS_SRC_ALPHA);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, D.subarray(0, n * 8));
    gl.drawArrays(gl.TRIANGLES, 0, n);
    n = 0;
  };
  const api = {
    texture(src) {
      const t = gl.createTexture();
      flush();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      for (const [a, b] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, a, b);
      return t;
    },
    size(w, h, d) {
      cv.width = Math.round(w * d);
      cv.height = Math.round(h * d);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(S, w, h);
    },
    // pts : [x, y] à l'écran ; uv(x, y) ; col : r, g, b, a (ou une couleur par sommet)
    poly(t, pts, uv, col = [1, 1, 1, 1], screen = false) {
      if (t !== tex || screen !== add || n + pts.length * 3 > N) {
        flush();
        tex = t;
        add = screen;
      }
      const put = (i) => {
        const [x, y] = pts[i],
          q = uv(x, y, i),
          c = Array.isArray(col[0]) ? col[i] : col;
        D.set([x, y, q[0], q[1], c[0], c[1], c[2], c[3]], n * 8);
        n++;
      };
      for (let i = 1; i < pts.length - 1; i++) {
        put(0);
        put(i);
        put(i + 1);
      }
    },
    flush,
  };
  const w = document.createElement('canvas');
  w.width = w.height = 2;
  const c = w.getContext('2d');
  c.fillStyle = '#fff';
  c.fillRect(0, 0, 2, 2);
  api.white = api.texture(w);
  return api;
}
