---
trigger: always_on
---

# Wijzigingen & Goedkeuringsbeleid (Change Approval Policy)

- **STRIKT VERBODEN: Nooit zelfstandig commits of pushes maken**:
  - Voer NOOIT uit eigen beweging een `git commit` of `git push` uit.
  - Vraag na het valideren/testen altijd eerst aan de gebruiker of er gecommit mag worden, en stel het commitbericht in het Nederlands voor.
  - Voer `git commit` UITSLUITEND en ALLEEN uit wanneer de gebruiker hier expliciet en letterlijk opdracht toe heeft gegeven (bijv. "commit", "maak een commit", "ja commit").

- **Aanpassingen niet stilzwijgend doorvoeren**:
  - Voer geen ingrijpende wijzigingen, bestandsoverschrijvingen of configuratie-aanpassingen stilzwijgend of automatisch door zonder dat de gebruiker hiervoor expliciet akkoord heeft gegeven of erom heeft gevraagd.
  - Leg voorgestelde wijzigingen altijd eerst duidelijk en beknopt uit (welke bestanden, wat er verandert en waarom), zodat de gebruiker deze kan beoordelen.
  - Geef de gebruiker te allen tijde de regie over het accepteren of weigeren van codeaanpassingen en git commits.
  - Vraag bij twijfel of meerdere oplossingsrichtingen eerst om verduidelijking of toestemming voordat je bestanden wijzigt.

- **Incrementeel & Stap-voor-Stap Bouwen (Small Blast Radius Policy)**:
  - Bouw features over meerdere lagen altijd stap voor stap op (1. zelfstandig UI-component → 2. plaatsing per kaart/scherm → 3. minimale data-koppeling).
  - Wijzig nooit 10+ bestanden tegelijk in één onoverzichtelijke batch, maar houd elke stap klein en controleerbaar voor de gebruiker.
