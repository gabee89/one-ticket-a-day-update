(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const key = "today-ticket.luck.v1";
  const defaults = { name: "복이", theme: "classic", season: "auto", reduced: false, vibration: false, notes: {}, cards: [] };
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
  const state = { ...defaults, ...saved };
  const themes = { classic: "클래식 추첨기", cards: "행운의 카드", pouch: "복주머니", crystal: "신비의 수정구슬", sticks: "행운의 나무통", capsule: "캡슐 추첨기" };
  const ticketArt = {
    classic: { paper:"#f1f5e7", edge:"#c7d6b6", colors:["#d6a649","#87ae9a","#b5ca87"],
      shape:"M0 -5 A5 5 0 1 1 0 5 A5 5 0 1 1 0 -5 Z" },
    cards: { paper:"#eaf5e9", edge:"#b8d6be", colors:["#74a77e","#b6cb8f","#dbb566"],
      shape:"M-3 -6 H3 Q4 -6 4 -5 V5 Q4 6 3 6 H-3 Q-4 6 -4 5 V-5 Q-4 -6 -3 -6 Z", turns:[-24,0,24] },
    pouch: { paper:"#fff0f1", edge:"#edc4d1", colors:["#d789a9","#ecb0b9","#e7a397"],
      shape:"M-5 0 Q-5 -5 5 -5 Q5 4 0 5 Q-5 6 -5 0 Z", turns:[-25,0,65] },
    crystal: { paper:"#f3edff", edge:"#d9caee", colors:["#a385ce","#c2ade3","#b59ad9"],
      shape:"M0 -6 L1.7 -1.7 L6 0 L1.7 1.7 L0 6 L-1.7 1.7 L-6 0 L-1.7 -1.7 Z" },
    sticks: { paper:"#fff3df", edge:"#e8cfa4", colors:["#c89557","#e4b579","#b5844d"],
      shape:"M-2 -5 Q-2 -7 0 -7 Q2 -7 2 -5 V5 Q2 7 0 7 Q-2 7 -2 5 Z", turns:[-19,2,20] },
    capsule: { paper:"#eaf8f6", edge:"#c0ded8", colors:["#dd99bc","#8dbdb1","#b5a2d8"],
      shape:"M-3 -4 H3 Q4 -4 4 -3 V3 Q4 4 3 4 H-3 Q-4 4 -4 3 V-3 Q-4 -4 -3 -4 Z",
      center:"M-5 -5 L6 0 L-2 5 Z", turns:[-23,14,32] }
  };
  const ticketStrip = "#fffefa", ticketInk = "#2d2535";
  const seasons = { auto: "자동", spring: "봄", summer: "여름", autumn: "가을", winter: "겨울" };
  const wishes = ["로또 1등", "가족의 건강", "소소한 행복", "경제적 안정", "좋은 인연", "직장 및 사업의 성공"];
  const starts = ["오늘의 나에게", "바쁜 하루 끝에", "작은 용기가 필요한 순간에", "잠깐 쉬어가는 지금", "마음 둘 곳이 필요한 날에", "따뜻한 차 한 잔과 함께", "익숙한 길을 걷는 오늘", "스스로를 돌아보는 시간에", "천천히 숨을 고르는 순간에", "평범했던 하루에도"];
  const endings = ["고생했다는 말을 건네 보세요.", "기분 좋은 기억을 하나 남겨 봐요.", "작은 기쁨 하나면 충분해요.", "다음 일은 잠시 미뤄도 괜찮아요.", "자기만의 속도를 잊지 마세요.", "편안한 숨을 한 번 쉬어 보세요.", "마음에 남은 좋은 말을 떠올려 봐요.", "가까운 사람에게 안부를 전해 봐요.", "조금 더 다정해져도 괜찮아요.", "당신의 노력을 응원합니다.", "따뜻한 순간이 곁에 머물기를 바라요."];
  const messages = starts.flatMap(start => endings.map(end => start + " " + end));
  const dialog = $("luck-dialog"), body = $("luck-body"), mascot = $("lucky-hamster");
  // The app's explicit animation setting controls its requested scenes.
  const reduced = () => state.reduced === true;
  let timer, mascotTimer, finaleTimer, pendingWish = "", shownCookie = "";
  const dateKey = date => new Intl.DateTimeFormat("sv-SE").format(date);
  let month = dateKey(new Date()).slice(0, 7), calendar = false, day = "";
  function save() {
    try { localStorage.setItem(key, JSON.stringify(state)); return true; }
    catch { if (dialog.open) $("luck-dialog-title").textContent = "이 창에서만 보관돼요"; return false; }
  }
  function apply() {
    const m = new Date().getMonth();
    document.body.dataset.luckSeason = state.season === "auto" ? (m < 2 || m === 11 ? "winter" : m < 5 ? "spring" : m < 8 ? "summer" : "autumn") : state.season;
    document.body.classList.toggle("luck-reduced", reduced());
    dialog.dataset.motion = reduced() ? "reduced" : "scene";
    const reveal = $("luck-reveal");
    if (reduced() && ["pending", "jumping", "landed"].includes(reveal.dataset.finale)) {
      clearTimeout(finaleTimer);
      reveal.dataset.revealed = "true";
      delete reveal.dataset.finale;
    }
    $("luck-title").textContent = state.name + "의 작은 쉼터";
    mascot.setAttribute("aria-label", state.name + "에게 인사하기");
  }
  function cue(kind = "tap") {
    unlockSound();
    if (canPlaySound() && audioContext?.state === "running") {
      const voice = audioContext.createOscillator(), level = audioContext.createGain();
      const now = audioContext.currentTime;
      const [from, to, seconds] = { tap:[550,720,.09], wish:[440,660,.45], cookie:[375,190,.16], fortune:[740,1110,.27] }[kind];
      voice.type = kind === "cookie" ? "triangle" : "sine";
      voice.frequency.setValueAtTime(from, now); voice.frequency.exponentialRampToValueAtTime(to, now + seconds);
      level.gain.setValueAtTime(.09, now); level.gain.exponentialRampToValueAtTime(.001, now + seconds);
      voice.connect(level); level.connect(audioOutput);
      voice.onended = () => { voice.disconnect(); level.disconnect(); };
      voice.start(now); voice.stop(now + seconds);
    }
    if (state.vibration && navigator.vibrate) navigator.vibrate(24);
  }
  const luckSounds = {
    classic: { length: .13, tones: [[620,440,.17,42],[1460,1320,.10,77]], noise: [.05,105,.42] },
    cards: { length: .11, tones: [[850,580,.065,70]], noise: [.21,45,.84] },
    pouch: { length: .17, tones: [[285,180,.09,36]], noise: [.34,26,.16] },
    crystal: { length: .29, tones: [[1319,1319,.12,17],[1976,1976,.086,23,.024],[2637,2637,.05,26,.05]] },
    sticks: { length: .14, tones: [[460,398,.22,47],[1110,920,.10,86]], noise: [.035,100,.55] },
    capsule: { length: .14, tones: [[1580,485,.2,72],[570,240,.14,46]], noise: [.12,101,.68] },
    celebrate: { length: .32, tones: [[523,523,.12,20],[659,659,.105,22,.045],[784,784,.14,16,.09],[1568,1568,.036,25,.09]] },
    breath: { length: .34, tones: [], noise: [.32,8,.12,.053] },
    candleOut: { length: .24, tones: [[640,520,.065,19],[962,864,.042,25,.014]], noise: [.055,58,.31] }
  };
  function playLuckSound(effect) {
    if (!canPlaySound() || audioContext?.state !== "running") return;
    const key = "luck-" + effect;
    if (!soundBuffers.has(key)) {
      const { length, tones, noise } = luckSounds[effect];
      const rate = audioContext.sampleRate;
      const buffer = audioContext.createBuffer(1, Math.ceil(length * rate), rate);
      const samples = buffer.getChannelData(0);
      let filtered = 0;
      let seed = 73;
      for (let i = 0; i < samples.length; i++) {
        const time = i / rate;
        let value = 0;
        for (const [start, end, level, decay, offset = 0] of tones) {
          const elapsed = time - offset;
          if (elapsed < 0) continue;
          const cycles = elapsed * (start + (end - start) * elapsed / (2 * length));
          value += Math.sin(2 * Math.PI * cycles) * level * Math.exp(-decay * elapsed) * Math.min(1, elapsed / .002);
        }
        if (noise) {
          const [level, decay, smoothing, attack = .003] = noise;
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          filtered += (seed / 2147483648 - 1 - filtered) * smoothing;
          value += filtered * level * Math.exp(-decay * time) * Math.min(1, time / attack);
        }
        samples[i] = value * Math.min(1, (length - time) / .018);
      }
      soundBuffers.set(key, buffer);
    }
    playEffect(key);
  }
  function pose(name, duration) {
    clearTimeout(mascotTimer);
    mascot.dataset.pose = name;
    if (duration) mascotTimer = setTimeout(() => pose("idle"), duration);
  }
  mascot.onclick = () => {
    cue();
    pose("wave", 1750);
    $("hamster-greeting").textContent = "안녕하세요! 잠깐 숨을 돌려도 좋아요.";
  };
  mascot.onpointerenter = () => {
    if (mascot.dataset.pose === "idle") pose("stretch", 1600);
  };
  const drawPanel = $("draw-panel"), drawControl = $("open-draw");
  function showDraw(open) {
    drawPanel.hidden = !open;
    drawControl.setAttribute("aria-expanded", String(open));
    if (open) {
      $("generate-title").focus({ preventScroll: true });
      drawPanel.scrollIntoView({ behavior: reduced() ? "instant" : "smooth", block: "start" });
    }
  }
  drawControl.onclick = () => showDraw(drawPanel.hidden);
  function node(tag, text, className) {
    const result = document.createElement(tag);
    if (text !== undefined) result.textContent = text;
    if (className) result.className = className;
    return result;
  }
  function button(text, action) {
    const result = node("button", text, "btn");
    result.type = "button"; result.onclick = action;
    return result;
  }
  function select(values, current, label) {
    const result = node("select");
    result.setAttribute("aria-label", label);
    for (const [value, text] of Object.entries(values)) {
      const option = node("option", text); option.value = value; result.append(option);
    }
    result.value = current;
    return result;
  }
  function open(kind) {
    clearTimeout(timer);
    dialog.dataset.content = kind;
    $("luck-dialog-title").textContent = { wish: "소원 빌기", cookie: "포춘쿠키", diary: "행운 다이어리", settings: "연출 설정" }[kind];
    body.replaceChildren();
    ({ wish: drawWish, cookie: drawCookie, diary: drawDiary, settings: drawSettings })[kind]();
    if (!dialog.open) dialog.showModal();
  }
  document.querySelectorAll("[data-luck-open]").forEach(control => control.onclick = () => { cue(); open(control.dataset.luckOpen); });
  dialog.addEventListener("close", () => clearTimeout(timer));
  function drawWish() {
    const picker = select(Object.fromEntries([...wishes, "직접 입력"].map(x => [x, x])), wishes[0], "소원 선택");
    const custom = node("input"); custom.placeholder = "소원을 적어 주세요"; custom.setAttribute("aria-label", custom.placeholder); custom.maxLength = 100; custom.hidden = true;
    picker.onchange = () => { custom.hidden = picker.value !== "직접 입력"; };
    const stage = node("div", undefined, "wish-stage");
    stage.dataset.wishPhase = "idle";
    const figure = mascot.firstElementChild.cloneNode(true); figure.dataset.pose = "idle";
    let wishPortrait, wishedAt;
    for (const pose of ["pray", "blow"]) {
      const image = node("img", undefined, "wish-pose-" + pose);
      image.src = "./assets/pastel-hamster-" + pose + ".png"; image.alt = "";
      figure.append(image);
      if (pose === "pray") wishPortrait = image;
    }
    const candle = node("div", undefined, "candle");
    const flame = node("i", undefined, "candle-flame");
    const smoke = node("span", undefined, "candle-smoke");
    smoke.append(node("i", "♥"), node("i", "♡"));
    candle.append(flame, smoke);
    const breath = node("span", undefined, "wish-breath");
    const playWishSound = (event, animation, effect) => {
      if (event.animationName === animation && stage.isConnected && dialog.open &&
          stage.dataset.wishPhase === "blowing" && !reduced() && !document.hidden) playLuckSound(effect);
    };
    breath.addEventListener("animationstart", event => playWishSound(event, "wish-breath", "breath"));
    flame.addEventListener("animationend", event => playWishSound(event, "candle-out", "candleOut"));
    stage.setAttribute("aria-hidden", "true");
    stage.append(figure, candle, breath, node("div", "✦　✧　✦　✧", "wish-stars"));
    const result = node("div", undefined, "wish-result");
    result.setAttribute("role", "status");
    const finish = () => {
      clearTimeout(timer);
      stage.dataset.wishPhase = "done";
      figure.dataset.pose = "joy";
      const card = node("div", undefined, "wish-card");
      const wish = pendingWish;
      card.append(node("span", "오늘의 소원"), node("p", wish));
      result.replaceChildren(card);
      const status = node("p");
      status.setAttribute("role", "status");
      const saveCard = button("소원 카드 PNG 저장", async () => {
        status.textContent = "";
        try { await wishPng(wish, wishedAt, wishPortrait); }
        catch { status.textContent = "소원 카드 이미지를 저장하지 못했어요. 다시 시도해 주세요."; }
      });
      actions.replaceChildren(saveCard, button("번호 뽑기로 돌아가기", () => { dialog.close(); showDraw(true); }), status);
    };
    const blow = () => {
      if (!dialog.open || !stage.isConnected || stage.dataset.wishPhase !== "pray") return;
      // Reduced motion keeps the poses and candle story; CSS removes movement.
      stage.dataset.wishPhase = "blowing";
      figure.dataset.pose = "blow";
      timer = setTimeout(finish, 920);
    };
    const actions = node("div", undefined, "luck-actions");
    actions.append(button("소원 빌기", () => {
      const wish = custom.hidden ? picker.value : custom.value.trim();
      if (!wish) { custom.focus(); return; }
      pendingWish = wish; wishedAt = new Date(); picker.disabled = true; custom.disabled = true;
      stage.dataset.wishPhase = "pray"; figure.dataset.pose = "pray"; cue("wish");
      actions.replaceChildren(button("바로 마치기", finish));
      timer = setTimeout(blow, 2300);
    }));
    body.append(node("p", "소원은 번호 뽑기와 별개의 마음 기록이에요."), picker, custom, stage, result, actions);
  }
  function drawCookie() {
    const stage = node("div", undefined, "cookie-stage");
    const art = node("div", undefined, "cookie-art");
    art.setAttribute("aria-hidden", "true");
    for (const side of ["left", "right"]) {
      const half = node("img", undefined, "cookie-half " + side);
      half.src = "./assets/pastel-hamster-cookie.png"; half.alt = "";
      art.append(half);
    }
    const sparks = node("div", undefined, "cookie-sparks");
    sparks.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 8; i++) {
      const spark = node("span", i % 2 ? "✦" : "·");
      spark.style.setProperty("--angle", i * 45 + "deg");
      sparks.append(spark);
    }
    const cookie = button("쿠키 열기", () => {
      if (shownCookie) return;
      shownCookie = messages[Math.floor(Math.random() * messages.length)];
      stage.dataset.cookie = "opening";
      cookie.setAttribute("aria-disabled", "true");
      cue("cookie");
      if (reduced()) reveal(true); else timer = setTimeout(() => reveal(true), 640);
    });
    cookie.classList.add("luck-primary");
    const card = node("blockquote", undefined, "fortune-card");
    card.setAttribute("role", "status");
    const actions = node("div", undefined, "luck-actions");
    const status = node("p"); status.setAttribute("role", "status");
    const history = node("details", undefined, "cookie-history");
    const title = node("summary"), list = node("ul");
    const refreshHistory = () => {
      title.textContent = "저장한 메시지 (" + state.cards.length + ")";
      list.replaceChildren(...state.cards.map(text => node("li", text)));
      list.hidden = !state.cards.length;
    };
    function reveal(animate) {
      stage.dataset.cookie = animate ? "revealed" : "restored";
      card.hidden = false; card.textContent = shownCookie;
      const saveMessage = button("메시지 저장", () => {
        if (saveMessage.hasAttribute("aria-disabled")) return;
        if (!state.cards.includes(shownCookie)) state.cards.push(shownCookie);
        const stored = save();
        refreshHistory();
        status.textContent = stored ? "메시지를 보관했어요." : "이 창에 메시지를 보관했어요.";
        if (stored) {
          saveMessage.textContent = "저장됨";
          saveMessage.setAttribute("aria-disabled", "true");
        }
      });
      saveMessage.classList.add("luck-primary");
      actions.replaceChildren(saveMessage, button("다른 쿠키 열기", () => {
        shownCookie = ""; open("cookie"); body.querySelector(".luck-primary").focus();
      }));
      if (animate) { cue("fortune"); saveMessage.focus({ preventScroll: true }); }
    }
    history.append(title, list); refreshHistory();
    card.hidden = true;
    stage.append(art, sparks, card); actions.append(cookie);
    body.append(stage, actions, status, history);
    if (shownCookie) reveal();
  }
  function drawSettings() {
    const banner = node("div", undefined, "settings-banner");
    const image = node("img");
    image.alt = ""; image.src = "./assets/reveal-workshop.jpg";
    banner.append(image);
    const group = node("fieldset", undefined, "theme-options");
    group.append(node("legend", "번호 공개 테마"));
    const grid = node("div", undefined, "theme-grid");
    const preview = node("div", undefined, "settings-preview");
    const { stage, scene, balls } = createThemeStage();
    const title = node("strong");
    const replay = button("연출 재생", () => {
      unlockSound();
      showPreview(true);
    });
    const previewTop = node("div", undefined, "preview-top");
    previewTop.append(title, replay);
    preview.append(previewTop, stage);
    function showPreview(animate) {
      preview.dataset.theme = state.theme;
      preview.dataset.playing = String(animate);
      title.textContent = themes[state.theme] + " 미리보기";
      scene.src = themeImage(state.theme);
      paintTheme(stage, balls, [3, 11, 19, 26, 34, 42], state.theme, animate);
    }
    for (const [value, label] of Object.entries(themes)) {
      const option = node("label", undefined, "theme-option");
      option.dataset.theme = value;
      const radio = node("input");
      radio.type = "radio"; radio.name = "reveal-theme"; radio.value = value;
      radio.checked = state.theme === value;
      radio.onchange = () => { state.theme = radio.value; save(); showPreview(false); };
      const illustration = node("img", undefined, "theme-illustration");
      illustration.src = themeImage(value); illustration.alt = "";
      option.append(radio, illustration, node("span", label, "theme-label"));
      grid.append(option);
    }
    group.append(grid); showPreview(false);
    const name = node("input"); name.value = state.name; name.maxLength = 12; name.setAttribute("aria-label", "햄스터 이름");
    name.onchange = () => { state.name = name.value.trim() || defaults.name; name.value = state.name; save(); apply(); };
    const season = select(seasons, state.season, "계절");
    season.onchange = () => { state.season = season.value; save(); apply(); };
    const preferences = node("fieldset", undefined, "luck-preferences");
    preferences.append(node("legend", "화면과 효과"), field("햄스터 이름", name), field("계절", season));
    for (const [key, label] of [["reduced", "애니메이션 줄이기"], ["vibration", "짧은 진동 사용"]]) {
      const input = node("input"); input.type = "checkbox"; input.checked = state[key];
      input.onchange = () => { state[key] = input.checked; save(); apply(); };
      preferences.append(field(label, input));
    }
    body.append(banner, group, preview, preferences);
  }
  function themeImage(theme) {
    return "./assets/reveal-" + theme + ".jpg";
  }
  function createThemeStage(theme) {
    const stage = node("div", undefined, "theme-stage");
    const scene = node("img", undefined, "theme-scene");
    scene.alt = "";
    if (theme) scene.src = themeImage(theme);
    const balls = node("div", undefined, "theme-balls");
    stage.append(scene, balls);
    return { stage, scene, balls };
  }
  function paintTheme(stage, balls, numbers, theme, animate = true, onComplete) {
    stage.querySelector(".theme-act")?.remove();
    stage.querySelector(":scope > .theme-paw")?.remove();
    stage.querySelector(".landing-sparkles")?.remove();
    delete stage.dataset.contact;
    if (animate && !reduced()) {
      stage.dataset.contact = theme;
      const action = node("div", undefined, "theme-act");
      action.setAttribute("aria-hidden", "true");
      const actor = node("div", undefined, "theme-actor");
      const rest = node("img");
      rest.src = "./assets/pastel-reveal-hamster.png"; rest.alt = "";
      actor.append(rest);
      if (onComplete) {
        const airborne = node("img", undefined, "theme-pose-air");
        airborne.src = "./assets/pastel-hamster-air.png"; airborne.alt = "";
        const landing = node("img", undefined, "theme-pose-land");
        landing.src = "./assets/pastel-hamster-land.png"; landing.alt = "";
        actor.append(airborne, landing);
      }
      const paw = node("div", undefined, "theme-paw");
      action.append(actor);
      balls.before(action, paw);
    }
    balls.replaceChildren(...numbers.map((number, i) => {
      const ball = node("span", String(number).padStart(2, "0"));
      ball.style.setProperty("--step", i);
      if (stage.dataset.contact) {
        ball.addEventListener("animationend", event => {
          if (event.animationName !== "reveal-number-ink" || !ball.isConnected || ball.hasAttribute("data-number-shown")) return;
          ball.dataset.numberShown = "";
          if (ball.closest("dialog")?.open && !ball.closest("[data-revealed]") && !document.hidden && !reduced()) playLuckSound(theme);
          if (i === numbers.length - 1) onComplete?.();
        });
      }
      return ball;
    }));
  }
  function field(label, control) {
    const item = node("label", undefined, "luck-field"); item.append(node("span", label), control);
    return item;
  }
  function drawTicketArt(ctx, art, x, y, scale) {
    const shape = new Path2D(art.shape);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    art.colors.forEach((color, i) => {
      ctx.save();
      ctx.translate(8 + i * 12, 8.5);
      ctx.rotate((art.turns?.[i] || 0) * Math.PI / 180);
      if (i === 1) ctx.scale(1.17, 1.17);
      ctx.fillStyle = color;
      ctx.fill(i === 1 && art.center ? new Path2D(art.center) : shape);
      ctx.restore();
    });
    ctx.restore();
  }
  function ticketBox(ctx, x, y, width, height, radius, fill, edge) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.stroke();
  }
  function savePng(canvas, filename) {
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob), link = node("a");
      link.href = url; link.download = filename; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }, "image/png");
  }
  async function wishPng(wish, date, portrait) {
    await portrait.decode();
    const canvas = node("canvas");
    canvas.width = 1080;
    const ctx = canvas.getContext("2d");
    const font = "bold 43px sans-serif";
    ctx.font = font;
    const lines = [""];
    const graphemes = new Intl.Segmenter("ko");
    for (const word of wish.match(/\S+\s*/gu) || []) {
      if (lines.at(-1) && ctx.measureText(lines.at(-1) + word.trimEnd()).width > 820) lines.push("");
      for (const { segment } of graphemes.segment(word)) {
        const current = lines.at(-1);
        if (current && ctx.measureText((current + segment).trimEnd()).width > 820) lines.push(segment);
        else lines[lines.length - 1] = current + segment;
      }
    }
    canvas.height = 720 + lines.length * 64;
    const tint = ctx.createLinearGradient(0, 0, 1080, canvas.height);
    tint.addColorStop(0, "#fff3e9"); tint.addColorStop(1, "#eee3fa");
    ctx.fillStyle = tint; ctx.fillRect(0, 0, 1080, canvas.height);
    ticketBox(ctx, 56, 56, 968, canvas.height - 112, 42, "#fffaf5", "#e8d5e9");
    ctx.fillStyle = "#f3e6f4";
    ctx.beginPath(); ctx.ellipse(540, 340, 187, 167, 0, 0, 2 * Math.PI); ctx.fill();
    const scale = 306 / Math.max(portrait.naturalWidth, portrait.naturalHeight);
    const width = portrait.naturalWidth * scale, height = portrait.naturalHeight * scale;
    ctx.drawImage(portrait, (1080 - width) / 2, 340 - height / 2, width, height);
    ctx.textAlign = "center"; ctx.fillStyle = "#67456c"; ctx.font = "bold 58px sans-serif";
    ctx.fillText("오늘의 소원", 540, 147);
    ticketBox(ctx, 94, 540, 892, 43 + lines.length * 64, 25, "#f9eef5", "#ebd7e6");
    ctx.fillStyle = "#46334d"; ctx.font = font;
    lines.forEach((line, index) => ctx.fillText(line.trimEnd(), 540, 602 + index * 64));
    ctx.fillStyle = "#765d79"; ctx.font = "30px sans-serif";
    ctx.fillText(dateLabel.format(date), 540, canvas.height - 88);
    savePng(canvas, "오늘의소원-" + dateKey(date) + ".png");
  }
  async function png(batch, theme) {
    const art = Object.hasOwn(ticketArt, theme) ? ticketArt[theme] : null;
    const paper = art?.paper || "#fffdf7";
    const edge = art?.edge || "#e6d9df";
    const canvas = node("canvas"); canvas.width = 1440; canvas.height = 320 + batch.entries.length * 218;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff8ea"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#50355d"; ctx.font = "bold 65px sans-serif"; ctx.fillText("오늘도 한 장", 78, 105);
    ctx.font = "31px sans-serif"; ctx.fillText((themes[theme] || "번호 기록") + " · 모의 발권", 78, 156);
    ctx.font = "30px sans-serif"; ctx.fillText("발권 " + batchTime(batch), 78, 207);
    const purchase = archive.stamps.find(item => item.batchId === batch.id);
    if (purchase) {
      ctx.save();
      ctx.translate(860, 181);
      ctx.rotate(-.1);
      ticketBox(ctx, -127, -36, 254, 72, 12, "#fff1ed", "#b8626d");
      ctx.strokeStyle = "#b8626d"; ctx.lineWidth = 1; ctx.strokeRect(-120, -29, 240, 58);
      ctx.font = "bold 24px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#913f50"; ctx.fillText("구매일 " + purchase.date, 0, 1);
      ctx.restore();
    }
    const portrait = node("img");
    portrait.src = themeImage(art ? theme : "classic");
    const portraitReady = await portrait.decode().then(() => true, () => false);
    if (portraitReady) {
      ctx.save();
      ticketBox(ctx, 1062, 46, 300, 188, 20, paper, edge);
      ctx.clip();
      const width = portrait.naturalWidth, height = portrait.naturalHeight;
      const cropHeight = Math.min(height, width * 188 / 300);
      const cropWidth = Math.min(width, height * 300 / 188);
      ctx.drawImage(portrait, (width - cropWidth) / 2, (height - cropHeight) / 2, cropWidth, cropHeight, 1062, 46, 300, 188);
      ctx.restore();
    }
    batch.entries.forEach((entry, index) => {
      const top = 270 + index * 218;
      ticketBox(ctx, 78, top, 1284, 198, 26, paper, edge);
      ctx.fillStyle = ticketInk; ctx.font = "bold 31px sans-serif";
      ctx.fillText("로또 6/45", 112, top + 45);
      ctx.textAlign = "right";
      ctx.fillText(String.fromCharCode(65 + index) + " 게임", 1328, top + 45);
      if (art) drawTicketArt(ctx, art, 665, top + 16, 2.75);
      ticketBox(ctx, 111, top + 63, 1218, 83, 15, ticketStrip, edge);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = ticketInk; ctx.font = "bold 61px monospace";
      entry.nums.forEach((number, i) => ctx.fillText(String(number).padStart(2, "0"), 111 + 203 * (i + .5), top + 108));
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      ctx.font = "24px sans-serif"; ctx.fillText("모의 발권", 112, top + 180);
      ctx.textAlign = "right"; ctx.fillText("₩1,000", 1328, top + 180);
      ctx.textAlign = "left";
    });
    savePng(canvas, "오늘도한장-" + dateKey(new Date(batch.at)) + ".png");
  }
  function drawDiary() {
    const batches = archive.batches.filter(batch => dateKey(new Date(batch.at)).startsWith(month));
    const monthInput = node("input"); monthInput.type = "month"; monthInput.value = month; monthInput.setAttribute("aria-label", "조회할 달");
    monthInput.onchange = () => { if (monthInput.value) { month = monthInput.value; day = ""; open("diary"); } };
    const toolbar = node("div", undefined, "diary-toolbar");
    toolbar.append(monthInput, button(calendar ? "목록 보기" : "달력 보기", () => { calendar = !calendar; day = ""; open("diary"); }));
    body.append(toolbar);
    if (calendar) {
      const grid = node("div", undefined, "luck-calendar");
      const [year, m] = month.split("-").map(Number);
      for (const letter of "일월화수목금토") grid.append(node("span", letter));
      for (let i = 0; i < new Date(year, m - 1, 1).getDay(); i++) grid.append(node("span"));
      for (let i = 1; i <= new Date(year, m, 0).getDate(); i++) {
        const date = month + "-" + String(i).padStart(2, "0");
        const entry = button(String(i), () => { day = date; open("diary"); });
        entry.disabled = !batches.some(batch => dateKey(new Date(batch.at)) === date);
        entry.setAttribute("aria-pressed", String(day === date)); grid.append(entry);
      }
      body.append(grid);
    }
    const selected = batches.filter(batch => !day || dateKey(new Date(batch.at)) === day);
    if (!selected.length) body.append(node("p", "이 기간에 발권 기록이 없어요."));
    for (const batch of selected) {
      const note = state.notes[batch.id] || {};
      const details = node("details", undefined, "diary-entry");
      const date = dateKey(new Date(batch.at));
      const stamp = archive.stamps.find(item => item.batchId === batch.id);
      details.append(node("summary", date + " · " + new Date(batch.at).toLocaleTimeString("ko-KR") + " · " + batch.entries.length + "장"),
        node("p", "구매일: " + (stamp?.date || "스탬프북에서 직접 기록") + " / 테마: " + (themes[note.theme] || "기록 없음")));
      for (const entry of batch.entries) details.append(node("p", entry.nums.join(" · "), "diary-numbers"));
      const form = node("form", undefined, "diary-form");
      const controls = ["wish", "mood", "memo"].map((key, i) => {
        const input = node(i === 2 ? "textarea" : "input"); input.value = note[key] || ""; input.maxLength = i === 2 ? 500 : 100;
        form.append(field(["오늘의 소원", "오늘의 기분", "개인 메모"][i], input)); return input;
      });
      const status = node("p"); status.setAttribute("role", "status");
      form.append(button("저장", () => {
        state.notes[batch.id] = { ...note, wish: controls[0].value.trim(), mood: controls[1].value.trim(), memo: controls[2].value.trim() };
        status.textContent = save() ? "저장했어요." : "이 창에만 저장했어요.";
      }), button("메모 삭제", () => {
        if (!confirm("이 티켓에 적은 소원, 기분, 메모를 지울까요?")) return;
        state.notes[batch.id] = { theme: note.theme }; controls.forEach(input => { input.value = ""; }); save(); status.textContent = "메모를 지웠어요.";
      }), button("발권 PNG", () => png(batch, note.theme)), status);
      form.append(button("발권 기록 삭제", async () => {
        if (!confirm("이 발권 묶음을 지울까요? 구매일 도장은 남겨요.")) return;
        await changeArchive(data => {
          data.batches = data.batches.filter(item => item.id !== batch.id);
          data.stamps = data.stamps.map(stamp => stamp.batchId === batch.id ? { ...stamp, batchId: null } : stamp);
        });
        delete state.notes[batch.id]; save(); syncArchive(); open("diary");
      }));
      form.onsubmit = event => event.preventDefault();
      details.append(form); body.append(details);
    }
  }
  document.addEventListener("luck:drawing", event => {
    pose("watch", 15000); $("luck-reveal").hidden = true;
    const record = state.notes[event.detail.id] || {};
    state.notes[event.detail.id] = { ...record, theme: state.theme, wish: pendingWish };
    pendingWish = ""; save();
  });
  document.addEventListener("luck:tickets", event => {
    const { batch, announceDraw } = event.detail;
    const savedTheme = state.notes[batch.id]?.theme;
    const theme = Object.hasOwn(themes, savedTheme) ? savedTheme : (announceDraw ? state.theme : "");
    const tickets = $("ticket-list");
    if (Object.hasOwn(ticketArt, theme)) {
      const design = ticketArt[theme];
      tickets.dataset.ticketTheme = theme;
      tickets.style.setProperty("--ticket-paper", design.paper);
      tickets.style.setProperty("--ticket-edge", design.edge);
      tickets.style.setProperty("--ticket-strip", ticketStrip);
      tickets.style.setProperty("--ticket-ink", ticketInk);
      for (const head of tickets.querySelectorAll(".ticket-head")) {
        if (head.querySelector(".ticket-ornament")) continue;
        const art = node("canvas", undefined, "ticket-ornament");
        art.setAttribute("aria-hidden", "true");
        art.width = 120; art.height = 51;
        drawTicketArt(art.getContext("2d"), design, 0, 0, 3);
        head.insertBefore(art, head.lastElementChild);
      }
    } else {
      delete tickets.dataset.ticketTheme;
    }
    if (!announceDraw) return;
    pose("joy", 1750); unlockSound();
    if (state.vibration && navigator.vibrate) navigator.vibrate(24);
    const target = $("luck-reveal");
    clearTimeout(finaleTimer);
    delete target.dataset.finale;
    target.replaceChildren(); target.hidden = false; target.dataset.theme = theme;
    const { stage, balls } = createThemeStage(theme);
    const heading = node("strong", themes[theme]), tools = node("div", undefined, "luck-actions");
    const picker = select(Object.fromEntries(batch.entries.map((_, i) => [i, String.fromCharCode(65 + i) + " 게임"])), "0", "조합 보기");
    function land() {
      if (target.dataset.finale === "landed") return;
      if (target.dataset.finale === "jumping" && !reduced()) {
        const burst = node("div", undefined, "landing-sparkles");
        burst.setAttribute("aria-hidden", "true");
        for (let i = 0; i < 6; i++) burst.append(node("span"));
        stage.append(burst);
      }
      target.dataset.finale = "landed";
      if ($("mission").open && !document.hidden) playLuckSound("celebrate");
    }
    function finish() {
      clearTimeout(finaleTimer);
      land();
      target.dataset.finale = "ready";
    }
    function jump() {
      if (target.dataset.finale !== "pending" || !$("mission").open) return;
      clearTimeout(finaleTimer);
      if (reduced()) { finish(); return; }
      target.dataset.finale = "jumping";
      finaleTimer = setTimeout(finish, 820);
    }
    stage.addEventListener("animationend", event => {
      if (event.animationName === "hamster-touchdown" && target.dataset.finale === "jumping") land();
      if (event.animationName === "hamster-finale-hop" && ["jumping", "landed"].includes(target.dataset.finale)) finish();
    });
    picker.onchange = () => {
      unlockSound();
      clearTimeout(finaleTimer);
      delete target.dataset.finale;
      delete target.dataset.revealed;
      paintTheme(stage, balls, batch.entries[Number(picker.value)].nums, theme);
    };
    delete target.dataset.revealed;
    if (reduced()) {
      paintTheme(stage, balls, batch.entries[0].nums, theme, false);
      finish();
    } else {
      target.dataset.finale = "pending";
      paintTheme(stage, balls, batch.entries[0].nums, theme, true, () => {
        clearTimeout(finaleTimer);
        finaleTimer = setTimeout(jump, 105);
      });
      finaleTimer = setTimeout(jump, 3450);
    }
    tools.append(picker, button("한 번에 공개", () => {
      clearTimeout(finaleTimer);
      delete target.dataset.finale;
      target.dataset.revealed = "true";
    }), button("발권 PNG", () => png(batch, theme)));
    target.append(heading, stage, tools);
  });
  $("mission").addEventListener("close", () => {
    clearTimeout(finaleTimer);
    delete $("luck-reveal").dataset.finale;
    $("luck-reveal").hidden = true;
    pose("idle");
  });
  $("stamp-form").addEventListener("submit", () => {
    if (state.vibration && navigator.vibrate) navigator.vibrate(24);
  });
  setInterval(() => { if (!dialog.open && !$("mission").open && mascot.dataset.pose === "idle") pose("sleep", 2300); }, 29000);
  apply(); pose("idle");
})();
