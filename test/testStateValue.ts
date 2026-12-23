import assert from 'node:assert/strict';

import { formatStateValue, getValueTrend } from '../src/JsonConfigComponent/stateValue';

function testTrend(): void {
    assert.equal(getValueTrend(1, 2), 'up');
    assert.equal(getValueTrend(2, 1), 'down');
    assert.equal(getValueTrend(-1, -2), 'down');
    assert.equal(getValueTrend(0, 5), 'up');
    assert.equal(getValueTrend(5, 0), 'down');
    assert.equal(getValueTrend(false, true), 'changed');
    assert.equal(getValueTrend('a', 'b'), 'changed');
    assert.equal(getValueTrend(3, 3), undefined);
    // the first value is not a change
    assert.equal(getValueTrend(undefined, 3), undefined);
    assert.equal(getValueTrend(null, 3), undefined);
}

function testNumbers(): void {
    assert.equal(formatStateValue(177.97199997806547, {}, { digits: 1 }), '178.0');
    assert.equal(formatStateValue(0.387, {}, { digits: 2, isFloatComma: true }), '0,39');
    assert.equal(formatStateValue(4.000000000000001, {}), '4');
    assert.equal(formatStateValue(0, {}), '0');
    assert.equal(formatStateValue(null, {}), '(null)');
    assert.equal(formatStateValue(undefined, {}), '(null)');
}

function testStates(): void {
    assert.equal(formatStateValue(1, { states: { 0: 'off', 1: 'on' } }), 'on');
    assert.equal(formatStateValue(0, { states: ['off', 'on'] }), 'off');
    assert.equal(formatStateValue(1, { states: '0:off;1:on' as any }), 'on');
    // a value without a label
    assert.equal(formatStateValue(7, { states: { 0: 'off', 1: 'on' } }), '7');
    assert.equal(formatStateValue(true, {}), 'true');
}

function testTextsAndTimes(): void {
    assert.equal(formatStateValue('x'.repeat(50), {}), `${'x'.repeat(40)}...`);
    const time = 1_700_000_000_000;
    assert.equal(formatStateValue(time, { role: 'value.time' }), new Date(time).toLocaleString());
    assert.equal(formatStateValue(time / 1000, { role: 'date' }), new Date(time).toLocaleString());
}

testTrend();
testNumbers();
testStates();
testTextsAndTimes();
console.log('Value of a state is formatted correctly');
