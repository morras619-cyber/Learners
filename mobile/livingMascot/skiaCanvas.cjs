// A1.15 on phones (founder, 22 December 2026: "I approve adding React Native Skia at no
// additional cost ... integrate Astra's approved animated mascot teachers ... Do not create a
// separate animation engine or redesign our mascots.")
//
// A THIN ADAPTER, not an animation engine. Astra's A1.15 rigs (adapters.js, unchanged) are
// written for the browser: a 2D canvas (images, clips, transforms, a few pixel reads and writes)
// and one WebGL 2 program (a textured 80 x 80 mesh). This file gives her rigs a `document` whose
// canvases do exactly those calls with Skia, so the SAME rig code, paintings, masks, pivots and
// timings draw on iPhone and Android. Nothing here decides how anything moves.
//
//   - A canvas that the rig only draws on is a Skia picture recording (drawn later, on Skia's
//     render thread, at the phone's real resolution).
//   - A canvas the rig reads pixels from (`willReadFrequently`) is a small CPU surface.
//   - The WebGL context runs Astra's one vertex shader, line for line in JavaScript (her GLSL is
//     checked against the copy below by a test), and draws the mesh with Skia's drawVertices.
//     WebGL draws without blending, so the mesh is drawn with "Src" inside its own layer.
//
// Pure: Skia is passed in (React Native Skia on phones, CanvasKit in the tests).

/** Skia enum values used here (checked against React Native Skia by a test). */
const SK = {
  ClipOp: { Intersect: 1 },
  FilterMode: { Linear: 1 },
  MipmapMode: { None: 0, Linear: 2 },
  TileMode: { Clamp: 0 },
  BlendMode: { Clear: 0, Src: 1 },
  VertexMode: { Triangles: 0 },
  ColorType: { RGBA_8888: 4 },
  AlphaType: { Unpremul: 3 },
};

/** Astra's vertex shader (A1.15 skeleton.js), as her rig sends it; a test checks it is unchanged. */
const VERTEX_SHADER = `
 uniform vec4 hand,head,moves;
 out vec2 uv;
 vec2 rotateAt(vec2 p,vec2 o,float a){
   float c=cos(a),s=sin(a);
   return mat2(c,s,-s,c)*(p-o)+o;
 }
 void main(){
   int cell=gl_VertexID/6, k=gl_VertexID%6;
   vec2 p=8.*(vec2(cell%80,cell/80)+vec2(k==1||k==3||k==4?1.:0.,k==2||k==4||k==5?1.:0.));
   uv=p/640.;
   float anchor=1.-smoothstep(493.,595.,p.y);
   float face=(1.-smoothstep(385.,524.,p.y))*(1.-smoothstep(175.,315.,abs(p.x-320.)));
   vec2 q=mix(p,rotateAt(p,vec2(320.,422.),head.x)+head.yz,face);
   float w=1.-smoothstep(.48,1.,length((p-hand.zw)/vec2(135.,166.)));
   q=mix(q,rotateAt(p,hand.xy,moves.x)+vec2(moves.y,moves.z),w);
   vec2 o=vec2(p.x<320.?100.:540.,417.);
   float fist=1.-smoothstep(65.,178.,length(p-o));
   q+=moves.w*vec2((p.x-320.)*.026*fist,-9.-16.*fist);
   q=mix(p,q,anchor);
   gl_Position=vec4((q+vec2(32.,19.))/vec2(352.,-336.)+vec2(-1.,1.),0.,1.);
 }`;

const GRID = 80; // cells per side (8 px each over the 640 px painting)
const CELL = 8;

const smoothstep = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/**
 * The shader's main() for one grid point p (640 px painting units), in canvas pixels: the same
 * steps in the same order. `head`, `hand`, `moves` are the rig's uniforms.
 */
