import {bindTownCaptions} from '../play/town-captions.mjs';
const video = document.querySelector('#town-demo');
const start = video.nextElementSibling;
start.hidden = false;
video.controls = false;
function showControls() {
  start.hidden = true;
  video.controls = true;
}
function playMovie() {
  showControls();
  video.focus({preventScroll: true});
  video.play().catch(showControls);
}
start.addEventListener('click', playMovie);
document.querySelector('.movie-jump')?.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  event.preventDefault();
  document.querySelector('#town-movie').scrollIntoView({behavior: 'instant', block: 'center'});
  playMovie();
});
video.addEventListener('play', showControls);
video.addEventListener('error', showControls);

bindTownCaptions(video, document.querySelector('#town-summary'));
