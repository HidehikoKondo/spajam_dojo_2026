function gameOver() {
    var scene = new Scene();
    core.pushScene(scene);

    // ゲームオーバーになった時のプログラムをここに書く


    // 画面をクリックしたとき
    scene.on(enchant.Event.TOUCH_START, function () {
        gameStart();
    });

}


function gameClear(score) {
    var scene = new Scene();

    // ゲームタイトル
    var title = new Label();
    title.width = scene.width;
    title.x = 0;
    title.y = -scene.height / 10;
    title.color = "white";
    title.textAlign = "center";
    title.font = scene.width / 10 + "px PixelMplus10";
    // HACK: タイトルをつけましょう
    title.text = "最前列ゲット！！";

    // タイトルを上から下に移動する
    title.tl.setTimeBased();
    title.tl.moveTo(0, 100, 300);
    scene.addChild(title);

    var sound = core.assets.clear.clone();
    sound.play();
    sound.volume = 1.5;

    // ゲームクリア時の爆発音を再生
    if (core.assets['clear']) {
        var bomb = core.assets['clear'].clone();
        bomb.play();
        bomb.volume = 1.0;
    } else if (core.assets['sounds/bomb_l.mp3']) {
        var bomb = core.assets['sounds/bomb_l.mp3'].clone();
        bomb.play();
        bomb.volume = 1.0;
    }

    core.pushScene(scene);

    // ゲームクリアした時のプログラムをここに書く


    // 画面をクリックしたとき
    scene.on(enchant.Event.TOUCH_START, function () {
        gameStart();
    });

}
