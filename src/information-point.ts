import { toTopLeft } from "./coord";


class InformationPoint {
    private scene: Phaser.Scene;
    public x: number;
    public y: number;
    private player: any;
    private sprite: Phaser.GameObjects.Image;
    private message: string;

    constructor(scene: Phaser.Scene, x: number, y: number, player: any, message: string) {
        this.scene = scene
        this.x = x
        this.y = y
        this.player = player
        this.message = message

        this.scene.input.keyboard.on('keydown-SPACE', this.onPressSpace.bind(this))
    }

    onPressSpace() {
        if (this.scene.physics.overlap(this.sprite, this.player)) {
            alert(this.message);
        }
    }

    draw() {
        this.sprite = this.scene.physics.add.image(toTopLeft(this.x), toTopLeft(this.y), 'concrete-floor')
    }
}

export default InformationPoint