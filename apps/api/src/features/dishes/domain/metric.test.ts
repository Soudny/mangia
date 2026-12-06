import { describe, expect, it } from 'vitest';
import { celsius, IMPORT_UNITS, withCelsius } from './metric.js';

describe('IMPORT_UNITS', () => {
  it('leaves out cups, pounds and ounces and keeps metric measures, spoons and pinches', () => {
    expect(IMPORT_UNITS).not.toContain('cup');
    expect(IMPORT_UNITS).not.toContain('lb');
    expect(IMPORT_UNITS).not.toContain('oz');
    expect(IMPORT_UNITS).toEqual(expect.arrayContaining(['g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'pinch', 'clove', 'can']));
  });
});

describe('celsius', () => {
  it('converts to the nearest 5 degrees, as ovens are set', () => {
    expect(celsius(350)).toBe(175);
    expect(celsius(425)).toBe(220);
    expect(celsius(212)).toBe(100);
  });
});

describe('withCelsius', () => {
  it('rewrites temperatures in Fahrenheit, however they are written', () => {
    expect(withCelsius('Bake at 350°F for 20 minutes.')).toBe('Bake at 175 °C for 20 minutes.');
    expect(withCelsius('Heat to 400 °F, then 425F.')).toBe('Heat to 205 °C, then 220 °C.');
    expect(withCelsius('Set it to 500–550 degrees Fahrenheit.')).toBe('Set it to 260–290 °C.');
  });

  it('leaves other numbers and Celsius alone', () => {
    expect(withCelsius('Bake at 180 °C with 2 Forks for 15 minutes.')).toBe('Bake at 180 °C with 2 Forks for 15 minutes.');
  });
});
