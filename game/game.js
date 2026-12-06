/* game.js — HOLLOW WORDS: every word lost its middle. Put it back.
 * The twist: the player never sees a whole word. They see its first and
 * last letters, a one-line clue, and empty boxes where the middle fell
 * out. Type the missing letters, beat the 90-second clock, keep a streak.
 *
 * Pure rules live in the functions below (hollowOut, scoreForGuess,
 * pickRoundWords, checkGuess) and are exposed on window.HollowWords so
 * they can be tested without a browser. Rendering lives in render* and
 * only touches the DOM when the page actually has the #app element. */
(function () {
  "use strict";

  var ROUNDS_PER_GAME = 8;
  var TIME_LIMIT_S = 90;
  var WRONG_COST_S = 5;      // a wrong guess costs 5 seconds
  var BASE_POINTS = 100;     // points for a correct word
  var STREAK_BONUS = 20;     // extra points per step of the streak

  /* --- pure rules ---------------------------------------------------- */

  // Blank out the middle of a word. 2 letters for short words, 3 for
  // long ones, always a centred chunk; first and last letters stay.
  // Returns { display, blanks, answer } where display shows "_" per
  // blank and answer is the missing letters in order.
  function hollowOut(word) {
    var n = word.length <= 6 ? 2 : 3;
    var start = Math.floor((word.length - n) / 2);
    var blanks = [];
    var chars = word.split("");
    for (var i = 0; i < n; i++) {
      blanks.push(start + i);
      chars[start + i] = "_";
    }
    return { display: chars.join(""), blanks: blanks, answer: word.slice(start, start + n) };
  }

  // Points for a correct guess at the current streak (streak counts
  // this word already: 1st in a row = 100, 2nd = 120, 3rd = 140 ...).
  function scoreForGuess(streak) {
    return BASE_POINTS + STREAK_BONUS * (streak - 1);
  }

  // True when the typed letters, in order, are the missing middle.
  function checkGuess(hollowed, typed) {
    return typed.toUpperCase() === hollowed.answer;
  }

  // Pick n distinct words for a game, shuffled. rng defaults to
  // Math.random; a seeded function can be passed for screenshots.
  function pickRoundWords(all, n, rng) {
    var rand = rng || Math.random;
    var pool = all.slice();
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    return pool.slice(0, n);
  }

  /* --- game state ------------------------------------------------------ */

  function newGame(words) {
    return {
      words: words, round: 0, score: 0, streak: 0, bestStreak: 0,
      solved: 0, guesses: 0, correctGuesses: 0,
      secondsLeft: TIME_LIMIT_S, over: false, timerId: null,
      current: null, typed: "", wrongThisRound: 0, revealed: 0
    };
  }

  function startRound(state) {
    var entry = state.words[state.round];
    state.current = { entry: entry, hollowed: hollowOut(entry.w) };
    state.typed = "";
    state.wrongThisRound = 0;
    state.revealed = 0;
  }

  // Apply one submitted guess. Returns "correct" | "wrong" | "ignored".
  function submitGuess(state, typed) {
    if (state.over || !state.current) return "ignored";
    if (typed.length !== state.current.hollowed.answer.length) return "ignored";
    state.guesses++;
    if (checkGuess(state.current.hollowed, typed)) {
      state.correctGuesses++;
      state.streak++;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.score += scoreForGuess(state.streak);
      state.solved++;
      return "correct";
    }
    state.streak = 0;
    state.secondsLeft = Math.max(0, state.secondsLeft - WRONG_COST_S);
    state.wrongThisRound++;
    // Two wrong guesses on one word: the game gives one letter back.
    if (state.wrongThisRound === 2 && state.revealed < state.current.hollowed.answer.length) {
      state.revealed++;
    }
    if (state.secondsLeft <= 0) state.over = true;
    return "wrong";
  }

  function nextRound(state) {
    state.round++;
    if (state.round >= state.words.length) { state.over = true; return false; }
    startRound(state);
    return true;
  }

  /* --- sound (tiny WebAudio blips, generated, no files) --------------- */

  var audioCtx = null, muted = false;
  function beep(freq, ms) {
    if (muted) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = freq; o.type = "sine";
      g.gain.setValueAtTime(0.08, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + ms / 1000);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + ms / 1000);
    } catch (e) { /* sound is decoration; never break the game */ }
  }

  /* --- rendering ------------------------------------------------------- */

  var el = {};
  function grabElements() {
    ["app", "screen-start", "screen-play", "screen-end",
     "word-row", "clue", "feedback", "score", "streak", "timer-bar",
     "timer-text", "round-dots", "end-score", "end-stats", "end-title",
     "btn-play", "btn-again", "btn-check", "btn-hint", "btn-mute", "keys"
    ].forEach(function (id) { el[id] = document.getElementById(id); });
  }

  function showScreen(which) {
    ["screen-start", "screen-play", "screen-end"].forEach(function (id) {
      if (el[id]) el[id].hidden = (id !== which);
    });
  }

  function renderWord(state) {
    var h = state.current.hollowed, html = "";
    for (var i = 0; i < state.current.entry.w.length; i++) {
      if (h.blanks.indexOf(i) >= 0) {
        var pos = h.blanks.indexOf(i);
        var letter = "";
        // state.typed holds only the letters for slots that are NOT
        // revealed yet, so it is indexed by (pos - revealed).
        if (pos < state.revealed) letter = h.answer[pos];
        else if (pos - state.revealed < state.typed.length) letter = state.typed[pos - state.revealed];
        html += '<span class="tile blank' + (letter ? " filled" : "") + '">' + (letter || "") + "</span>";
      } else {
        html += '<span class="tile fixed">' + state.current.entry.w[i] + "</span>";
      }
    }
    el["word-row"].innerHTML = html;
    el.clue.textContent = "“" + state.current.entry.clue + "”";
    el["round-dots"].innerHTML = state.words.map(function (_, i) {
      var cls = i < state.round ? "done" : (i === state.round ? "now" : "");
      return '<span class="dot ' + cls + '"></span>';
    }).join("");
  }

  function renderHud(state) {
    el.score.textContent = state.score;
    el.streak.textContent = state.streak > 1 ? "🔥 ×" + state.streak : "—";
    el["timer-text"].textContent = state.secondsLeft + "s";
    el["timer-bar"].style.width = (100 * state.secondsLeft / TIME_LIMIT_S) + "%";
    el["timer-bar"].classList.toggle("low", state.secondsLeft <= 20);
  }

  function setFeedback(text, kind) {
    el.feedback.textContent = text;
    el.feedback.className = "feedback " + (kind || "");
  }

  function renderEnd(state, reason) {
    el["end-score"].textContent = state.score;
    el["end-title"].textContent = reason === "time" ? "Time's up!" : "All words restored!";
    var acc = state.guesses ? Math.round(100 * state.correctGuesses / state.guesses) : 0;
    el["end-stats"].innerHTML =
      "<b>" + state.solved + " / " + state.words.length + "</b> words restored &nbsp;·&nbsp; " +
      "best streak <b>×" + state.bestStreak + "</b> &nbsp;·&nbsp; " +
      "accuracy <b>" + acc + "%</b> &nbsp;·&nbsp; " +
      "time left <b>" + state.secondsLeft + "s</b>";
    showScreen("screen-end");
  }

  /* --- wiring ---------------------------------------------------------- */

  var state = null;

  // readTyped returns the whole missing middle as currently shown:
  // revealed letters plus what the player typed, in order.
  function readTyped() {
    var h = state.current.hollowed, out = "";
    for (var pos = 0; pos < h.answer.length; pos++) {
      out += pos < state.revealed ? h.answer[pos] : (state.typed[pos - state.revealed] || "");
    }
    return out;
  }

  function onCheck() {
    if (!state || state.over) return;
    var typed = readTyped();
    var need = state.current.hollowed.answer.length;
    if (typed.length < need) {
      setFeedback("Type all " + need + " missing letters first.", "hint");
      return;
    }
    var result = submitGuess(state, typed);
    if (result === "correct") {
      beep(660, 120); setTimeout(function () { beep(880, 160); }, 90);
      var gained = scoreForGuess(state.streak);
      setFeedback("✓ " + state.current.entry.w + " — +" + gained + " points!", "good");
      renderHud(state); renderWord(state);
      setTimeout(function () {
        if (state.over) { finish("done"); return; }
        if (nextRound(state)) { renderWord(state); renderHud(state); setFeedback("", ""); }
        else finish("done");
      }, 900);
    } else if (result === "wrong") {
      beep(180, 180);
      state.typed = ""; // a wrong guess clears what was typed for this word
      var msg = "✗ Not that — −" + WRONG_COST_S + "s.";
      if (state.revealed > 0) msg += " Hint: one letter was given back.";
      setFeedback(msg, "bad");
      renderHud(state); renderWord(state);
      if (state.over) setTimeout(function () { finish("time"); }, 600);
    }
  }

  function onHint() {
    if (!state || state.over || !state.current) return;
    if (state.revealed >= state.current.hollowed.answer.length) return;
    state.revealed++;
    state.typed = ""; // revealing shifts the slots, so retype the rest
    state.secondsLeft = Math.max(0, state.secondsLeft - 3);
    setFeedback("Hint: a letter was revealed — −3s.", "hint");
    beep(440, 100);
    renderHud(state); renderWord(state);
    if (state.secondsLeft <= 0) { state.over = true; setTimeout(function () { finish("time"); }, 600); }
  }

  function buildKeys() {
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function (ch) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "key"; b.textContent = ch;
      b.addEventListener("click", function () { typeLetter(ch); });
      el.keys.appendChild(b);
    });
  }

  function typeLetter(ch) {
    if (!state || state.over || !state.current) return;
    var need = state.current.hollowed.answer.length - state.revealed;
    if (state.typed.length >= need) return;
    state.typed += ch;
    renderWord(state);
    beep(520, 40);
    if (state.typed.length === need) onCheck();
  }

  function onKeyDown(e) {
    if (!state || state.over || el["screen-play"].hidden) return;
    if (/^[a-zA-Z]$/.test(e.key)) { typeLetter(e.key.toUpperCase()); e.preventDefault(); }
    else if (e.key === "Backspace") {
      state.typed = state.typed.slice(0, -1); renderWord(state); e.preventDefault();
    } else if (e.key === "Enter") { onCheck(); e.preventDefault(); }
  }

  function startGame(seedFn) {
    var words = pickRoundWords(window.HOLLOW_WORDS, ROUNDS_PER_GAME, seedFn);
    state = newGame(words);
    startRound(state);
    showScreen("screen-play");
    setFeedback("Type the missing middle letters, then press ✓.", "hint");
    renderWord(state); renderHud(state);
    clearInterval(state.timerId);
    state.timerId = setInterval(function () {
      state.secondsLeft--;
      renderHud(state);
      if (state.secondsLeft <= 0) {
        state.over = true; clearInterval(state.timerId); finish("time");
      }
    }, 1000);
  }

  function finish(reason) {
    if (state) clearInterval(state.timerId);
    beep(reason === "done" ? 880 : 220, 250);
    renderEnd(state, reason);
  }

  // Screenshot helper: ?scene=start|play|solved|end renders one fixed,
  // deterministic state of the real game in a real browser, so the maker
  // can capture the 3-4 screenshots the bounty asks for. It changes no
  // rules — it only picks the opening state.
  function applyScene() {
    var scene = new URLSearchParams(window.location.search).get("scene");
    if (!scene || scene === "start") return;
    var fixed = function () { return 0.99; }; // no shuffle: words stay in list order
    if (scene === "play" || scene === "solved") {
      startGame(fixed);
      state.score = 240; state.streak = 2; state.bestStreak = 2;
      state.secondsLeft = 62; state.solved = 2; state.round = 2;
      startRound(state);
      if (scene === "play") {
        state.typed = state.current.hollowed.answer[0];
        renderWord(state); renderHud(state);
        setFeedback("Type the missing middle letters, then press ✓.", "hint");
      } else {
        state.typed = state.current.hollowed.answer;
        var gained = scoreForGuess(3);
        state.score += gained; state.solved = 3; state.streak = 3;
        renderWord(state); renderHud(state);
        setFeedback("✓ " + state.current.entry.w + " — +" + gained + " points!", "good");
      }
      clearInterval(state.timerId); // frozen frame for a screenshot
    } else if (scene === "end") {
      startGame(fixed);
      state.score = 740; state.solved = 7; state.bestStreak = 4;
      state.guesses = 9; state.correctGuesses = 7; state.secondsLeft = 18;
      clearInterval(state.timerId);
      state.over = true;
      renderEnd(state, "done");
    }
  }

  function init() {
    if (typeof document === "undefined" || !document.getElementById("app")) return;
    grabElements();
    buildKeys();
    el["btn-play"].addEventListener("click", function () { beep(600, 80); startGame(); });
    el["btn-again"].addEventListener("click", function () { beep(600, 80); startGame(); });
    el["btn-check"].addEventListener("click", onCheck);
    el["btn-hint"].addEventListener("click", onHint);
    el["btn-mute"].addEventListener("click", function () {
      muted = !muted; el["btn-mute"].textContent = muted ? "🔇 Sound off" : "🔊 Sound on";
    });
    document.addEventListener("keydown", onKeyDown);
    showScreen("screen-start");
    applyScene();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }

  // Exposed for testing without a browser (dev/test.mjs).
  window.HollowWords = {
    hollowOut: hollowOut, scoreForGuess: scoreForGuess,
    checkGuess: checkGuess, pickRoundWords: pickRoundWords,
    newGame: newGame, startRound: startRound,
    submitGuess: submitGuess, nextRound: nextRound,
    ROUNDS_PER_GAME: ROUNDS_PER_GAME, TIME_LIMIT_S: TIME_LIMIT_S
  };
})();
