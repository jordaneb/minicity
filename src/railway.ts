import { toTopLeft } from './coord';
import { Coord, Direction } from './types';
import Phaser from 'phaser';

interface RailwayStretch {
    direction: Direction,
    length: number
}

export class Railway {
    public stretches: ReadonlyArray<RailwayStretch>;
    public y: number;
    public x: number;

    constructor(x: number, y: number, stretches: ReadonlyArray<RailwayStretch>) {
        this.x = x
        this.y = y
        this.stretches = stretches;
    }

    create(scene: Phaser.Scene) {
        this.draw(scene)
    }

    draw(scene: Phaser.Scene) {
        var currentX = this.x
        var currentY = this.y

        this.stretches.map(stretch => {
            for (var i = 0; i < stretch.length; i++) {
                scene.add.image(toTopLeft(currentX), toTopLeft(currentY), 'concrete-floor')

                if (stretch.direction === 'up') {
                    currentY = currentY - 1
                } else if (stretch.direction === 'down') {
                    currentY = currentY + 1
                } else if (stretch.direction === 'right') {
                    currentX = currentX + 1
                } else if (stretch.direction === 'left') {
                    currentX = currentX - 1
                }
            }
        })
    }
}

export class Train {
    public railway: Railway;
    public currentStretchIndex: number = 0;
    
    public sprite: Phaser.Types.Physics.Arcade.ImageWithDynamicBody;

    constructor(railway: Railway) {
        this.railway = railway
    }

    draw(scene: Phaser.Scene) {
        this.sprite = scene.physics.add.image(toTopLeft(this.railway.x), toTopLeft(this.railway.y), 'concrete')
    }

    currentStretch() {
        return this.railway.stretches[this.currentStretchIndex]
    }

    getNextY() {
        var targetY = this.railway.y

        for (var curStretch = 0; curStretch <= this.currentStretchIndex; curStretch++) {
            const stretch = this.railway.stretches[curStretch]

            if (stretch.direction === 'down') {
                targetY = targetY + stretch.length
            } else if (stretch.direction === 'up') {
                targetY = targetY - stretch.length
            }

            if (curStretch === this.currentStretchIndex) {
                return toTopLeft(targetY)
            }
        }
    }

    getNextX() {
        var targetX = this.railway.x

        for (var curStretch = 0; curStretch <= this.currentStretchIndex; curStretch++) {
            const stretch = this.railway.stretches[curStretch]

            if (stretch.direction === 'right') {
                targetX = targetX + stretch.length
            } else if (stretch.direction === 'left') {
                targetX = targetX - stretch.length
            }

            if (curStretch === this.currentStretchIndex) {
                return toTopLeft(targetX)
            }
        }
    }

    update(scene: Phaser.Scene) {
        const nextY = this.getNextY()
        const nextX = this.getNextX()

        if (this.currentStretch().direction === 'down' && this.sprite.y <= nextY) {
            this.sprite.setVelocityY(50);
        } else if (this.currentStretch().direction === 'right' && this.sprite.x <= nextX) {
            this.sprite.setVelocityX(50);
        } else if (this.currentStretch().direction === 'up' && this.sprite.y >= nextY) {
            this.sprite.setVelocityY(-50);
        } else if (this.currentStretch().direction === 'left' && this.sprite.x >= nextX) {
            this.sprite.setVelocityX(-50);
        } else {
            this.sprite.setVelocityY(0);
            this.sprite.setVelocityX(0);

            if (this.currentStretch().direction === 'down' && this.sprite.y >= nextY) {
                this.currentStretchIndex = this.currentStretchIndex + 1
            } else if (this.currentStretch().direction === 'right' && this.sprite.x >= nextX) {
                this.currentStretchIndex = this.currentStretchIndex + 1
            } else if (this.currentStretch().direction === 'up' && this.sprite.y <= nextY) {
                this.currentStretchIndex = this.currentStretchIndex + 1
            } else if (this.currentStretch().direction === 'left' && this.sprite.x >= nextX) {
                this.currentStretchIndex = this.currentStretchIndex + 1
            }
        }
    }
}