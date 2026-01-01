import classNames from 'classnames';
import * as Immutable from 'immutable';
import * as React from 'react';
import * as ReactRedux from 'react-redux';
import wu from 'wu';
import * as m from '../model';
import * as StateUtils from '../state/StateUtils';
import * as StoreProvider from '../state/StoreProvider';
import * as u from '../ui.model';
import './TeamControl.css';

interface OwnProps {
    teamId: string;
}

interface Props extends OwnProps {
    selected: boolean;
    team: m.Team;
    problem: m.Problem;
    summaryLookup: u.SummaryLookup;
}

interface State {
}

function stateToProps(state: u.State, ownProps: OwnProps): Props {
    return {
        ...ownProps,
        selected: state.sidebar && state.sidebar.type === "team" && state.sidebar.teamId === ownProps.teamId,
        team: state.problem.teams.get(ownProps.teamId),
        problem: state.problem,
        summaryLookup: StateUtils.getSummaryLookup(state),
    }
}

class TeamPane extends React.PureComponent<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
        };
    }

    render() {
        const team = this.props.team;
        if (!team) {
            return null;
        }

        const summaryLookup = this.props.summaryLookup;
        const className = classNames({
            "team": true,
            "team-moved": summaryLookup.moves.has(team.id),
            "team-has-violations": summaryLookup.teamViolations.has(team.id),
            "selected": this.props.selected,
        });
        return <div
            className={className}

            onMouseUp={() => this.onMouseUp()}

            draggable={true}
            onDragStart={(ev) => this.onDragStart(ev)}
            onDragEnd={(ev) => this.onDragEnd(ev)}
            >

            <span className="team-name">{team.name}</span> <span className="team-size">({team.size})</span>
        </div>
    }

    private onDragStart(ev: React.DragEvent) {
        const state = StoreProvider.getState();

        const teamId = this.props.teamId;
        const areaId = state.problem.assignments.get(teamId);

        ev.dataTransfer.effectAllowed = "move";
        ev.dataTransfer.setData(u.DraggingTeamId, teamId);

        StoreProvider.dispatch({ type: "dragging", dragging: { teamId, fromAreaId: areaId } });
    }

    private onDragEnd(ev: React.DragEvent) {
        StoreProvider.dispatch({ type: "dragging", dragging: null });
    }

    private onMouseUp() {
        StoreProvider.dispatch({
            type: "sidebar",
            sidebar: {
                type: "team",
                teamId: this.props.teamId,
            },
        });
    }
}


export default ReactRedux.connect(stateToProps)(TeamPane);