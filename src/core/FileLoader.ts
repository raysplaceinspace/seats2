import * as Convert from '../state/Convert';
import * as StoreProvider from '../state/StoreProvider';

export function requestOpenFile() {
    const elem = document.createElement("input");
    elem.setAttribute("type", "file");
    elem.onchange = () => {
        const file = elem.files[0];
        if (file) {
            openFile(file);
        }
    }
    elem.click();
}

export function openFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
        const json = JSON.parse(reader.result as string);
        const problem = Convert.fromStorage(json);
        StoreProvider.dispatch({ type: "problem", problem });
    }
    reader.readAsText(file);
}