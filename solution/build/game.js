"use strict";
var Dial;
(function (Dial) {
    Dial.workshopHit = '';
    Dial.cells = 'ABCDEFGHI';
    Dial.levels = [
        { start: '492317856', hints: '竖', name: '初潮' },
        { start: '136857492', hints: '横竖', name: '月湾' },
        { start: '916837452', hints: '竖横竖', name: '远航' }
    ];
    function initial(level = 1) {
        return { level, board: Dial.levels[level - 1].start, steps: 0, selected: '', phase: 'play' };
    }
    Dial.initial = initial;
    function rows(board) {
        return [0, 3, 6].map(i => +board[i] + +board[i + 1] + +board[i + 2]);
    }
    Dial.rows = rows;
    function columns(board) {
        return [0, 1, 2].map(i => +board[i] + +board[i + 3] + +board[i + 6]);
    }
    Dial.columns = columns;
    Dial.hint = (state) => Dial.levels[state.level - 1].hints[state.steps] || '';
    Dial.formatted = (board) => board.slice(0, 3) + '/' + board.slice(3, 6) + '/' + board.slice(6);
    Dial.status = { play: '解密中', paused: '已暂停', clear: '本关通过', fail: '步数用尽', win: '三关全胜' };
})(Dial || (Dial = {}));
var Dial;
(function (Dial) {
    function update(state, key) {
        if (key === 'R')
            return Dial.initial(state.level);
        if (key === 'Escape') {
            if (state.phase === 'paused')
                return { ...state, phase: 'play' };
            if (state.phase === 'play')
                return { ...state, phase: 'paused' };
        }
        if (key === 'Enter' && state.phase === 'clear')
            return Dial.initial(state.level + 1);
        if (state.phase !== 'play' || !/^[A-I]$/.test(key))
            return state;
        if (!state.selected)
            return { ...state, selected: key };
        const i = Dial.cells.indexOf(state.selected), j = Dial.cells.indexOf(key);
        const dx = Math.abs(i % 3 - j % 3), dy = Math.abs(Math.floor(i / 3) - Math.floor(j / 3));
        const legal = Dial.hint(state) === '横' ? dx === 1 && dy === 0 : dx === 0 && dy === 1;
        if (!legal)
            return { ...state, selected: '' };
        const a = state.board.split('');
        [a[i], a[j]] = [a[j], a[i]];
        const board = a.join(''), steps = state.steps + 1;
        const solved = Dial.rows(board).every(sum => sum === 15);
        const phase = solved ? (state.level === Dial.levels.length ? 'win' : 'clear')
            : steps === Dial.levels[state.level - 1].hints.length ? 'fail' : 'play';
        return { ...state, board, steps, selected: '', phase };
    }
    Dial.update = update;
})(Dial || (Dial = {}));
var Dial;
(function (Dial) {
    Dial.canvas = document.querySelector('#dial');
    Dial.scale = Math.min(2, Math.max(1, window.devicePixelRatio));
    Dial.canvas.width = 1280 * Dial.scale;
    Dial.canvas.height = 800 * Dial.scale;
    Dial.g = Dial.canvas.getContext('2d');
    Dial.g.scale(Dial.scale, Dial.scale);
    Dial.PI = Math.PI, Dial.tau = 2 * Dial.PI;
    Dial.gold = '#edc783', Dial.bright = '#fff0c4', Dial.ink = '#102e36', Dial.aqua = '#76f4d9', Dial.red = '#ff9673';
    Dial.serif = '"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif';
    Dial.sans = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    function grad(x, y, X, Y, ...colors) {
        const a = Dial.g.createLinearGradient(x, y, X, Y);
        colors.forEach((v, i) => a.addColorStop(i / (colors.length - 1), v));
        return a;
    }
    Dial.grad = grad;
    function halo(x, y, r, color) {
        const a = Dial.g.createRadialGradient(x, y, 0, x, y, r);
        a.addColorStop(0, color);
        a.addColorStop(1, 'transparent');
        Dial.g.fillStyle = a;
        Dial.g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    Dial.halo = halo;
    function finish(fill, stroke, w = 1, p) {
        if (fill) {
            Dial.g.fillStyle = fill;
            p ? Dial.g.fill(p) : Dial.g.fill();
        }
        if (stroke) {
            Dial.g.strokeStyle = stroke;
            Dial.g.lineWidth = w;
            p ? Dial.g.stroke(p) : Dial.g.stroke();
        }
    }
    function path(d, f, s, w = 1) { finish(f, s, w, new Path2D(d)); }
    Dial.path = path;
    function box(x, y, w, h, r, f, s, b = 1) {
        Dial.g.beginPath();
        Dial.g.roundRect(x, y, w, h, r);
        finish(f, s, b);
    }
    Dial.box = box;
    function circle(x, y, r, f, s, w = 1) {
        Dial.g.beginPath();
        Dial.g.arc(x, y, r, 0, Dial.tau);
        finish(f, s, w);
    }
    Dial.circle = circle;
    function line(x, y, X, Y, col, w = 1) {
        Dial.g.beginPath();
        Dial.g.moveTo(x, y);
        Dial.g.lineTo(X, Y);
        finish(undefined, col, w);
    }
    Dial.line = line;
    function label(t, x, y, z, col = Dial.bright, font = Dial.sans, weight = 600, align = 'center') {
        Dial.g.fillStyle = col;
        Dial.g.font = weight + ' ' + z + 'px ' + font;
        Dial.g.textAlign = align;
        Dial.g.textBaseline = 'middle';
        Dial.g.fillText(t, x, y);
    }
    Dial.label = label;
    function star(x, y, r, col) {
        Dial.g.save();
        Dial.g.translate(x, y);
        Dial.g.scale(r / 10, r / 10);
        path('M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12', col);
        Dial.g.restore();
    }
    Dial.star = star;
    function brass(y, h) {
        return grad(0, y, 0, y + h, '#ffedb3', '#b88648', '#875031', '#f7d591', '#794023', '#e3b773', '#895535');
    }
    Dial.brass = brass;
    function random(seed) {
        return () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; };
    }
    Dial.random = random;
    function rivet(x, y, r = 7) {
        Dial.g.save();
        Dial.g.translate(x, y);
        circle(0, 1, r + 2, '#061417', '#bb8c52');
        circle(0, 0, r, grad(-r, -r, r, r, '#fffadb', '#e0ad65', '#683920', '#f9d489'));
        Dial.g.rotate(x * y % 13);
        line(-r * .68, 1, r * .68, 1, '#f6e7b192', 1.4);
        line(-r * .68, 0, r * .68, 0, '#472915', 1.7);
        Dial.g.restore();
    }
    Dial.rivet = rivet;
    function makeLayer(w, h, draw) {
        const layer = document.createElement('canvas'), outer = Dial.g;
        layer.width = w * Dial.scale;
        layer.height = h * Dial.scale;
        Dial.g = layer.getContext('2d');
        Dial.g.scale(Dial.scale, Dial.scale);
        draw();
        Dial.g = outer;
        return layer;
    }
    Dial.makeLayer = makeLayer;
    function compass(x, y, r) {
        Dial.g.save();
        Dial.g.translate(x, y);
        for (const v of [.36, .47, .65, .9, .97, 1])
            circle(0, 0, r * v, undefined, '#8cb99b', 1);
        for (let i = 0; i < 120; i++) {
            Dial.g.rotate(Dial.tau / 120);
            line(0, -r, 0, -r * (i % 5 === 0 ? .91 : .96), '#a8c1a2', 1.2);
        }
        for (let i = 0; i < 16; i++) {
            Dial.g.rotate(Dial.tau / 16);
            line(0, 0, 0, -1800, '#9abb98', .75);
            const l = i % 4 === 3 ? 1.23 : i % 2 === 1 ? .86 : .55;
            path('M0 0 L-9 -22 L0 ' + (-r * l) + 'Z', '#7ea19a');
            path('M0 0 L9 -22 L0 ' + (-r * l) + 'Z', undefined, '#94ae9b', 1);
        }
        Dial.g.restore();
    }
    // Copperplate map with procedural shoals and a rhumb grid.
    function paper() {
        const rand = random(15370);
        box(0, 0, 1280, 800, 0, grad(0, 0, 850, 850, '#08232d', '#0c3642', '#041821'));
        halo(316, 245, 440, '#156777ab');
        Dial.g.save();
        Dial.g.globalAlpha = .082;
        for (let i = -10; i < 32; i++) {
            line(i * 54, 0, i * 54 - 200, 800, '#92d8d5');
            line(0, i * 54, 1280, i * 54 + 320, '#92d8d5');
        }
        Dial.g.globalAlpha = .18;
        compass(43, 615, 139);
        compass(1213, 107, 176);
        for (const [x, y, r] of [[-65, 33, 180], [1300, 654, 148], [478, 842, 107], [723, -70, 130]]) {
            Dial.g.save();
            Dial.g.translate(x, y);
            Dial.g.rotate(rand() * 3);
            for (let j = 0; j < 5; j++) {
                Dial.g.beginPath();
                for (let k = 0; k <= 700; k++) {
                    const a = k * Dial.tau / 700;
                    const len = r * (1 + Math.cos(4 * a) * .15 + Math.sin(7 * a) * .09 + Math.sin(23 * a) * .036 + Math.sin(55 * a) * .014) + rand() * 3 + j * 6;
                    Dial.g.lineTo(Math.cos(a) * len * 1.32, Math.sin(a) * len);
                }
                finish(j === 0 ? '#4d8880' : undefined, '#b3c89d', j === 0 ? 2 : 1);
            }
            Dial.g.restore();
        }
        Dial.g.restore();
        for (let i = 0; i < 65000; i++) {
            Dial.g.fillStyle = rand() < .5 ? '#fff8cf0c' : '#00000012';
            Dial.g.fillRect(rand() * 1280, rand() * 800, 1.2, 1.4);
        }
        for (let i = 0; i < 86; i++) {
            const x = rand() * 1280, y = rand() * 800;
            if (x > 109 && x < 510 && y > 52 && y < 680)
                continue;
            star(x, y, 1 + rand() * 3.7, '#f2e7b263');
        }
        box(20, 20, 1240, 760, 13, undefined, '#b994586e', 1.4);
        box(25, 25, 1230, 750, 10, undefined, '#daba7f49');
        for (const a of [1, -1])
            for (const b of [1, -1]) {
                Dial.g.save();
                Dial.g.translate(a > 0 ? 20 : 1260, b > 0 ? 20 : 780);
                Dial.g.scale(a, b);
                path('M0 94 Q0 63 13 54 Q34 37 40 40 Q37 34 54 13 Q63 0 94 0 M6 61 Q8 36 30 30 Q36 8 61 6', undefined, '#d6a861', 1.4);
                star(17, 17, 8, Dial.gold);
                circle(42, 42, 3, Dial.gold);
                Dial.g.restore();
            }
    }
    function porthole() {
        Dial.g.save();
        Dial.g.translate(303, 262);
        Dial.g.shadowBlur = 27;
        Dial.g.shadowColor = '#000b';
        Dial.g.shadowOffsetY = 9;
        circle(0, 0, 139, '#02111b');
        Dial.g.shadowBlur = 0;
        Dial.g.shadowOffsetY = 0;
        circle(0, 0, 137, brass(-137, 274), '#ffe8b3', 1.2);
        circle(0, 0, 131, '#12363d', '#522c1a', 2);
        for (let i = 0; i < 120; i++) {
            Dial.g.rotate(Dial.tau / 120);
            line(0, -130, 0, i % 5 === 0 ? -121 : -126, i % 5 === 0 ? '#ffd99c' : '#a08250', i % 5 === 0 ? 2 : 1);
        }
        circle(0, 0, 120, brass(-120, 240), '#ffe0a2', 1.2);
        circle(0, 0, 115, '#0c1928');
        for (let i = 0; i < 8; i++) {
            const a = (i + .5) * Dial.PI / 4;
            rivet(Math.cos(a) * 129, Math.sin(a) * 129, 4);
        }
        Dial.g.restore();
    }
    // The illuminated headland is drawn in local coordinates, behind the bezel.
    function coast(t, level, beacon) {
        Dial.g.save();
        Dial.g.translate(303, 262);
        circle(0, 0, 113, '#132d4c');
        Dial.g.clip();
        const dawn = beacon || level === 3;
        box(-114, -114, 228, 151, 0, grad(0, -114, 0, 40, '#071733', level === 2 ? '#323966' : '#106481', dawn ? '#ffc07b' : '#69c9c2'));
        const rand = random(1150);
        for (let i = 0; i < 42; i++) {
            const x = rand() * 210 - 105, y = rand() * 114 - 108;
            star(x, y, 1.1 + rand() * 1.9 + Math.sin(t * .04 + i) * .86, '#fff2c7');
        }
        halo(-49, -48, 46, '#ffe8a269');
        path('M-35 -37 A19 19 0 1 1 -52 -67 A19 19 0 0 0 -35 -37', '#fff2c5');
        path('M-117 15 Q-91 15 -87 9 Q-75 9 -71 5 Q-67 1 -60 3 Q-55 -7 -40 -6 Q-36 1 -25 0 Q-12 6 -3 6L7 9L-116 21Z', '#b4ece040');
        path('M50 -12 Q80 -20 86 -24 Q90 -29 100 -28 L116 -34 V-14Z', '#fff2cb52');
        path('M-120 43L-119 23L-105 21L-95 16L-92 16L-81 27L-68 24L-57 29L-41 27L-20 37L80 27L95 16L107 15L121 6V42Z', '#205168');
        path('M-120 41L-112 30L-95 27L-86 32L-77 30L-68 33L-58 34L-40 40Z', '#173e55');
        box(-120, 38, 240, 80, 0, grad(0, 40, 0, 113, '#2d999c', '#105173', '#051a35'));
        for (let i = 0; i < 118; i++) {
            const y = 41 + rand() * 67, x = rand() * 230 - 115;
            line(x + 4 * Math.cos(t * .033 + y), y, x + rand() * 18, y, Math.abs(x + 50) < 16 + rand() * 14 ? '#ffefaeaf' : '#97f8e358', rand() * 1.5);
        }
        for (let i = 0; i < 3; i++) {
            Dial.g.save();
            Dial.g.translate(-75 + i * 16, 1 - i * 9 + 5 * Math.cos(i * 4 + t * .014));
            Dial.g.scale(1 - i * .12, .85 + Math.sin(t * .085 + i) * .3);
            path('M-7 -2 Q-1 -2 0 1Q2 -4 7 -4', undefined, '#072a3b', 1.7);
            Dial.g.restore();
        }
        // Sweep the lantern across the bay.
        Dial.g.save();
        Dial.g.translate(22, -42);
        Dial.g.rotate(-.09 + .19 * Math.sin(t * .016));
        path('M0 0L-155 -35V36Z', grad(0, 0, -155, 0, '#fff2a8ef', '#ffe18d69', '#ffeb9005'));
        path('M0 0L130 -23V23Z', grad(0, 0, 125, 0, '#fff0abb9', '#f6cc8030', '#ffd67c00'));
        Dial.g.restore();
        path('M-28 62L-14 51L-11 43L0 42L5 30L26 28L39 20L76 24L78 30L94 35L111 44L128 69Z', '#142d3b');
        path('M-16 54L4 33L48 23L65 24L27 38L14 38L7 48Z', '#457671');
        path('M1 56L20 42L36 39L19 51L11 52Z M61 58L53 41L56 36L77 51L74 45L96 52L103 59Z', '#071c31');
        path('M42 29V12H66V31Z', '#f0c88c', '#152338', 2);
        path('M36 14L47 2H61L71 14Z', '#be5130', '#322131', 2);
        box(51, 18, 6, 9, 0, '#783728');
        box(52, 19, 4, 6, 0, '#ffeb8f');
        path('M5 34L13 -31H31L39 34Z', '#ffe5b2', '#193446', 2);
        path('M10 -12L33 -19L35 -6L8 2Z M7 16L36 6L37 19L5 30Z', '#d5533b');
        path('M23 -31H31L39 34H29Z', '#311d2890');
        box(16, 22, 8, 12, 3, '#1d3240');
        box(18, -6, 4, 8, 1, '#263340');
        box(18, -23, 4, 6, 1, '#263340');
        box(12, -51, 20, 18, 1, '#ffdc6b', '#1c2a35', 2);
        path('M6 -51L22 -64L38 -51Z', '#aa3d2a', '#1b2a3a', 2);
        line(22, -72, 22, -64, Dial.ink, 2);
        circle(22, -70, 2, Dial.gold);
        box(6, -34, 32, 4, 1, '#122836');
        for (let i = 0; i <= 6; i++)
            line(7 + i * 5, -34, 7 + i * 5, -40, Dial.ink, 1);
        line(6, -40, 38, -40, Dial.ink, 1);
        halo(22, -43, beacon ? 61 : 31 + Math.sin(t * .04) * 5, '#ffcb47ed');
        star(22, -43, 10, '#fffec6');
        if (beacon) {
            Dial.g.save();
            Dial.g.translate(-52 + 8 * Math.sin(t * .013), 61 + 2 * Math.cos(t * .04));
            Dial.g.rotate(.065 * Math.sin(t * .035));
            path('M-35 -10 Q-3 -4 32 -11L21 1H-23Z', '#162434', '#fee394', 1.6);
            line(-5, -10, -5, -67, '#392d2d', 2);
            path('M-4 -61L-4 -16Q10 -21 27 -15Q18 -25 -4 -61Z', '#ffefbe', '#644335');
            path('M-8 -54L-9 -16L-30 -16Q-27 -35 -8 -54Z', '#f6ac54', '#644335');
            path('M-4 -66L-23 -62L-4 -58Z', '#f96336');
            for (let i = 0; i < 4; i++)
                circle(-15 + 10 * i, -4, 1.5, '#ffbc57');
            Dial.g.restore();
            for (let j = 0; j < 3; j++) {
                const life = ((t + 41 * j) % 109) / 109;
                Dial.g.save();
                Dial.g.globalAlpha = 1 - life;
                for (let k = 0; k < 12; k++) {
                    const a = k * Dial.PI / 6, r = 31 * Math.sqrt(life);
                    star([-18, 64, -73][j] + r * Math.cos(a), [-66, -33, -6][j] + r * Math.sin(a) + 12 * life * life, 3.8 - life * 2.2, Dial.bright);
                }
                Dial.g.restore();
            }
        }
        for (let i = 0; i < 4; i++) {
            Dial.g.save();
            Dial.g.translate(-144 + 12 * Math.sin(t * .021 + i) - i * 21, 62 + 13 * i);
            const wave = 'M0 2 q17 7 36 1t32 -2q11 5 28 1t38 -1q24 6 40 -2t34 1q17 6 38 -1t48 1';
            path(wave + 'v55h-300Z', ['#166584', '#104e6a', '#093351', '#081f3c'][i]);
            path(wave, undefined, ['#e2e5bd', '#8de7d2', '#78ccbd', '#489ca7'][i], 1.9);
            Dial.g.restore();
        }
        Dial.g.restore();
        circle(303, 262, 113, undefined, '#36261e', 2);
    }
    Dial.coast = coast;
    function backdrop() {
        paper();
        porthole();
        Dial.g.save();
        Dial.g.shadowBlur = 2;
        Dial.g.shadowColor = '#030f19';
        Dial.g.shadowOffsetY = 4;
        label('方格密码盘', 303, 80, 55, grad(0, 52, 0, 107, '#fff8dc', '#ffe6ae', '#e4ad60'), Dial.serif, 900);
        Dial.g.restore();
        for (const sign of [-1, 1]) {
            star(303 + sign * 160, 79, 9, Dial.gold);
            line(303 + sign * 172, 79, 303 + sign * 191, 79, '#997845');
            line(303 + sign * 114, 441, 303 + sign * 177, 441, '#b99050');
            star(303 + sign * 110, 441, 5, Dial.gold);
        }
        // Cast housing, inner recess, engraved index marks.
        Dial.g.save();
        Dial.g.shadowBlur = 30;
        Dial.g.shadowColor = '#000b';
        Dial.g.shadowOffsetY = 14;
        box(524, 54, 642, 627, 46, '#130f11');
        Dial.g.restore();
        box(524, 54, 642, 627, 46, brass(54, 627), '#432a16', 2);
        box(527, 56, 636, 617, 43, undefined, '#ffe7a7', 2);
        box(534, 64, 622, 602, 37, '#281911', '#824728', 3);
        box(537, 67, 616, 596, 34, grad(529, 62, 900, 715, '#306269', '#0e343f', '#08242f', '#17414a'), '#d9b179', 2);
        box(547, 77, 596, 576, 26, undefined, '#af915c', 1.4);
        box(551, 81, 588, 568, 23, undefined, '#9d7b4666');
        for (const x of [559, 1131])
            for (const y of [89, 641])
                rivet(x, y, 8);
        box(568, 143, 450, 450, 23, '#071318', '#b38955', 2.5);
        box(571, 146, 444, 444, 20, undefined, '#000', 3);
        for (const y of [221, 365, 509]) {
            line(1018, y, 1047, y, '#c59551', 3);
            line(1018, y + 4, 1047, y + 4, '#7a6038');
            circle(1080, y + 3, 46, '#040e12', '#705031', 2);
            circle(1080, y, 44, brass(y - 44, 88), '#ffdb99');
            circle(1080, y, 39, '#081b23', '#62381d', 2);
            for (let i = 0; i < 32; i++) {
                const a = Dial.tau * i / 32;
                line(1080 + Math.cos(a) * 35, y + Math.sin(a) * 35, 1080 + Math.cos(a) * 38, y + Math.sin(a) * 38, '#bf965d', 1.1);
            }
        }
        for (const x of [649, 793, 937]) {
            line(x, 593, x, 604, '#c3995b', 2);
            box(x - 35, 605, 70, 34, 16, '#071e2a', '#8d754f', 1.3);
        }
        for (const s of [1, -1]) {
            line(793 + s * 144, 112, 793 + s * 208, 112, '#af874b');
            star(793 + s * 135, 112, 6, Dial.gold);
        }
        label('每行之和为', 770, 111, 26, Dial.bright, Dial.serif, 800);
        label('15', 873, 111, 37, Dial.gold, 'Georgia, serif', 700);
        label('行和', 1080, 112, 20, Dial.gold);
        label('列和不限', 1080, 620, 17, '#a9c7c0', Dial.sans, 500);
        line(117, 702, 1165, 702, '#aa854f89', 1.25);
        star(640, 702, 7, Dial.gold);
    }
    Dial.backdrop = backdrop;
})(Dial || (Dial = {}));
var Dial;
(function (Dial) {
    // Engraved figures on a 60 × 80 master. The reversing counters use even-odd fill.
    const glyph = [
        '',
        'M8 77V72Q24 72 24 64V17L10 20V16L37 2H40V64Q40 72 54 72V77Z',
        'M5 77V71Q20 55 32 41C49 19 26 -5 10 24L5 22C13 -12 59 -2 53 25Q51 37 34 50L17 64H42Q49 64 52 54H57L52 77Z',
        'M6 19C13 -4 51 -6 52 15Q53 29 35 36C69 40 58 79 28 79Q7 79 5 67C4 56 17 56 19 66C21 78 39 76 39 56Q39 39 20 41V36C44 32 39 8 26 10Q16 10 10 22Z',
        'M35 2H46V49H56V58H46V68Q46 72 54 72V77H20V72Q31 72 31 68V58H3V51Z M31 19L12 49H31Z',
        'M13 3H52L48 17H17L15 31C41 25 57 37 54 56C50 82 13 86 6 70C2 59 16 56 20 68C26 81 43 69 38 51Q35 37 9 39Z',
        'M49 1L50 6Q23 13 21 35C34 22 58 31 55 54C53 86 6 89 5 49Q4 8 49 1Z M20 44Q19 75 32 74C46 72 42 25 20 44Z',
        'M9 3H56V9Q33 51 32 75Q23 81 16 76Q23 53 47 18H20Q13 18 10 29H5Z',
        'M19 39C-6 22 11 1 31 1C54 1 61 24 42 34C72 53 51 79 29 79C0 79 -3 51 19 39Z M36 31C50 15 34 0 23 9Q11 20 36 31Z M24 43C13 54 16 76 32 74C46 72 49 56 24 43Z',
        'M11 79L10 74Q37 67 39 45C26 58 2 49 5 26C7 -6 54 -9 55 31Q56 72 11 79Z M40 36Q41 5 28 6C14 8 18 55 40 36Z'
    ].map(d => new Path2D(d));
    Dial.pos = (i) => ({ x: 649 + i % 3 * 144, y: 221 + Math.floor(i / 3) * 144 });
    const back = Dial.makeLayer(1280, 800, Dial.backdrop);
    function ivory(active) {
        return Dial.makeLayer(144, 144, () => {
            Dial.g.translate(72, 72);
            Dial.box(-67, -64, 134, 134, 17, '#000d');
            Dial.box(-66, -65, 132, 132, 16, active ? '#328b80' : '#815531', '#190f09', 2);
            Dial.box(-65, -66, 130, 130, 15, Dial.grad(-60, -64, 50, 67, ...(active ? ['#c3ffeb', '#68e4d2', '#31af9e'] : ['#fff4d5', '#e7ca94', '#ae7941'])), '#e1bb73', 1.2);
            Dial.box(-64, -66, 128, 125, 14, Dial.grad(-62, -66, 56, 67, ...(active ? ['#c1fff4', '#64e9d6', '#28bcad'] : ['#fff6dc', '#f8e8c2', '#edcd97'])), active ? '#caffed' : '#fff8df', 2);
            const tint = active ? '#166d69' : '#9e662a';
            const rand = Dial.random(963);
            for (let i = 0; i < 1140; i++) {
                Dial.g.fillStyle = rand() > .4 ? '#9b512010' : '#fffaf52d';
                Dial.g.fillRect(rand() * 116 - 58, rand() * 102 - 54, 1, 1);
            }
            Dial.box(-57, -59, 114, 111, 9, undefined, active ? '#216a6c85' : '#be874fa0');
            for (const a of [-1, 1])
                for (const b of [-1, 1]) {
                    if (a < 0 && b < 0)
                        continue;
                    Dial.g.save();
                    Dial.g.translate(47 * a, -3 + 45 * b);
                    Dial.g.scale(a, b);
                    Dial.path('M-13 6H0Q6 6 6 0V-13', undefined, tint, 1.25);
                    Dial.star(-1, -1, 4, tint);
                    Dial.g.restore();
                }
        });
    }
    const ivoryFace = ivory(false), mintFace = ivory(true);
    function tile(i, d, move) {
        const k = Dial.cells[i], { x, y } = Dial.pos(i), s = d.state;
        const active = k === s.selected, over = d.hover === k && s.phase === 'play', selected = s.selected ? Dial.cells.indexOf(s.selected) : -1;
        const guide = selected !== -1 && s.phase === 'play' && (Dial.hint(s) === '横' ?
            Math.floor(i / 3) === Math.floor(selected / 3) && Math.abs(i - selected) === 1 : Math.abs(i - selected) === 3);
        const wrong = d.flash && d.hit.includes(k) && d.tick - d.flashAt < 19;
        const lift = active ? 4 : over ? 2 : 0;
        Dial.g.save();
        Dial.g.translate(x + (wrong ? Math.sin((d.tick - d.flashAt) * 1.2) * 3 : 0), y - lift);
        if (guide || active || over) {
            Dial.g.shadowColor = active || guide ? Dial.aqua : '#ffefab';
            Dial.g.shadowBlur = active ? 20 : 10;
            Dial.box(-65, -65, 130, 130, 14, '#71ffe1');
            Dial.g.shadowBlur = 0;
        }
        Dial.g.drawImage(active ? mintFace : ivoryFace, -72, -72, 144, 144);
        if (over || guide || d.focus === k || wrong || active) {
            Dial.box(-66, -67, 132, 133, 15, undefined, wrong ? Dial.red : active || guide ? '#70ffe2' : d.focus === k ? '#ffad39' : '#fff6bf', 3.6);
        }
        Dial.label(k, -43, -42, 16, active ? '#125452' : '#88582d', 'Georgia, serif', 700);
        Dial.g.restore();
        if (move <= 0 || !d.pair.includes(k))
            figure(+s.board[i], x, y - lift);
    }
    function figure(n, x, y) {
        Dial.g.save();
        Dial.g.translate(x - 30, y - 42);
        Dial.g.translate(0, 1.6);
        Dial.g.fillStyle = '#ffffe8';
        Dial.g.fill(glyph[n], 'evenodd');
        Dial.g.translate(0, -1.6);
        Dial.g.fillStyle = Dial.grad(0, 0, 0, 79, '#183f46', '#092531', '#153744');
        Dial.g.fill(glyph[n], 'evenodd');
        Dial.g.restore();
    }
    function board(d) {
        const { state: s, tick } = d, totals = Dial.rows(s.board), cols = Dial.columns(s.board), age = tick - d.swapAt;
        const move = age < 12 && d.pair ? (1 + Math.cos(age * Dial.PI / 12)) / 2 : 0;
        for (let i = 0; i < 9; i++)
            tile(i, d, move);
        if (move) {
            for (const [j, k] of [...d.pair].entries()) {
                const index = Dial.cells.indexOf(k), a = Dial.pos(index), b = Dial.pos(Dial.cells.indexOf(d.pair[1 - j]));
                const arc = Math.sin(move * Dial.PI) * (j === 0 ? 22 : -22);
                figure(+s.board[index], a.x + (b.x - a.x) * move + (a.x === b.x ? arc : 0), a.y + (b.y - a.y) * move + (a.y === b.y ? arc : 0));
            }
        }
        for (let i = 0; i < 3; i++) {
            const y = 221 + 144 * i, ok = totals[i] === 15;
            if (ok) {
                Dial.halo(1080, y, 61, '#04ecc665');
                Dial.circle(1080, y, 32, Dial.grad(0, y - 32, 0, y + 32, '#1c776b', '#063741'), Dial.aqua, 1.6);
                Dial.path('M1074 ' + (y + 17) + ' l4 4 l8 -8', undefined, Dial.aqua, 2.6);
                Dial.circle(1026, y, 4, Dial.aqua);
            }
            else {
                Dial.circle(1080, y, 32, '#0b252e', '#bc9558');
                Dial.circle(1026, y, 3, '#ab7941');
            }
            Dial.label(String(totals[i]), 1080, y + (ok ? -4 : 0), 31, ok ? '#bbfff1' : '#ffde9b', 'Georgia, serif', 700);
            Dial.label(String(cols[i]), 649 + i * 144, 622, 21, '#c2d5cb', 'Georgia, serif', 600);
        }
        if (age < 32 && d.pair) {
            for (let n = 0; n < 2; n++) {
                const { x, y } = Dial.pos(Dial.cells.indexOf(d.pair[n]));
                for (let j = 0; j < 8; j++) {
                    const a = j * Dial.PI / 4 + .3, r = 27 + age * (1.8 + j % 3);
                    Dial.star(x + r * Math.cos(a), y + r * Math.sin(a), 5 * (1 - age / 32), '#fff9cc');
                }
            }
        }
    }
    Dial.banner = (s) => s.phase === 'play' ? Dial.hint(s) + '向交换' : Dial.status[s.phase];
    Dial.controls = [
        { x: 227, w: 212, name: '选格', key: 'Space', text: '方向键 + 空格' },
        { x: 516, w: 144, name: '暂停', key: 'Escape', text: 'Esc' },
        { x: 757, w: 152, name: '重开本关', key: 'R', text: 'R' },
        { x: 1010, w: 160, name: '音效', key: 'M', text: 'M' }
    ];
    Dial.terminal = (s) => s.phase !== 'play';
    Dial.action = (s) => s.phase === 'clear' ? 'Enter' : s.phase === 'paused' ? 'Escape' : 'R';
    function instructions(d) {
        const { state: s, tick } = d, lv = Dial.levels[s.level - 1], lost = s.phase === 'fail', won = s.phase === 'clear' || s.phase === 'win';
        Dial.label('第 ' + s.level + ' / 3 关  ·  ' + lv.name, 303, 441, 22, Dial.gold, Dial.serif, 700);
        const hue = lost ? Dial.red : won ? Dial.aqua : Dial.bright;
        if (won)
            Dial.halo(303, 497, 106, '#56ffe42a');
        Dial.label(Dial.banner(s), 303, 496, 40, hue, Dial.serif, 900);
        const x0 = 303 - (lv.hints.length - 1) * 48 - 59;
        for (let i = 0; i < lv.hints.length; i++) {
            const x = x0 + i * 96, now = i === s.steps, done = i < s.steps, col = now ? Dial.aqua : done ? '#8bb9af' : '#e6cda2';
            if (i > 0) {
                Dial.line(x - 59, 566, x - 37, 566, '#b08851', 1.7);
                Dial.star(x - 48, 566, 4, Dial.gold);
            }
            if (now)
                Dial.halo(x, 566, 54, '#00fdce3d');
            Dial.box(x - 36, 543, 72, 46, 11, now ? '#0c524e' : '#09232b', now ? Dial.aqua : done ? '#4f7973' : '#89744d', now ? 2 : 1.4);
            Dial.g.save();
            Dial.g.translate(x - 13, 566);
            if (lv.hints[i] === '竖')
                Dial.g.rotate(Dial.PI / 2);
            if (done) {
                Dial.g.rotate(lv.hints[i] === '竖' ? -Dial.PI / 2 : 0);
                Dial.path('M-9 0L-2 7L10 -7', undefined, col, 3);
            }
            else
                Dial.path('M-12 0H12 M-6 -6L-12 0L-6 6M6 -6L12 0L6 6', undefined, col, 2.5);
            Dial.g.restore();
            Dial.label(lv.hints[i], x + 14, 566, 20, col);
        }
        Dial.line(303 + (lv.hints.length - 1) * 48 - 4, 550, 303 + (lv.hints.length - 1) * 48 - 4, 582, '#ba9866');
        Dial.label('步数 ' + s.steps + ' / ' + lv.hints.length, 303 + (lv.hints.length - 1) * 48 + 59, 567, 19, Dial.bright);
        const x = 303, y = 639;
        const key = Dial.action(s);
        if (Dial.terminal(s)) {
            const color = lost ? '#ffc397' : won ? '#80f5d4' : Dial.bright;
            const over = d.hover === key;
            Dial.box(x - 160, y - 27, 320, 56, 28, over ? '#fff3c7' : Dial.grad(0, y - 28, 0, y + 26, '#fff2c9', color), Dial.gold, 2);
            const message = { clear: 'Enter   前往下一关', fail: 'R   重试本关', win: '归航成功  ·  R 重玩本关', paused: 'Esc   继续解密', play: '' };
            Dial.label(message[s.phase], x, y, 21, Dial.ink);
        }
        else {
            const axis = Dial.hint(s) === '竖' ? '上下' : '左右';
            const info = s.selected ? '已选 ' + s.selected + '，再点' + axis + '相邻格' : '依次点击' + axis + '相邻的两格';
            const notice = Dial.workshopHit ? '定位到 ' + Dial.workshopHit + '  ·  等待实现规则' : d.flash && tick - d.flashAt < 105 ? d.flash : info;
            Dial.label(notice, x, y, 21, Dial.workshopHit || s.selected ? Dial.aqua : notice === info ? '#d1e4db' : Dial.red, Dial.sans, 500);
        }
        if (won)
            for (let j = 0; j < 21; j++) {
                const a = (tick * .008 + j * 2.4), r = 150 + Math.sin(a * 5) * 18;
                Dial.star(303 + Math.cos(a) * r, 262 + Math.sin(a) * r, 3 + Math.sin(tick * .1 + j) * 2, '#ffe7a0');
            }
    }
    function footer(d) {
        const s = d.state;
        for (const { x, w, name, key, text } of Dial.controls) {
            const disabled = key === 'Escape' && !(s.phase === 'play' || s.phase === 'paused');
            const size = key === 'Space' ? 151 : key === 'Escape' ? 54 : 37;
            const start = x - w / 2, over = d.hover === key;
            Dial.g.save();
            if (disabled)
                Dial.g.globalAlpha = .45;
            Dial.box(start, 724, size, 34, 7, over ? '#25525c' : '#102f37', over ? Dial.aqua : '#b69763', 1.2);
            Dial.label(text, start + size / 2, 741, 17, over ? Dial.aqua : Dial.gold);
            const offset = start + size + 14;
            const text2 = key === 'Escape' && s.phase === 'paused' ? '继续' : key === 'M' ? '音效 ' + (d.sound ? '开' : '关') : name;
            Dial.label(text2, offset, 741, 18, over ? Dial.aqua : '#dfe4ce', Dial.sans, 500, 'left');
            if (key === 'M') {
                Dial.g.translate(x + 64, 741);
                Dial.path('M-12 -4H-7L0 -10V10L-7 4H-12Z', Dial.gold);
                Dial.path(d.sound ? 'M4 -5Q9 0 4 5M8 -9Q17 0 8 9' : 'M4 -5L14 5M14 -5L4 5', undefined, Dial.gold, 2);
            }
            Dial.g.restore();
        }
    }
    function draw(d) {
        Dial.g.lineJoin = 'round';
        Dial.g.lineCap = 'round';
        Dial.g.drawImage(back, 0, 0, 1280, 800);
        Dial.coast(d.state.phase === 'paused' ? d.pausedAt : d.tick, d.state.level, d.state.phase === 'win');
        board(d);
        instructions(d);
        footer(d);
        if (d.state.phase === 'paused') {
            Dial.box(565, 142, 456, 450, 20, '#05171ccb');
            Dial.box(769, 311, 16, 56, 5, Dial.gold);
            Dial.box(801, 311, 16, 56, 5, Dial.gold);
            Dial.label('按 Esc 继续', 793, 419, 24);
        }
    }
    Dial.draw = draw;
})(Dial || (Dial = {}));
var Dial;
(function (Dial) {
    const STEP = 1000 / 60;
    const d = { state: Dial.initial(), tick: 0, hover: '', focus: '', sound: true, flash: '', flashAt: -500,
        swapAt: -500, pair: '', hit: '', pausedAt: 0 };
    const queue = [];
    let ctx;
    // Short, non-musical mechanical clicks, ratchets and glass impacts.
    function unlock() {
        if (!d.sound)
            return;
        try {
            ctx ??= new AudioContext();
            if (ctx.state === 'suspended')
                void ctx.resume().catch(() => { });
        }
        catch { /* Silent operation is supported. */ }
    }
    function effect(kind) {
        if (!ctx || !d.sound)
            return;
        const audio = ctx, duration = { tap: .064, slide: .13, lock: .39, stop: .21, slip: .095 }[kind];
        const base = { tap: 755, slide: 340, lock: 884, stop: 148, slip: 210 }[kind];
        for (const ratio of [1, 1.73, 2.57]) {
            const osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
            osc.type = kind === 'lock' ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(base * ratio, now);
            osc.frequency.exponentialRampToValueAtTime(base * ratio * (kind === 'lock' ? .992 : .39), now + duration);
            gain.gain.setValueAtTime(.0001, now);
            gain.gain.exponentialRampToValueAtTime(.066 / ratio, now + .004);
            gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
            osc.connect(gain).connect(audio.destination);
            osc.start(now);
            osc.stop(now + duration + .01);
        }
    }
    function locate(e) {
        const r = Dial.canvas.getBoundingClientRect(), x = (e.clientX - r.left) * 1280 / r.width, y = (e.clientY - r.top) * 800 / r.height;
        for (let i = 0; i < 9; i++) {
            const a = Dial.pos(i);
            if (Math.abs(x - a.x) <= 66 && Math.abs(y - a.y) <= 66)
                return Dial.cells[i];
        }
        if (Dial.terminal(d.state) && Math.abs(x - 303) <= 160 && Math.abs(y - 639) <= 28)
            return Dial.action(d.state);
        return Dial.controls.find(c => Math.abs(x - c.x) <= c.w / 2 && Math.abs(y - 741) <= 21)?.key || '';
    }
    Dial.canvas.addEventListener('pointermove', e => {
        d.hover = locate(e);
        Dial.canvas.style.cursor = d.hover ? 'pointer' : 'default';
    });
    Dial.canvas.addEventListener('pointerleave', () => { d.hover = ''; });
    Dial.canvas.addEventListener('pointerdown', e => {
        if (!e.isPrimary || e.button !== 0)
            return;
        unlock();
        d.focus = '';
        const k = locate(e);
        if (k)
            queue.push(k);
    });
    window.addEventListener('keydown', e => {
        if (e.metaKey || e.ctrlKey || e.altKey)
            return;
        const k = { Space: 'Space', KeyR: 'R', KeyM: 'M' }[e.code] || e.key;
        if (!['Space', 'Enter', 'Escape', 'M', 'R', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k))
            return;
        e.preventDefault();
        if (e.repeat)
            return;
        unlock();
        queue.push(k);
    });
    function dispatch(input) {
        const s = d.state;
        if (input === 'M') {
            d.sound = !d.sound;
            unlock();
            effect('tap');
            return;
        }
        if (input.startsWith('Arrow')) {
            if (s.phase !== 'play')
                return;
            const i = Dial.cells.indexOf(d.focus || s.selected || 'E');
            let x = i % 3, y = Math.floor(i / 3);
            if (input === 'ArrowUp')
                y--;
            if (input === 'ArrowDown')
                y++;
            if (input === 'ArrowLeft')
                x--;
            if (input === 'ArrowRight')
                x++;
            d.focus = Dial.cells[Math.max(0, Math.min(2, x)) + Math.max(0, Math.min(2, y)) * 3];
            return;
        }
        if (input === 'Space' && !d.focus)
            d.focus = 'E';
        const key = input === 'Space' ? d.focus : input;
        const next = Dial.update(s, key);
        d.state = next;
        if (key === 'R' || s.level !== next.level) {
            d.focus = '';
            d.hit = '';
            d.pair = '';
            d.flash = '';
            effect('slide');
        }
        else if (s.phase !== next.phase && key === 'Escape') {
            d.pausedAt = d.tick;
            d.pair = '';
            d.flash = '';
            effect('tap');
        }
        else if (s.phase === 'play' && /^[A-I]$/.test(key)) {
            d.hit = s.selected + key;
            d.flash = '';
            if (next.steps !== s.steps) {
                d.swapAt = d.tick;
                d.pair = d.hit;
                effect(next.phase === 'fail' ? 'stop' : next.phase === 'play' ? 'slide' : 'lock');
            }
            else if (s.selected) {
                d.flashAt = d.tick;
                d.flash = (key === s.selected ? '同格已取消' : '只能' + (Dial.hint(s) === '横' ? '左右' : '上下') + '相邻交换') + ' · 未计步';
                effect('slip');
            }
            else
                effect('tap');
        }
    }
    const readout = document.getElementById('readout');
    function render() {
        const s = d.state;
        Dial.draw(d);
        // JSON is observational only. Input processing never reads the DOM snapshot.
        Dial.canvas.dataset.state = JSON.stringify({ ...s, board: Dial.formatted(s.board), rows: Dial.rows(s.board), columns: Dial.columns(s.board),
            hint: Dial.hint(s), frame: d.tick, focus: d.focus, sound: d.sound });
        const msg = [s.level, Dial.banner(s), s.steps, Dial.formatted(s.board), s.selected].join(' ');
        if (readout.textContent !== msg)
            readout.textContent = msg;
    }
    let last, lag = 0;
    function frame(now) {
        lag += Math.max(0, Math.min(150, now - (last ?? now)));
        last = now;
        if (lag + .00001 >= STEP) {
            while (lag + .00001 >= STEP) {
                lag -= STEP;
                d.tick++;
                while (queue.length)
                    dispatch(queue.shift());
            }
            render();
        }
        requestAnimationFrame(frame);
    }
    render();
    requestAnimationFrame(frame);
})(Dial || (Dial = {}));
