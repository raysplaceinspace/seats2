import * as React from 'react';
import * as ReactRedux from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faUsers } from '@fortawesome/free-solid-svg-icons'

import * as m from '../model';
import * as StoreProvider from '../state/StoreProvider';
import * as u from '../ui.model';
import './MoveControl.css';

interface OwnProps {
    movement: m.Moved;
}
interface Props extends OwnProps {
    problem: m.Problem;
}
interface State {
}

function stateToProps(state: u.State, ownProps: OwnProps): Props {
    return {
        ...ownProps,
        problem: state.problem,
    }
}

class MoveControl extends React.PureComponent<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
        };
    }
    
    render() {
        const problem = this.props.problem;

        const movement = this.props.movement;
        if (!movement) {
            return null;
        }

        const team = problem.teams.get(movement.team);
        if (!team) {
            return null;
        }

        const initial = movement.fromArea;
        const assignment = movement.toArea;
        if (assignment === initial) {
            return null;
        }

        return <div className="violation">
            <div className="violation-icon movement-icon">
                <FontAwesomeIcon icon={faUsers} />
            </div>
            <div className="violation-content">
                <span className="team-name">{team.name}</span> move from {this.renderArea(initial)} to {this.renderArea(assignment)}
            </div>
        </div>
    }

    private renderArea(areaId: string) {
        const problem = this.props.problem;
        const area = problem.areas.get(areaId);

        return <span className="area-name">{area ? area.name : "Unassigned"}</span>
    }
}


export default ReactRedux.connect(stateToProps)(MoveControl);