function meshPoint(px, py, head, hand, moves) {
  const rot = (x, y, ox, oy, a) => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    const dx = x - ox;
    const dy = y - oy;
    return [c * dx - s * dy + ox, s * dx + c * dy + oy];
  };
  const anchor = 1 - smoothstep(493, 595, py);
  const face = (1 - smoothstep(385, 524, py)) * (1 - smoothstep(175, 315, Math.abs(px - 320)));
  const [hx, hy] = rot(px, py, 320, 422, head[0]);
  let qx = px + (hx + head[1] - px) * face;
  let qy = py + (hy + head[2] - py) * face;
  const w = 1 - smoothstep(0.48, 1, Math.hypot((px - hand[2]) / 135, (py - hand[3]) / 166));
  const [wx, wy] = rot(px, py, hand[0], hand[1], moves[0]);
  qx += (wx + moves[1] - qx) * w;
  qy += (wy + moves[2] - qy) * w;
  const fist = 1 - smoothstep(65, 178, Math.hypot(px - (px < 320 ? 100 : 540), py - 417));
  qx += moves[3] * (px - 320) * 0.026 * fist;
  qy += moves[3] * (-9 - 16 * fist);
  qx = px + (qx - px) * anchor;
  qy = py + (qy - py) * anchor;
  // gl_Position maps q + (32, 19) onto the 704 x 672 canvas, one unit per pixel.
  return [qx + 32, qy + 19];
}

// Triangle order exactly as gl_VertexID walks the cells (later triangles cover earlier ones).
const CORNERS = [
  [0, 0],
  [1, 0],
  [0, 1],
  [1, 0],
  [1, 1],
  [0, 1],
];
let meshConst = null;
function meshConstants() {
  if (meshConst) return meshConst;
  const n = GRID + 1;
  const tex = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) tex.push({ x: x * CELL, y: y * CELL });
  const indices = [];
  for (let cell = 0; cell < GRID * GRID; cell++) {
    const cx = cell % GRID;
    const cy = Math.floor(cell / GRID);
    for (const [kx, ky] of CORNERS) indices.push((cy + ky) * n + cx + kx);
  }
  meshConst = { tex, indices };
  return meshConst;
}

/** The mesh's vertex positions for these uniforms (one per grid point, row by row). */
function meshPositions(head, hand, moves) {
  const n = GRID + 1;
  const out = new Array(n * n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const [qx, qy] = meshPoint(x * CELL, y * CELL, head, hand, moves);
      out[y * n + x] = { x: qx, y: qy };
    }
  return out;
}

/** Canvas2D drawImage clips the source rect to the image and shrinks the destination with it. */
function clipSource(iw, ih, sx, sy, sw, sh, dx, dy, dw, dh) {
  if (sw < 0) [sx, sw, dx, dw] = [sx + sw, -sw, dx + dw, -dw];
  if (sh < 0) [sy, sh, dy, dh] = [sy + sh, -sh, dy + dh, -dh];
  const kx = dw / sw;
  const ky = dh / sh;
  const x0 = Math.max(0, sx);
  const y0 = Math.max(0, sy);
  const x1 = Math.min(iw, sx + sw);
  const y1 = Math.min(ih, sy + sh);
  if (x1 <= x0 || y1 <= y0) return null;
  return [x0, y0, x1 - x0, y1 - y0, dx + (x0 - sx) * kx, dy + (y0 - sy) * ky, (x1 - x0) * kx, (y1 - y0) * ky];
}

const isShim = (x) => x != null && x.isLivingMascotCanvas === true;

