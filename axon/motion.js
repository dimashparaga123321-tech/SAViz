/* global THREE */
const canvas = document.querySelector('#bg');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 760px)');

const quadVertex = `
varying vec2 uv0;
void main() {
  uv0 = uv;
  gl_Position = vec4(position.xy, 0., 1.);
}`;

const fluidFragment = `
varying vec2 uv0;
uniform sampler2D field, velocity, auxiliary;
uniform vec2 pixel, start, end, force;
uniform float aspect, radius, decay, dt;
uniform int mode;
void main() {
  vec4 c = texture2D(field, uv0);
  vec2 x = vec2(pixel.x, 0.), y = vec2(0., pixel.y);
  vec4 l = texture2D(field, uv0-x), r = texture2D(field, uv0+x);
  vec4 b = texture2D(field, uv0-y), t = texture2D(field, uv0+y);
  vec2 value = vec2(0.);
  if (mode == 0) {
    vec2 p = (uv0-start) * vec2(aspect,1.), segment = (end-start) * vec2(aspect,1.);
    p -= segment * clamp(dot(p,segment) / max(dot(segment,segment),1e-8),0.,1.);
    float distance = length(p) / max(radius, .001);
    value = c.xy + force * exp(-distance*distance) * (1.-smoothstep(.85,1.55,distance));
  } else if (mode == 1) {
    value.x = .5 * (r.y-l.y-t.x+b.x);
  } else if (mode == 2) {
    vec2 gradient = .5 * vec2(abs(t.x)-abs(b.x),abs(r.x)-abs(l.x));
    gradient *= 30. * c.x / max(length(gradient),1e-5);
    value = clamp(texture2D(velocity, uv0).xy + dt * gradient * vec2(1.,-1.), -1200., 1200.);
  } else if (mode == 3) {
    value.x = .5 * (r.x-l.x+t.y-b.y);
  } else if (mode == 4) {
    value.x = c.x * decay;
  } else if (mode == 5) {
    value.x = .25 * (l.x+r.x+b.x+t.x-texture2D(auxiliary,uv0).x);
  } else if (mode == 6) {
    value = c.xy - .5 * vec2(texture2D(auxiliary,uv0+x).x-texture2D(auxiliary,uv0-x).x,
                              texture2D(auxiliary,uv0+y).x-texture2D(auxiliary,uv0-y).x);
  } else {
    vec2 back = uv0 - dt * texture2D(velocity,uv0).xy / 256.;
    value = texture2D(field,back).xy * decay;
  }
  gl_FragColor = vec4(value,0.,1.);
}`;

const particleFragment = `
varying vec2 uv0;
uniform sampler2D positions, origins;
uniform float time, hz;
float surface(vec3 p) {
  if (length(p) > .8) return length(p) - .7;
  const float shapeScale = .79;
  p /= shapeScale;
  vec2 plane = p.xy;
  float a = atan(plane.y, plane.x + .000001);
  float r = length(plane);
  float ring = .418 + .062 * cos(2.*a-.65) + .038 * sin(3.*a+.9);
  float depth = sqrt(p.z*p.z+.0215)-sqrt(.012);
  vec2 q = vec2(r-ring, depth - (.075 + .048*sin(2.*a+1.) + .026*cos(a-.3)));
  float thickness = .129 + .060*cos(a+1.1) + .028*cos(3.*a-.4);
  return (length(q*vec2(1.,1.24)) - thickness) * shapeScale;
}
vec3 curl(vec3 p) {
  float x = cos(1.7*p.y+p.z);
  float y = cos(1.4*p.z+p.x);
  float z = cos(1.6*p.x+p.y);
  return normalize(vec3(
    z - 1.4*y,
    x - 1.6*z,
    y - 1.7*x
  ) + .0001);
}
void main() {
  vec3 p = texture2D(positions,uv0).xyz;
  vec3 origin = texture2D(origins,uv0).xyz;
  if (length(p) > .79) p *= .5;
  p += curl(p*.1 + time*.05) * .0002 * hz;
  vec2 e = vec2(.001,0.);
  vec3 gradient = vec3(surface(p+e.xyy)-surface(p-e.xyy),
                       surface(p+e.yxy)-surface(p-e.yxy),
                       surface(p+e.yyx)-surface(p-e.yyx));
  gradient = normalize(gradient + .0000001);
  p += cross(normalize(p+.000001),gradient) * .0005 * hz;
  p -= gradient * surface(p) * (.13 * hz);
  p += (origin-p)*.0002*hz;
  gl_FragColor = vec4(p,1.);
}`;

