(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const ARENA_W = 2400;
  const ARENA_H = 1600;

  // ---------- asset loading ----------
  const happyImg = new Image();
  const spinImg = new Image();
  happyImg.src = 'images/happy_zebra.png';
  spinImg.src = 'images/spinning_zebra.png';

  // images load asynchronously; render falls back to a circle until ready

  // ---------- input ----------
  const keys = Object.create(null);
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  // ---------- utilities ----------
  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }
  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  function dist2(ax, ay, bx, by) {
    const dx = ax - bx;
    const dy = ay - by;
    return dx * dx + dy * dy;
  }

  // ---------- procedural drawing of scenery objects ----------
  // each draw function paints centered on (0, 0) so the entity's (x, y) is its center

  function drawCactus(c) {
    c.fillStyle = '#3d7a3a';
    c.strokeStyle = '#2a5527';
    c.lineWidth = 2;
    // trunk
    c.beginPath();
    c.roundRect(-8, -34, 16, 60, 8);
    c.fill();
    c.stroke();
    // left arm
    c.beginPath();
    c.roundRect(-22, -14, 14, 26, 6);
    c.fill();
    c.stroke();
    c.beginPath();
    c.roundRect(-22, -22, 8, 14, 4);
    c.fill();
    c.stroke();
    // right arm
    c.beginPath();
    c.roundRect(8, -6, 14, 22, 6);
    c.fill();
    c.stroke();
    c.beginPath();
    c.roundRect(14, -16, 8, 14, 4);
    c.fill();
    c.stroke();
    // spines
    c.strokeStyle = '#1f3e1d';
    c.lineWidth = 1;
    for (let i = -30; i < 22; i += 6) {
      c.beginPath();
      c.moveTo(-3, i);
      c.lineTo(3, i);
      c.stroke();
    }
  }

  function drawTumbleweed(c) {
    c.strokeStyle = '#a87838';
    c.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r1 = 4;
      const r2 = 18 + Math.sin(i * 1.3) * 4;
      c.beginPath();
      c.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      c.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      c.stroke();
    }
    c.fillStyle = '#704c25';
    c.beginPath();
    c.arc(0, 0, 6, 0, Math.PI * 2);
    c.fill();
  }

  function drawRock(c) {
    c.fillStyle = '#8a857c';
    c.strokeStyle = '#544f47';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-16, 4);
    c.lineTo(-12, -10);
    c.lineTo(-2, -14);
    c.lineTo(10, -8);
    c.lineTo(16, 2);
    c.lineTo(8, 12);
    c.lineTo(-8, 12);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.15)';
    c.beginPath();
    c.moveTo(-8, -8);
    c.lineTo(2, -12);
    c.lineTo(6, -4);
    c.closePath();
    c.fill();
  }

  function drawSkull(c) {
    c.fillStyle = '#e8e4d1';
    c.strokeStyle = '#7a6e54';
    c.lineWidth = 2;
    // cranium
    c.beginPath();
    c.ellipse(0, -4, 16, 14, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    // jaw
    c.beginPath();
    c.ellipse(0, 10, 10, 6, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    // eye sockets
    c.fillStyle = '#1c1816';
    c.beginPath();
    c.arc(-6, -6, 3, 0, Math.PI * 2);
    c.arc(6, -6, 3, 0, Math.PI * 2);
    c.fill();
    // horns
    c.strokeStyle = '#a8946e';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-14, -10);
    c.quadraticCurveTo(-24, -16, -22, -22);
    c.moveTo(14, -10);
    c.quadraticCurveTo(24, -16, 22, -22);
    c.stroke();
  }

  function drawHouse(c) {
    c.fillStyle = '#d8b48a';
    c.strokeStyle = '#5b3a1d';
    c.lineWidth = 2;
    c.fillRect(-22, -10, 44, 28);
    c.strokeRect(-22, -10, 44, 28);
    // roof
    c.fillStyle = '#a83b2b';
    c.beginPath();
    c.moveTo(-26, -10);
    c.lineTo(0, -28);
    c.lineTo(26, -10);
    c.closePath();
    c.fill();
    c.stroke();
    // door
    c.fillStyle = '#5b3a1d';
    c.fillRect(-6, 2, 12, 16);
    // window
    c.fillStyle = '#7ec0e0';
    c.fillRect(8, -4, 10, 10);
    c.strokeRect(8, -4, 10, 10);
  }

  function drawMailbox(c) {
    c.fillStyle = '#5a5a5a';
    c.fillRect(-2, 0, 4, 18);
    c.fillStyle = '#3b6ab8';
    c.strokeStyle = '#1c3a6e';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-12, -2);
    c.lineTo(12, -2);
    c.lineTo(12, -12);
    c.quadraticCurveTo(0, -22, -12, -12);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#d83a3a';
    c.fillRect(10, -10, 3, 6);
  }

  function drawTrashcan(c) {
    c.fillStyle = '#3a3a3a';
    c.strokeStyle = '#1c1c1c';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(-12, -10, 24, 26, 3);
    c.fill();
    c.stroke();
    c.fillStyle = '#4a4a4a';
    c.beginPath();
    c.roundRect(-14, -14, 28, 6, 2);
    c.fill();
    c.stroke();
    // ridges
    c.strokeStyle = '#222';
    for (let i = -6; i <= 10; i += 5) {
      c.beginPath();
      c.moveTo(-10, i);
      c.lineTo(10, i);
      c.stroke();
    }
  }

  function drawLamppost(c) {
    c.fillStyle = '#2c2c2c';
    c.fillRect(-2, -10, 4, 28);
    c.fillStyle = '#1c1c1c';
    c.fillRect(-8, 16, 16, 4);
    c.fillStyle = '#ffd86b';
    c.strokeStyle = '#7a5400';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, -14, 7, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    // glow
    c.fillStyle = 'rgba(255, 216, 107, 0.25)';
    c.beginPath();
    c.arc(0, -14, 14, 0, Math.PI * 2);
    c.fill();
  }

  function drawFence(c) {
    c.fillStyle = '#e6e0c8';
    c.strokeStyle = '#7a6e54';
    c.lineWidth = 1;
    for (let i = -16; i <= 12; i += 8) {
      c.beginPath();
      c.moveTo(i, 12);
      c.lineTo(i, -6);
      c.lineTo(i + 3, -10);
      c.lineTo(i + 6, -6);
      c.lineTo(i + 6, 12);
      c.closePath();
      c.fill();
      c.stroke();
    }
    c.beginPath();
    c.moveTo(-18, -2);
    c.lineTo(20, -2);
    c.moveTo(-18, 6);
    c.lineTo(20, 6);
    c.stroke();
  }

  function drawCar(c) {
    c.fillStyle = '#c43a3a';
    c.strokeStyle = '#5b1a1a';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(-22, -10, 44, 20, 5);
    c.fill();
    c.stroke();
    c.fillStyle = '#b7d6ee';
    c.fillRect(-14, -8, 12, 8);
    c.fillRect(2, -8, 12, 8);
    c.strokeRect(-14, -8, 12, 8);
    c.strokeRect(2, -8, 12, 8);
    // wheels
    c.fillStyle = '#1c1c1c';
    c.beginPath();
    c.arc(-14, 10, 5, 0, Math.PI * 2);
    c.arc(14, 10, 5, 0, Math.PI * 2);
    c.fill();
  }

  function drawCone(c) {
    c.fillStyle = '#ff7a1f';
    c.strokeStyle = '#7a3a06';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, -18);
    c.lineTo(10, 12);
    c.lineTo(-10, 12);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#fff';
    c.fillRect(-8, -2, 16, 4);
    c.fillStyle = '#3a3a3a';
    c.fillRect(-13, 12, 26, 4);
  }

  function drawHydrant(c) {
    c.fillStyle = '#d83a3a';
    c.strokeStyle = '#7a1c1c';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(-7, -12, 14, 24, 4);
    c.fill();
    c.stroke();
    c.fillRect(-12, -2, 4, 6);
    c.fillRect(8, -2, 4, 6);
    c.strokeRect(-12, -2, 4, 6);
    c.strokeRect(8, -2, 4, 6);
    c.fillStyle = '#7a1c1c';
    c.beginPath();
    c.arc(0, -10, 4, 0, Math.PI * 2);
    c.fill();
  }

  function drawBillboard(c) {
    c.fillStyle = '#3a3a3a';
    c.fillRect(-2, 4, 4, 18);
    c.fillStyle = '#fce26a';
    c.strokeStyle = '#7a5400';
    c.lineWidth = 2;
    c.fillRect(-24, -16, 48, 22);
    c.strokeRect(-24, -16, 48, 22);
    c.fillStyle = '#1c1c1c';
    c.font = 'bold 10px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('ZEBRA', 0, -5);
  }

  function drawSatellite(c) {
    c.fillStyle = '#9ab5cf';
    c.strokeStyle = '#3a5a7a';
    c.lineWidth = 2;
    // panels
    c.fillRect(-26, -6, 14, 12);
    c.fillRect(12, -6, 14, 12);
    c.strokeRect(-26, -6, 14, 12);
    c.strokeRect(12, -6, 14, 12);
    // panel grid
    c.beginPath();
    for (let i = -22; i < 26; i += 4) {
      if (i < -12 || i > 12) {
        c.moveTo(i, -6);
        c.lineTo(i, 6);
      }
    }
    c.stroke();
    // body
    c.fillStyle = '#dcdcdc';
    c.fillRect(-10, -10, 20, 20);
    c.strokeRect(-10, -10, 20, 20);
    c.fillStyle = '#ff5a3c';
    c.beginPath();
    c.arc(0, 0, 4, 0, Math.PI * 2);
    c.fill();
  }

  function drawPanel(c) {
    c.fillStyle = '#3a5a8a';
    c.strokeStyle = '#1c2e4a';
    c.lineWidth = 2;
    c.fillRect(-18, -12, 36, 24);
    c.strokeRect(-18, -12, 36, 24);
    c.strokeStyle = '#7a9ed1';
    for (let i = -14; i <= 14; i += 7) {
      c.beginPath();
      c.moveTo(i, -12);
      c.lineTo(i, 12);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(-18, 0);
    c.lineTo(18, 0);
    c.stroke();
  }

  function drawAsteroid(c) {
    c.fillStyle = '#5a5048';
    c.strokeStyle = '#2c241c';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-14, -2);
    c.lineTo(-8, -14);
    c.lineTo(6, -14);
    c.lineTo(16, -4);
    c.lineTo(12, 10);
    c.lineTo(-4, 14);
    c.lineTo(-14, 8);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#7a6e54';
    c.beginPath();
    c.arc(-4, -4, 3, 0, Math.PI * 2);
    c.arc(6, 4, 2, 0, Math.PI * 2);
    c.fill();
  }

  function drawDrone(c) {
    c.fillStyle = '#cfcfcf';
    c.strokeStyle = '#3a3a3a';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, 10, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#ff3a5a';
    c.beginPath();
    c.arc(0, 0, 4, 0, Math.PI * 2);
    c.fill();
    // arms
    c.strokeStyle = '#3a3a3a';
    c.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      c.beginPath();
      c.moveTo(Math.cos(a) * 8, Math.sin(a) * 8);
      c.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
      c.stroke();
    }
    // propellers
    c.fillStyle = 'rgba(180, 220, 255, 0.5)';
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      c.beginPath();
      c.arc(Math.cos(a) * 16, Math.sin(a) * 16, 5, 0, Math.PI * 2);
      c.fill();
    }
  }

  // ---------- stage definitions ----------
  const STAGES = [
    {
      name: 'American Desert',
      target: 14,
      bgGradient: ['#f6c97a', '#e08a3a'],
      ground: (c) => {
        // sandy floor with subtle dunes
        const grd = c.createLinearGradient(0, 0, 0, ARENA_H);
        grd.addColorStop(0, '#f4cf7e');
        grd.addColorStop(1, '#c97e3a');
        c.fillStyle = grd;
        c.fillRect(0, 0, ARENA_W, ARENA_H);
        // dune shadows
        c.fillStyle = 'rgba(122, 70, 30, 0.15)';
        for (let i = 0; i < 18; i++) {
          const x = (i * 173) % ARENA_W;
          const y = ((i * 97) % ARENA_H);
          c.beginPath();
          c.ellipse(x, y, 220, 50, 0, 0, Math.PI * 2);
          c.fill();
        }
      },
      objectTypes: [
        { name: 'cactus', draw: drawCactus, radius: 26, points: 10, weight: 3 },
        { name: 'tumbleweed', draw: drawTumbleweed, radius: 22, points: 5, weight: 4 },
        { name: 'rock', draw: drawRock, radius: 18, points: 8, weight: 3 },
        { name: 'skull', draw: drawSkull, radius: 22, points: 15, weight: 1 },
      ],
      objectCount: 22,
    },
    {
      name: 'Small Town',
      target: 16,
      bgGradient: ['#a8d97a', '#5a9e3a'],
      ground: (c) => {
        // grass with roads
        const grd = c.createLinearGradient(0, 0, 0, ARENA_H);
        grd.addColorStop(0, '#9ad06a');
        grd.addColorStop(1, '#5a8a3a');
        c.fillStyle = grd;
        c.fillRect(0, 0, ARENA_W, ARENA_H);
        // grass tufts
        c.fillStyle = 'rgba(40, 80, 30, 0.25)';
        for (let i = 0; i < 200; i++) {
          const x = (i * 251) % ARENA_W;
          const y = (i * 137) % ARENA_H;
          c.fillRect(x, y, 3, 5);
        }
        // road network
        c.fillStyle = '#7a7a7a';
        c.fillRect(0, ARENA_H / 2 - 40, ARENA_W, 80);
        c.fillRect(ARENA_W / 2 - 40, 0, 80, ARENA_H);
        // road stripes
        c.fillStyle = '#fff8c8';
        for (let x = 20; x < ARENA_W; x += 60) {
          c.fillRect(x, ARENA_H / 2 - 3, 30, 6);
        }
        for (let y = 20; y < ARENA_H; y += 60) {
          c.fillRect(ARENA_W / 2 - 3, y, 6, 30);
        }
      },
      objectTypes: [
        { name: 'house', draw: drawHouse, radius: 30, points: 20, weight: 2 },
        { name: 'mailbox', draw: drawMailbox, radius: 16, points: 8, weight: 3 },
        { name: 'trashcan', draw: drawTrashcan, radius: 18, points: 10, weight: 3 },
        { name: 'lamppost', draw: drawLamppost, radius: 16, points: 6, weight: 3 },
        { name: 'fence', draw: drawFence, radius: 22, points: 5, weight: 2 },
      ],
      objectCount: 26,
    },
    {
      name: 'Metropolis',
      target: 18,
      bgGradient: ['#4a4a55', '#1c1c24'],
      ground: (c) => {
        // dark asphalt with grid pattern
        c.fillStyle = '#3a3a45';
        c.fillRect(0, 0, ARENA_W, ARENA_H);
        // sidewalks grid
        c.fillStyle = '#6a6a78';
        for (let x = 0; x < ARENA_W; x += 240) {
          c.fillRect(x, 0, 18, ARENA_H);
        }
        for (let y = 0; y < ARENA_H; y += 240) {
          c.fillRect(0, y, ARENA_W, 18);
        }
        // road markings
        c.fillStyle = '#fff5a8';
        for (let y = 100; y < ARENA_H; y += 240) {
          for (let x = 40; x < ARENA_W; x += 60) {
            c.fillRect(x, y, 30, 4);
          }
        }
        // building footprints in shadow
        c.fillStyle = 'rgba(0, 0, 0, 0.35)';
        for (let i = 0; i < 24; i++) {
          const x = 40 + (i % 8) * 290 + 30;
          const y = 40 + Math.floor(i / 8) * 480 + 60;
          c.fillRect(x, y, 140, 120);
        }
      },
      objectTypes: [
        { name: 'car', draw: drawCar, radius: 26, points: 18, weight: 3 },
        { name: 'cone', draw: drawCone, radius: 14, points: 4, weight: 4 },
        { name: 'hydrant', draw: drawHydrant, radius: 14, points: 7, weight: 3 },
        { name: 'billboard', draw: drawBillboard, radius: 28, points: 22, weight: 2 },
        { name: 'trashcan', draw: drawTrashcan, radius: 18, points: 10, weight: 3 },
      ],
      objectCount: 30,
    },
    {
      name: 'Space Station',
      target: 18,
      bgGradient: ['#0c0420', '#03010a'],
      ground: (c) => {
        c.fillStyle = '#06051a';
        c.fillRect(0, 0, ARENA_W, ARENA_H);
        // stars
        for (let i = 0; i < 600; i++) {
          const x = (i * 1531) % ARENA_W;
          const y = (i * 977) % ARENA_H;
          const s = (i % 4 === 0) ? 2 : 1;
          const a = ((i * 31) % 100) / 100 * 0.7 + 0.3;
          c.fillStyle = `rgba(255, 255, 255, ${a})`;
          c.fillRect(x, y, s, s);
        }
        // distant nebulae
        const neb1 = c.createRadialGradient(ARENA_W * 0.3, ARENA_H * 0.4, 0, ARENA_W * 0.3, ARENA_H * 0.4, 500);
        neb1.addColorStop(0, 'rgba(120, 60, 200, 0.35)');
        neb1.addColorStop(1, 'rgba(120, 60, 200, 0)');
        c.fillStyle = neb1;
        c.fillRect(0, 0, ARENA_W, ARENA_H);
        const neb2 = c.createRadialGradient(ARENA_W * 0.75, ARENA_H * 0.65, 0, ARENA_W * 0.75, ARENA_H * 0.65, 600);
        neb2.addColorStop(0, 'rgba(60, 180, 220, 0.28)');
        neb2.addColorStop(1, 'rgba(60, 180, 220, 0)');
        c.fillStyle = neb2;
        c.fillRect(0, 0, ARENA_W, ARENA_H);
        // station floor grid
        c.strokeStyle = 'rgba(120, 180, 255, 0.18)';
        c.lineWidth = 1;
        for (let x = 0; x < ARENA_W; x += 80) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ARENA_H);
          c.stroke();
        }
        for (let y = 0; y < ARENA_H; y += 80) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(ARENA_W, y);
          c.stroke();
        }
      },
      objectTypes: [
        { name: 'satellite', draw: drawSatellite, radius: 28, points: 25, weight: 2 },
        { name: 'panel', draw: drawPanel, radius: 22, points: 12, weight: 3 },
        { name: 'asteroid', draw: drawAsteroid, radius: 18, points: 8, weight: 4 },
        { name: 'drone', draw: drawDrone, radius: 18, points: 15, weight: 3 },
      ],
      objectCount: 28,
    },
  ];

  // ---------- pre-render stage backgrounds to offscreen canvases ----------
  const stageBackgrounds = STAGES.map(stage => {
    const off = document.createElement('canvas');
    off.width = ARENA_W;
    off.height = ARENA_H;
    const octx = off.getContext('2d');
    stage.ground(octx);
    return off;
  });

  // ---------- entity spawn ----------
  function pickWeighted(types) {
    let total = 0;
    for (const t of types) total += t.weight;
    let r = Math.random() * total;
    for (const t of types) {
      r -= t.weight;
      if (r <= 0) return t;
    }
    return types[0];
  }

  function spawnObjects(stage) {
    const list = [];
    const margin = 60;
    let attempts = 0;
    while (list.length < stage.objectCount && attempts < 600) {
      attempts++;
      const type = pickWeighted(stage.objectTypes);
      const x = rand(margin, ARENA_W - margin);
      const y = rand(margin, ARENA_H - margin);
      // avoid spawning too close to arena center (player start)
      if (dist2(x, y, ARENA_W / 2, ARENA_H / 2) < 180 * 180) continue;
      // avoid heavy overlap with existing
      let overlap = false;
      for (const o of list) {
        const min = type.radius + o.type.radius + 6;
        if (dist2(x, y, o.x, o.y) < min * min) {
          overlap = true;
          break;
        }
      }
      if (overlap) continue;
      list.push({
        type,
        x, y,
        rot: rand(-0.2, 0.2),
        alive: true,
        // absorption animation state
        absorbing: false,
        absorbT: 0,
      });
    }
    return list;
  }

  // ---------- combo tuning ----------
  const COMBO_WINDOW = 1.5; // seconds of grace between absorbs
  const COMBO_MAX = 8;

  // ---------- game state ----------
  const game = {
    state: 'menu', // 'menu' | 'playing' | 'stageClear' | 'won'
    stageIndex: 0,
    score: 0,
    absorbed: 0,
    target: 0,
    objects: [],
    particles: [],
    floaters: [], // floating score popups
    combo: { count: 0, timer: 0, pulse: 0 },
    player: {
      x: ARENA_W / 2,
      y: ARENA_H / 2,
      vx: 0,
      vy: 0,
      angle: 0,
      spinSpeed: 0,
      spinning: false,
      energy: 1, // 0..1
      radius: 38,
    },
    camera: { x: 0, y: 0 },
  };

  function startStage(idx) {
    game.stageIndex = idx;
    const stage = STAGES[idx];
    game.objects = spawnObjects(stage);
    game.absorbed = 0;
    game.target = stage.target;
    game.particles = [];
    game.floaters = [];
    game.combo.count = 0;
    game.combo.timer = 0;
    game.combo.pulse = 0;
    game.player.x = ARENA_W / 2;
    game.player.y = ARENA_H / 2;
    game.player.vx = 0;
    game.player.vy = 0;
    game.player.angle = 0;
    game.player.spinSpeed = 0;
    game.player.spinning = false;
    game.player.energy = 1;
    game.state = 'playing';
    document.getElementById('stage-name').textContent = stage.name;
    document.getElementById('target').textContent = String(game.target);
    document.getElementById('absorbed').textContent = '0';
    document.getElementById('score').textContent = String(game.score);
    updateEnergyBar();
    updateComboHud();
  }

  function updateComboHud() {
    const el = document.getElementById('combo');
    const box = document.getElementById('combo-block');
    if (game.combo.count >= 2) {
      el.textContent = '×' + game.combo.count;
      box.classList.add('active');
      // pulse + tint by intensity
      const t = clamp(game.combo.count / COMBO_MAX, 0, 1);
      const hue = 50 - t * 30; // yellow → orange → red
      box.style.setProperty('--combo-hue', String(hue));
      box.style.transform = `scale(${1 + game.combo.pulse * 0.25})`;
    } else {
      el.textContent = '×1';
      box.classList.remove('active');
      box.style.transform = '';
    }
    // timer bar
    const fill = document.getElementById('combo-timer');
    if (fill) {
      const r = game.combo.timer > 0 ? clamp(game.combo.timer / COMBO_WINDOW, 0, 1) : 0;
      fill.style.width = (r * 100).toFixed(1) + '%';
    }
  }

  function updateEnergyBar() {
    const e = game.player.energy;
    const bar = document.getElementById('energy-bar');
    const status = document.getElementById('energy-status');
    document.getElementById('energy-fill').style.width = (e * 100).toFixed(1) + '%';
    // locked: can't START a spin. Active spin can drain past the gate without re-locking.
    const locked = !game.player.spinning && e < SPIN_START_THRESHOLD;
    bar.classList.toggle('locked', locked);
    if (status) {
      if (locked) {
        status.textContent = 'RECHARGING';
        status.className = 'status-locked';
      } else if (game.player.spinning) {
        status.textContent = 'SPINNING';
        status.className = 'status-spinning';
      } else {
        status.textContent = 'READY';
        status.className = 'status-ready';
      }
    }
  }

  function spawnFloater(x, y, value, mult) {
    game.floaters.push({
      x, y,
      vy: -60,
      life: 0.9,
      maxLife: 0.9,
      text: '+' + value,
      mult,
    });
  }

  function spawnAbsorbParticles(x, y, color) {
    for (let i = 0; i < 14; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(40, 160);
      game.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: rand(0.3, 0.6),
        maxLife: 0.6,
        color,
        size: rand(2, 4),
      });
    }
  }

  // ---------- input handling per frame ----------
  const SPIN_START_THRESHOLD = 0.25; // need at least 25% energy to *start* a spin
  const SPIN_STOP_THRESHOLD = 0.02; // an active spin runs out at 2%

  function readInput(dt) {
    const p = game.player;
    // decide spin state first — steering is gated by it
    const spaceHeld = !!keys['Space'];
    if (p.spinning) {
      // already spinning: keep going until energy bottoms out
      p.spinning = spaceHeld && p.energy > SPIN_STOP_THRESHOLD;
    } else {
      // not spinning: can only re-engage if energy has recovered above the gate
      p.spinning = spaceHeld && p.energy >= SPIN_START_THRESHOLD;
    }

    // partial control: arrows only thrust the zebra while it's spinning
    if (!p.spinning) return;

    const accel = 760; // px/s^2 — sustained spin keeps building speed
    let ax = 0, ay = 0;
    if (keys['ArrowLeft'] || keys['KeyA']) ax -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) ax += 1;
    if (keys['ArrowUp'] || keys['KeyW']) ay -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) ay += 1;
    const mag = Math.hypot(ax, ay);
    if (mag > 0) {
      ax /= mag;
      ay /= mag;
    }
    p.vx += ax * accel * dt;
    p.vy += ay * accel * dt;
  }

  // ---------- update ----------
  function updatePlayer(dt) {
    const p = game.player;
    // light drag while spinning (so thrust keeps building speed), heavier drag while
    // coasting (so you slow down and drift to a stop when you let go of SPACE)
    const dragPerFrame = p.spinning ? 0.992 : 0.965;
    p.vx *= Math.pow(dragPerFrame, dt * 60);
    p.vy *= Math.pow(dragPerFrame, dt * 60);

    // generous cap while spinning — sustained thrust keeps accelerating until here
    const sp = Math.hypot(p.vx, p.vy);
    const max = 620;
    if (sp > max) {
      p.vx = (p.vx / sp) * max;
      p.vy = (p.vy / sp) * max;
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // bounce off arena edges
    const r = p.radius;
    if (p.x < r) { p.x = r; p.vx *= -0.6; }
    if (p.x > ARENA_W - r) { p.x = ARENA_W - r; p.vx *= -0.6; }
    if (p.y < r) { p.y = r; p.vy *= -0.6; }
    if (p.y > ARENA_H - r) { p.y = ARENA_H - r; p.vy *= -0.6; }

    // spin angle + energy
    if (p.spinning) {
      // accelerate spin
      p.spinSpeed = Math.min(p.spinSpeed + dt * 28, 32);
      p.energy = Math.max(0, p.energy - dt * 0.22);
    } else {
      p.spinSpeed *= Math.pow(0.92, dt * 60);
      if (p.spinSpeed < 0.02) p.spinSpeed = 0;
      p.energy = Math.min(1, p.energy + dt * 0.42);
    }
    p.angle += p.spinSpeed * dt;
    updateEnergyBar();
  }

  function updateObjects(dt) {
    const p = game.player;
    for (const o of game.objects) {
      if (!o.alive) continue;
      if (o.absorbing) {
        // animate toward player and shrink
        o.absorbT += dt;
        const t = clamp(o.absorbT / 0.25, 0, 1);
        // ease
        const e = 1 - (1 - t) * (1 - t);
        o.x = o.x + (p.x - o.x) * (e * 0.8);
        o.y = o.y + (p.y - o.y) * (e * 0.8);
        o.rot += dt * 12;
        if (t >= 1) {
          o.alive = false;
        }
        continue;
      }
      // check absorption — only when spinning fast enough
      if (p.spinning && p.spinSpeed > 3) {
        const r = p.radius * 0.75 + o.type.radius * 0.8;
        if (dist2(o.x, o.y, p.x, p.y) < r * r) {
          o.absorbing = true;
          o.absorbT = 0;
          game.absorbed++;
          // combo: extend if within window, otherwise restart
          if (game.combo.timer > 0) {
            game.combo.count = Math.min(game.combo.count + 1, COMBO_MAX);
          } else {
            game.combo.count = 1;
          }
          game.combo.timer = COMBO_WINDOW;
          game.combo.pulse = 1;
          const mult = game.combo.count;
          const gained = o.type.points * mult;
          game.score += gained;
          spawnFloater(o.x, o.y, gained, mult);
          document.getElementById('absorbed').textContent = String(game.absorbed);
          document.getElementById('score').textContent = String(game.score);
          spawnAbsorbParticles(o.x, o.y, mult >= 4 ? '#ff7a3c' : '#ffd86b');
          updateComboHud();
          // tiny growth + speed nudge
          p.radius = Math.min(p.radius + 0.15, 60);
        }
      }
    }
    // combo timer decay
    if (game.combo.timer > 0) {
      game.combo.timer -= dt;
      if (game.combo.timer <= 0) {
        game.combo.timer = 0;
        game.combo.count = 0;
        updateComboHud();
      }
    }
    if (game.combo.pulse > 0) {
      game.combo.pulse = Math.max(0, game.combo.pulse - dt * 4);
      updateComboHud();
    }
    // prune dead objects occasionally
    // (we keep them in array but skip rendering; harmless and avoids index churn)
    if (game.absorbed >= game.target && game.state === 'playing') {
      game.state = 'stageClear';
      onStageClear();
    }
  }

  function updateParticles(dt) {
    for (const p of game.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.92;
      p.vy *= 0.92;
    }
    game.particles = game.particles.filter(p => p.life > 0);
    for (const f of game.floaters) {
      f.life -= dt;
      f.y += f.vy * dt;
      f.vy *= 0.96;
    }
    game.floaters = game.floaters.filter(f => f.life > 0);
  }

  function updateCamera() {
    const p = game.player;
    // smooth follow
    const tx = clamp(p.x - W / 2, 0, ARENA_W - W);
    const ty = clamp(p.y - H / 2, 0, ARENA_H - H);
    game.camera.x += (tx - game.camera.x) * 0.12;
    game.camera.y += (ty - game.camera.y) * 0.12;
  }

  // ---------- rendering ----------
  function render() {
    // clear (mostly redundant — background covers everything — but safe)
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);

    // draw arena background (offscreen canvas blit, panned by camera)
    const bg = stageBackgrounds[game.stageIndex];
    ctx.drawImage(bg, -game.camera.x, -game.camera.y);

    // draw objects
    for (const o of game.objects) {
      if (!o.alive) continue;
      const sx = o.x - game.camera.x;
      const sy = o.y - game.camera.y;
      // cull
      if (sx < -60 || sx > W + 60 || sy < -60 || sy > H + 60) continue;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(o.rot);
      if (o.absorbing) {
        const t = clamp(o.absorbT / 0.25, 0, 1);
        const s = 1 - t;
        ctx.scale(s, s);
        ctx.globalAlpha = 1 - t * 0.5;
      }
      // soft shadow
      ctx.save();
      ctx.translate(2, 4);
      ctx.globalAlpha *= 0.25;
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(0, 0, o.type.radius * 0.9, o.type.radius * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      o.type.draw(ctx);
      ctx.restore();
    }

    // draw player
    const p = game.player;
    ctx.save();
    ctx.translate(p.x - game.camera.x, p.y - game.camera.y);
    // shadow
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(0, p.radius * 0.5, p.radius * 0.9, p.radius * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // spin aura
    if (p.spinSpeed > 1) {
      const intensity = clamp(p.spinSpeed / 30, 0, 1);
      const grd = ctx.createRadialGradient(0, 0, p.radius * 0.4, 0, 0, p.radius * 2);
      grd.addColorStop(0, `rgba(255, 220, 120, ${0.35 * intensity})`);
      grd.addColorStop(1, 'rgba(255, 220, 120, 0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 2, 0, Math.PI * 2);
      ctx.fill();

      // motion streaks
      ctx.strokeStyle = `rgba(255, 230, 150, ${0.4 * intensity})`;
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = (p.angle * 0.3) + i * (Math.PI * 2 / 6);
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 1.1, a, a + 0.4);
        ctx.stroke();
      }
    }

    ctx.rotate(p.angle);
    const img = p.spinning || p.spinSpeed > 1 ? spinImg : happyImg;
    const size = p.radius * 2.2;
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -size / 2, -size / 2, size, size);
    } else {
      // fallback if image isn't loaded yet
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // particles
    for (const part of game.particles) {
      const a = clamp(part.life / part.maxLife, 0, 1);
      ctx.fillStyle = part.color;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(part.x - game.camera.x, part.y - game.camera.y, part.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // floating score popups
    for (const f of game.floaters) {
      const a = clamp(f.life / f.maxLife, 0, 1);
      const t = 1 - a;
      const size = 16 + Math.min(f.mult, 8) * 2 + t * 4;
      const hue = 50 - Math.min(f.mult, 8) * 4;
      ctx.globalAlpha = a;
      ctx.font = `bold ${Math.round(size)}px "Helvetica Neue", Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const sx = f.x - game.camera.x;
      const sy = f.y - game.camera.y;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.strokeText(f.text, sx, sy);
      ctx.fillStyle = `hsl(${hue}, 95%, 60%)`;
      ctx.fillText(f.text, sx, sy);
      if (f.mult >= 2) {
        ctx.font = `bold ${Math.round(size * 0.55)}px "Helvetica Neue", Arial, sans-serif`;
        ctx.strokeText('×' + f.mult, sx, sy + size * 0.7);
        ctx.fillText('×' + f.mult, sx, sy + size * 0.7);
      }
    }
    ctx.globalAlpha = 1;

    // arena edge tint
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(
      -game.camera.x,
      -game.camera.y,
      ARENA_W,
      ARENA_H
    );
  }

  // ---------- stage transitions ----------
  function onStageClear() {
    const isLast = game.stageIndex >= STAGES.length - 1;
    if (isLast) {
      // game won
      setTimeout(() => {
        document.getElementById('final-score').textContent = String(game.score);
        showOverlay('game-won');
        game.state = 'won';
      }, 600);
    } else {
      const next = STAGES[game.stageIndex + 1];
      document.getElementById('stage-clear-title').textContent = `Stage ${game.stageIndex + 1} clear!`;
      document.getElementById('stage-clear-text').textContent = `Next up: ${next.name}`;
      setTimeout(() => showOverlay('stage-clear'), 600);
    }
  }

  function showOverlay(id) {
    document.querySelectorAll('.overlay').forEach(o => o.classList.remove('visible'));
    document.getElementById(id).classList.add('visible');
  }
  function hideOverlays() {
    document.querySelectorAll('.overlay').forEach(o => o.classList.remove('visible'));
  }

  // ---------- buttons ----------
  document.getElementById('start-button').addEventListener('click', () => {
    game.score = 0;
    hideOverlays();
    startStage(0);
  });
  document.getElementById('next-button').addEventListener('click', () => {
    hideOverlays();
    startStage(game.stageIndex + 1);
  });
  document.getElementById('restart-button').addEventListener('click', () => {
    game.score = 0;
    game.player.radius = 38;
    hideOverlays();
    startStage(0);
  });

  // ---------- main loop ----------
  let lastT = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    if (game.state === 'playing') {
      readInput(dt);
      updatePlayer(dt);
      updateObjects(dt);
      updateParticles(dt);
      updateCamera();
    } else {
      // still animate particles & player drift gently while overlays are visible
      updateParticles(dt);
    }

    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
