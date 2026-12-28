# GitHub repository cleanup audit — 28 December 2026

Connected account: `ka1eca5z-collab`. Repositories inspected via GitHub's repository listing and contents API.

| Repository | Observed contents | Recommendation |
|---|---|---|
| `KyleLimYouChao_Digital_Portfolio` | Working multi-page portfolio source, portrait `kyle-profile.png`, evidence assets, Nesso, SQL, AWS, MarketLens and TradeLab pages | **KEEP**, at least until V9 is verified and the portrait/images have been copied into its own repository. V9 currently links to these original case studies and the portrait. |
| `Digital_Portfolio` | Another site with GameMatch assets and static portfolio files | **REVIEW** for unique project content before archiving; do not delete blindly. |
| `Kyle-Portfolio` | An earlier portfolio build and ZIP with AWS assets | Likely a duplicate. **Archive candidate** after confirming no uniquely needed files. |
| `KyleLimYouChao` | Lightweight index and DOMAIN file | **KEEP** until you confirm it is not the account-level landing page or a redirect. |

The GitHub connector available here does not expose the archive/delete-repository operation. **No repositories were deleted, archived or overwritten.**

Suggested cleanup after V9 passes live checks:
1. Publish V9 in its own repository; enable GitHub Pages from the root or included workflow.
2. Copy `kyle-profile.png` and any wanted original project screenshots/assets into that repository rather than hotlinking.
3. Confirm the new portfolio loads and its links work on desktop/mobile.
4. Archive `Kyle-Portfolio` if no longer needed, and review `Digital_Portfolio` for unique evidence before archiving.
5. Only then consider removing an obsolete repo under GitHub repository **Settings → General → Danger Zone → Delete this repository**. Deletion is irreversible in practice unless GitHub recovery is possible; archiving is safer.

## Professional ethics
The ATLAS recreated dashboard uses synthetic data and is explicitly separated from original school SQL screenshots. The FORMA frontend is a redesign of an earlier AWS course project, not a current AWS-hosted deployment. TomatoGuard requires genuine trained `.keras` weights for live inference. Do not advertise simulated demonstrations as real-world model outcomes.
