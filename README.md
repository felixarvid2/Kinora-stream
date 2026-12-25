# Kinora Stream

Kinora Stream öppnar **Open Streams** direkt. Välj film eller serie, sök i katalogen, filtrera efter genre och välj avsnitt, källa och kvalitet. Menyn innehåller Streams, spelaren och inställningar.

## Kom igång

1. Välj **Installera** första gången. Open Streams 0.2.3 följer med och körs i appen. Du behöver ingen separat server.
2. Välj en titel och starta en ström. Med **/** eller **Ctrl+K** kommer du till sökfältet.
3. För Chromecast, anslut båda enheterna till samma wifi, starta videon och välj Cast-symbolen i spelaren. Om tv:n saknas i listan kan du ange dess lokala IP-adress. Låt Kinora Stream vara öppet under uppspelningen.

Chromecast-stödet är experimentellt. Vilka format som fungerar beror på mottagaren. Du kan välja svenska under **Settings → Interface → Language**.

Open Streams gör nätverksanrop till externa källor. Vid BitTorrent kan andra deltagare se din IP-adress. Använd material du har rätt att spela upp.

## Bygg från källkod

Du behöver Rust 1.94 eller senare, Node.js 22.12 eller senare, libmpv, FFmpeg och [Tauris systemberoenden](https://v2.tauri.app/start/prerequisites/). På Ubuntu kan du installera biblioteken med följande kommando.

```sh
sudo apt install libmpv-dev ffmpeg libwebkit2gtk-4.1-dev build-essential libssl-dev libayatana-appindicator3-dev librsvg2-dev
```

```sh
git clone https://github.com/felixarvid2/Kinora-stream.git
cd Kinora-stream
npm ci
npm run tauri dev
```

Kör `npm test` och `npm run build` för att testa och bygga gränssnittet. Webbläsarläget `npm run dev` använder en simulerad katalog och spelare. Kör Tauri för riktig streaming och Chromecast.

Det manuella [byggflödet](.github/workflows/packages.yml) bygger Linux- och Windows-paket samt osignerade APK-filer. [Android-guiden](src-tauri/android/README.md) beskriver signering.

## Ursprung

Bygger på [Kinora 0.4.0](https://github.com/felixarvid2/Kinora/tree/1c62e2d357e00b39a31ff806e292a23e266c65bd3442de7256a3da15c2c93aa6) och [Open Streams](plugins/open-streams/README.md). [GPL-3.0-or-later](LICENSE). Dokumentationen under `docs/` gäller ursprungliga Kinora och omfattar även funktioner som saknas i streamingversionens gränssnitt.
