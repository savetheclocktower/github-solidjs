# Roadmap

Ideas that haven’t been built yet, collected from the original `github` package’s vision documents and feature requests. **Nothing here is a commitment.** Some of these may never happen; others may change beyond recognition. Check [`vision.md`](./vision.md) for whether an idea fits the package at all.

If one of these appeals to you, a good first step is a write-up using the [proposal template](./proposal-template.md).

## Git

* **Branch and remote management.** The branch menu is limited and doesn’t scale. Ideas:
  * Start merges and rebases from the editor.
  * Delete branches, especially local branches already merged into the main branch.
  * Prune remote-tracking branches.
  * Manage remotes: add, remove, rename, change URLs.
* **Stashing.**
* **An interactive log view.** Show the full commit graph, including refs. Filter and search commits by author, message, or diff content. Merge by linking merge bases visually; rebase or cherry-pick by dragging commits; revert or reset refs from a context menu. Some recent-commits ideas were deferred to this view: showing which commits haven’t been pushed or pulled, and annotating commits with branches and tags.
* **Blame, in the editor, on demand,** with links to the commit and pull request that introduced each line.
* **An enhanced reflog.** A pane item showing everything `git reflog` does, interleaved with events git doesn’t know about but the package does (like discards). For each event, explain what happened and offer ways to undo it, with advice on the implications. For example, for a commit, suggest a revert or a rebase depending on whether it’s been pushed.
* **Editable diffs.**
* **Conflict context.** For a given conflict, show the commits on each side that introduced the conflicting hunks.
* **Early conflict warnings** when local changes will conflict with changes on a remote.
* **Identity prompts.** “You’re committing as X,” for people who use different email addresses for different projects.
* **Gentle guidance for newcomers:** small informational popups and wording changes that nudge toward common next steps.
* **Safety around hard resets.** The package makes a commit on your behalf before `git reset --hard` with unstaged changes. Surface it: an “undo reset” action until the next commit, or a notification with its SHA. Once a reflog view exists, the hard-reset confirmation dialog could go, since the changes are recoverable.
* **Git’s virtual file system** (VFS for Git): test that the package works with it.

## Diff views

* **A file filter for multi-file diffs.** Filter by file name, author, or any search term; collapse files without a match, highlight matches. Possibly reuse the find-and-replace UI, perhaps even with “replace” working.
* **A sticky header** showing the file name while scrolling through a long multi-file diff.
* **Separate editors per file.** The original considered stacking one editor per file in a multi-file diff, which would make per-file actions like “mark as done” easier, but shipped a single combined editor. See [`design-decisions.md`](./design-decisions.md#multi-file-diffs-in-one-editor).

## GitHub

* **Customizable pull request lists.**
* **Notifications** about new activity on pull requests you’re looking at, without being intrusive.
* **Merging, closing, and reopening pull requests** from the editor.
* **“Where is my code?”** Given a pull request, show the tags or releases that include it. Given a commit, find the pull request that introduced it.
* **“Here’s what changed.”** After a pull, show the pull requests and other activity that came in.
* **Changes from “far away”:** code pushed elsewhere in the repository’s fork network that you haven’t fetched yet.
* **Issue drafts.** Jot down notes as they occur to you, then open them all at once as issues on github.com when you’re ready.
* **Changelog generation** and **release creation.**
* **GitHub Enterprise support.** Unsupported in the original and in this port. The clone and create dialogs would need to be Enterprise-aware.
* **Fork workflows:** creating and managing forks, and supporting common upstream-and-fork remote setups well.

## Code review

Open questions from the original pull request review design:

* When the working copy has local changes or commits on a pull request’s branch, should those lines look different in the review diff, since it no longer matches github.com?
* Comments on deleted lines and deleted files: how should they be positioned?
* Editing diffs during review: edit the files directly, or treat the review item as “modified” and require saving? What happens when a removed line is edited?
* Should review comments also appear when a file is opened normally, perhaps as a gutter icon?
* Leaving comments outside a pull request’s changed regions, and from an ordinary editor instead of only the review’s diff.
