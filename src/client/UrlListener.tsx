import _ from 'lodash';
import qs from 'qs';
import * as React from 'react';
import * as ReactRedux from 'react-redux';

import * as m from '../model';
import * as u from '../ui.model';

import * as StoreProvider from '../state/StoreProvider';
import * as UrlSharing from '../core/UrlSharing';

interface Props {
  problem: m.Problem;
}

function stateToProps(state: u.State) {
  return {
    problem: state.problem,
  }
}

class UrlListener extends React.PureComponent<Props> {
    private updateUrlDebounced = _.debounce(() => this.updateUrl(), 500);
    private previous: m.Problem = null;

    componentDidMount() {
        this.readUrl();
    }

    componentDidUpdate() {
        if (this.previous !== this.props.problem) {
            this.previous = this.props.problem;

            this.updateUrlDebounced();
        }
    }

    render(): React.ReactNode {
        return null;
    }

    private readUrl() {
        const search = window.location.search;
        if (search && search.length >= 1) {
            const params = qs.parse(search.substring(1)); // Strip off the ?
            if (params && params.x) {
                try {
                    const data = params.x;
                    const problem = UrlSharing.decode(data);
                    StoreProvider.dispatch({ type: "problem", problem });
                } catch (exception) {
                    console.log("Failed to load hash as data", exception);
                }
            }
        }
    }

    private updateUrl() {
        const data = UrlSharing.encode(this.props.problem);
        window.history.replaceState(data, null, '?' + qs.stringify({
            x: data
        }));
    }
}

export default ReactRedux.connect(stateToProps)(UrlListener);
