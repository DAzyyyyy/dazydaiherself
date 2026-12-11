const gallery = document.querySelector('#project-gallery');
const desktopDock = document.querySelector('.project-desktop .project-dock');
const projectIndex = document.querySelector('.project-index');
const galleryDock = gallery.querySelector('.gallery-dock');
const body = gallery.querySelector('.gallery-body');
const title = gallery.querySelector('#gallery-title');
const launcher = [...desktopDock.querySelectorAll('.project-app')];
const cards = launcher.map(app => document.getElementById(app.hash.slice(1)));
const closeButton = gallery.querySelector('[data-gallery-close]');
const imagePreview = document.querySelector('#project-image-preview');
const previewImage = imagePreview.querySelector('img');
const previewCaption = imagePreview.querySelector('#project-image-caption');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let previewTrigger;
let active = 0;
let returnFocus;
let touchStart;

galleryDock.replaceChildren(...launcher.map(app => app.cloneNode(true)));
document.documentElement.classList.add('gallery-ready');

function showProject(index) {
  active = (index + cards.length) % cards.length;
  const card = cards[active];
  title.textContent = card.querySelector('h3').textContent;
  body.replaceChildren(card);
  body.scrollTop = 0;
  card.querySelectorAll('.feature-copy, .feature-media').forEach((pane, index) => {
    pane.scrollTop = 0;
    pane.tabIndex = 0;
    pane.setAttribute('role', 'region');
    if (index === 0) pane.setAttribute('aria-label', 'Project introduction');
  });
  [...galleryDock.children].forEach((app, i) => {
    if (i === active) app.setAttribute('aria-current', 'true');
    else app.removeAttribute('aria-current');
  });
  if (!gallery.open) gallery.showModal();
  if (!reducedMotion.matches) {
    card.animate([
      {opacity: .6, transform: 'translateY(8px) scale(.99)'},
      {opacity: 1, transform: 'translateY(-2px) scale(1)', offset: .75},
      {opacity: 1, transform: 'none'}
    ], {duration: 250, easing: 'ease-out'});
  }

}

function chooseApp(event) {
  const app = event.target.closest('.project-app, [data-project-entry]');
  if (!app || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const index = launcher.findIndex(link => link.hash === app.hash);
  if (!gallery.open) returnFocus = projectIndex.contains(app) ? projectIndex.querySelector('summary') : app;
  projectIndex.open = false;
  showProject(index);
}

desktopDock.addEventListener('click', chooseApp);
projectIndex.addEventListener('click', chooseApp);
galleryDock.addEventListener('click', chooseApp);
closeButton.addEventListener('click', () => gallery.close());
gallery.addEventListener('close', () => returnFocus?.focus());
gallery.addEventListener('click', event => {
  if (event.target === gallery) gallery.close();
  const control = event.target.closest('[data-gallery-step]');
  if (control) {
    const step = Number(control.dataset.galleryStep);
    showProject(active + step);
  }
});
gallery.addEventListener('keydown', event => {
  const step = {ArrowLeft: -1, ArrowRight: 1}[event.key];
  if (!step || event.target.matches('input, textarea, select')) return;
  event.preventDefault();
  showProject(active + step);
});
body.addEventListener('click', event => {
  const link = event.target.closest('.feature-media figure a');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const thumbnail = link.querySelector('img');
  previewTrigger = link;
  previewImage.alt = thumbnail.alt;
  previewCaption.textContent = link.closest('figure').querySelector('figcaption').textContent.split(' · ')[0];
  previewImage.src = link.href;
  imagePreview.showModal();
});
imagePreview.addEventListener('click', event => {
  if (event.target === imagePreview) imagePreview.close();
});
imagePreview.addEventListener('close', () => previewTrigger?.focus());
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
    showProject(active + step);
  }
}, {passive: true});
const initial = launcher.findIndex(app => app.hash === location.hash);
if (initial >= 0) {
  returnFocus = launcher[initial];
  showProject(initial);
}

const wallpaperControls = document.querySelector('.wallpaper-controls');
const wallpaperSelect = document.querySelector('#project-wallpaper');
const desktop = wallpaperControls.closest('.project-desktop');
wallpaperControls.hidden = false;
wallpaperSelect.addEventListener('change', () => {
  desktop.style.setProperty('--wallpaper', `url("assets/project-${wallpaperSelect.value}.jpg")`);
  wallpaperControls.open = false;
  wallpaperControls.querySelector('summary').focus();
});
desktop.addEventListener('click', event => {
  if (!wallpaperControls.contains(event.target)) wallpaperControls.open = false;
});
wallpaperControls.addEventListener('keydown', event => {
  if (event.key === 'Escape' && wallpaperControls.open) {
    wallpaperControls.open = false;
    wallpaperControls.querySelector('summary').focus();
  }
});

const clock = document.querySelector('.desktop-clock');
const dateFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric'
});
const timeFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit'
});
function updateClock() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.firstElementChild.textContent = dateFormat.format(now);
  clock.lastElementChild.textContent = timeFormat.format(now);
}
updateClock();
setInterval(updateClock, 1000);

const network = document.querySelector('.desktop-network');
function updateNetwork() {
  network.setAttribute('aria-label', navigator.onLine ? 'Online' : 'Offline');
}
updateNetwork();
window.addEventListener('online', updateNetwork);
window.addEventListener('offline', updateNetwork);
