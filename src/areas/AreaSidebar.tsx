import _ from 'lodash';
import * as React from 'react';
import * as ReactRedux from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTrash, faTimes } from '@fortawesome/free-solid-svg-icons'

import * as m from '../model';
import * as StateUtils from '../state/StateUtils';
import * as StoreProvider from '../state/StoreProvider';
import * as u from '../ui.model';
import './AreaSidebar.css';

import ViolationControl from '../violations/ViolationControl';

interface Props {
    areaId: string;
    area: m.Area;
    problem: m.Problem;
    violations?: m.Violation[];
}
interface State {
}

function stateToProps(state: u.State): Props {
    if (state.sidebar && state.sidebar.type === "area") {
        const areaId = state.sidebar.areaId;
        const summaryLookup = StateUtils.getSummaryLookup(state);
        return {
            areaId,
            area: state.problem.areas.get(areaId),
            problem: state.problem,
            violations: summaryLookup.areaViolations.get(areaId),
        }
    } else {
        return {
            areaId: null,
            area: null,
            problem: state.problem,
        };
    }
}

class AreaSidebar extends React.PureComponent<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
        };
    }
    
    render() {
        const area = this.props.area;
        if (!area) {
            return null;
        }

        return <div className="area-sidebar">
            {this.renderEdit(area)}
            {this.renderViolations(area)}
            <div className="spacer" />
            {this.renderDelete(area)}
            {this.renderClose()}
        </div>
    }

    private renderEdit(area: m.Area) {
        return <div className="area-editor">
            <div className="field-row">
                <input className="field area-sidebar-title" type="text" value={area.name} onChange={(ev) => this.updateArea({ name: ev.target.value })} />
            </div>
            <div className="field-row">
                <div className="field-label">People</div>
                <input className="field" type="number" value={area.size} onChange={(ev) => this.updateArea({ size: parseInt(ev.target.value) || 0 })} />
            </div>
        </div>
    }

    private renderDelete(area: m.Area) {
        return <div className="action-row">
            <button className="raised-btn delete-btn" onClick={() => this.deleteArea(area.id)}><FontAwesomeIcon icon={faTrash} /> Delete</button>
        </div>
    }

    private renderViolations(area: m.Area) {
        const violations = this.props.violations;
        if (violations) {
            return <div className="area-violations">
                {violations.map((v, i) => <ViolationControl key={i} violation={v} />)}
            </div>
        } else {
            return null;
        }
    }

    private renderClose() {
        return <button className="close-btn" onClick={() => this.onCloseClick()}><FontAwesomeIcon icon={faTimes} /></button>
    }

    private onCloseClick() {
        StoreProvider.dispatch({ type: "sidebar", sidebar: null });
    }

    private updateArea(update: Partial<m.Area>) {
        const area: m.Area = {
            ...this.props.area,
            ...update,
        };

        const state = StoreProvider.getState();
        const problem: m.Problem = {
            ...state.problem,
            areas: state.problem.areas.set(area.id, area),
        };
        StoreProvider.dispatch({ type: "problem", problem });
    }

    private deleteArea(areaId: string) {
        const state = StoreProvider.getState();
        const problem: m.Problem = {
            ...state.problem,
            teams: state.problem.teams.map(t => t.initial === areaId ? { ...t, initial: null } : t),
            areas: state.problem.areas.delete(areaId),
            assignments: state.problem.assignments.filter((a, t) => a !== areaId),
        };
        StoreProvider.dispatch({ type: "problem", problem });
        StoreProvider.dispatch({ type: "sidebar", sidebar: null });
    }
}


export default ReactRedux.connect(stateToProps)(AreaSidebar);