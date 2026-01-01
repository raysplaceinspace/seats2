import * as Immutable from 'immutable';
import * as Redux from 'redux';
import * as Convert from './Convert';
import * as Initializer from './Initializer';
import * as m from '../model';
import * as u from '../ui.model';

const store = Redux.createStore(reducer, initialState());

function initialState(): u.State {
    return {
        problem: initialProblem(),
        undoList: [],
        redoList: [],
    };
}

export function initialProblem(): m.Problem {
    return Convert.fromStorage(Initializer.generate());
}

export function getState(): u.State {
    return store.getState();
}

export function getStore() {
    return store;
}

export function dispatch(action: u.Action) {
    store.dispatch(action);
}

function reducer(state: u.State, action: u.Action): u.State {
    if (action.type === "problem") {
        if (action.problem === state.problem) {
            return state;
        }

        const MaxUndoLength = 50;

        const undoList = [...state.undoList];
        if (!action.snapshot || state.problem === action.snapshot) {
            // If there is a snapshot, then any problems which are not the snapshot are intermediate states, so don't store them in the undo list
            undoList.push(state.problem);
            while (undoList.length > MaxUndoLength) {
                undoList.shift();
            }
        }

        return {
            ...state,
            undoList,
            problem: action.problem,
            redoList: [],
        };
    } else if (action.type === "solving") {
        return { ...state, solving: action.solving };
    } else if (action.type === "undo") {
        const redoList = [...state.redoList];
        redoList.push(state.problem);

        const undoList = [...state.undoList];
        const problem = undoList.pop();

        return { ...state, undoList, problem, redoList };
    } else if (action.type === "redo") {
        const undoList = [...state.undoList];
        undoList.push(state.problem);

        const redoList = [...state.redoList];
        const problem = redoList.pop();

        return { ...state, undoList, problem, redoList };
    } else if (action.type === "menu") {
        return { ...state, menu: action.menu };
    } else if (action.type === "sidebar") {
        return { ...state, sidebar: action.sidebar };
    } else if (action.type === "dragging") {
        return { ...state, dragging: action.dragging };
    } else {
        return state;
    }
}