import { describe, expect, it } from 'vitest';
import { parseInputSeconds, parseStoredSeconds, SETTINGS } from './settings';

const { sitting, preparing } = SETTINGS;

describe('parseInputSeconds', () => {
  it('converte a unidade do campo para segundos', () => {
    expect(parseInputSeconds('45', sitting)).toBe(45 * 60);
    expect(parseInputSeconds('15', preparing)).toBe(15);
  });

  it('limita ao mínimo e ao máximo', () => {
    expect(parseInputSeconds('5', sitting)).toBe(20 * 60);
    expect(parseInputSeconds('999', sitting)).toBe(240 * 60);
  });

  it('texto vazio vira o mínimo', () => {
    expect(parseInputSeconds('', preparing)).toBe(5);
  });
});

describe('parseStoredSeconds', () => {
  it('usa o padrão quando não há nada salvo ou o valor é lixo', () => {
    expect(parseStoredSeconds(null, sitting)).toBe(sitting.defaultSeconds);
    expect(parseStoredSeconds('abc', sitting)).toBe(sitting.defaultSeconds);
    expect(parseStoredSeconds('-60', sitting)).toBe(sitting.defaultSeconds);
  });

  it('corrige valores salvos fora dos limites', () => {
    // versões antigas permitiam gravar 5 min no tempo sentado
    expect(parseStoredSeconds(String(5 * 60), sitting)).toBe(20 * 60);
  });

  it('mantém valores válidos', () => {
    expect(parseStoredSeconds(String(45 * 60), sitting)).toBe(45 * 60);
  });
});
