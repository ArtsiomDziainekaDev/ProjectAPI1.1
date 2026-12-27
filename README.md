# Mobilny kantor walutowy z integracją API NBP

Projekt z przedmiotu **Zagadnienia sieciowe w systemach mobilnych**.  
Część 1 to projekt koncepcyjny. Ten plik opisuje system z dokumentacji oraz aktualny stan kodu w repozytorium.

## Informacje ogólne

| Pole | Wartość |
|------|---------|
| Nazwa projektu | Mobilny kantor walutowy z integracją API NBP |
| Temat | System mobilny kantoru wymiany walut |
| Autorzy | Artsiom Dziaineka — 68088<br>Volodymyr Hryhoriak — 55651 |
| Kierunek | Informatyka |
| Rok / semestr | 4 / 7 |
| Prowadzący | Marcin Kacprowicz |
| Data części 1 | 29.11.2026 |

## Cel projektu

System obsługuje osobisty kantor walutowy na urządzeniu mobilnym. Użytkownik zakłada konto, zasila je symulowanym przelewem w złotych, ogląda aktualne i archiwalne kursy Narodowego Banku Polskiego, kupuje i sprzedaje waluty obce oraz sprawdza stan portfela i historię operacji.

Dokumentacja części 1 jest projektem koncepcyjnym. Logika salda oraz kurs użyty przy wymianie należą wyłącznie do Web Service. Aplikacja mobilna wysyła intencję operacji i pokazuje wynik zwrócony przez serwer. Aplikacja nie ustala nowego stanu środków.

Zasilenie konta jest symulowanym przelewem wirtualnym. Projekt nie obejmuje prawdziwego przelewu bankowego ani obsługi gotówki w kasie. Walutą rozliczeniową jest PLN. Waluty obce przewidziane w projekcie to USD, EUR, GBP i CHF.

## Zakres

Projekt obejmuje trzy moduły:

- **Aplikacja mobilna (React Native)** — rejestracja, logowanie, zasilenie, kursy, kupno, sprzedaż, portfel i historia.
- **Web Service (Java Spring Boot)** — uwierzytelnianie, walidacja, pobieranie kursów NBP oraz jedyne miejsce zmiany sald i zapisu transakcji.
- **Baza danych (PostgreSQL)** — użytkownicy, salda walutowe oraz historia transakcji razem z użytym kursem i czasem operacji.

Czwartym uczestnikiem jest API NBP. Aplikacja nie łączy się bezpośrednio ani z bazą, ani z NBP.

## Wymagania funkcjonalne

| ID | Funkcja | Działanie | Priorytet |
|----|---------|-----------|-----------|
| F1 | Rejestracja | Użytkownik podaje e-mail i hasło. Serwer tworzy konto oraz saldo PLN równe 0. | Wysoki |
| F2 | Logowanie | Po poprawnym haśle serwer zwraca token JWT. | Wysoki |
| F3 | Zasilenie konta | Symulowany przelew zwiększa saldo PLN i zapisuje transakcję DEPOSIT z kursem 1 oraz czasem operacji. | Wysoki |
| F4 | Aktualne kursy | Zalogowany użytkownik widzi ostatnią tabelę C NBP: bid, ask i datę obowiązywania. | Wysoki |
| F5 | Kursy archiwalne | Użytkownik wybiera walutę i zakres dat. Serwer zwraca historię tabeli C. | Wysoki |
| F6 | Kupno waluty | Serwer liczy koszt po kursie ask, sprawdza saldo PLN i w jednej transakcji księguje wymianę. | Wysoki |
| F7 | Sprzedaż waluty | Serwer używa kursu bid, sprawdza saldo waluty obcej i księguje wymianę. | Wysoki |
| F8 | Podgląd portfela | Serwer zwraca aktualne salda. Aplikacja nie wylicza ich samodzielnie. | Wysoki |
| F9 | Historia transakcji | Serwer zwraca typ, kwoty, użyty kurs, datę tabeli NBP oraz czas zapisu. | Wysoki |

