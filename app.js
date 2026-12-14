const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

if (!motionPreference.matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -28px' });
  document.querySelectorAll('[data-reveal]').forEach((element) => reveal.observe(element));
  document.body.classList.add('motion-ready');
}

document.querySelectorAll('.pointer-art').forEach((art) => {
  art.addEventListener('pointermove', (event) => {
    if (motionPreference.matches || !finePointer.matches || event.pointerType === 'touch') return;
    const bounds = art.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    art.style.setProperty('--pointer-x', `${x * -9}px`);
    art.style.setProperty('--pointer-y', `${y * -9}px`);
    art.style.setProperty('--pointer-scale', '1.045');
  }, { passive: true });
  art.addEventListener('pointerleave', () => {
    ['--pointer-x', '--pointer-y', '--pointer-scale'].forEach((property) => art.style.removeProperty(property));
  });
});

const chapterRail = document.querySelector('.chapter-rail');
if (chapterRail) {
  const layout = chapterRail.closest('.chapter-layout');
  const stage = layout.querySelector('.chapter-stage');
  const desktop = window.matchMedia('(min-width: 1050px)');
  const links = Array.from(chapterRail.querySelectorAll('a'));
  const chapters = links.map((link) => document.getElementById(link.hash.slice(1)));
  const layers = chapters.map((chapter) => {
    const layer = document.createElement('div');
    layer.className = 'chapter-layer';
    const artwork = chapter.querySelector('.chapter-figure img').cloneNode();
    artwork.loading = 'eager';
    artwork.alt = '';
    layer.append(artwork);
    stage.append(layer);
    return layer;
  });
  let active = -1;
  let readingPositionPending = false;

  function updateChapter() {
    readingPositionPending = false;
    const height = window.innerHeight;
    const midpoint = height * 0.5;
    const positions = chapters.map((chapter) => chapter.getBoundingClientRect().top);
    let current = 0;

    for (let index = 1; index < positions.length; index += 1) {
      if (positions[index] <= midpoint) current = index;
    }

    if (desktop.matches) {
      const transitionSpan = height * 0.32;
      layers.forEach((layer, index) => {
        const raw = (midpoint + transitionSpan / 2 - positions[index]) / transitionSpan;
        const progress = index === 0 ? 1 : Math.max(0, Math.min(1, raw));
        const visible = motionPreference.matches ? Number(index <= current) : progress;
        layer.style.transform = `translateY(${(1 - visible) * 100}%)`;
      });
    }

    if (current === active) return;
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    active = current;
  }

  function scheduleChapterUpdate() {
    if (readingPositionPending) return;
    readingPositionPending = true;
    window.requestAnimationFrame(updateChapter);
  }

  stage.hidden = false;
  layout.classList.add('has-image-stack');
  window.addEventListener('scroll', scheduleChapterUpdate, { passive: true });
  window.addEventListener('resize', scheduleChapterUpdate);
  motionPreference.addEventListener('change', scheduleChapterUpdate);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleChapterUpdate).observe(layout);
  scheduleChapterUpdate();
}

const olive = document.querySelector('.olive-art');
if (olive) {
  olive.addEventListener('pointerenter', () => {
    if (!motionPreference.matches && finePointer.matches) olive.classList.add('is-swaying');
  });
  olive.addEventListener('animationend', () => olive.classList.remove('is-swaying'));
}

const trailPointer = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
const leafTrail = document.createElement('div');
leafTrail.className = 'leaf-trail';
leafTrail.setAttribute('aria-hidden', 'true');

const leafSurfaces = 'h1, h2, h3, h4, p, a, button, summary, .chapter-status, .portrait, .hero-art, .chapter-stage, .work-row, .section, .learning-panel, .credential-card, .portfolio-links a, .process-node, hr, footer, .reader-header, .page-navigation, .project-case-art, .case-art, .studio-frame, .explore-card, iframe';
const leafBlocks = '.portrait, .hero-art, .chapter-stage, .work-row, .section, .learning-panel, .credential-card, .portfolio-links a, .process-node, button, .pill, .link-tags a, .chapter-status, hr, footer, .reader-header, .page-navigation, .project-case-art, .case-art, .studio-frame, .explore-card, iframe';
const monthInDublin = Number(new Intl.DateTimeFormat('en', {
  month: 'numeric',
  timeZone: 'Europe/Dublin',
}).format());
const autumn = monthInDublin >= 9 && monthInDublin <= 11;
const summer = monthInDublin >= 6 && monthInDublin <= 8;

