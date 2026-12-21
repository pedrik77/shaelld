<script lang="ts">
  import { onMount } from 'svelte';
  import * as THREE from 'three';
  import type { FaceControls } from './character.svelte';

  let { controls }: { controls: FaceControls } = $props();
  let host: HTMLDivElement;
  let ready = $state(false);

  onMount(() => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera( thirtyFive, 1, 0.1, 100);
    camera.position.set(0, 0.05, 5.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffe7d2, 0x526078, 2.0));
    const key = new THREE.DirectionalLight(0xffdfc4, 3.1);
    key.position.set(-3, 4, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x82b9ff, 2.2);
    rim.position.set(3, 1, -3);
    scene.add(rim);

    const material = (color: number, roughness = 0.82) =>
      new THREE.MeshStandardMaterial({ color, roughness, flatShading: true });

    const skin = material(0xd99c78);
    const hair = material(0x292333);
    const dark = material(0x302633);
    const eyeWhite = material(0xf4eee6);
    const iris = material(0x547b78, 0.35);
    const lip = material(0x995b5d);
    const shirt = material(0x526d78);

    const actor = new THREE.Group();
    scene.add(actor);

    // Neck and shoulders
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.95, 8), skin);
    neck.position.set(0, -1.12, -0.02);
    actor.add(neck);
    const shoulders = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), shirt);
    shoulders.scale.set(1.42, 0.62, 0.55);
    shoulders.position.set(0, -1.62, -0.12);
    actor.add(shoulders);

    // Head: intentionally stylised low-poly portrait base.
    const head = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 20), skin);
    head.scale.set(0.79, 1.08, 0.68);
    head.position.set(0, 0.12, 0);
    actor.add(head);

    // Hair cap and side locks
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hair);
    cap.scale.set(0.83, 0.91, 0.72);
    cap.position.set(0, 0.43, -0.015);
    actor.add(cap);
    for (const side of [-1, 1]) {
      const lock = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), hair);
      lock.scale.set(0.19, 0.67, 0.55);
      lock.position.set(side * 0.68, 0.08, 0.02);
      actor.add(lock);
    }

    // Eyes and their pupils are grouped so gaze can move independently.
    const eyes: THREE.Group[] = [];
    const brows: THREE.Mesh[] = [];
    const eyeY = 0.28;
    for (const side of [-1, 1]) {
      const eyeGroup = new THREE.Group();
      eyeGroup.position.set(side * 0.32, eyeY, 0.575);
      actor.add(eyeGroup);
      const white = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 8), eyeWhite);
      white.scale.set(1.15, 0.72, 0.42);
      eyeGroup.add(white);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.073, 12, 8), iris);
      pupil.position.set(0, 0, 0.055);
      eyeGroup.add(pupil);
      const pupilCore = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), dark);
      pupilCore.position.set(0, 0, 0.105);
      eyeGroup.add(pupilCore);
      eyes.push(eyeGroup);

      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.075, 0.09), hair);
      brow.position.set(side * 0.32, eyeY + 0.24, 0.58);
      brow.rotation.z = side * -0.05;
      actor.add(brow);
      brows.push(brow);
    }

    // Nose and mouth elements are separate so they can be animated.
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), skin);
    nose.scale.set(0.72, 1.35, 1.15);
    nose.position.set(0, -0.02, 0.68);
    actor.add(nose);

    const mouthGroup = new THREE.Group();
    mouthGroup.position.set(0, -0.43, 0.626);
    actor.add(mouthGroup);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.055, 0.045), lip);
    mouthGroup.add(mouth);
    const lowerLip = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.035, 0.035), material(0xb87575));
    lowerLip.position.y = -0.055;
    mouthGroup.add(lowerLip);

    // A subtle ear on each side.
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), skin);
      ear.scale.set(0.48, 1, 0.55);
      ear.position.set(side * 0.78, 0.02, 0.02);
      actor.add(ear);
    }

    const target = { ...controls };
    let current = { ...controls };
    let frame = 0;
    const clock = new THREE.Clock();

    const resize = () => {
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const animate = () => {
      frame = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const smoothing = 1 - Math.exp(-dt * 8);

      for (const key of Object.keys(target) as (keyof FaceControls)[]) {
        target[key] = controls[key];
        current[key] += (target[key] - current[key]) * smoothing;
      }

      actor.rotation.y += (0 - actor.rotation.y) * smoothing;
      actor.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.018;

      // Brows: inner raise and brow compression.
      brows[0].position.y = eyeY + 0.24 + current.browInnerUp * 0.13 - current.browDown * 0.12;
      brows[1].position.y = eyeY + 0.24 + current.browInnerUp * 0.13 - current.browDown * 0.12;
      brows[0].rotation.z = 0.12 + current.browDown * 0.2;
      brows[1].rotation.z = -0.12 - current.browDown * 0.2;

      // Eye openness is approximated by vertical scaling; gaze moves pupils via group position.
      const eyeScale = Math.max(0.48, 1 + current.eyeWide * 0.38 - current.eyeSquint * 0.48);
      eyes.forEach((eye) => {
        eye.scale.y += (eyeScale - eye.scale.y) * smoothing;
        eye.position.x = (eye === eyes[0] ? -0.32 : 0.32) + current.gazeX * 0.075;
        eye.position.y = eyeY + current.gazeY * 0.06;
      });

      // Smile/frown and mouth opening.
      const smile = current.smile;
      const frown = current.frown;
      mouth.scale.y = Math.max(0.55, 1 + current.mouthOpen * 3.8 - smile * 0.12);
      mouth.scale.x = 1 + smile * 0.22;
      mouth.position.y = (smile * 0.035) - (frown * 0.025);
      mouth.rotation.z = 0;
      lowerLip.position.y = -0.055 - current.mouthOpen * 0.045;
      lowerLip.scale.y = 1 + current.mouthOpen;

      renderer.render(scene, camera);
    };
    animate();
    ready = true;

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((item) => item.dispose());
        }
      });
      renderer.domElement.remove();
    };
  });

  const thirtyFive = 35;
</script>

<div class="portrait-stage" bind:this={host}>
  {#if !ready}
    <div class="loading">Preparing portrait…</div>
  {/if}
</div>

<style>
  .portrait-stage { position: absolute; inset: 0; overflow: hidden; }
  .portrait-stage :global(canvas) { display: block; width: 100%; height: 100%; }
  .loading { position: absolute; inset: 0; display: grid; place-items: center; color: #b7c1ce; font-size: 0.8rem; }
</style>