import * as Solver from './Solver';
import * as StoreProvider from '../state/StoreProvider';

export interface CancellationToken {
    cancel?: boolean;
}

export async function solve(cancellationToken: CancellationToken = {}) {
    const initialState = StoreProvider.getState();
    if (initialState.solving) {
        return;
    }

    StoreProvider.dispatch({ type: "solving", solving: true });
    try {
        const snapshot = initialState.problem; // Don't add the intermediate states to the undo list unless they are replacing the initial state

        let current = snapshot;
        await Solver.solve(initialState.problem, intermediate => {
            if (cancellationToken.cancel) {
                return false;
            }

            const currentState = StoreProvider.getState();
            if (currentState.problem !== current) {
                // Cancel the solve - the user has changed the problem through other means
                return false;
            } else if (intermediate === current) {
                // Unchanged, don't need to do anything
                return true;
            } else {
                // Replace with the new result
                current = intermediate;
                StoreProvider.dispatch({ type: "problem", problem: intermediate, snapshot });
                return true;
            }
        });

    } finally {
        StoreProvider.dispatch({ type: "solving", solving: false });
    }
}