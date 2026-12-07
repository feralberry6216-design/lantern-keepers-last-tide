// story.js — the tale, the puzzles and every line of dialogue.
// The chain is told by the harbour itself: chart -> valve -> pool -> shell
// -> heron's trade -> crank; crates -> oil; boat -> flint; then the lamp
// wants oil, crank and spark, in that order, exactly as the chart says.

export const ITEMS = {
  chart: { name: "tide chart", glyph: "🗺️",
    look: "Low water at 6:40. 'Sluice valve drains the mussel pool.' And in Gran's hand: 'Lamp wants oil, crank and spark — in that order.'" },
  key: { name: "keeper's key", glyph: "🗝️",
    look: "Heavy as a promise. It has opened the tower door for three keepers, and it will open it for me." },
  oil: { name: "oil flask", glyph: "🫙",
    look: "Lamp oil, full to the brim. It sloshes like a tiny, patient sea." },
  shell: { name: "mussel shell", glyph: "🐚",
    look: "One perfect mussel shell, blue as a held breath. It shines like a dropped moon." },
  crank: { name: "brass crank", glyph: "🕹️",
    look: "The lens crank, warm from a heron's beak. She polished it, the thief." },
  flint: { name: "flint striker", glyph: "✨",
    look: "Gran's flint striker from the boat toolbox. One good spark, if I ask nicely." },
};

export const HOTSPOTS = {
  jetty: [
    { id: "heron", name: "Moss the heron", x: 806, y: 258, w: 148, h: 142, walkX: 800 },
    { id: "door", name: "tower door", x: 52, y: 360, w: 82, h: 96, walkX: 176 },
    { id: "crates", name: "oil crates", x: 292, y: 340, w: 126, h: 116, walkX: 356 },
    { id: "notice", name: "tide notice", x: 412, y: 294, w: 88, h: 72, walkX: 456 },
    { id: "bell", name: "harbour bell", x: 520, y: 306, w: 82, h: 66, walkX: 540 },
    { id: "valve", name: "brass sluice valve", x: 596, y: 392, w: 54, h: 58, walkX: 600 },
    { id: "boat", name: "rowboat", x: 644, y: 364, w: 196, h: 70, walkX: 716 },
    { id: "pool", name: "tide pool", x: 636, y: 436, w: 198, h: 60, walkX: 716 },
    { id: "channel", name: "foggy channel", x: 300, y: 238, w: 300, h: 66, walkX: 470 },
  ],
  lantern: [
    { id: "lamp", name: "great lantern", x: 356, y: 104, w: 150, h: 246, walkX: 330 },
    { id: "socket", name: "crank spindle", x: 476, y: 362, w: 76, h: 84, walkX: 520 },
    { id: "window", name: "arched window", x: 596, y: 52, w: 300, h: 300, walkX: 700 },
    { id: "charts", name: "tide charts", x: 46, y: 74, w: 204, h: 140, walkX: 170 },
    { id: "shelf", name: "kettle shelf", x: 42, y: 216, w: 208, h: 62, walkX: 170 },
    { id: "hatch", name: "stair hatch", x: 66, y: 430, w: 146, h: 64, walkX: 230 },
  ],
};

export function newState() {
  return {
    scene: "jetty", started: false, won: false,
    inventory: ["chart", "key"], selectedItem: null, verb: "look",
    readChart: false, readNotice: false, metHeron: false, bellRung: 0,
    poolDrained: false, tookShell: false, gaveShell: false, heronHasCrank: true,
    tookOil: false, tookFlint: false, doorOpen: false,
    oilIn: false, crankOn: false, lampLit: false,
    bellSwing: 0, hintsUntil: 0,
    wren: { x: 470, y: 470, facing: 1, walking: false, phase: 0, targetX: null, pending: null },
  };
}