Kupno waluty przez użytkownika oznacza sprzedaż tej waluty przez kantor i używa kursu ask. Sprzedaż waluty przez użytkownika używa kursu bid.

## Wymagania niefunkcjonalne

| ID | Nazwa | Opis |
|----|-------|------|
| N1 | Wydajność | Odczyt portfela i historii nie wywołuje NBP. Docelowy czas odpowiedzi przy dostępnym NBP nie przekracza 2 s. |
| N2 | Bezpieczeństwo haseł | Hasła są skrótem BCrypt. Token JWT wygasa i jest przesyłany w nagłówku Authorization. |
| N3 | Autoryzacja | Operacje na portfelu dotyczą wyłącznie użytkownika wynikającego z tokenu. |
| N4 | Spójność danych | Wymiana i zmiana sald wykonują się w jednej transakcji bazy, z blokadą wierszy `SELECT … FOR UPDATE`. |
| N5 | Dokładność kwot | Kwoty mają typ `NUMERIC(19,4)`, kurs `NUMERIC(19,6)`. Obliczenia używają `BigDecimal`. |
| N6 | Źródło kursu | Kurs zapisuje serwer. Wartość przysłana przez aplikację jest ignorowana. |
| N7 | Walidacja | Serwer odrzuca kwotę ≤ 0, nieznaną walutę, brak środków i kurs spoza ostatniej tabeli C. |
| N8 | Odporność na NBP | Gdy NBP jest niedostępne, podgląd może pokazać ostatnią tabelę z pamięci. Nowa wymiana jest wtedy zabroniona. |
| N9 | Czas | Znaczniki czasu są zapisywane w UTC i pokazywane w strefie użytkownika. |
| N10 | Logi | Logi nie zawierają haseł ani tokenów. |

## Przypadki użycia

Aktorem głównym jest użytkownik, aktorem pomocniczym — API NBP. Podgląd kursów oraz kupno i sprzedaż włączają pobranie kursu.

- **UC1 Rejestracja.** E-mail i hasło o długości co najmniej 8 znaków. Serwer zapisuje skrót hasła i saldo PLN = 0.
- **UC2 Logowanie.** Serwer zwraca JWT albo odmawia dostępu bez ujawniania, czy konto istnieje.
- **UC3 Zasilenie.** Po zalogowaniu użytkownik podaje kwotę PLN. Serwer zwiększa saldo i zapisuje DEPOSIT z kursem 1.
- **UC4 Aktualne kursy.** Serwer pobiera tabelę C i zwraca kod waluty, bid, ask, numer tabeli i datę.
- **UC5 Archiwum.** Użytkownik podaje kod waluty oraz datę początkową i końcową. Serwer zwraca historię tabeli C.
- **UC6 Kupno.** Serwer bierze ask, sprawdza saldo PLN i księguje obie strony albo wycofuje operację.
- **UC7 Sprzedaż.** Ten sam przebieg z kursem bid i sprawdzeniem salda waluty obcej.
- **UC8 Portfel.** Serwer zwraca wiersze sald, w tym PLN równe zero, jeśli konto nie było zasilone.
- **UC9 Historia.** Serwer zwraca transakcje malejąco po czasie zapisu, razem z kursem faktycznie użytym.

## Model dziedziny

- `User` przechowuje tożsamość.
- `Balance` to jeden wiersz salda dla pary użytkownik–waluta.
- `ExchangeTransaction` jest zapisem DEPOSIT, BUY albo SELL i zawiera kopię kursu użytego w chwili księgowania.
- `NbpRate` jest kursem pobranym z NBP i nie zastępuje historii transakcji.
- `WalletService` wykonuje zasilenie i zmienia salda.
- `ExchangeService` pobiera kurs, zmienia salda przez `WalletService` i zapisuje transakcję.
- Klient mobilny wysyła intencję operacji i nie zmienia kwoty salda.

## Baza danych

