import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from "ogl";
import { useEffect, useRef } from "react";
import "./ReactBitsCircularGallery.css";

const VERTEX = "precision highp float;attribute vec3 position;attribute vec2 uv;uniform mat4 modelViewMatrix;uniform mat4 projectionMatrix;uniform float uTime;uniform float uSpeed;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;p.z=(sin(p.x*4.0+uTime)*1.5+cos(p.y*2.0+uTime)*1.5)*(0.1+uSpeed*0.5);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}";
const FRAGMENT = "precision highp float;uniform vec2 uImageSizes;uniform vec2 uPlaneSizes;uniform sampler2D tMap;uniform float uBorderRadius;varying vec2 vUv;float roundedBoxSDF(vec2 p,vec2 b,float r){vec2 d=abs(p)-b;return length(max(d,vec2(0.0)))+min(max(d.x,d.y),0.0)-r;}void main(){vec2 ratio=vec2(min((uPlaneSizes.x/uPlaneSizes.y)/(uImageSizes.x/uImageSizes.y),1.0),min((uPlaneSizes.y/uPlaneSizes.x)/(uImageSizes.y/uImageSizes.x),1.0));vec2 uv=vec2(vUv.x*ratio.x+(1.0-ratio.x)*0.5,vUv.y*ratio.y+(1.0-ratio.y)*0.5);vec4 color=texture2D(tMap,uv);float d=roundedBoxSDF(vUv-0.5,vec2(0.5-uBorderRadius),uBorderRadius);float alpha=1.0-smoothstep(-0.002,0.002,d);gl_FragColor=vec4(color.rgb,alpha);}";
const TEXT_VERTEX = "attribute vec3 position;attribute vec2 uv;uniform mat4 modelViewMatrix;uniform mat4 projectionMatrix;varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}";
const TEXT_FRAGMENT = "precision highp float;uniform sampler2D tMap;varying vec2 vUv;void main(){vec4 color=texture2D(tMap,vUv);if(color.a<0.1) discard;gl_FragColor=color;}";

function lerp(p1, p2, t) { return p1 + (p2 - p1) * t; }
function debounce(func, wait) { let timeout; return function (...args) { clearTimeout(timeout); timeout = setTimeout(() => func.apply(this, args), wait); }; }
function bindAll(instance) { Object.getOwnPropertyNames(Object.getPrototypeOf(instance)).forEach((key) => { if (key !== "constructor" && typeof instance[key] === "function") instance[key] = instance[key].bind(instance); }); }

function makeFallbackCanvas(text) {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 650;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "#28323a");
  gradient.addColorStop(0.48, "#08233d");
  gradient.addColorStop(1, "#050607");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "rgba(255,255,255,.1)";
  for (let x = 0; x < canvas.width; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke(); }
  for (let y = 0; y < canvas.height; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); }
  ctx.fillStyle = "rgba(255,255,255,.82)";
  ctx.font = "bold 48px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  return canvas;
}

function makeTextTexture(gl, text, font, color) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  ctx.font = font;
  const width = Math.ceil(ctx.measureText(text).width) + 24;
  const height = Math.ceil(parseInt(font, 10) * 1.25) + 18;
  canvas.width = width;
  canvas.height = height;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2);
  const texture = new Texture(gl, { generateMipmaps: false });
  texture.image = canvas;
  return { texture, width, height };
}

