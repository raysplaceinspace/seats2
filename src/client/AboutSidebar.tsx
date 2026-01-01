import _ from 'lodash';
import * as React from 'react';
import * as ReactRedux from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTrash, faTimes } from '@fortawesome/free-solid-svg-icons'

import * as m from '../model';
import * as StateUtils from '../state/StateUtils';
import * as StoreProvider from '../state/StoreProvider';
import * as u from '../ui.model';
import './AboutSidebar.css';

interface Props {
}
interface State {
}

function stateToProps(state: u.State): Props {
    return {
    }
}

class AboutSidebar extends React.PureComponent<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
        };
    }
    
    render() {
        return <div className="about-sidebar">
            <h1>Seating Optimizer</h1>
            <p>
                Optimize your seating plan! Create <b>teams</b> and <b>areas</b> (e.g. levels of a building).
                Indicate which <b>pairs</b> of teams need to sit in the same area.
                You can set some teams to be fixed and unable to move, perhaps because they need to sit close to the server room for example.
            </p>
            <p>
                The optimizer will attempt to meet all requirements with the <b>minimum number of desk moves</b>.
            </p>
            <p>Share your results! Simply copy the URL in your address bar and send it to others.</p>
            <div className="spacer" />
            <p>Created by <b>Ray Hidayat</b></p>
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


export default ReactRedux.connect(stateToProps)(AboutSidebar);