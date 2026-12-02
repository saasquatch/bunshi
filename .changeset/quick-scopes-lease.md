---
"bunshi": patch
---

Performance: subscribing to an already-mounted molecule is ~1.6x faster (scope subscriptions no longer rebuild their tuple array on every lease, and `start()` no longer re-leases default scopes it already holds). React: `useMolecule` and `useScopes` no longer render the previous scope's value when a `ScopeProvider` value changes, and mounting under a `ScopeProvider` no longer triggers a second render of its consumers.
