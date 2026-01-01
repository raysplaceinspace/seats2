import _ from 'lodash';
import * as React from 'react';
import * as ReactRedux from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTrash, faTimes } from '@fortawesome/free-solid-svg-icons'

import * as Fountain from '../state/Fountain';
import * as m from '../model';
import * as StateUtils from '../state/StateUtils';
import * as StoreProvider from '../state/StoreProvider';
import * as u from '../ui.model';
import './TeamSidebar.css';

import MoveControl from '../movements/MoveControl';
import ViolationControl from '../violations/ViolationControl';

const OptionYes = "yes";
const OptionNo = "no";
const OptionUnassigned = "unassigned";

interface Props {
    teamId: string;
    team: m.Team;
    problem: m.Problem;
    movement?: m.Moved;
    pairings?: u.PairingRef[];
    violations?: m.Violation[];
}
interface State {
}

function stateToProps(state: u.State): Props {
    if (state.sidebar && state.sidebar.type === "team") {
        const teamId = state.sidebar.teamId;
        const pairingLookup = StateUtils.getPairingLookup(state);
        const summaryLookup = StateUtils.getSummaryLookup(state);
        return {
            teamId,
            team: state.problem.teams.get(teamId),
            problem: state.problem,
            movement: summaryLookup.moves.get(teamId),
            pairings: pairingLookup.get(teamId),
            violations: summaryLookup.teamViolations.get(teamId),
        }
    } else {
        return {
            teamId: null,
            team: null,
            problem: state.problem,
        };
    }
}

function omitUnassigned(areaId: string) {
    if (areaId == OptionUnassigned) {
        return null;
    } else {
        return areaId;
    }
}

class TeamSidebar extends React.PureComponent<Props, State> {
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