const pointVertex = `
attribute vec4 random;
uniform sampler2D positions, flow, density;
uniform vec2 viewport;
uniform float time, dpr;
varying vec4 seed;
varying float scale;
void main() {
  seed = random;
  vec3 p = texture2D(positions,position.xy).xyz;
  p *= mix(1.,1.5,pow(random.y,150.));
  vec4 view = modelViewMatrix * vec4(p,1.);
  float d = -view.z;
  scale = smoothstep(3.,15.,d) * mix(.5,1.,random.z);
  gl_Position = projectionMatrix * view;
  // Apply the fluid as a temporary offset. It cannot change the resting cloud.
  vec2 screen = gl_Position.xy / gl_Position.w * .5 + .5;
  float ink = smoothstep(.015,.65,texture2D(density,screen).x);
  vec2 velocity = texture2D(flow,screen).xy;
  vec2 offset = velocity * min(.42,12. / max(length(velocity),.001));
  gl_Position.xy += 2. * offset / viewport * gl_Position.w * ink * mix(.35,1.,random.w);
  gl_PointSize = clamp(.08*dpr*scale*(1000./max(d,.1)),1.,9.*dpr);
}`;

const pointFragment = `
uniform sampler2D matcap;
uniform float time, brightness;
varying vec4 seed;
varying float scale;
void main() {
  vec2 p = gl_PointCoord-.5;
  if (dot(p,p) > .25 || scale < .1) discard;
  float a = sin(time+seed.z*20.)*.5+1.;
  vec2 rotated = mat2(cos(a),-sin(a),sin(a),cos(a))*p+.5;
  float shade = texture2D(matcap,rotated).r;
  float sparkle = .5+(.4+sin(time*4.+seed.y*20.))*pow(seed.z,10.)*2.5;
  vec3 color = mix(vec3(seed.x*.135), vec3(.6,.45,1.),pow(seed.z,115.));
  float edge = 1.-smoothstep(.10,.25,dot(p,p));
  gl_FragColor = vec4(color * max(.2,sparkle) * mix(.35,1.,shade) * edge * brightness,1.);
}`;

