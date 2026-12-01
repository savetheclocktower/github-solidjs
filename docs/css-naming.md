# CSS naming convention

This package names its CSS classes after a convention close to [BEM/SUIT](https://github.com/suitcss/suit/blob/master/doc/naming-conventions.md), inherited from Atom’s original `github` package:

```html
<button class="
  github-CommitView-button
  github-CommitView-button--primary
  is-disabled
">
```

```
namespace-ComponentName-childElement
namespace-ComponentName-childElement--modifier
is-state
```

## The parts

* **Namespace** (`github`-CommitView): every class starts with it, so that styles neither leak out of the package nor leak in from elsewhere.
* **Component** (github-`CommitView`): a building block, small or large; components can contain other components. PascalCase, so the component is easy to spot in `github-List-item`.
* **Child element** (github-CommitView-`button`): part of a component, appended with a single dash. camelCase for multiple words: `-commitButton`.
* **Modifier** (github-CommitView-button`--primary`): a variant of a component that differs slightly, appended with a double dash.
* **State** (`is-disabled`, `has-collapsedItems`): prefixed with a short verb. State classes are generic, so never style them alone! Always chain them:

  ```less
  .is-disabled { }                                // no
  .github-CommitView-button.is-disabled { }       // yes
  ```

A new component often starts where a child element ends. The child element’s class handles layout within its parent, and the component’s class handles its contents:

```html
<ul class="github-List">
  <li class="github-List-item github-Commit">
    <span class="github-Commit-message"></span>
  </li>
</ul>
```

## Guidelines

* Don’t style elements (like `div`) directly; that makes it harder to change the markup later, e.g., from `<button>` to `<a>`.
* No utility classes. Themes and user stylesheets can override CSS but not markup, so utility classes lose their meaning once overridden.
* Don’t use styling classes to find elements in code. Use refs, so that markup changes are less likely to break behavior.
* Avoid toggling modifiers at runtime. If a variant changes often, make it a state (`is-primary`) instead.

## Why

* A class name in the developer tools tells you which package and component it belongs to, how elements relate, and which classes are states that may come and go.
* Usually one class per element, two with a state, which keeps specificity low and makes styles easier to override in themes and `styles.less`.
* Single-class selectors survive markup changes better than selectors like `.a > div > .b`.

In Less, long names can be built up with `&` to avoid repetition:

```less
.github-CommitView {
  &-editor { }
  &-button {
    &.is-disabled { }
  }
}
```

But don’t go nuts with this! Writing selectors out in full also works, and makes them easier to search for.