function createSkiaDocument(Skia) {
  const rect = (x, y, w, h) => Skia.XYWHRect(x, y, w, h);
  const srcPaint = () => {
    const p = Skia.Paint();
    p.setBlendMode(SK.BlendMode.Src);
    return p;
  };

  class Ctx {
    constructor(canvas) {
      this.canvas = canvas;
      this.depth = 0;
      this.path = null;
    }
    save() {
      this.sk().save();
      this.depth++;
    }
    restore() {
      if (this.depth === 0) return;
      this.sk().restore();
      this.depth--;
    }
    translate(x, y) {
      this.sk().translate(x, y);
    }
    scale(x, y) {
      this.sk().scale(x, y);
    }
    rotate(a) {
      this.sk().rotate((a * 180) / Math.PI, 0, 0);
    }
    beginPath() {
      this.path = Skia.PathBuilder.Make();
    }
    moveTo(x, y) {
      this.path.moveTo(x, y);
    }
    lineTo(x, y) {
      this.path.lineTo(x, y);
    }
    quadraticCurveTo(x1, y1, x2, y2) {
      this.path.quadTo(x1, y1, x2, y2);
    }
    closePath() {
      this.path.close();
    }
    ellipse(x, y, rx, ry, rotation, start, end) {
      const oval = rect(x - rx, y - ry, 2 * rx, 2 * ry);
      if (rotation === 0 && end - start >= 2 * Math.PI - 1e-9) this.path.addOval(oval);
      else this.path.arcToOval(oval, (start * 180) / Math.PI, ((end - start) * 180) / Math.PI, false);
    }
    clip() {
      this.sk().clipPath(this.path.build(), SK.ClipOp.Intersect, true);
    }
    drawImage(img, ...a) {
      let iw;
      let ih;
      if (isShim(img)) [iw, ih] = [img.width, img.height];
      else [iw, ih] = [img.width(), img.height()];
      const args = a.length === 2 ? [0, 0, iw, ih, a[0], a[1], iw, ih] : a.length === 4 ? [0, 0, iw, ih, ...a] : a;
      const r = clipSource(iw, ih, ...args);
      if (!r) return;
      const [sx, sy, sw, sh, dx, dy, dw, dh] = r;
      const sk = this.sk();
      if (isShim(img) && img.recorded()) {
        // Another canvas: its own bitmap, so its recording is isolated in a layer.
        sk.save();
        sk.clipRect(rect(dx, dy, dw, dh), SK.ClipOp.Intersect, true);
        sk.translate(dx, dy);
        sk.scale(dw / sw, dh / sh);
        sk.translate(-sx, -sy);
        sk.saveLayer();
        sk.drawPicture(img.picture());
        sk.restore();
        sk.restore();
        return;
      }
      const image = isShim(img) ? img.image() : img;
      sk.drawImageRectOptions(image, rect(sx, sy, sw, sh), rect(dx, dy, dw, dh), SK.FilterMode.Linear, SK.MipmapMode.Linear, null);
    }
    createImageData(w, h) {
      return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
    }
  }

  // A canvas the rig only draws on: a picture recording.
  class RecordCtx extends Ctx {
    constructor(canvas) {
      super(canvas);
      this.rec = null;
      this.canvasSk = null;
      this.pic = null;
    }
    sk() {
      if (!this.canvasSk) {
        this.rec = Skia.PictureRecorder();
        this.canvasSk = this.rec.beginRecording(rect(0, 0, this.canvas.width, this.canvas.height));
        this.canvasSk.clipRect(rect(0, 0, this.canvas.width, this.canvas.height), SK.ClipOp.Intersect, false);
        if (this.pic) this.canvasSk.drawPicture(this.pic);
        this.pic = null;
      }
      return this.canvasSk;
    }
    reset() {
      this.rec = null;
      this.canvasSk = null;
      this.pic = null;
      this.depth = 0;
    }
    clearRect(x, y, w, h) {
      if (this.depth === 0 && x <= 0 && y <= 0 && w >= this.canvas.width && h >= this.canvas.height) return this.reset();
      const p = Skia.Paint();
      p.setBlendMode(SK.BlendMode.Clear);
      this.sk().drawRect(rect(x, y, w, h), p);
    }
    picture() {
      if (this.canvasSk) {
        if (this.depth !== 0) throw Error("living mascot: canvas read while saved");
        this.pic = this.rec.finishRecordingAsPicture();
        this.rec = null;
        this.canvasSk = null;
      }
      if (!this.pic) this.pic = emptyPicture();
      return this.pic;
    }
  }
  const emptyPicture = () => {
    const r = Skia.PictureRecorder();
    r.beginRecording(rect(0, 0, 1, 1));
    return r.finishRecordingAsPicture();
  };

  // A canvas the rig reads pixels from: a small CPU surface.
  class RasterCtx extends Ctx {
    constructor(canvas) {
      super(canvas);
      this.surface = Skia.Surface.Make(canvas.width, canvas.height);
      this.snap = null;
    }
    sk() {
      this.snap = null;
      return this.surface.getCanvas();
    }
    clearRect(x, y, w, h) {
      const p = Skia.Paint();
      p.setBlendMode(SK.BlendMode.Clear);
      this.sk().drawRect(rect(x, y, w, h), p);
    }
    image() {
      if (!this.snap) {
        this.surface.flush();
        this.snap = this.surface.makeImageSnapshot();
      }
      return this.snap;
    }
    getImageData(x, y, w, h) {
      const px = this.image().readPixels(x, y, { width: w, height: h, colorType: SK.ColorType.RGBA_8888, alphaType: SK.AlphaType.Unpremul });
      const data = new Uint8ClampedArray(w * h * 4);
      if (px) data.set(px);
      return { width: w, height: h, data };
    }
    putImageData(d, x, y) {
      // putImageData replaces the pixels (no blending, no transform).
      const bytes = new Uint8Array(d.data.buffer, d.data.byteOffset, d.data.byteLength);
      const img = Skia.Image.MakeImage({ width: d.width, height: d.height, colorType: SK.ColorType.RGBA_8888, alphaType: SK.AlphaType.Unpremul }, Skia.Data.fromBytes(bytes), d.width * 4);
      const sk = this.sk();
      sk.save();
      sk.resetMatrix?.();
      sk.drawImage(img, x, y, srcPaint());
      sk.restore();
    }
  }

  // Astra's one WebGL 2 program, with Skia.
  class GLShim {
    constructor(canvas) {
      this.canvas = canvas;
      this.u = { head: [0, 0, 0, 0], hand: [0, 0, 0, 0], moves: [0, 0, 0, 0] };
      this.texture = null;
      this.vertexSource = null;
      Object.assign(this, {
        VERTEX_SHADER: 0x8b31,
        FRAGMENT_SHADER: 0x8b30,
        COMPILE_STATUS: 0x8b81,
        LINK_STATUS: 0x8b82,
        TEXTURE_2D: 0x0de1,
        TEXTURE_WRAP_S: 0x2802,
        TEXTURE_WRAP_T: 0x2803,
        CLAMP_TO_EDGE: 0x812f,
        TEXTURE_MIN_FILTER: 0x2801,
        LINEAR: 0x2601,
        UNPACK_PREMULTIPLY_ALPHA_WEBGL: 0x9241,
        COLOR_BUFFER_BIT: 0x4000,
        RGBA: 0x1908,
        UNSIGNED_BYTE: 0x1401,
        TRIANGLES: 0x0004,
      });
    }
    createProgram() {
      return {};
    }
    createShader(type) {
      return { type };
    }
    shaderSource(s, src) {
      s.src = src;
      if (s.type === this.VERTEX_SHADER) this.vertexSource = src;
    }
    compileShader() {}
    getShaderParameter() {
      return true;
    }
    getShaderInfoLog() {
      return "";
    }
    attachShader() {}
    linkProgram() {}
    getProgramParameter() {
      return true;
    }
    getProgramInfoLog() {
      return "";
    }
    useProgram() {}
    createTexture() {
      return {};
    }
    bindTexture() {}
    texParameteri() {}
    pixelStorei() {}
    getUniformLocation(_p, name) {
      return name;
    }
    isContextLost() {
      return false;
    }
    uniform4f(loc, a, b, c, d) {
      this.u[loc] = [a, b, c, d];
    }
    uniform4fv(loc, v) {
      this.u[loc] = [v[0], v[1], v[2], v[3]];
    }
    clear() {
      this.canvas.rec().reset();
    }
    texImage2D(...a) {
      this.texture = a[a.length - 1];
    }
    drawArrays() {
      const src = this.texture;
      if (!(isShim(src))) throw Error("living mascot: unexpected texture");
      const { tex, indices } = meshConstants();
      const pos = meshPositions(this.u.head, this.u.hand, this.u.moves);
      const verts = Skia.MakeVertices(SK.VertexMode.Triangles, pos, tex, undefined, indices, true);
      const pic = src.picture();
      const paint = srcPaint();
      paint.setAntiAlias(false);
      paint.setShader(pic.makeShader(SK.TileMode.Clamp, SK.TileMode.Clamp, SK.FilterMode.Linear, undefined, rect(0, 0, src.width, src.height)));
      this.canvas.rec().sk().drawVertices(verts, SK.BlendMode.Src, paint);
    }
  }

  class ShimCanvas {
    constructor() {
      this.isLivingMascotCanvas = true;
      this.width = 300;
      this.height = 150;
      this.ctx = null;
      this.gl = null;
    }
    getContext(kind, opts) {
      if (kind === "2d") {
        if (!this.ctx) this.ctx = opts && opts.willReadFrequently ? new RasterCtx(this) : new RecordCtx(this);
        return this.ctx;
      }
      if (kind === "webgl2") return (this.gl ??= new GLShim(this));
      return null;
    }
    rec() {
      if (!this.ctx) this.ctx = new RecordCtx(this);
      return this.ctx;
    }
    recorded() {
      return !(this.ctx instanceof RasterCtx);
    }
    picture() {
      return this.rec().picture();
    }
    image() {
      return this.ctx.image();
    }
  }

  return {
    createElement(tag) {
      if (tag !== "canvas") throw Error(`living mascot: no <${tag}> on phones`);
      return new ShimCanvas();
    },
    ShimCanvas,
  };
}

module.exports = { createSkiaDocument, meshPoint, meshPositions, meshConstants, clipSource, VERTEX_SHADER, SK };
