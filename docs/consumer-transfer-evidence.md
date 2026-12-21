# Consumer and Host Transfer Evidence

## v0.1.36 remediation baseline

| Evidence source                    | Status       | Evidence                                                                                                 |
| ---------------------------------- | ------------ | -------------------------------------------------------------------------------------------------------- |
| Rill repository local gates        | VERIFIED     | Exact candidate 04069fff4d3a82e67e0c99c19203602b9bb14c7e; complete just check passed before remediation. |
| Published release assets           | VERIFIED     | v0.1.36 checksums and provenance matched the exact candidate.                                            |
| External consumer repository       | UNVERIFIED   | No consumer repository was authorized or available for this audit baseline.                              |
| Claude host installation read-back | UNVERIFIED   | Repository release state does not prove host installation state.                                         |
| Codex host installation read-back  | UNVERIFIED   | Repository release state does not prove Workspace Admin synchronization.                                 |
| Live customer or device behavior   | OUT OF SCOPE | No production or live device execution was performed.                                                    |

This record separates repository evidence from transfer evidence. Unverified
entries must not be presented as passing consumer acceptance.
