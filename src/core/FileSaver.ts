import fileSaver from 'file-saver';
import * as m from '../model';
import * as Convert from '../state/Convert';
import * as StoreProvider from '../state/StoreProvider';

export function saveCurrentAsFile() {
    const state = StoreProvider.getState();
    saveAs(state.problem, "SeatingPlan.json");
}

export function saveAs(problem: m.Problem, fileName: string) {
    const json = JSON.stringify(Convert.toStorage(problem), null, "\t");
    const file = new File([json], fileName);
    fileSaver.saveAs(file);
}