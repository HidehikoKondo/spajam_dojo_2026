// ゲーム画面
function gameStart() {
    var scene = new Scene();
    core.replaceScene(scene, TRANSITION.FADE);

    //背景色
    scene.backgroundColor = "#0";



    var yuka = new Sprite(500, 500);
    yuka.image = core.assets.yuka;
    yuka.x = 0;
    yuka.y = 400;
    scene.addChild(yuka);



    var bgm = core.assets.bgm.clone();
    bgm.play();
    bgm.volume = 1.0;


    var stage2 = new Sprite(500, 400);
    stage2.image = core.assets.stage;
    stage2.x = 0;
    stage2.y = 0;
    scene.addChild(stage2);
    stage2.frame = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1];




    // ステージ（画面上部）
    var stageHeight = Math.floor(scene.height * 0.18);

    var s = new Surface(scene.width, stageHeight);
    // s.fill("#663399");
    s.context.font = "24px sans-serif";
    s.context.fillStyle = "white";
    s.context.fillText("STAGE", 10, 30);
    // 簡易物理パラメータ
    var NUM_AUDIENCE = 50;
    var audience = [];

    // 作る範囲（画面の下半分のみ）
    var spawnTop = Math.floor(scene.height / 2) + 10; // 下半分の上端
    var spawnBottom = scene.height - 10; // 画面下端近くまで
    var spawnLeft = 10;
    var spawnRight = scene.width - 10;

    // 共通のサーフェス（円）を作る
    function makeCircleSurface(r, color) {
        var s = new Surface(r * 2, r * 2);
        var ctx = s.context;
        ctx.beginPath();
        ctx.fillStyle = color;
        ctx.arc(r, r, r, 0, Math.PI * 2);
        ctx.fill();
        return s;
    }

    var audR = 14;
    // 観客の当たり円は見えないよう透明にする
    var audSurf = makeCircleSurface(audR, "rgba(255,204,102,0)");

    // 生成（密集に）
    for (var i = 0; i < NUM_AUDIENCE; i++) {
        var sp = new Sprite(audR * 2, audR * 2);
        sp.image = audSurf;
        // 乱雑に配置（重なりあり）
        var px = spawnLeft + Math.random() * (spawnRight - spawnLeft);
        var py = spawnTop + Math.random() * (spawnBottom - spawnTop);
        sp.x = px - audR;
        sp.y = py - audR;
        scene.addChild(sp);
        sp.tag = i;
        console.log(sp.tag);
        var obj = {
            sprite: sp,
            x: px,
            y: py,
            vx: 0,
            vy: 0,
            r: audR,
            m: 1,
            // 揺れ用パラメータ
            baseX: px,
            baseY: py,
            phase: Math.random() * Math.PI * 2,
            freq: 0.3 + Math.random() * 0.6,
            amp: 6 + Math.random() * 8
        };
        audience.push(obj);

        // 観客のキャラ（表示）を作り、audience オブジェクトに保持して同期する
        var audienceChara = new Sprite(100, 100);
        audienceChara.image = core.assets.audience;
        audienceChara.tag = i;
        scene.addChild(audienceChara);
        audienceChara.x = obj.x - 30;
        audienceChara.y = obj.y - 30;
        obj.chara = audienceChara;

    }

    // プレイヤー
    var pR = 20;
    var pSurf = makeCircleSurface(pR, "rgba(255,204,102,0)");
    var playerSp = new Sprite(pR * 2, pR * 2);
    playerSp.image = pSurf;
    var player = {
        sprite: playerSp,
        x: scene.width / 2,
        y: scene.height - pR - 20,
        vx: 0,
        vy: 0,
        r: pR,
        m: 4
    };
    playerSp.x = player.x - pR;
    playerSp.y = player.y - pR;
    scene.addChild(playerSp);

    // ゲームクリア済フラグ（1度だけクリア処理を行う）
    var cleared = false;


    var chara = new Sprite(100, 100);
    chara.image = core.assets.chara;
    chara.x = 100;
    chara.y = 400;

    scene.addChild(chara);

    //キャラとplayerspの位置を判定を同じ位置にする
    scene.on(Event.ENTER_FRAME, function () {
        chara.x = playerSp.x - 30;
        chara.y = playerSp.y - 30;
    });


    // 操作説明
    // var instr = new Label();
    // instr.text = "左右で回避しつつ上へ突進 — 画面タップで左右移動";
    // instr.color = "white";
    // instr.x = 10;
    // instr.y = scene.height - 40;
    // instr.font = "18px sans-serif";
    // scene.addChild(instr);

    // プレイヤー操作：ドラッグで直接移動（自動移動は無効）
    var dragging = false;
    var dragOffsetX = 0;
    var dragOffsetY = 0;
    var dragDisabledUntil = 0;

    // キーボード状態（矢印キー）

    scene.on(Event.ENTER_FRAME, function () {
        // 矢印キーで player の位置を直接更新（スプライトではなく物理位置を変更）
        if (core.input.left) player.x -= 3;
        if (core.input.right) player.x += 3;
        if (core.input.up) player.y -= 3;
        if (core.input.down) player.y += 3;
        // 画面内にクランプ
        player.x = Math.max(player.r, Math.min(scene.width - player.r, player.x));
        player.y = Math.max(stageHeight + player.r, Math.min(scene.height - player.r, player.y));
        // 衝突での不整合を避けるため速度はリセット
        player.vx = 0; player.vy = 0;
    });


    // var keys = { left: false, right: false, up: false, down: false };
    // window.addEventListener('keydown', function (e) {
    //     if (Date.now() < dragDisabledUntil) return;
    //     switch (e.keyCode) {
    //         case 37: keys.left = true; break; // ←
    //         case 38: keys.up = true; break;   // ↑
    //         case 39: keys.right = true; break;// →
    //         case 40: keys.down = true; break; // ↓
    //         default: return;
    //     }
    //     e.preventDefault();
    // });
    // window.addEventListener('keyup', function (e) {
    //     switch (e.keyCode) {
    //         case 37: keys.left = false; break;
    //         case 38: keys.up = false; break;
    //         case 39: keys.right = false; break;
    //         case 40: keys.down = false; break;
    //         default: return;
    //     }
    //     e.preventDefault();
    // });

    // enchant の core にもキーハンドラを追加（環境によって window のイベントが届かないことがあるため）
    core.addEventListener('keydown', function (e) {
        if (Date.now() < dragDisabledUntil) return;
        switch (e.keyCode) {
            case 37: keys.left = true; break;
            case 38: keys.up = true; break;
            case 39: keys.right = true; break;
            case 40: keys.down = true; break;
            default: return;
        }
        e.preventDefault && e.preventDefault();
    });
    core.addEventListener('keyup', function (e) {
        switch (e.keyCode) {
            case 37: keys.left = false; break;
            case 38: keys.up = false; break;
            case 39: keys.right = false; break;
            case 40: keys.down = false; break;
            default: return;
        }
        e.preventDefault && e.preventDefault();
    });

    scene.on(enchant.Event.TOUCH_START, function (e) {
        if (Date.now() < dragDisabledUntil) return;
        var dxp = e.x - player.x;
        var dyp = e.y - player.y;
        if (dxp * dxp + dyp * dyp <= (player.r * player.r)) {
            dragging = true;
            dragOffsetX = player.x - e.x;
            dragOffsetY = player.y - e.y;
        }
    });

    scene.on(enchant.Event.TOUCH_MOVE, function (e) {
        if (Date.now() < dragDisabledUntil) return;
        if (!dragging) return;
        var nx = e.x + dragOffsetX;
        var ny = e.y + dragOffsetY;
        nx = Math.max(player.r, Math.min(scene.width - player.r, nx));
        ny = Math.max(stageHeight + player.r, Math.min(scene.height - player.r, ny));
        player.x = nx;
        player.y = ny;
        player.vx = 0;
        player.vy = 0;
    });

    scene.on(enchant.Event.TOUCH_END, function (e) {
        dragging = false;
    });

    // 簡易物理シミュレーション
    function stepPhysics(dt) {
        // プレイヤーは自動で動かさない。衝突やドラッグでのみ位置が変わる。
        // 残った速度は緩やかに減衰させる。
        player.vx *= 0.98;
        player.vy *= 0.95;

        // Audience：前後左右にゆっくり揺れる（ランダムな位相・振幅）
        for (var i = 0; i < audience.length; i++) {
            var a = audience[i];
            // フェーズを進めて、緩やかな速度変化を与える
            a.phase += dt * a.freq;
            var swayX = Math.sin(a.phase) * a.amp;
            var swayY = Math.cos(a.phase * 1.2) * (a.amp * 0.6);
            // 目標位置へ向かうようにそっと速度を与える（過度にならないよう小さめ）
            var tx = a.baseX + swayX;
            var ty = a.baseY + swayY;
            a.vx += (tx - a.x) * 1.5 * dt;
            a.vy += (ty - a.y) * 1.5 * dt;
            // 緩い減衰
            a.vx *= 0.995;
            a.vy *= 0.995;
        }

        // 集団間の衝突解決（反復）
        var bodies = audience.concat([player]);
        // Integrate velocities to positions (predict)
        for (var i = 0; i < bodies.length; i++) {
            var b = bodies[i];
            b.x += b.vx * dt;
            b.y += b.vy * dt;
        }

        // 衝突分離（単純な双体分離）
        for (var iter = 0; iter < 3; iter++) {
            for (var i = 0; i < bodies.length; i++) {
                for (var j = i + 1; j < bodies.length; j++) {
                    var A = bodies[i];
                    var B = bodies[j];
                    var dx = B.x - A.x;
                    var dy = B.y - A.y;
                    var dist = Math.sqrt(dx * dx + dy * dy) || 0.0001;
                    var minDist = A.r + B.r;
                    if (dist < minDist) {
                        var overlap = (minDist - dist);
                        var nx = dx / dist;
                        var ny = dy / dist;
                        var totalMass = A.m + B.m;
                        var moveA = (overlap * (B.m / totalMass));
                        var moveB = (overlap * (A.m / totalMass));
                        A.x -= nx * moveA;
                        A.y -= ny * moveA;
                        B.x += nx * moveB;
                        B.y += ny * moveB;
                        // 速度修正（簡易反発）
                        var relvx = B.vx - A.vx;
                        var relvy = B.vy - A.vy;
                        var rel = relvx * nx + relvy * ny;
                        if (rel < 0) {
                            var e = 0.2; // 反発係数
                            var jimp = -(1 + e) * rel / (1 / A.m + 1 / B.m);
                            var jx = jimp * nx;
                            var jy = jimp * ny;
                            A.vx -= jx / A.m;
                            A.vy -= jy / A.m;
                            B.vx += jx / B.m;
                            B.vy += jy / B.m;
                        }
                        // --- 追加: プレイヤーに当たると少し反発させる ---
                        // プレイヤーがAまたはBなら、その方向に押し戻す
                        var repulseStrength = 140;
                        if (A === player || B === player) {
                            var P = (A === player) ? A : B; // player body
                            var O = (P === A) ? B : A;     // other body
                            var pdx = P.x - O.x;
                            var pdy = P.y - O.y;
                            var pdist = Math.sqrt(pdx * pdx + pdy * pdy) || 0.0001;
                            var pnx = pdx / pdist;
                            var pny = pdy / pdist;
                            var factor = Math.min(1, overlap / minDist);
                            // プレイヤーを外側に少し押し出す
                            P.y += 20; // Move player down by 20px
                            P.y = Math.min(P.y, scene.height - P.r); // Clamp to bottom
                            P.vx = 0; // Reset velocity
                            P.vy = 0; // Reset velocity
                            // 観客をしっかり弾き飛ばす（プレイヤー接触時の反発）
                            var audienceImpulse = repulseStrength * 0.6 * factor;
                            O.vx -= pnx * audienceImpulse / O.m;
                            O.vy -= pny * audienceImpulse / O.m;
                            // 観客の速度に上限をつける（暴発防止）
                            var oSpeed = Math.sqrt(O.vx * O.vx + O.vy * O.vy);
                            var maxOSpeed = 400;
                            if (oSpeed > maxOSpeed) {
                                O.vx = O.vx / oSpeed * maxOSpeed;
                                O.vy = O.vy / oSpeed * maxOSpeed;
                            }
                            // --- 追加: 観客をランダム方向に 30px 移動させる ---
                            var ang = Math.random() * Math.PI * 2;
                            var knockDist = 30;
                            O.x += Math.cos(ang) * knockDist;
                            O.y += Math.sin(ang) * knockDist;
                            // 観客の移動範囲を下半分に制限してクランプ
                            var audienceTopLocal = Math.floor(scene.height / 2);
                            O.x = Math.max(O.r, Math.min(scene.width - O.r, O.x));
                            O.y = Math.max(audienceTopLocal + O.r, Math.min(scene.height - O.r, O.y));
                            // また、プレイヤーの上向き推進を少し打ち消す
                            if (P === player) {
                                player.vy += Math.abs(60 * factor);
                            }

                            var hit = core.assets.hit.clone();
                            hit.play();
                            hit.volume = 1.0;
                        }
                    }
                }
            }
        }

        // 境界反発（左右とステージ・下）。観客は画面下半分のみ動けるように制限
        var audienceTop = Math.floor(scene.height / 2);
        for (var i = 0; i < bodies.length; i++) {
            var b = bodies[i];
            // left/right
            if (b.x - b.r < 0) {
                b.x = b.r;
                b.vx = Math.abs(b.vx) * 0.5;
            }
            if (b.x + b.r > scene.width) {
                b.x = scene.width - b.r;
                b.vx = -Math.abs(b.vx) * 0.5;
            }
            // top: プレイヤーはステージ上端、観客は画面下半分の上端で制限
            if (b === player) {
                if (b.y - b.r < stageHeight) {
                    b.y = stageHeight + b.r;
                    b.vy = Math.abs(b.vy) * 0.2;
                    // player がステージ到達 -> クリア
                    bgm.stop();
                    gameClear();
                }
            } else {
                if (b.y - b.r < audienceTop) {
                    b.y = audienceTop + b.r;
                    b.vy = Math.abs(b.vy) * 0.2;
                }
            }
            // bottom
            if (b.y + b.r > scene.height) {
                b.y = scene.height - b.r;
                b.vy = -Math.abs(b.vy) * 0.3;
            }
        }

        // 最終位置からスプライトに反映
        for (var i = 0; i < audience.length; i++) {
            var a = audience[i];
            a.sprite.x = a.x - a.r;
            a.sprite.y = a.y - a.r;
            if (a.chara) {
                a.chara.x = a.x - 30;
                a.chara.y = a.y - 30;
            }
        }
        player.sprite.x = player.x - player.r;
        player.sprite.y = player.y - player.r;

        // プレイヤーが画面上半分に入ったら一度だけクリア
        if (!cleared && player.y - player.r < scene.height / 2) {
            bgm.stop();

            cleared = true;
            gameClear();
            return;
        }
    }

    // メインループ
    var lastTime = Date.now();
    scene.addEventListener('enterframe', function () {
        var now = Date.now();
        var dt = (now - lastTime) / 1000; // 秒
        lastTime = now;
        // Clamp dt
        if (dt > 0.05) dt = 0.05;
        stepPhysics(dt);
    });
}
