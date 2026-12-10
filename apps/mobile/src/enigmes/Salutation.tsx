import { salutationAvecPrenom, type Palette } from '@animpartner/shared';
import { StyleSheet, Text, View } from 'react-native';

import { POLICES } from '@/theme/polices';

type Props = {
  palette: Palette;
  prenom?: string | null;
  /** La date déjà formatée. */
  date: string;
};

/** La salutation du moment, le prénom et la date : l'en-tête des écrans du MVP. */
export function Salutation({ palette: p, prenom, date }: Props) {
  return (
    <View style={styles.salutation}>
      <Text accessibilityRole="header" style={[styles.salut, { color: p.encre }]}>
        {salutationAvecPrenom(p.salut, prenom)}
      </Text>
      <Text style={[styles.date, { color: p.encre2 }]}>{date}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  salutation: { flex: 1, gap: 4, minWidth: 0, paddingTop: 4 },
  salut: { fontFamily: POLICES.fraunces700, fontSize: 25 },
  date: { fontFamily: POLICES.nunito400, fontSize: 13 },
});
