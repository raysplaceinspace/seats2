import classNames from 'classnames';
import * as React from 'react';
import * as ReactRedux from 'react-redux';

import * as m from '../model';
import * as SolveConnector from '../engine/SolveConnector';
import * as StoreProvider from '../state/StoreProvider';
import * as u from '../ui.model';
import './SolveBtn.css';

interface Props {
    solving: boolean;
}
interface State {
    hovering?: boolean;
}

function stateToProps(state: u.State): Props {
    return {
        solving: state.solving,
    }
}

class SolveBtn extends React.PureComponent<Props, State> {
    private cancellationToken: SolveConnector.CancellationToken = null;

    constructor(props: Props) {
        super(props);
        this.state = {
        };
    }

    render() {
        const className = classNames({
            'raised-btn': true,
            'solve-btn': true,
            'hovering': this.state.hovering,
            'solving': this.props.solving,
        });
        return <button
            className={className}
            onClick={() => this.onClick()}
            onMouseEnter={() => this.onMouseEnter()}
            onMouseLeave={() => this.onMouseLeave()}
            >
            {this.props.solving
                ? (this.state.hovering ? "Cancel" : "Optimizing...")
                : "Optimize!"}
        </button>
    }

    private onClick() {
        if (this.props.solving) {
            if (this.cancellationToken) {
                this.cancellationToken.cancel = true;
            }
        } else {
            this.cancellationToken = {};
            SolveConnector.solve(this.cancellationToken);
        }
    }

    private onMouseEnter() {
        this.setState({ hovering: true });
    }

    private onMouseLeave() {
        this.setState({ hovering: false });
    }
}


export default ReactRedux.connect(stateToProps)(SolveBtn);