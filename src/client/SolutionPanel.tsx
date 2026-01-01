import * as Immutable from 'immutable';
import * as React from 'react';
import * as ReactRedux from 'react-redux';
import wu from 'wu';
import * as m from '../model';
import * as StateUtils from '../state/StateUtils';
import * as u from '../ui.model';
import './SolutionPanel.css';

import AreaPane from '../areas/AreaPanel';

interface Props {
    problem: m.Problem;
}

interface State {
}

function stateToProps(state: u.State): Props {
    return {
        problem: state.problem,
    }
}

class SolutionPane extends React.PureComponent<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = {
        };
    }

    render() {
        return <div className="solution-pane">
            {this.props.problem.areas.valueSeq().map(area => <AreaPane key={area.id} areaId={area.id} />)}
            {<AreaPane areaId={null} />}
        </div>
    }
}


export default ReactRedux.connect(stateToProps)(SolutionPane);