class Media {
  constructor({ gl, geometry, scene, image, text, index, length, screen, viewport, bend, textColor, borderRadius, font }) {
    this.gl = gl;
    this.geometry = geometry;
    this.scene = scene;
    this.image = image;
    this.text = text;
    this.index = index;
    this.length = length;
    this.screen = screen;
    this.viewport = viewport;
    this.bend = bend;
    this.textColor = textColor;
    this.borderRadius = borderRadius;
    this.font = font;
    this.extra = 0;
    this.createMesh();
    this.createTitle();
    this.onResize();
  }
  createMesh() {
    const texture = new Texture(this.gl, { generateMipmaps: true });
    texture.image = makeFallbackCanvas(this.text);
    this.program = new Program(this.gl, { depthTest: false, depthWrite: false, vertex: VERTEX, fragment: FRAGMENT, uniforms: { tMap: { value: texture }, uPlaneSizes: { value: [1, 1] }, uImageSizes: { value: [900, 650] }, uSpeed: { value: 0 }, uTime: { value: 100 * Math.random() }, uBorderRadius: { value: this.borderRadius } }, transparent: true });
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => { texture.image = img; this.program.uniforms.uImageSizes.value = [img.naturalWidth, img.naturalHeight]; };
    img.src = this.image;
    this.plane = new Mesh(this.gl, { geometry: this.geometry, program: this.program });
    this.plane.setParent(this.scene);
  }
  createTitle() {
    const data = makeTextTexture(this.gl, this.text, this.font, this.textColor);
    const program = new Program(this.gl, { vertex: TEXT_VERTEX, fragment: TEXT_FRAGMENT, uniforms: { tMap: { value: data.texture } }, transparent: true });
    this.title = new Mesh(this.gl, { geometry: new Plane(this.gl), program });
    this.titleAspect = data.width / data.height;
    this.title.setParent(this.plane);
  }
  onResize({ screen, viewport } = {}) {
    if (screen) this.screen = screen;
    if (viewport) this.viewport = viewport;
    this.scale = this.screen.height / 1500;
    this.plane.scale.y = (this.viewport.height * (900 * this.scale)) / this.screen.height;
    this.plane.scale.x = (this.viewport.width * (700 * this.scale)) / this.screen.width;
    this.plane.program.uniforms.uPlaneSizes.value = [this.plane.scale.x, this.plane.scale.y];
    const titleHeight = this.plane.scale.y * 0.15;
    this.title.scale.set(titleHeight * this.titleAspect, titleHeight, 1);
    this.title.position.y = -this.plane.scale.y * 0.5 - titleHeight * 0.5 - 0.05;
    this.padding = 2;
    this.width = this.plane.scale.x + this.padding;
    this.widthTotal = this.width * this.length;
    this.x = this.width * this.index;
  }
  update(scroll, direction) {
    this.plane.position.x = this.x - scroll.current - this.extra;
    const x = this.plane.position.x;
    const H = this.viewport.width / 2;
    if (this.bend === 0) {
      this.plane.position.y = 0;
      this.plane.rotation.z = 0;
    } else {
      const absBend = Math.abs(this.bend);
      const radius = (H * H + absBend * absBend) / (2 * absBend);
      const effectiveX = Math.min(Math.abs(x), H);
      const arc = radius - Math.sqrt(radius * radius - effectiveX * effectiveX);
      this.plane.position.y = this.bend > 0 ? -arc : arc;
      this.plane.rotation.z = (this.bend > 0 ? -1 : 1) * Math.sign(x) * Math.asin(effectiveX / radius);
    }
    const speed = scroll.current - scroll.last;
    this.program.uniforms.uTime.value += 0.04;
    this.program.uniforms.uSpeed.value = speed;
    const planeOffset = this.plane.scale.x / 2;
    const viewportOffset = this.viewport.width / 2;
    const before = this.plane.position.x + planeOffset < -viewportOffset;
    const after = this.plane.position.x - planeOffset > viewportOffset;
    if (direction === "right" && before) this.extra -= this.widthTotal;
    if (direction === "left" && after) this.extra += this.widthTotal;
  }
}

