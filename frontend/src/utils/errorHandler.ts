import { isAxiosError } from 'axios';

export const getErrorMessage = (error: unknown): string => {
  if (isAxiosError(error)) {
    if (error.response) {
      const { status, data } = error.response;
      if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
        return data.message;
      }
      if (typeof data === 'string' && data.trim()) {
        return data;
      }

      switch (status) {
        case 400:
          return 'Nieprawidłowe dane. Sprawdź wprowadzone informacje.';
        case 401:
          return 'Brak autoryzacji. Zaloguj się ponownie.';
        case 403:
          return 'Brak uprawnień do wykonania tej operacji.';
        case 404:
          return 'Zasób nie został znaleziony.';
        case 409:
          return 'Konflikt danych. Zasób już istnieje.';
        case 422:
          return 'Dane nie przeszły walidacji.';
        case 429:
          return 'Zbyt wiele żądań. Spróbuj ponownie później.';
        case 500:
          return 'Błąd serwera. Spróbuj ponownie później.';
        case 502:
          return 'Błąd bramy. Serwer jest niedostępny.';
        case 503:
          return 'Serwis niedostępny. Spróbuj ponownie później.';
        case 504:
          return 'Przekroczono limit czasu żądania.';
        default:
          return `Błąd HTTP ${status}. Spróbuj ponownie później.`;
      }
    }

    if (error.request) {
      return 'Brak połączenia z serwerem. Sprawdź połączenie internetowe.';
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Wystąpił nieoczekiwany błąd.';
};

export const handleApiError = (error: unknown): string => getErrorMessage(error);
