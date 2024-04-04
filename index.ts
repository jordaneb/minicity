import Phaser from "phaser";

var player;
var solidBlocks;
var cursors;

const tileSize = 16;

var yLimit = tileSize * 25;
var xLimit = tileSize * 25;

type BlockType = 'dirt' | 'concrete' | 'concrete-floor' | 'none'

interface Block {
    type: BlockType;
    solid: boolean;
}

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
            })
        })
    }
    
    create() {
        player = this.physics.add.sprite(300, 300, 'circle');
        player.setScale(0.05);
        player.setDepth(100)
        this.physics.add.collider(player, solidBlocks);

        this.drawGround();
        this.drawBuilding(10, 15, concreteShack)
    
        if (this.input.keyboard) {
            cursors = this.input.keyboard.createCursorKeys();
        }
    }
    
    update() {
        if (cursors.left.isDown && player.x >= 0) {
            player.setVelocityX(-100); //go left
        }
        else if (cursors.right.isDown && player.x <= xLimit) {
            player.setVelocityX(100); //go right
        }
        else if (cursors.up.isDown && player.y <= yLimit) {
            player.setVelocityY(-100); //go right
        }
        else if (cursors.down.isDown && player.y >= 0) {
            player.setVelocityY(100); //go right
        }
        else {
            player.setVelocityX(0); //don't move left or right
            player.setVelocityY(0);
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