| Tabela | Zawartość |
|--------|-----------|
| `users` | `id`, unikalny `email`, `password_hash`, `created_at` |
| `balances` | `user_id`, `currency_code`, `amount NUMERIC(19,4)`, `updated_at`. Para użytkownik–waluta jest unikalna, kwota nie może być ujemna. |
| `transactions` | typ DEPOSIT, BUY albo SELL, obie strony wymiany, `rate NUMERIC(19,6)`, dane tabeli C oraz `created_at` |

Dla BUY i SELL wymagane są tabela C i data kursu. Dla DEPOSIT `rate = 1`, a pola NBP pozostają puste.

Przykłady:

- Zasilenie 1000 PLN: obie strony to PLN, kurs 1, saldo PLN rośnie o 1000.
- Kupno 100 USD przy ask 4,0500: z PLN schodzi 405,00, na USD wpływa 100,00.
- Sprzedaż 100 USD przy bid 3,9500: z USD schodzi 100,00, na PLN wpływa 395,00.

Obie zmiany salda i zapis transakcji wykonują się w jednej transakcji SQL. Błąd powoduje wycofanie, więc portfel zostaje bez zmian.

## Architektura i kontrakt API

Aplikacja woła REST i przekazuje JSON. Poza rejestracją i logowaniem dołącza nagłówek `Authorization: Bearer <JWT>`.

Web Service woła NBP po HTTPS, bez klucza:

- bieżąca tabela C: `/api/exchangerates/tables/C/?format=json`
- historia: `/api/exchangerates/rates/C/{kod}/{od}/{do}/?format=json`

Dostęp do PostgreSQL odbywa się przez JDBC. Zasilenie i wymiana otwierają transakcję aplikacyjną.

Kontrakt przewidziany dla aplikacji mobilnej:

| Metoda | Ścieżka | Znaczenie |
|--------|---------|-----------|
| POST | `/api/auth/register` | e-mail i hasło |
| POST | `/api/auth/login` | token JWT |
| POST | `/api/wallet/deposits` | kwota PLN |
| GET | `/api/wallet` | aktualne salda |
| GET | `/api/rates/current` | ostatnia tabela C |
| GET | `/api/rates/history` | archiwum tabeli C |
| POST | `/api/exchange/buy` | kod waluty i ilość |
| POST | `/api/exchange/sell` | kod waluty i ilość |
| GET | `/api/transactions` | historia zalogowanego użytkownika |

Odpowiedź 401 oznacza brak lub zły token, 400 — niepoprawne żądanie, 422 — regułę biznesową. Przy 422 salda nie zmieniają się.

Przy kupnie serwer pobiera ask, blokuje salda, sprawdza środki i zapisuje transakcję. Sprzedaż przebiega tak samo z kursem bid. Zasilenie nie woła NBP i używa kursu 1.

## Plan realizacji

| Etap | Opis | Termin |
|------|------|--------|
| 1 | Analiza wymagań i projekt koncepcyjny | listopad 2026 |
| 2 | Model bazy danych i kontrakt API | grudzień 2026 |
| 3 | Web Service: auth, portfel, wymiana, klient NBP | styczeń 2027 |
| 4 | Aplikacja mobilna React Native | styczeń–luty 2027 |
| 5 | Integracja składników i test scenariuszy | styczeń–luty 2027 |

## Stan implementacji

Repozytorium zawiera działający stos: aplikację mobilną Expo, frontend webowy, Spring Boot i PostgreSQL. Obecny kod to aplikacja zamówień kryptowalut i walut fiat. Nie jest jeszcze kantorem opisanym w dokumentacji części 1.

### Stos

| Warstwa | Technologia |
|---------|-------------|
| Backend | Spring Boot 3.2, Java 21, Spring Security, JWT, JPA, Flyway |
| Baza | PostgreSQL 16 |
| Frontend web | React 18, TypeScript, MUI, Vite |
| Aplikacja mobilna | Expo SDK 58, React Native 0.88, Expo Router, Redux Toolkit |
| Uruchomienie | Docker Compose: PostgreSQL, backend, Nginx z frontendem |

### Zrobione

