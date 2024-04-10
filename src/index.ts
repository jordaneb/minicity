import Phaser from "phaser";
import { Block, Schematic } from './types';
import { Railway, Train } from './railway';
import { tileSize, yLimit, xLimit } from './const';
import { garden, river, smallHouse, trainStation } from './schematics';
import { fromTopLeft, toTopLeft } from "./coord";
import InformationPoint from "./information-point";

var player;
var solidBlocks;
var cursors;
var railway: Railway;
var train: Train;
var informationPoints: InformationPoint[] = []

class MiniCity extends Phaser.Scene {
    preload() {
        this.load.setBaseURL((typeof __BUILDTIME__ENVIRONMENT !== 'undefined' && __BUILDTIME__ENVIRONMENT === 'dev') ? 'http://localhost:3000/static/' : 'https://interactive-demo.apps.edbrn.com/static/')
    
        this.load.image('circle', 'circle.webp');
        this.load.image('dirt', 'dirt.png');
        this.load.image('concrete', 'concrete.png');
        this.load.image('concrete-floor', 'concrete-floor.png');
        this.load.image('rail', 'rail.png');
        this.load.image('rail-corner', 'rail-corner.png');
        this.load.image('rail-platform', 'rail-platform.png');
        this.load.image('train', 'train.png');
        this.load.image('water', 'water.gif');
        this.load.image('grass', 'grass.png');
        this.load.image('fence', 'fence.png');
        this.load.image('info-point', 'info-point.png');

        solidBlocks = this.physics.add.staticGroup();
    }

    drawGround() {
        for (var row = 0; row < xLimit / tileSize; row++) {
            for (var col = 0; col < yLimit / tileSize; col++) {
                this.add.image(row * tileSize, col * tileSize, 'grass');
            }
        }
    }

    drawBlock(x: number, y: number, block: Block) {
        if (block.type !== 'none') {
            var blockCreated

            if (block.solid) {
                blockCreated = solidBlocks.create(toTopLeft(x), toTopLeft(y), block.type)
            } else {
                blockCreated = this.add.image(toTopLeft(x), toTopLeft(y), block.type)
            }

            if (block.horizontal) {
                blockCreated.angle = 90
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
        player = this.physics.add.sprite(300, 300, 'circle');
        player.setX(toTopLeft(7))
        player.setY(toTopLeft(5))
        player.setScale(0.05);
        player.setDepth(100)
        player.setInteractive()

        this.cameras.main.setZoom(1.5)
        
        this.physics.add.collider(player, solidBlocks);

        this.drawGround();
        this.drawBuilding(5, 4, trainStation)
        this.drawBuilding(5, 11, smallHouse)
        this.drawBuilding(10, 11, smallHouse)
        this.drawBuilding(2, 18, garden)
        this.drawBuilding(14, 0, river);

        railway = new Railway(3, 3, [
            {direction: 'right', length: 4},
            {direction: 'right', length: 1, isStation: true},
            {direction: 'right', length: 14},
            {direction: 'down', length: 8},
            {direction: 'down', length: 1, isStation: true},
            {direction: 'down', length: 10},
            {direction: 'left', length: 11},
            {direction: 'up', length: 5},
            {direction: 'left', length: 3},
            {direction: 'left', length: 1, isStation: true},
            {direction: 'left', length: 4},
            {direction: 'up', length: 14},
        ])
        railway.draw(this)

        train = new Train(railway, this, player)
        train.draw()

        informationPoints = [
            new InformationPoint(this, 7, 6, player, "Welcome. This is an interactive world (albeit very basic). You can ride the train - just wait for it at a station and step aboard when it stops moving."),
        ]
        informationPoints.map(informationPoint => informationPoint.draw())
    
        if (this.input.keyboard) {
            cursors = this.input.keyboard.createCursorKeys();
        }
    }
    
    update() {
        train.update()

        console.log(fromTopLeft(player.x), fromTopLeft(player.y))
        
        if (!train.playerOnBoard || (train.playerOnBoard && train.isAtStation)) {
            if (cursors.left.isDown && player.x >= 0) {
                player.setVelocityX(-42);
            }
            else if (cursors.right.isDown && player.x <= xLimit) {
                player.setVelocityX(42);
            }
            else if (cursors.up.isDown && player.y <= yLimit) {
                player.setVelocityY(-42);
            }
            else if (cursors.down.isDown && player.y >= 0) {
                player.setVelocityY(42);
            }
            else {
                if (!train.playerOnBoard) {
                    player.setVelocityX(0);
                    player.setVelocityY(0);
                }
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