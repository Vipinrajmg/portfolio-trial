(() => {
  const games = document.querySelector('.mini-games');
  if (!games) return;

  // The approved folded-paper pieces share a 100 × 100 board.
  const stages = [
    // Kite
    {
      paper: '#a1b47a',
      pieces: [
        [[12,43],[47,9],[47,43]],
        [[47,9],[83,43],[47,43]],
        [[12,43],[47,43],[47,91]],
        [[47,43],[83,43],[47,91]],
      ],
    },
    // Envelope
    {
      paper: '#c28560',
      pieces: [
        [[9,22],[91,22],[50,56]],
        [[9,22],[50,56],[9,78]],
        [[91,22],[91,78],[50,56]],
        [[9,78],[50,56],[91,78]],
      ],
    },
    // Sailboat
    {
      paper: '#9cad86',
      pieces: [
        [[49,7],[49,69],[10,69]],
        [[49,24],[84,69],[49,69]],
        [[5,69],[50,69],[50,89],[23,89]],
        [[50,69],[95,69],[77,89],[50,89]],
      ],
    },
    // Pine tree
    {
      paper: '#8fa49a',
      pieces: [
        [[50,6],[73,38],[27,38]],
        [[33,38],[67,38],[82,59],[18,59]],
        [[25,59],[75,59],[91,80],[9,80]],
        [[43,80],[57,80],[57,94],[43,94]],
      ],
    },
    // House
    {
      paper: '#d0a36c',
      pieces: [
        [[6,46],[49,9],[93,46]],
        [[15,46],[41,46],[41,87],[15,87]],
        [[41,46],[82,46],[82,67],[41,67]],
        [[60,67],[82,67],[82,87],[60,87]],
        [[41,67],[60,67],[60,87],[41,87]],
      ],
    },
    // Fish
    {
      paper: '#759b96',
      marks: [[23,46]],
      pieces: [
        [[7,50],[30,22],[45,50],[30,78]],
        [[30,22],[54,25],[45,50]],
        [[45,50],[54,25],[72,44],[72,56],[54,75]],
        [[30,78],[45,50],[54,75]],
        [[72,44],[94,26],[94,74],[72,56]],
      ],
    },
    // Rocket
    {
      paper: '#bb8e65',
      marks: [[50,46]],
      markStyle: 'ring',
      pieces: [
        [[33,33],[50,7],[67,33]],
        [[33,33],[67,33],[67,69],[33,69]],
        [[33,46],[33,69],[15,83],[15,62]],
        [[67,46],[85,62],[85,83],[67,69]],
        [[39,69],[61,69],[58,83],[50,95],[42,83]],
      ],
    },
    // Tent
    {
      paper: '#c89564',
      pieces: [
        [[6,81],[49,17],[31,81]],
        [[49,17],[68,81],[53,81],[49,59],[44,81],[31,81]],
        [[49,17],[70,26],[94,81],[68,81]],
        [[44,81],[49,59],[53,81]],
      ],
    },
    // Butterfly
    {
      paper: '#a994b0',
      pieces: [
        [[46,43],[12,12],[9,37],[21,60],[46,58]],
        [[21,60],[46,58],[46,72],[33,89],[15,80]],
        [[54,43],[88,12],[91,37],[79,60],[54,58]],
        [[79,60],[54,58],[54,72],[67,89],[85,80]],
        [[46,39],[54,39],[54,72],[50,84],[46,72]],
      ],
    },
    // Mountain peaks
    {
      paper: '#8c9b80',
      pieces: [
        [[8,85],[35,37],[36,85]],
        [[35,37],[51,60],[65,85],[36,85]],
        [[51,60],[65,16],[77,47],[63,47]],
        [[51,60],[63,47],[77,47],[65,85]],
        [[77,47],[94,85],[65,85]],
      ],
    },
    // Umbrella
    {
      paper: '#a5ad70',
      pieces: [
        [[6,48],[20,26],[47,11],[29,48]],
        [[47,11],[52,11],[51,48],[29,48]],
        [[52,11],[80,24],[74,48],[51,48]],
        [[80,24],[94,48],[74,48]],
        [[47,48],[55,48],[55,78],[47,78]],
        [[47,78],[55,78],[59,86],[68,86],[72,77],[80,77],[76,89],[70,94],[57,94],[49,88]],
      ],
    },
    // Key
    {
      paper: '#c79b64',
      pieces: [
        [[11,24],[27,14],[40,17],[45,33],[29,28],[20,39]],
        [[11,24],[20,39],[20,52],[28,62],[13,70],[5,53],[5,39]],
        [[13,70],[28,62],[38,62],[49,57],[49,72],[32,82],[22,79]],
        [[40,17],[53,26],[59,40],[59,53],[49,72],[49,57],[38,62],[43,49],[43,38],[45,33]],
        [[59,40],[76,40],[76,53],[59,53]],
        [[76,40],[95,40],[95,63],[88,63],[88,58],[82,58],[82,66],[76,66]],
      ],
    },
    // Lighthouse
    {
      paper: '#859e9a',
      marks: [[50,38]],
      markStyle: 'ring',
      pieces: [
        [[27,30],[50,8],[73,30]],
        [[33,30],[67,30],[67,47],[33,47]],
        [[29,47],[71,47],[71,55],[29,55]],
        [[40,55],[60,55],[64,72],[36,72]],
        [[36,72],[64,72],[68,87],[32,87]],
        [[18,87],[82,87],[90,95],[10,95]],
      ],
    },
    // Castle
    {
      paper: '#be9e83',
      pieces: [
        [[8,23],[16,23],[16,33],[25,33],[25,23],[34,23],[34,51],[8,51]],
        [[66,23],[75,23],[75,33],[84,33],[84,23],[92,23],[92,51],[66,51]],
        [[8,51],[34,51],[34,88],[8,88]],
        [[66,51],[92,51],[92,88],[66,88]],
        [[34,55],[42,55],[42,46],[57,46],[57,55],[66,55],[66,67],[34,67]],
        [[34,67],[46,67],[41,75],[41,88],[34,88]],
        [[46,67],[66,67],[66,88],[59,88],[59,75],[54,67]],
      ],
    },
    // Teapot
    {
      paper: '#a9ad77',
      pieces: [
        [[29,34],[39,24],[43,24],[43,17],[48,13],[54,13],[59,17],[59,24],[63,24],[72,34]],
        [[29,34],[72,34],[78,51],[23,51]],
        [[6,35],[14,36],[24,45],[29,34],[23,51],[23,63],[15,55]],
        [[23,51],[51,51],[55,68],[42,84],[32,79],[23,67]],
        [[51,51],[78,51],[78,65],[70,78],[59,84],[42,84],[55,68]],
        [[72,34],[83,31],[93,35],[97,43],[96,55],[89,63],[78,65],[78,56],[85,55],[89,49],[88,43],[83,40],[75,42]],
        [[42,84],[59,84],[66,89],[36,89]],
      ],
    },
    // Elephant
    {
      paper: '#a69d87',
      marks: [[79,40]],
      pieces: [
        [[8,42],[17,29],[44,28],[37,54],[14,63]],
        [[44,28],[57,30],[64,24],[73,47],[69,63],[56,61],[37,54]],
        [[64,24],[78,28],[87,42],[85,61],[73,47]],
        [[73,47],[85,61],[89,69],[96,59],[96,74],[86,82],[76,75],[69,63]],
        [[14,63],[37,54],[41,73],[34,90],[21,90],[22,69]],
        [[37,54],[56,61],[69,63],[70,88],[58,88],[54,73],[41,73]],
        [[8,42],[14,63],[8,72],[4,68]],
      ],
    },
    // Dragonfly
    {
      paper: '#88a89b',
      pieces: [
        [[47,18],[53,18],[58,26],[53,35],[47,35],[42,26]],
        [[46,35],[54,35],[54,56],[46,56]],
        [[46,56],[54,56],[52,80],[48,92],[45,80]],
        [[46,39],[18,22],[5,29],[12,42],[29,48]],
        [[46,39],[29,48],[18,65],[35,62],[46,51]],
        [[54,39],[82,22],[95,29],[88,42],[71,48]],
        [[54,39],[71,48],[82,65],[65,62],[54,51]],
      ],
    },
    // Owl
    {
      paper: '#b88b6e',
      marks: [[33,38],[67,38]],
      markStyle: 'eye',
      pieces: [
        [[16,13],[33,25],[50,24],[50,42],[28,51],[17,42]],
        [[84,13],[67,25],[50,24],[50,42],[72,51],[83,42]],
        [[50,42],[58,50],[50,63],[42,50]],
        [[17,42],[28,51],[42,50],[50,63],[40,82],[24,77]],
        [[83,42],[72,51],[58,50],[50,63],[60,82],[76,77]],
        [[17,42],[24,77],[11,71],[9,58]],
        [[83,42],[76,77],[89,71],[91,58]],
        [[40,82],[50,63],[60,82],[57,92],[43,92]],
      ],
    },
    // Anchor
    {
      paper: '#829e9e',
      marks: [[50,19]],
      markStyle: 'ring',
      pieces: [
        [[40,16],[46,9],[54,9],[60,16],[60,23],[55,30],[45,30],[40,23]],
        [[45,30],[55,30],[55,48],[45,48]],
        [[27,38],[45,38],[45,48],[27,48]],
        [[55,38],[73,38],[73,48],[55,48]],
        [[45,48],[55,48],[55,78],[50,91],[45,78]],
        [[45,78],[50,91],[30,88],[15,76],[21,66],[32,75]],
        [[55,78],[68,75],[79,66],[85,76],[70,88],[50,91]],
        [[5,78],[12,55],[21,66],[15,76]],
        [[95,78],[88,55],[79,66],[85,76]],
      ],
    },
    // Windmill
    {
      paper: '#ab9a76',
      marks: [[50,46]],
      markStyle: 'ring',
      pieces: [
        [[43,53],[57,53],[61,71],[39,71]],
        [[39,71],[61,71],[69,92],[31,92]],
        [[43,40],[57,40],[57,53],[43,53]],
        [[49,40],[56,40],[72,25],[78,10],[69,6],[58,19]],
        [[57,44],[57,51],[72,67],[87,73],[92,64],[78,53]],
        [[43,50],[43,53],[39,71],[25,88],[16,83],[23,68]],
        [[43,42],[43,49],[26,46],[10,34],[13,24],[29,30]],
      ],
    },
  ];
  const foldLighting = [4, -19, 15, -8, -28, 8, -15, -2, 20];
  const pointsPerStage = 100;
  const mistakeCost = 5;
  const launcher = games.querySelector('.mini-game-launcher');
  const launch = games.querySelector('[data-build-shape]');
  const inline = games.querySelector('.mini-game-inline');
  const game = games.querySelector('.shape-game');
  const dialog = games.querySelector('.mini-game-dialog');
  const title = game.querySelector('h3');
  const board = game.querySelector('.shape-outline');
  const tray = game.querySelector('.shape-tray');
  const status = game.querySelector('.shape-status');
  const expand = game.querySelector('[data-expand]');
  const close = game.querySelector('[data-close]');
  const previous = game.querySelector('[data-previous-stage]');
  const next = game.querySelector('[data-next-stage]');
  const rotate = game.querySelector('[data-rotate-piece]');
  const stageLabel = game.querySelector('[data-stage-label]');
  const scoreLabel = game.querySelector('[data-score-label]');
  const timer = game.querySelector('[data-stage-timer]');
  const bestLabel = game.querySelector('[data-stage-best]');
  const pointsLabel = game.querySelector('[data-stage-points]');
  const retry = game.querySelector('[data-reset-shape]');
  const skip = game.querySelector('[data-skip-stage]');
  const hint = game.querySelector('[data-shape-hint]');
  const playerDialog = games.querySelector('.shape-player-dialog');
  const playerForm = playerDialog.querySelector('form');
  const playerInput = playerDialog.querySelector('input');
  const anonymous = playerDialog.querySelector('[data-play-anonymous]');
  const playerSubmit = playerDialog.querySelector('[data-player-submit]');
  const playerEdit = game.querySelector('[data-player-edit]');
  const playerGreeting = game.querySelector('[data-player-greeting]');
  const playerError = playerDialog.querySelector('[data-player-error]');
  const saveStatus = game.querySelector('.shape-save-status');
  const rankDialog = games.querySelector('.shape-rank-dialog');
  const rankStatus = rankDialog.querySelector('[data-leaderboard-status]');
  const rankEntries = rankDialog.querySelector('[data-leaderboard-entries]');
  const rankTable = rankDialog.querySelector('.shape-rank-table');
  const rankPrevious = rankDialog.querySelector('[data-leaderboard-previous]');
  const rankNext = rankDialog.querySelector('[data-leaderboard-next]');
  const playerStorageKey = 'portfolio.shape-player.v1';

  const rounds = new Map();
  let player = readPlayer();
  const bestAttempts = new Map(readAttempts());
  const skippedStages = new Set(readSkips());
  const firstUnfinished = stages.findIndex((_, index) => !bestAttempts.has(index) && !skippedStages.has(index));
  let stageIndex = firstUnfinished < 0 ? stages.length - 1 : firstUnfinished;
  let round;
  let selected = null;
  let clockStart = null;
  let clockInterval = null;
  let skipNamePrompt = Boolean(player);
  let startAfterName = false;
  let saveQueue = Promise.resolve();
  let rankPage = 1;
  let rankRequest = 0;
  const pieces = () => stages[stageIndex].pieces;

  function formatTime(ms) {
    const tenths = Math.floor(ms / 100);
    const seconds = String(Math.floor(tenths / 10) % 60).padStart(2, '0');
    return `${Math.floor(tenths / 600)}:${seconds}.${tenths % 10}`;
  }

  function renderClock() {
    const runningTime = clockStart === null ? 0 : performance.now() - clockStart;
    timer.textContent = `Time ${formatTime(round.elapsed + runningTime)}`;
  }

  function resumeClock() {
    if (clockStart !== null || !round?.started || !launcher.hidden || document.hidden
      || playerDialog.open || rankDialog.open
      || round.placed.size === pieces().length) return;
    clockStart = performance.now();
    clockInterval = setInterval(renderClock, 100);
  }

  function pauseClock() {
    if (clockStart === null) return;
    round.elapsed += performance.now() - clockStart;
    clockStart = null;
    clearInterval(clockInterval);
    renderClock();
  }

  function readPlayer() {
    try {
      const stored = JSON.parse(localStorage.getItem(playerStorageKey));
      return typeof stored?.name === 'string' && /^[a-f0-9]{64}$/.test(stored.key) ? stored : null;
    } catch {
      return null;
    }
  }

  function readAttempts() {
    if (!player) return [];
    try {
      const saved = JSON.parse(localStorage.getItem(`${playerStorageKey}.${player.key}`));
      if (!Array.isArray(saved) || saved.length > stages.length) return [];
      return saved.filter(([index, attempt]) => Number.isInteger(index) && index >= 0 && index < stages.length
        && Number.isInteger(attempt?.points) && attempt.points >= 0 && attempt.points <= pointsPerStage
        && Number.isFinite(attempt.elapsed) && attempt.elapsed >= 0);
    } catch {
      return [];
    }
  }

  function readSkips() {
    if (!player) return [];
    try {
      const saved = JSON.parse(localStorage.getItem(`${playerStorageKey}.${player.key}.skips`));
      return Array.isArray(saved) ? saved.filter(index => Number.isInteger(index) && index >= 0 && index < stages.length - 1) : [];
    } catch {
      return [];
    }
  }

  function rememberPlayer() {
    try {
      localStorage.setItem(playerStorageKey, JSON.stringify(player));
      localStorage.setItem(`${playerStorageKey}.${player.key}`, JSON.stringify([...bestAttempts]));
      localStorage.setItem(`${playerStorageKey}.${player.key}.skips`, JSON.stringify([...skippedStages]));
    } catch {
      // The game can still run if browser storage is blocked.
    }
  }

  function savePlayer(profile) {
    const details = stages.map((_, index) => {
      const attempt = bestAttempts.get(index);
      return attempt ? [attempt.points, attempt.elapsed] : null;
    });
    const completed = details.filter(Boolean);
    const result = {
      ...profile,
      stages: completed.length,
      score: completed.reduce((sum, [points]) => sum + points, 0),
      elapsed: Math.round(completed.reduce((sum, [, elapsed]) => sum + elapsed, 0)),
      details,
    };
    saveQueue = saveQueue.then(async () => {
      try {
        window.portfolioLocalScores.save('shape', result);
        saveStatus.hidden = true;
      } catch {
        saveStatus.textContent = 'Could not save your score in this browser.';
        saveStatus.hidden = false;
      }
    });
    return saveQueue;
  }

  function showPlayerPrompt(beforePlay) {
    pauseClock();
    playerInput.value = player?.name ?? '';
    playerError.textContent = '';
    playerSubmit.textContent = beforePlay ? 'Play' : 'Save';
    anonymous.hidden = !beforePlay;
    playerDialog.showModal();
    playerInput.focus();
  }

  function startGame() {
    launcher.hidden = true;
    inline.hidden = false;
    renderPlayer();
    showStage(stageIndex);
    title.focus();
  }

  function renderPlayer() {
    playerGreeting.textContent = player ? `Welcome, ${player.name}` : 'Playing as a guest';
    const action = player ? 'Edit player name' : 'Add a player name';
    playerEdit.setAttribute('aria-label', action);
    playerEdit.title = action;
  }

  function rankText(tag, value, className) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value;
    return element;
  }

  function renderRank(entry) {
    const panel = document.createElement('details');
    panel.className = 'shape-ranked-player';
    panel.setAttribute('name', 'shape-rank');
    panel.classList.toggle('shape-ranked-top', entry.rank <= 5);
    const summary = document.createElement('summary');
    summary.append(
      rankText('span', `#${entry.rank}`),
      rankText('strong', entry.name),
      rankText('span', `${entry.score} pts`),
      rankText('small', `${entry.stages} stages · ${formatTime(entry.elapsed)}`),
    );
    panel.append(summary);
    if (!entry.details) {
      panel.append(rankText('p', 'Stage details are unavailable for this earlier score.', 'shape-rank-empty'));
      return panel;
    }

    const report = document.createElement('div');
    report.className = 'shape-rank-report';
    const points = Math.round(entry.score / entry.stages);
    const chart = rankText('span', `${points}%`, 'shape-rank-chart');
    chart.style.setProperty('--score-share', `${points}%`);
    chart.setAttribute('aria-hidden', 'true');
    const chartCaption = rankText('p', `${entry.score} of ${entry.stages * pointsPerStage} possible points across completed stages`);
    const chartRow = document.createElement('div');
    chartRow.className = 'shape-rank-chart-row';
    chartRow.append(chart, chartCaption);
    const stagesList = document.createElement('ol');
    stagesList.className = 'shape-rank-stages';
    entry.details.forEach((attempt, index) => {
      if (!attempt) return;
      const [score, elapsed] = attempt;
      const row = document.createElement('li');
      row.append(rankText('span', `Stage ${index + 1}`), rankText('span', `${score} pts`), rankText('span', formatTime(elapsed)));
      stagesList.append(row);
    });
    report.append(chartRow, stagesList);
    panel.append(report);
    return panel;
  }

  async function loadRanks(page = 1) {
    const request = ++rankRequest;
    rankStatus.textContent = 'Loading scores…';
    rankTable.hidden = true;
    try {
      await saveQueue;
      const result = window.portfolioLocalScores.list('shape', page);
      if (request !== rankRequest || !rankDialog.open) return;
      rankPage = result.page;
      rankPrevious.disabled = rankPage <= 1;
      rankNext.disabled = rankPage >= result.pages;
      rankEntries.replaceChildren();
      rankEntries.append(...result.entries.map(renderRank));
      rankPrevious.parentElement.hidden = result.pages <= 1;
      rankTable.hidden = result.total === 0;
      rankStatus.textContent = result.total === 0
        ? 'No scores in this browser yet. Complete a stage with a display name.'
        : `${result.total} ranked ${result.total === 1 ? 'player' : 'players'}${result.pages > 1 ? ` · Page ${result.page} of ${result.pages}` : ''}`;
    } catch {
      if (request === rankRequest && rankDialog.open) rankStatus.textContent = 'Scores are unavailable. Close and reopen to try again.';
    }
  }

  function normalise(points) {
    const left = Math.min(...points.map(([x]) => x));
    const top = Math.min(...points.map(([, y]) => y));
    return points.map(([x, y]) => [x - left, y - top]);
  }

  function turnedPoints(points, turns) {
    let rotated = points;
    for (let turn = 0; turn < turns % 4; turn++) rotated = rotated.map(([x, y]) => [-y, x]);
    return rotated;
  }

  function matchesOutline(outline, piece, turns) {
    const original = normalise(outline);
    const rotated = normalise(turnedPoints(piece, turns));
    if (original.length !== rotated.length) return false;
    return rotated.some((_, offset) => original.every(([x, y], index) => {
      const [otherX, otherY] = rotated[(offset + index) % rotated.length];
      return x === otherX && y === otherY;
    }));
  }

  function drawPiece(element, points, index, scale = 1) {
    const localPoints = normalise(points);
    const width = Math.max(...localPoints.map(([x]) => x));
    const height = Math.max(...localPoints.map(([, y]) => y));
    const polygon = localPoints.map(([x, y]) => `${100 * x / width}% ${100 * y / height}%`);
    element.style.left = `${Math.min(...points.map(([x]) => x))}%`;
    element.style.top = `${Math.min(...points.map(([, y]) => y))}%`;
    element.style.width = `${width * scale}%`;
    element.style.height = `${height * scale}%`;
    element.style.setProperty('--polygon', `polygon(${polygon.join(', ')})`);
    const stage = stages[stageIndex];
    const light = foldLighting[(stageIndex + index) % foldLighting.length];
    const shade = light < 0 ? 'black' : 'white';
    element.style.setProperty('--piece-colour', `color-mix(in srgb, ${stage.paper}, ${shade} ${Math.abs(light)}%)`);
    element.classList.add('shape-piece');
  }

  function addPaperMarks(target, points) {
    const { marks = [], markStyle = 'dot' } = stages[stageIndex];
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    const left = Math.min(...xs);
    const top = Math.min(...ys);
    const width = Math.max(...xs) - left;
    const height = Math.max(...ys) - top;
    for (const [x, y] of marks) {
      const inside = points.reduce((hit, [ax, ay], index) => {
        const [bx, by] = points.at(index - 1);
        return (ay > y) !== (by > y) && x < ax + (y - ay) * (bx - ax) / (by - ay) ? !hit : hit;
      }, false);
      if (!inside) continue;
      const mark = document.createElement('span');
      mark.className = `shape-paper-mark shape-paper-mark-${markStyle}`;
      mark.setAttribute('aria-hidden', 'true');
      mark.style.left = `${100 * (x - left) / width}%`;
      mark.style.top = `${100 * (y - top) / height}%`;
      mark.style.width = `${(markStyle === 'dot' ? 350 : 750) / width}%`;
      target.append(mark);
    }
  }

  function makeButton(label, className) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.setAttribute('aria-label', label);
    return button;
  }

  function createRound() {
    const order = pieces().map((_, index) => index);
    for (let index = order.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [order[index], order[other]] = [order[other], order[index]];
    }
    const turns = pieces().map((_, index) => {
      if (stageIndex < 3) return 0;
      if (stageIndex < 6) return index % 2 === 0 ? 1 : 0;
      return (index + stageIndex) % 3 + 1;
    });
    return { order, turns, placed: new Set(), used: new Set(), points: pointsPerStage, started: false, elapsed: 0, hints: 3, hintTarget: null };
  }

  function updateHeader() {
    const difficulty = ['Easy', 'Steady', 'Challenging', 'Expert'][Math.floor(stageIndex / 5)];
    const score = [...bestAttempts.values()].reduce((total, attempt) => total + attempt.points, 0);
    const best = bestAttempts.get(stageIndex);
    stageLabel.textContent = `Stage ${stageIndex + 1} / ${stages.length}`;
    stageLabel.title = difficulty;
    scoreLabel.textContent = `${score} pts`;
    bestLabel.hidden = !best;
    bestLabel.textContent = best ? `Stage best ${best.points} pts · ${formatTime(best.elapsed)}` : '';
    const completed = round.placed.size === pieces().length;
    pointsLabel.textContent = completed ? `${round.points} points earned this try` : `${round.points} points available · −${mistakeCost} per wrong placement`;
    previous.disabled = stageIndex === 0;
    next.disabled = stageIndex === stages.length - 1 || (!best && !skippedStages.has(stageIndex));
    skip.hidden = stageIndex === stages.length - 1 || Boolean(best) || skippedStages.has(stageIndex);
    hint.textContent = `Hint · ${round.hints} left`;
    hint.disabled = selected === null || round.hints === 0 || round.hintTarget !== null;
  }

  function renderTray() {
    tray.replaceChildren();
    const scale = 76 / Math.max(...pieces().map(points => Math.max(...normalise(points).flat())));
    for (const index of round.order) {
      const button = makeButton(`Piece ${index + 1}, ${round.turns[index] % 4 * 90} degrees`, 'shape-tray-button');
      const preview = document.createElement('span');
      drawPiece(preview, pieces()[index], index, scale);
      preview.style.transform = `rotate(${round.turns[index] * 90}deg)`;
      button.dataset.piece = index;
      button.disabled = round.used.has(index);
      button.draggable = !button.disabled;
      button.setAttribute('aria-pressed', String(selected === index));
      button.append(preview);
      tray.append(button);
    }
    rotate.disabled = selected === null;
  }

  function renderRound() {
    board.replaceChildren();
    board.classList.toggle('shape-board-hard', stageIndex >= 6);
    pieces().forEach((points, index) => {
      const target = makeButton(`Outline for piece ${index + 1}`, 'shape-target');
      drawPiece(target, points, index);
      target.dataset.target = index;
      target.disabled = round.placed.has(index);
      target.classList.toggle('is-placed', target.disabled);
      if (target.disabled) addPaperMarks(target, points);
      board.append(target);
    });
    renderTray();
    updateHeader();
    if (round.placed.size < pieces().length) {
      status.textContent = skippedStages.has(stageIndex) ? 'Skipped · No points awarded' : `${round.placed.size} of ${pieces().length} pieces placed.`;
    } else {
      status.textContent = bestAttempts.size === stages.length ? 'All 20 stages complete!' : 'Stage complete.';
    }
  }

  function showStage(index) {
    pauseClock();
    stageIndex = index;
    if (!rounds.has(index)) {
      const restored = createRound();
      const best = bestAttempts.get(index);
      if (best) {
        restored.points = best.points;
        restored.elapsed = best.elapsed;
        restored.placed = new Set(restored.order);
        restored.used = new Set(restored.order);
      }
      rounds.set(index, restored);
    }
    round = rounds.get(index);
    selected = null;
    round.hintTarget = null;
    rotate.hidden = stageIndex < 3;
    renderRound();
    renderClock();
    resumeClock();
  }

  function selectPiece(index) {
    round.started = true;
    resumeClock();
    if (selected !== index) {
      round.hintTarget = null;
      board.querySelector('.is-hinted')?.classList.remove('is-hinted');
      selected = index;
    }
    for (const piece of tray.children) {
      piece.setAttribute('aria-pressed', String(Number(piece.dataset.piece) === index));
    }
    rotate.disabled = false;
    updateHeader();
    status.textContent = `Piece ${index + 1} selected.`;
  }

  function placePiece(index) {
    if (selected === null) {
      status.textContent = 'Choose a piece first.';
      return;
    }
    if (!matchesOutline(pieces()[index], pieces()[selected], round.turns[selected])) {
      round.points = Math.max(0, round.points - mistakeCost);
      status.textContent = index !== selected ? 'Try a different outline.' : 'Rotate that piece to fit.';
      updateHeader();
      return;
    }
    round.placed.add(index);
    round.used.add(selected);
    round.hintTarget = null;
    selected = null;
    const finished = round.placed.size === pieces().length;
    if (finished) {
      pauseClock();
      skippedStages.delete(stageIndex);
      const best = bestAttempts.get(stageIndex);
      if (!best || round.points > best.points || (round.points === best.points && round.elapsed < best.elapsed)) {
        bestAttempts.set(stageIndex, { points: round.points, elapsed: round.elapsed });
        if (player) {
          rememberPlayer();
          savePlayer(player);
        }
      }
    }
    renderRound();
    const focusTarget = finished ? (next.disabled ? retry : next) : tray.querySelector('button:enabled');
    focusTarget?.focus({ preventScroll: true });
  }

  tray.addEventListener('click', event => {
    const button = event.target.closest('[data-piece]:enabled');
    if (button) selectPiece(Number(button.dataset.piece));
  });
  tray.addEventListener('dragstart', event => {
    const button = event.target.closest('[data-piece]:enabled');
    if (!button) return;
    selectPiece(Number(button.dataset.piece));
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', button.dataset.piece);
  });
  board.addEventListener('click', event => {
    const target = event.target.closest('[data-target]:enabled');
    if (target) placePiece(Number(target.dataset.target));
  });
  board.addEventListener('dragover', event => {
    if (selected !== null && event.target.closest('[data-target]:enabled')) event.preventDefault();
  });
  board.addEventListener('drop', event => {
    const target = event.target.closest('[data-target]:enabled');
    if (!target || event.dataTransfer.getData('text/plain') !== String(selected)) return;
    event.preventDefault();
    placePiece(Number(target.dataset.target));
  });
  rotate.addEventListener('click', () => {
    if (selected === null) return;
    const turns = ++round.turns[selected];
    const button = tray.querySelector(`[data-piece="${selected}"]`);
    button.firstElementChild.style.transform = `rotate(${turns * 90}deg)`;
    button.setAttribute('aria-label', `Piece ${selected + 1}, ${turns % 4 * 90} degrees`);
    status.textContent = `Piece ${selected + 1} turned to ${turns % 4 * 90} degrees.`;
  });
  hint.addEventListener('click', () => {
    if (hint.disabled) return;
    const target = [...board.children].find(button => !button.disabled
      && [0, 1, 2, 3].some(turn => matchesOutline(pieces()[Number(button.dataset.target)], pieces()[selected], turn)));
    if (!target) return;
    round.hintTarget = Number(target.dataset.target);
    round.hints--;
    target.classList.add('is-hinted');
    target.focus({ preventScroll: true });
    updateHeader();
    status.textContent = `Hint: try outline ${round.hintTarget + 1}. ${round.hints} left.`;
  });
  skip.addEventListener('click', () => {
    if (skip.hidden) return;
    skippedStages.add(stageIndex);
    if (player) rememberPlayer();
    showStage(stageIndex + 1);
    status.textContent = 'Previous stage skipped. You can go back to it.';
    stageLabel.focus({ preventScroll: true });
  });
  previous.addEventListener('click', () => {
    if (stageIndex === 0) return;
    showStage(stageIndex - 1);
    stageLabel.focus({ preventScroll: true });
  });
  next.addEventListener('click', () => {
    if (next.disabled) return;
    showStage(stageIndex + 1);
    stageLabel.focus({ preventScroll: true });
  });
  retry.addEventListener('click', () => {
    pauseClock();
    rounds.set(stageIndex, createRound());
    showStage(stageIndex);
  });

  launch.addEventListener('click', () => {
    if (skipNamePrompt) startGame();
    else showPlayerPrompt(true);
  });
  playerEdit.addEventListener('click', () => showPlayerPrompt(false));
  playerDialog.querySelector('[data-player-close]').addEventListener('click', () => playerDialog.close());
  playerDialog.addEventListener('close', () => {
    if (startAfterName) {
      startAfterName = false;
      startGame();
    } else {
      resumeClock();
    }
  });
  anonymous.addEventListener('click', () => {
    skipNamePrompt = true;
    startAfterName = true;
    playerDialog.close();
  });
  playerForm.addEventListener('submit', event => {
    event.preventDefault();
    const name = playerInput.value.trim();
    if (!name || name.length > 24 || /[\p{Cc}\p{Cf}]/u.test(name)) {
      playerError.textContent = 'Enter a display name with 1–24 visible characters.';
      return;
    }
    const key = player?.key ?? Array.from(crypto.getRandomValues(new Uint8Array(32)),
      byte => byte.toString(16).padStart(2, '0')).join('');
    player = { key, name };
    rememberPlayer();
    skipNamePrompt = true;
    startAfterName = !anonymous.hidden;
    renderPlayer();
    savePlayer(player);
    playerDialog.close();
  });
  for (const button of games.querySelectorAll('[data-leaderboard-open]')) {
    button.addEventListener('click', () => {
      pauseClock();
      if (player && (bestAttempts.size || !saveStatus.hidden)) savePlayer(player);
      rankDialog.showModal();
      loadRanks();
    });
  }
  rankDialog.querySelector('[data-leaderboard-close]').addEventListener('click', () => rankDialog.close());
  rankDialog.addEventListener('close', resumeClock);
  rankPrevious.addEventListener('click', () => loadRanks(rankPage - 1));
  rankNext.addEventListener('click', () => loadRanks(rankPage + 1));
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
    (inline.hidden ? launch : expand).focus({ preventScroll: true });
  });
  game.querySelector('[data-all-games]').addEventListener('click', () => {
    pauseClock();
    inline.hidden = true;
    launcher.hidden = false;
    if (dialog.open) dialog.close();
    else launch.focus();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseClock();
    else resumeClock();
  });
  games.hidden = false;
})();
