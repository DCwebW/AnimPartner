import { act, renderHook } from '@testing-library/react-native';

import { useBoucle } from '@/bandeaux/useBoucle';
import { RAFALES } from '@/bandeaux/vent';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const avancer = async (ms: number) => {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
};

describe('useBoucle', () => {
  it('un délai positif retarde le premier passage', async () => {
    const { delai, duree } = RAFALES[1]!; // 7,5 s, délai 1,8 s
    const { result } = await renderHook(() => useBoucle(duree, delai, true));
    await avancer(1700);
    expect(result.current.value).toBe(0);
    await avancer(100 + (duree * 1000) / 2);
    expect(result.current.value).toBeCloseTo(0.5, 1);
  }, 60000);

  it('sans délai, la boucle démarre aussitôt', async () => {
    const { result } = await renderHook(() => useBoucle(6, 0, true));
    await avancer(3000);
    expect(result.current.value).toBeCloseTo(0.5, 1);
  }, 60000);

  it('un délai négatif décale la phase de départ', async () => {
    const { result } = await renderHook(() => useBoucle(10, -3, false));
    expect(result.current.value).toBeCloseTo(0.3);
  });

  it('hors actif (animations réduites, arrière-plan), la phase ne bouge pas', async () => {
    const { delai, duree } = RAFALES[0]!;
    const { result } = await renderHook(() => useBoucle(duree, delai, false));
    await avancer(10000);
    expect(result.current.value).toBe(0);
  });
});
