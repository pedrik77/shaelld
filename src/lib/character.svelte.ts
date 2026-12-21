export type FaceControls = {
  browInnerUp: number;
  browDown: number;
  eyeSquint: number;
  eyeWide: number;
  smile: number;
  frown: number;
  mouthOpen: number;
  gazeX: number;
  gazeY: number;
};

export type Emotion = 'neutral' | 'curious' | 'amused' | 'sad' | 'angry' | 'embarrassed' | 'skeptical';

const neutral: FaceControls = {
  browInnerUp: 0.08,
  browDown: 0,
  eyeSquint: 0,
  eyeWide: 0,
  smile: 0,
  frown: 0,
  mouthOpen: 0,
  gazeX: 0,
  gazeY: 0
};

const presets: Record<Emotion, FaceControls> = {
  neutral,
  curious: { ...neutral, browInnerUp: 0.75, eyeWide: 0.38, mouthOpen: 0.08, gazeX: 0.12 },
  amused: { ...neutral, browInnerUp: 0.18, eyeSquint: 0.24, smile: 0.82, gazeX: -0.08 },
  sad: { ...neutral, browInnerUp: 0.62, frown: 0.58, eyeSquint: 0.12, gazeY: -0.28 },
  angry: { ...neutral, browDown: 0.78, eyeSquint: 0.55, frown: 0.32, mouthOpen: 0.02 },
  embarrassed: { ...neutral, smile: 0.28, eyeSquint: 0.16, gazeX: 0.38, gazeY: -0.35 },
  skeptical: { ...neutral, browInnerUp: 0.48, browDown: 0.2, eyeSquint: 0.42, smile: 0.12, gazeX: 0.3 }
};

export class Character {
  readonly name = 'Mara';
  readonly role = 'The returning stranger';

  emotion = $state<Emotion>('neutral');
  controls = $state<FaceControls>({ ...neutral });
  line = $state("You actually came back.");
  response = $state(0);

  setEmotion(emotion: Emotion) {
    this.emotion = emotion;
    Object.assign(this.controls, presets[emotion]);
  }

  setControl<K extends keyof FaceControls>(key: K, value: number) {
    this.controls[key] = value;
  }

  reactTo(choice: number) {
    this.response = choice + 1;
    if (choice === 0) {
      this.line = "I wasn't sure you'd remember your promise.";
      this.setEmotion('amused');
    } else if (choice === 1) {
      this.line = "Maybe I'm just trying to decide whether I trust you.";
      this.setEmotion('skeptical');
    } else {
      this.line = "…";
      this.setEmotion('sad');
    }
  }

  reset() {
    this.setEmotion('neutral');
    this.line = "You actually came back.";
  }
}