const say = (speaker, line) => [[speaker, line]];
const wren = (line) => say("Wren", line);
const moss = (line) => say("Moss", line);
function give(s, item) { if (!s.inventory.includes(item)) s.inventory.push(item); }
function takeAway(s, item) { s.inventory = s.inventory.filter((i) => i !== item); }

function heronTalk(s) {
  if (s.lampLit) return moss("There she burns. I shall tell the gulls I supervised.");
  if (s.gaveShell) return moss("Oil in the crates, spark in the boat, crank in your hand. Even a keeper can count to three.");
  if (!s.metHeron) {
    s.metHeron = true;
    return [
      ["Moss", "Evening, keeper. Mind my crank. It suits me, don't you think?"],
      ["Wren", "Moss. That crank raises the great lens. The mail boat needs that light tonight."],
      ["Moss", "Then fetch me a moon for my nest — one perfect mussel shell from the pool — and the crank is yours."],
    ];
  }
  return moss(s.poolDrained
    ? "The pool is drained and my moon is shining in it. Fetch, keeper."
    : "My moon sleeps under the pool water. Your chart knows the valve, keeper.");
}

function lampLook(s) {
  if (s.lampLit) return wren("She burns. Oil, crank and spark — Gran's order, kept.");
  const missing = [];
  if (!s.oilIn) missing.push("oil in her belly");
  if (!s.crankOn) missing.push("the crank to raise her lens");
  missing.push("a spark for her wick");
  return wren(`The great lantern, cold as a held note. She wants ${missing.join(", ")}.`);
}

function lightLamp(s) {
  if (!s.oilIn) return wren("A spark on a dry wick, with no oil under it? Gran's order: oil first.");
  if (!s.crankOn) return wren("Not yet — light her with the lens lowered and she'll smoke her own glass blind. Crank first.");
  s.lampLit = true; s.won = true;
  return [
    ["Wren", "Oil… crank… and spark. Burn, old girl. Burn."],
    ["Moss", "THERE she is! I supervised that!"],
    ["Wren", "And there's the mail boat's horn, answering. Home on the last tide, all of them."],
  ];
}

