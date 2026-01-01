import * as Immutable from 'immutable';

export interface Team {
    id: string;
    name: string;
    size: number;
    initial?: string; // area
    immovable?: boolean;
}

export interface Area {
    id: string;
    name: string;
    size: number;
}

export interface Pairing {
    id: string;
    teams: string[];
}

export interface Problem {
    areas: Immutable.Map<string, Area>;
    teams: Immutable.Map<string, Team>;
    pairings: Immutable.Map<string, Pairing>;
    assignments: Immutable.Map<string, string>; // team -> area
}

export interface Summary {
    cost: number;
    penalty: number;

    numAssignedPerArea: Map<string, number>; // area -> number assigned

    moved: Moved[]; // teamIds
    violations: Violation[];
}

export interface Moved {
    team: string;
    fromArea: string;
    toArea: string;
}

export type Violation =
    UnassignedViolation
    | OverCapacityViolation
    | ImmovableViolation
    | PairingViolation

export interface ViolationBase {
    type: string;
}

export interface UnassignedViolation extends ViolationBase {
    type: "unassigned";
    team: string;
}

export interface OverCapacityViolation extends ViolationBase {
    type: "overCapacity";
    area: string;
}

export interface ImmovableViolation extends ViolationBase {
    type: "immovable";
    team: string;
}

export interface PairingViolation extends ViolationBase {
    type: "pairing";
    teams: string[];
}