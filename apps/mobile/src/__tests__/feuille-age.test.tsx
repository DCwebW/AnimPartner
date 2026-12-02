import { PALETTES, enigmesPourAge, type Enigme } from '@animpartner/shared';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { EcranEnigme } from '@/enigmes/EcranEnigme';
import { PASTILLES_PAR_LIGNE, libelleEntonnoir, pastillesAge } from '@/enigmes/pastillesAge';

const base = {
  explication: 'Une explication.',
  statut: 'validee',
  source: 'manuelle',
  creeePar: 'porteur',
} as const;

const enigmes: Enigme[] = [
  { ...base, id: 'a', question: 'A ?', reponse: 'RA', ageMin: 3, ageMax: 5 },
  { ...base, id: 'b', question: 'B ?', reponse: 'RB', ageMin: 6, ageMax: 9 },
  { ...base, id: 'c', question: 'C ?', reponse: 'RC', ageMin: 6, ageMax: 9 },
  { ...base, id: 'd', question: 'D ?', reponse: 'RD', ageMin: 10, ageMax: 12 },
];

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const rendre = (age: number | null = null, onChangerAge = jest.fn()) =>
  render(
    <EcranEnigme
      enigmes={enigmes}
      age={age}
      onChangerAge={onChangerAge}
      maintenant={new Date(2026, 3, 15, 10)}
      palette={PALETTES.beauTemps}
      bandeau={null}
    />,
    { wrapper: GestureHandlerRootView },
  ).then(() => onChangerAge);

const entonnoir = () => screen.getByRole('button', { name: /^Filtrer par âge/ });

async function ouvrir() {
  await fireEvent.press(entonnoir());
  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
}

describe('pastilles d’âge', () => {
  it('vont de 3 à 12, jamais deux voisines de même forme', () => {
    const p = pastillesAge();
    expect(p.map((x) => x.age)).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const forme = (x: (typeof p)[number]) => x.rayons.join();
    p.forEach((x, i) => {
      if (i % PASTILLES_PAR_LIGNE < PASTILLES_PAR_LIGNE - 1) {
        expect(forme(x)).not.toBe(forme(p[i + 1]!));
      }
      if (p[i + PASTILLES_PAR_LIGNE]) {
        expect(forme(x)).not.toBe(forme(p[i + PASTILLES_PAR_LIGNE]!));
      }
      expect(Math.abs(x.angle)).toBeLessThanOrEqual(1.5);
    });
  });
});

describe('bouton entonnoir', () => {
  it('porte le rôle et le libellé sans âge, sans badge', async () => {
    await rendre(null);
    expect(screen.getByRole('button', { name: 'Filtrer par âge, tous âges' })).toBeOnTheScreen();
    expect(
      screen.queryByTestId('badge-age', { includeHiddenElements: true }),
    ).not.toBeOnTheScreen();
  });

  it('annonce l’âge et affiche le badge quand un âge est réglé', async () => {
    await rendre(7);
    expect(libelleEntonnoir(7)).toBe('Filtrer par âge, plus jeune : 7 ans');
    expect(screen.getByRole('button', { name: libelleEntonnoir(7) })).toBeOnTheScreen();
    const badge = screen.getByTestId('badge-age', { includeHiddenElements: true });
    expect(within(badge).getByText('7', { includeHiddenElements: true })).toBeTruthy();
  });

  it('est absent quand rien ne gère le changement d’âge', async () => {
    await render(<EcranEnigme enigmes={enigmes} palette={PALETTES.beauTemps} bandeau={null} />, {
      wrapper: GestureHandlerRootView,
    });
    expect(screen.queryByRole('button', { name: /^Filtrer par âge/ })).not.toBeOnTheScreen();
  });
});