function startMotion() {
  if (!globalThis.THREE) return;
  if (!canvas.getContext('webgl2')) {
    drawFallback(canvas);
    return;
  }
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false });
  renderer.setClearColor(0x000000, 1);
  const context = renderer.getContext();
  if (!context.getExtension('EXT_color_buffer_float')) {
    const fallback = canvas.cloneNode();
    canvas.replaceWith(fallback);
    renderer.dispose();
    drawFallback(fallback);
    return;
  }

  const makeTarget = (size, type, filter) => new THREE.WebGLRenderTarget(size, size, {
    type, minFilter: filter, magFilter: filter, depthBuffer: false, stencilBuffer: false,
  });
  const makePair = (size, type, filter) => ({
    read: makeTarget(size, type, filter),
    write: makeTarget(size, type, filter),
    swap() { [this.read, this.write] = [this.write, this.read]; },
  });
  const fluidPair = size => makePair(size, THREE.HalfFloatType, THREE.LinearFilter);
  const velocity = fluidPair(256);
  const dye = fluidPair(512);
  const pressure = fluidPair(256);
  const curlField = makeTarget(256, THREE.HalfFloatType, THREE.NearestFilter);
  const divergence = makeTarget(256, THREE.HalfFloatType, THREE.NearestFilter);
  const quadCamera = new THREE.Camera();
  const quadScene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  quadScene.add(quad);
  const material = (fragmentShader, uniforms) => new THREE.ShaderMaterial({
    vertexShader: quadVertex, fragmentShader, uniforms, depthTest: false, depthWrite: false,
  });
  const fluid = material(fluidFragment, {
    field: { value: null }, velocity: { value: null }, auxiliary: { value: null },
    pixel: { value: new THREE.Vector2() }, start: { value: new THREE.Vector2() },
    end: { value: new THREE.Vector2() }, force: { value: new THREE.Vector2() },
    radius: { value: 0 }, aspect: { value: 1 }, decay: { value: 1 }, dt: { value: 1/60 },
    mode: { value: 0 },
  });
  const particleStep = material(particleFragment, {
    positions: { value: null }, origins: { value: null },
    time: { value: 0 }, hz: { value: 1 },
  });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 1000);
  camera.position.set(-1.17, 0, 6);
  const group = new THREE.Group();
  group.position.set(.343, .16, -1);
  group.rotation.set(...[-28.4,390,4.92].map(THREE.MathUtils.degToRad));
  group.scale.set(5, 5, 6);
  scene.add(group);

  function pass(shader, target) {
    quad.material = shader;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, quadCamera);
  }

  function clearTarget(target) {
    renderer.setRenderTarget(target);
    renderer.clear();
  }
  for (const pair of [velocity, pressure, dye]) {
    clearTarget(pair.read);
    clearTarget(pair.write);
  }

  function fluidPass(mode, field, target, decay = 1, transport = field, auxiliary = field) {
    const u = fluid.uniforms;
    u.mode.value = mode;
    u.field.value = field.texture;
    u.velocity.value = transport.texture;
    u.auxiliary.value = auxiliary.texture;
    u.decay.value = decay;
    u.pixel.value.set(1/field.width, 1/field.height);
    pass(fluid, target);
  }

  function evolve(pair, mode, decay, transport, auxiliary) {
    fluidPass(mode, pair.read, pair.write, decay, transport, auxiliary);
    pair.swap();
  }

  const matcap = new THREE.DataTexture(spherePixels(),64,64);
  matcap.needsUpdate = true;
  matcap.minFilter = matcap.magFilter = THREE.LinearFilter;
  const pointMaterial = new THREE.ShaderMaterial({
    uniforms: {
      positions: { value: null }, flow: { value: null }, density: { value: null },
      viewport: { value: new THREE.Vector2() }, matcap: { value: matcap }, time: { value: 0 }, dpr: { value: 1 },
      brightness: { value: 1 },
    },
    vertexShader: pointVertex, fragmentShader: pointFragment,
    transparent: true, blending: THREE.AdditiveBlending, depthTest: true, depthWrite: false,
  });
  const copy = material('varying vec2 uv0; uniform sampler2D source; void main(){gl_FragColor=texture2D(source,uv0);}', { source: { value: null } });
  let particles, origins, points;

  function seedPoints() {
    if (particles) {
      particles.read.dispose();
      particles.write.dispose();
      origins.dispose();
      group.remove(points);
      points.geometry.dispose();
    }
    const size = mobile.matches ? 128 : 512;
    const count = size * size;
    const seed = new Float32Array(count * 4);
    const random = new Float32Array(count * 4);
    const uv = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      uv[i*3] = (i%size+.5)/size;
      uv[i*3+1] = (Math.floor(i/size)+.5)/size;
      for (let c = 0; c < 4; c++) {
        seed[i*4+c] = c === 3 ? 1 : Math.random()*2-1;
        random[i*4+c] = Math.random();
      }
    }
    origins = new THREE.DataTexture(seed, size, size, THREE.RGBAFormat, THREE.FloatType);
    origins.needsUpdate = true;
    particles = makePair(size, THREE.FloatType, THREE.NearestFilter);
    copy.uniforms.source.value = origins;
    pass(copy, particles.read);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(uv, 3));
    geometry.setAttribute('random', new THREE.BufferAttribute(random, 4));
    points = new THREE.Points(geometry, pointMaterial);
    points.frustumCulled = false;
    group.add(points);
    particleStep.uniforms.origins.value = origins;
    canvas.dataset.particles = String(count);
  }

  const pointer = new THREE.Vector2(.5,.5);
  let lastPointer = null;
  let pending = null;
  let width, height, lastFrame, animation, frameTime = 0, quiet = 0;

  function resize() {
    width = innerWidth;
    height = innerHeight;
    const ratio = Math.min(devicePixelRatio,2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width,height,false);
    camera.aspect = width/height;
    camera.position.z = mobile.matches ? Math.max(6,7.6/Math.max(.5,camera.aspect)) : 6;
    group.position.y = mobile.matches ? 1.22 : .16;
    camera.updateProjectionMatrix();
    pointMaterial.uniforms.viewport.value.set(width,height);
    pointMaterial.uniforms.dpr.value = ratio;
    pointMaterial.uniforms.brightness.value = mobile.matches ? 1.8 : 1;
    fluid.uniforms.aspect.value = width/height;
  }

  function pointerMove(event) {
    if (reducedMotion.matches) return;
    const now = performance.now();
    const x = event.clientX/width;
    const y = 1-event.clientY/height;
    if (lastPointer) {
      pending = { x, y, start: pending?.start ?? lastPointer, now, touch: event.pointerType === 'touch' };
    }
    lastPointer = { x, y, now };
    pointer.set(x,y);
  }

  function simulateFluid() {
    if (pending) {
      const { x, y, start, now, touch } = pending;
      const dx = (x-start.x)*width, dy = (y-start.y)*height;
      const distance = Math.hypot(dx,dy);
      pending = null;
      if (distance > .01) {
        const u = fluid.uniforms;
        u.start.value.set(now-start.now>50 ? x : start.x,now-start.now>50 ? y : start.y);
        u.end.value.set(x,y);
        u.radius.value = (touch ? .08 : .06) * Math.min(distance/5,1);
        const force = 2.8 * Math.min(1,18/distance);
        u.force.value.set(dx*force,dy*force);
        evolve(velocity,0);
        u.force.value.set(1,1);
        evolve(dye,0);
        quiet = 140;
      }
    }
    if (quiet <= 0) return;
    quiet--;
    fluidPass(1,velocity.read,curlField);
    fluidPass(2,curlField,velocity.write,1,velocity.read);
    velocity.swap();
    fluidPass(3,velocity.read,divergence);
    evolve(pressure,4,.95);
    for (let i = 0; i < 5; i++) evolve(pressure,5,1,pressure.read,divergence);
    evolve(velocity,6,1,velocity.read,pressure.read);
    evolve(velocity,7,.98);
    evolve(dye,7,.97,velocity.read);
    if (!quiet) {
      for (const pair of [velocity, pressure, dye]) clearTarget(pair.read);
    }
  }

  function render(now) {
    const hz = lastFrame ? Math.min((now-lastFrame)/1000*60,2) : 1;
    lastFrame = now;
    frameTime += hz/60;
    const rest = reducedMotion.matches;
    camera.position.x += (-1.17-(pointer.x*2-1)*.24-camera.position.x)*.05;
    camera.position.y += ((1-pointer.y*2)*.34-camera.position.y)*.05;
    camera.lookAt(0,0,0);
    camera.updateMatrixWorld();
    if (!rest) simulateFluid();
    const u = particleStep.uniforms;
    u.hz.value = hz;
    u.time.value = frameTime;
    for (let i = 0; i < (rest ? 40 : 1); i++) {
      u.positions.value = particles.read.texture;
      pass(particleStep,particles.write);
      particles.swap();
    }
    pointMaterial.uniforms.positions.value = particles.read.texture;
    pointMaterial.uniforms.flow.value = velocity.read.texture;
    pointMaterial.uniforms.density.value = dye.read.texture;
    pointMaterial.uniforms.time.value = frameTime;
    renderer.setRenderTarget(null);
    renderer.render(scene,camera);
    if (!rest) animation = requestAnimationFrame(render);
  }

  function restart() {
    cancelAnimationFrame(animation);
    resize();
    seedPoints();
    pointer.set(.5,.5);
    pending = lastPointer = null;
    quiet = frameTime = 0;
    for (const pair of [velocity, pressure, dye]) clearTarget(pair.read);
    lastFrame = undefined;
    render(performance.now());
  }
  addEventListener('pointermove',pointerMove,{ passive: true });
  addEventListener('pointerdown',event => {
    if (event.pointerType === 'touch') lastPointer = null;
    pointerMove(event);
  },{ passive: true });
  addEventListener('resize',() => {
    resize();
    if (reducedMotion.matches) render(performance.now());
  });
  mobile.addEventListener('change',restart);
  reducedMotion.addEventListener('change',restart);
  restart();
}

