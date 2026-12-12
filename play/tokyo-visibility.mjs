// A station camera can be on the island platform underground. Only the
// manual tour, orbit or a surface station needs the above-ground panorama.
export function tokyoVisibility(body,mode,tour=false){
  const h=body?.[3]??0;
  const overview=mode==='orbit'||(mode==='station'&&(tour||h>1));
  return {
    overview,
    prepare:overview||h>0,
    show:overview||h>2.8,
    interior:!overview&&h<6
  };
}

// Keep a margin beyond the visible sections so small movements at a
// boundary do not repeatedly build and destroy the same piece of track.
export function tokyoSectionState(center,body,overview){
  if(overview)return center[3]>0?'show':'hold';
  if(!body)return 'hold';
  const distance=Math.hypot(center[0]-body[0],center[1]-body[1]);
  if(distance<600)return 'show';
  return distance<860?'hold':'drop';
}

export const tokyoHoldMs=15000;

// The other train still advances. Skip its meshes only when every car
// is behind the tunnel roof or beyond the nearby stretch of tunnel.
export function tokyoTrainVisible(cars,body,overview){
  if(!cars?.length||!body)return true;
  if(overview)return cars.some(car=>car.body[3]>4);
  if(body[3]>4)return true;
  return cars.some(car=>Math.hypot(car.body[0]-body[0],car.body[1]-body[1])<600);
}
