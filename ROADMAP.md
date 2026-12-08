# Bozza roadmap plugin BeeEngine

Appunto privato per Antonio. Ordine consigliato per **valore / rischio** (non rompere il core).  
Contratto unico: `src/plugins/PLUGIN_CONTRACT.md` — motore cieco, `attach`/`detach`, niente `loop()` / monkey-patch, `onTick` solo se serve e sempre `off` in `detach`.

Plugin già fatti: **BeeLocale** (`src/plugins/BeeLocale.js`), **BeeInventory** (`src/plugins/BeeInventory.js`).

---

## Ordine suggerito

1. BeeDialogue  FATTO
2. BeeQuest    FATTO
3. BeePost   FATTO
4. BeeTransition  issues
5. BeeActions  
6. BeePreload    issues
7. BeeAtlas  
8. BeeLight *(ultimo tier)*  
9. BeeSpine *(ultimo tier)*  
10. BeeNet *(ultimo tier)*

---

## 1. BeeDialogue FATTO

| | |
| --- | --- |
| **Scopo** | Albero dialoghi: speaker, testo/scelte, advance/choose. |
| **Non è / overlap** | Non è `BeeText.drawHUD`, non è `BeeMenuScene`, non è BeeUI. Soft-dep Locale. |
| **API (bozza)** | `load(tree)`, `start(id?)`, `advance()`, `choose(i)`, `close()`, `isOpen()`, `current()`, `draw(ctx)`, `handleInput(input)`, `onChange`, `toJSON`/`fromJSON`, `attach`/`detach` → `'dialogue'`. |
| **Touchpoint core** | **Nessuno.** Draw da `scene.draw`; input da `BeeInput` passato dal gioco. |
| **Dipendenze** | Opz. BeeLocale. Prepara BeeQuest. |
| **Rischio** | **Basso.** |
| **Spec** | `/workspace/BeeDialogue-SPEC.md` (pronta per Cursor). |

---

## 2. BeeQuest

| | |
| --- | --- |
| **Scopo** | Obiettivi, flag, stato quest, ricompense dichiarative. |
| **Non è / overlap** | Non è `if (score > 10)` in scena; non reimplementa Inventory; non è Save. Persistenza = DTO dentro `BeeSave` del gioco. |
| **API (bozza)** | `define(id, { goals, rewards })`, `start(id)`, `setFlag(k,v)`, `flag(k)`, `complete(goalId)`, `isActive`/`isDone`, `onChange`, `toJSON`/`fromJSON`, registro `'quest'`. |
| **Touchpoint core** | Nessuno. |
| **Dipendenze** | Soft: Inventory (`rewards` → `inventory.add`), Locale (label), Dialogue (`onChange` choice → `setFlag`). Tutte via callback, no import hard. |
| **Rischio** | **Basso.** |
| **Ordine** | Subito dopo Dialogue. |

---

## 3. BeePost

| | |
| --- | --- |
| **Scopo** | FX presentazione Canvas 2D: fade, flash, shake, palette. |
| **Non è / overlap** | Non è `BeeAudioMixer.fade` (audio). Non è transizione di scena. Non aggiungere shake dentro `BeeCamera` al primo giro (`README`: «Niente zoom / shake / deadzone»). |
| **API (bozza)** | `fadeTo(alpha, dur)`, `flash(color, dur)`, `shake(amp, dur)`, `setPalette(map\|null)`, `update(dt)`, `draw(ctx)`, `applyShake(ctx)` / `getOffset()`, registro `'post'`. |
| **Touchpoint core** | **Nessuno obbligatorio.** Attenzione: `onTick` gira **prima** di `clearRect` in `BeeEngine.js` → non disegnare overlay da lì. Il gioco chiama `post.update` + `post.draw` da `scene.draw` (o dopo UI). |
| **Dipendenze** | Opz. Tween/Timeline del gioco per curve; non obbligatori. |
| **Rischio** | **Medio** (timing draw). |
| **Ordine** | Dopo Quest, prima di Light. |