function spherePixels() {
  const pixels = new Uint8Array(64*64*4);
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      const u = (x+.5)/32-1, v = (y+.5)/32-1;
      const depth = Math.sqrt(Math.max(0,1-u*u-v*v));
      const light = 255*(.24+.76*Math.max(0,-.34*u+.43*v+.81*depth));
      pixels.set([light,light,light,255],(y*64+x)*4);
    }
  }
  return pixels;
}

function drawFallback(target) {
  const ctx = target.getContext('2d');
  if (!ctx) return;
  const seeds = Array.from({ length: 9500 }, () => [Math.random()*Math.PI*2,Math.random()*Math.PI*2,Math.random()]);
  function resize() {
    target.width = innerWidth;
    target.height = innerHeight;
    const scale = Math.min(innerWidth*.29,innerHeight*.41);
    ctx.clearRect(0,0,innerWidth,innerHeight);
    for (const [a,b,light] of seeds) {
      const radius = 1+.17*Math.sin(a*3)+.29*Math.cos(b);
      ctx.fillStyle = light>.985 ? 'rgba(170,136,255,.4)' : `rgba(230,232,240,${light*.26})`;
      ctx.fillRect(innerWidth*.52+scale*radius*Math.cos(a),innerHeight*(mobile.matches?.38:.47)+scale*(radius*Math.sin(a)*.78+.22*Math.sin(b)),1,1);
    }
  }
  addEventListener('resize',resize);
  resize();
}

startMotion();
