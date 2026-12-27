# Tåget till morfar

Ett läskigt 3D-äventyr på svenska för Android. Du har 24 timmar på dig att åka tåg till morfar. Först händer det bara små konstiga saker. Sedan blir det konstigare.

![Tåget i snön](bilder/taget.jpg)

## Installera på en Android-telefon

1. Öppna den här länken på telefonen: **[Ladda ner Taget-till-morfar.apk](../../releases/download/senaste/Taget-till-morfar.apk)**
2. Öppna filen när den är nerladdad.
3. Telefonen frågar om du vill tillåta appar från webbläsaren. Säg ja, och tryck på Installera.

Nya versioner kan installeras ovanpå den gamla utan att resan försvinner.

## Spela

- **Ensam eller med Kim, Maja och Otto:** fungerar helt utan internet.
- **Två telefoner:** tryck på *Spela två* och sedan *En vän på en annan skärm* på båda, och skriv samma kod. Telefonerna måste vara på samma wifi. Finns inget wifi, dela surfzon från den ena och anslut den andra. Det behövs inget internet, och det som skickas är låst med koden.
- **Bakåtknappen** stänger det som är öppet eller pausar.
- Går det trögt? Tryck på *Paus* och sedan på *Grafik* för att välja en lägre nivå.

## Bygga själv

**Android Studio:** öppna mappen och tryck på ▶.

**GitHub:** varje ändring på `main` bygger en ny APK, provkör den i en Android-emulator och lägger den på länken ovan.

## Var saker finns

| Mapp eller fil | Innehåll |
|---|---|
| `app/src/main/assets/spel/` | Hela spelet: HTML, JavaScript, figurer och bilder |
| `…/spel/main.js` | Spelets regler, varelser, vänner, repliker och drömmar |
| `…/spel/platser.js` | Kolfarmen, tavlan, klockrummet, skogen och Nusret |
| `…/spel/train.js`, `props.js` | Vagnarna, sakerna och figurerna |
| `…/spel/gfx.js` | Ljus, skuggor och filmkänsla |
| `…/spel/audio.js` | Alla ljud, som räknas fram medan man spelar |
| `…/spel/net.js`, `nat.js` | Två spelare |
| `app/src/main/java/` | Android-skalet och länken mellan två telefoner (`Lank.java`) |
| `test/` | Provkörningen i emulatorn |
| `verktyg/` | Skripten som formade figurerna, texturerna och det färdigräknade ljuset. De är arbetsskript och behöver anpassas innan de körs på en annan dator. |

`app/testnyckel.jks` är en öppen testnyckel, så att nya versioner kan läggas ovanpå gamla. Byt till en egen hemlig nyckel om spelet ska till Play Butik.

3D-motorn är [three.js](https://threejs.org) (MIT). Typsnitten är Limelight och Josefin Sans (SIL Open Font License). Licenserna ligger i `spel/lib/LICENSER.txt`.