---

## 4. BeeTransition

| | |
| --- | --- |
| **Scopo** | Fade/wipe tra scene nonostante `BeeSceneManager` sia replace-only («niente push/pop/fade»). |
| **Non è / overlap** | Non riscrivere `BeeSceneManager.change`. Non fondere tutto in BeePost (Post = FX in-scena; Transition = cambio scena). |
| **API (bozza)** | `to(sceneName, { duration, color, via })` → fade out → `engine.scenes.change(name)` → fade in; `draw(ctx)`; registro `'transition'`. |
| **Touchpoint core** | Nessuno se wrappa `scenes.change` dall’esterno. Evitare patch a `BeeSceneManager.js`. |
| **Dipendenze** | Può riusare primitives di BeePost (fade) o implementare fade proprio. |
| **Rischio** | **Medio.** |
| **Ordine** | Vicino a Post (dopo o insieme in PR separati). |

---

## 5. BeeActions

| | |
| --- | --- |
| **Scopo** | Action map: `jump` / `confirm` → tasti + gamepad; remap utente. |
| **Non è / overlap** | Non sostituire `BeeInput`. `setKey` è virtual key, non azione. Gamepad oggi solo per focus in `BeeUI.js`, non in `BeeInput.js`. |
| **API (bozza)** | `bind('jump', { keys: ['Space','KeyW'], buttons: [0] })`, `pressed('jump')`, `justPressed('jump')`, `update(input\|pads)`, `toJSON`/`fromJSON` (remap), registro `'actions'`. |
| **Touchpoint core** | Nessuno (legge `engine.input` + `navigator.getGamepads`). In futuro eventuale integrazione soft in BeeUI focus. |
| **Dipendenze** | BeeInput (lettura). |
| **Rischio** | **Medio-basso.** |
| **Ordine** | Dopo i plugin narrativi / polish di base. |

---

## 6. BeePreload

| | |
| --- | --- |
| **Scopo** | Progresso caricamento + schermata/hook su manifest. |
| **Non è / overlap** | Non riscrivere `BeeAssetManager` (`loadManifest` / `loadAssets` già esistono, **senza** percentuali). Non è BeeTransition. |
| **API (bozza)** | `load(manifest, { onProgress })`, `progress` 0..1, `isDone`, `draw(ctx)` barra opzionale, registro `'preload'`. |
| **Touchpoint core** | Preferire wrap di `engine.assets` senza modificare `BeeAssetManager.js`. Se serve `onProgress` nel core, PR **separata** e minima. |
| **Dipendenze** | BeeAssetManager (API pubblica). |
| **Rischio** | **Basso** (come plugin wrap); **medio** se si tocca il core asset. |
| **Ordine** | Quando serve UX di loading. |

---

## 7. BeeAtlas

| | |
| --- | --- |
| **Scopo** | Atlas JSON (TexturePacker / similar): frame per nome, trim/pivot. |
| **Non è / overlap** | Non è griglia fissa di `BeeSpriteSheet`. Non è Spine. Non sostituisce `BeeSprite` / `BeeAnimatedSprite`. |
| **API (bozza)** | `load(image, json)`, `frame(name)`, `draw(ctx, name, x, y)`, `list()`, registro `'atlas'`. |
| **Touchpoint core** | Nessuno. Opz. adapter verso `BeeAnimatedSprite` clips. |
| **Dipendenze** | Immagine da AssetManager. |
| **Rischio** | **Basso.** |
| **Ordine** | Prima di Spine; spesso basta al posto di Spine. |

---

## 8. BeeLight *(tier finale)*

