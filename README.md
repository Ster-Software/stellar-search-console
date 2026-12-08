# Search Console voor Stellar Studio

Zoekprestaties van je sites uit Google Search Console in Stellar Studio, en tools waarmee agents ze lezen.

- **Paneel:** kies een site en een periode (7, 28 of 90 dagen) en zie klikken, vertoningen, CTR en gemiddelde positie (vergeleken met de periode ervoor), klikken per dag en de belangrijkste zoekopdrachten en pagina's.
- **Tools voor agents:** `search_console_sites`, `search_console_query` (zoekprestaties per zoekopdracht, pagina, land, apparaat of datum), `search_console_inspect_url` en `search_console_sitemaps`. Ze lezen alleen.

## Instellen

De extensie logt in met je eigen OAuth-client, zodat je niemand anders toegang tot je Google-gegevens geeft.

1. Kies of maak in de [Google Cloud-console](https://console.cloud.google.com/) een project.
2. Zet bij **API's en services → Bibliotheek** **Google Search Console API** aan.
3. Stel bij **OAuth-toestemmingsscherm** (Google Auth Platform) een app in:
   - Doelgroep: **Intern** als je een Google Workspace-account gebruikt. Dan ben je klaar.
   - Anders kies je **Extern**. Voeg jezelf toe als testgebruiker, of zet de publicatiestatus op **In productie**. Zolang de app op *Testen* staat, verloopt je login na 7 dagen. In productie, zonder verificatie, toont Google bij het inloggen een waarschuwing ("Google heeft deze app niet geverifieerd"). Kies dan *Geavanceerd → Doorgaan*.
4. Maak bij **Clients** (Inloggegevens) een **OAuth-client-ID** van het type **Desktop-app**.
5. Open in Stellar het paneel (⌘P → **Search Console: openen**). Vul de client-ID en het clientgeheim in en log in met Google. Vink de toegang aan.

Staat een API nog uit, dan zegt het paneel welke, met een knop om hem aan te zetten.

Gebruik je ook de andere Google-extensie (Search Console of Analytics), dan kun je dezelfde client gebruiken: zet de API's van beide aan en vul hem in elk paneel in.

## Vereisten en toegang

Stellar Studio 2.0.4 of nieuwer, voor `oauth` en `secrets` in `stellar/extension`. De client en je tokens staan versleuteld in de sleutelhanger van je Mac, via de `secrets` van de extensie. Uitloggen trekt de toegang ook bij Google in. Toegangsrechten zijn informatief; extensies draaien met de rechten van Stellar.

Broncode: https://github.com/Ster-Software/stellar-search-console
