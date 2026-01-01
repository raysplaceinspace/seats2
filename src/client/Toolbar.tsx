import classNames from 'classnames';
import * as React from 'react';
import * as ReactRedux from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars, faUndo, faRedo, faCheckCircle, faExclamationTriangle, faUsers } from '@fortawesome/free-solid-svg-icons'

import * as m from '../model';
import * as SolveConnector from '../engine/SolveConnector';
import * as StateUtils from '../state/StateUtils';
import * as StoreProvider from '../state/StoreProvider';
import * as u from '../ui.model';
import './Toolbar.css';

import SolveBtn from './SolveBtn';

interface Props {
    solving: boolean;
    menu: boolean;
    hasUndo: boolean;
    hasRedo: boolean;
    summary: m.Summary;
    summaryLookup: u.SummaryLookup;
}
interface State {
}

function stateToProps(state: u.State): Props {
    return {
        solving: state.solving,
        menu: state.menu,
        hasUndo: state.undoList.length > 0,
        hasRedo: state.redoList.length > 0,
        summary: StateUtils.getSummary(state),
        summaryLookup: StateUtils.getSummaryLookup(state),
    }
}

class Toolbar extends React.PureComponent<Props, State> {
    private cancellationToken: SolveConnector.CancellationToken = null;

    constructor(props: Props) {
        super(props);
        this.state = {
        };
    }
    
    render() {
        return <div className="toolbar">
            {!this.props.menu && <button className=" flat-btn toggle-menu-btn" onClick={() => this.onToggleMenu()}><FontAwesomeIcon icon={faBars} /></button>}
            <button onClick={() => this.onAboutClick()} className="flat-btn app-title">Seating Optimizer</button>
            {this.renderUndoRedo()}
            <div className="spacer"></div>
            {this.renderMovedBtn()}
            {this.renderViolationsBtn()}
            <SolveBtn />
        </div>
    }

    private onToggleMenu() {
        const state = StoreProvider.getState();
        StoreProvider.dispatch({ type: "menu", menu: !state.menu });
    }

    private onAboutClick() {
        StoreProvider.dispatch({ type: "sidebar", sidebar: { type: "about" } });
    }

    private renderUndoRedo() {
        return <>
            <button title="Undo" className="flat-btn undo-btn" disabled={!this.props.hasUndo} onClick={() => this.onUndo()}><FontAwesomeIcon icon={faUndo} /></button>
            <button title="Redo" className="flat-btn redo-btn" disabled={!this.props.hasRedo} onClick={() => this.onRedo()}><FontAwesomeIcon icon={faRedo} /></button>
        </>
    }

    private renderMovedBtn() {
        const numMoved = this.props.summary.cost;
        const className = classNames({
            'flat-btn': true,
            'has-people-movement': numMoved > 0,
            'no-people-movement': numMoved === 0,
        });
        return <button className={className} onClick={() => this.onMovementsClick()}>
            <FontAwesomeIcon icon={faUsers} /> {numMoved} {numMoved === 1 ? "person" : "people"} moved
        </button>
    }

    private renderViolationsBtn() {
        const numViolations = this.props.summary.violations.length;
        const className = classNames({
            'flat-btn': true,
            'has-violations': numViolations > 0,
            'no-violations': numViolations === 0,
        });
        return <button className={className} onClick={() => this.onViolationsClick()}>
            <FontAwesomeIcon icon={numViolations > 0 ? faExclamationTriangle : faCheckCircle} /> {numViolations} {numViolations === 1 ? "unmet requirement" : "unmet requirements"}
        </button>
    }

    private onUndo() {
        StoreProvider.dispatch({ type: "undo" });
    }

    private onRedo() {
        StoreProvider.dispatch({ type: "redo" });
    }

    private onMovementsClick() {
        StoreProvider.dispatch({
            type: "sidebar",
            sidebar: { type: "movements" },
        });
    }

    private onViolationsClick() {
        StoreProvider.dispatch({
            type: "sidebar",
            sidebar: { type: "violations" },
        });
    }
}


export default ReactRedux.connect(stateToProps)(Toolbar);