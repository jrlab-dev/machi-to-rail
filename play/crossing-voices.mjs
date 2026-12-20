// Synthesized from measured partials and pulse intervals. No recorded samples.
export const fieldSounds = Object.freeze([
  '電鐘の打音',
  '電子和音（700＋750 Hz）',
  '電子和音（450＋548 Hz）',
  '電子和音（523＋660 Hz）',
  '電子和音（553＋654 Hz）',
  '702 Hzが強い電子音',
  '倍音の強い電子和音',
  '750 Hzが強い電子和音',
]);

const standard = {
  interval: 60 / 130,
  attack: .013, hold: .084, release: .264,
  partials: [[700, .062], [750, .063], [1400, .015], [1500, .019], [2250, .006]],
};
const voices = [
  // Metal modes decay independently. The high inharmonic modes dominate the strike.
  {
    interval: .455,
    attack: .003, hold: 0, release: .30,
    partials: [
      [735, .043, .40], [1364, .036, .29, .001], [1645, .044, .24, .002],
      [2266, .053, .19], [3489, .028, .11, .001], [5290, .009, .038],
    ],
    mechanical: true,
  },
  standard,
  // A small speaker and the lower two-tone alarm observed on a separate sample.
  {
    interval: .52,
    attack: .018, hold: .103, release: .25,
    partials: [[450, .067], [548, .037], [1349, .015], [1644, .004]],
  },
  {
    interval: .60,
    attack: .013, hold: .057, release: .26,
    partials: [[660, .065], [1320, .006], [523, .032, .25, .11], [1046, .017, .24, .18]],
  },
  {
    interval: .479,
    attack: .011, hold: .085, release: .28,
    partials: [[553, .064], [654, .059], [1106, .018], [1309, .023], [1963, .005]],
  },
  {
    interval: .46,
    attack: .013, hold: .083, release: .26,
    partials: [[702, .086], [752, .012], [1404, .010]],
  },
  {
    interval: .452,
    attack: .014, hold: .073, release: .265,
    partials: [[604, .028], [653, .034], [1208, .029], [1306, .027], [1812, .010], [1959, .006]],
  },
  {
    interval: .468,
    attack: .012, hold: .089, release: .25,
    partials: [[700, .048], [750, .075], [1400, .014], [1500, .026], [3000, .006]],
  },
];

export function fieldStrike(ctx, destination, index, beatIndex = 0, volume = 1) {
  const voice = Number.isInteger(index) ? voices[index] || standard : standard;
  const { interval, attack, hold, release, partials, mechanical } = voice;
  const level = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0;
  if (!ctx || !destination || !level) return interval;
  const now = ctx.currentTime + .003;
  const oddStrike = mechanical && Number.isFinite(beatIndex) && Math.trunc(beatIndex) % 2 !== 0;

  for (const [frequency, amplitude, decay = release, delay = 0] of partials) {
    const onset = now + delay;
    const osc = ctx.createOscillator();
    const envelope = ctx.createGain();
    const peak = amplitude * level * (oddStrike ? .91 : 1);
    const floor = peak * .001;
    const full = onset + attack;
    const end = full + hold + decay;

    osc.frequency.setValueAtTime(frequency, onset);
    envelope.gain.setValueAtTime(floor, onset);
    envelope.gain.linearRampToValueAtTime(peak, full);
    if (hold) {
      envelope.gain.linearRampToValueAtTime(peak * .86, full + hold);
      envelope.gain.exponentialRampToValueAtTime(peak * .08, end - .038);
    } else {
      envelope.gain.exponentialRampToValueAtTime(peak * .10, full + decay * .72);
    }
    envelope.gain.exponentialRampToValueAtTime(floor, end);
    envelope.gain.linearRampToValueAtTime(0, end + .004);
    osc.connect(envelope);
    envelope.connect(destination);
    osc.onended = () => {
      osc.disconnect();
      envelope.disconnect();
    };
    osc.start(onset);
    osc.stop(end + .005);
  }

  return interval;
}
