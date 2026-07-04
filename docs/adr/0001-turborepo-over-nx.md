# ADR 0001: Turborepo over Nx for the monorepo

## Context

This project's actual deliverable is the monorepo/CI/release infrastructure
around a deliberately simple app — see the root README. That means the
monorepo tool itself is a real decision, not an implementation detail.
Nx and Turborepo are the two realistic options for a React
Native + shared-packages monorepo in 2026.

## Decision

Turborepo.

Nx's plugin ecosystem (`@nx/react-native`, generators, its own dependency
graph visualizer) is more powerful for large multi-team monorepos, but
that power comes with a steeper config surface — `nx.json`,
project-level `project.json` files, and a generator-driven scaffolding
model that's overkill for 3 workspace packages. Turborepo's `turbo.json`
is a single, small pipeline file (`turbo.json` in this repo), and its
mental model — "cache and parallelize `npm run` scripts across
workspaces" — maps directly onto plain npm workspaces without adding a
second package-management layer on top.

## Consequences

- Task caching (`turbo.json`'s `outputs`) works well for `build`/`lint`/`typecheck`;
  it does nothing special for React Native's actual bundling/native-build
  steps, which have their own (much heavier) native toolchains outside
  Turborepo's model.
- If this repo grew to 10+ packages with real cross-package build-order
  complexity, Nx's stronger dependency-graph tooling would likely become
  worth its extra config weight. At today's size, it isn't.
