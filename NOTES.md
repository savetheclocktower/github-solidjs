These are miscellaneous notes I took while converting this package from ancient React to modern SolidJS.

## `RefHolder` is not necessary

A lot of code was written to work around the fact that, in React, child components do not have access to their parent refs at render time. So `RefHolder` was created as a way of reserving slots for those refs.

In SolidJS, this is not an issue.

I think this also calls into question whether `StubItem` needs to exist.
