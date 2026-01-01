import classNames from 'classnames';
import * as React from 'react';
import * as ReactRedux from 'react-redux';
import * as m from '../model';
import * as u from '../ui.model';
import './App.css';

import * as FileLoader from '../core/FileLoader';

import AboutSidebar from './AboutSidebar';
import AreaSidebar from '../areas/AreaSidebar';
import MovementsSidebar from '../movements/MovementsSidebar';
import NavBar from './NavBar';
import SolutionPane from './SolutionPanel';
import TeamSidebar from '../teams/TeamSidebar';
import Toolbar from './Toolbar';
import UrlListener from './UrlListener';
import ViolationSidebar from '../violations/ViolationSidebar';

interface Props {
  menu: boolean;
  dragging?: boolean;
  sidebar: u.Sidebar;
}

function stateToProps(state: u.State) {
  return {
    menu: state.menu,
    dragging: !!state.dragging,
    sidebar: state.sidebar,
  }
}

class App extends React.PureComponent<Props> {
  render() {
    const className = classNames({
      'app': true,
      'dragging': this.props.dragging,
      'not-dragging': !this.props.dragging,
    });
    return (
      <div className={className}
        onDragOver={(ev) => this.onDragOver(ev)}
        onDrop={(ev) => this.onDrop(ev)}
        >
        {this.renderNavbar()}
        <div className="app-content">
          <Toolbar />
          <SolutionPane />
        </div>
        {this.renderSidebar()}
        
        <UrlListener />
      </div>
    );
  }

  private renderNavbar() {
    const menu = this.props.menu;
    if (menu) {
      return <div className="app-navbar"><NavBar /></div>
    } else {
      return <div className="app-navbar no-navbar"></div>
    }
  }

  private renderSidebar() {
    const sidebar = this.props.sidebar;
    if (sidebar) {
      return <div className="app-sidebar">{this.renderSidebarContents()}</div>
    } else {
      return <div className="app-sidebar no-sidebar"></div>
    }
  }

  private renderSidebarContents() {
    const sidebar = this.props.sidebar;
    if (!sidebar) {
      return null;
    } else if (sidebar.type === "violations") {
      return <ViolationSidebar />
    } else if (sidebar.type === "movements") {
      return <MovementsSidebar />
    } else if (sidebar.type === "team") {
      return <TeamSidebar />
    } else if (sidebar.type === "area") {
      return <AreaSidebar />
    } else if (sidebar.type === "about") {
      return <AboutSidebar />
    } else {
      return null;
    }
  }

  private onDragOver(ev: React.DragEvent) {
    if (ev.dataTransfer.types.includes("Files")) {
      ev.preventDefault();
    }
  }

  private onDrop(ev: React.DragEvent) {
    if (ev.dataTransfer.types.includes("Files")) {
      ev.preventDefault();

      const item = ev.dataTransfer.items[0];
      if (item && item.kind === "file") {
        const file = item.getAsFile();
        FileLoader.openFile(file);
      }
    }
  }
}

export default ReactRedux.connect(stateToProps)(App);