// resolveAction mutates state and returns dialogue lines [[speaker, text], …].
export function resolveAction(s, verb, id, item) {
  if (item) return useItemOn(s, item, id);
  switch (id) {
    case "heron":
      if (verb === "talk") return heronTalk(s);
      if (verb === "take") return s.heronHasCrank
        ? moss("Try it, keeper. I have a beak and all evening.")
        : moss("You have the crank. I have the moon. We are both richer.");
      if (verb === "use") return wren("I am not winding a heron. She'd only enjoy it.");
      return wren(s.heronHasCrank
        ? "Moss, the harbour heron, wearing my lens crank like jewellery."
        : "Moss, admiring her mussel-shell moon. A fair trade, she insists.");
    case "door":
      if (verb === "look") return wren(s.doorOpen
        ? "Open, and the stair smells of oil and old rain."
        : "The tower door, locked against weather and gulls. My key fits it.");
      if (verb === "take") return wren("The door stays. It has seniority.");
      if (verb === "talk") return wren("Knock knock. …It never answers. The key does the talking.");
      s.doorOpen = true; s.scene = "lantern"; s.wren.x = 250; s.wren.y = 482;
      return wren("Up we go, then. Mind the ninety-one steps, Wren.");
    case "crates":
      if (verb === "look") return wren(s.tookOil
        ? "Empty crates, smelling of lamp oil and harbour cats."
        : "The oil store. One full flask sits on top, labelled in Gran's hand: 'FOR THE LAST TIDE'.");
      if (verb === "talk") return wren("Crates keep their counsel. Gran labelled everything anyway.");
      if (!s.tookOil) { s.tookOil = true; give(s, "oil"); return wren("One flask of lamp oil. First of Gran's three."); }
      return wren("Nothing left but splinters and good intentions.");
    case "notice":
      s.readNotice = true;
      if (verb === "look" || verb === "use") return [
        ["Notice", "MAIL BOAT DUE ON THE EVENING TIDE. FOG EXPECTED. KEEPER: LIGHT THE GREAT LANTERN."],
        ["Wren", "And underneath, in pencil: 'Moss has taken the crank again.' Helpful."],
      ];
      return wren("Pinned notices don't take requests. They give them.");
    case "bell":
      if (verb === "look") return wren("The harbour bell. One ring says 'I am here' to anything lost in fog.");
      if (verb === "take") return wren("It weighs more than the rowboat. The bell stays.");
      s.bellRung += 1; s.bellSwing = 1;
      if (s.lampLit) return [["Bell", "BONG."], ["Moss", "Show-off. …Ring it again."]];
      return s.bellRung === 1
        ? [["Bell", "BONG."], ["Moss", "The boat heard that, wherever she is. Now give her a light to steer by."]]
        : [["Bell", "BONG."], ["Wren", "Once is a signal. Twice is just me, worrying out loud."]];
    case "valve":
      if (verb === "look") return wren("The brass sluice valve. Gran painted it gold so no keeper could claim not to see it.");
      if (verb === "talk") return wren("It squeaks in B-flat. We have an understanding.");
      if (verb === "take") return wren("It's plumbed into the harbour. I checked, years ago, with a spanner and regrets.");
      if (s.poolDrained) return wren("Already drained. The pool keeps what the tide left it.");
      if (!s.readChart) return wren("Turn this blind and I flood my boots. The tide chart first — Gran's rule.");
      s.poolDrained = true;
      return wren("There — the pool sighs itself empty. And something in the mud is shining like a dropped moon.");
    case "pool":
      if (verb === "look") return wren(s.poolDrained
        ? (s.tookShell ? "Mud, prints, and the memory of a shell." : "One perfect mussel shell in the drained mud, shining for whoever trades fair.")
        : "The mussel pool, full and dark. Something pale glints under the water, out of reach.");
      if (verb === "talk") return wren("The pool says nothing. It is saving it for the tide.");
      if (!s.poolDrained) return wren("Cold, deep, and shell-guarded. Drain it first — the chart mentions a valve.");
      if (!s.tookShell) { s.tookShell = true; give(s, "shell"); return wren("One perfect mussel shell. A moon, if you're a heron with standards."); }
      return wren("Mud. Just mud, wearing my bootprints.");
    case "boat":
      if (verb === "look") return wren(s.tookFlint
        ? "Gran's rowboat, toolbox open, smelling of tar and peppermints."
        : "Gran's rowboat. Her red toolbox sits aboard, where it has sat for forty years.");
      if (verb === "talk") return wren("She creaks back. We understand each other.");
      if (!s.tookFlint) { s.tookFlint = true; give(s, "flint"); return wren("The toolbox: twine, a fishhook… and Gran's flint striker. Third of the three."); }
      return wren("Twine and a fishhook. The harbour provides, but not twice.");
    case "channel":
      if (verb === "talk") return wren("Hello? …Only the fog, practising its echoes.");
      return wren(s.lampLit
        ? "The beam walks the channel, and the mail boat walks home inside it."
        : "The channel, filling with fog. Somewhere out there, the mail boat is trusting me.");
    case "lamp":
      if (verb === "look") return lampLook(s);
      if (verb === "talk") return wren("Evening, old girl. Let's get you burning.");
      if (verb === "take") return wren("She weighs two hundredweight and belongs to the whole harbour.");
      if (s.lampLit) return wren("She needs nothing now but watching. That part I know.");
      if (s.inventory.includes("oil")) return wren("Use the flask on her, properly. Oil first, Gran said.");
      if (s.inventory.includes("crank") && s.oilIn) return wren("Fit the crank to her spindle. Then the spark.");
      if (s.inventory.includes("flint") && s.oilIn && s.crankOn) return wren("One spark from the flint striker. Ask nicely, Wren.");
      return lampLook(s);
    case "socket":
      if (verb === "look") return wren(s.crankOn
        ? "The crank, fitted and raised. The lens stands tall and ready."
        : "A bare spindle, waiting for its crank like a sentence waiting for its verb.");
      if (verb === "use" && s.crankOn) return wren("Raised already. She stands at her full height.");
      if (verb === "use" && s.inventory.includes("crank")) return wren("Fit the crank from my satchel onto the spindle.");
      return wren("Turning a bare spindle achieves a squeak. Moss has the missing piece.");
    case "window":
      if (verb === "talk") return wren("Moss? …She'll be out there, supervising.");
      return wren(s.lampLit
        ? "The mail boat, lit gold, sliding home through the fog. There she is."
        : "Fog, sea, and somewhere inside both, a boatload of letters trusting this tower.");
    case "charts":
      if (verb === "look" || verb === "use") return [
        ["Wren", "Gran's charts. Every tide she ever kept, in pencil, with the weather argued in the margins."],
        ["Wren", "Last line, underlined twice: 'Oil, crank, spark. In that order. Then tea.'"],
      ];
      return wren("The charts stay pinned. Gran would haunt the pins.");
    case "shelf":
      if (verb === "look") return wren("Kettle, mug, spare oil can. The keeper's holy trinity.");
      if (verb === "use" || verb === "take") return wren(s.lampLit
        ? "Tea, then. Gran's order ends with tea, and Gran is never wrong."
        : "Tea after the lighting. Gran's order is oil, crank, spark — then tea.");
      return wren("The kettle declines to comment. It is saving its whistle.");
    case "hatch":
      if (verb === "look") return wren("Ninety-one steps down to the jetty, the fog, and one supervisory heron.");
      s.scene = "jetty"; s.wren.x = 190; s.wren.y = 470;
      return wren("Down we go. Mind the steps, Wren.");
    default:
      return wren("Nothing answers. The harbour keeps some of its secrets.");
  }
}

