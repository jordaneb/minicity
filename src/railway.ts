import { toTopLeft } from './coord';
import { Coord, Direction } from './types';
import Phaser, { Geom } from 'phaser';
import _ from 'underscore';

interface RailwayStretch {
    direction: Direction,
    length: number,
    isStation?: boolean;
}

const PAUSE_AT_STATION_FOR_MS = 2500

export class Railway {
    public stretches: ReadonlyArray<RailwayStretch>;
    public y: number;
    public x: number;
    public stations: Phaser.GameObjects.Image[] = [];

    constructor(x: number, y: number, stretches: ReadonlyArray<RailwayStretch>) {
        this.x = x
        this.y = y
        this.stretches = stretches;
    }

    create(scene: Phaser.Scene) {
        this.draw(scene)
    }

    drawRail(scene: Phaser.Scene, x: number, y: number, isHorizontal: boolean, isStation: boolean) {
        const rail = scene.physics.add.image(toTopLeft(x), toTopLeft(y), 'rail')
        rail.name = "rail"

        if (isHorizontal) {
            rail.angle = 90
        }

        if (isStation) {
            this.stations = [...this.stations, rail]

            if (isHorizontal) {
                scene.add.image(toTopLeft(x), toTopLeft(y + 1), 'rail-platform')
                scene.add.image(toTopLeft(x + 1), toTopLeft(y + 1), 'rail-platform')
                scene.add.image(toTopLeft(x - 1), toTopLeft(y + 1), 'rail-platform')
            } else {
                const platformImages = [
                    scene.add.image(toTopLeft(x + 1), toTopLeft(y), 'rail-platform'),
                    scene.add.image(toTopLeft(x + 1), toTopLeft(y + 1), 'rail-platform'),
                    scene.add.image(toTopLeft(x + 1), toTopLeft(y - 1), 'rail-platform'),
                ]
                platformImages.map(platformImage => {
                    platformImage.angle = -90
                })
            }
        }
    }

    draw(scene: Phaser.Scene) {
        var currentX = this.x
        var currentY = this.y

        this.stretches.map(stretch => {
            for (var i = 0; i < stretch.length; i++) {
                const isHorizontal = stretch.direction === 'left' || stretch.direction === 'right'
                this.drawRail(scene, currentX, currentY, isHorizontal, stretch.isStation)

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
    public isAtStation: boolean = false
    public scene: Phaser.Scene
    public player: any

    constructor(railway: Railway, scene: Phaser.Scene, player: any) {
        this.railway = railway
        this.scene = scene
        this.player = player
    }

    private throttledIsAtStation = _.throttle(() => {
        this.isAtStation = true
    }, PAUSE_AT_STATION_FOR_MS + 1000)

    draw() {
        this.sprite = this.scene.physics.add.image(toTopLeft(this.railway.x), toTopLeft(this.railway.y), 'train').setInteractive()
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

    incrementStretchOrReset() {
        if (this.currentStretchIndex === this.railway.stretches.length - 1) {
            this.sprite.setX(toTopLeft(this.railway.x))
            this.sprite.setY(toTopLeft(this.railway.y))
            this.currentStretchIndex = 0
        } else {
            this.currentStretchIndex = this.currentStretchIndex + 1
        }
    }

    update() {
        const nextY = this.getNextY()
        const nextX = this.getNextX()

        if (this.scene.physics.overlap(this.sprite, this.railway.stations)) {
            this.throttledIsAtStation();
            setTimeout(() => {
                this.isAtStation = false
            }, PAUSE_AT_STATION_FOR_MS)
        }

        if (this.isAtStation) {
            this.setVelocityAndMaybePlayer(this.scene, 'x', 0, this.player);
            this.setVelocityAndMaybePlayer(this.scene, 'y', 0, this.player);
            return
        }

        if (this.currentStretch().direction === 'down' && this.sprite.y <= nextY) {
            this.sprite.angle = 180
            this.setVelocityAndMaybePlayer(this.scene, 'y', 85, this.player);
        } else if (this.currentStretch().direction === 'right' && this.sprite.x <= nextX) {
            this.sprite.angle = 90
            this.setVelocityAndMaybePlayer(this.scene, 'x', 85, this.player);
        } else if (this.currentStretch().direction === 'up' && this.sprite.y >= nextY) {
            this.sprite.angle = 0
            this.setVelocityAndMaybePlayer(this.scene, 'y', -85, this.player);
        } else if (this.currentStretch().direction === 'left' && this.sprite.x >= nextX) {
            this.sprite.angle = 270
            this.setVelocityAndMaybePlayer(this.scene, 'x', -85, this.player);
        } else {
            this.setVelocityAndMaybePlayer(this.scene, 'x', 0, this.player);
            this.setVelocityAndMaybePlayer(this.scene, 'y', 0, this.player);

            if (this.currentStretch().direction === 'down' && this.sprite.y >= nextY) {
                this.incrementStretchOrReset()
            } else if (this.currentStretch().direction === 'right' && this.sprite.x >= nextX) {
                this.incrementStretchOrReset()
            } else if (this.currentStretch().direction === 'up' && this.sprite.y <= nextY) {
                this.incrementStretchOrReset()
            } else if (this.currentStretch().direction === 'left' && this.sprite.x <= nextX) {
                this.incrementStretchOrReset()
            }
        }
    }
}