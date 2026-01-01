import * as React from 'react';
import { Provider } from 'react-redux';
import './index.css';
import App from './client/App';
import * as StoreProvider from './state/StoreProvider';
import { createRoot } from "react-dom/client";

const container = document.getElementById("root");
const root = createRoot(container);

root.render(
    <Provider store={StoreProvider.getStore()}>
        <App />
    </Provider>
);
