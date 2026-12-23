# Contributing

Ideas, bug reports and code are welcome. Anyone can propose a change. Only the owner, @LaraSpacesMX, approves and merges.

## Suggest an idea or report a bug

Open an issue and pick a template. For bugs, the After Effects version, the steps and a small project or screen recording help most.

## Propose a change

1. For anything larger than a small fix, open an issue first, so we can agree on it before you spend time.
2. Fork the repository and work on a branch.
3. Run `npm install` and `npm test`.
4. Open a pull request that explains what changes for the person using the panel.

A pull request may be declined even when the code is good, if it does not fit the direction of the project. Your fork is yours to keep either way.

## Guidelines

- Interface text and documentation are in English.
- After Effects stays in charge: animation belongs in its timeline, not in the panel.
- Results should be editable: as few keys as possible, no baking frame by frame.
- Test in After Effects when you change anything in `src/host*.jsx` or `src/live.js`, and say which version you used.

By contributing, you agree that your work is published under the license of this project, GPL-3.0-or-later.
