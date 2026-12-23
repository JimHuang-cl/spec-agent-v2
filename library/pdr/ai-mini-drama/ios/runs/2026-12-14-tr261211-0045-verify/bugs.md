# TR261211-0045 — bugs in scope (verify)

TR: 16.9.0.190090 (PowerDirector Mobile for iOS), due 2026-12-14. Verify list: 4 eBugs; in scope by default
("my bugs" = Creator ETHAN_HSU): DRI261897P0024 only.

Out of default scope (other creators): DRI261895P0019 (JAMIE_YEH), DRI261896P0034 (JAMIE_YEH),
DRI261897P0032 (BALLY_HSU).

## DRI261897P0024 — PDR-I 16.9.0 - [AIAgent][UI] AI Mini Drama: Proposal Across Every Lifetime cover reads Proposal Across Lifetimes

Filed on 189729 (TR261019-0014), ISS-AMD-47, Belong PM, S2.

Repro Steps:
1. Launch the APP
2. Tap AI Mini Drama on the Launcher
3. Tap More
4. Swipe up to Family & Life
5. Tap Proposal Across Every Lifetime
6. Tap Make my version
7. Check the result

Result: The cover art reads Proposal Across Lifetimes, but the template name is Proposal Across Every Lifetime.
Expect Result: The cover art title and the template name match.
