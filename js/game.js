/* The visit: snow, the room, the tape, then the cake. */
(function () {
  const CFG = window.CABIN || {};
  const query = new URLSearchParams(location.search);
  const DEBUG = query.has("debug");
  const FAST = query.has("fast");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const GLASS = { x: 76.3, y: 25.6, w: 15, h: 20 };
  const WINDOW = { x: 34.2, y: 15, w: 17.8, h: 30.6 };
  const FIRE = { x: 6, y: 42, w: 15, h: 26 };
  const CHIMNEY = { x: 58.5, y: 22 };

  const SCENES = {
    outside: [
      { id: "door", label: "door", x: 46.1, y: 49.6, w: 7.8, h: 24.7, hint: true },
      { id: "winL", label: "window", x: 37.6, y: 48.5, w: 7.2, h: 12 },
      { id: "winR", label: "window", x: 55.4, y: 48.5, w: 7.2, h: 12 },
      { id: "moon", label: "moon", x: 19.2, y: 6.5, w: 14, h: 23 },
      { id: "pineL", label: "pine", x: 0, y: 16, w: 16, h: 52 },
      { id: "pineR", label: "pine", x: 80, y: 12, w: 20, h: 54 },
    ],
    inside: [
      { id: "stocking", label: "stocking", x: 7, y: 4, w: 12, h: 20 },
      { id: "fire", label: "fire", x: 6, y: 40, w: 15, h: 26 },
      { id: "cat", label: "cat", x: 1.2, y: 66, w: 12, h: 12 },
      { id: "window", label: "window", x: 33, y: 14, w: 20, h: 32 },
      { id: "tree", label: "tree", x: 54, y: 18, w: 12, h: 38 },
      { id: "giftG", label: "green box", x: 57, y: 58, w: 8, h: 16 },
      { id: "giftR", label: "red box", x: 65, y: 58, w: 8, h: 16 },
      { id: "cake", label: "closer", aria: "cake", x: 31.4, y: 47.2, w: 21.6, h: 33.6, hint: true },
      { id: "wicks", label: "blow", aria: "blow out the candles", x: 32.5, y: 48.5, w: 20.5, h: 18.5, hint: true, hold: true },
      { id: "letter", label: "closer", aria: "letter", x: 55.1, y: 71.8, w: 11.5, h: 12.6, hint: true },
      { id: "screen", label: "television", x: 76, y: 25, w: 16, h: 21 },
      { id: "deck", label: "deck", x: 74, y: 54, w: 18, h: 10 },
    ],
    yard: [
      { id: "yardFar", label: "distance", x: 26, y: 22, w: 48, h: 22 },
      { id: "wreath", label: "wreath", x: 24, y: 62, w: 14, h: 18 },
      { id: "lantern", label: "lantern", x: 64, y: 64, w: 12, h: 16 },
      { id: "path", label: "path", x: 37, y: 66, w: 28, h: 14 },
    ],
  };

  const scene = document.getElementById("scene");
  const stage = document.getElementById("stage");
  const camera = document.getElementById("camera");
  const hotspots = document.getElementById("hotspots");
  const box = document.getElementById("box");
  const whoEl = document.getElementById("who");
  const lineEl = document.getElementById("line");
  const jerseyBtn = document.getElementById("jersey");
  const jerseyImg = document.getElementById("jersey-img");
  const ballBtn = document.getElementById("ball");
  const ballImg = document.getElementById("ball-img");
  const photoBtn = document.getElementById("photo");
  const photoImg = document.getElementById("photo-img");
  const tapeWrap = document.getElementById("tape-wrap");
  const tapeImg = document.getElementById("tape");
  const hand = document.getElementById("hand");
  const handTape = document.getElementById("hand-tape");
  const tv = document.getElementById("tv");
  const player = document.getElementById("player");
  const bars = document.getElementById("bars");
  const noise = document.getElementById("noise");
  const slate = document.getElementById("slate");
  const osdTime = document.getElementById("osd-time");
  const ejectBtn = document.getElementById("eject");
  const muteBtn = document.getElementById("mute");
  const backBtn = document.getElementById("back");
  const boot = document.getElementById("boot");
  const intro = document.getElementById("intro");
  const introGo = document.getElementById("intro-go");
  const snow = document.getElementById("snow");
  const embers = document.getElementById("embers");
  const flames = document.getElementById("flames");
  const party = document.getElementById("party");
  const tapeNum = document.getElementById("tape-num");
  const letterSheet = document.getElementById("letter-sheet");
  const letterTitleEl = document.getElementById("letter-title");
  const letterStampEl = document.getElementById("letter-stamp");
  const letterBodyEl = document.getElementById("letter-body");
  const letterSignEl = document.getElementById("letter-sign");
  const letterPaper = document.getElementById("letter-paper");
  const tallView = window.matchMedia("(max-aspect-ratio: 16 / 9)");

  const age = Number(CFG.age) || 24;
  tapeNum.textContent = String(age);

  let mode = "outside";
  let busy = false;
  let cameraHold = false;
  let tapeState = "floor";
  let watched = false;
  let wished = false;
  let candlesOut = false;
  let blowing = false;
  let blowStart = 0;
  let candleList = [];
  let wickCover = null;
  let candleSource = null;
  let candleFrame = { w: 1280, h: 720 };
  let videoURL = CFG.videoSrc || "video/birthday.mp4";
  let playToken = 0;
  let osdOn = false;
  let slateElapsed = 0;
  let noiseOn = false;
  let audioStarted = false;
  let muteArm = false;
  let introDone = false;

  let speech = { cancel: false, skip: false };
  let locked = false;
  let letterOpen = false;
  let letterDone = false;
  let letterToken = 0;
  let letterFinish = null;
  let letterView = null;
  let advanceResolve = null;
  let typing = false;

  const flakes = [];
  const sparks = [];
  const puffs = [];
  const confetti = [];

  // Brightest pixel of each flame on the cake painting, in image pixels.
  const CANDLE_TIPS = [
    [428, 406], [439, 430], [444, 394], [457, 388], [459, 439],
    [476, 369], [484, 447], [496, 378], [514, 374], [532, 372],
    [546, 459], [549, 373], [570, 374], [590, 376], [597, 446],
    [603, 379], [621, 387], [621, 438], [640, 395], [639, 418],
    [651, 406],
  ];

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, FAST ? Math.min(ms, 180) : ms));
  }

  function ordinal(n) {
    const v = n % 100;
    if (v >= 11 && v <= 13) return n + "th";
    switch (n % 10) {
      case 1: return n + "st";
      case 2: return n + "nd";
      case 3: return n + "rd";
      default: return n + "th";
    }
  }

  function friend() {
    return (CFG.friendName || "").trim();
  }

  function signer() {
    return (CFG.yourName || "").trim();
  }

  function letterLines() {
    const lines = (CFG.letter || []).map((line) => String(line));
    const name = friend();
    if (name) lines.unshift(name + ".");
    const you = signer();
    if (you) lines.push("— " + you);
    return lines.length ? lines : ["Happy " + ordinal(age) + "."];
  }

  function applyVars() {
    const s = document.documentElement.style;
    s.setProperty("--tv-x", GLASS.x + "%");
    s.setProperty("--tv-y", GLASS.y + "%");
    s.setProperty("--tv-w", GLASS.w + "%");
    s.setProperty("--tv-h", GLASS.h + "%");
    s.setProperty("--win-x", WINDOW.x + "%");
    s.setProperty("--win-y", WINDOW.y + "%");
    s.setProperty("--win-w", WINDOW.w + "%");
    s.setProperty("--win-h", WINDOW.h + "%");
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(src));
      img.src = src;
    });
  }

  async function keyMagenta(img) {
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    const frame = g.getImageData(0, 0, c.width, c.height);
    const d = frame.data;
    const w = c.width;
    const h = c.height;
    const mag = (i) => {
      const r = d[i];
      const gc = d[i + 1];
      const b = d[i + 2];
      return r > 145 && b > 145 && gc < 150 && gc + 25 < r && gc + 25 < b;
    };
    const seen = new Uint8Array(w * h);
    const q = [];
    for (let x = 0; x < w; x++) {
      q.push(x, (h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      q.push(y * w, y * w + (w - 1));
    }
    while (q.length) {
      const p = q.pop();
      if (p < 0 || p >= w * h || seen[p]) continue;
      if (!mag(p * 4)) continue;
      seen[p] = 1;
      d[p * 4 + 3] = 0;
      const x = p % w;
      const y = (p / w) | 0;
      if (x > 0) q.push(p - 1);
      if (x + 1 < w) q.push(p + 1);
      if (y > 0) q.push(p - w);
      if (y + 1 < h) q.push(p + w);
    }
    for (let p = 0; p < w * h; p++) {
      const i = p * 4;
      const r = d[i];
      const gc = d[i + 1];
      const b = d[i + 2];
      if (r > 110 && b > 110 && gc + 35 < r && gc + 35 < b) d[i + 3] = 0;
    }
    g.putImageData(frame, 0, 0);
    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 16) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }
    const cw = Math.max(1, maxX - minX + 1);
    const ch = Math.max(1, maxY - minY + 1);
    const out = document.createElement("canvas");
    out.width = cw;
    out.height = ch;
    out.getContext("2d").drawImage(c, minX, minY, cw, ch, 0, 0, cw, ch);
    return out.toDataURL("image/png");
  }

  function renderSpots() {
    hotspots.replaceChildren();
    const list = SCENES[mode] || [];
    for (const spot of list) {
      const closer = !!spot.hint;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hotspot" + (closer ? " hint" : "");
      btn.dataset.id = spot.id;
      btn.style.left = spot.x + "%";
      btn.style.top = spot.y + "%";
      btn.style.width = spot.w + "%";
      btn.style.height = spot.h + "%";
      btn.setAttribute("aria-label", spot.aria || spot.label);
      if (spot.hold) btn.hidden = true;
      const pip = document.createElement("span");
      pip.className = "pip";
      pip.setAttribute("aria-hidden", "true");
      btn.appendChild(pip);
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = spot.label;
      btn.appendChild(tag);
      btn.addEventListener("click", () => onSpot(spot.id));
      hotspots.appendChild(btn);
    }
    paintCakeHint();
  }

  function syncWorld() {
    document.body.dataset.mode = mode;
    const onFloor = mode === "inside" && tapeState === "floor";
    tapeWrap.hidden = !onFloor;
    jerseyBtn.hidden = mode !== "inside";
    ballBtn.hidden = mode !== "inside";
    photoBtn.hidden = mode !== "inside";
    hand.hidden = !(mode === "inside" && tapeState === "hand");
    document.body.classList.toggle("tape-in", tapeState === "deck");
    const place = mode === "yard" ? "yard" : mode === "outside" ? "outside" : mode;
    window.CabinAudio.setPlace(place);
    if (mode === "yard") {
      backBtn.hidden = cameraHold;
      backBtn.setAttribute("aria-label", "back inside");
    } else {
      backBtn.setAttribute("aria-label", "step back");
      backBtn.hidden = cameraHold || focus.scale <= 1.05;
    }
    if (mode === "outside") {
      scene.alt = "A cabin in the snow at night";
    } else if (mode === "inside") {
      scene.alt = "Inside the cabin, with a cake and a letter on the table";
    } else if (mode === "yard") {
      scene.alt = "The snowy path outside the cabin window";
    } else {
      scene.alt = "A birthday cake and a sealed letter";
    }
  }

  function cancelSpeech() {
    speech.cancel = true;
    if (advanceResolve) {
      const resolve = advanceResolve;
      advanceResolve = null;
      resolve(false);
    }
  }

  async function say(lines, who) {
    cancelSpeech();
    const mine = { cancel: false, skip: false };
    speech = mine;
    box.hidden = false;
    whoEl.textContent = who || "CABIN";
    for (const line of lines) {
      if (mine.cancel) return;
      await typewrite(String(line), mine);
      if (mine.cancel) return;
      const keep = await new Promise((resolve) => {
        advanceResolve = resolve;
      });
      advanceResolve = null;
      if (!keep || mine.cancel) return;
    }
    if (!mine.cancel) box.hidden = true;
  }

  async function typewrite(line, mine) {
    typing = true;
    lineEl.textContent = "";
    const step = reduced || FAST ? line.length : 1;
    for (let i = 0; i < line.length; ) {
      if (mine.cancel) {
        typing = false;
        return;
      }
      if (mine.skip) {
        lineEl.textContent = line;
        mine.skip = false;
        window.CabinAudio.tick();
        break;
      }
      i = Math.min(line.length, i + step);
      lineEl.textContent = line.slice(0, i);
      const glyph = line.charAt(i - 1);
      if (glyph && glyph !== " " && (i % 2 === 0 || step > 1)) window.CabinAudio.tick();
      if (i < line.length) await wait(reduced ? 0 : 16);
    }
    typing = false;
  }

  function advanceDialogue() {
    if (typing && speech && !speech.cancel) {
      speech.skip = true;
      return;
    }
    if (advanceResolve) advanceResolve(true);
  }

  async function fadeTo(src, nextMode, whileBlack) {
    stage.classList.add("black");
    await wait(reduced ? 200 : 460);
    scene.src = src;
    try { await scene.decode(); } catch (err) { /* painted anyway */ }
    mode = nextMode;
    flakes.length = 0;
    if (whileBlack) whileBlack();
    renderSpots();
    syncWorld();
    stage.classList.remove("black");
    await wait(reduced ? 200 : 480);
  }

  const ARRIVE_SCALE = 0.58;
  const DOOR_WALK_SCALE = 1.22;

  function doorFocus() {
    return { x: 50, y: 62 };
  }

  function setWalkFocus(point, scale) {
    focus = { x: point.x, y: point.y, scale: scale, center: { x: point.x, y: point.y } };
    pan = { x: 0, y: 0 };
    sway = 0;
    camera.style.transition = "none";
    paintCamera();
    camera.offsetHeight;
  }

  async function walkShake() {
    walking = true;
    const steps = reduced ? 3 : 6;
    for (let i = 0; i < steps; i++) {
      const dir = i % 2 === 0 ? -1 : 1;
      window.CabinAudio.step();
      if (!reduced) {
        sway = dir * 3.1;
        pan = { x: dir * 46, y: 14 };
        camera.style.transition = "transform 0.12s ease-in";
        paintCamera();
        await wait(FAST ? 40 : 120);
        sway = dir * 0.7;
        pan = { x: dir * 12, y: -8 };
        camera.style.transition = "transform 0.14s ease-out";
        paintCamera();
        await wait(FAST ? 30 : 130);
      } else {
        await wait(120);
      }
    }
    sway = 0;
    pan = { x: 0, y: 0 };
    camera.style.transition = "transform 0.16s ease-out";
    paintCamera();
    walking = false;
  }

  async function walkThrough(fromScale, toScale, point) {
    walking = true;
    const steps = reduced ? 3 : 6;
    setWalkFocus(point, fromScale);
    for (let i = 0; i < steps; i++) {
      const dir = i % 2 === 0 ? -1 : 1;
      const nextScale = fromScale + (toScale - fromScale) * ((i + 1) / steps);
      window.CabinAudio.step();
      if (!reduced) {
        sway = dir * 3.1;
        pan = { x: dir * 46, y: 14 };
        focus.scale = fromScale + (toScale - fromScale) * ((i + 0.5) / steps);
        camera.style.transition = "transform 0.12s ease-in";
        paintCamera();
        await wait(FAST ? 40 : 120);
        sway = dir * 0.7;
        pan = { x: dir * 12, y: -8 };
        focus.scale = nextScale;
        camera.style.transition = "transform 0.14s ease-out";
        paintCamera();
        await wait(FAST ? 30 : 130);
      } else {
        await wait(120);
      }
    }
    sway = 0;
    pan = { x: 0, y: 0 };
    focus.scale = toScale;
    if (toScale === 1 && point.x === 50 && point.y === 50) {
      focus = { x: 50, y: 50, scale: 1, center: null };
    }
    camera.style.transition = "opacity 0.45s ease, transform 0.35s ease";
    paintCamera();
    walking = false;
  }

  async function enterCabin(jump) {
    if (mode !== "outside" || busy) return;
    busy = true;
    if (!jump) {
      window.CabinAudio.knock();
      say(["The latch gives. It was left that way."]);
      await wait(FAST ? 120 : 280);
      if (!reduced) {
        await walkShake();
        const door = doorFocus();
        setWalkFocus(door, 1);
        focus.scale = DOOR_WALK_SCALE;
        camera.style.transition = "transform 0.7s ease-in";
        paintCamera();
        markCameraMoving(740);
        await wait(FAST ? 220 : 720);
      }
      await fadeTo("assets/interior.jpg", "inside", () => {
        if (!reduced) setWalkFocus({ x: 50, y: 50 }, ARRIVE_SCALE);
      });
      if (!reduced) await walkThrough(ARRIVE_SCALE, 1, { x: 50, y: 50 });
    } else {
      await fadeTo("assets/interior.jpg", "inside");
    }
    busy = false;
    if (!jump) {
      say([
        "Warm on the face. A tape on the rug, and a cake already on the table.",
        "Make yourself at home.",
      ]);
    }
  }

  let picking = false;

  function lookPhoto() {
    zoomInto(24.2, 8.5, 4.4, { x: 50, y: 30 });
    say([
      "The whole group, at the park.",
      "Do you remember you came in at the exact perfect time in front of the camera?",
    ]);
  }

  function pickupTape() {
    if (tapeState !== "floor" || mode !== "inside" || picking) return;
    picking = true;
    window.CabinAudio.acquire();
    const lines = [
      "A black cassette. The label is just " + age + ", handwritten like it mattered.",
      "The slot is under the television.",
    ];
    const finish = () => {
      if (tapeState === "hand") return;
      tapeWrap.classList.remove("got");
      tapeState = "hand";
      syncWorld();
      picking = false;
    };
    if (reduced) {
      finish();
    } else {
      tapeWrap.classList.add("got");
      tapeWrap.addEventListener("animationend", finish, { once: true });
      window.setTimeout(finish, 1100);
    }
    say(lines);
  }

  function primeVideo() {
    player.volume = 1;
    player.muted = !!window.CabinAudio.muted;
    player.src = videoURL;
    const kick = player.play();
    if (kick && kick.then) {
      kick.then(() => {
        if (!document.body.classList.contains("watching")) {
          player.pause();
          try { player.currentTime = 0; } catch (err) { /* not seekable yet */ }
        }
      }).catch(() => {});
    }
  }

  async function insertTape() {
    if (busy || mode !== "inside" || tapeState !== "hand") return;
    busy = true;
    window.CabinAudio.duckMusic(true);
    window.CabinAudio.loadTape();
    primeVideo();
    say(["Here it goes."], "CABIN");
    await flyToDeck();
    tapeState = "deck";
    syncWorld();
    busy = false;
    await playTape();
  }

  async function flyToDeck() {
    const deck = hotspots.querySelector('[data-id="deck"]');
    if (!deck || reduced) {
      hand.hidden = true;
      return;
    }
    const a = hand.getBoundingClientRect();
    const b = deck.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = hand.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: "translate(" + dx + "px," + dy + "px) scale(0.12)", opacity: 0 },
      ],
      { duration: FAST ? 180 : 520, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }
    );
    try { await anim.finished; } catch (err) { /* cancelled */ }
    anim.cancel();
    hand.hidden = true;
  }

  function fmt(total) {
    const t = Math.max(0, Math.floor(total));
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = t % 60;
    const p = (n) => String(n).padStart(2, "0");
    return h + ":" + p(m) + ":" + p(s);
  }

  function osdLoop(started, token) {
    if (!osdOn || token !== playToken) return;
    const elapsed = player.classList.contains("show") && player.currentTime
      ? player.currentTime
      : (performance.now() - started) / 1000;
    slateElapsed = elapsed;
    osdTime.textContent = fmt(elapsed);
    requestAnimationFrame(() => osdLoop(started, token));
  }

  function noiseLoop() {
    if (!noiseOn) return;
    const g = noise.getContext("2d");
    const w = noise.width;
    const h = noise.height;
    const img = g.createImageData(w, h);
    const pix = img.data;
    for (let i = 0; i < pix.length; i += 4) {
      const v = 70 + Math.random() * 160;
      pix[i] = pix[i + 1] = pix[i + 2] = v;
      pix[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    requestAnimationFrame(noiseLoop);
  }

  function startNoise() {
    if (noise.width !== 160) {
      noise.width = 160;
      noise.height = 90;
    }
    if (noiseOn) return;
    noiseOn = true;
    noiseLoop();
  }

  function stopNoise() {
    noiseOn = false;
  }

  async function probe(src) {
    if (!src || src.startsWith("blob:")) return !!src;
    return new Promise((resolve) => {
      const v = document.createElement("video");
      const done = (ok) => resolve(ok);
      v.preload = "metadata";
      v.onloadedmetadata = () => done(true);
      v.onerror = () => done(false);
      v.src = src;
    });
  }

  async function playTape() {
    if (mode !== "inside" || tapeState !== "deck") return;
    const token = ++playToken;
    cancelSpeech();
    box.hidden = true;
    document.body.classList.add("watching");
    parkTv(true);
    setFocus(50, 50, 1);
    window.CabinAudio.duckMusic(true);
    window.CabinAudio.clunk();
    tv.classList.add("on", "static");
    tv.setAttribute("aria-hidden", "false");
    player.classList.remove("show");
    player.pause();
    slate.classList.remove("on", "big");
    bars.classList.remove("on");
    startNoise();
    const started = performance.now();
    osdOn = true;
    osdLoop(started, token);
    await wait(520);
    if (token !== playToken) return;
    bars.classList.add("on");
    await wait(reduced ? 200 : 640);
    if (token !== playToken) return;
    bars.classList.remove("on");
    tv.classList.remove("static");
    tv.classList.add("roll");

    const real = await probe(videoURL);
    if (token !== playToken) return;
    if (real) {
      slate.classList.remove("on");
      if (!player.src) player.src = videoURL;
      player.volume = 1;
      player.muted = !!window.CabinAudio.muted;
      player.classList.add("show");
      tv.classList.add("movie");
      tv.classList.remove("roll");
      try {
        await player.play();
      } catch (err) {
        slate.classList.add("on");
        slate.textContent = "Tap the screen";
        await new Promise((resolve) => {
          const go = () => {
            tv.removeEventListener("click", go);
            player.play().then(resolve).catch(resolve);
          };
          tv.addEventListener("click", go);
        });
      }
      await new Promise((resolve) => {
        const end = () => {
          player.removeEventListener("ended", end);
          player.removeEventListener("error", end);
          resolve();
        };
        player.addEventListener("ended", end);
        player.addEventListener("error", end);
        const timer = setInterval(() => {
          if (token !== playToken) {
            clearInterval(timer);
            end();
          }
        }, 200);
      });
    } else {
      await runSlate(token, started);
    }
    if (token !== playToken) return;
    await finishTape(token);
  }

  async function runSlate(token) {
    const slides = [];
    const name = friend();
    const title = name ? "HAPPY " + ordinal(age).toUpperCase() + "\n" + name.toUpperCase() : "HAPPY " + ordinal(age).toUpperCase();
    slides.push({ t: 1500, text: "PLAY", big: true });
    slides.push({ t: 2400, text: title, big: true });
    for (const line of letterLines()) slides.push({ t: 2800, text: line, big: false });
    slides.push({ t: 1600, text: "END OF TAPE", big: true });
    for (const slide of slides) {
      if (token !== playToken) return;
      slate.textContent = slide.text;
      slate.classList.toggle("big", slide.big);
      slate.classList.add("on");
      await wait(slide.t);
    }
  }

  async function finishTape(token) {
    watched = true;
    tv.classList.add("static");
    tv.classList.remove("roll", "movie");
    player.pause();
    player.classList.remove("show");
    slate.classList.remove("on");
    await wait(360);
    if (token !== playToken) return;
    shutdownTv();
    window.CabinAudio.duckMusic(false);
    window.CabinAudio.clunk();
    renderSpots();
    say(["That's the end of it.", "The cake on the table heard every word. Step closer when you want."]);
  }

  function shutdownTv() {
    osdOn = false;
    stopNoise();
    tv.classList.remove("on", "static", "roll", "movie");
    tv.setAttribute("aria-hidden", "true");
    bars.classList.remove("on");
    slate.classList.remove("on");
    player.pause();
    player.classList.remove("show");
    document.body.classList.remove("watching");
    parkTv(false);
    if (player.src) {
      player.removeAttribute("src");
      player.load();
    }
  }

  function eject() {
    if (!tv.classList.contains("on")) return;
    const longEnough = slateElapsed > (FAST ? 0.4 : 8);
    playToken++;
    shutdownTv();
    window.CabinAudio.duckMusic(false);
    window.CabinAudio.clunk();
    tapeState = "floor";
    syncWorld();
    if (longEnough) {
      watched = true;
      renderSpots();
      say(["Out it comes.", "Thanks for watching."]);
    } else {
      say(["Out it comes."]);
    }
  }

  function stepBack() {
    if (busy) return;
    if (letterOpen) {
      foldLetter();
      return;
    }
    if (mode === "yard") {
      leaveWindow();
      return;
    }
    zoomOutFromHere();
  }

  function windowFocus() {
    return {
      x: WINDOW.x + WINDOW.w / 2,
      y: WINDOW.y + WINDOW.h / 2,
    };
  }

  async function lookOut() {
    if (mode !== "inside" || busy) return;
    busy = true;
    cameraHold = true;
    cancelSpeech();
    try {
      const at = windowFocus();
      if (!reduced) {
        zoomInto(at.x, at.y, 4.2, { x: 50, y: 50 });
        await wait(FAST ? 320 : 980);
      } else if (focus.scale > 1.02) {
        setFocus(50, 50, 1, null, true);
      }
      await fadeTo("assets/window.jpg", "yard", () => {
        setFocus(50, 50, 1, null, true);
      });
      say(["The glass is cold. The path keeps going."]);
    } finally {
      cameraHold = false;
      busy = false;
      syncWorld();
    }
  }

  async function leaveWindow() {
    if (mode !== "yard" || busy) return;
    busy = true;
    cameraHold = true;
    cancelSpeech();
    try {
      const at = windowFocus();
      await fadeTo("assets/interior.jpg", "inside", () => {
        if (reduced) setFocus(50, 50, 1, null, true);
        else setFocus(at.x, at.y, 4.2, { x: 50, y: 50 }, true);
      });
      if (!reduced) {
        await wait(FAST ? 120 : 420);
        zoomOutFromHere();
        await wait(FAST ? 240 : 860);
      }
    } finally {
      cameraHold = false;
      busy = false;
      syncWorld();
    }
  }

  function letterCopy() {
    const lines = (CFG.letter || []).map((line) => String(line)).filter((line) => line.trim());
    const signed = String(CFG.letterSign || "").trim() || (signer() ? "From " + signer() : "");
    return {
      title: String(CFG.letterTitle || "Dear Enguun,").trim() || "Dear Enguun,",
      stamp: String(CFG.letterStamp || age).trim() || String(age),
      lines: lines.length ? lines : ["Write the letter here."],
      sign: signed || "Your name",
      signed: !!signed,
    };
  }

  function paintLetter(copy, full) {
    letterStampEl.textContent = "";
    letterTitleEl.textContent = full ? copy.title : "";
    letterBodyEl.replaceChildren();
    copy.lines.forEach((line) => {
      const row = document.createElement("p");
      if (full) row.textContent = line;
      letterBodyEl.appendChild(row);
    });
    letterSignEl.textContent = full ? copy.sign : "";
    letterSignEl.classList.toggle("slot", !copy.signed);
  }

  function clearCaret() {
    letterSheet.querySelectorAll(".ink-caret").forEach((node) => node.remove());
  }

  async function ink(el, text, token) {
    const caret = document.createElement("i");
    caret.className = "ink-caret";
    caret.setAttribute("aria-hidden", "true");
    el.textContent = "";
    el.appendChild(caret);
    const step = reduced || FAST ? text.length : 1;
    for (let i = 0; i < text.length; ) {
      if (token !== letterToken || letterDone) return;
      i = Math.min(text.length, i + step);
      el.textContent = text.slice(0, i);
      el.appendChild(caret);
      const glyph = text.charAt(i - 1);
      if (glyph && glyph !== " " && (i % 2 === 0 || step > 1)) window.CabinAudio.tick();
      if (i < text.length) await wait(22);
    }
  }

  async function writeLetter(copy, token) {
    paintLetter(copy, false);
    const chunks = [{ el: letterTitleEl, text: copy.title }];
    copy.lines.forEach((line, index) => chunks.push({ el: letterBodyEl.children[index], text: line }));
    chunks.push({ el: letterSignEl, text: copy.sign });
    for (const chunk of chunks) {
      if (token !== letterToken || letterDone) return;
      await ink(chunk.el, chunk.text, token);
      if (token !== letterToken || letterDone) return;
      await wait(FAST ? 40 : 160);
    }
    if (token === letterToken) {
      letterDone = true;
      pressSeal();
      clearCaret();
    }
  }

  function pressSeal() {
    letterStampEl.hidden = false;
    letterStampEl.classList.remove("drop");
    letterPaper.classList.remove("stamp-hit");
    if (reduced) return;
    void letterStampEl.offsetWidth;
    letterStampEl.classList.add("drop");
    window.setTimeout(() => {
      if (!letterOpen) return;
      letterPaper.classList.add("stamp-hit");
      window.CabinAudio.stamp();
    }, 220);
  }

  function foldLetter() {
    if (!letterOpen) return;
    letterOpen = false;
    letterDone = true;
    letterToken++;
    document.body.classList.remove("reading");
    letterSheet.hidden = true;
    letterStampEl.classList.remove("drop");
    letterPaper.classList.remove("stamp-hit");
    clearCaret();
    const done = letterFinish;
    letterFinish = null;
    zoomOutFromHere();
    if (done) done();
  }

  function showLetter() {
    const copy = letterCopy();
    letterView = copy;
    letterDone = !!reduced;
    letterOpen = true;
    document.body.classList.add("reading");
    const token = ++letterToken;
    letterSheet.hidden = false;
    paintLetter(copy, !!reduced);
    letterStampEl.hidden = !reduced;
    return new Promise((resolve) => {
      letterFinish = resolve;
      if (!reduced) writeLetter(copy, token);
    });
  }

  async function readLetter() {
    if (locked || letterOpen) return;
    locked = true;
    cancelSpeech();
    box.hidden = true;
    setFocus(61, 78, 2.6);
    if (!reduced) await wait(FAST ? 80 : 260);
    try {
      await showLetter();
    } finally {
      locked = false;
    }
  }

  function cakeIsClose() {
    return mode === "inside" && focus.scale > 1.45;
  }

  function paintCakeHint() {
    const ready = cakeIsClose() && !wished && !candlesOut;
    const wicks = hotspots.querySelector('[data-id="wicks"]');
    if (wicks && candleList.length) {
      const minX = Math.min(...candleList.map((c) => c.x));
      const minY = Math.min(...candleList.map((c) => c.y));
      const maxX = Math.max(...candleList.map((c) => c.x + c.w));
      const maxY = Math.max(...candleList.map((c) => c.y + c.h));
      wicks.style.left = (minX / candleFrame.w) * 100 + "%";
      wicks.style.top = (minY / candleFrame.h) * 100 + "%";
      wicks.style.width = ((maxX - minX) / candleFrame.w) * 100 + "%";
      wicks.style.height = ((maxY - minY) / candleFrame.h) * 100 + "%";
    }
    if (wicks) wicks.hidden = !ready;
    const cakeBtn = hotspots.querySelector('[data-id="cake"]');
    if (!cakeBtn) return;
    cakeBtn.classList.toggle("hint", !cakeIsClose());
    const tag = cakeBtn.querySelector(".tag");
    if (tag) tag.textContent = wished ? "cake" : "closer";
  }

  function isFlameCore(r, g, b) {
    return r > 250 && g > 215 && b > 140 && b < 210;
  }

  function isFlamePixel(r, g, b) {
    if (r > 245 && g > 190 && b > 110 && b < 220) return true;
    if (r > 205 && g > 90 && g < 215 && b < 100 && (r - b) > 115) return true;
    if (r > 230 && g > 165 && b > 85 && b < 112 && (r - b) > 120) return true;
    return false;
  }

  function buildCandles(img) {
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    candleFrame = { w: w, h: h };
    const src = document.createElement("canvas");
    src.width = w;
    src.height = h;
    const sg = src.getContext("2d", { willReadFrequently: true });
    sg.drawImage(img, 0, 0);
    const frame = sg.getImageData(0, 0, w, h);
    const d = frame.data;
    const cover = document.createElement("canvas");
    cover.width = w;
    cover.height = h;
    const cg = cover.getContext("2d");
    const out = cg.createImageData(w, h);
    const od = out.data;
    const at = (x, y) => (y * w + x) * 4;
    const claimed = new Uint8Array(w * h);
    const pix = (x, y) => {
      const i = at(x, y);
      return [d[i], d[i + 1], d[i + 2]];
    };
    const hotAt = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return false;
      const [r, g, b] = pix(x, y);
      return isFlamePixel(r, g, b);
    };
    const halo = (r, g, b) => r > 105 && r < 235 && b < 95 && (r - b) > 65 && g < r && g > b;
    const backdrop = (x, y) => {
      for (let step = 1; step <= 18; step++) {
        for (const nx of [x - step, x + step]) {
          if (nx < 0 || nx >= w) continue;
          const [r, g, b] = pix(nx, y);
          if (hotAt(nx, y) || halo(r, g, b)) continue;
          return [r, g, b];
        }
      }
      for (let step = 1; step <= 12; step++) {
        const ny = y - step;
        if (ny < 0) break;
        const [r, g, b] = pix(x, ny);
        if (hotAt(x, ny) || halo(r, g, b)) continue;
        return [r, g, b];
      }
      return [32, 14, 4];
    };

    const seeds = CANDLE_TIPS.map(([x, y]) => [x, y]);
    for (let y = 350; y <= 490; y++) {
      for (let x = 400; x <= 690; x++) {
        const [r, g, b] = pix(x, y);
        if (isFlameCore(r, g, b)) seeds.push([x, y]);
      }
    }

    candleList = [];
    for (const [tx, ty] of seeds) {
      let seedX = tx;
      let seedY = ty;
      let best = 0;
      for (let y = ty - 10; y <= ty + 6; y++) {
        for (let x = tx - 6; x <= tx + 6; x++) {
          if (x < 0 || y < 0 || x >= w || y >= h) continue;
          const [r, g, b] = pix(x, y);
          if (!isFlameCore(r, g, b)) continue;
          const score = r + g + b;
          if (score > best) {
            best = score;
            seedX = x;
            seedY = y;
          }
        }
      }
      if (!best || claimed[seedY * w + seedX]) continue;
      const pts = [];
      const queue = [[seedX, seedY]];
      claimed[seedY * w + seedX] = 1;
      while (queue.length && pts.length < 140) {
        const [x, y] = queue.pop();
        pts.push([x, y]);
        for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          if (Math.abs(nx - seedX) > 10 || ny < seedY - 14 || ny > seedY + 14) continue;
          const p = ny * w + nx;
          if (claimed[p] || !hotAt(nx, ny)) continue;
          claimed[p] = 1;
          queue.push([nx, ny]);
        }
      }
      if (pts.length < 4) continue;
      let miny = seedY;
      for (const [, y] of pts) if (y < miny) miny = y;
      const kept = pts.filter(([, y]) => y <= miny + 16);
      let span = 0;
      for (const [, y] of kept) if (y - miny + 1 > span) span = y - miny + 1;
      if (kept.length < 24 || span < 8) continue;
      let minx = seedX;
      let maxx = seedX;
      let maxy = miny;
      const bits = [];
      for (const [x, y] of kept) {
        if (x < minx) minx = x;
        if (x > maxx) maxx = x;
        if (y > maxy) maxy = y;
        const tone = backdrop(x, y);
        const di = at(x, y);
        od[di] = tone[0];
        od[di + 1] = tone[1];
        od[di + 2] = tone[2];
        od[di + 3] = 255;
        bits.push({ x: x, y: y, r: d[di], g: d[di + 1], b: d[di + 2] });
      }
      candleList.push({
        x: minx,
        y: miny,
        w: maxx - minx + 1,
        h: maxy - miny + 1,
        baseY: maxy,
        bits: bits,
        phase: Math.random() * Math.PI * 2,
        heat: 1,
        dieAt: 0,
        smoked: false,
      });
    }
    for (let pass = 0; pass < 3; pass++) {
      const extra = [];
      for (let y = 348; y <= 500; y++) {
        for (let x = 390; x <= 700; x++) {
          if (od[at(x, y) + 3] || !hotAt(x, y)) continue;
          let near = null;
          for (const candle of candleList) {
            if (x < candle.x - 1 || x > candle.x + candle.w || y < candle.y - 1 || y > candle.baseY + 2) continue;
            near = candle;
            break;
          }
          if (!near) continue;
          const touch = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].some(([nx, ny]) => {
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) return false;
            return od[at(nx, ny) + 3] === 255;
          });
          if (touch) extra.push([x, y, near]);
        }
      }
      for (const [x, y, candle] of extra) {
        const tone = backdrop(x, y);
        const di = at(x, y);
        od[di] = tone[0];
        od[di + 1] = tone[1];
        od[di + 2] = tone[2];
        od[di + 3] = 255;
        candle.bits.push({ x: x, y: y, r: d[di], g: d[di + 1], b: d[di + 2] });
        if (x < candle.x) candle.x = x;
        if (y < candle.y) candle.y = y;
        if (x > candle.x + candle.w - 1) candle.w = x - candle.x + 1;
        if (y > candle.baseY) candle.baseY = y;
        candle.h = candle.baseY - candle.y + 1;
      }
    }
    cg.putImageData(out, 0, 0);
    wickCover = cover;
    candleSource = src;
  }

  function puffAtCandle(candle) {
    const dw = embers.width || 800;
    const dh = embers.height || 450;
    const px = ((candle.x + candle.w / 2) / candleFrame.w) * dw;
    const py = (candle.y / candleFrame.h) * dh;
    for (let i = 0; i < 6; i++) {
      sparks.push({
        x: px + (-4 + Math.random() * 8),
        y: py,
        vx: -0.35 + Math.random() * 0.7,
        vy: -0.45 - Math.random() * 0.9,
        life: 1,
        smoke: true,
      });
    }
  }

  function burstParty() {
    sizeCanvas(party);
    const w = party.width || 800;
    const h = party.height || 450;
    const colors = ["#e23b3b", "#3caa62", "#e6c98a", "#f6efe2", "#7ec8ff", "#ff7a3c", "#ffd76a"];
    const unit = Math.max(4, Math.round(w / 140));
    const count = reduced ? 36 : 140;
    for (let i = 0; i < count; i++) {
      confetti.push({
        x: w * (0.08 + Math.random() * 0.84),
        y: h * (Math.random() < 0.35 ? Math.random() * 0.2 : 0.18 + Math.random() * 0.34),
        vx: -5 + Math.random() * 10,
        vy: -7 - Math.random() * 6,
        w: unit + ((Math.random() * unit) | 0),
        h: unit + ((Math.random() * unit * 1.4) | 0),
        color: colors[i % colors.length],
        life: 1,
        spin: ((Math.random() * 5) | 0) - 2,
        star: i % 6 === 0,
      });
    }
  }

  function paintParty(g) {
    if (!confetti.length) return;
    for (let i = confetti.length - 1; i >= 0; i--) {
      const bit = confetti[i];
      g.globalAlpha = Math.max(0, bit.life);
      g.fillStyle = bit.color;
      if (bit.star) {
        g.fillRect(bit.x, bit.y - 3, 2, 8);
        g.fillRect(bit.x - 3, bit.y, 8, 2);
      } else if ((bit.spin + i) % 2 === 0) {
        g.fillRect(bit.x, bit.y, bit.w, bit.h);
      } else {
        g.fillRect(bit.x, bit.y, bit.h, bit.w);
      }
      if (!reduced) {
        bit.x += bit.vx;
        bit.y += bit.vy;
        bit.vy += 0.16;
        bit.vx *= 0.995;
        bit.spin += 1;
      }
      bit.life -= reduced ? 0.03 : 0.0028;
      if (bit.life <= 0) confetti.splice(i, 1);
    }
    g.globalAlpha = 1;
  }

  function paintFlames() {
    const fw = Math.max(2, flames.offsetWidth);
    const fh = Math.max(2, flames.offsetHeight);
    if (flames.width !== fw || flames.height !== fh) {
      flames.width = fw;
      flames.height = fh;
    }
    sizeCanvas(party);
    const g = flames.getContext("2d");
    const pg = party.getContext("2d");
    const w = flames.width;
    const h = flames.height;
    g.clearRect(0, 0, w, h);
    pg.clearRect(0, 0, party.width, party.height);
    if (mode === "inside" && wickCover && candleList.length) {
      const now = performance.now();
      const t = now / 1000;
      g.imageSmoothingEnabled = false;
      g.drawImage(wickCover, 0, 0, w, h);
      const sx = w / candleFrame.w;
      const sy = h / candleFrame.h;
      for (const candle of candleList) {
        if (candle.dieAt && now >= candle.dieAt) {
          candle.heat = Math.max(0, 1 - (now - candle.dieAt) / (reduced ? 80 : 560));
          if (!candle.smoked && candle.heat < 0.65) {
            candle.smoked = true;
            puffAtCandle(candle);
          }
        } else if (!candlesOut) {
          candle.heat = 1;
        }
        if (candle.heat <= 0.03) continue;
        const heat = candle.heat;
        const dying = heat < 0.98;
        const sway = reduced ? 0 : Math.sin(t * 2.05 + candle.phase) * (dying ? 0.6 : 1.15);
        const tipUp = !dying && !reduced && Math.sin(t * 3.4 + candle.phase * 1.3) > 0.15;
        const lean = dying ? (1 - heat) * 4.6 : 0;
        const reach = dying ? candle.h * Math.max(0.08, heat) : candle.h + 1;
        const pulse = reduced ? 1 : 0.94 + 0.06 * Math.sin(t * 11 + candle.phase * 1.7);
        g.imageSmoothingEnabled = false;
        const pw = Math.max(1, Math.ceil(sx));
        const ph = Math.max(1, Math.ceil(sy));
        for (const bit of candle.bits) {
          const rise = candle.baseY - bit.y;
          if (rise > reach) continue;
          const k = candle.h > 0 ? rise / candle.h : 0;
          const shift = Math.round(sway * k * k + lean * k);
          const lift = tipUp && k > 0.72 ? 1 : 0;
          const fade = dying ? 0.35 + 0.65 * heat : pulse;
          const r = Math.min(255, Math.round(bit.r * fade + (dying ? (1 - heat) * 90 : 0)));
          const gg = Math.min(255, Math.round(bit.g * fade * (dying ? heat : 1)));
          const b = Math.min(255, Math.round(bit.b * fade * (dying ? heat : 1)));
          g.fillStyle = "rgb(" + r + "," + gg + "," + b + ")";
          g.fillRect(Math.round((bit.x + shift) * sx), Math.round((bit.y - lift) * sy), pw, ph);
        }
      }
      if (DEBUG) {
        g.strokeStyle = "magenta";
        for (const candle of candleList) {
          g.strokeRect(
            (candle.x / candleFrame.w) * w,
            (candle.y / candleFrame.h) * h,
            (candle.w / candleFrame.w) * w,
            (candle.h / candleFrame.h) * h
          );
        }
      }
    }
    paintParty(pg);
    requestAnimationFrame(paintFlames);
  }

  async function blowCandles() {
    window.CabinAudio.blow();
    blowing = true;
    blowStart = performance.now();
    const ordered = candleList.slice().sort((a, b) => a.x - b.x);
    ordered.forEach((candle, i) => {
      candle.dieAt = blowStart + (reduced ? 40 : 180 + i * 70);
    });
    const tail = ordered.length ? ordered[ordered.length - 1].dieAt - blowStart + (reduced ? 120 : 560) : 400;
    await wait(tail);
    candlesOut = true;
    blowing = false;
    window.CabinAudio.cheer();
    burstParty();
    document.body.classList.add("celebrate");
    window.setTimeout(() => document.body.classList.remove("celebrate"), reduced ? 400 : 1600);
  }

  async function wish() {
    if (locked) return;
    if (!cakeIsClose()) {
      setFocus(43, 58, 2.3);
      say(["Still lit. Blow the candles when you want the wish."]);
      return;
    }
    if (wished) {
      say(["Already wished. The letter is still on the table."]);
      return;
    }
    locked = true;
    cancelSpeech();
    try {
      await blowCandles();
      wished = true;
      paintCakeHint();
      await say(["Wish made. The smoke can have the rest of the evening off."]);
    } finally {
      locked = false;
    }
  }

  function onSpot(id) {
    if (busy || locked || document.body.classList.contains("watching")) return;
    if (id === "door") return enterCabin(false);
    if (id === "winL" || id === "winR") {
      return say(["Firelight in there. And the gray face of a television, waiting."]);
    }
    if (id === "moon") return say(["Full moon. It is a very important day today."]);
    if (id === "pineL" || id === "pineR") {
      shakeSnow();
      return say(["Snow slides off the branches and decorates the ground with snow."]);
    }
    if (id === "stocking") {
      return say(["One chocolate, and a scrap of paper.", "It says: the tape, then the table."]);
    }
    if (id === "fire") return say(["It pops to make the cabin cozy and warm."]);
    if (id === "cat") return say(["A humble friend to keep you company."]);
    if (id === "window") return lookOut();
    if (id === "yardFar") return say(["Those pines are a long walk. The near ones are showing off."]);
    if (id === "wreath") return say(["A bow on the fence. Somebody came out here first."]);
    if (id === "lantern") return say(["Still lit. The wind has not won that argument."]);
    if (id === "path") return say(["Tracks in the snow, and they do not say whose."]);
    if (id === "tree") return say(["The main decoration for this time of the year. Nostalgic isn't it?"]);
    if (id === "giftG") {
      if (!watched) return say(["The tag says NOT YET. Very proud of the handwriting."]);
      return say(["Wool socks. Correct for the weather you live in, and completely without drama."]);
    }
    if (id === "giftR") {
      return say(["A gift prepared for a surprise."]);
    }
    if (id === "screen") {
      if (tapeState === "hand") return insertTape();
      if (tapeState === "deck") return say(["The glass is resting. The deck underneath will play it again."]);
      return say(["Your reflection, mostly. The deck is the part that works."]);
    }
    if (id === "deck") {
      if (tapeState === "hand") return insertTape();
      if (tapeState === "deck") return playTape();
      return say(["The deck spins once and gives up. It would like a tape."]);
    }
    if (id === "cake") {
      if (!cakeIsClose()) return wish();
      if (wished) return say(["Already wished. The letter is still on the table."]);
      return say(["The flames are up top. Blow those."]);
    }
    if (id === "wicks") return wish();
    if (id === "letter") return readLetter();
  }

  function shakeSnow() {
    const rect = snow.getBoundingClientRect();
    for (let i = 0; i < 28; i++) {
      flakes.push({
        x: Math.random() * rect.width,
        y: Math.random() * rect.height * 0.3,
        s: 2,
        v: 1.4 + Math.random() * 1.6,
        drift: -0.4 + Math.random() * 0.8,
      });
    }
  }

  function burstSmoke() {
    const canvas = embers;
    const w = canvas.width || 800;
    const h = canvas.height || 450;
    for (let i = 0; i < 40; i++) {
      sparks.push({
        x: w * (0.28 + Math.random() * 0.36),
        y: h * (0.28 + Math.random() * 0.12),
        vx: -0.4 + Math.random() * 0.8,
        vy: -0.6 - Math.random() * 1.1,
        life: 1,
        smoke: true,
      });
    }
  }

  function sizeCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(2, Math.round(rect.width));
    const h = Math.max(2, Math.round(rect.height));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function makeFlake(w, h, anywhere) {
    const depth = mode === "yard" ? Math.random() : 0.25;
    const near = 1 - depth;
    return {
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -4,
      s: mode === "yard" ? (depth > 0.72 ? 1 : depth > 0.38 ? 2 : 4) : (Math.random() < 0.8 ? 2 : 3),
      v: mode === "yard" ? 0.18 + near * 1.45 : 0.35 + Math.random() * 0.9,
      drift: (-0.15 + Math.random() * 0.3) * (mode === "yard" ? 0.4 + near : 1),
      depth: depth,
    };
  }

  function paintSnow() {
    sizeCanvas(snow);
    const g = snow.getContext("2d");
    const w = snow.width;
    const h = snow.height;
    g.clearRect(0, 0, w, h);
    const count = mode === "outside" ? (reduced ? 40 : 110)
      : mode === "yard" ? (reduced ? 36 : 140)
      : (reduced ? 8 : 22);
    while (flakes.length < count) flakes.push(makeFlake(w, h, true));
    if (flakes.length > count + 40) flakes.length = count;
    for (const flake of flakes) {
      const alpha = mode === "yard" ? 0.35 + (1 - (flake.depth || 0)) * 0.6 : 0.92;
      g.fillStyle = "rgba(255,255,255," + alpha.toFixed(2) + ")";
      g.fillRect(flake.x | 0, flake.y | 0, flake.s, flake.s);
      if (!reduced) {
        const fall = mode === "inside" ? 0.55 : 1;
        flake.y += flake.v * fall;
        flake.x += flake.drift;
      }
      if (flake.y > h || flake.x < -4 || flake.x > w + 4) {
        flake.x = Math.random() * w;
        flake.y = -4;
      }
    }
    if (mode === "outside" && !reduced && Math.random() < 0.08) {
      puffs.push({
        x: (CHIMNEY.x / 100) * w + Math.random() * 8,
        y: (CHIMNEY.y / 100) * h,
        life: 1,
      });
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const puff = puffs[i];
      g.fillStyle = "rgba(230,236,242," + puff.life * 0.45 + ")";
      g.fillRect(puff.x | 0, puff.y | 0, 4, 3);
      puff.y -= 0.35;
      puff.x += 0.15;
      puff.life -= 0.008;
      if (puff.life <= 0) puffs.splice(i, 1);
    }
    requestAnimationFrame(paintSnow);
  }

  function paintEmbers() {
    sizeCanvas(embers);
    const g = embers.getContext("2d");
    const w = embers.width;
    const h = embers.height;
    g.clearRect(0, 0, w, h);
    if ((mode === "inside" || mode === "cake") && !reduced && Math.random() < 0.45) {
      const fx = mode === "cake" ? 0.08 : FIRE.x / 100;
      const fy = mode === "cake" ? 0.48 : FIRE.y / 100;
      const fw = mode === "cake" ? 0.1 : FIRE.w / 100;
      const fh = mode === "cake" ? 0.12 : FIRE.h / 100;
      sparks.push({
        x: (fx + Math.random() * fw) * w,
        y: (fy + Math.random() * fh) * h,
        vx: -0.2 + Math.random() * 0.4,
        vy: -0.7 - Math.random() * 0.8,
        life: 1,
        smoke: false,
      });
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i];
      const alpha = Math.max(0, spark.life);
      if (spark.smoke) g.fillStyle = "rgba(210,210,216," + alpha * 0.35 + ")";
      else g.fillStyle = spark.life > 0.5 ? "rgba(255,196,80," + alpha + ")" : "rgba(255,120,40," + alpha + ")";
      g.fillRect(spark.x | 0, spark.y | 0, spark.smoke ? 3 : 2, spark.smoke ? 3 : 2);
      spark.x += spark.vx;
      spark.y += spark.vy;
      spark.life -= spark.smoke ? 0.012 : 0.02;
      if (spark.life <= 0) sparks.splice(i, 1);
    }
    requestAnimationFrame(paintEmbers);
  }

  let focus = { x: 50, y: 50, scale: 1, center: null };
  let focusSettle = 0;
  let cameraMoving = false;
  let cameraMoveTimer = 0;
  let pan = { x: 0, y: 0 };
  let sway = 0;
  let walking = false;

  function paintCamera() {
    const cx = focus.center ? focus.center.x : focus.x;
    const cy = focus.center ? focus.center.y : focus.y;
    camera.style.transformOrigin = focus.x + "% " + focus.y + "%";
    camera.style.transform =
      "translate(" + (cx - focus.x) + "%," + (cy - focus.y) + "%) " +
      "translate(" + pan.x + "px," + pan.y + "px) rotate(" + sway + "deg) scale(" + focus.scale + ")";
  }

  function setFocus(x, y, scale, center, instant) {
    const from = focus.scale;
    const onFloor = mode === "inside" || mode === "cake";
    const moved = Math.abs(scale - from) > 0.15;
    focus = { x: x, y: y, scale: scale, center: center || null };
    pan = { x: 0, y: 0 };
    sway = 0;
    backBtn.hidden = cameraHold || scale <= 1.05;
    document.body.classList.toggle("close", scale > 1.05);
    if (instant || reduced) {
      camera.style.transition = "none";
      paintCamera();
      camera.offsetHeight;
      camera.style.transition = "opacity 0.45s ease";
    } else {
      camera.style.transition = "opacity 0.45s ease, transform 0.75s ease";
      paintCamera();
      markCameraMoving(800);
    }
    paintCakeHint();
    if (!instant && onFloor && moved) window.CabinAudio.boards(scale > from ? 3 : 2);
  }

  function zoomInto(x, y, scale, center) {
    if (!reduced && focus.scale <= 1.02) {
      camera.style.transition = "none";
      focus = { x: x, y: y, scale: 1, center: { x: x, y: y } };
      paintCamera();
      camera.offsetHeight;
    }
    setFocus(x, y, scale, center);
  }

  function markCameraMoving(ms) {
    cameraMoving = true;
    window.clearTimeout(cameraMoveTimer);
    cameraMoveTimer = window.setTimeout(() => {
      cameraMoving = false;
    }, ms);
  }

  function zoomOutFromHere() {
    const x = focus.x;
    const y = focus.y;
    setFocus(x, y, 1, { x: x, y: y });
    const token = ++focusSettle;
    window.setTimeout(() => {
      if (token !== focusSettle || focus.scale > 1.02) return;
      camera.style.transition = "none";
      focus = { x: 50, y: 50, scale: 1, center: null };
      paintCamera();
      camera.offsetHeight;
      camera.style.transition = "opacity 0.45s ease";
      cameraMoving = false;
    }, reduced ? 40 : 820);
  }

  function parkTv(watching) {
    if (watching && tallView.matches) {
      if (tv.parentElement !== stage) stage.appendChild(tv);
      tv.classList.add("screen");
      return;
    }
    tv.classList.remove("screen");
    if (tv.parentElement !== camera) camera.appendChild(tv);
  }

  function parallax(event) {
    if (reduced || walking || cameraMoving || busy || cameraHold || focus.scale > 1.02 || document.body.classList.contains("watching")) return;
    const rect = stage.getBoundingClientRect();
    pan.x = ((event.clientX - rect.left) / rect.width - 0.5) * -12;
    pan.y = ((event.clientY - rect.top) / rect.height - 0.5) * -8;
    camera.style.transition = "opacity 0.45s ease";
    paintCamera();
  }

  function bind() {
    letterSheet.addEventListener("click", () => {
      if (!letterOpen) return;
      if (!letterDone && letterView) {
        letterDone = true;
        letterToken++;
        paintLetter(letterView, true);
        pressSeal();
        clearCaret();
        return;
      }
      foldLetter();
    });
    box.addEventListener("click", advanceDialogue);
    jerseyBtn.addEventListener("click", () => {
      if (busy || locked || document.body.classList.contains("watching")) return;
      say(["Nuune. Number 9. Your greatest famous number."]);
    });
    photoBtn.addEventListener("click", () => {
      if (busy || locked || document.body.classList.contains("watching")) return;
      lookPhoto();
    });
    ballBtn.addEventListener("click", () => {
      if (busy || locked || document.body.classList.contains("watching")) return;
      say(["Still has a little bruise mark on it. This holds so many good memories."]);
    });
    tapeWrap.addEventListener("click", pickupTape);
    ejectBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      eject();
    });
    backBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      stepBack();
    });
    muteBtn.addEventListener("click", async (event) => {
      event.stopPropagation();
      const arming = muteArm;
      muteArm = false;
      await window.CabinAudio.start();
      audioStarted = true;
      if (arming) {
        window.CabinAudio.setMuted(false);
        player.muted = false;
        paintMute(false);
        return;
      }
      const on = !window.CabinAudio.muted;
      window.CabinAudio.setMuted(on);
      player.muted = on;
      paintMute(on);
    });
    window.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !box.hidden) {
        event.preventDefault();
        advanceDialogue();
      }
      if (event.key === "m" || event.key === "M") muteBtn.click();
    });
    introGo.addEventListener("click", (event) => {
      event.stopPropagation();
      dismissIntro();
    });
    document.addEventListener("pointerdown", (event) => {
      if (event.isTrusted === false) return;
      const wasRunning = window.CabinAudio.isRunning();
      window.CabinAudio.start();
      if (!wasRunning && event.target.closest("#mute")) muteArm = true;
      if (event.target.closest("#box")) event.stopPropagation();
    }, true);
    stage.addEventListener("pointermove", parallax);
    window.addEventListener("dragover", (event) => {
      event.preventDefault();
      document.body.classList.add("drag");
    });
    window.addEventListener("dragleave", () => document.body.classList.remove("drag"));
    window.addEventListener("drop", (event) => {
      event.preventDefault();
      document.body.classList.remove("drag");
      const file = [...event.dataTransfer.files].find((item) => item.type.startsWith("video/"));
      if (!file) return;
      videoURL = URL.createObjectURL(file);
      say(["Got it. Whenever you're ready, the deck will play that one."]);
    });
    window.addEventListener("resize", () => {
      sizeCanvas(snow);
      sizeCanvas(embers);
      sizeCanvas(flames);
      sizeCanvas(party);
      if (document.body.classList.contains("watching")) parkTv(true);
    });
    if (DEBUG) document.body.classList.add("debug");
  }

  function fillIntro() {
    const name = friend();
    const you = signer();
    const lights = document.getElementById("intro-lights");
    const colors = ["#e23b3b", "#e6c98a", "#3caa62", "#6eb6ff"];
    lights.replaceChildren();
    for (let i = 0; i < 15; i++) {
      const bulb = document.createElement("i");
      bulb.style.setProperty("--c", colors[i % colors.length]);
      bulb.style.setProperty("--d", (i % 4) * 0.18 + "s");
      lights.appendChild(bulb);
    }
    document.getElementById("intro-kicker").textContent = CFG.welcomeKicker || "A tape was left for you";
    document.getElementById("intro-title").textContent = "HAPPY " + ordinal(age).toUpperCase();
    const nameEl = document.getElementById("intro-name");
    nameEl.hidden = !name;
    nameEl.textContent = name.toUpperCase();
    document.getElementById("intro-line").textContent = CFG.welcomeLine || "The lights are on. Come in from the cold.";
    const fromEl = document.getElementById("intro-from");
    fromEl.hidden = !you;
    fromEl.textContent = you ? "from " + you : "";
  }

  function paintMute(muted) {
    muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    muteBtn.textContent = muted ? "muted" : "sound";
  }

  function dismissIntro() {
    if (introDone) return;
    introDone = true;
    window.CabinAudio.start();
    intro.classList.add("hide");
    window.setTimeout(() => {
      intro.hidden = true;
    }, 560);
    say(["Snow to the step. Somebody left every light on."]);
  }

  async function main() {
    applyVars();
    bind();
    paintSnow();
    paintEmbers();
    paintFlames();
    const [exterior, tape, interior, , jerseyArt, ballArt, photoArt] = await Promise.all([
      loadImage("assets/exterior.jpg"),
      loadImage("assets/tape.jpg"),
      loadImage("assets/interior.jpg"),
      loadImage("assets/window.jpg"),
      loadImage("assets/jersey.jpg"),
      loadImage("assets/volleyball.jpg"),
      loadImage("assets/friends-frame.png"),
    ]);
    buildCandles(interior);
    const keyed = await keyMagenta(tape);
    tapeImg.src = keyed;
    handTape.src = keyed;
    jerseyImg.src = await keyMagenta(jerseyArt);
    ballImg.src = await keyMagenta(ballArt);
    photoImg.src = photoArt.src;
    scene.src = exterior.src;
    renderSpots();
    syncWorld();
    boot.classList.add("hide");
    if (query.has("cake") || query.has("inside") || query.has("window")) {
      introDone = true;
      intro.hidden = true;
    }
    if (query.has("cake")) {
      await enterCabin(true);
      setFocus(43, 58, 2.3);
      say(["Still lit. Blow the candles when you want the wish."]);
    } else if (query.has("window")) {
      await fadeTo("assets/window.jpg", "yard");
    } else if (query.has("inside")) {
      await enterCabin(true);
    } else {
      fillIntro();
      intro.hidden = false;
    }
  }

  main().catch((err) => {
    boot.textContent = "The stove wouldn't light.";
    console.error(err);
  });
})();
