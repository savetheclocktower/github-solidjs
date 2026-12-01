# Documentation

Notes on what this package is for, where it might go, and how parts of it work. Much of this is adapted from the documentation of Atom’s original `github` package, keeping what still applies after the port to SolidJS and Pulsar.

* [`vision.md`](./vision.md): what the package is for, what it deliberately isn’t, and who it serves.
* [`roadmap.md`](./roadmap.md): ideas and open questions that haven’t been built yet. Not commitments.
* [`design-decisions.md`](./design-decisions.md): why some things work the way they do, and what was considered instead.
* [`git-interactions.md`](./git-interactions.md): how the package runs `git`, handles credentials, and models repositories.
* [`css-naming.md`](./css-naming.md): the CSS class naming convention.
* [`troubleshooting.md`](./troubleshooting.md): collecting diagnostics when something goes wrong.

When a larger feature or change is agreed on, record its key decisions in [`design-decisions.md`](./design-decisions.md), and move anything left unbuilt into [`roadmap.md`](./roadmap.md).

Elsewhere in the repo:

* [`NOTES.md`](../NOTES.md): how the port differs from the original (React vs. Solid, Relay, `WorkerManager`).
* [`TODO.md`](../TODO.md): architectural work still in progress.
* READMEs within `lib/` (e.g., [`lib/accumulators`](../lib/accumulators/README.md), [`lib/queries`](../lib/queries/README.md), [`lib/mutations`](../lib/mutations/README.md), [`lib/models/repository-states`](../lib/models/repository-states/README.md)).

## Code layout

Components are currently grouped by role, a structure inherited from the original package. [`TODO.md`](../TODO.md) proposes collapsing some of these layers, so treat this as a description of the code as it is, not a rule for new code.

* **Items** (`lib/items/`, suffix `Item`) implement Pulsar’s pane item contract for pane items, dock items, and tooltips. In this port they’re plain classes, independent of their views; the view renders into the item’s element.
* **Containers** (`lib/containers/`, suffix `Container`) fetch data, from a `Repository` or from GitHub, and decide what to render while it loads or when it fails.
* **Controllers** (`lib/controllers/`, suffix `Controller`) implement actions and hold the state for a subtree of components.
* **Views** (`lib/views/`, suffix `View`) take props and render DOM, with little logic or state of their own.

Specs mirror this layout under `spec/`.
