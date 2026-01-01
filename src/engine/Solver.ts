import * as Immutable from 'immutable';
import * as m from '../model';
import * as Convert from '../state/Convert';
import * as Evaluator from './Evaluator';

const MaxRoundsUnchanged = 1000;
const MaxRounds = 5000;
const MaxIterations = 5000;
const IntensificationRoundInterval = 50;

type Mutate = (problem: m.Problem) => m.Problem;

const mutations: Mutate[] = [ swap ];

function delay(): Promise<void> {
    return new Promise<void>(resolve => {
        setTimeout(resolve, 0);
    });
}

export async function solve(problem: m.Problem, callback?: (improvement: m.Problem) => boolean): Promise<m.Problem> {
    const start = Date.now();
    let numAccepts = 0;

    await delay();

    let current = problem;
    const initialCost = Evaluator.evaluate(current);
    let best = initialCost;

    let numRoundsUnchanged = 0;
    for (let i = 0; i < MaxRounds; ++i) {
        await delay();
        if (callback) {
            const shouldContinue = callback(current);
            if (!shouldContinue) {
                return current;
            }
        }

        const starter =
            (i % IntensificationRoundInterval) === 0 ? current :
            i === 1 ? initial(current) :
            generate(current);
        const candidate = await optimize(starter);
        const cost = Evaluator.evaluate(candidate);
        if (cost < best) {
            ++numAccepts;
            numRoundsUnchanged = 0;

            current = candidate;
            best = cost;
        } else {
            ++numRoundsUnchanged;
        }

        if (numRoundsUnchanged >= MaxRoundsUnchanged) {
            break;
        }
    }

    callback(current);

    const elapsed = Date.now() - start;
    console.log(`Solved in ${elapsed} ms: ${numAccepts} moves, cost ${initialCost} -> ${best}`, current.assignments.toObject());
    return current;
}

export async function optimize(problem: m.Problem): Promise<m.Problem> {
    let current = problem;
    const initialCost = Evaluator.evaluate(problem);
    let best = initialCost;
    let numImprovements = new Map<string, number>();
    for (let i = 0; i < MaxIterations; ++i) {
        const mutate = pickRandom(mutations);
        const candidate = mutate(current);

        const cost = Evaluator.evaluate(candidate);
        if (cost < best) {
            best = cost;
            current = candidate;

            numImprovements.set(mutate.name, (numImprovements.get(mutate.name) || 0) + 1);
        }
    }
    return current;
}

function initial(problem: m.Problem): m.Problem {
    return {
        ...problem,
        assignments: Convert.initialAssignments(problem.teams.valueSeq()),
    };
}

function generate(problem: m.Problem): m.Problem {
    const areas = problem.areas.valueSeq().toArray();
    const assignments = Immutable.Map<string, string>().withMutations(result => {
        for (const team of problem.teams.values()) {
            const area = pickRandom(areas);
            if (area) {
                result.set(team.id, area.id);
            }
        }
    });
    return { ...problem, assignments };
}

function swap(problem: m.Problem): m.Problem {
    const MaxSwaps = 5;

    if (!(problem.teams.size > 0 && problem.areas.size > 0)) {
        return problem;
    }

    const remainingAreas = problem.areas.keySeq().toArray();

    const area1 = takeRandom(remainingAreas);
    const area2 = pickRandom(remainingAreas);
    if (!(area1 && area2)) {
        return problem;
    }

    const area1Teams = problem.assignments.filter((a, t) => a === area1).keySeq().toArray();
    const area2Teams = problem.assignments.filter((a, t) => a === area2).keySeq().toArray();

    const teams1 = takeMultipleRandom(area1Teams, MaxSwaps);
    const teams2 = takeMultipleRandom(area2Teams, MaxSwaps);

    const assignments = problem.assignments.withMutations(result => {
        for (const team of teams1) {
            result.set(team, area2);
        }
        for (const team of teams2) {
            result.set(team, area1);
        }
    });

    return { ...problem, assignments };
}

function takeMultipleRandom<T>(array: T[], maxToTake: number): T[] {
    const items = new Array<T>();
    const numToTake = Math.floor((1 + maxToTake) * Math.random());
    for (let i = 0; i < numToTake; ++i) {
        if (array.length === 0) {
            break;
        }
        items.push(takeRandom(array));
    }
    return items;
}

function takeRandom<T>(array: T[]): T {
    if (array.length === 0) {
        return undefined;
    }

    const index = pickRandomIndex(array.length);
    const item = array[index];
    array.splice(index, 1);

    return item;
}

function pickRandom<T>(array: T[]): T {
    return array[pickRandomIndex(array.length)];
}

function pickRandomIndex(length: number): number {
    return Math.floor(length * Math.random());
}

function format(problem: m.Problem) {
    return problem.assignments.map((areaId, teamId) => {
        const area = problem.areas.get(areaId);
        const team = problem.teams.get(teamId);
        return `${team.name}: ${area.name}`;
    }).valueSeq().toArray().join(", ");
}