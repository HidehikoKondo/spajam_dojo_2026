var assets = {
    stone: "images/stone.png",
    rink: "images/rink.png",
    target: "images/target.png",
    player1: "images/player(normal).png",
    player2: "images/player(angry).png",
    player3: "images/player(full).png",
    playerC1: "images/player control(normal).png",
    playerC2: "images/player control(full).png",
    pbullet: "images/bullet(player).png",
    stage: "images/stage.png",
    chara: "images/chara.png",
    audience: "images/audience.png",
    enemy1: "images/enemy(normal).png",
    enemy2: "images/enemy(ast).png",
    enemy3: "images/enemy(angry).png",
    enemy4: "images/enemy(full).png",
    enemyB1: "images/enemy battle(normal).png",
    enemyB2: "images/enemy battle(full).png",
    ebullet1: "images/bullet(normal).png",
    ebullet2: "images/bullet(long).png",
    ebullet3: "images/bullet(lazer).png",
    ebullet4: "images/bullet(big).png",
    ebullet5: "images/bullet(knife).png",
    ebullet6: "images/bullet(light knife).png",
    yuka: "images/yuka.png",

    // 音声ファイル
    collision: "sounds/shot.mp3",
    hit: "sounds/hit.mp3",
    clear: "sounds/bomb_l.mp3",
    bgm: "sounds/bgm.mp3",

};

enchant();
var core;
window.onload = function () {
    core = new Core(500, 800);
    /**
        HACK: core.fpsの値を変えてみましょう
        fps: １秒あたりのフレーム数
     */
    core.fps = 60;
    core.preload(assets);
    core.onload = function () {
        titleStart();
    };
    /**
        HACK: core.start を core.debug に変えてみましょう
        スプライトが赤く囲われて大きさがわかるようになります
     */
    // core.debug();
    core.start();
}

