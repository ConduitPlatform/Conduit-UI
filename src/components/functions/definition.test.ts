import { describe, expect, it } from 'vitest';
import {
  ParamRow,
  toInputParams,
  toParamRows,
  toReturnRow,
  toReturns,
} from './definition';
import { ParamsEnum, ReturnTypesEnum } from './zod';

const row = (name: string, type: ParamsEnum, more = {}): ParamRow => ({
  required: false,
  isArray: false,
  params: { name, type },
  ...more,
});

describe('function definitions', () => {
  it('are sent as the server expects them', () => {
    const rows = [
      row('when', ParamsEnum.Date, { required: true }),
      row('ids', ParamsEnum.ObjectId, { isArray: true }),
    ];
    const params = {
      when: { type: 'Date', required: true },
      ids: { type: ['ObjectId'], required: false },
    };
    const http = {
      queryParams: rows,
      bodyParams: rows,
      urlParams: [row('id', ParamsEnum.String)],
    };
    const urlParams = { id: { type: 'String', required: true } };
    expect(toInputParams('POST', http)).toEqual({
      queryParams: params,
      bodyParams: params,
      urlParams,
    });
    expect(toInputParams('GET', http).bodyParams).toBeUndefined();
    expect(toParamRows(params)).toEqual(rows);
    expect(toReturns({ name: 'sum', type: ReturnTypesEnum.Number })).toEqual({
      sum: 'Number',
    });
  });

  it('leave out empty lists', () => {
    const http = { queryParams: [], urlParams: [], bodyParams: undefined };
    expect(toInputParams('POST', http)).toEqual({});
    expect(toReturns(undefined)).toBeUndefined();
  });

  it('are read from what older versions stored', () => {
    const rows = [row('id', ParamsEnum.String)];
    expect(toParamRows(rows)).toBe(rows);
    const returns = { name: 'sum', type: 'number' };
    expect(toReturnRow(returns)).toEqual(returns);
    expect(toReturnRow({ sum: 'Number' })).toEqual(returns);
    expect(toReturnRow({ name: 'String' })).toEqual({
      name: 'name',
      type: 'string',
    });
  });

  it('keep what the form cannot show', () => {
    const stored = {
      a: 'Number',
      nested: { name: { type: 'String' } },
      described: { type: 'String', description: 'x' },
    };
    const rows = toParamRows(stored)!;
    expect(rows).toEqual([row('a', ParamsEnum.Number)]);
    expect(
      toInputParams('GET', { queryParams: rows }, { queryParams: stored })
        .queryParams
    ).toEqual({ ...stored, a: { type: 'Number', required: false } });
    for (const returns of ['String', { a: 'String', b: 'Number' }, {}]) {
      expect(toReturnRow(returns)).toBeUndefined();
    }
  });
});
