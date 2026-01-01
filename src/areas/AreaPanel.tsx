import classNames from 'classnames';
import * as Immutable from 'immutable';
import * as React from 'react';
import * as ReactRedux from 'react-redux';
import * as m from '../model';
import * as StateUtils from '../state/StateUtils';
import * as StoreProvider from '../state/StoreProvider';
import * as u from '../ui.model';
import './AreaPanel.css';

import TeamDropZone from '../teams/TeamDropZone';
import TeamPane from '../teams/TeamControl';

interface OwnProps {
    areaId: string;
}
interface Props extends OwnProps {
    area: m.Area;
    teamIds: string[];
    problem: m.Problem;
    summaryLookup: u.SummaryLookup;
}

interface State {
}

function stateToProps(state: u.State, ownProps: OwnProps): Props {
    const assignedToAreaLookup = StateUtils.getAssignedToAreaLookup(state);
    return {
        ...ownProps,
        area: state.problem.areas.get(ownProps.areaId),
        teamIds: assignedToAreaLookup.get(ownProps.areaId),
        problem: state.problem,
        summaryLookup: StateUtils.getSummaryLookup(state),
    }
}

class AreaPane extends React.PureComponent<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
        };
    }

    render() {
        const area = this.props.area;
        const numAssigned = this.props.summaryLookup.numAssignedPerArea.get(this.props.areaId) || 0;
        const remaining = area ? area.size - numAssigned : 0;

        const className = classNames({
            'area': true,
            'area-over-capacity': remaining < 0,
        });
        return <div
            className={className}
            >

            {this.renderLabel(remaining)}
            {this.renderTeams()}

            <TeamDropZone areaId={area ? area.id : null} />
        </div>
    }

    private renderLabel(remaining: number) {
        const area = this.props.area;
        if (area) {
            return <span className="area-label" onClick={() => this.onClick(area)}>
                <span className="area-name-row">
                    <span className="area-name">{area.name}</span>
                </span>
                {remaining >= 0
                    ? <span className="area-remaining">{remaining} {remaining === 1 ? "seat" : "seats"} available</span>
                    : <span className="area-remaining">{-remaining} over capacity</span>}
            </span>
        } else {
            return <span className="area-label">
                <span className="area-name-row">
                    <span className="area-name">Unassigned</span>
                </span>
            </span>
        }
    }

    private onClick(area: m.Area) {
        if (area) {
            StoreProvider.dispatch({
                type: "sidebar",
                sidebar: {
                    type: "area",
                    areaId: area.id,
                },
            });
        }
    }

    private renderTeams() {
        const teamIds = this.props.teamIds || [];

        return <span className="area-teams">
            {teamIds.map(teamId => <TeamPane key={teamId} teamId={teamId} />)}
        </span>
    }
}


export default ReactRedux.connect(stateToProps)(AreaPane);