import { StyleSheet, View } from 'react-native';

type Couleurs = {
  /** Piste et bouton éteints. */
  pisteEteinte: string;
  boutonEteint: string;
  /** Piste et bouton allumés. */
  pisteAllumee: string;
  boutonAllume: string;
  bord: string;
};

/**
 * Interrupteur dessiné, au plus près de la planche : piste de 52 × 30 px, bouton de 21 px.
 * Décoratif : la rangée qui le contient porte le rôle `switch` et l'état.
 */
export function Interrupteur({ allume, couleurs }: { allume: boolean; couleurs: Couleurs }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.piste,
        {
          backgroundColor: allume ? couleurs.pisteAllumee : couleurs.pisteEteinte,
          borderColor: couleurs.bord,
        },
      ]}
    >
      <View
        style={[
          styles.bouton,
          {
            backgroundColor: allume ? couleurs.boutonAllume : couleurs.boutonEteint,
            transform: [{ translateX: allume ? 22 : 0 }],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  piste: { width: 52, height: 30, borderRadius: 999, borderWidth: 1.4 },
  bouton: {
    position: 'absolute',
    top: 3,
    left: 3,
    width: 21,
    height: 21,
    borderRadius: 999,
    boxShadow: '0px 1px 2px rgba(35, 32, 30, 0.3)',
  },
});
