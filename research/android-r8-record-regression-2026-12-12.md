# Android R8 — rekordy Expo, 12 grudnia 2026

Android25 nie został dopuszczony do publikacji. Run48943837803 zainstalował podpisany APK, ale aplikacja nie utworzyła remont_v2.db. Logcat06:54:49UTC pokazuje NativeDatabase.constructor / OpenDatabaseOptions / NullPointerException. Testy zatrzymały się przed18przypadkami; nie jest to awaria samego seeda.

Wersja24 bezR8 przeszła18/18+3kopie i68screenów, została wysłana do Google. Optymalizacja25 pozostaje wyłącznie kandydatem.

Zainstalowany expo-modules-core3.0.30 zachowuje implementacje Record, ale nie samą adnotację Field. Mapping25 potwierdza Field -> b7.b. [Scalona poprawka Expo51206](https://github.com/expo/expo/pull/51206) opisuje ten sam błąd konwersji opcji przy R8/SDK54 i zachowanie adnotacji bez zmiany nazwy. Nie dowodzi to usunięcia wartości domyślnej adnotacji; takiego wniosku nie wyciągamy.

Android26 dodaje jedną regułę keep dla expo.modules.kotlin.records.Field w pluginie Expo, bez zmiany zależności i bez wyłączania R8. Prebuild dopisuje ją raz do proguard-rules.pro. Wymaga nowego podpisanegoAPK/AAB, sprawdzenia mapping, pełnej akceptacji bazy/kopii/zdjęć oraz kontroli wyglądu. Przygotowane dodatkowe testy dużejczcionki/tabletu dla25 nie zostały uruchomione — trzeba skierować je na zaakceptowanego następcę.
