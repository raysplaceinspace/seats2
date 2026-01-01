import _ from 'lodash';
import * as m from '../model';

const UnpairedPenalty = 100;
const Unassigned = 1e3;
const OverCapacityFixed = 1e4;
const OverCapacityVariable = 2;
const ImmovablePenalty = 1e6;

export function createSummary(): m.Summary {
    return {
        cost: 0,
        penalty: 0,
        numAssignedPerArea: new Map(),
        moved: [],
        violations: [],
    };
}

export function evaluate(problem: m.Problem, summary: m.Summary = null) {
    let cost = 0;
    let penalty = 0;

    const numAssignedPerArea = new Map<string, number>();
    for (const team of problem.teams.values()) {
        const assignment = problem.assignments.get(team.id);
        const immovablePenalty = team.immovable ? ImmovablePenalty : 0;
        if (assignment) {
            numAssignedPerArea.set(assignment, (numAssignedPerArea.get(assignment) || 0) + team.size);

            const initialAssignment = team.initial;
            if (initialAssignment && assignment !== initialAssignment) {
                // Moved
                cost += team.size;
                penalty += immovablePenalty;

                if (summary) {
                    summary.moved.push({ team: team.id, fromArea: initialAssignment, toArea: assignment });

                    if (immovablePenalty) {
                        summary.violations.push({ type: "immovable", team: team.id });
                    }
                }
            }
        } else {
            // Add the move cost to ensure Unassigned is always worse
            penalty += Unassigned + immovablePenalty + team.size;

            if (summary) {
                summary.violations.push({ type: "unassigned", team: team.id });
            }
        }
    }

    for (const area of problem.areas.values()) {
        const numAssigned = numAssignedPerArea.get(area.id) || 0;
        const excess = numAssigned - area.size;
        if (excess > 0) {
            // Over capacity
            penalty += OverCapacityFixed + OverCapacityVariable * excess;

            if (summary) {
                summary.violations.push({ type: "overCapacity", area: area.id });
            }
        }
    }

    for (const pairing of problem.pairings.values()) {
        const teams = pairing.teams;
        const areaId = problem.assignments.get(teams[0]);
        let sameArea = true;
        for (let i = 1; i < teams.length; ++i) {
            if (problem.assignments.get(teams[i]) !== areaId) {
                sameArea = false;

                // If a pairing has multiple teams, reduce penalty with each incremental step closer to bringing team together
                const team = problem.teams.get(teams[i]);
                penalty += team ? team.size : 0;
            }
        }

        if (!sameArea) {
            // Add the move cost to ensure Unpaired is always worse
            penalty += UnpairedPenalty;

            if (summary) {
                summary.violations.push({ type: "pairing", teams: pairing.teams });
            }
        }
    }

    if (summary) {
        summary.numAssignedPerArea = numAssignedPerArea;

        summary.cost = cost;
        summary.penalty = penalty;
    }

    return cost + penalty;
}