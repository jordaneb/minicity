export type BlockType = 'grass' | 'dirt' | 'concrete' | 'concrete-floor' | 'water' | 'none'

export interface Block {
    type: BlockType;
    solid: boolean;
}

export interface Coord {
    x: number;
    y: number;
}

export type Direction = 'up' | 'down' | 'left' | 'right';

export type Schematic = ReadonlyArray<ReadonlyArray<Block>>