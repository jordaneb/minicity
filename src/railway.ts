import { toTopLeft } from './coord';
import { Coord, Direction } from './types';
import Phaser, { Geom } from 'phaser';

interface RailwayStretch {
    direction: Direction,
    length: number,
    isStation?: boolean;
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

        function drawRail(x: number, y: number, isHorizontal: boolean, isStation: boolean) {
            const rail = scene.add.image(toTopLeft(currentX), toTopLeft(currentY), 'rail')

            if (isHorizontal) {
                rail.angle = 90
            }

            if (isStation) {
                if (isHorizontal) {
                    scene.add.image(toTopLeft(currentX), toTopLeft(currentY + 1), 'concrete-floor')
                    scene.add.image(toTopLeft(currentX + 1), toTopLeft(currentY + 1), 'concrete-floor')
                    scene.add.image(toTopLeft(currentX - 1), toTopLeft(currentY + 1), 'concrete-floor')
                } else {
                    scene.add.image(toTopLeft(currentX + 1), toTopLeft(currentY), 'concrete-floor')
                    scene.add.image(toTopLeft(currentX + 1), toTopLeft(currentY + 1), 'concrete-floor')
                    scene.add.image(toTopLeft(currentX + 1), toTopLeft(currentY - 1), 'concrete-floor')
                }
            }
        }

        this.stretches.map(stretch => {
            for (var i = 0; i < stretch.length; i++) {
                const isHorizontal = stretch.direction === 'left' || stretch.direction === 'right'
                drawRail(toTopLeft(currentX), toTopLeft(currentY), isHorizontal, stretch.isStation)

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
    public playerOnBoard: boolean = false

    constructor(railway: Railway) {
        this.railway = railway
    }

    draw(scene: Phaser.Scene) {
        this.sprite = scene.physics.add.image(toTopLeft(this.railway.x), toTopLeft(this.railway.y), 'train').setInteractive()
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

    setVelocityAndMaybePlayer(scene: Phaser.Scene, axis: 'x' | 'y', amount: number, player: any) {
        const playeronBoard = scene.physics.overlap(this.sprite, player)
        this.playerOnBoard = playeronBoard

        if (axis === 'x') {
            this.sprite.setVelocityX(amount)
            if (playeronBoard) {
                player.setVelocityX(amount)
            }
        } else if (axis === 'y') {
            this.sprite.setVelocityY(amount)
            if (playeronBoard) {
                player.setVelocityY(amount)
            }
        }
    }

    update(scene: Phaser.Scene, player: any) {
        const nextY = this.getNextY()
        const nextX = this.getNextX()

        if (this.currentStretch().direction === 'down' && this.sprite.y <= nextY) {
            this.sprite.angle = 180
            this.setVelocityAndMaybePlayer(scene, 'y', 50, player);
        } else if (this.currentStretch().direction === 'right' && this.sprite.x <= nextX) {
            this.sprite.angle = 90
            this.setVelocityAndMaybePlayer(scene, 'x', 50, player);
        } else if (this.currentStretch().direction === 'up' && this.sprite.y >= nextY) {
            this.sprite.angle = 0
            this.setVelocityAndMaybePlayer(scene, 'y', -50, player);
        } else if (this.currentStretch().direction === 'left' && this.sprite.x >= nextX) {
            this.sprite.angle = 270
            this.setVelocityAndMaybePlayer(scene, 'x', -50, player);
        } else {
            this.setVelocityAndMaybePlayer(scene, 'x', 0, player);
            this.setVelocityAndMaybePlayer(scene, 'y', 0, player);

            if (this.currentStretch().direction === 'down' && this.sprite.y >= nextY) {
                this.currentStretchIndex = this.currentStretchIndex + 1
            } else if (this.currentStretch().direction === 'right' && this.sprite.x >= nextX) {
                this.currentStretchIndex = this.currentStretchIndex + 1
            } else if (this.currentStretch().direction === 'up' && this.sprite.y <= nextY) {
                this.currentStretchIndex = this.currentStretchIndex + 1
            } else if (this.currentStretch().direction === 'left' && this.sprite.x <= nextX) {
                this.currentStretchIndex = this.currentStretchIndex + 1
            }
        }
    }
}