export interface Team {
    name: string;
    size: number;
    initial?: string; // area
    immovable?: boolean;
}

export interface Area {
    name: string;
    size: number;
}

export interface Pairing {
    teams: string[];
}

export interface Problem {
    areas: Area[];
    teams: Team[];
    pairings: Pairing[];
    assignments?: Assignments;
}

export interface Assignments { 
    [team: string]: string; // team -> area
}
