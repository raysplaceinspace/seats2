import _ from 'lodash';
import * as Immutable from 'immutable';
import * as Reselect from 'reselect';
import * as m from '../model';
import * as u from '../ui.model';
import * as Evaluator from '../engine/Evaluator';

export const getAlphabeticalTeams = Reselect.createSelector(
    (teams: Immutable.Map<string, m.Team>) => teams,
    (teams) => {
        return teams.valueSeq().sortBy(t => t.name).toArray();
    }
);

export const getPairingLookup = Reselect.createSelector(
    (state: u.State) => state.problem.pairings,
    (state: u.State) => state.problem.teams,
    (pairings, teams) => {
        const pairingLookup = new Map<string, m.Pairing[]>();
        pairings.forEach(pairing => {
            pairing.teams.forEach(teamId => {
                appendToLookup(pairingLookup, teamId, pairing);
            });
        });

        const uniqueLookup = new Map<string, u.PairingRef[]>();
        pairingLookup.forEach((pairings, teamId) => {
            const unique =
                _(pairings)
                .flatMap(p => p.teams.filter(t => t !== teamId).map(t => ({ pairingId: p.id, teamId: t } as u.PairingRef)))
                .value();
            uniqueLookup.set(teamId, unique);
        });

        return uniqueLookup;
    });

export const getAssignedToAreaLookup = Reselect.createSelector(
    (state: u.State) => state.problem.teams,
    (state: u.State) => state.problem.assignments,
    (teams, assignments) => {
        const lookup = new Map<string, string[]>();

        for (const team of teams.values()) {
            const areaId = assignments.get(team.id) || null;

            let row = lookup.get(areaId);
            if (!row) {
                row = [];
                lookup.set(areaId, row);
            }

            row.push(team.id);
        }

        lookup.forEach(assignedTeams => {
            assignedTeams.sort((teamId1, teamId2) => {
                const team1 = teams.get(teamId1);
                const team2 = teams.get(teamId2);

                if (!(team1 && team2)) {
                    return 0;
                } else if (team1.size > team2.size) {
                    return -1;
                } else if (team1.size === team2.size) {
                    return 0;
                } else {
                    return 1;
                }
            });
        });
        return lookup;
    }
);

export const getSummary = Reselect.createSelector(
    (state: u.State) => state.problem,
    (problem) => {
        const summary = Evaluator.createSummary();
        Evaluator.evaluate(problem, summary);
        return summary;
    });

export const getSummaryLookup = Reselect.createSelector(
    (state: u.State) => getSummary(state),
    (summary) => {
        const lookup: u.SummaryLookup = {
            cost: summary.cost,
            penalty: summary.penalty,
            numAssignedPerArea: summary.numAssignedPerArea,
            moves: new Map(),
            teamViolations: new Map(),
            areaViolations: new Map(),
        };


        for (const move of summary.moved) {
            lookup.moves.set(move.team, move);
        }

        for (const violation of summary.violations) {
            if (violation.type === "unassigned") {
                appendToLookup(lookup.teamViolations, violation.team, violation);
            } else if (violation.type === "overCapacity") {
                appendToLookup(lookup.areaViolations, violation.area, violation);
            } else if (violation.type === "immovable") {
                appendToLookup(lookup.teamViolations, violation.team, violation);
            } else if (violation.type === "pairing") {
                for (const team of violation.teams) {
                    appendToLookup(lookup.teamViolations, team, violation);
                }
            }
        }

        return lookup;
    });

function appendToLookup<T>(map: Map<string, T[]>, key: string, value: T) {
    let items = map.get(key);
    if (!items) {
        items = [];
        map.set(key, items);
    }
    items.push(value);
}