| | |
| --- | --- |
| **Scopo** | Luci 2D, ombre/occlusion cheap su Canvas. |
| **Non è / overlap** | Non è secondo renderer. Non è `shadowBlur` di MenuScene. `BeeLayer` non ha pass luce. |
| **API (bozza)** | `addLight({ x,y,radius,color,intensity })`, `setAmbient`, `update`, `draw(ctx)` post-world, registro `'light'`. |
| **Touchpoint core** | Ideale: zero. Draw chiamato dal gioco dopo world. Un hook `onAfterWorldDraw` nel core sarebbe comodo ma **evitare** finché Post/Transition non stabiliscono la convenzione `plugin.draw(ctx)`. |
| **Dipendenze** | Opz. SpatialHash per culling. |
| **Rischio** | **Alto** (pipeline + perf). |
| **Ordine** | Ultimi. |

---

## 9. BeeSpine *(tier finale)*

| | |
| --- | --- |
| **Scopo** | Scheletro 2D opzionale (runtime Spine o subset ossa). |
| **Non è / overlap** | Non sostituire `BeeSprite` / `BeeAnimatedSprite` / `BeeAnimator` (quest’ultimo = stati **clip**, non ossa). |
| **API (bozza)** | `load(skeleton, atlas)`, `setAnimation(name)`, `update(dt)`, `draw(ctx,x,y)`, stesso “shape” di un animated sprite per hook Animator, registro `'spine'`. |
| **Touchpoint core** | Nessuno. Dipendenza esterna possibile (licenza Spine runtime — attenzione). |
| **Dipendenze** | Preferire BeeAtlas prima; Animator solo se adapter compatibile. |
| **Rischio** | **Alto** (peso, licenze, API). |
| **Ordine** | Dopo Atlas; solo se un titolo reale lo richiede. |

---

## 10. BeeNet *(tier finale)*

| | |
| --- | --- |
| **Scopo** | Sync posa / spawn (snapshot o lockstep leggero). |
| **Non è / overlap** | Non è `engine.on/emit` locale. Non è `BeeSave`. Non è un game server completo. Non ownership del lifecycle entity. |
| **API (bozza)** | `attach` + `transport: { send, onMessage }`, `spawn(prefab, dto)`, `pushPose(id, {x,y,…})`, `onRemote(fn)`, registro `'net'`. |
| **Touchpoint core** | Alto rischio se si agganciano spawn/destroy entity. Restare a eventi + DTO; il gioco applica sulle entity. |
| **Dipendenze** | Prefab/Pool lato gioco; nessun server incluso. |
| **Rischio** | **Più alto.** |
| **Ordine** | Assolutamente ultimo. |

---

## Matrice rapida

| Plugin | Valore | Rischio | Tocco core | Soft-dep |
| --- | --- | --- | --- | --- |
| Dialogue | alto | basso | no | Locale |
| Quest | alto | basso | no | Inventory, Locale, Dialogue |
| Post | alto polish | medio | no* | — |
| Transition | alto polish | medio | no (wrap change) | Post opz. |
| Actions | alto UX | medio-basso | no | Input |
| Preload | medio | basso | no (wrap assets) | AssetManager |
| Atlas | medio | basso | no | — |
| Light | medio | alto | no* / forse hook | SpatialHash |
| Spine | nicchia | alto | no | Atlas/Animator |
| Net | nicchia MP | molto alto | evitare | Prefab |

\*Convenzione: il gioco chiama `draw(ctx)` nel punto giusto del frame; non usare solo `onTick` per overlay.

---

## Come usare questo foglio

1. Prossimo lavoro Cursor: specifica completa **BeeDialogue** → `/workspace/BeeDialogue-SPEC.md`.  
2. Dopo merge Dialogue: scrivere `BeeQuest-SPEC.md` sullo stesso schema.  
3. Post / Transition: una spec che documenti **dove** il gioco chiama `draw` (mai prima di `clearRect`).  
4. Light / Spine / Net: non partire finché i plugin 1–7 non sono stabili e il contratto draw è chiaro.

*Bozza generata da analisi read-only del repo 2.10.10 — aggiornare i checkmark man mano che i plugin atterrano in `src/plugins/`.*
