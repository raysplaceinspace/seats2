import * as m from './model';

export interface PairingRef {
    pairingId: string;
    teamId: string;
}

export interface SummaryLookup {
    cost: number;
    penalty: number;
    numAssignedPerArea: Map<string, number>;
    moves: Map<string, m.Moved>;
    teamViolations: Map<string, m.Violation[]>;
    areaViolations: Map<string, m.Violation[]>;
}

export interface State {
    problem: m.Problem;
    undoList: m.Problem[];
    redoList: m.Problem[];

    solving?: boolean;

    menu?: boolean;
    sidebar?: Sidebar;
    
    dragging?: DraggingState;
}

export interface DraggingState {
    teamId?: string;
    fromAreaId: string;
}

export type Sidebar =
    AboutSidebar
    | ViolationSidebar
    | MovementSidebar
    | TeamSidebar
    | AreaSidebar

export interface AboutSidebar {
    type: "about";
}

export interface ViolationSidebar {
    type: "violations";
}

export interface MovementSidebar {
    type: "movements";
}

export interface TeamSidebar {
    type: "team";
    teamId: string;
}

export interface AreaSidebar {
    type: "area";
    areaId: string;
}

export type Action =
    ProblemAction
    | SolvingAction
    | UndoAction
    | RedoAction
    | SidebarAction
    | MenuAction
    | DraggingAction

export interface ProblemAction {
    type: "problem";
    problem: m.Problem;
    snapshot?: m.Problem; // Only store undo state if we're losing this snapshot
}

export interface SolvingAction {
    type: "solving";
    solving: boolean;
}

export interface UndoAction {
    type: "undo";
}

export interface RedoAction {
    type: "redo";
}

export interface SidebarAction {
    type: "sidebar";
    sidebar: Sidebar;
}

export interface MenuAction {
    type: "menu";
    menu: boolean;
}

export interface DraggingAction {
    type: "dragging";
    dragging: DraggingState;
}

export const DraggingTeamId = "application/teamId";