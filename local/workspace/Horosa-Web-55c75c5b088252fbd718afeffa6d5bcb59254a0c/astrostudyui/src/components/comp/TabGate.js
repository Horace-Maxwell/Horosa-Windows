import { Component } from 'react';
import { freezeSubTabsEnabled } from '../../utils/perfFlags';

// For tabs that keep their own state: a page that is not showing stops redrawing and catches up when it is opened.
export function createTabGate(first){
	let shown = first;
	const panes = new Map();
	return {
		isShown: (id)=>id === shown,
		show(id){
			shown = id;
			const pane = panes.get(id);
			if(pane && pane.behind){ pane.forceUpdate(); }
		},
		join(id, pane){
			panes.set(id, pane);
			return ()=>{ if(panes.get(id) === pane){ panes.delete(id); } };
		},
	};
}

export class GatedPane extends Component{
	componentDidMount(){ this.leave = this.props.gate.join(this.props.id, this); }

	componentWillUnmount(){ this.leave(); }

	shouldComponentUpdate(next){
		this.behind = freezeSubTabsEnabled() && !next.gate.isShown(next.id);
		return !this.behind;
	}

	render(){
		this.behind = false;
		return this.props.children();
	}
}
