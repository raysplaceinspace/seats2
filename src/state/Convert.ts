import * as Immutable from 'immutable';
import * as m from '../model';
import * as s from '../storage.model';
import * as Fountain from './Fountain';

export function toStorage(problem: m.Problem): s.Problem {
    const result: s.Problem = {
        areas: problem.areas.valueSeq().map(area => {
            const result: s.Area = {
                name: area.name,
                size: area.size,
            };
            return result;
        }).toArray(),

        teams: problem.teams.valueSeq().map(team => {
            const initialArea = problem.areas.get(team.initial);
            const result: s.Team = {
                name: team.name,
                size: team.size,
                initial: initialArea ? initialArea.name : undefined,
                immovable: team.immovable,
            };
            return result;
        }).toArray(),

        pairings: problem.pairings.valueSeq().map(pairing => {
            const result: s.Pairing = {
                teams: pairing.teams.map(teamId => {
                    const team = problem.teams.get(teamId);
                    return team ? team.name : null;
                }).filter(x => !!x),
            };
            return result;
        }).toArray(),

        assignments: assignmentsToStorage(problem),
    };
    return result;
}

export function fromStorage(problem: s.Problem): m.Problem {
    const areas = Immutable.Map<string, m.Area>().withMutations(result => {
        problem.areas.forEach(area => {
            const id = `area${Fountain.next()}`;
            result.set(id, {
                id,
                name: area.name,
                size: area.size,
            });
        });
    });

    const areaNameToIdLookup = new Map<string, string>();
    areas.forEach(area => {
        areaNameToIdLookup.set(area.name, area.id);
    });

    const teams = Immutable.Map<string, m.Team>().withMutations(result => {
        problem.teams.forEach(team => {
            const id = `team${Fountain.next()}`;
            result.set(id, {
                id,
                name: team.name,
                size: team.size,
                initial: areaNameToIdLookup.get(team.initial) || null,
                immovable: team.immovable,
            });
        });
    });

    const teamNameToIdLookup = new Map<string, string>();
    teams.forEach(team => {
        teamNameToIdLookup.set(team.name, team.id);
    });

    const pairings = Immutable.Map<string, m.Pairing>().withMutations(result => {
        problem.pairings.forEach(pairing => {
            const id = `pairing${Fountain.next()}`;
            result.set(id, {
                id,
                teams: pairing.teams.map(teamName => teamNameToIdLookup.get(teamName)).filter(x => !!x),
            });
        });
    });

    const assignments = 
        problem.assignments
        ? assignmentsFromStorage(problem.assignments, areaNameToIdLookup, teamNameToIdLookup)
        : initialAssignments(teams.valueSeq());

    return {
        areas,
        teams,
        pairings,
        assignments,
    };
}

export function initialAssignments(teams: Immutable.Seq<number, m.Team>): Immutable.Map<string, string> {
    return Immutable.Map<string, string>().withMutations(result => {
        teams.forEach(team => {
            if (team.initial) {
                result.set(team.id, team.initial);
            }
        });
    });
}

function assignmentsFromStorage(assignments: s.Assignments, areaNameToIdLookup: Map<string, string>, teamNameToIdLookup: Map<string, string>): Immutable.Map<string, string> {
    return Immutable.Map<string, string>().withMutations(result => {
        for (let teamName in assignments) {
            const areaName = assignments[teamName];
            const teamId = teamNameToIdLookup.get(teamName);
            const areaId = areaNameToIdLookup.get(areaName);
            if (teamId && areaId) {
                result.set(teamId, areaId);
            }
        }
    });
}

function assignmentsToStorage(problem: m.Problem): s.Assignments {
    const result: s.Assignments = {};
    problem.assignments.forEach((areaId, teamId) => {
        const team = problem.teams.get(teamId);
        const area = problem.areas.get(areaId);
        if (team && area) {
            result[team.name] = area.name;
        }
    });
    return result;
}