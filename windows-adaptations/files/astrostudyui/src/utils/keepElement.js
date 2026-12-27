import { currentScriptMode } from './scriptMode';

// Hands back the same element while nothing it reads has changed, so React skips that part of the page.
export function keepElement(host, slot, deps, build){
	const all = [currentScriptMode(), ...deps];
	const kept = host[slot];
	if(kept && kept.deps.length === all.length && kept.deps.every((dep, i)=>Object.is(dep, all[i]))){ return kept.element; }
	const element = build();
	host[slot] = { deps: all, element };
	return element;
}
