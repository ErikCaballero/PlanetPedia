/* ¿Qué especie soy? — Juego de lore de PlanetPedia.
 * Las especies se eligen de manera INDEPENDIENTE en cada ronda (con reemplazo).
 * No se almacena historial para evitar repeticiones.
 */
(() => {
  'use strict';

  const ROUNDS = 5;
  const TIME_LIMIT = 180; // segundos para las cinco especies, solo Contrarreloj
  const POINTS = [100, 80, 65, 50, 35, 20];
  const WRONG_PENALTY = 10;
  const OPTIONS_PENALTY = 15;
  const MAX_ATTEMPTS = 3;
  const STORE_KEY = 'planetpedia-adivina-especie-v1';
  const TYPES = ['Comportamiento', 'Historia y lore', 'Cultura y sociedad', 'Relaciones galácticas', 'Biología y habilidades', 'Planeta natal y apariencia'];

  const $ = (id) => document.getElementById(id);
  const elements = {
    start: $('startScreen'), game: $('gameScreen'), end: $('endScreen'),
    normal: $('normalMode'), timed: $('timedMode'), play: $('startButton'), loadError: $('loadError'),
    round: $('roundValue'), total: $('scoreValue'), possible: $('possibleValue'),
    time: $('timeValue'), timeLabel: $('timeLabel'), timeBox: $('timeBox'), progress: $('roundProgress'),
    clues: $('clueList'), clueCount: $('clueCount'), revealClue: $('revealButton'),
    input: $('answerInput'), form: $('answerForm'), feedback: $('feedback'), attempts: $('attemptsValue'),
    unlock: $('unlockOptions'), choices: $('optionsGrid'),
    skip: $('skipButton'), quit: $('quitButton'),
    reveal: $('revealPanel'), revealStatus: $('revealStatus'), revealHeading: $('revealHeading'),
    revealDescription: $('revealDescription'), revealPoints: $('revealPoints'), revealImage: $('revealImage'),
    revealLink: $('revealLink'), next: $('nextButton'),
    endHeading: $('endHeading'), endDescription: $('endDescription'), endStats: $('endStats'),
    endHistory: $('endHistory'), recordMessage: $('recordMessage'), replay: $('replayButton'),
    startHistory: $('startHistory')
  };

  const speciesCatalog = Array.isArray(window.SPECIES_DATA?.species) ? window.SPECIES_DATA.species : [];
  const clueCatalog = window.PLANETPEDIA_PISTAS || {};
  const species = speciesCatalog.filter(s => Array.isArray(clueCatalog[s.id]) && clueCatalog[s.id].length === 6);
  const dataValid = species.length > 0 && species.every(s => clueCatalog[s.id].every(h => typeof h === 'string' && h.length));

  let selectedMode = 'normal';
  let mode = 'normal';
  let active = false;
  let resolved = false;
  let current = null;
  let round = 0;
  let totalPoints = 0;
  let clueLevel = 0;
  let attemptsUsed = 0;
  let usedOptions = false;
  let roundResults = [];
  let deadline = 0;
  let clockInterval = null;
  let gameFinished = false;

  function showScreen(which) {
    [elements.start, elements.game, elements.end].forEach(el => { el.hidden = (el !== which); });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function normalize(value) {
    return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[’'´`]/g, '').replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ').trim().replace(/^(los|las|el|la)\s+/, '');
  }

  function correctAnswer(raw, speciesName) {
    const response = normalize(raw);
    const correct = normalize(speciesName);
    if (!response) return false;
    if (response === correct) return true;
    // Acepta también un singular evidente: «Grimorium», «Ultramita».
    return correct.endsWith('s') && response === correct.slice(0, -1);
  }

  function randomSpecies() {
    // Muestreo CON reemplazo: no evita repetir entre rondas ni partidas.
    return species[Math.floor(Math.random() * species.length)];
  }

  function currentPossible() {
    return Math.max(0, POINTS[clueLevel] - WRONG_PENALTY * attemptsUsed - (usedOptions ? OPTIONS_PENALTY : 0));
  }

  function renderScore() {
    elements.total.textContent = totalPoints;
    elements.possible.textContent = currentPossible();
    elements.attempts.textContent = MAX_ATTEMPTS - attemptsUsed;
  }

  function setMode(value) {
    selectedMode = value;
    elements.normal.classList.toggle('active', value === 'normal');
    elements.timed.classList.toggle('active', value === 'contrarreloj');
    elements.normal.setAttribute('aria-pressed', String(value === 'normal'));
    elements.timed.setAttribute('aria-pressed', String(value === 'contrarreloj'));
  }

  function renderClues() {
    elements.clues.replaceChildren();
    for (let index = 0; index <= clueLevel; index++) {
      const li = document.createElement('li');
      const number = document.createElement('span');
      number.className = 'clue-index';
      number.textContent = String(index + 1).padStart(2, '0');
      const content = document.createElement('div');
      const category = document.createElement('span');
      category.className = 'clue-category';
      category.textContent = TYPES[index];
      const message = document.createElement('p');
      message.className = 'clue-body';
      message.textContent = clueCatalog[current.id][index];
      content.append(category, message);
      li.append(number, content);
      elements.clues.append(li);
    }
    elements.clueCount.textContent = `Pista ${clueLevel + 1} de 6`;
    elements.revealClue.disabled = resolved || clueLevel === 5;
    elements.revealClue.textContent = clueLevel === 5 ? 'No quedan más pistas' : 'Revelar otra pista →';
    elements.unlock.disabled = resolved || clueLevel < 3 || usedOptions;
    renderScore();
  }

  function showFeedback(message, type) {
    elements.feedback.textContent = message;
    elements.feedback.className = 'feedback' + (type ? ' ' + type : '');
  }

  function startRound() {
    if (gameFinished || round >= ROUNDS) return;
    current = randomSpecies();
    round += 1;
    clueLevel = 0;
    attemptsUsed = 0;
    usedOptions = false;
    resolved = false;
    elements.round.textContent = round;
    elements.progress.style.width = `${(round / ROUNDS) * 100}%`;
    elements.form.hidden = false;
    elements.reveal.hidden = true;
    elements.input.disabled = false;
    elements.input.value = '';
    elements.choices.hidden = true;
    elements.choices.replaceChildren();
    elements.skip.disabled = false;
    elements.unlock.hidden = false;
    elements.next.textContent = round < ROUNDS ? 'Siguiente expediente →' : 'Ver resultados →';
    showFeedback('', '');
    renderClues();
    elements.input.focus({ preventScroll: true });
  }

  function showAnswers() {
    if (resolved || usedOptions || clueLevel < 3 || gameFinished) return;
    usedOptions = true;
    elements.unlock.disabled = true;
    elements.unlock.hidden = true;
    const others = species.filter(s => s.id !== current.id);
    // Tres respuestas incorrectas distintas y una correcta, en orden aleatorio.
    for (let i = others.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [others[i], others[j]] = [others[j], others[i]];
    }
    const choices = [current, ...others.slice(0, 3)];
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    elements.choices.hidden = false;
    for (const candidate of choices) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'option-btn';
      button.textContent = candidate.name;
      button.addEventListener('click', () => verifyAnswer(candidate.name));
      elements.choices.append(button);
    }
    renderScore();
    showFeedback('Cuatro opciones desbloqueadas. Puedes seguir escribiendo si lo prefieres.', '');
  }

  function verifyAnswer(value) {
    if (resolved || gameFinished || !active) return;
    if (!String(value).trim()) { showFeedback('Escribe el nombre de una especie.', 'error'); return; }
    if (correctAnswer(value, current.name)) {
      const award = currentPossible();
      totalPoints += award;
      completeRound(true, award, attemptsUsed === 0, clueLevel === 0);
      return;
    }
    attemptsUsed += 1;
    renderScore();
    elements.input.value = '';
    if (attemptsUsed >= MAX_ATTEMPTS) {
      completeRound(false, 0, false, false);
    } else {
      showFeedback(`No coincide. Te quedan ${MAX_ATTEMPTS - attemptsUsed} intentos.`, 'error');
      elements.input.focus({ preventScroll: true });
    }
  }

  function completeRound(won, points, firstAttempt, firstClue) {
    if (resolved || gameFinished) return;
    resolved = true;
    roundResults.push({ id: current.id, name: current.name, page: current.page, won, points, firstAttempt, firstClue });
    elements.input.disabled = true;
    elements.form.hidden = true;
    elements.unlock.disabled = true;
    elements.skip.disabled = true;
    elements.choices.querySelectorAll('button').forEach(b => { b.disabled = true; });
    elements.revealClue.disabled = true;
    elements.reveal.hidden = false;
    elements.revealStatus.textContent = won ? 'IDENTIFICACIÓN CORRECTA' : 'IDENTIDAD REVELADA';
    elements.revealHeading.textContent = current.name;
    elements.revealDescription.textContent = `Un detalle de su historia: ${clueCatalog[current.id][1]}`;
    elements.revealPoints.textContent = won ? `+${points} puntos en este expediente` : '0 puntos en este expediente';
    elements.revealPoints.style.color = won ? 'var(--gg-green)' : 'var(--gg-red)';
    elements.revealImage.src = current.image;
    elements.revealImage.alt = `Imagen de ${current.name}`;
    elements.revealLink.href = current.page;
    showFeedback(won ? '¡Respuesta correcta!' : 'No se ha acertado este expediente.', won ? 'success' : 'error');
    renderScore();
    elements.reveal.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function clearTimer() {
    if (clockInterval !== null) clearInterval(clockInterval);
    clockInterval = null;
  }

  function tick() {
    if (mode !== 'contrarreloj' || !active || gameFinished) return;
    const secondsLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = String(secondsLeft % 60).padStart(2, '0');
    elements.time.textContent = `${minutes}:${seconds}`;
    elements.timeBox.classList.toggle('warning', secondsLeft <= 45 && secondsLeft > 15);
    elements.timeBox.classList.toggle('urgent', secondsLeft <= 15);
    if (secondsLeft === 0) finishGame(true);
  }

  function readRecords() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch (_) { return {}; }
  }

  function saveRecords() {
    const all = readRecords();
    const previous = all[mode] || { games: 0, questions: 0, correct: 0, firstAttempt: 0, best: 0 };
    const correct = roundResults.filter(r => r.won);
    const bestBefore = previous.best || 0;
    all[mode] = {
      games: (previous.games || 0) + 1,
      questions: (previous.questions || 0) + roundResults.length,
      correct: (previous.correct || 0) + correct.length,
      firstAttempt: (previous.firstAttempt || 0) + correct.filter(r => r.firstAttempt).length,
      best: Math.max(bestBefore, totalPoints)
    };
    try { localStorage.setItem(STORE_KEY, JSON.stringify(all)); } catch (_) { /* almacenamiento deshabilitado */ }
    return totalPoints > bestBefore;
  }

  function renderStartStats() {
    const all = readRecords();
    const modes = Object.entries({ normal: 'Normal', contrarreloj: 'Contrarreloj' });
    const played = modes.filter(([key]) => (all[key]?.games || 0) > 0);
    elements.startHistory.hidden = played.length === 0;
    elements.startHistory.textContent = '';
    if (!played.length) return;
    const title = document.createElement('strong');
    title.textContent = 'Tus estadísticas guardadas en este navegador';
    elements.startHistory.append(title);
    for (const [key, titleLabel] of played) {
      const p = document.createElement('p');
      const value = all[key];
      p.textContent = `${titleLabel}: ${value.games} partidas · récord ${value.best} puntos · ${value.correct} aciertos`;
      elements.startHistory.append(p);
    }
  }

  function finishGame(outOfTime = false) {
    if (gameFinished) return;
    gameFinished = true;
    active = false;
    clearTimer();
    if (!resolved && current) {
      // Una especie en curso cuando acaba el reloj se considera no acertada.
      roundResults.push({ id: current.id, name: current.name, page: current.page, won: false, points: 0, firstAttempt: false, firstClue: false });
    }
    elements.endHeading.textContent = outOfTime ? '¡Se agotó el tiempo!' : 'Investigación completada';
    elements.endDescription.textContent = outOfTime
      ? `El reloj se ha detenido. Has examinado ${roundResults.length} de los ${ROUNDS} expedientes posibles.`
      : `Has terminado tus ${ROUNDS} expedientes en modo ${mode === 'normal' ? 'Normal' : 'Contrarreloj'}.`;
    const won = roundResults.filter(r => r.won);
    const firstTry = won.filter(r => r.firstAttempt);
    const firstClue = won.filter(r => r.firstClue);
    const scores = [
      [totalPoints, 'Puntos'],
      [`${won.length}/${ROUNDS}`, 'Especies acertadas'],
      [`${firstTry.length}/${roundResults.length || ROUNDS}`, 'Aciertos al primer intento'],
      [firstClue.length, 'Con una sola pista']
    ];
    elements.endStats.replaceChildren();
    for (const [value, title] of scores) {
      const tile = document.createElement('div');
      const amount = document.createElement('strong'); amount.textContent = value;
      const label = document.createElement('span'); label.textContent = title;
      tile.append(amount, label);
      elements.endStats.append(tile);
    }
    elements.endHistory.replaceChildren();
    for (const result of roundResults) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = result.page; link.textContent = result.name;
      link.title = 'Abrir su ficha en PlanetPedia';
      const points = document.createElement('strong');
      points.textContent = result.won ? `✓ +${result.points} pts` : '✕ 0 pts';
      points.className = result.won ? 'right' : 'wrong';
      item.append(link, points);
      elements.endHistory.append(item);
    }
    const newRecord = saveRecords();
    const stats = readRecords()[mode];
    const pct = stats?.questions ? Math.round((stats.firstAttempt / stats.questions) * 100) : 0;
    elements.recordMessage.textContent = `${newRecord ? '¡Nuevo récord! · ' : ''}Récord de ${mode === 'normal' ? 'Normal' : 'Contrarreloj'}: ${stats?.best ?? totalPoints} puntos. Aciertos al primer intento (acumulado): ${pct}%.`;
    showScreen(elements.end);
  }

  function startGame() {
    if (!dataValid) {
      elements.loadError.hidden = false;
      elements.loadError.textContent = 'No se ha podido cargar el catálogo o las pistas. Comprueba los archivos del juego.';
      return;
    }
    clearTimer();
    mode = selectedMode;
    round = 0;
    totalPoints = 0;
    roundResults = [];
    current = null;
    resolved = false;
    gameFinished = false;
    active = true;
    elements.total.textContent = '0';
    elements.timeBox.classList.remove('warning','urgent');
    elements.timeLabel.textContent = mode === 'normal' ? 'Modo' : 'Tiempo restante';
    elements.time.textContent = mode === 'normal' ? 'Normal' : '3:00';
    showScreen(elements.game);
    startRound();
    if (mode === 'contrarreloj') {
      deadline = Date.now() + TIME_LIMIT * 1000;
      clockInterval = setInterval(tick, 250);
    }
  }

  function backToMenu() {
    if (active && !window.confirm('¿Seguro que quieres abandonar la partida? No se guardará el resultado.')) return;
    clearTimer();
    active = false;
    gameFinished = true;
    renderStartStats();
    showScreen(elements.start);
  }

  elements.normal.addEventListener('click', () => setMode('normal'));
  elements.timed.addEventListener('click', () => setMode('contrarreloj'));
  elements.play.addEventListener('click', startGame);
  elements.revealClue.addEventListener('click', () => {
    if (!resolved && !gameFinished && clueLevel < 5) { clueLevel++; renderClues(); }
  });
  elements.unlock.addEventListener('click', showAnswers);
  elements.form.addEventListener('submit', event => { event.preventDefault(); verifyAnswer(elements.input.value); });
  elements.skip.addEventListener('click', () => completeRound(false, 0, false, false));
  elements.quit.addEventListener('click', backToMenu);
  elements.next.addEventListener('click', () => {
    if (!resolved || gameFinished) return;
    if (round === ROUNDS) finishGame(false);
    else { startRound(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  elements.replay.addEventListener('click', () => { renderStartStats(); showScreen(elements.start); });

  renderStartStats();
  if (!dataValid) {
    elements.loadError.hidden = false;
    elements.loadError.textContent = 'No se encontraron pistas válidas. Comprueba species.js y pistas.js.';
    elements.play.disabled = true;
  }
  // Pequeña interfaz de pruebas no expuesta en la UI, sin afectar el resultado.
  window.PLANETPEDIA_GUESS_INFO = Object.freeze({ speciesCount: species.length, rounds: ROUNDS, seconds: TIME_LIMIT });
})();