describe('feuille de filtres', () => {
  it('montre dix pastilles radio et une seule cochée', async () => {
    await rendre(7);
    await ouvrir();
    expect(screen.getByTestId('grille-age')).toBeOnTheScreen();
    const radios = screen.getAllByRole('radio');
    // dix âges, plus « Tous âges »
    expect(radios).toHaveLength(11);
    for (let age = 3; age <= 12; age++) {
      expect(screen.getByRole('radio', { name: `${age} ans` })).toBeOnTheScreen();
    }
    expect(screen.getAllByRole('radio', { checked: true })).toHaveLength(1);
    expect(screen.getByRole('radio', { name: `7 ans`, checked: true })).toBeOnTheScreen();
  });

  it('annonce le nombre d’énigmes du brouillon', async () => {
    await rendre(null);
    await ouvrir();
    expect(screen.getByRole('radio', { name: 'Tous âges', checked: true })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Voir les 4 énigmes' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: '7 ans' }));
    const n = enigmesPourAge(enigmes, 7).length;
    expect(screen.getByRole('button', { name: `Voir ${n} énigmes` })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: '3 ans' }));
    expect(screen.getByRole('button', { name: 'Voir 1 énigme' })).toBeOnTheScreen();
  });

  it('revient à « Tous âges » en retouchant la pastille choisie', async () => {
    await rendre(null);
    await ouvrir();
    await fireEvent.press(screen.getByRole('radio', { name: '7 ans' }));
    await fireEvent.press(screen.getByRole('radio', { name: '7 ans' }));
    expect(screen.getByRole('radio', { name: 'Tous âges', checked: true })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: '5 ans' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Tous âges' }));
    expect(screen.getByRole('radio', { name: 'Tous âges', checked: true })).toBeOnTheScreen();
  });

  it('désactive le bouton quand le brouillon ne laisse aucune énigme', async () => {
    const seules = enigmes.filter((e) => e.ageMax < 6);
    const onChangerAge = jest.fn();
    await render(
      <EcranEnigme
        enigmes={seules}
        age={null}
        onChangerAge={onChangerAge}
        palette={PALETTES.beauTemps}
        bandeau={null}
      />,
      { wrapper: GestureHandlerRootView },
    );
    await ouvrir();
    await fireEvent.press(screen.getByRole('radio', { name: '9 ans' }));
    const bouton = screen.getByRole('button', { name: 'Aucune énigme à cet âge' });
    expect(bouton).toBeDisabled();
    await fireEvent.press(bouton);
    expect(onChangerAge).not.toHaveBeenCalled();
  });

  it('valide une seule fois avec le brouillon, puis ferme', async () => {
    const onChangerAge = await rendre(null);
    await ouvrir();
    await fireEvent.press(screen.getByRole('radio', { name: '8 ans' }));
    await fireEvent.press(screen.getByRole('button', { name: /^Voir \d+ énigmes?$/ }));
    expect(onChangerAge).toHaveBeenCalledTimes(1);
    expect(onChangerAge).toHaveBeenCalledWith(8);
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.queryByTestId('grille-age')).not.toBeOnTheScreen();
  });

  it('valide « Tous âges » en envoyant null', async () => {
    const onChangerAge = await rendre(7);
    await ouvrir();
    await fireEvent.press(screen.getByRole('radio', { name: 'Tous âges' }));
    await fireEvent.press(screen.getByRole('button', { name: /^Voir les \d+ énigmes$/ }));
    expect(onChangerAge).toHaveBeenCalledTimes(1);
    expect(onChangerAge).toHaveBeenCalledWith(null);
  });

  it('n’applique rien avec « Annuler » ni avec le voile, et repart de l’âge réglé', async () => {
    const onChangerAge = await rendre(7);
    await ouvrir();
    await fireEvent.press(screen.getByRole('radio', { name: '4 ans' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Annuler' }));
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.queryByTestId('grille-age')).not.toBeOnTheScreen();

    await ouvrir();
    expect(screen.getByRole('radio', { name: '7 ans', checked: true })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('radio', { name: '9 ans' }));
    await fireEvent.press(
      screen.getByRole('button', {
        name: 'Fermer sans changer l’âge',
        includeHiddenElements: true,
      }),
    );
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.queryByTestId('grille-age')).not.toBeOnTheScreen();
    expect(onChangerAge).not.toHaveBeenCalled();
  });

  it('se ferme avec le retour Android sans rien appliquer', async () => {
    const onChangerAge = await rendre(7);
    await ouvrir();
    await fireEvent.press(screen.getByRole('radio', { name: '4\u00a0ans' }));
    await act(async () => {
      screen.getByTestId('modale-age').props.onRequestClose();
    });
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.queryByTestId('grille-age')).not.toBeOnTheScreen();
    expect(onChangerAge).not.toHaveBeenCalled();
    await ouvrir();
    expect(screen.getByRole('radio', { name: '7\u00a0ans', checked: true })).toBeOnTheScreen();
  });
});
