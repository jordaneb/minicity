import Phaser from "phaser";
import { Block } from './types';
import { Railway, Train } from './railway';

var player;
var solidBlocks;
var cursors;
var railway: Railway;
var train: Train;

const tileSize = 16;

var yLimit = tileSize * 35;
var xLimit = tileSize * 35;

type Schematic = ReadonlyArray<ReadonlyArray<Block>>

const concreteShack: Schematic = [
    [
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true}
    ],
    [
        {type: 'concrete', solid: true},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false}
    ],
    [
        {type: 'concrete', solid: true},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete', solid: true}
    ],
    [
        {type: 'concrete', solid: true},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete-floor', solid: false},
        {type: 'concrete', solid: true}
    ],
    [
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true},
        {type: 'concrete', solid: true}
    ],
]

class MiniCity extends Phaser.Scene {
    preload() {
        this.load.setBaseURL("http://localhost:3000/static/")
    
        this.load.image('circle', 'circle.webp');
        this.load.image('dirt', 'dirt.png');
        this.load.image('concrete', 'concrete.png');
        this.load.image('concrete-floor', 'concrete-floor.png');
        this.load.image('rail', 'rail.png');
        this.load.image('train', 'train.png');

        solidBlocks = this.physics.add.staticGroup();
    }

    drawGround() {
        for (var row = 0; row < xLimit / tileSize; row++) {
            for (var col = 0; col < yLimit / tileSize; col++) {
                this.add.image(row * tileSize, col * tileSize, 'dirt');
            }
        }
    }

    drawBlock(x: number, y: number, block: Block) {
        if (block.type !== 'none') {
            if (block.solid) {
                solidBlocks.create(x * 16, y * 16, block.type)
            } else {
                this.add.image(x * 16, y * 16, block.type)
            }
        }
    }

    drawBuilding(x: number, y: number, schematic: Schematic) {
        const firstRowLength = schematic[0].length
        schematic.map(row => {
            if (row.length !== firstRowLength) {
                throw new Error("All rows must be the same length for schematics.");
            }
        })

        schematic.map((row, rowIndex) => {
            row.map((block, colIndex) => {
                this.drawBlock(x + rowIndex, y + colIndex, block)
            });
        });
    }
    
    create() {
        player= this.physics.add.sprite(300, 300, 'circle');
        player.setScale(0.05);
        player.setDepth(100)
        player.setInteractive()
        this.physics.add.collider(player, solidBlocks);

        this.drawGround();
        this.drawBuilding(10, 15, concreteShack)

        railway = new Railway(1, 1, [
            {direction: 'down', length: 6},
            {direction: 'right', length: 3},
            {direction: 'right', length: 1, isStation: true},
            {direction: 'right', length: 2},
            {direction: 'up', length: 2},
            {direction: 'up', length: 1, isStation: true},
            {direction: 'up', length: 2},
            {direction: 'left', length: 5},
        ])
        railway.draw(this)

        train = new Train(railway)
        train.draw(this)
    
        if (this.input.keyboard) {
            cursors = this.input.keyboard.createCursorKeys();
        }
    }
    
    update() {
        train.update(this, player)
        
        if (cursors.left.isDown && player.x >= 0) {
            player.setVelocityX(-100);
        }
        else if (cursors.right.isDown && player.x <= xLimit) {
            player.setVelocityX(100);
        }
        else if (cursors.up.isDown && player.y <= yLimit) {
            player.setVelocityY(-100);
        }
        else if (cursors.down.isDown && player.y >= 0) {
            player.setVelocityY(100);
        }
        else {
            if (!train.playerOnBoard) {
                player.setVelocityX(0);
                player.setVelocityY(0);
            }
        }

        this.cameras.main.centerOn(player.x, player.y);
    }
}

const config = {
    type: Phaser.AUTO,
    width: 600,
    height: 600,
    physics: {
        default: 'arcade',
        arcade: {
            debug: false
        }
    },
    scene: MiniCity
}

const game = new Phaser.Game(config);