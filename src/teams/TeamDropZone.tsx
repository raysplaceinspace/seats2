import classNames from 'classnames';
import * as React from 'react';
import * as ReactRedux from 'react-redux';
import * as m from '../model';
import * as StoreProvider from '../state/StoreProvider';
import * as u from '../ui.model';
import './TeamDropZone.css';

interface OwnProps {
    areaId: string;
}
interface Props extends OwnProps {
    dragging: u.DraggingState;
}
interface State {
    draggingOver: boolean;
}

function stateToProps(state: u.State, ownProps: OwnProps) {
    return {
        ...ownProps,
        dragging: state.dragging,
    };
}

class DropZone extends React.PureComponent<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
            draggingOver: false,
        };
    }
    render() {
        const dragging = this.props.dragging;
        if (!dragging) {
            return null;
        }

        if (dragging.fromAreaId === this.props.areaId) {
            return null;
        }

        const className = classNames({
            'team-drop-zone': true,
            'dragging-over': this.state.draggingOver,
        });
        return <div
            className={className}
            onDragEnter={(ev) => this.onDragEnter(ev)}
            onDragOver={(ev) => this.onDragOver(ev)}
            onDragLeave={(ev) => this.onDragLeave(ev)}
            onDrop={(ev) => this.onDrop(ev)}
            >

            {this.props.children}
        </div>
    }

    private onDragEnter(ev: React.DragEvent) {
        this.setState({ draggingOver: true });
    }

    private onDragOver(ev: React.DragEvent) {
        // Allow drop here
        ev.preventDefault();
        ev.dataTransfer.dropEffect = "move";
    }

    private onDragLeave(ev: React.DragEvent) {
        this.setState({ draggingOver: false });
    }

    private onDrop(ev: React.DragEvent) {
        const state = StoreProvider.getState();
        const teamId = ev.dataTransfer.getData(u.DraggingTeamId);
        if (teamId
            && state.problem.teams.some(t => t.id === teamId)
            && state.problem.assignments.get(teamId) !== this.props.areaId) {

            ev.preventDefault();

            StoreProvider.dispatch({ type: "dragging", dragging: null });
            StoreProvider.dispatch({
                type: "problem",
                problem: {
                    ...state.problem,
                    assignments: state.problem.assignments.set(teamId, this.props.areaId),
                },
            });
        }
    }
}

export default ReactRedux.connect(stateToProps)(DropZone);