let lastLeaf = null;
let nextLeafDelay = 0;

function flutterPhase(drop, flight) {
  return Math.sqrt(drop) * flight.frequency;
}

function leafOffsetAt(drop, flight) {
  const drift = flight.drift * (1 - Math.exp(-drop / 65));
  return drift + flight.sway * Math.sin(flutterPhase(drop, flight));
}

const leafFallExponent = 1.15;
const maxLeafFallSpeed = .10; // Pixels per millisecond, including the final acceleration.

function leafFallDuration(drop, pace) {
  return Math.max(580 + Math.sqrt(drop) * pace, drop * leafFallExponent / maxLeafFallSpeed);
}

function findLeafLanding(x, y, flight, distance, leafRadius) {
  const reach = Math.abs(flight.drift) + flight.sway;
  let landing = null;

  function checkEdge(rect) {
    const drop = rect.top - y - leafRadius;
    if (drop < 9 || drop > distance || (landing && drop >= landing.drop)) return;
    const crossingX = x + leafOffsetAt(drop, flight);
    if (crossingX >= rect.left && crossingX <= rect.right) {
      landing = { drop, x: crossingX - x };
    }
  }

  for (const surface of document.querySelectorAll(leafSurfaces)) {
    const bounds = surface.getBoundingClientRect();
    if (bounds.left > x + reach || bounds.right < x - reach
      || bounds.bottom < y + 9 || bounds.top > y + distance + leafRadius
      || !bounds.width || getComputedStyle(surface).visibility !== 'visible'
      || surface.closest('[hidden], .motion-ready [data-reveal]:not(.in-view)')) continue;

    if (surface.matches(leafBlocks)) checkEdge(bounds);
    else {
      const range = document.createRange();
      range.selectNodeContents(surface);
      for (const rect of range.getClientRects()) checkEdge(rect);
    }
  }
  return landing;
}

