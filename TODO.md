
- [ ] Figure out a vastly simpler way of doing GraphQL queries. It’s 2025 and we don’t need HOCs or any of the Relay baggage.


- [ ] Figure out focus management. The existing package has great keyboard support and we don’t want to regress that; but it relies heavily on the ability to treat components as class instances and to refer to data defined statically on the component itself. (This might be easily adaptable to an approach where we annotate the function name itself with extra props, but we should investigate all possible approaches in case there’s something simpler. We should also lean into native browser APIs if it makes sense; for instance, `showModalDialog` is great because it includes implicit focus management.)
