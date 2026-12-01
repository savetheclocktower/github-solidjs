# Vision

What this package is for, and what it deliberately isn’t. Useful both for deciding what to build and for explaining why a feature request doesn’t fit.

Adapted from the original `github` package’s `docs/vision/`.

## Git integration

### Purpose

1. **Reduce context switching.** Fewer trips to a terminal or another tool for routine tasks.
2. **Streamline common workflows.** Commonly used workflows should take little friction: no hunting through menus or the command palette.
3. **Make git features discoverable.**
4. **Provide confidence and safety** by always making it possible to back out of a situation.
5. **Go beyond the command line** with graphical tools that are hard to replicate there.

### Boundaries

Focus on the basics: fundamental git operations that can be composed into many workflows. Completeness is _not_ a goal.

Go beyond that only for features that are uniquely useful in an editor:

* Modifying diffs before staging or committing.
* Shaping commit history to tell a story.
* Visually exploring someone else’s commit history.
* Debugging and troubleshooting backed by tools like `git bisect` and `git blame`.
* Better merge conflict resolution, perhaps using syntax trees.

…or for richer visualizations of git’s state, like a log view.

Use git’s own terminology and concepts instead of inventing new ones. People who learn git through this package can then use other git tools, and people who already know git can predict what any action here will do.

Stay in sync with the real state of the repository on disk (the index, refs, stashes, and so on), so that it’s always easy to switch to the terminal and back.

## GitHub integration

### Purpose

1. **Reduce unnecessary trips to the browser.** Switching to the browser should happen at natural points in a developer’s workflow.
2. **Bring asynchronous collaboration closer to the code.**
3. **Surface events** like new comments or build results, promptly and conveniently.
4. **Gently introduce sharing and working on GitHub,** nudging toward common conventions without being prescriptive.
5. **Offer what isn’t possible elsewhere,** because of the context the editor has.

### Boundaries

Don’t replicate github.com in the editor. It already exists, it changes constantly, and far more people work on it than on this package.

Instead, favor features that benefit from what only the editor knows: the repository, branch, and file you’re looking at right now.

Also consider features that let you _defer_ actions to finish later in the browser, so that work which naturally belongs on the website can be batched into fewer, longer sessions there.

## Audience

It’s easy to build developer tools that fit only your own workflow. These are the kinds of users to keep in mind.

### By git familiarity

* **Beginners:** new developers, and people in tech-adjacent roles like technical writing or support. Command-line git is punishing to learn “in passing” while trying to get something else done. The package can offer a gentler introduction, letting someone contribute without first taking a class, and set them up for later by using terminology that will make sense once they know more.
* **Experienced users** already know the command line well. Serve them by cutting context switches for common tasks, by keeping their existing knowledge useful (anyone comfortable with git should be able to predict what an action does), and with novel affordances that are hard to get on the command line.

### By context

These are often the same people at different times.

* **Professionals** on established teams may have strict requirements: branch workflows, hooks and linters, merging vs. rebasing, tagging and release processes. They need flexibility, so the package fits their process, and extensibility, so teams can build their own workflows on top.
* **Open-source maintainers** triage and review contributions from others. They’d value tools for investigating work across many pull requests and repositories, and for staying aware of what’s happening.
* **Hobbyists** working on personal projects want minimal ceremony between an idea and published code.
