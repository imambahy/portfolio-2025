"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// The laptop's security-camera feed, made to look like a real one: while it's mounted it takes
// over the render. The room is drawn from the camera in the corner into a small 640x360 frame at
// about 15 fps (cheap cameras are low-res and stutter), then shown full screen through a lens
// shader: barrel distortion of a wide security lens, a touch of colour fringing, line jitter, auto
// gain, black and white with a faint green cast, grain, scanlines and a vignette. At night the
// camera switches to infrared: brighter and flatter. `glitch` tears the picture in a burst when it
// starts and stops (the scare), with a light tremor in between.

const vert = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const frag = `
uniform sampler2D feed; uniform float time; uniform float night; uniform float glitch;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r2 = dot(p, p);
  // barrel distortion, zoomed so the curved edges still fill the screen
  vec2 uv = (p * (1.0 + 0.16 * r2 + 0.05 * r2 * r2)) / 1.28 * 0.5 + 0.5;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
  float frame = floor(time * 15.0);
  float line = floor(uv.y * 360.0);
  // line jitter, and whole bands torn sideways during the glitch
  uv.x += (hash(vec2(line, frame)) - 0.5) * (0.0016 + glitch * 0.02);
  uv.x += glitch * step(0.82, hash(vec2(floor(uv.y * 18.0), frame))) * (hash(vec2(frame, 3.0)) - 0.5) * 0.12;
  float fringe = 0.0012 + glitch * 0.006;
  vec3 c = vec3(texture2D(feed, uv + vec2(fringe, 0.0)).r, texture2D(feed, uv).g, texture2D(feed, uv - vec2(fringe, 0.0)).b);
  // auto gain, then grey; infrared at night lifts the darks
  float l = dot(c * 1.7, vec3(0.299, 0.587, 0.114));
  l = mix(l, pow(clamp(l * 3.0, 0.0, 1.0), 0.7), night);
  vec3 col = vec3(l) * vec3(0.93, 1.0, 0.93);
  // grain, scanlines, vignette
  col += (hash(vUv * vec2(1280.0, 720.0) + fract(time * 7.0) * 100.0) - 0.5) * (0.12 + glitch * 0.25);
  col *= 0.9 + 0.1 * sin(vUv.y * 720.0 * 3.14159);
  col *= smoothstep(1.35, 0.45, length(p));
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  #include <colorspace_fragment>
}`;

export default function CctvFeed({ night, glitch }: { night: boolean; glitch: boolean }) {
  const { gl, scene, camera } = useThree();
  const target = useMemo(() => new THREE.WebGLRenderTarget(640, 360), []);
  const post = useMemo(() => {
    const material = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: { feed: { value: target.texture }, time: { value: 0 }, night: { value: 0 }, glitch: { value: 0 } },
      depthTest: false,
      depthWrite: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    const s = new THREE.Scene();
    s.add(quad);
    return { scene: s, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), material };
  }, [target]);
  useEffect(
    () => () => {
      target.dispose();
      post.material.dispose();
    },
    [target, post]
  );

  const since = useRef(1);
  const was = useRef(false);
  // priority 1: runs after the player has placed the camera, and replaces the normal render
  useFrame(({ clock }, dt) => {
    since.current += dt;
    if (since.current >= 1 / 15) {
      since.current = 0;
      gl.setRenderTarget(target);
      gl.render(scene, camera);
      gl.setRenderTarget(null);
    }
    const u = post.material.uniforms;
    u.time.value = clock.elapsedTime;
    u.night.value = night ? 1 : 0;
    // the glitch hits hard for a moment, then settles to a light tremor so what's behind you shows
    if (glitch !== was.current) {
      was.current = glitch;
      u.glitch.value = 1;
    }
    u.glitch.value += ((glitch ? 0.12 : 0) - u.glitch.value) * Math.min(1, dt * 4);
    gl.render(post.scene, post.camera);
  }, 1);
  return null;
}
