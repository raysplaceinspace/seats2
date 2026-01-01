import * as React from 'react';
import * as ReactRedux from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheckCircle, faTimes } from '@fortawesome/free-solid-svg-icons'

import * as m from '../model';
import * as StateUtils from '../state/StateUtils';
import * as StoreProvider from '../state/StoreProvider';
import * as u from '../ui.model';
import './ViolationSidebar.css';

import ViolationControl from './ViolationControl';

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

class ViolationPane extends React.PureComponent<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
        };
    }
    
    render() {
        const violations = this.props.summary.violations;
        if (violations.length > 0) {
            return this.renderViolations(violations);
        } else {
            return this.renderNoViolations();
        }
    }

    private renderViolations(violations: m.Violation[]) {
        return <div className="violation-pane">
            {violations.map((v, i) => <ViolationControl key={i} violation={v}/>)}
            {this.renderClose()}
        </div>
    }

    private renderNoViolations() {
        return <div className="violation-pane">
            <div className="violations-none">
                <div className="violations-none-icon"><FontAwesomeIcon icon={faCheckCircle}/></div>
                <div className="violations-none-label">No unmet requirements!</div>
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


export default ReactRedux.connect(stateToProps)(ViolationPane);