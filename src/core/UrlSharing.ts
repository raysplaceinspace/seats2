import * as base64 from 'base64-js';
import * as msgpack from 'msgpack-lite';
import * as pako from 'pako';
import * as m from '../model';
import * as Convert from '../state/Convert';

export function encode(problem: m.Problem): string {
    const data = msgpack.encode(Convert.toStorage(problem));
    const bytes = new Uint8Array(data);
    const zipped = pako.gzip(bytes);
    return base64.fromByteArray(zipped);
}

export function decode(data: string): m.Problem {
    const zipped = base64.toByteArray(data);
    const bytes = pako.ungzip(zipped);
    const json = msgpack.decode(bytes);
    const problem = Convert.fromStorage(json);
    return problem;
}