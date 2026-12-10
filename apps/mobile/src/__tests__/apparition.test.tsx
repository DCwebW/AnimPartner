import { act, render, screen } from '@testing-library/react-native';
import { getAnimatedStyle } from 'react-native-reanimated';

import { EcranAccueil } from '@/accueil/EcranAccueil';
import { FournisseurLancement } from '@/lancement/LancementContext';

const midi = () => new Date(2026, 3, 15, 12);

function opacite(nom: string): number {
  const noeud = screen.getByRole('button', { name: nom }).parent;
  const style = (getAnimatedStyle as unknown as (e: unknown) => { opacity?: number })(noeud);
  return Number(style?.opacity ?? 1);
}

describe("apparition des boutons de l'accueil", () => {
  it('les boutons attendent, invisibles, que le lancement soit retiré', async () => {
    await render(
      <FournisseurLancement value={false}>
        <EcranAccueil maintenant={midi} />
      </FournisseurLancement>,
    );
    await new Promise((ok) => setTimeout(ok, 700));
    expect(opacite('Énigmes, devine qui je suis')).toBe(0);
  });

  it("finissent à l'opacité 1 (actif) ou 0,55 (désactivé) une fois le lancement retiré", async () => {
    jest.useFakeTimers();
    try {
      await render(
        <FournisseurLancement value>
          <EcranAccueil maintenant={midi} />
        </FournisseurLancement>,
      );
      // Les réglages se lisent d'abord, puis les trois boutons s'animent.
      for (let i = 0; i < 20; i++) {
        await act(async () => {
          await jest.advanceTimersByTimeAsync(100);
        });
      }
      expect(opacite('Énigmes, devine qui je suis')).toBeCloseTo(1, 1);
      expect(opacite('En vrac, bientôt disponible')).toBeCloseTo(0.55, 1);
    } finally {
      jest.useRealTimers();
    }
  });
});