- Rejestracja z nazwą użytkownika, e-mailem i hasłem. Serwer wymaga hasła o długości co najmniej 6 znaków.
- Logowanie, sprawdzenie tokenu, JWT oraz role `USER` i `ADMIN`. Hasła są skrótem BCrypt.
- Mobilne i webowe API z uwierzytelnianiem.
- Tabele użytkowników, ról, zamówień i ulubionych kryptowalut w PostgreSQL, migracje Flyway.
- Kursy 15 kryptowalut z Binance: BTC, ETH, BNB, ADA, SOL, DOT, LINK, LTC, XRP, DOGE, AVAX, MATIC, UNI, ATOM, FIL. Dostępne są też świece do wykresu.
- Kursy USD, EUR i GBP względem PLN z CurrencyFreaks. Gdy zewnętrzne API nie odpowiada, serwer zwraca kurs zapasowy.
- Składanie zamówień, historia zamówień ze znacznikiem czasu oraz zmiana statusu przez administratora.
- Statusy zamówienia: `PENDING_PAYMENT`, `PENDING_CONFIRMATION`, `CONFIRMED`, `IN_PROGRESS`, `READY_FOR_PICKUP`, `COMPLETED`, `CANCELLED`.
- Panel administratora: lista zamówień, zmiana statusu i oznaczenie odbioru.
- Aktualności z NewsAPI oraz streszczenia z Gemini.
- Aplikacja mobilna: logowanie, kalkulator, ulubione monety, rynek z wykresem, aktualności, profil, ustawienia, edycja profilu i panel administratora.
- Jasny motyw mobilny, pływający pasek zakładek, ikony walut, języki EN / PL / RU.
- Token JWT na urządzeniu w SecureStore; w przeglądarce zapasowo AsyncStorage. Cache listy rynku i zamówień w AsyncStorage.
- Zdjęcie profilu z aparatu albo galerii przez `expo-image-picker`.
- Frontend webowy: logowanie, kalkulator, rynek, aktualności, profil, koszyk, zamówienia i panel administratora.
- Testy mobilne Jest: 9 zestawów, 47 testów.
- Uruchomienie backendu, frontendu web i PostgreSQL przez Docker Compose.

Portfel na klientach jest sumą zakończonych zamówień. Serwer nie przechowuje salda użytkownika.

### Obecne API

| Metoda | Ścieżka | Znaczenie |
|--------|---------|-----------|
| GET | `/api/health` | stan backendu |
| POST | `/api/auth/signup` | rejestracja |
| POST | `/api/auth/signin` | logowanie i JWT |
| GET | `/api/auth/check` | sprawdzenie tokenu |
| GET | `/api/crypto` | lista kryptowalut |
| GET | `/api/crypto/{symbol}/price` | cena kryptowaluty |
| GET | `/api/crypto/{symbol}/klines` | świece wykresu |
| GET | `/api/crypto/favorites` | ulubione kryptowaluty |
| POST | `/api/crypto/favorites/{symbol}` | dodanie ulubionej |
| DELETE | `/api/crypto/favorites/{symbol}` | usunięcie ulubionej |
| GET | `/api/currencies` | kursy USD, EUR, GBP względem PLN |
| GET | `/api/currencies/rate` | kurs pary walut |
| GET | `/api/currencies/external-rate` | ten sam kurs pod drugą ścieżką |
| POST | `/api/orders` | nowe zamówienie |
| GET | `/api/orders/my` | zamówienia zalogowanego użytkownika |
| GET | `/api/news` | aktualności |
| POST | `/api/news/refresh` | odświeżenie aktualności |
| GET | `/api/admin/orders` | wszystkie zamówienia, tylko administrator |
| GET | `/api/admin/active-orders` | aktywne zamówienia, tylko administrator |
| PUT | `/api/admin/orders/{orderId}/status` | zmiana statusu |
| POST | `/api/admin/orders/{orderId}/collect` | oznaczenie odbioru |

### Niezrobione względem dokumentacji

