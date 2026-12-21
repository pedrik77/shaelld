<script lang="ts">
  import CharacterPortrait from './lib/CharacterPortrait.svelte';
  import { Character, type Emotion, type FaceControls } from './lib/character.svelte';

  const mara = new Character();
  const emotions: Emotion[] = ['neutral', 'curious', 'amused', 'sad', 'angry', 'embarrassed', 'skeptical'];

  const sliders: { key: keyof FaceControls; label: string; min: number; max: number }[] = [
    { key: 'browInnerUp', label: 'Inner brow raise', min: 0, max: 1 },
    { key: 'browDown', label: 'Brow lower', min: 0, max: 1 },
    { key: 'eyeSquint', label: 'Eye squint', min: 0, max: 1 },
    { key: 'eyeWide', label: 'Eye openness', min: 0, max: 1 },
    { key: 'smile', label: 'Smile', min: 0, max: 1 },
    { key: 'frown', label: 'Frown', min: 0, max: 1 },
    { key: 'mouthOpen', label: 'Jaw / mouth open', min: 0, max: 1 },
    { key: 'gazeX', label: 'Gaze horizontal', min: -1, max: 1 },
    { key: 'gazeY', label: 'Gaze vertical', min: -1, max: 1 }
  ];

  const choices = [
    '“I said I would, didn’t I?”',
    '“You don’t look particularly happy to see me.”',
    '[Remain silent]'
  ];

  function choose(index: number) {
    mara.reactTo(index);
  }

  function update(key: keyof FaceControls, event: Event) {
    mara.setControl(key, Number((event.currentTarget as HTMLInputElement).value));
  }
</script>

<svelte:head>
  <title>Expressive Dialogue Lab</title>
  <meta name="description" content="A Svelte 5 and Three.js expressive character dialogue prototype." />
</svelte:head>

<main class="app-shell">
  <header class="topbar">
    <div class="brand-mark">✳</div>
    <div>
      <div class="eyebrow">CHARACTER SYSTEM / PROTOTYPE 001</div>
      <h1>Expressive Dialogue Lab</h1>
    </div>
    <div class="topbar-spacer"></div>
    <span class="live-pill"><i></i> LIVE PREVIEW</span>
  </header>

  <section class="workspace">
    <div class="scene-column">
      <div class="scene-label"><span>01</span> DIALOGUE PREVIEW</div>
      <div class="scene">
        <div class="scene-backdrop">
          <div class="moon"></div>
          <div class="distant-building building-one"></div>
          <div class="distant-building building-two"></div>
          <div class="street"></div>
          <div class="street-light"></div>
        </div>

        <div class="dialogue-card">
          <div class="portrait-wrap">
            <CharacterPortrait controls={mara.controls} />
            <div class="portrait-shade"></div>
            <div class="portrait-tag"><span class="online-dot"></span> CHARACTER PORTRAIT</div>
          </div>
          <div class="dialogue-content">
            <div class="speaker-row">
              <div>
                <div class="speaker-name">{mara.name}</div>
                <div class="speaker-role">{mara.role}</div>
              </div>
              <span class="chapter-tag">EVENING · 21:43</span>
            </div>
            <p class="dialogue-line">“{mara.line}”</p>
            <div class="choices">
              {#each choices as choice, i}
                <button class:chosen={mara.response === i + 1} onclick={() => choose(i)}>
                  <span class="choice-index">0{i + 1}</span>
                  <span>{choice}</span>
                  <span class="choice-arrow">↗</span>
                </button>
              {/each}
            </div>
            <div class="card-footer"><span>YOUR TURN</span><span>CLICK A RESPONSE TO CONTINUE</span></div>
          </div>
        </div>
        <div class="scene-caption">A SMALL MOMENT, SOMEWHERE IN THE CITY.</div>
      </div>
    </div>

    <aside class="control-column">
      <div class="scene-label"><span>02</span> EXPRESSION CONTROLS</div>
      <section class="panel">
        <div class="panel-heading">
          <div>
            <div class="eyebrow">SEMANTIC EXPRESSION</div>
            <h2>Emotional state</h2>
          </div>
          <button class="reset-button" onclick={() => mara.reset()}>↺ Reset</button>
        </div>
        <div class="emotion-grid">
          {#each emotions as emotion}
            <button class:active={mara.emotion === emotion} onclick={() => mara.setEmotion(emotion)}>
              {emotion}
            </button>
          {/each}
        </div>
        <div class="section-rule"></div>
        <div class="panel-heading controls-heading">
          <div>
            <div class="eyebrow">LOW-LEVEL PARAMETERS</div>
            <h2>Facial action</h2>
          </div>
          <span class="parameter-count">09 CHANNELS</span>
        </div>
        <div class="sliders">
          {#each sliders as slider}
            <label class="slider-row">
              <span>{slider.label}</span>
              <output>{mara.controls[slider.key].toFixed(2)}</output>
              <input
                type="range"
                min={slider.min}
                max={slider.max}
                step="0.01"
                value={mara.controls[slider.key]}
                oninput={(event) => update(slider.key, event)}
              />
            </label>
          {/each}
        </div>
        <div class="panel-note">
          <span class="note-icon">↳</span>
          Presets set a starting pose. Individual channels remain editable, so you can create asymmetrical and mixed expressions.
        </div>
      </section>
      <div class="system-status">
        <span class="status-pip"></span>
        <span>RENDERER ACTIVE</span>
        <span class="status-separator">/</span>
        <span>THREE.JS</span>
        <span class="status-separator">/</span>
        <span>SVELTE 5</span>
      </div>
    </aside>
  </section>
  <footer>
    <span>EXPRESSIVE DIALOGUE LAB</span>
    <span>BUILT FOR EXPERIMENTATION · 2026</span>
  </footer>
</main>