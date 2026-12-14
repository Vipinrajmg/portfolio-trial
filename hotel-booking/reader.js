const documents = [
  { id: 'benchmarking', title: 'Competitive benchmarking', pages: 27 },
  { id: 'survey', title: 'Online survey summary', pages: 6 },
  { id: 'affinity', title: 'Affinity diagram', pages: 6 },
  { id: 'journey', title: 'Customer journey map', pages: 3 },
  { id: 'flow', title: 'User flow', pages: 18 },
  { id: 'sketches', title: 'Interaction sketches', pages: 16 },
  { id: 'prototype', title: 'Prototype', pages: 6 },
  { id: 'annotations', title: 'Design annotations', pages: 5 },
];

const reader = document.querySelector('.document-reader');
const menu = reader.querySelector('.document-menu');
const documentSelect = document.querySelector('#document-select');
const title = document.querySelector('#document-title');
const viewport = document.querySelector('.reader-viewport');
const image = document.querySelector('#document-page');
const error = document.querySelector('.reader-error');
const pageCount = document.querySelector('#page-count');
const previous = document.querySelector('#previous-page');
const next = document.querySelector('#next-page');
const zoomOut = document.querySelector('#zoom-out');
const zoomIn = document.querySelector('#zoom-in');
const zoomReset = document.querySelector('#zoom-reset');

let activeDocument = documents[0];
let page = 1;
let zoom = 100;

const documentGroups = [
  { title: 'Research', start: 0, end: 2 },
  { title: 'Synthesis', start: 2, end: 4 },
  { title: 'Design', start: 4, end: documents.length },
];

const links = documentGroups.flatMap(({ title, start, end }) => {
  const group = document.createElement('div');
  const heading = document.createElement('h3');
  const list = document.createElement('ol');
  const options = document.createElement('optgroup');
  heading.textContent = title;
  list.start = start + 1;
  options.label = title;
  group.append(heading, list);
  menu.append(group);
  documentSelect.append(options);

  return documents.slice(start, end).map((entry, index) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    const number = document.createElement('span');
    number.textContent = String(start + index + 1).padStart(2, '0');
    number.setAttribute('aria-hidden', 'true');
    link.href = '#' + entry.id;
    link.append(number, entry.title);
    item.append(link);
    list.append(item);
    options.append(new Option(number.textContent + ' · ' + entry.title, entry.id));
    return link;
  });
});


function setZoom(value) {
  zoom = value;
  image.style.setProperty('--page-zoom', zoom + '%');
  viewport.classList.toggle('is-zoomed', zoom > 100);
  document.querySelector('.page-navigation p').textContent = zoom > 100 ? 'Scroll to explore the zoomed page' : 'Swipe left or right on the page';
  zoomReset.textContent = zoom + '%';
  zoomOut.disabled = zoom === 100;
  zoomIn.disabled = zoom === 300;
}

function showPage() {
  error.hidden = true;
  image.hidden = false;
  image.alt = activeDocument.title + ', page ' + page;
  image.src = 'documents/' + activeDocument.id + '/' + page + '.webp';
  pageCount.textContent = 'Page ' + page + ' of ' + activeDocument.pages;
  previous.disabled = page === 1;
  next.disabled = page === activeDocument.pages;
  viewport.scrollTop = 0;
  viewport.scrollLeft = 0;
}

function selectFromLocation() {
  activeDocument = documents.find((entry) => '#' + entry.id === location.hash) ?? documents[0];
  page = 1;
  title.textContent = activeDocument.title;
  documentSelect.value = activeDocument.id;
  links.forEach((link, index) => {
    if (documents[index] === activeDocument) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  setZoom(100);
  showPage();
}

image.addEventListener('error', () => {
  image.hidden = true;
  error.hidden = false;
});
document.querySelector('#retry-page').addEventListener('click', showPage);
let pageTurn;
function turnPage(direction) {
  const target = page + direction;
  if (target < 1 || target > activeDocument.pages) return;

  pageTurn?.cancel();
  page = target;
  showPage();
  if (motionPreference.matches) return;

  const destination = image.src;
  image.decode().then(() => {
    if (image.src !== destination || motionPreference.matches) return;
    pageTurn = image.animate([
      { transform: 'translateX(' + direction * 22 + 'px)', opacity: .65, boxShadow: '-6px 0 10px #243d3240' },
      { transform: 'translateX(0)', opacity: 1 },
    ], { duration: 175, easing: 'ease-out' });
  }).catch(() => { /* The reader handles image load errors. */ });
}

previous.addEventListener('click', () => turnPage(-1));
next.addEventListener('click', () => turnPage(1));
documentSelect.addEventListener('change', () => { location.hash = documentSelect.value; });

viewport.addEventListener('keydown', (event) => {
  if (zoom !== 100 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  turnPage(event.key === 'ArrowRight' ? 1 : -1);
});

let touchStart;
viewport.addEventListener('pointerdown', (event) => {
  if (zoom !== 100 || event.pointerType !== 'touch' || !event.isPrimary) return;
  touchStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  viewport.setPointerCapture(event.pointerId);
});
viewport.addEventListener('pointerup', (event) => {
  if (touchStart?.id !== event.pointerId) return;
  const dx = event.clientX - touchStart.x;
  const dy = event.clientY - touchStart.y;
  touchStart = null;
  if (zoom === 100 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) turnPage(dx < 0 ? 1 : -1);
});
viewport.addEventListener('pointercancel', () => { touchStart = null; });

let wheelTime = 0;
let wheelDistance = 0;
let wheelTurned = false;
viewport.addEventListener('wheel', (event) => {
  if (zoom !== 100 || event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY) * 1.35) return;
  if (event.cancelable) event.preventDefault();
  if (event.timeStamp - wheelTime > 175) {
    wheelDistance = 0;
    wheelTurned = false;
  }
  wheelTime = event.timeStamp;
  if (wheelTurned) return;
  const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1;
  wheelDistance += event.deltaX * scale;
  if (Math.abs(wheelDistance) >= 42) {
    turnPage(wheelDistance > 0 ? 1 : -1);
    wheelTurned = true;
  }
}, { passive: false });

zoomOut.addEventListener('click', () => setZoom(zoom - 25));
zoomIn.addEventListener('click', () => setZoom(zoom + 25));
zoomReset.addEventListener('click', () => setZoom(100));
window.addEventListener('hashchange', selectFromLocation);
selectFromLocation();
reader.hidden = false;
