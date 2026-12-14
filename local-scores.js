// Static export: scores never leave the browser.
(() => {
  const size = 20;
  const namespace = 'vipin-portfolio-trial.local-scores.v1.';
  const sort = (a, b) => b.score - a.score || b.stages - a.stages || a.elapsed - b.elapsed;
  function read(game) {
    const data = JSON.parse(localStorage.getItem(namespace + game) || '[]');
    return Array.isArray(data) ? data : [];
  }
  window.portfolioLocalScores = {
    save(game, { key, name, score, stages, elapsed, details }) {
      const records = read(game);
      const old = records.find(entry => entry.key === key);
      if (stages || old) {
        const proposed = { key, name, score, stages, elapsed, details };
        const best = old && (!stages || sort(old, proposed) < 0) ? { ...old, name } : proposed;
        localStorage.setItem(namespace + game, JSON.stringify([...records.filter(entry => entry.key !== key), best]));
      }
    },
    list(game, requested = 1) {
      const records = read(game).sort(sort);
      const pages = Math.max(1, Math.ceil(records.length / size));
      const page = Math.max(1, Math.min(Number(requested) || 1, pages));
      const offset = (page - 1) * size;
      return { total: records.length, page, pages, entries: records.slice(offset, offset + size)
        .map(({ key, ...entry }, idx) => ({ ...entry, rank: offset + idx + 1 })) };
    },
  };
})();
