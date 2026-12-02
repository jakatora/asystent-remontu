# Obsługa zgłoszeń wspólnego remontu

Właściciel usługi: Krzysztof Kapusta, jakatora68@gmail.com. Funkcja wymaga regularnego sprawdzania kolejki przez administratora; sam zapis zgłoszenia nie jest jego rozpatrzeniem. Brak automatycznej wysyłki maili.

Wszystkie poniższe ścieżki są pod istniejącym uwierzytelnieniem `adminRequired` wspólnego backendu Railway. Klucz administratora pobierać z konfiguracji usługi, nigdy z aplikacji ani kodu źródłowego. Nie otwierać tych ścieżek publicznie i nie drukować całych remontów w logach.

1. `GET /admin/remont-panel/reports`: przegląd kolejki, sprawdzić wpisy `status=open`.
2. `GET /admin/remont-panel/reports/:id`: zgłoszenie oraz jego remont. Oceniać tylko dane niezbędne do sprawy, w tym zdjęcia powiązane ze wskazaną pozycją.
3. `POST /admin/remont-panel/reports/:id/resolve` z `action` równym `dismiss`, `block_workspace` albo `block_owner`, oraz konkretnym `reason` (10–1000 znaków). Blokada remontu odcina dostęp uczestników; blokada właściciela ogranicza współpracę konta, ale zachowuje możliwość usunięcia konta.
4. Odwołanie na adres kontaktowy; po ponownym rozpatrzeniu `DELETE /admin/remont-panel/blocks/workspace/:id` albo `/blocks/user/:uid` przywraca dostęp. Nie usuwa danych remontu.
5. Wniosek o usunięcie konta z publicznej strony `/usun-konto`: zweryfikować adres właściciela, nie żądać hasła. Usunięcia po odtworzeniu starej kopii serwera trzeba zastosować ponownie. Zgłoszenia z danymi osobowymi należy osobno przejrzeć pod kątem żądania usunięcia.

Użytkownik może zgłosić treść/osobę, opuścić cudzy remont i zablokować kontakt. Właściciel może odebrać dostęp. Każda zaproszona rola widzi cały panel, łącznie z dokumentami i budżetem; to ograniczenie jest wyraźnie opisane przed udostępnieniem. Nie twierdzimy, że administrator monitoruje treści w czasie rzeczywistym.