function useItemOn(s, item, id) {
  if (item === "chart") {
    s.readChart = true;
    return wren(ITEMS.chart.look);
  }
  if (item === "key" && id === "door") {
    s.doorOpen = true; s.scene = "lantern"; s.wren.x = 250; s.wren.y = 482;
    return wren("The keeper's key turns like it remembers every hand. Up we go.");
  }
  if (item === "shell" && id === "heron") {
    takeAway(s, "shell"); give(s, "crank");
    s.gaveShell = true; s.heronHasCrank = false;
    return [
      ["Wren", "One moon, Moss. Perfect, as ordered."],
      ["Moss", "…It will do. Take your crank, keeper. And mind — oil, crank, spark. In that order."],
    ];
  }
  if (item === "oil" && (id === "lamp" || id === "socket")) {
    if (s.oilIn) return wren("She's full already. No drowning the wick.");
    s.oilIn = true; takeAway(s, "oil");
    return wren("Oil in her belly, gauge rising. First of Gran's three, done.");
  }
  if (item === "crank" && (id === "socket" || id === "lamp")) {
    if (!s.oilIn) return wren("Gran's order: oil before crank, or the lens rises over an empty lamp.");
    s.crankOn = true; takeAway(s, "crank");
    return wren("The crank turns, the lens rises, tall and ready. Second of the three.");
  }
  if (item === "flint" && id === "lamp") return lightLamp(s);
  if (item === "flint" && id === "socket") return wren("Sparks on the spindle would only startle us both.");
  if (item === "shell") return wren("The shell is promised to a heron. A keeper keeps her bargains.");
  if (item === "oil") return wren("Lamp oil goes in the lamp. The harbour is flammable enough as it is.");
  if (item === "crank") return wren("The crank fits one spindle in this world, and it is upstairs.");
  if (item === "key") return wren("The keeper's key opens the tower door. It declines all other work.");
  return wren("That achieves nothing but a thoughtful silence.");
}
