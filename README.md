# Bitácora Naturalista

Aplicación personal de naturalismo de Ignacio Ariel Martinez, derivada de [Seek de iNaturalist](https://github.com/inaturalist/SeekReactNative). Proyecto independiente, no oficial. Se conserva la licencia MIT y la atribución original.

## Primera etapa (en desarrollo)

- Identidad Android independiente: `ar.nachomartinez.bitacoranaturalista`. Se instala por separado de Seek; no accede automáticamente a los datos privados de Seek.
- Exportación de la colección completa desde Observaciones: CSV (Excel/Sheets), JSON (datos estructurados), GeoJSON (SIG/QGIS) y HTML (fichas imprimibles, todavía sin fotografías).
- No requiere conexión para exportar. Coordenadas desactivadas por defecto; habilitarlas explícitamente para obtener puntos en GeoJSON.
- Utiliza un selector de destino nativo en Android; las demás plataformas comparten el texto.
- La base heredada guarda la primera observación de cada especie. No hay migración automática, restauración JSON ni sincronización Firebase en esta etapa.

## Construcción y límites

Se mantiene la arquitectura React Native. Para Android se necesitan Node según `.nvmrc`, SDK/NDK, JDK y dependencias; preparar `config.ts`, `config.xml` y modelos siguiendo las instrucciones originales más abajo. No publicar secretos ni reutilizar credenciales, firmas, cuentas o API keys de iNaturalist. Los modelos públicos de prueba tienen cobertura reducida y no equivalen al reconocimiento completo de Seek. Obtener las credenciales necesarias para servicios en línea y usar una clave de firma propia. Para la firma release configurar `BITACORA_RELEASE_STORE_FILE`, `BITACORA_RELEASE_KEY_ALIAS` y `BITACORA_RELEASE_KEY_PASSWORD` de forma privada.

La compilación Android y la prueba del selector de archivos en un teléfono quedan pendientes. No hay APK publicado todavía.

Para intentar una instalación de prueba sin computadora: activar GitHub Actions en el fork, abrir el workflow manual **Bitácora Naturalista · APK de prueba**, pulsar Run workflow y descargar el artefacto ZIP cuando finalice correctamente. Extraer e instalar el APK en Android. Esta compilación usa un identificador `.preview` independiente, firma de depuración y modelos públicos. No usar como versión definitiva para datos importantes: las claves de depuración de distintos runners pueden variar, por lo que futuras instalaciones podrían requerir desinstalar la preview y perder sus datos. Las funciones de red que requieren claves (mapas, sesión, etc.) no están configuradas.

## Hoja de ruta

1. Compilar una versión de prueba Android y verificar cámara, exportación offline y almacenamiento.
2. Investigar reconocimiento ampliado con modelos autorizados y cobertura de Argentina.
3. Permitir migración desde exportaciones de iNaturalist/Seek (según disponibilidad), importación JSON validada y copias fotográficas.
4. Separar avistamientos individuales de la colección de especies; notas, identificaciones dudosas y revisión taxonómica.
5. Fichas PDF A5/A6 con fotos, margen de perforado y selección de impresión.
6. Plano de observaciones con capas y filtros; integración geográfica offline donde sea viable.
7. Sincronización Firebase opcional, privada, con reglas por usuario y recuperación de conflictos.
8. Diseño visual propio en todas las pantallas, accesibilidad y estadísticas.

---

# Seek App Version 2.x

[Seek](https://www.inaturalist.org/pages/seek_app) is an app for identifying plants and animals. It is available on iOS and Android., if you'd like to help out, please see [CONTRIBUTING](https://github.com/inaturalist/SeekReactNative/blob/main/CONTRIBUTING.md).

## Requirements
* [Android and iOS environment setup](https://reactnative.dev/docs/environment-setup) described in the RN docs
* [Android NDK and cmake setup](https://developer.android.com/studio/projects/install-ndk) described in the Android developer docs
## Installation
1. Make sure you're running the Node version specified in `.nvmrc`. Realm only works with certain versions of Node, so you will need this for local data storage.
2. Install dependencies with `npm install`
3. If building for iOS, run `npx pod-install` from within the `ios` directory.

## Setup files
1. Go to `android/app/src/main/res/values` and rename `config.example.xml` to `config.xml` (and change its values to match your API keys)
2. Rename `config.example.ts` to `config.ts` and change the JWT secret and OAuth credentials.
   - If you have a `config.js` from before the TypeScript switch, move its values into `config.ts` and delete `config.js`. Metro resolves `config.js` before `config.ts`, so the app keeps loading the old file while the type-check reads the new one.
   - **Debug builds** (`npm run ios` / `npm run android`) connect to **iNaturalist staging** automatically.
   - Add optional `stagingJwtSecret`, `stagingAppId`, and `stagingAppSecret` in `config.ts` for staging login and anonymous API access. If omitted, the production values are used as a fallback.
   - **Release builds** always use production (`jwtSecret`, `appId`, `appSecret`).
3. Add AR Camera model and taxonomy files.
    1. Add the example model files by executing `npm run add-example-model`. If that does not work continue with the next steps.
    1. If the download script fails: The sample model files are available in the latest release in this [`repository`](https://github.com/inaturalist/model-files).
    1. On Android, these files are named `INatVision_Small_2_fact256_8bit.tflite`, `INatGeomodel_Small_2_8bit.tflite` and `taxonomy.csv`. Create a camera folder within Android assets (i.e. `android/app/src/debug/assets/camera`) and place the files there.
    1. On iOS, these files are named `smallINatVision_Small_2_fact256_8bit.mlmodel`, `INatGeomodel_Small_2_8bit.mlmodel` and `taxonomy.csv`, but need to be renamed to `optimized_model_v2_30.mlmodel`, `geomodel_v2_30.mlmodel` and `taxonomy_v2_30.csv`, respectively, and placed in the `ios` folder. The Xcode project already references them as resources.
    1. Unzip the common names file `commonNames.tar.gz` into `utility/commonNames` to allow the AR camera to load common names in localized languages.
    1. Copy `commonNamesIndex.example` from the utility directory to a new index.ts file into the new directory `utility/commonNames`.
5. For Fastlane, add `.env` file and corresponding JSON_KEY_ANDROID file, following example in `.env.example`.
6. Add `local.properties` file to `android` folder with correct sdk path to build on an Android device.

## Run build
1. Run `npm start`
2. Build locally to a device or simulator by running `npm run ios` or `npm run android`

## Manual Linking
Most third-party libraries use autolinking as of [React Native 0.60.0](https://facebook.github.io/react-native/blog/2019/07/03/version-60#native-modules-are-now-autolinked). Any exceptions are listed in the `react-native.config.js` file.

### Rozenite (React Native DevTools plugins)
You may optionally, as an environment variable, set the Rozenite env var to enable the Rozenite React Native DevTools plugins: `WITH_ROZENITE=true npm start`. This makes the installed Rozenite plugins available in React Native DevTools in their respective tabs.

## Tests
We currently have three kinds of tests:

1. `tests/integration`: Tests the integration of multiple modules, e.g. a list of observation that makes requests to a mocked API, persists the response data in local storage, retrieves the data from local storage and renders components.
2. `tests/unit`: Tests only specific modules, like a single component, or a hook.
3. `e2e`: Tests user interactions on the finished app build running on the iOS simulator (see below).

### Unit tests & integration tests
We're using [Jest](https://jestjs.io/) and [React Native Testing Library](https://callstack.github.io/react-native-testing-library/) for most of our tests.

```bash
# Run all tests
npm test

# Run only the tests related to files changed since origin/main (including uncommitted changes); `git fetch` first
npm run test:changed
```

### Before pushing
`npm run check` runs lint, the type-check, and the unit and integration tests, and fails if any of them fails. CI runs the same command, with `config.example.ts` copied to `config.ts` and the common-names dictionaries mocked.

### E2E tests
We're using [Detox](https://wix.github.io/Detox/docs/19.x/) for E2E tests. If you want to run the e2e tests on your local machine (MacOS only), make sure you fulfill the RN development requirements, see above, and also follow the test-specific [environment setup](https://wix.github.io/Detox/docs/19.x/introduction/ios-dev-env/).

```bash
# Build the app and run the tests
npm run e2e
```

If you have built the app already for a previous test, and just want to run an updated test without changing the app code, you can run `npm run e2e:test`.

If you are running into some issues after the tests have been working for some time, try updating `applesimutils` with `brew update && brew upgrade applesimutils`.

## Troubleshooting
1. One common issue in React Native involves libraries not being found by the bundler. If this happens, try `npx react-native clean-project` to clear caches and reinstall node_modules and pods.

## Translations
We do our translations on Crowdin. Head over to https://crowdin.com/project/seek and create an account, and you can start suggesting translations there. We regularly export translations from Crowdin and import them to this project.

## Adding New Locales

When a language is at least 20% translated on Crowdin, follow these steps to enable it in the app.

1. Import translation files into `i18n.ts`.
2. Add localized names to `utility/dictionaries/languageDict.js` for users to be able to choose a locale in settings.
3. Import languages in `utility/dateHelpers.js` so date strings can be correctly translated.
4. Use staging to add new locales to `seek_common_names.rb`.
5. Generate a compressed `commonNames.tar.gz` directory via staging and copy it to your local machine
6. Spot check that common name translations look correct, then overwrite existing files in `utility/commonNames`.
7. If needed, load additional files via `addCommonNamesFromFile` function in `utility/commonNamesHelpers.js`.

## Releasing a new version
1. Write release notes based on commits since the last release. Try to keep them brief but emphasize what's new and what's fixed. Just keep them in a text editor; you'll save them at a later step.
1. Edit `package.json` and update the `version` per semantic versioning rules: bump the patch version if the only changes were bug fixes, bump minor version if there were new features, and bump the major version if the app was completely re-written or can't import data from previous versions.
1. `npm install` to set the version in `package-lock.json`
1. Commit changes
1. Bump the build numbers manually
1. Commit changes
1. `bundle exec fastlane android internal`
1. `bundle exec fastlane ios beta`
1. `bundle exec fastlane android build_apk`
1. You need to make a tag before next step following the previous pattern
1. `bundle exec fastlane github_release`
