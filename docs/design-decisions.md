# Design decisions

Why some things work the way they do, and what was considered instead. Most of these come from the original `github` package’s feature requests; some are from this port. Add to this file when making a decision a future contributor might question.

## GitHub tab: a pull request list, not “the PR for this branch”

The GitHub tab originally centered on the pull request associated with your current branch. But that’s hard to determine in general: on `master`, it listed every pull request on GitHub from _any_ fork whose head branch was named `master`, and asked you to “pin” one. That was confusing, and pinning was meant to be a rare edge case, not the first thing you saw.

A list of open pull requests is an entry point everyone understands, and a list of “current” pull requests keeps the benefit of knowing your local context. The exact lists are somewhat arbitrary and could use more iteration.

**Drawbacks:** “all open pull requests” is overwhelming on busy repositories, and opening a pane item per pull request is heavy navigation (a popup was considered as an intermediate step).

## Pull request details live in their own pane item

Summary information about a pull request was once going to live in the GitHub tab. It went into a separate detail item instead:

* The tab doesn’t have to update in jarring fashion with pull request details whenever you switch repositories.
* You’re never shown details of two different pull requests at once (one in the tab, one in a pane item).
* The tab stays uncluttered, with room for other information later.

## Code review is editor-first

The first design for reviewing pull requests looked like github.com. It was dropped in favor of building review around real text editors showing the diff, in your working copy, where you can change the code directly. That breaks from the website’s layout on purpose.

Along the way:

* Filtering the diff with radio buttons and checkboxes proved confusing; sub-navigation came back, made less like the website.
* A reviews footer appears in every sub-view, so you can start or submit a review from anywhere.
* **Review comments live in a dock,** Google Docs-style, rather than inline, because long comments disrupt editing. Authors can read comments while editing and move them out of the way. Usability studies supported this.

Tone was considered too: “recommend changes” phrasing and iconography, to lessen the sting of a critical review, and emoji reactions to encourage positive feedback.

**Drawback:** substantial UI complexity, justified only for people who use GitHub’s pull request reviews.

## Multi-file diffs, in one editor

A view of all staged changes before committing (like the “Files changed” tab) was worth the work even though other editors only had per-file diffs. Many small changes spread across files are tedious to click through one at a time. Also, the same view shows a commit’s contents, and pull request review needs it anyway.

The open question was the structure: one editor with a section per file, or a pane item stacking one editor per file. Separate editors would make per-file actions easier (collapsing, marking as done). The original shipped the single editor with file headers, and so does this port. Collapsing was added later within the single editor.

**Drawback:** rendering many diffs at once may be slow.

## Creating repositories without leaving the editor

When a repository has no GitHub remote, the package offers to create one on GitHub, or to publish the current repository there. Sending people to github.com instead would leave no smooth way to clone or connect the new repository afterward.

**Drawbacks:**

* These flows use modal dialogs, which you can’t set aside to make a quick edit and come back to.
* The dialogs lack some of github.com’s options, like adding a README or license. Local context helps in some ways (e.g., suggesting a name from the project directory), but keeping up with the website is unlikely.
* GitHub’s GraphQL API has no mutation for creating a repository, so this uses the REST API.
* Some people host their remotes elsewhere. The empty state shouldn’t nag them with prompts that will never apply.

## The recent commits list and its “undo” button

Showing the last few commits under the commit editor costs vertical space but helps people see what they just did. The amend checkbox was replaced with an “undo” button on the latest commit.

“Undo” isn’t a git concept, so its tooltip spells out what it does: a reset, with the commit message restored for editing. Soft and hard reset in the context menu are useful to experts but potentially confusing, so they warrant explanation.

## Keyboard focus follows document order

_From this port._ In the original, each part of the Git tab declared tokens for its focusable elements, plus hand-written tables saying where focus goes next. Components had to refer to each other’s tokens (e.g., the staging view knew the commit view’s first stop). That relied on class components with static members, which didn’t carry over to Solid function components.

`FocusableGroup` (`lib/focusable-group.ts`) replaces this. Each component registers its own focus stops. Tab order is the stops’ order in the document, and a stop that doesn’t accept focus (e.g., a disabled button) is skipped. Components no longer need to know about each other. The commit view’s spec checks every transition the old tables encoded.

**Tradeoffs:**

* Rearranging the layout changes the Tab order. That’s usually what you want; if it ever isn’t, overrides could be added.
* One known difference: a disabled commit preview button is skipped, where the original appears to have left focus stuck in the staging view. This should be verified against the original in Pulsar.

## Running `git` in a worker process

_From this port._ Spawning a subprocess from Electron blocks the UI thread while memory is copied, which causes stutter when many commands run. The original solved this with a hidden Electron renderer process (`WorkerManager`). This port uses a plain Node child process instead. See [`git-interactions.md`](./git-interactions.md#running-commands-in-a-worker) and [`NOTES.md`](../NOTES.md).

## `libgit2` was tried and abandoned

The original experimented with backing some operations with `libgit2`, through `nodegit`. The performance and stability costs weren’t worth it. `CompositeGitStrategy` is a remnant of that work; everything goes through `GitShellOutStrategy` and the `git` binary bundled by `dugite`.
