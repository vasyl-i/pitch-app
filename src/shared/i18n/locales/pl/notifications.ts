import type { LocaleShape } from '../../types';
import type { notifications as en } from '../en/notifications';

export const notifications: LocaleShape<typeof en> = {
  reminders: [
    { title: 'Brak czasu na pełną praktykę?', body: 'Pięć minut wystarczy, by dziś zadbać o swój głos.' },
    { title: 'Słyszysz różnicę? 👂', body: 'Wróć na dzisiejszy trening intonacji i sprawdź, jak Ci idzie.' },
    { title: 'Jedna nuta bliżej 🎵', body: 'Buduj czystą intonację, jedna krótka praktyka naraz.' },
    { title: 'Twoja siłownia dla głosu wzywa 🎤', body: 'Szybki trening? Następna nuta już czeka.' },
    { title: 'Głos rośnie dzięki praktyce. 🎶', body: 'Mały trening. Ważny krok.' },
    { title: 'Zróbmy te nuty swoimi.', body: 'Pięć minut. Jedno małe zwycięstwo.' },
    { title: 'Twój kolejny przełom zaczyna się od jednej nuty.', body: 'Niech Twoje uszy będą ciekawe. 👂' },
    { title: 'Czas znaleźć swój dźwięk?', body: 'Twój głos zasługuje dziś na pięć minut.' },
  ],
  catchUp: [
    { title: 'Trochę muzyki przed końcem dnia 🌙', body: 'Poświęć pięć minut sobie i swojemu głosowi.' },
    { title: 'Każdy powrót się liczy 🩵', body: 'Ominął Cię dzień? Nic się nie stało. Wracamy tam, gdzie skończyliśmy.' },
  ],
  screen: {
    title: 'Wszystko na bieżąco',
    body: 'Na razie nic nowego. Przypomnienia o praktyce i nowości pojawią się tutaj.',
  },
  channel: {
    name: 'Przypomnienia o praktyce',
    description: 'Codzienne przypomnienia o praktyce',
  },
};