- Integracja z API NBP i tabela C: bid, ask, numer tabeli i data obowiązywania.
- Archiwalne kursy NBP dla wybranej waluty i zakresu dat.
- Saldo PLN tworzone przy rejestracji oraz wirtualne zasilenie konta.
- Portfel, którego źródłem prawdy jest serwer, a nie suma zamówień po stronie klienta.
- Kupno i sprzedaż jako wymiana sald: ask przy kupnie, bid przy sprzedaży.
- Tabele `balances` i `transactions` z typem DEPOSIT, BUY, SELL oraz zapisanym kursem.
- Atomowa wymiana z blokadą sald i wycofaniem przy braku środków.
- Kwoty `NUMERIC` i obliczenia `BigDecimal` w logice kantoru.
- Obsługa CHF.
- Kontrakt mobilny z dokumentacji: `/api/wallet`, `/api/rates`, `/api/exchange`, `/api/transactions`. Rejestracja i logowanie działają pod `/api/auth/signup` i `/api/auth/signin`.
- Hasło rejestracji o długości co najmniej 8 znaków. Obecna rejestracja wymaga 6 znaków.
- Zakaz nowej wymiany, gdy świeży kurs NBP jest niedostępny.

## Możliwe rozszerzenia

Po ukończeniu podstawowej wersji kantoru można rozważyć:

- obsługę kolejnych walut z tabeli C,
- powiadomienie o zmianie kursu wybranej waluty,
- podgląd ostatnio pobranego portfela bez sieci, bez zmiany salda offline,
- zastąpienie symulowanego przelewu integracją z prawdziwym operatorem płatności.

## Uruchomienie obecnego kodu

Obecna aplikacja uruchamia się lokalnie przez Docker. To nie jest jeszcze kantor z API NBP.

Wymagania: Docker 20.10+, Docker Compose 2.0+. Dla aplikacji mobilnej: Node.js 18+.

1. Skopiuj `.env.example` do `.env` i ustaw `POSTGRES_PASSWORD`, `JWT_SECRET` oraz `TESTING_APP_SECRET`.
2. Dla kursów fiat ustaw `CURRENCYFREAKS_APIKEY`. Dla aktualności ustaw `NEWSAPI_KEY` i `GEMINI_API_KEY`.
3. Uruchom:

```bash
docker compose up
```

- Frontend web: http://localhost
- Backend API: http://localhost:8081
- PostgreSQL: localhost:5432

Aplikacja mobilna:

```bash
cd mobile
npm install
```

Skopiuj `mobile/.env.example` do `mobile/.env` i ustaw `EXPO_PUBLIC_API_URL`:

- przeglądarka: `http://localhost:8081`
- emulator Android: `http://10.0.2.2:8081`
- telefon w tej samej sieci: `http://IP_KOMPUTERA:8081`

```bash
npx expo start --port 8082 -c
```

Backend zostaje na porcie 8081. Expo działa na porcie 8082.

Testy i kontrola mobilna:

```bash
cd mobile
npx tsc --noEmit
npm run lint
npm test -- --watchAll=false
```

Budowa frontendu web:

```bash
cd frontend
npm install
npm run build
```

## Struktura repozytorium

```
backend/            Spring Boot, REST API, PostgreSQL, Flyway
frontend/           React, Vite, MUI
mobile/             Expo 58, React Native, Expo Router
docker-compose.yml
.env.example
README.md
```

## Źródła

- Narodowy Bank Polski, API tabel kursów: https://api.nbp.pl/
- Binance API: https://binance-docs.github.io/apidocs/spot/en/
- CurrencyFreaks: https://currencyfreaks.com/
- NewsAPI: https://newsapi.org/
- Dokumentacja Spring Boot: https://docs.spring.io/spring-boot/docs/current/reference/html/
- Dokumentacja React Native: https://reactnative.dev/docs/getting-started
- Dokumentacja Expo: https://docs.expo.dev/
- Dokumentacja PostgreSQL: https://www.postgresql.org/docs/current/

## Licencja

Projekt edukacyjny.