class GalleryApp {
  constructor(container, options) {
    bindAll(this);
    this.container = container;
    this.options = options;
    this.scrollSpeed = options.scrollSpeed;
    this.scroll = { ease: options.scrollEase, current: 0, target: 0, last: 0 };
    this.onCheckDebounce = debounce(this.onCheck, 200);
    this.renderer = new Renderer({ alpha: true, antialias: true, dpr: Math.min(window.devicePixelRatio || 1, 2) });
    this.gl = this.renderer.gl;
    this.gl.clearColor(0, 0, 0, 0);
    this.container.appendChild(this.gl.canvas);
    this.camera = new Camera(this.gl);
    this.camera.fov = 45;
    this.camera.position.z = 20;
    this.scene = new Transform();
    this.geometry = new Plane(this.gl, { heightSegments: 50, widthSegments: 100 });
    this.onResize();
    const items = (options.items && options.items.length ? options.items : [{ image: "/assets/images/hero-person-cinematic.png", text: "Interface" }, { image: "/assets/images/yao-portrait.jpg", text: "Brand" }]).concat(options.items || []);
    this.medias = items.map((item, index) => new Media({ gl: this.gl, geometry: this.geometry, scene: this.scene, image: item.image, text: item.text, index, length: items.length, screen: this.screen, viewport: this.viewport, bend: options.bend, textColor: options.textColor, borderRadius: options.borderRadius, font: options.font }));
    this.addEventListeners();
    this.update();
  }
  onResize() {
    this.screen = { width: this.container.clientWidth || 1, height: this.container.clientHeight || 1 };
    this.renderer.setSize(this.screen.width, this.screen.height);
    this.camera.perspective({ aspect: this.screen.width / this.screen.height });
    const fov = (this.camera.fov * Math.PI) / 180;
    const height = 2 * Math.tan(fov / 2) * this.camera.position.z;
    this.viewport = { width: height * this.camera.aspect, height };
    if (this.medias) this.medias.forEach((media) => media.onResize({ screen: this.screen, viewport: this.viewport }));
  }
  onWheel(event) { event.preventDefault(); event.stopPropagation(); this.scroll.target += (event.deltaY > 0 ? this.scrollSpeed : -this.scrollSpeed) * 0.2; this.onCheckDebounce(); }
  onDown(event) { event.stopPropagation(); this.isDown = true; this.scroll.position = this.scroll.current; this.start = event.touches ? event.touches[0].clientX : event.clientX; }
  onMove(event) { if (!this.isDown) return; event.stopPropagation(); const x = event.touches ? event.touches[0].clientX : event.clientX; this.scroll.target = this.scroll.position + (this.start - x) * (this.scrollSpeed * 0.025); }
  onUp(event) { event?.stopPropagation?.(); this.isDown = false; this.onCheck(); }
  onCheck() { if (!this.medias?.[0]) return; const width = this.medias[0].width; const itemIndex = Math.round(Math.abs(this.scroll.target) / width); const item = width * itemIndex; this.scroll.target = this.scroll.target < 0 ? -item : item; }
  update() { this.scroll.current = lerp(this.scroll.current, this.scroll.target, this.scroll.ease); const direction = this.scroll.current > this.scroll.last ? "right" : "left"; this.medias.forEach((media) => media.update(this.scroll, direction)); this.renderer.render({ scene: this.scene, camera: this.camera }); this.scroll.last = this.scroll.current; this.raf = requestAnimationFrame(this.update); }
  addEventListeners() { window.addEventListener("resize", this.onResize); this.container.addEventListener("wheel", this.onWheel, { passive: false }); this.container.addEventListener("mousedown", this.onDown); this.container.addEventListener("mousemove", this.onMove); window.addEventListener("mouseup", this.onUp); this.container.addEventListener("touchstart", this.onDown, { passive: true }); this.container.addEventListener("touchmove", this.onMove, { passive: true }); window.addEventListener("touchend", this.onUp); }
  destroy() { cancelAnimationFrame(this.raf); window.removeEventListener("resize", this.onResize); this.container.removeEventListener("wheel", this.onWheel); this.container.removeEventListener("mousedown", this.onDown); this.container.removeEventListener("mousemove", this.onMove); window.removeEventListener("mouseup", this.onUp); this.container.removeEventListener("touchstart", this.onDown); this.container.removeEventListener("touchmove", this.onMove); window.removeEventListener("touchend", this.onUp); this.renderer?.gl?.canvas?.remove(); }
}

export default function ReactBitsCircularGallery({ items, bend = 3, textColor = "#ffffff", borderRadius = 0.05, font = "bold 30px Inter", scrollSpeed = 2, scrollEase = 0.05 }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return undefined;
    let app;
    try { app = new GalleryApp(ref.current, { items, bend, textColor, borderRadius, font, scrollSpeed, scrollEase }); }
    catch { const fallback = document.createElement("div"); fallback.className = "react-bits-fallback"; (items || []).forEach((item) => { const chip = document.createElement("span"); chip.textContent = item.text; fallback.appendChild(chip); }); ref.current.replaceChildren(fallback); }
    return () => app?.destroy();
  }, [items, bend, textColor, borderRadius, font, scrollSpeed, scrollEase]);
  return <div className="react-bits-circular-gallery" ref={ref} />;
}
