# Testy API i wspólnego backendu

Wymagania: Node 24, zależności z `pnpm install --frozen-lockfile`.
Z katalogu głównego repozytorium:

```sh
node scripts/test-api.cjs
node scripts/test-api.cjs artifacts/api-server/test/delivery-routes.test.ts
node scripts/test-api.cjs artifacts/api-server/src/lib/retailer-connection-guard.test.ts
```

Runner uruchamia wszystkie `*.test.ts` z `artifacts/api-server/test` oraz
`artifacts/api-server/src`, także w podkatalogach. Drugi katalog zawiera
testy dostaw, łączenia koszyków, odświeżania cen i połączeń ze sklepami;
nie wolno pomijać go w pełnej kontroli. Na początku runner podaje liczbę
uruchamianych plików z każdego katalogu. Ścieżki podane w argumentach
wybierają testy z obu katalogów; powtórzona ścieżka uruchamia się raz.
Każdy plik ma osobny proces Node; jednocześnie działają najwyżej cztery. Adapter korzysta
z TypeScript już obecnego w repozytorium, obsługuje importy modułów Expo,
alias `@/`, adresy `file:` i `import.meta.url`. Nie zmienia konfiguracji
modułów ani kompilacji produkcyjnej. Tymczasowe pliki powstają w ignorowanym
`.local/` i są usuwane po zakończeniu testów.

Stary skrypt pakietu API (`tsx --test`) nie obsługuje wszystkich importów
między ESM serwera a CommonJS aplikacji. Do pełnej kontroli używaj powyższego
runnera. Transpilacja testów nie zastępuje kontroli typów:

```sh
pnpm --filter ./artifacts/api-server typecheck
pnpm --filter ./artifacts/mobile typecheck
```

Zapisane odpowiedzi sklepów mają rzeczywiste daty i terminy ważności. Test
odtwarzający dawną wycenę ustawia lokalny zegar `t.mock.timers` na datę
zapisu; nie przedłuża ważności danych ani nie zmienia dat w fixture.
Osobne scenariusze sprawdzają odrzucanie cen i promocji po terminie.

Dane do testów koszyka wybieraj po `source.id`, nie indeksie w rosnącym
katalogu. W testach wspólnych odczytów cen i dostawy korzystaj z tego samego
`RetailerConnectionGuard`, tak jak `createRemontService`; sesje prywatnych
koszyków nadal pozostają oddzielne. Żadna wycena w testach nie składa
zamówienia i nie stanowi dowodu aktualnej ceny w sklepie.
