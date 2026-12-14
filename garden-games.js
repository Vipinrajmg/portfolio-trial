(() => {
  const games = document.querySelector('.mini-games');
  if (!games) return;

  const launcher = games.querySelector('.mini-game-launcher');
  const inline = games.querySelector('.garden-inline');
  const game = inline.querySelector('.garden-game');
  const dialog = games.querySelector('.garden-dialog');
  const ranks = games.querySelector('.garden-rank');
  const title = game.querySelector('h3');
  const instructions = game.querySelector('.garden-instructions');
  const content = game.querySelector('.garden-content');
  const status = game.querySelector('.garden-status');
  const progress = game.querySelector('.garden-progress');
  const expand = game.querySelector('[data-garden-expand]');
  const close = game.querySelector('[data-garden-close]');
  const fields = Object.fromEntries([...game.querySelectorAll('[data-field]')].map(node => [node.dataset.field, node]));
  const actions = Object.fromEntries([...game.querySelectorAll('[data-action]')].map(node => [node.dataset.action, node]));
  const playerForm = ranks.querySelector('form');
  const nameInput = playerForm.querySelector('input');
  const profileStatus = ranks.querySelector('.garden-profile-status');
  const rankPageControls = ranks.querySelector('[data-rank-pages]');
  const rankPrevious = ranks.querySelector('[data-rank-prev]');
  const rankNext = ranks.querySelector('[data-rank-next]');
  const rankClose = ranks.querySelector('[data-rank-close]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stageCount = id => id === 'seed' ? 10 : 8;
  const maxStageTime = 3 * 60 * 60 * 1000;
  const profileKey = 'portfolio.garden-player.v1';

  const definitions = {
    leaves: { label: 'Match the Leaves', create: createMatch },
    harvest: { label: 'Olive Harvest', create: createHarvest },
    seed: { label: 'Guide the Seed', create: createSeed },
  };
  const sessions = new Map();
  let active;
  let launchButton;
  let page = 1;
  let rankRequest = 0;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  }

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Play still works. */ }
  }

  function shuffle(items, random = Math.random) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function time(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }

  function elapsed(session) {
    const running = session.since === null ? 0 : performance.now() - session.since;
    return Math.min(maxStageTime, Math.round(session.elapsed + running));
  }

  function updateClock() {
    if (!active || inline.hidden) return;
    const shouldRun = active.started && !active.result && !document.hidden && !ranks.open;
    if (shouldRun && active.since === null) active.since = performance.now();
    if (!shouldRun) stopClock(active);
    fields.time.textContent = time(elapsed(active));
  }

  function stopClock(session) {
    session.elapsed = elapsed(session);
    session.since = null;
  }

  function totals(session) {
    const completed = session.best.filter(Boolean);
    return {
      score: completed.reduce((sum, [points]) => sum + points, 0),
      stages: completed.length,
      elapsed: completed.reduce((sum, [, duration]) => sum + duration, 0),
      details: session.best,
    };
  }

  function player() {
    return read(profileKey, null);
  }

  async function submit(session, profile) {
    window.portfolioLocalScores.save(session.id, { ...profile, ...totals(session) });
  }

  function refresh() {
    const { stage, best, unlocked, result, points, message } = active;
    const count = stageCount(active.id);
    fields.stage.textContent = `${stage + 1} / ${count}`;
    fields.score.textContent = `${totals(active).score} / ${count * 100}`;
    fields.best.textContent = best[stage] ? `${best[stage][0]} pts · ${time(best[stage][1])}` : '—';
    fields.points.textContent = result ? `${points} pts earned` : `${points} pts available`;
    status.textContent = message;
    for (const [index, tick] of [...progress.children].entries()) {
      tick.classList.toggle('is-cleared', Boolean(best[index]));
      tick.classList.toggle('is-current', index === stage);
    }
    actions.previous.disabled = stage === 0;
    actions.next.disabled = stage === count - 1 || stage >= unlocked;
    actions.skip.hidden = Boolean(result) || stage === count - 1;
    updateClock();
  }

  function startStage(session, stage) {
    const count = stageCount(session.id);
    stopClock(session);
    session.round?.dispose();
    Object.assign(session, { stage, elapsed: 0, points: 100, result: null, started: false });
    session.round = definitions[session.id].create(stage, {
      begin() {
        session.started = true;
        if (active === session) updateClock();
      },
      message(message, mistake = false) {
        session.message = message;
        if (mistake) session.points = Math.max(0, session.points - 5);
        if (active === session && !inline.hidden) refresh();
      },
      finish(label) {
        if (session.result) return;
        stopClock(session);
        const result = [session.points, session.elapsed];
        const previous = session.best[stage];
        session.result = { label, result };
        session.message = label;
        if (!previous || result[0] > previous[0] || (result[0] === previous[0] && result[1] < previous[1])) {
          session.best[stage] = result;
          const profile = player();
          if (profile?.name) submit(session, profile).catch(() => {});
        }
        session.unlocked = Math.max(session.unlocked, Math.min(stage + 1, count - 1));
        save(session);
        if (active === session && !inline.hidden) {
          render();
          if (!ranks.open) content.querySelector('.garden-result button').focus({ preventScroll: true });
        }
      },
    });
    session.message = session.round.initial;
    save(session);
  }

  function save(session) {
    write(`portfolio.garden.${session.id}.v2`, { best: session.best, stage: session.stage, unlocked: session.unlocked });
  }

  function goto(stage) {
    startStage(active, stage);
    render();
    title.focus({ preventScroll: true });
  }

  function render() {
    game.dataset.game = active.id;
    title.textContent = definitions[active.id].label;
    instructions.textContent = active.round.guidance;
    active.round.view.inert = Boolean(active.result);
    content.replaceChildren(active.round.view);
    const result = active.result;
    if (result) {
      const count = stageCount(active.id);
      const lastStage = active.stage === count - 1;
      const cleared = totals(active).stages === count;
      const card = element('div', 'garden-result');
      const heading = cleared ? 'All stages complete' : 'Stage complete';
      const headingNode = element('h4', '', heading);
      const summary = lastStage || cleared
        ? `${totals(active).stages} of ${count} cleared · ${totals(active).score} points total`
        : `${result.result[0]} points · ${time(result.result[1])}`;
      const button = element('button', 'garden-primary', lastStage ? 'Back to stage 1' : 'Next stage →');
      button.addEventListener('click', () => goto(lastStage ? 0 : active.stage + 1));
      const panel = element('div', 'garden-result-panel');
      panel.append(headingNode, element('p', '', summary), button);
      card.append(panel);
      content.append(card);
    }
    refresh();
  }

  function createMatch(stage, events) {
    const count = [3, 3, 4, 4, 5, 5, 6, 6][stage];
    const leafNames = ['Olive', 'Oak', 'Ginkgo', 'Maple', 'Eucalyptus', 'Fern'];
    const leaves = Array.from({ length: count }, (_, i) => (i + stage) % leafNames.length);
    const deck = shuffle([...leaves, ...leaves]);
    const view = element('div', 'garden-board match-board');
    const grid = element('div', 'match-grid');
    grid.style.setProperty('--columns', count >= 5 ? '4' : '3');
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'Face-down leaf cards');
    view.append(grid);
    let first;
    let matches = 0;
    let pending;

    function show(tile, visible) {
      tile.classList.toggle('is-open', visible);
      const name = leafNames[Number(tile.dataset.leaf)];
      tile.setAttribute('aria-label', `Tile ${tile.dataset.number}, ${visible ? name : 'face down'}`);
    }

    function flip(tile) {
      if (pending || tile === first || tile.getAttribute('aria-disabled') === 'true') return;
      events.begin();
      show(tile, true);
      if (!first) {
        first = tile;
        events.message(`${leafNames[Number(tile.dataset.leaf)]} revealed.`);
        return;
      }
      if (first.dataset.leaf === tile.dataset.leaf) {
        for (const match of [first, tile]) {
          match.classList.add('is-matched');
          match.setAttribute('aria-disabled', 'true');
        }
        first = null;
        matches++;
        if (matches === count) events.finish(`All ${count} pairs matched.`);
        else events.message(`${matches} of ${count} pairs matched.`);
        return;
      }
      events.message('Different leaves. −5 points.', true);
      pending = setTimeout(() => {
        show(first, false);
        show(tile, false);
        first = null;
        pending = null;
      }, 720);
    }

    deck.forEach((leaf, index) => {
      const tile = element('button', 'match-tile');
      const art = element('img', 'match-art');
      art.src = `assets/garden-leaf-${leaf}.webp`;
      art.alt = '';
      tile.dataset.leaf = leaf;
      tile.dataset.number = index + 1;
      tile.append(art, element('span', 'match-check', '✓'));
      tile.lastChild.setAttribute('aria-hidden', 'true');
      show(tile, false);
      tile.addEventListener('click', () => flip(tile));
      grid.append(tile);
    });
    return {
      view, dispose: () => clearTimeout(pending),
      initial: `0 of ${count} pairs matched.`,
      guidance: `Turn over two cards at a time to find ${count} matching pairs.`,
    };
  }

  function createHarvest(stage, events) {
    const target = [3, 4, 4, 5, 5, 6, 6, 7][stage];
    const decoys = [0, 1, 2, 2, 3, 3, 4, 4][stage];
    const view = element('div', 'garden-board harvest-board');
    const scene = element('div', 'harvest-scene');
    const basket = element('div', 'harvest-drop');
    basket.setAttribute('aria-hidden', 'true');
    scene.append(basket);
    view.append(scene);
    let picked = 0;
    const flights = new Set();
    const types = shuffle([...Array(target).fill(true), ...Array(decoys).fill(false)]);

    function land(button) {
      const focused = document.activeElement === button;
      button.hidden = true;
      const fruit = element('span', 'harvest-fruit');
      fruit.style.setProperty('--pile-x', `${23 + (picked * 23) % 60}%`);
      fruit.style.setProperty('--pile-y', `${32 + (picked * 19) % 40}%`);
      fruit.style.setProperty('--tilt', `${(picked * 47) % 140 - 70}deg`);
      basket.append(fruit);
      picked++;
      if (picked === target) events.finish(`Basket filled. ${target} ripe olives collected.`);
      else {
        events.message(`${picked} of ${target} ripe olives collected.`);
        if (focused) scene.querySelector('button:not([aria-disabled="true"])')?.focus({ preventScroll: true });
      }
    }

    types.forEach((ripe, index) => {
      const button = element('button', `harvest-pick ${ripe ? 'is-ripe' : 'is-green'}`);
      const fruit = element('span', 'harvest-fruit');
      fruit.setAttribute('aria-hidden', 'true');
      button.append(fruit);
      const lower = index >= 7;
      const rowLength = lower ? types.length - 7 : Math.min(types.length, 7);
      const inRow = lower ? index - 7 : index;
      const x = 11 + (78 * (inRow + .5)) / rowLength + (lower ? 3 : 0);
      const y = (lower ? 36 : 20) + (index % 3) * 3 - x * .10;
      button.style.setProperty('--x', `${x}%`);
      button.style.setProperty('--y', `${y}%`);
      button.style.setProperty('--tilt', `${(index * 23) % 60 - 30}deg`);
      button.setAttribute('aria-label', `${ripe ? 'Ripe' : 'Green'} olive ${index + 1}`);
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-disabled') === 'true') return;
        button.setAttribute('aria-disabled', 'true');
        events.begin();
        if (!ripe) {
          button.classList.add('is-rejected');
          events.message('That olive is still green. −5 points.', true);
          return;
        }
        if (reducedMotion.matches || !button.animate) {
          land(button);
          return;
        }
        const from = button.getBoundingClientRect();
        const to = basket.getBoundingClientRect();
        const x = to.left + to.width / 2 - (from.left + from.width / 2);
        const y = to.top + to.height / 2 - (from.top + from.height / 2);
        button.classList.add('is-falling');
        const flight = button.animate([
          { transform: 'translate(-50%, -50%)' },
          { transform: `translate(calc(-50% + ${x * .55}px), calc(-50% + ${y * .18}px)) rotate(24deg)`, offset: .52 },
          { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(78deg) scale(.68)` },
        ], { duration: 600, easing: 'ease-in' });
        flights.add(flight);
        flight.onfinish = () => {
          flights.delete(flight);
          land(button);
        };
      });
      scene.append(button);
    });

    return {
      view, dispose: () => flights.forEach(flight => flight.cancel()),
      initial: `0 of ${target} ripe olives collected.`,
      guidance: decoys ? `Fill the basket with ${target} dark, ripe olives. Leave the green ones.` : 'Tap the ripe olives to drop them into the basket.',
    };
  }

  const directions = [
    ['ArrowUp', '↑', 'Move up', -1, 0],
    ['ArrowLeft', '←', 'Move left', 0, -1],
    ['ArrowDown', '↓', 'Move down', 1, 0],
    ['ArrowRight', '→', 'Move right', 0, 1],
  ];

  function makeTrail(stage) {
    const size = [5, 5, 7, 7, 9, 9, 9, 11, 11, 11][stage];
    const waterCount = [0, 1, 1, 2, 2, 3, 3, 3, 4, 5][stage];
    const detourCount = [0, 0, 0, 0, 0, 0, 1, 1, 2, 3][stage];
    let state = 1223 + 3877 * stage;
    const random = () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const parent = new Map([[0, -1]]);
    const distance = new Map([[0, 0]]);

    function carve(cell) {
      const row = Math.floor(cell / size);
      const column = cell % size;
      for (const [, , , dy, dx] of shuffle([...directions], random)) {
        const y = row + 2 * dy;
        const x = column + 2 * dx;
        if (y < 0 || x < 0 || y >= size || x >= size) continue;
        const next = y * size + x;
        if (parent.has(next)) continue;
        const corridor = cell + dy * size + dx;
        parent.set(corridor, cell);
        parent.set(next, corridor);
        distance.set(corridor, distance.get(cell) + 1);
        distance.set(next, distance.get(cell) + 2);
        carve(next);
      }
    }

    carve(0);
    const end = [...distance.keys()].reduce((longest, cell) => distance.get(cell) > distance.get(longest) ? cell : longest, 0);
    const route = [];
    for (let cell = end; cell !== -1; cell = parent.get(cell)) route.unshift(cell);
    const routeSet = new Set(route);
    const neighbours = new Map([...parent.keys()].map(cell => [cell, []]));
    for (const [cell, previous] of parent) {
      if (previous < 0) continue;
      neighbours.get(cell).push(previous);
      neighbours.get(previous).push(cell);
    }

    // Later stages hide required water drops in dead-end branches, so the player
    // must read the maze and plan a return route before heading to the bed.
    const branchDistance = new Map();
    const frontier = [...route];
    route.forEach(cell => branchDistance.set(cell, 0));
    for (let cursor = 0; cursor < frontier.length; cursor++) {
      const cell = frontier[cursor];
      for (const next of neighbours.get(cell)) {
        if (branchDistance.has(next)) continue;
        branchDistance.set(next, branchDistance.get(cell) + 1);
        frontier.push(next);
      }
    }
    const sideLeaves = [...parent.keys()]
      .filter(cell => !routeSet.has(cell) && cell !== 0 && cell !== end
        && neighbours.get(cell).length === 1 && branchDistance.get(cell) >= 2)
      .sort((a, b) => branchDistance.get(b) - branchDistance.get(a) || distance.get(b) - distance.get(a));
    const water = new Set(sideLeaves.slice(0, detourCount));

    const sideWaterCount = water.size;
    const routeWaterCount = waterCount - sideWaterCount;
    for (let i = 0; i < routeWaterCount; i++) {
      const fraction = (i + 1) / (routeWaterCount + 1);
      let index = Math.max(1, Math.min(route.length - 2, Math.round(fraction * (route.length - 1))));
      while (water.has(route[index]) && index < route.length - 2) index++;
      water.add(route[index]);
    }

    // The shortest solution covers the tree containing every water drop and the
    // goal, then finishes at the goal. Side branches therefore add real detours.
    const requiredTree = new Set();
    for (const target of [...water, end]) {
      for (let cell = target; cell !== -1; cell = parent.get(cell)) requiredTree.add(cell);
    }
    const par = 2 * (requiredTree.size - 1) - (route.length - 1);
    return { size, path: parent, end, water, par, detours: sideWaterCount > 0 };
  }

  function createSeed(stage, events) {
    const { size, path, end, water, par, detours } = makeTrail(stage);
    const totalWater = water.size;
    const view = element('div', 'garden-board seed-board');
    const board = element('div', 'seed-grid');
    const controls = element('div', 'seed-directions');
    controls.setAttribute('aria-label', 'Move the seed');
    controls.setAttribute('role', 'group');
    board.setAttribute('aria-label', 'Garden trail. Use arrow keys to move.');
    board.setAttribute('role', 'group');
    board.tabIndex = 0;
    board.style.setProperty('--size', size);
    let current = 0;
    let moves = 0;
    let finished = false;

    function adjacent(index) {
      return Math.abs(index % size - current % size)
        + Math.abs(Math.floor(index / size) - Math.floor(current / size)) === 1;
    }

    function move(index) {
      if (finished || !adjacent(index) || !path.has(index)) return;
      events.begin();
      current = index;
      moves++;
      const collected = water.delete(index);
      finished = index === end && !water.size;
      updateTiles();
      const overPar = moves > par;
      if (finished) {
        if (overPar) events.message('Extra step. −5 points.', true);
        events.finish(`Seed planted in ${moves} moves.`);
        return;
      }
      const message = collected ? 'Water collected.' : `${moves} of ${par} target moves.`;
      events.message(overPar ? `${message} −5 points for the extra step.` : message, overPar);
    }

    function moveDirection(dy, dx) {
      const row = Math.floor(current / size) + dy;
      const column = current % size + dx;
      if (row >= 0 && column >= 0 && row < size && column < size) move(row * size + column);
    }

    const tiles = Array.from({ length: size ** 2 }, (_, index) => {
      const tile = element('button', 'seed-step');
      tile.tabIndex = -1;
      tile.addEventListener('click', () => {
        if (!tile.disabled) {
          board.focus({ preventScroll: true });
          move(index);
        }
      });
      tile.append(element('span', 'seed-marker'));
      board.append(tile);
      return tile;
    });

    function updateTiles() {
      tiles.forEach((tile, index) => {
        const terrain = !path.has(index) ? 'wall' : index === end ? 'bed' : water.has(index) ? 'water' : 'path';
        const reachable = adjacent(index) && path.has(index) && !finished;
        tile.dataset.terrain = terrain;
        tile.classList.toggle('is-reachable', reachable);
        tile.classList.toggle('has-seed', index === current);
        tile.classList.toggle('is-planted', index === current && finished);
        tile.disabled = !reachable;
        const labels = { wall: 'Hedge', bed: 'Planting bed', water: 'Water', path: 'Path' };
        const subject = index === current ? (finished ? 'Sprout' : 'Seed') : labels[terrain];
        tile.setAttribute('aria-label', `${subject}, row ${Math.floor(index / size) + 1}, column ${index % size + 1}`);
      });
    }

    for (const [, symbol, label, dy, dx] of directions) {
      const button = element('button', '', symbol);
      button.setAttribute('aria-label', label);
      button.addEventListener('click', () => moveDirection(dy, dx));
      controls.append(button);
    }
    view.addEventListener('keydown', event => {
      const direction = directions.find(([key]) => key === event.key);
      if (!direction) return;
      event.preventDefault();
      moveDirection(direction[3], direction[4]);
    });
    view.append(board, controls);
    updateTiles();
    return {
      view, dispose() {},
      initial: `Target: ${par} moves. Each extra step costs 5 points.`,
      guidance: totalWater
        ? `Gather ${totalWater === 1 ? 'the water drop' : `all ${totalWater} water drops`} and reach the planting bed${detours ? '. Check the side paths.' : '.'}`
        : 'Use the arrows or tap the path to guide the seed to the planting bed.',
    };
  }

  async function showRanks(targetPage = 1) {
    const ticket = ++rankRequest;
    const count = ranks.querySelector('.garden-rank-count');
    const list = ranks.querySelector('.shape-rank-list');
    const id = active.id;
    list.replaceChildren();
    count.textContent = 'Loading scores…';
    rankPrevious.disabled = true;
    rankNext.disabled = true;
    try {
      const data = window.portfolioLocalScores.list(id, targetPage);
      if (ticket !== rankRequest) return;
      page = data.page;
      const countPerPlayer = stageCount(id);
      count.textContent = data.total === 1 ? '1 ranked player' : `${data.total} ranked players`;
      if (!data.total) list.append(element('p', 'garden-empty', 'Complete a stage and save a display name to set the first score.'));
      for (const entry of data.entries) {
        const item = element('details', `shape-ranked-player ${entry.rank <= 5 ? 'shape-ranked-top' : ''}`);
        const summary = element('summary');
        summary.append(element('span', '', String(entry.rank)), element('span', '', entry.name),
          element('span', '', `${entry.score} pts`),
          element('small', '', `${entry.stages} / ${countPerPlayer} stages · ${time(entry.elapsed)}`));
        const report = element('div', 'shape-rank-report garden-rank-report');
        const chart = element('progress');
        chart.max = countPerPlayer * 100;
        chart.value = entry.score;
        chart.setAttribute('aria-label', `Points earned out of ${countPerPlayer * 100}`);
        report.append(chart);
        for (const [index, result] of (entry.details ?? []).entries()) {
          if (!result) continue;
          const row = element('div', 'garden-rank-row');
          row.append(element('span', '', `Stage ${index + 1}`), element('span', '', `${result[0]} pts`), element('span', '', time(result[1])));
          report.append(row);
        }
        item.append(summary, report);
        list.append(item);
      }
      rankPageControls.hidden = data.pages <= 1;
      rankPrevious.disabled = page <= 1;
      rankNext.disabled = page >= data.pages;
    } catch {
      if (ticket === rankRequest) count.textContent = 'Scores are unavailable. Close and reopen to try again.';
    }
  }

  function start(button) {
    const id = button.dataset.gardenLaunch;
    const count = stageCount(id);
    if (!sessions.has(id)) {
      const stored = read(`portfolio.garden.${id}.v2`, {});
      const unlocked = Number.isInteger(stored.unlocked) ? Math.min(count - 1, Math.max(0, stored.unlocked)) : 0;
      const best = Array.from({ length: count }, (_, i) => {
        const entry = stored.best?.[i];
        return Array.isArray(entry) && entry.length === 2 && Number.isInteger(entry[0]) && Number.isInteger(entry[1])
          && entry[0] >= 0 && entry[0] <= 100 && entry[0] % 5 === 0
          && entry[1] >= 0 && entry[1] <= maxStageTime ? entry : null;
      });
      const stage = Number.isInteger(stored.stage) ? Math.max(0, Math.min(unlocked, stored.stage)) : 0;
      const session = { id, best, unlocked, elapsed: 0, since: null };
      startStage(session, stage);
      sessions.set(id, session);
    }
    active = sessions.get(id);
    progress.replaceChildren(...Array.from({ length: count }, () => element('span')));
    launchButton = button;
    launcher.hidden = true;
    inline.hidden = false;
    render();
    title.focus({ preventScroll: true });
  }

  for (const button of launcher.querySelectorAll('[data-garden-launch]')) button.addEventListener('click', () => start(button));
  actions.previous.addEventListener('click', () => goto(active.stage - 1));
  actions.restart.addEventListener('click', () => goto(active.stage));
  actions.next.addEventListener('click', () => goto(active.stage + 1));
  actions.skip.addEventListener('click', () => {
    active.unlocked = Math.max(active.unlocked, active.stage + 1);
    goto(active.stage + 1);
  });
  actions.rank.addEventListener('click', () => {
    nameInput.value = player()?.name ?? read('portfolio.shape-player.v1', null)?.name ?? '';
    profileStatus.textContent = '';
    ranks.querySelector('h3').textContent = `Local scores · ${definitions[active.id].label}`;
    ranks.showModal();
    rankClose.focus();
    updateClock();
    showRanks();
  });
  rankClose.addEventListener('click', () => ranks.close());
  ranks.addEventListener('close', () => {
    rankRequest++;
    updateClock();
    actions.rank.focus({ preventScroll: true });
  });
  rankPrevious.addEventListener('click', () => showRanks(page - 1));
  rankNext.addEventListener('click', () => showRanks(page + 1));
  playerForm.addEventListener('submit', async event => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name || /[\p{Cc}\p{Cf}]/u.test(name)) {
      profileStatus.textContent = 'Enter a display name of 1–24 characters.';
      return;
    }
    const key = player()?.key ?? read('portfolio.shape-player.v1', null)?.key ?? Array.from(crypto.getRandomValues(new Uint8Array(32)),
      byte => byte.toString(16).padStart(2, '0')).join('');
    const profile = { name, key };
    const session = active;
    const submitButton = playerForm.querySelector('button');
    submitButton.disabled = true;
    profileStatus.textContent = 'Saving…';
    try {
      await submit(session, profile);
      write(profileKey, profile);
      profileStatus.textContent = 'Display name saved.';
      if (ranks.open && active === session) void showRanks();
    } catch {
      profileStatus.textContent = 'Could not save your display name. Try again.';
    } finally {
      submitButton.disabled = false;
    }
  });
  game.querySelector('[data-garden-back]').addEventListener('click', () => {
    stopClock(active);
    inline.hidden = true;
    launcher.hidden = false;
    if (dialog.open) dialog.close();
    else launchButton.focus({ preventScroll: true });
  });
  expand.addEventListener('click', () => {
    dialog.append(game);
    expand.hidden = true;
    close.hidden = false;
    dialog.showModal();
    close.focus();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    inline.append(game);
    close.hidden = true;
    expand.hidden = false;
    (inline.hidden ? launchButton : expand).focus({ preventScroll: true });
  });
  document.addEventListener('visibilitychange', updateClock);
  setInterval(updateClock, 250);
})();
