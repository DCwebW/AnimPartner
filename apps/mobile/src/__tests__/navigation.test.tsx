import { render } from '@testing-library/react-native';

import RootLayout from '@/app/_layout';

const mockStack = jest.fn();
jest.mock('expo-router', () => ({
  Stack: (props: object) => {
    mockStack(props);
    return null;
  },
}));
jest.mock('expo-font', () => ({ useFonts: () => [true, null] }));

it("les écrans s'enchaînent en fondu, sans en-tête", async () => {
  await render(<RootLayout />);
  expect(mockStack).toHaveBeenCalledWith(
    expect.objectContaining({ screenOptions: { headerShown: false, animation: 'fade' } }),
  );
});
