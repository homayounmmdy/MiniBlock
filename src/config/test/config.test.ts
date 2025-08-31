import { describe, it, expect } from 'vitest';
import {
  GROW_GRASS_TIME,
  ADD_BUSH_INTERVAL,
  BUSH_COVERAGE_PERCENTAGE,
  AMOUNT_SHEEP,
  ADD_BUSH_SHEEP,
  SHEEP_MOVE,
  SHEEP_SOUND
} from '../config';

describe('Configuration Constants', () => {
  const testCases = [
    { name: 'GROW_GRASS_TIME', value: GROW_GRASS_TIME, expected: 60000 },
    { name: 'ADD_BUSH_INTERVAL', value: ADD_BUSH_INTERVAL, expected: 300000 },
    { name: 'ADD_BUSH_SHEEP', value: ADD_BUSH_SHEEP, expected: 300000 },
    { name: 'SHEEP_MOVE', value: SHEEP_MOVE, expected: 1500 },
    { name: 'SHEEP_SOUND', value: SHEEP_SOUND, expected: 10000 }
  ];

  const percentageCases = [
    { name: 'BUSH_COVERAGE_PERCENTAGE', value: BUSH_COVERAGE_PERCENTAGE, expected: 0.2 },
    { name: 'AMOUNT_SHEEP', value: AMOUNT_SHEEP, expected: 0.02 }
  ];

  testCases.forEach(({ name, value, expected }) => {
    it(`${name} should be ${expected}`, () => {
      expect(value).toBe(expected);
      expect(typeof value).toBe('number');
      expect(value).toBeGreaterThan(0);
    });
  });

  percentageCases.forEach(({ name, value, expected }) => {
    it(`${name} should be ${expected}`, () => {
      expect(value).toBe(expected);
      expect(typeof value).toBe('number');
      expect(value).toBeGreaterThan(0);
      expect(value).toBeLessThan(1);
    });
  });

  it('ADD_BUSH_INTERVAL and ADD_BUSH_SHEEP should be equal', () => {
    expect(ADD_BUSH_INTERVAL).toBe(ADD_BUSH_SHEEP);
  });
});