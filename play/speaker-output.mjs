// One final mix per context. The recording branch stays upstream of this node.
const outputs = new WeakMap();
const media = new WeakMap();
const mobile = globalThis.railQuietDisplay===true || /Android|iPhone|iPad|iPod|SmartTV|REGZA/i.test(globalThis.navigator?.userAgent || '') ||
  (globalThis.navigator?.maxTouchPoints || 0) > 0;
export function speakerOutput(ctx) {
  if (outputs.has(ctx)) return outputs.get(ctx);
  const shape = ctx.createWaveShaper();
  // Map the two endpoints to +/-1. Values outside the curve saturate too,
  // including single-sample peaks that a compressor's attack can miss.
  const curve = new Float32Array(1025);
  const knee = mobile ? 5 : 10;
  for (let i=0; i<curve.length; i++) curve[i] = Math.tanh((i/512-1)*knee);
  shape.curve = curve;
  const ceiling = ctx.createGain();
  ceiling.gain.value = mobile ? .01 : .08;
  shape.connect(ceiling);
  ceiling.connect(ctx.destination);
  outputs.set(ctx,shape);
  return shape;
}

// Muted until the media element has a bounded output. No native fallback.
export function routeMedia(element,ctx,output) {
  if (media.has(element)) return media.get(element);
  element.muted=true;
  element.disableRemotePlayback=true;
  try {
    const source=ctx.createMediaElementSource(element);
    source.connect(output || speakerOutput(ctx));
    media.set(element,source);
    return source;
  } catch { return null; }
}
let previewContext;
export function previewSound(element) {
  try {
    previewContext ??= new (window.AudioContext || window.webkitAudioContext)();
    const first=!media.has(element);
    if(routeMedia(element,previewContext)) {
      if(first)element.muted=false;
      previewContext.resume().catch(()=>{});
    }
  } catch { element.muted=true; }
}