window.addEventListener('pointermove', (event) => {
  if (motionPreference.matches || !trailPointer.matches || event.pointerType !== 'mouse') return;

  const { clientX: x, clientY: y, timeStamp: time } = event;
  if (lastLeaf && (time - lastLeaf.time < nextLeafDelay || Math.hypot(x - lastLeaf.x, y - lastLeaf.y) < 8)) return;

  const flight = {
    drift: (Math.random() - .5) * 42,
    sway: 8 + Math.random() * 14,
    frequency: (Math.random() < .5 ? -1 : 1) * (.43 + Math.random() * .22),
  };
  const size = 7 + Math.random() * 5;
  const footer = document.querySelector('footer');
  const floor = footer?.getBoundingClientRect() ?? document.body.getBoundingClientRect();
  const edge = footer && floor.top > y + 9 ? floor.top : floor.bottom;
  const distance = Math.max(1, edge - y - size / 2);
  const landing = findLeafLanding(x, y, flight, distance, size / 2);
  const leafY = landing?.drop ?? distance;
  const leafX = landing?.x ?? leafOffsetAt(leafY, flight);
  const rotation = -22 + Math.random() * 44;
  const wind = (Math.random() < .3 ? -1 : 1) * (32 + Math.random() * 34);
  const rest = 850 + Math.random() * 1350;
  // Open margins can have a much longer drop to the footer than the content area.
  const fall = leafFallDuration(leafY, 110 + Math.random() * 55);
  const lift = 880 + Math.random() * 420;
  const duration = fall + rest + lift;
  const pose = (left, top, angle, width = 1, scale = 1) =>
    `translate(${left}px, ${top}px) rotate(${angle}deg) scale(${width * scale}, ${scale})`;

  const particle = document.createElement('span');
  particle.className = 'leaf-particle';
  if (autumn) particle.classList.add(Math.random() < .52 ? 'leaf-gold' : 'leaf-russet');
  else if (summer) particle.classList.add('leaf-olive');
  particle.style.left = `${x + window.scrollX - size / 2}px`;
  particle.style.top = `${y + window.scrollY - size / 2}px`;
  particle.style.setProperty('--leaf-size', `${size}px`);
  if (!leafTrail.isConnected) document.body.append(leafTrail);
  if (leafTrail.children.length >= 90) leafTrail.firstElementChild.remove();
  leafTrail.append(particle);

  const restingAngle = rotation + Math.sin(flutterPhase(leafY, flight)) * 35;
  const restingPose = pose(leafX, leafY, restingAngle);
  const steps = Math.min(44, Math.max(6, Math.ceil(Math.abs(flutterPhase(leafY, flight)) * 2.5)));
  const fadeIn = 180;
  const fallProgress = Array.from({ length: steps + 1 }, (_, index) => index / steps);
  fallProgress.push(fadeIn / fall);
  fallProgress.sort((first, second) => first - second);
  const fallFrames = fallProgress.map((progress) => {
    const drop = leafY * progress ** leafFallExponent;
    const phase = flutterPhase(drop, flight);
    return {
      offset: progress * fall / duration,
      opacity: .14 + .59 * Math.min(1, progress * fall / fadeIn),
      transform: progress === 1 ? restingPose : pose(
        leafOffsetAt(drop, flight), drop, rotation + Math.sin(phase) * 35,
        .62 + .38 * Math.abs(Math.cos(phase)),
      ),
    };
  });
  const windStart = fall + rest;
  const animation = particle.animate([
    ...fallFrames,
    { offset: windStart / duration, opacity: .73, transform: restingPose, easing: 'ease-in' },
    { offset: (windStart + lift * .3) / duration, opacity: .64, transform: pose(leafX + wind * .17, leafY - 10, restingAngle + 32, .85), easing: 'ease-out' },
    { offset: (windStart + lift * .68) / duration, opacity: .28, transform: pose(leafX + wind * .67, leafY - 28, restingAngle - 24, .62, .72) },
    { offset: 1, opacity: 0, transform: pose(leafX + wind, leafY - 40, restingAngle + 78, .72, .35) },
  ], { duration, fill: 'both' });
  animation.onfinish = () => particle.remove();

  lastLeaf = { x, y, time };
  nextLeafDelay = 52 + Math.random() * 91;
}, { passive: true });

function clearLeafTrail() {
  leafTrail.replaceChildren();
  lastLeaf = null;
}

motionPreference.addEventListener('change', clearLeafTrail);
window.addEventListener('resize', clearLeafTrail);