        return <div className="team-sidebar">
            {this.renderEdit(team)}
            {this.renderPairings(team)}
            {this.renderMove(team)}
            {this.renderViolations(team)}
            <div className="spacer" />
            {this.renderDelete(team)}
            {this.renderClose()}
        </div>
    }

    private renderEdit(team: m.Team) {
        const problem = this.props.problem;
        const areas = problem.areas;
        const initial = areas.get(team.initial);
        return <div className="team-editor">
            <div className="field-row">
                <input className="field team-sidebar-title" type="text" value={team.name} onChange={(ev) => this.updateTeam({ name: ev.target.value })} />
            </div>
            <div className="field-row">
                <div className="field-label">People</div>
                <input className="field" type="number" value={team.size} onChange={(ev) => this.updateTeam({ size: parseInt(ev.target.value) || 0 })} />
            </div>
            <div className="field-row">
                <div className="field-label">Currently</div>
                <select className="field" value={team.initial || OptionUnassigned} onChange={(ev) => this.updateTeam({ initial: omitUnassigned(ev.target.value) })}>
                    {areas.valueSeq().map(area => <option key={area.id} value={area.id}>{area.name}</option>)}
                    <option value={OptionUnassigned}>Unassigned</option>
                </select>
            </div>
            {initial && <div className="field-row">
                <div className="field-label">Movable</div>
                <select className="field" value={team.immovable ? OptionNo : OptionYes} onChange={(ev) => this.updateTeam({ immovable: ev.target.value === OptionNo })}>
                    <option value={OptionYes}>Yes</option>
                    <option value={OptionNo}>No</option>
                </select>
            </div>}
        </div>
    }

    private renderMove(team: m.Team) {
        const problem = this.props.problem;
        const areas = problem.areas;
        const assigned = problem.assignments.get(team.id);
        const movement = this.props.movement;
        return <div className="team-move-to">
            <div className="field-row">
                <div className="field-label">Move to</div>
                <select className="field" value={assigned || OptionUnassigned} onChange={(ev) => this.updateAssignment(omitUnassigned(ev.target.value))}>
                    {areas.valueSeq().map(area => <option key={area.id} value={area.id}>{area.name}</option>)}
                    <option value={OptionUnassigned}>Unassigned</option>
                </select>
            </div>
            {movement && <MoveControl movement={movement} />}
        </div>
    }

    private renderPairings(team: m.Team) {
        return <div className="team-pairings">
            {this.renderExistingPairings(team)}
            {this.renderNewPairing(team)}
        </div>
    }

    private renderExistingPairings(team: m.Team) {
        const allTeams = this.props.problem.teams;
        const pairings = this.props.pairings;
        return pairings && pairings.map(pair => <div key={pair.pairingId} className="field-row">
            <div className="field-label">Close to</div>
            <div className="field field-readonly">{allTeams.get(pair.teamId).name}</div>
            <button className="field-action" onClick={() => this.deletePairing(pair.pairingId)}><FontAwesomeIcon icon={faTrash} /></button>
        </div>)
    }

    private renderNewPairing(team: m.Team) {
        const problem = this.props.problem;
        const teams = StateUtils.getAlphabeticalTeams(problem.teams);
        return <div className="field-row">
            <div className="field-label">Close to</div>
            <select className="field" value={OptionUnassigned} onChange={(ev) => this.createPairing(omitUnassigned(ev.target.value))}>
                <option value={OptionUnassigned}></option>
                {teams.filter(t => t.id !== team.id).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
        </div>
    }

    private renderViolations(team: m.Team) {
        const violations = this.props.violations;
        if (violations) {
            return <div className="team-violations">
                {violations.map((v, i) => <ViolationControl key={i} violation={v} />)}
            </div>
        } else {
            return null;
        }
    }

    private renderDelete(team: m.Team) {
        return <div className="action-row">
            <button className="raised-btn delete-btn" onClick={() => this.deleteTeam(team.id)}><FontAwesomeIcon icon={faTrash} /> Delete</button>
        </div>
    }

    private renderClose() {
        return <button className="close-btn" onClick={() => this.onCloseClick()}><FontAwesomeIcon icon={faTimes} /></button>
    }

    private onCloseClick() {
        StoreProvider.dispatch({ type: "sidebar", sidebar: null });
    }

    private updateTeam(update: Partial<m.Team>) {
        const team = {
            ...this.props.team,
            ...update,
        };

        const state = StoreProvider.getState();
        const problem: m.Problem = {
            ...state.problem,
            teams: state.problem.teams.set(team.id, team),
        };
        StoreProvider.dispatch({ type: "problem", problem });
    }

    private deleteTeam(teamId: string) {
        const state = StoreProvider.getState();
        const problem: m.Problem = {
            ...state.problem,
            teams: state.problem.teams.delete(teamId),
            pairings: state.problem.pairings.filter(p => p.teams.every(t => t !== teamId)),
            assignments: state.problem.assignments.delete(teamId),
        };
        StoreProvider.dispatch({ type: "problem", problem });
        StoreProvider.dispatch({ type: "sidebar", sidebar: null });
    }

    private updateAssignment(areaId: string) {
        const state = StoreProvider.getState();
        const problem: m.Problem = {
            ...state.problem,
            assignments: state.problem.assignments.set(this.props.teamId, areaId),
        };
        StoreProvider.dispatch({ type: "problem", problem });
    }

    private createPairing(otherTeamId: string) {
        const teamId = this.props.teamId;
        if (!(teamId && otherTeamId)) {
            return;
        }

        const pairing: m.Pairing = {
            id: `pairing${Fountain.next()}`,
            teams: [this.props.teamId, otherTeamId],
        };

        const state = StoreProvider.getState();
        const problem: m.Problem = {
            ...state.problem,
            pairings: state.problem.pairings.set(pairing.id, pairing),
        };
        StoreProvider.dispatch({ type: "problem", problem });
    }

    private deletePairing(pairingId: string) {
        const state = StoreProvider.getState();
        const problem: m.Problem = {
            ...state.problem,
            pairings: state.problem.pairings.delete(pairingId),
        };
        StoreProvider.dispatch({ type: "problem", problem });
    }
}


export default ReactRedux.connect(stateToProps)(TeamSidebar);