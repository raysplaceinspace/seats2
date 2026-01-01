import * as React from 'react';
import * as ReactRedux from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faUsers, faTimes } from '@fortawesome/free-solid-svg-icons'

import * as m from '../model';
import * as StateUtils from '../state/StateUtils';
import * as StoreProvider from '../state/StoreProvider';
import * as u from '../ui.model';
import './MovementsSidebar.css';

import MoveControl from './MoveControl';

interface Props {
    problem: m.Problem;
    summary: m.Summary;
    summaryLookup: u.SummaryLookup;
}
interface State {
}

function stateToProps(state: u.State): Props {
    return {
        problem: state.problem,
        summary: StateUtils.getSummary(state),
        summaryLookup: StateUtils.getSummaryLookup(state),
    }
}

class MovementsSidebar extends React.PureComponent<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
        };
    }
    
    render() {
        const moved = this.props.summary.moved;
        if (moved.length > 0) {
            return this.renderMovements(moved);
        } else {
            return this.renderNoMovements();
        }
    }

    private renderMovements(movements: m.Moved[]) {
        return <div className="violation-pane movements-pane">
            {movements.map((v, i) => <MoveControl key={i} movement={v}/>)}
            {this.renderClose()}
        </div>
    }

    private renderNoMovements() {
        return <div className="violation-pane movements-pane">
            <div className="violations-none">
                <div className="violations-none-icon"><FontAwesomeIcon icon={faUsers}/></div>
                <div className="violations-none-label">No moves</div>
            </div>
            {this.renderClose()}
        </div>
    }

    private renderClose() {
        return <button className="close-btn" onClick={() => this.onCloseClick()}><FontAwesomeIcon icon={faTimes} /></button>
    }

    private onCloseClick() {
        StoreProvider.dispatch({ type: "sidebar", sidebar: null });
    }
}


export default ReactRedux.connect(stateToProps)(MovementsSidebar);