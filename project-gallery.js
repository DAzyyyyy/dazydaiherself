const gallery = document.querySelector('#project-gallery');
const desktopDock = document.querySelector('.project-desktop .project-dock');
const galleryDock = gallery.querySelector('.gallery-dock');
const body = gallery.querySelector('.gallery-body');
const title = gallery.querySelector('#gallery-title');
const launcher = [...desktopDock.querySelectorAll('.project-app')];
const cards = launcher.map(app => document.getElementById(app.hash.slice(1)));
const closeButton = gallery.querySelector('[data-gallery-close]');
let active = 0;
let returnFocus;
let transition;
let touchStart;

galleryDock.replaceChildren(...launcher.map(app => app.cloneNode(true)));
document.documentElement.classList.add('gallery-ready');

function showProject(index, direction = 0) {
  active = (index + cards.length) % cards.length;
  const card = cards[active];
  title.textContent = card.querySelector('h3').textContent;
  body.replaceChildren(card);
  body.scrollTop = 0;
  [...galleryDock.children].forEach((app, i) => {
    if (i === active) app.setAttribute('aria-current', 'true');
    else app.removeAttribute('aria-current');
  });
  if (!gallery.open) gallery.showModal();
  transition?.cancel();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    transition = card.animate([
      {opacity: .16, transform: `translateX(${direction * 26}%) scale(.94)`, filter: 'blur(8px)'},
      {opacity: 1, transform: 'none', filter: 'none'}
    ], {duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)'});
  }
}

function chooseApp(event) {
  const app = event.target.closest('.project-app');
  if (!app || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const index = launcher.findIndex(link => link.hash === app.hash);
  if (!gallery.open) returnFocus = app;
  showProject(index, gallery.open ? Math.sign(index - active) : 0);
}

desktopDock.addEventListener('click', chooseApp);
galleryDock.addEventListener('click', chooseApp);
closeButton.addEventListener('click', () => gallery.close());
gallery.addEventListener('close', () => returnFocus?.focus());
gallery.addEventListener('click', event => {
  if (event.target === gallery) gallery.close();
  const control = event.target.closest('[data-gallery-step]');
  if (control) {
    const step = Number(control.dataset.galleryStep);
    showProject(active + step, step);
  }
});
gallery.addEventListener('keydown', event => {
  const step = {ArrowLeft: -1, ArrowRight: 1}[event.key];
  if (!step || event.target.matches('input, textarea, select')) return;
  event.preventDefault();
  showProject(active + step, step);
});
body.addEventListener('touchstart', event => {
  const touch = event.changedTouches[0];
  touchStart = [touch.clientX, touch.clientY];
}, {passive: true});
body.addEventListener('touchend', event => {
  if (!touchStart) return;
  const touch = event.changedTouches[0];
  const x = touch.clientX - touchStart[0];
  const y = touch.clientY - touchStart[1];
  touchStart = null;
  if (Math.abs(x) > 65 && Math.abs(x) > Math.abs(y) * 1.6) {
    const step = x < 0 ? 1 : -1;
    showProject(active + step, step);
  }
}, {passive: true});
const initial = launcher.findIndex(app => app.hash === location.hash);
if (initial >= 0) {
  returnFocus = launcher[initial];
  showProject(initial);
}

const wallpaperMotion = document.querySelector('.forest-motion');
const wallpaperControls = wallpaperMotion.closest('.wallpaper-controls');
const wallpaperSelect = document.querySelector('#project-wallpaper');
const desktop = wallpaperControls.closest('.project-desktop');
wallpaperControls.hidden = false;
wallpaperSelect.addEventListener('change', () => {
  desktop.style.setProperty('--wallpaper', `url("assets/project-${wallpaperSelect.value}.jpg")`);
});
wallpaperMotion.addEventListener('click', () => {
  const paused = desktop.classList.toggle('forest-paused');
  wallpaperMotion.setAttribute('aria-pressed', String(paused));
});