const selectedWork = document.querySelector('#work .work-list');
if (selectedWork) {
  const breeze = document.createElement('div');
  breeze.className = 'work-breeze';
  breeze.setAttribute('aria-hidden', 'true');
  document.body.append(breeze);

  let hoveredRow;
  let gustTimer;

  function stopGust() {
    clearTimeout(gustTimer);
    hoveredRow = null;
  }

  function sendGust() {
    if (!hoveredRow || !hoveredRow.matches(':hover') || !finePointer.matches || motionPreference.matches || document.hidden) {
      stopGust();
      return;
    }

    const viewportWidth = document.documentElement.clientWidth;
    const bounds = hoveredRow.getBoundingClientRect();
    const rowCentre = bounds.top + bounds.height / 2 + window.scrollY - 4;
    const count = 1 + Math.floor(Math.random() * 3);
    const gustPhase = Math.random() * Math.PI * 2;
    const gustLift = 10 + Math.random() * 16;

    for (let index = 0; index < count; index++) {
      const leaf = document.createElement('span');
      leaf.className = 'work-breeze-particle';
      const shape = Math.random();
      if (shape < .23) leaf.classList.add('is-maple');
      else if (shape < .33) leaf.classList.add('is-petal');

      // Spread the entries over the card's height and just outside its edges.
      const entrySpread = bounds.height * .48 + 15;
      leaf.style.top = `${rowCentre + (Math.random() * 2 - 1) * entrySpread}px`;
      breeze.append(leaf);

      const start = -Math.random() * 48;
      const distance = viewportWidth + 60 - start;
      const phase = Math.random() * Math.PI * 2;
      const flutterRate = 1.7 + Math.random() * 2.1;
      const flutterHeight = 5 + Math.random() * 15;
      const fall = 12 + Math.random() * 64;
      const size = .72 + Math.random() * .48;
      const tilt = Math.random() * 110 - 55;
      const turn = (Math.random() < .5 ? -1 : 1) * (75 + Math.random() * 170);

      const frames = Array.from({ length: 41 }, (_, step) => {
        const time = step / 40;
        const cycle = time * Math.PI * 2;
        const flutter = cycle * flutterRate + phase;
        // A gust changes horizontal speed, while lift, flutter and gravity shape the vertical path.
        const travel = time + .09 * (Math.sin(cycle + gustPhase) - Math.sin(gustPhase));
        const lift = gustLift * Math.sin(Math.PI * time) * Math.cos(cycle + gustPhase);
        const y = fall * time ** 2 - lift + flutterHeight * (Math.sin(flutter) - Math.sin(phase));
        const angle = tilt + turn * time + 26 * Math.sin(flutter);
        const depth = .38 + .62 * Math.abs(Math.cos(flutter));
        return {
          transform: `translate(${start + distance * travel}px, ${y}px) rotate(${angle}deg) scale(${size}, ${size * depth})`,
          opacity: .58 + .22 * depth,
        };
      });

      const flight = leaf.animate(frames, {
        duration: 7600 + Math.random() * 5600,
        delay: Math.random() * 540 + index * 110,
        fill: 'both',
      });
      flight.onfinish = () => leaf.remove();
    }

    gustTimer = setTimeout(sendGust, 1050 + Math.random() * 1550);
  }

  for (const row of selectedWork.children) {
    row.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || !finePointer.matches || motionPreference.matches) return;
      stopGust();
      hoveredRow = row;
      sendGust();
    });
    row.addEventListener('pointerleave', stopGust);
  }

  function clearBreeze() {
    stopGust();
    breeze.replaceChildren();
  }

  motionPreference.addEventListener('change', clearBreeze);
  finePointer.addEventListener('change', clearBreeze);
  window.addEventListener('blur', clearBreeze);
  window.addEventListener('resize', clearBreeze);
}

const stickyNav = document.querySelector('[data-sticky-nav]');
if (stickyNav) {
  const navLinks = [...stickyNav.querySelectorAll('nav a[href^="#"], a[href^="#"]')];
  const destinations = navLinks.map((link) => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(({ section }) => section && section !== document.body);
  let activeLink;
  let pendingFrame;

  function updateStickyNavigation() {
    pendingFrame = null;
    const offset = getComputedStyle(stickyNav).position === 'sticky' ? stickyNav.offsetHeight : 0;
    document.documentElement.style.setProperty('--sticky-nav-offset', `${offset}px`);

    let nearest;
    let nearestTop = -Infinity;
    for (const { link, section } of destinations) {
      const top = section.getBoundingClientRect().top;
      if (top <= offset + 24 && top > nearestTop) {
        nearest = link;
        nearestTop = top;
      }
    }
    if (nearest === activeLink) return;
    activeLink?.removeAttribute('aria-current');
    nearest?.setAttribute('aria-current', 'location');
    activeLink = nearest;
  }

  function scheduleStickyNavigation() {
    if (pendingFrame == null) pendingFrame = requestAnimationFrame(updateStickyNavigation);
  }

  if ('ResizeObserver' in window) new ResizeObserver(scheduleStickyNavigation).observe(stickyNav);
  window.addEventListener('scroll', scheduleStickyNavigation, { passive: true });
  window.addEventListener('resize', scheduleStickyNavigation);
  updateStickyNavigation();
}
