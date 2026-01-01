import classNames from 'classnames';
import * as React from 'react';
import * as ReactRedux from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus, faPowerOff, faFolderOpen, faSave, faTimes } from '@fortawesome/free-solid-svg-icons'

import * as Fountain from '../state/Fountain';
import * as FileLoader from '../core/FileLoader';
import * as FileSaver from '../core/FileSaver';
import * as m from '../model';
import * as StateUtils from '../state/StateUtils';
import * as StoreProvider from '../state/StoreProvider';
import * as u from '../ui.model';
import './NavBar.css';

interface Props {
}
interface State {
}

function stateToProps(state: u.State): Props {
    return {
    }
}

class NavBar extends React.PureComponent<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
        };
    }
    
    render() {
        return <div className="navbar">
            <button className="flat-btn toggle-menu-btn" onClick={() => this.onToggleMenu()}>
                <FontAwesomeIcon className="nav-item-icon" icon={faTimes} />
            </button>
            <button className="flat-btn" onClick={() => this.onAddTeamClick()}>
                <FontAwesomeIcon className="nav-item-icon" icon={faPlus} />
                <span className="nav-item-label">Add Team</span>
            </button>
            <button className="flat-btn" onClick={() => this.onAddAreaClick()}>
                <FontAwesomeIcon className="nav-item-icon" icon={faPlus} />
                <span className="nav-item-label">Add Area</span>
            </button>
            <div className="spacer" />
            <button title="Reset everything to initial state" className="flat-btn" onClick={() => this.onNewClick()}>
                <FontAwesomeIcon className="nav-item-icon" icon={faPowerOff} />
                <span className="nav-item-label">Reset</span>
            </button>
            <button title="Load from file" className="flat-btn load-btn" onClick={() => FileLoader.requestOpenFile()}>
                <FontAwesomeIcon className="nav-item-icon" icon={faFolderOpen} />
                <span className="nav-item-label">Load</span>
            </button>
            <button title="Save to file" className="flat-btn save-btn" onClick={() => FileSaver.saveCurrentAsFile()}>
                <FontAwesomeIcon className="nav-item-icon" icon={faSave} />
                <span className="nav-item-label">Save</span>
            </button>
        </div>
    }

    private onAddTeamClick() {
        const newTeam: m.Team = {
            id: `team${Fountain.next()}`,
            name: "New Team",
            size: 1,
        };

        const state = StoreProvider.getState();

        const problem: m.Problem = {
            ...state.problem,
            teams: state.problem.teams.set(newTeam.id, newTeam),
        };
        StoreProvider.dispatch({ type: "problem", problem });

        StoreProvider.dispatch({
            type: "sidebar",
            sidebar: {
                type: "team",
                teamId: newTeam.id,
            },
        });
    }
    
    private onAddAreaClick() {
        const newArea: m.Team = {
            id: `area${Fountain.next()}`,
            name: "New Area",
            size: 1,
        };

        const state = StoreProvider.getState();

        const problem: m.Problem = {
            ...state.problem,
            areas: state.problem.areas.set(newArea.id, newArea),
        };
        StoreProvider.dispatch({ type: "problem", problem });

        StoreProvider.dispatch({
            type: "sidebar",
            sidebar: {
                type: "area",
                areaId: newArea.id,
            },
        });
    }

    private onToggleMenu() {
        const state = StoreProvider.getState();
        StoreProvider.dispatch({ type: "menu", menu: !state.menu });
    }

    private onNewClick() {
        StoreProvider.dispatch({
            type: "problem",
            problem: StoreProvider.initialProblem(),
        });
    }
}


export default ReactRedux.connect(stateToProps)(NavBar);