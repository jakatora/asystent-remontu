# Optymalizacja Androida — 12 grudnia 2026

Oddzielna poprawka po zamrożonym wydaniu1.3.0(24), źródło bazowe8a2987627cf243835c3112dbc21686026b09138d. Nie zawiera jej APK/AAB24 wgrany do Google Play.

Google Play pokazał1% obfuskacji publicznej wersji14. [Progi Android Vitals](https://developer.android.com/google/play/vitals) przewidują25% dla aplikacji zDEX>10MB i możliwy wpływ na widoczność od lutego2027. Wygenerowany Android24 ma wyłączone minify/shrinkResources oraz domyślne `proguard-android.txt`, które zawiera `-dontoptimize`.

Dodano lokalną wtyczkę Expo korzystającą z `withGradleProperties` i `withAppBuildGradle`: włącza minify i usuwanie nieużywanych zasobów tylko dla release, ustawia oficjalne reguły `proguard-android-optimize.txt`. Wtyczka zatrzymuje prebuild przy nieznanym szablonie zamiast cicho pomijać optymalizację. Zachowane zależności, identyfikatory prac, obliczenia i dane użytkownika. Nie dodano expo-build-properties ani innych pakietów.

Zablokowano USE_BIOMETRIC i USE_FINGERPRINT dodawane przez zależności SecureStore/AndroidX: kod przechowywania sesji nie używa requireAuthentication. Szyfrowane przechowywanie tokenu i reguły wykluczające go z kopii pozostają.

Wymagana walidacja: wygenerowany projektAndroid z nowymi właściwościami, regułyProGuard, zachowany podpis, mapping/release, wynik analizyDEX, pełne testy tego konkretnegoAPK (szczególnieSQLite,SecureStore,Hermes,zdjęcia,kopie,współpraca) i ocena ekranów. Następny build wymaga nowego versionCode; nie zastępować24 pod tym samym numerem. iOS23 nie wymaga zmiany z powodu tej wtyczkiAndroid.

Źródła: [Expo mods](https://docs.expo.dev/config-plugins/mods/), [Android shrink code](https://developer.android.com/build/shrink-code), [DEX code optimization](https://developer.android.com/google/play/vitals/code-optimization). Właściwości Gradle potwierdzono w rzeczywistym szablonie SDK54 użytym do kompilacji24; strona historycznej wersjiExpo przekierowuje do najnowszej dokumentacji, więc nie zakładamy zgodności na podstawie samego URL.
