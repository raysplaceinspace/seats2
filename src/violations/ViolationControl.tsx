import * as React from 'react';
import * as ReactRedux from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faExclamationTriangle } from '@fortawesome/free-solid-svg-icons'

import * as m from '../model';
import * as StoreProvider from '../state/StoreProvider';
import * as u from '../ui.model';
import './ViolationControl.css';

interface OwnProps {
    violation: m.Violation;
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

class ViolationControl extends React.PureComponent<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
        };
    }
    
    render() {
        const violation = this.props.violation;
        if (!violation) {
            return null;
        } else if (violation.type === "immovable") {
            return this.renderImmovable(violation);
        } else if (violation.type === "pairing") {
            return this.renderPairing(violation);
        } else if (violation.type === "overCapacity") {
            return this.renderOverCapacity(violation);
        } else if (violation.type === "unassigned") {
            return this.renderUnassigned(violation);
        } else {
            return null;
        }
    }

    private renderOverCapacity(violation: m.OverCapacityViolation) {
        const area = this.props.problem.areas.get(violation.area);
        return area && <div className="violation">
            <div className="violation-icon">
                <FontAwesomeIcon icon={faExclamationTriangle} />
            </div>
            <div className="violation-content">
                <span className="area-name">{area.name}</span> is over capacity
            </div>
        </div>
    }

    private renderUnassigned(violation: m.UnassignedViolation) {
        const team = this.props.problem.teams.get(violation.team);
        return team && <div className="violation">
            <div className="violation-icon">
                <FontAwesomeIcon icon={faExclamationTriangle} />
            </div>
            <div className="violation-content">
                <span className="team-name">{team.name}</span> is unassigned
            </div>
        </div>
    }

    private renderImmovable(violation: m.ImmovableViolation) {
        const teamId = violation.team;
        const team = this.props.problem.teams.get(teamId);
        const initial = this.props.problem.areas.get(team && team.initial);
        return team && initial && <div className="violation">
            <div className="violation-icon">
                <FontAwesomeIcon icon={faExclamationTriangle} />
            </div>
            <div className="violation-content">
                <span className="team-name">{team.name}</span> must not be moved from <span className="area-name">{initial.name}</span>
            </div>
        </div>
    }

    private renderPairing(violation: m.PairingViolation) {
        const elems = new Array<React.ReactNode>();
        for (let i = 0; i < violation.teams.length; ++i) {
            if (i > 0) {
                if (i === violation.teams.length - 1) {
                    elems.push(" and ");
                } else {
                    elems.push(", ");
                }
            }

            const teamId = violation.teams[i];
            const team = this.props.problem.teams.get(teamId);
            if (team) {
                elems.push(<span key={teamId} className="team-name">{team.name}</span>);
            }
        }
        return <div className="violation">
            <div className="violation-icon">
                <FontAwesomeIcon icon={faExclamationTriangle} />
            </div>
            <div className="violation-content">{elems} must be together</div>
        </div>
    }
}


export default ReactRedux.connect(stateToProps)(ViolationControl);