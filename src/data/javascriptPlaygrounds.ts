export interface JsPlaygroundStep {
  phase: string;
  title: string;
  detail: string;
}

export interface JsPlaygroundExample {
  id: string;
  label: string;
  code: string;
  summary: string;
  steps: JsPlaygroundStep[];
  expectedLogs: string[];
}

export const jsPlaygroundsByEpisode: Record<string, JsPlaygroundExample[]> = {
  'js-ep-01': [
    {
      id: 'ep01-exec-context',
      label: 'Execution Context Demo',
      code: `// Everything in JavaScript happens inside an Execution Context.
// JS is Synchronous & Single-Threaded (one command at a time, in order).

var course = "Namaste JavaScript";
var episode = 1;

function greet(name) {
  var message = "Welcome to " + name + " - Episode " + episode;
  return message;
}

console.log("1. Starting execution...");
var output = greet(course);
console.log("2. Output:", output);
console.log("3. Synchronous flow complete!");`,
      summary:
        'Demonstrates how the Global Execution Context stores variables & functions in the Memory Component (Variable Environment) and runs each line synchronously in the Code Component (Thread of Execution).',
      steps: [
        {
          phase: 'Memory Component',
          title: 'Global variables & functions stored as key: value pairs',
          detail:
            'Before line 1 runs, JS creates the Global Execution Context and allocates `course: undefined`, `episode: undefined`, `output: undefined`, and `greet: { ...code }` in Memory.',
        },
        {
          phase: 'Code Component',
          title: 'Thread of Execution runs line by line',
          detail:
            '`course` becomes `"Namaste JavaScript"`, `episode` becomes `1`, and `console.log("1. Starting execution...")` prints first.',
        },
        {
          phase: 'Function Context',
          title: 'Calling greet(course) creates a brand-new Execution Context',
          detail:
            'Inside `greet`, `name` and `message` live in its own local Memory Component. Once `return message` runs, its context is deleted and control returns to global.',
        },
        {
          phase: 'Synchronous Order',
          title: 'Single-threaded completion',
          detail:
            'Line 2 prints only after `greet()` returns, and line 3 prints strictly after line 2 — proving JS runs one command at a time.',
        },
      ],
      expectedLogs: [
        '1. Starting execution...',
        '2. Output: Welcome to Namaste JavaScript - Episode 1',
        '3. Synchronous flow complete!',
      ],
    },
  ],

  'js-ep-02': [
    {
      id: 'ep02-square-callstack',
      label: 'square() & Call Stack',
      code: `// Exact Episode 2 example with console logs to trace every step!
console.log("Before assignments -> n:", n, "| square2:", square2);

var n = 2;
function square(num) {
  console.log("  -> Inside square() Execution Context, num =", num);
  var ans = num * num;
  console.log("  <- Returning ans =", ans, "(popping from Call Stack)");
  return ans;
}

var square2 = square(n);
var square4 = square(4);

console.log("Final -> square2:", square2, "| square4:", square4);`,
      summary:
        'Traces the exact 2-phase Global Execution Context (Memory Creation → Code Execution) and shows how each `square()` call pushes and pops its own Execution Context on the Call Stack.',
      steps: [
        {
          phase: 'Phase 1: Memory',
          title: 'Allocate memory for all variables & functions',
          detail:
            'In the Global Execution Context, JS sets `n: undefined`, `square2: undefined`, `square4: undefined`, and stores the entire `square` function body in memory.',
        },
        {
          phase: 'Phase 2: Execution',
          title: 'Line 1 prints undefined, then n becomes 2',
          detail:
            'Because Phase 1 already reserved `n` and `square2` as `undefined`, logging them before assignment prints `undefined` instead of crashing.',
        },
        {
          phase: 'Call Stack Push #1',
          title: 'square(n) creates a local Execution Context',
          detail:
            'Invoking `square(2)` pushes a new Execution Context onto the Call Stack: Phase 1 sets `num: undefined, ans: undefined`; Phase 2 assigns `num = 2`, computes `ans = 4`, returns `4`, and pops off the Call Stack.',
        },
        {
          phase: 'Call Stack Push #2',
          title: 'square(4) repeats with a fresh Execution Context',
          detail:
            '`square(4)` pushes a new context, computes `ans = 16`, returns `16` to `square4`, and pops off. Finally, the Global Execution Context also pops when the script finishes.',
        },
      ],
      expectedLogs: [
        'Before assignments -> n: undefined | square2: undefined',
        '  -> Inside square() Execution Context, num = 2',
        '  <- Returning ans = 4 (popping from Call Stack)',
        '  -> Inside square() Execution Context, num = 4',
        '  <- Returning ans = 16 (popping from Call Stack)',
        'Final -> square2: 4 | square4: 16',
      ],
    },
  ],

  'js-ep-03': [
    {
      id: 'ep03-hoisting-basic',
      label: 'Hoisting: var & function',
      code: `// Accessing function & variable BEFORE their declarations!
getName();
console.log("x before declaration:", x);
console.log("getName reference:", getName);

var x = 7;

function getName() {
  console.log("Namaste Javascript");
}

console.log("x after assignment:", x);`,
      summary:
        'Shows hoisting in action: `getName()` executes cleanly before line 8 because the whole function is stored during Memory Creation, while `var x` is initialized to `undefined`.',
      steps: [
        {
          phase: 'Memory Phase',
          title: 'x = undefined, getName = full function code',
          detail:
            'Before any line runs, JS scans the script and puts `x: undefined` and `getName: [Function: getName]` into the Global Memory Environment.',
        },
        {
          phase: 'Execution Line 2',
          title: 'getName() runs immediately',
          detail:
            'JS finds the complete `getName` function already in memory and invokes it, logging `"Namaste Javascript"`.',
        },
        {
          phase: 'Execution Line 3',
          title: 'console.log(x) prints undefined',
          detail:
            '`x` exists in memory with placeholder `undefined` until line 6 assigns `7`.',
        },
        {
          phase: 'Execution Line 12',
          title: 'After assignment x is 7',
          detail:
            'Once `var x = 7` executes, `x` holds `7` in Global Memory.',
        },
      ],
      expectedLogs: [
        'Namaste Javascript',
        'x before declaration: undefined',
        'getName reference: ƒ getName()',
        'x after assignment: 7',
      ],
    },
    {
      id: 'ep03-hoisting-arrow',
      label: 'Arrow Function Trap (TypeError)',
      code: `// Arrow functions & function expressions behave like variables!
console.log("getName2 before declaration:", getName2);

try {
  getName2(); // Trying to invoke undefined as a function!
} catch (err) {
  console.error(err.name + ":", err.message);
}

var getName2 = () => {
  console.log("Namaste JS from Arrow Function");
};

getName2(); // Works after assignment!`,
      summary:
        'Proves why calling an arrow function assigned to `var` before its line throws a `TypeError` — during Memory Phase it is hoisted as a plain variable (`undefined`), not a function.',
      steps: [
        {
          phase: 'Memory Phase',
          title: 'getName2 is allocated as undefined',
          detail:
            'Because `getName2` uses `var getName2 = () => { ... }`, JS treats it as a variable, NOT a function declaration.',
        },
        {
          phase: 'Execution Phase',
          title: 'Calling getName2() throws TypeError',
          detail:
            'Attempting `undefined()` triggers `TypeError: getName2 is not a function`.',
        },
        {
          phase: 'After Assignment',
          title: 'getName2 now holds the arrow function',
          detail:
            'After line 10 assigns the arrow function, calling `getName2()` logs `"Namaste JS from Arrow Function"`.',
        },
      ],
      expectedLogs: [
        'getName2 before declaration: undefined',
        'TypeError: getName2 is not a function',
        'Namaste JS from Arrow Function',
      ],
    },
  ],

  'js-ep-04': [
    {
      id: 'ep04-var-env',
      label: 'Separate Variable Environments',
      code: `var x = 1;
a();
b();
console.log("Global x:", x);

function a() {
  var x = 10;
  console.log("Inside a(), local x:", x);
}

function b() {
  var x = 100;
  console.log("Inside b(), local x:", x);
}`,
      summary:
        'Demonstrates that `a()`, `b()`, and the Global context each maintain their own independent Variable Environment, so `var x` inside each function never overwrites global `x`.',
      steps: [
        {
          phase: 'Global Context',
          title: 'Global x = 1, functions a & b stored in memory',
          detail:
            'Global Memory holds `x: 1`, `a: fn`, and `b: fn`.',
        },
        {
          phase: 'Call a()',
          title: 'Local Execution Context for a() has x = 10',
          detail:
            '`console.log(x)` looks in `a()`\'s local memory first, finds `10`, prints it, and pops `a()` off the Call Stack.',
        },
        {
          phase: 'Call b()',
          title: 'Local Execution Context for b() has x = 100',
          detail:
            '`b()` gets a fresh local Variable Environment with `x = 100`, logs `100`, and pops off the Call Stack.',
        },
        {
          phase: 'Back to Global',
          title: 'Global x is still untouched (1)',
          detail:
            'Control returns to global scope where `x` is still `1`, printing `1`.',
        },
      ],
      expectedLogs: [
        'Inside a(), local x: 10',
        'Inside b(), local x: 100',
        'Global x: 1',
      ],
    },
  ],

  'js-ep-05': [
    {
      id: 'ep05-window-this',
      label: 'window, this & Global Space',
      code: `// Anything outside a function is in the Global Space.
var a = 10;

function b() {
  var x = 100; // Local to b() — NOT attached to window
  console.log("Inside b(), local x:", x);
}

console.log("this === window:", this === window);
console.log("window.a:", window.a);
console.log("a:", a);
console.log("this.a:", this.a);
console.log("window.x (local to b):", window.x);
b();`,
      summary:
        'Verifies that at the global level `this === window` and every top-level `var` / function declaration attaches directly to the `window` object, whereas variables inside functions stay local.',
      steps: [
        {
          phase: 'Global Creation',
          title: 'JS Engine creates window and binds this = window',
          detail:
            'Even in an empty JS file, the engine creates a Global Execution Context, a global `window` object, and sets global `this` equal to `window`.',
        },
        {
          phase: 'Global Space',
          title: 'var a = 10 attaches to window',
          detail:
            'Because `a` is declared outside any function, `window.a`, `this.a`, and bare `a` all point to the exact same memory slot (`10`).',
        },
        {
          phase: 'Function Scope',
          title: 'var x inside b() is NOT on window',
          detail:
            '`x` only lives inside `b()`\'s Execution Context, so `window.x` is `undefined`.',
        },
      ],
      expectedLogs: [
        'this === window: true',
        'window.a: 10',
        'a: 10',
        'this.a: 10',
        'window.x (local to b): undefined',
        'Inside b(), local x: 100',
      ],
    },
  ],

  'js-ep-06': [
    {
      id: 'ep06-undefined-vs-not-defined',
      label: 'undefined vs not defined',
      code: `console.log("1. a before assignment:", a); // undefined (memory allocated)

var a = 7;
console.log("2. a after number assignment:", a);

// JS is loosely/weakly typed — same variable can hold any type:
a = "Hello Namaste JS";
console.log("3. a reassigned to string:", a);

// Accessing an undeclared variable throws ReferenceError (not defined):
try {
  console.log(b);
} catch (err) {
  console.error("4. Accessing undeclared b ->", err.name + ":", err.message);
}`,
      summary:
        'Clearly distinguishes `undefined` (a real placeholder value allocated in memory during Phase 1) from `not defined` (a `ReferenceError` when memory was never allocated at all), plus dynamic typing.',
      steps: [
        {
          phase: 'Memory Phase',
          title: 'a is allocated with placeholder undefined; b is never declared',
          detail:
            'JS reserves a memory slot for `a` initialized to `undefined`. No slot is ever created for `b`.',
        },
        {
          phase: 'Loosely Typed',
          title: 'a holds 7, then switches to a string',
          detail:
            'JavaScript variables are not locked to one data type — `a` cleanly transitions from `undefined` → `7` → `"Hello Namaste JS"`.',
        },
        {
          phase: 'ReferenceError',
          title: 'Reading b throws "b is not defined"',
          detail:
            'Because `b` does not exist in any Memory Environment, JS throws `ReferenceError: b is not defined`.',
        },
      ],
      expectedLogs: [
        '1. a before assignment: undefined',
        '2. a after number assignment: 7',
        '3. a reassigned to string: Hello Namaste JS',
        '4. Accessing undeclared b -> ReferenceError: b is not defined',
      ],
    },
  ],

  'js-ep-07': [
    {
      id: 'ep07-scope-chain',
      label: 'Lexical Environment & Scope Chain',
      code: `function a() {
  var b = 10;
  c();
  function c() {
    // c() has no local 'b' -> climbs lexical parent a() -> finds b = 10!
    console.log("Inside c(), accessing b from lexical parent a():", b);
    console.log("Inside c(), accessing globalVar via chain:", globalVar);
  }
}

var globalVar = "I live in Global";
a();

try {
  console.log(b); // Global cannot reach down into a()'s local scope!
} catch (err) {
  console.error("Global accessing b ->", err.name + ":", err.message);
}`,
      summary:
        'Visualizes the Scope Chain: `c()` is lexically inside `a()`, which is lexically inside Global, so lookups walk upward through parent Lexical Environments until reaching `null`.',
      steps: [
        {
          phase: 'Lexical Nesting',
          title: 'c() sits physically inside a()',
          detail:
            'Each Execution Context stores its own local memory PLUS a reference to its lexical parent\'s environment: `c -> a -> Global -> null`.',
        },
        {
          phase: 'Scope Lookup 1',
          title: 'c() resolves b from a()',
          detail:
            '`b` is not in `c()`\'s local memory, so JS follows the lexical parent pointer to `a()` and finds `b = 10`.',
        },
        {
          phase: 'Scope Lookup 2',
          title: 'c() resolves globalVar from Global',
          detail:
            '`globalVar` is not in `c()` or `a()`, so JS climbs one level higher to Global and finds `"I live in Global"`.',
        },
        {
          phase: 'One-Way Lookup',
          title: 'Global cannot access b',
          detail:
            'Global\'s lexical outer pointer is `null`. Since `b` is not in Global memory, reading `b` outside `a()` throws `ReferenceError`.',
        },
      ],
      expectedLogs: [
        'Inside c(), accessing b from lexical parent a(): 10',
        'Inside c(), accessing globalVar via chain: I live in Global',
        'Global accessing b -> ReferenceError: b is not defined',
      ],
    },
  ],

  'js-ep-08': [
    {
      id: 'ep08-tdz',
      label: 'let, const & Temporal Dead Zone',
      code: `// var attaches to window & prints undefined before initialization:
console.log("var b before init:", b, "| window.b:", window.b);

// let is hoisted in separate 'Script' memory, NOT on window, and stays in TDZ!
try {
  console.log(a); // Accessing 'a' inside Temporal Dead Zone!
} catch (err) {
  console.error("Accessing let a in TDZ ->", err.name + ":", err.message);
}

let a = 10;
var b = 100;
const c = 1000;

console.log("After init -> a:", a, "| b:", b, "| c:", c);
console.log("window.a:", window.a, "| window.b:", window.b);

try {
  c = 2000; // Reassigning const throws TypeError!
} catch (err) {
  console.error("Reassigning const c ->", err.name + ":", err.message);
}`,
      summary:
        'Demonstrates that `let` and `const` are hoisted into a separate Script space (not `window`), trigger a `ReferenceError` if accessed in the Temporal Dead Zone, and `const` prevents reassignment (`TypeError`).',
      steps: [
        {
          phase: 'Memory Phase',
          title: 'b goes to Global (window); a & c go to Script scope (TDZ)',
          detail:
            '`var b` is initialized to `undefined` on `window`. `let a` and `const c` are hoisted as `<value unavailable>` in Script scope — they enter the Temporal Dead Zone.',
        },
        {
          phase: 'TDZ Access',
          title: 'Reading a before line 11 throws ReferenceError',
          detail:
            'Trying to read `a` before `let a = 10` throws `ReferenceError: Cannot access \'a\' before initialization`.',
        },
        {
          phase: 'After Init',
          title: 'window.a is undefined even after a = 10',
          detail:
            'Unlike `var b` (`window.b === 100`), `let` and `const` never pollute the global `window` object.',
        },
        {
          phase: 'const Rule',
          title: 'Reassigning const throws TypeError',
          detail:
            'Changing `c = 2000` throws `TypeError: Assignment to constant variable.` (remember: missing initializer on `const` is a `SyntaxError`).',
        },
      ],
      expectedLogs: [
        'var b before init: undefined | window.b: undefined',
        "Accessing let a in TDZ -> ReferenceError: Cannot access 'a' before initialization",
        'After init -> a: 10 | b: 100 | c: 1000',
        'window.a: undefined | window.b: 100',
        'Reassigning const c -> TypeError: Assignment to constant variable.',
      ],
    },
  ],

  'js-ep-09': [
    {
      id: 'ep09-block-shadowing',
      label: 'Block Scope & Shadowing',
      code: `var a = 100;
let b = 200;
const c = 300;

{
  var a = 10;   // Shadows AND modifies outer 'var a' (same Global scope!)
  let b = 20;   // Shadows outer 'b' ONLY inside this Block scope
  const c = 30; // Shadows outer 'c' ONLY inside this Block scope
  console.log("Inside block -> a:", a, "| b:", b, "| c:", c);
}

console.log("Outside block -> a:", a, "(modified!) | b:", b, "(safe!) | c:", c, "(safe!)");`,
      summary:
        'Contrasts how `var` inside a `{ ... }` block leaks out and mutates outer `a`, while `let` and `const` remain strictly isolated to the Block Scope.',
      steps: [
        {
          phase: 'Outer Declarations',
          title: 'a = 100 (Global), b = 200 & c = 300 (Script)',
          detail:
            'Before entering the block, `a` is in Global scope while `b` and `c` live in Script scope.',
        },
        {
          phase: 'Inside Block',
          title: 'Block Scope created for let b and const c',
          detail:
            '`let b = 20` and `const c = 30` live in a dedicated Block Scope, shadowing the outer values. Meanwhile, `var a = 10` shares Global scope and overwrites `100` with `10`.',
        },
        {
          phase: 'After Block Ends',
          title: 'Block Scope is destroyed',
          detail:
            'Outside the block, `b` is still `200` and `c` is still `300`, whereas `a` remains `10` because `var` is NOT block-scoped.',
        },
      ],
      expectedLogs: [
        'Inside block -> a: 10 | b: 20 | c: 30',
        'Outside block -> a: 10 (modified!) | b: 200 (safe!) | c: 300 (safe!)',
      ],
    },
  ],

  'js-ep-10': [
    {
      id: 'ep10-closure-basic',
      label: 'Closure + Reference Proof',
      code: `function x() {
  var a = 7;
  function y() {
    console.log("Closure remembers reference to a ->", a);
  }
  a = 100; // Mutated BEFORE returning y!
  return y;
}

var z = x(); // x() finishes and is popped from Call Stack!
console.log("Returned function z:", z);
z(); // Still remembers a = 100 (reference, not a snapshot of 7!)`,
      summary:
        'Proves that a returned function carries its lexical scope (closure) even after `x()` is gone from the Call Stack — and closes over the variable *reference* (`100`), not its earlier value (`7`).',
      steps: [
        {
          phase: 'Calling x()',
          title: 'a starts at 7, then updates to 100',
          detail:
            'Inside `x()`, `y` is defined with a lexical link to `x()`\'s environment. Before returning `y`, `a` is updated to `100`.',
        },
        {
          phase: 'Returning y',
          title: 'x() pops off Call Stack, but Closure survives',
          detail:
            '`z` receives function `y` bundled together with its lexical environment (the Closure holding a reference to `a`).',
        },
        {
          phase: 'Calling z()',
          title: 'Prints 100 — NOT 7!',
          detail:
            'Because closures capture the memory reference to `a` rather than copying `7`, `z()` reads the latest value `100`.',
        },
      ],
      expectedLogs: [
        'Returned function z: ƒ y()',
        'Closure remembers reference to a -> 100',
      ],
    },
  ],

  'js-ep-11': [
    {
      id: 'ep11-var-bug',
      label: 'Buggy var Loop (Prints 6,6,6...)',
      code: `// Classic Interview Trap: Why does this print 6 five times?
function x() {
  for (var i = 1; i <= 5; i++) {
    setTimeout(function () {
      console.log("var loop i =", i);
    }, i * 250);
  }
  console.log("Namaste Javascript (loop finished synchronously, i is already 6!)");
}
x();`,
      summary:
        'Reproduces the classic `setTimeout` + `var` interview question in real time: JS does not wait for timers, so all 5 callbacks close over the *same* `i` which already reached `6`.',
      steps: [
        {
          phase: 'Sync Loop',
          title: '5 timers scheduled; i increments 1 → 2 → 3 → 4 → 5 → 6',
          detail:
            'All 5 callbacks are registered with Web APIs. Because `var` is function-scoped, every callback points to the single shared `i`.',
        },
        {
          phase: 'Immediate Log',
          title: '"Namaste Javascript" prints FIRST',
          detail:
            'JS never pauses at `setTimeout`; it finishes the loop and logs immediately while timers tick in the background.',
        },
        {
          phase: 'Timers Fire',
          title: 'Each callback reads the shared i (which is now 6)',
          detail:
            'At 250ms, 500ms, 750ms, 1000ms, and 1250ms, every callback logs `6`. Switch to the "Fixed with let / Closure" tab to fix it!',
        },
      ],
      expectedLogs: [
        'Namaste Javascript (loop finished synchronously, i is already 6!)',
        'var loop i = 6',
        'var loop i = 6',
        'var loop i = 6',
        'var loop i = 6',
        'var loop i = 6',
      ],
    },
    {
      id: 'ep11-fixed-let-closure',
      label: 'Fixed with let & var+Closure',
      code: `// Fix 1: Use block-scoped 'let' (new binding of i per iteration)
function withLet() {
  for (let i = 1; i <= 3; i++) {
    setTimeout(() => console.log("[let fix] i =", i), i * 250);
  }
}

// Fix 2: Interviewer says "Don't use let!" -> Wrap in a closure!
function withVarClosure() {
  for (var j = 1; j <= 3; j++) {
    function close(x) {
      setTimeout(() => console.log("[var+closure fix] j =", x), x * 250 + 50);
    }
    close(j); // Passes a fresh copy of j into each close() context
  }
}

console.log("Scheduling both fixed loops...");
withLet();
withVarClosure();`,
      summary:
        'Shows both interview solutions live: `let` creates a fresh block-scoped `i` each iteration, and wrapping `var` inside a helper `close(x)` creates a fresh closure scope per iteration.',
      steps: [
        {
          phase: 'Fix 1: let',
          title: 'Fresh block variable per iteration',
          detail:
            'Each loop iteration creates a separate `i` (`1`, `2`, `3`) in its own block scope, so each timer callback remembers its own `i`.',
        },
        {
          phase: 'Fix 2: Closure',
          title: 'close(j) creates a new Execution Context per iteration',
          detail:
            'Passing `j` as parameter `x` creates 3 distinct function scopes, each preserving its own `x` (`1`, `2`, `3`).',
        },
      ],
      expectedLogs: [
        'Scheduling both fixed loops...',
        '[let fix] i = 1',
        '[var+closure fix] j = 1',
        '[let fix] i = 2',
        '[var+closure fix] j = 2',
        '[let fix] i = 3',
        '[var+closure fix] j = 3',
      ],
    },
  ],

  'js-ep-12': [
    {
      id: 'ep12-encapsulation',
      label: 'Data Hiding & Counter Constructor',
      code: `// Scalable Data Encapsulation using Closures + Constructor Function
function Counter() {
  var count = 0; // Private! Cannot be accessed directly from outside.

  this.incrementCounter = function () {
    count++;
    console.log("Incremented -> count:", count);
  };

  this.decrementCounter = function () {
    count--;
    console.log("Decremented -> count:", count);
  };
}

var counter1 = new Counter();
counter1.incrementCounter();
counter1.incrementCounter();
counter1.decrementCounter();

var counter2 = new Counter(); // Completely independent closure!
console.log("Starting fresh counter2:");
counter2.incrementCounter();
console.log("Direct counter1.count (hidden!):", counter1.count);`,
      summary:
        'Demonstrates closure-based data hiding & encapsulation: `count` is private and can only be modified via `incrementCounter` and `decrementCounter`, and each `new Counter()` gets its own isolated closure.',
      steps: [
        {
          phase: 'Private Variable',
          title: 'count lives inside Counter()\'s closure',
          detail:
            'Because `count` is declared with `var` inside `Counter` (not on `this`), outside code sees `counter1.count === undefined`.',
        },
        {
          phase: 'Privileged Methods',
          title: 'increment & decrement share the same closure',
          detail:
            'Both methods close over `count`, incrementing `0 → 1 → 2` and decrementing `2 → 1`.',
        },
        {
          phase: 'Isolation',
          title: 'counter2 gets a brand-new closure',
          detail:
            'Calling `new Counter()` again creates a fresh `count = 0` completely independent of `counter1`.',
        },
      ],
      expectedLogs: [
        'Incremented -> count: 1',
        'Incremented -> count: 2',
        'Decremented -> count: 1',
        'Starting fresh counter2:',
        'Incremented -> count: 1',
        'Direct counter1.count (hidden!): undefined',
      ],
    },
  ],

  'js-ep-13': [
    {
      id: 'ep13-first-class',
      label: 'Statement vs Expression & First-Class',
      code: `// 1. Hoisting difference: Function Statement vs Function Expression
a(); // Works! Hoisted completely.

try {
  b(); // Fails! 'b' is undefined during Memory Creation.
} catch (err) {
  console.error("Calling b() before declaration ->", err.name + ":", err.message);
}

function a() {
  console.log("a() called — Function Statement (Declaration)");
}

var b = function () {
  console.log("b() called — Function Expression");
};
b();

// 2. First-Class Functions: pass as argument & return from another function
function executeAndReturn(fnArg) {
  fnArg();
  return function inner() {
    console.log("Returned function executed!");
  };
}

var returnedFn = executeAndReturn(function () {
  console.log("Anonymous function passed as an argument!");
});
returnedFn();`,
      summary:
        'Compares Function Statements vs Function Expressions (hoisting behavior) and demonstrates First-Class Functions by passing a function as an argument and returning a new function.',
      steps: [
        {
          phase: 'Hoisting',
          title: 'Function Statement a() hoists; Expression b() does not',
          detail:
            '`function a()` is stored fully in memory before execution. `var b = function(){}` starts as `undefined`, throwing `TypeError` if invoked early.',
        },
        {
          phase: 'First-Class Citizens',
          title: 'Functions treated just like values',
          detail:
            '`executeAndReturn` accepts an anonymous function as `fnArg`, runs it, and returns `inner` to `returnedFn` — which is then invoked.',
        },
      ],
      expectedLogs: [
        'a() called — Function Statement (Declaration)',
        'Calling b() before declaration -> TypeError: b is not a function',
        'b() called — Function Expression',
        'Anonymous function passed as an argument!',
        'Returned function executed!',
      ],
    },
  ],

  'js-ep-14': [
    {
      id: 'ep14-callbacks',
      label: 'Async Callback & Closure Counter',
      code: `// 1. Asynchronous Callback via setTimeout (doesn't block main thread!)
setTimeout(function () {
  console.log("3. Timer callback fired after 400ms!");
}, 400);

function x(y) {
  console.log("1. Inside x()");
  y(); // Invoking the callback synchronously
}

x(function y() {
  console.log("2. Inside callback y()");
});

// 2. Closure-backed Event Handler Simulation (just like attachEventListeners)
function createButtonClickHandler() {
  let count = 0;
  return function onClick() {
    console.log("Button clicked -> count:", ++count);
  };
}

const simulateClick = createButtonClickHandler();
simulateClick();
simulateClick();`,
      summary:
        'Shows how callbacks enable both synchronous delegation (`x(y)`) and non-blocking async execution (`setTimeout`), plus how event listeners use closures to track click counts.',
      steps: [
        {
          phase: 'Web API Registration',
          title: 'setTimeout registers callback without blocking',
          detail:
            'JS hands the 400ms timer to the browser Web API and immediately moves on to `x(y)`.',
        },
        {
          phase: 'Sync Callbacks',
          title: 'x() invokes callback y(), then click handler runs twice',
          detail:
            'Main thread prints `"1. Inside x()"`, `"2. Inside callback y()"`, and simulates two button clicks incrementing private `count` (`1`, `2`).',
        },
        {
          phase: 'Event Loop',
          title: 'After 400ms, timer callback runs on empty Call Stack',
          detail:
            'Once 400ms elapse and the Call Stack is empty, the Event Loop pushes the timer callback onto the stack.',
        },
      ],
      expectedLogs: [
        '1. Inside x()',
        '2. Inside callback y()',
        'Button clicked -> count: 1',
        'Button clicked -> count: 2',
        '3. Timer callback fired after 400ms!',
      ],
    },
  ],

  'js-ep-15': [
    {
      id: 'ep15-event-loop',
      label: 'Microtask Queue vs Callback Queue',
      code: `console.log("1. Start (Synchronous - Call Stack)");

setTimeout(function cbT() {
  console.log("4. CB setTimeout 0ms (Callback / Macrotask Queue)");
}, 0);

Promise.resolve("Promise Data").then(function cbF(val) {
  console.log("3. CB Promise.then (Microtask Queue - HIGHER PRIORITY!):", val);
});

console.log("2. End (Synchronous - Call Stack)");`,
      summary:
        'Demonstrates the Event Loop priority rule live: Synchronous code finishes first, then the **Microtask Queue** (`Promise.then`) drains completely BEFORE the **Callback Queue** (`setTimeout(..., 0)`).',
      steps: [
        {
          phase: 'Call Stack',
          title: '"1. Start" prints immediately',
          detail:
            'Global Execution Context runs synchronously on the Call Stack.',
        },
        {
          phase: 'Queues',
          title: 'cbT goes to Callback Queue; cbF goes to Microtask Queue',
          detail:
            'Even with `0ms` delay, `setTimeout` puts `cbT` in the Callback Queue. Resolved `Promise.then` puts `cbF` in the higher-priority Microtask Queue.',
        },
        {
          phase: 'Call Stack Clears',
          title: '"2. End" prints, then Global Execution Context pops',
          detail:
            'The Event Loop waits until the Call Stack is 100% empty before dequeuing anything.',
        },
        {
          phase: 'Event Loop Priority',
          title: 'Microtask runs BEFORE Macrotask!',
          detail:
            'Event Loop checks the Microtask Queue first (`3. CB Promise.then`), and only after it is empty does it run `4. CB setTimeout 0ms`.',
        },
      ],
      expectedLogs: [
        '1. Start (Synchronous - Call Stack)',
        '2. End (Synchronous - Call Stack)',
        '3. CB Promise.then (Microtask Queue - HIGHER PRIORITY!): Promise Data',
        '4. CB setTimeout 0ms (Callback / Macrotask Queue)',
      ],
    },
  ],

  'js-ep-16': [
    {
      id: 'ep16-v8-jit',
      label: 'Parsing, JIT & Execution Benchmark',
      code: `// Simulating how V8 optimizes hot functions via Ignition (Interpreter) + TurboFan (JIT Compiler)
function hotSum(limit) {
  let total = 0;
  for (let i = 1; i <= limit; i++) {
    total += i;
  }
  return total;
}

console.log("Phase 1: Parsing -> Tokens -> AST (Abstract Syntax Tree)");
console.log("Phase 2: Ignition Interpreter generates Bytecode & runs immediately");

const t1 = performance.now();
const firstRun = hotSum(200000);
const t2 = performance.now();
const warmRun = hotSum(200000); // Hot function optimized by TurboFan JIT!
const t3 = performance.now();

console.log("Result:", firstRun, "| Matches warm run:", firstRun === warmRun);
console.log("Cold run:", (t2 - t1).toFixed(2) + "ms | Warm run:", (t3 - t2).toFixed(2) + "ms");
console.log("Phase 3: Mark & Sweep Garbage Collector reclaims unused heap objects.");`,
      summary:
        'Illustrates the V8 pipeline (Parsing → AST → Ignition Bytecode → TurboFan JIT optimization for hot loops) with live `performance.now()` timing.',
      steps: [
        {
          phase: 'Parsing',
          title: 'Source code → Tokens → AST',
          detail:
            'V8 tokenizes your JS and builds an Abstract Syntax Tree (AST) before execution begins.',
        },
        {
          phase: 'JIT Compilation',
          title: 'Ignition interprets; TurboFan optimizes hot code',
          detail:
            'Ignition runs bytecode fast right away while profiling hot loops like `hotSum`, which TurboFan compiles into optimized machine code.',
        },
        {
          phase: 'Memory Heap & GC',
          title: 'Orinoco Mark-and-Sweep Garbage Collector',
          detail:
            'Unreachable heap allocations are automatically reclaimed in the background without manual `free()`.',
        },
      ],
      expectedLogs: [
        'Phase 1: Parsing -> Tokens -> AST (Abstract Syntax Tree)',
        'Phase 2: Ignition Interpreter generates Bytecode & runs immediately',
        'Result: 20000100000 | Matches warm run: true',
        'Cold run: ...ms | Warm run: ...ms',
        'Phase 3: Mark & Sweep Garbage Collector reclaims unused heap objects.',
      ],
    },
  ],

  'js-ep-17': [
    {
      id: 'ep17-settimeout-trust',
      label: 'Blocking Main Thread Delays Timer',
      code: `// Proving why setTimeout(cb, 300) is a MINIMUM delay, not a guaranteed exact time!
console.log("1. Start");

const scheduledAt = Date.now();
setTimeout(function cb() {
  const actualDelay = Date.now() - scheduledAt;
  console.log("4. Callback fired! Requested: 300ms | Actual:", actualDelay + "ms");
}, 300);

console.log("2. Blocking main thread synchronously for 1000ms...");
let startDate = Date.now();
while (Date.now() < startDate + 1000) {
  // Busy wait blocking the Call Stack!
}

console.log("3. Blocking loop expired — Call Stack is finally free!");`,
      summary:
        'Live proof of the "Trust Issues with `setTimeout`" episode: a `300ms` timer actually executes after `~1000ms` because a blocking `while` loop occupies the Call Stack.',
      steps: [
        {
          phase: 'Register Timer',
          title: '300ms timer starts ticking in Web API',
          detail:
            'At `300ms`, the browser moves `cb` into the Callback Queue — ready to run.',
        },
        {
          phase: 'Blocked Stack',
          title: 'while loop blocks Call Stack for 1000ms',
          detail:
            'Even though `cb` is ready at `300ms`, the Event Loop CANNOT push it onto the Call Stack until the synchronous `while` loop finishes.',
        },
        {
          phase: 'Delayed Execution',
          title: 'Actual delay is ~1000ms, not 300ms',
          detail:
            'Once `"3. Blocking loop expired"` logs and Global pops, `cb` finally executes — proving `setTimeout` guarantees a *minimum* delay, never an exact time.',
        },
      ],
      expectedLogs: [
        '1. Start',
        '2. Blocking main thread synchronously for 1000ms...',
        '3. Blocking loop expired — Call Stack is finally free!',
        '4. Callback fired! Requested: 300ms | Actual: ~1000ms',
      ],
    },
  ],

  'js-ep-18': [
    {
      id: 'ep18-hof',
      label: 'Reusable Higher-Order calculate()',
      code: `const radius = [3, 1, 2, 4];

// Small, pure single-purpose logic callbacks:
const area = (r) => Number((Math.PI * r * r).toFixed(2));
const circumference = (r) => Number((2 * Math.PI * r).toFixed(2));
const diameter = (r) => 2 * r;

// Higher-Order Function (accepts logic function as parameter — DRY!)
function calculate(arr, logic) {
  const output = [];
  for (let i = 0; i < arr.length; i++) {
    output.push(logic(arr[i]));
  }
  return output;
}

console.log("Radii:", radius);
console.log("Areas:", calculate(radius, area));
console.log("Circumferences:", calculate(radius, circumference));
console.log("Diameters:", calculate(radius, diameter));
console.log("Built-in Array.map(diameter):", radius.map(diameter));`,
      summary:
        'Replaces 3 copy-pasted loops with a single Higher-Order Function `calculate(arr, logic)` — the exact same pattern behind JavaScript\'s built-in `Array.prototype.map`.',
      steps: [
        {
          phase: 'Pure Callbacks',
          title: 'Separate each formula into its own tiny function',
          detail:
            '`area`, `circumference`, and `diameter` each do one job with zero loop duplication.',
        },
        {
          phase: 'Higher-Order Function',
          title: 'calculate() abstracts the iteration logic',
          detail:
            '`calculate` takes `logic` as a callback argument and applies it to every element in `radius`.',
        },
        {
          phase: 'Polyfill Insight',
          title: 'Matches radius.map(diameter)',
          detail:
            'Built-in `Array.prototype.map` is simply this Higher-Order Function pattern attached to `Array.prototype`.',
        },
      ],
      expectedLogs: [
        'Radii: [3, 1, 2, 4]',
        'Areas: [28.27, 3.14, 12.57, 50.27]',
        'Circumferences: [18.85, 6.28, 12.57, 25.13]',
        'Diameters: [6, 2, 4, 8]',
        'Built-in Array.map(diameter): [6, 2, 4, 8]',
      ],
    },
  ],

  'js-ep-19': [
    {
      id: 'ep19-map-filter-reduce',
      label: 'map, filter, reduce & Chaining',
      code: `const users = [
  { firstName: "Alok", lastName: "Raj", age: 23 },
  { firstName: "Ashish", lastName: "Kumar", age: 29 },
  { firstName: "Ankit", lastName: "Roy", age: 29 },
  { firstName: "Pranav", lastName: "Mukherjee", age: 50 },
];

// 1. map -> Full names
const fullNames = users.map((u) => u.firstName + " " + u.lastName);
console.log("1. Full Names (map):", fullNames);

// 2. reduce -> Frequency map of ages { 23: 1, 29: 2, 50: 1 }
const ageReport = users.reduce((acc, curr) => {
  acc[curr.age] = (acc[curr.age] || 0) + 1;
  return acc;
}, {});
console.log("2. Age Count Report (reduce):", ageReport);

// 3. filter + map chaining -> First names of users with age < 30
const youngUsers = users.filter((u) => u.age < 30).map((u) => u.firstName);
console.log("3. Age < 30 (filter + map):", youngUsers);

// 4. Same result using ONLY reduce!
const youngViaReduce = users.reduce((acc, curr) => {
  if (curr.age < 30) acc.push(curr.firstName);
  return acc;
}, []);
console.log("4. Age < 30 (single reduce):", youngViaReduce);`,
      summary:
        'Runs all 4 classic Episode 19 interview problems (`map` full names, `reduce` age histogram, `filter + map` chaining, and replacing `filter + map` with a single `reduce`).',
      steps: [
        {
          phase: 'map()',
          title: '1-to-1 transformation of every user object',
          detail:
            '`map` returns a new array of the exact same length containing `"firstName lastName"` strings.',
        },
        {
          phase: 'reduce() Histogram',
          title: 'Collapse array into a single object { 23: 1, 29: 2, 50: 1 }',
          detail:
            'Starts with `{}` as initial accumulator `acc` and increments the bucket for each `curr.age`.',
        },
        {
          phase: 'Chaining vs reduce',
          title: 'filter().map() vs single-pass reduce()',
          detail:
            '`filter` keeps users with `age < 30` and `map` extracts `firstName`. Doing it in one `reduce` avoids creating an intermediate array.',
        },
      ],
      expectedLogs: [
        '1. Full Names (map): ["Alok Raj", "Ashish Kumar", "Ankit Roy", "Pranav Mukherjee"]',
        '2. Age Count Report (reduce): { 23: 1, 29: 2, 50: 1 }',
        '3. Age < 30 (filter + map): ["Alok", "Ashish", "Ankit"]',
        '4. Age < 30 (single reduce): ["Alok", "Ashish", "Ankit"]',
      ],
    },
  ],

  'js-ep-20': [
    {
      id: 'ep20-callback-hell',
      label: 'Callback Hell & Inversion of Control',
      code: `// Simulating the E-commerce Callback Hell (Pyramid of Doom)
const cart = ["shoes", "pants", "kurta"];

function createOrder(items, cb) {
  setTimeout(() => {
    console.log("1. Order created for:", items.join(", "));
    cb("ORD-101");
  }, 200);
}

function proceedToPayment(orderId, cb) {
  setTimeout(() => {
    console.log("2. Payment completed for:", orderId);
    cb({ orderId, amount: 2499, status: "PAID" });
  }, 200);
}

function showOrderSummary(paymentInfo, cb) {
  setTimeout(() => {
    console.log("3. Summary shown -> ₹" + paymentInfo.amount, "(" + paymentInfo.status + ")");
    cb(paymentInfo.amount);
  }, 200);
}

function updateWallet(spent) {
  console.log("4. Wallet updated! Deducted ₹" + spent);
}

// Nested Pyramid of Doom + Inversion of Control:
createOrder(cart, function (orderId) {
  proceedToPayment(orderId, function (paymentInfo) {
    showOrderSummary(paymentInfo, function (amount) {
      updateWallet(amount);
    });
  });
});`,
      summary:
        'Demonstrates the two big drawbacks of callbacks in Season 2 Ep 1: horizontal **Callback Hell** (Pyramid of Doom) and **Inversion of Control** (handing your payment callback to another function to invoke).',
      steps: [
        {
          phase: 'Pyramid of Doom',
          title: 'Code grows horizontally instead of vertically',
          detail:
            'Each async step must nest inside the previous callback, making error handling and maintenance painful.',
        },
        {
          phase: 'Inversion of Control',
          title: 'We blindly trust createOrder() to invoke our callback once',
          detail:
            'If `createOrder` has a bug and calls `cb()` twice (or never), payment could be charged twice or skipped — which Promises solve in the next episode!',
        },
      ],
      expectedLogs: [
        '1. Order created for: shoes, pants, kurta',
        '2. Payment completed for: ORD-101',
        '3. Summary shown -> ₹2499 (PAID)',
        '4. Wallet updated! Deducted ₹2499',
      ],
    },
  ],

  'js-ep-21': [
    {
      id: 'ep21-promises',
      label: 'Promise States & Clean Chaining',
      code: `// Solving Inversion of Control & Callback Hell with Promises!
function createOrder(cart) {
  return new Promise((resolve) => {
    setTimeout(() => resolve("ORD-777"), 250);
  });
}

function proceedToPayment(orderId) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ orderId, status: "SUCCESS", amount: 1800 }), 250);
  });
}

function showOrderSummary(info) {
  return new Promise((resolve) => {
    setTimeout(() => resolve("Receipt #" + info.orderId + " - ₹" + info.amount), 200);
  });
}

const promise = createOrder(["shoes", "watch"]);
console.log("1. Right after calling createOrder():", promise); // Pending!

// Attach callbacks with .then() — WE control execution, guaranteed at most once!
promise
  .then((orderId) => {
    console.log("2. Fulfilled with orderId:", orderId);
    return proceedToPayment(orderId); // Always RETURN the promise in a chain!
  })
  .then((paymentInfo) => {
    console.log("3. Payment Info:", paymentInfo);
    return showOrderSummary(paymentInfo);
  })
  .then((summary) => {
    console.log("4. Order Summary:", summary);
  });`,
      summary:
        'Shows how a Promise starts in `pending`, resolves once (immutable), eliminates Inversion of Control by *attaching* `.then()`, and flattens Callback Hell into vertical chaining.',
      steps: [
        {
          phase: 'Pending State',
          title: 'createOrder() returns an empty Promise placeholder immediately',
          detail:
            'Line 21 logs `Promise { <pending> }` synchronously while the async work runs in the background.',
        },
        {
          phase: 'Control Restored',
          title: 'Attaching .then() instead of passing callbacks',
          detail:
            'JS guarantees the `.then()` handler runs **once** and only when the Promise settles — no double-charging bugs.',
        },
        {
          phase: 'Promise Chaining',
          title: 'Returning each Promise passes data cleanly down the chain',
          detail:
            'Forgetting `return` inside `.then()` breaks the chain (`undefined` flows to the next `.then()`). Returning keeps it flat and readable.',
        },
      ],
      expectedLogs: [
        '1. Right after calling createOrder(): Promise { <pending> }',
        '2. Fulfilled with orderId: ORD-777',
        '3. Payment Info: { orderId: "ORD-777", status: "SUCCESS", amount: 1800 }',
        '4. Order Summary: Receipt #ORD-777 - ₹1800',
      ],
    },
  ],

  'js-ep-22': [
    {
      id: 'ep22-create-promise',
      label: 'Producer + .catch() Placement',
      code: `// Try changing cart to [] to see .catch() handle rejection!
const cart = []; // Empty cart triggers reject()!

function createOrder(items) {
  return new Promise(function (resolve, reject) {
    if (!items || items.length === 0) {
      reject(new Error("Cart is not valid (empty cart)!"));
      return;
    }
    setTimeout(() => resolve("12345"), 300);
  });
}

function proceedToPayment(orderId) {
  return new Promise((resolve) => {
    resolve("Payment Successful for Order " + orderId);
  });
}

createOrder(cart)
  .then(function (orderId) {
    console.log("Order ID:", orderId);
    return orderId;
  })
  .catch(function (err) {
    // Catches ONLY errors ABOVE this .catch()!
    console.error("Caught error:", err.message);
  })
  .then(function () {
    // Runs even after .catch() recovered the chain!
    console.log("No matter what happens, this .then() AFTER .catch() WILL run!");
  });`,
      summary:
        'Implements the custom `createOrder` Promise producer with `resolve`/`reject` and demonstrates how `.catch()` only intercepts rejections *above* it while letting subsequent `.then()` steps continue.',
      steps: [
        {
          phase: 'Producer',
          title: 'new Promise((resolve, reject) => ...)',
          detail:
            'Because `cart` is empty, `createOrder` calls `reject(new Error("Cart is not valid"))`. Try putting `["shoes"]` inside `cart` and re-running!',
        },
        {
          phase: 'Skipping .then()',
          title: 'First .then() is skipped on rejection',
          detail:
            'Execution jumps directly to the nearest `.catch()` below it, logging the error cleanly without crashing.',
        },
        {
          phase: 'Recovery',
          title: '.then() placed AFTER .catch() still executes',
          detail:
            'Because `.catch()` handles the error and returns a resolved promise, the final `.then()` still executes.',
        },
      ],
      expectedLogs: [
        'Caught error: Cart is not valid (empty cart)!',
        'No matter what happens, this .then() AFTER .catch() WILL run!',
      ],
    },
  ],

  'js-ep-23': [
    {
      id: 'ep23-async-await-timers',
      label: 'p1 (1s) then p2 (500ms) Trap',
      code: `// Classic Namaste JS Interview Question!
// Why does p2 log IMMEDIATELY right after p1 instead of waiting another 500ms?
const p1 = new Promise((resolve) => {
  setTimeout(() => resolve("Promise p1 resolved (1000ms)"), 1000);
});

const p2 = new Promise((resolve) => {
  setTimeout(() => resolve("Promise p2 resolved (500ms)"), 500);
});

async function handlePromise() {
  console.log("1. Inside handlePromise() — synchronous until first await");

  const val1 = await p1; // Suspends handlePromise() without blocking Call Stack!
  console.log("3. After await p1:", val1);

  const val2 = await p2; // p2 ALREADY resolved at 500ms while we waited for p1!
  console.log("4. After await p2 (instant!):", val2);
}

handlePromise();
console.log("2. Call Stack is NOT blocked! This logs while handlePromise is suspended.");`,
      summary:
        'Demonstrates how `await` suspends the `async` function without blocking the Call Stack, AND why `p2` resolves instantaneously right after `p1` (both Promises started ticking when created!).',
      steps: [
        {
          phase: 'Creation',
          title: 'Both p1 (1000ms) and p2 (500ms) timers start immediately',
          detail:
            'Promises are eager — both `setTimeout` timers start counting the moment `new Promise()` runs, BEFORE `handlePromise()` is even called.',
        },
        {
          phase: 'Suspend at await p1',
          title: 'handlePromise() leaves the Call Stack',
          detail:
            'At `await p1`, JS suspends `handlePromise()` so line 22 (`"2. Call Stack is NOT blocked!"`) runs right away.',
        },
        {
          phase: 'Resume at 1000ms',
          title: 'p1 resolves, and p2 is ALREADY settled!',
          detail:
            'At 500ms `p2` finished in the background. At 1000ms `p1` finishes, `handlePromise()` resumes, logs `val1`, hits `await p2`, sees it is already resolved, and logs `val2` immediately at ~1000ms!',
        },
      ],
      expectedLogs: [
        '1. Inside handlePromise() — synchronous until first await',
        '2. Call Stack is NOT blocked! This logs while handlePromise is suspended.',
        '3. After await p1: Promise p1 resolved (1000ms)',
        '4. After await p2 (instant!): Promise p2 resolved (500ms)',
      ],
    },
    {
      id: 'ep23-try-catch',
      label: 'async/await try...catch Error Handling',
      code: `function fetchUser(shouldFail) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject(new Error("404: User not found"));
      else resolve({ username: "akshaymarch7", role: "Educator" });
    }, 300);
  });
}

async function loadProfile() {
  try {
    const user = await fetchUser(false);
    console.log("1. Loaded user:", user);

    console.log("2. Now triggering a failing await...");
    await fetchUser(true); // Jumps directly to catch!
    console.log("This line will NEVER run.");
  } catch (err) {
    console.error("3. Caught inside try/catch ->", err.message);
  }
}

loadProfile();`,
      summary:
        'Shows how `try / catch` cleanly handles rejected promises inside an `async` function — the modern readable alternative to `.then().catch()`.',
      steps: [
        {
          phase: 'Resolved await',
          title: 'First await unwraps the user object',
          detail:
            '`await fetchUser(false)` pauses until fulfilled and assigns the resolved object directly to `user`.',
        },
        {
          phase: 'Rejected await',
          title: 'Second await throws into catch(err)',
          detail:
            'When `fetchUser(true)` rejects, execution skips the remaining lines in `try` and enters `catch (err)`.',
        },
      ],
      expectedLogs: [
        '1. Loaded user: { username: "akshaymarch7", role: "Educator" }',
        '2. Now triggering a failing await...',
        '3. Caught inside try/catch -> 404: User not found',
      ],
    },
  ],

  'js-ep-24': [
    {
      id: 'ep24-promise-apis',
      label: 'all vs allSettled vs race vs any',
      code: `const makeP = (name, ms, shouldFail = false) =>
  new Promise((res, rej) =>
    setTimeout(() => (shouldFail ? rej(name + " FAILED") : res(name + " OK")), ms)
  );

const p1 = makeP("P1 (600ms)", 600, false);
const p2 = makeP("P2 (200ms)", 200, true);  // Fastest, but FAILS!
const p3 = makeP("P3 (400ms)", 400, false); // First SUCCESS!

// 1. Promise.all -> Fail-Fast! Rejects at 200ms because P2 failed.
Promise.all([p1, p2, p3])
  .then((res) => console.log("Promise.all:", res))
  .catch((err) => console.error("Promise.all (fail-fast):", err));

// 2. Promise.allSettled -> Waits for ALL (safest!), never rejects.
Promise.allSettled([p1, p2, p3]).then((res) =>
  console.log("Promise.allSettled (all 3 results):", res)
);

// 3. Promise.race -> First to SETTLE (win or fail) -> P2 at 200ms!
Promise.race([p1, p2, p3])
  .then((res) => console.log("Promise.race:", res))
  .catch((err) => console.error("Promise.race (first settled):", err));

// 4. Promise.any -> First to SUCCEED (ignores P2 fail) -> P3 at 400ms!
Promise.any([p1, p2, p3])
  .then((res) => console.log("Promise.any (first success):", res))
  .catch((err) => console.error("Promise.any AggregateError:", err.errors));`,
      summary:
        'Runs all 4 Promise combinators side-by-side on the exact same 3 promises (`P1` 600ms OK, `P2` 200ms FAIL, `P3` 400ms OK) so you can watch the exact timestamps and outputs live!',
      steps: [
        {
          phase: '+200ms (P2 Fails)',
          title: 'Promise.all & Promise.race reject immediately',
          detail:
            '`Promise.all` is fail-fast (rejects on first error). `Promise.race` settles with whichever finishes first — success OR failure (`P2 FAILED`).',
        },
        {
          phase: '+400ms (P3 Succeeds)',
          title: 'Promise.any resolves with P3 OK',
          detail:
            '`Promise.any` seeks the **first fulfilled** promise, ignoring `P2`\'s failure and resolving as soon as `P3` succeeds.',
        },
        {
          phase: '+600ms (P1 Finishes)',
          title: 'Promise.allSettled returns all 3 status objects',
          detail:
            '`Promise.allSettled` waits for every promise to settle and returns `[{ status: "fulfilled", value }, { status: "rejected", reason }, ...]`.',
        },
      ],
      expectedLogs: [
        'Promise.all (fail-fast): P2 (200ms) FAILED',
        'Promise.race (first settled): P2 (200ms) FAILED',
        'Promise.any (first success): P3 (400ms) OK',
        'Promise.allSettled (all 3 results): [3 settled objects]',
      ],
    },
  ],

  'js-ep-25': [
    {
      id: 'ep25-this-rules',
      label: 'Global, Object, call() & Arrow this',
      code: `// 1. Global space: this === window
console.log("1. Global this === window:", this === window);

// 2. Inside a regular function (non-strict vs strict)
function nonStrictFn() {
  console.log("2a. Non-strict function -> this === window:", this === window);
}
function strictFn() {
  "use strict";
  console.log("2b. Strict function -> this is:", this);
}
nonStrictFn();
strictFn();

// 3. Inside an object method & method sharing with .call()
const student1 = {
  name: "Akshay",
  printName: function () {
    console.log("3. Method this.name:", this.name);
  },
};
const student2 = { name: "Deepika" };

student1.printName();              // this = student1
student1.printName.call(student2); // this = student2!

// 4. Arrow function has NO own 'this' — inherits enclosing lexical context!
const obj = {
  a: 10,
  x: function () {
    const arrow = () => {
      console.log("4. Arrow inside method x() -> this.a:", this.a);
    };
    arrow();
  },
};
obj.x();`,
      summary:
        'Tests all 4 core rules of the `this` keyword in one runnable script: Global (`window`), `this` substitution (non-strict vs strict `undefined`), Object method + `.call()` override, and Arrow function lexical `this`.',
      steps: [
        {
          phase: 'Global & Substitution',
          title: 'Non-strict replaces undefined with window; strict keeps undefined',
          detail:
            'In non-strict mode, JS performs `this` substitution (turning `undefined`/`null` into `window`). In `"use strict"` mode, `strictFn()` logs `undefined`.',
        },
        {
          phase: 'Object & .call()',
          title: 'this depends on HOW a function is called',
          detail:
            '`student1.printName()` sets `this` to `student1`. Calling `student1.printName.call(student2)` overrides `this` to `student2`.',
        },
        {
          phase: 'Arrow Functions',
          title: 'Lexical this from enclosing function x()',
          detail:
            '`arrow` has no `this` binding of its own; it inherits `this` from `x()` (which was called as `obj.x()`, so `this === obj` and `this.a === 10`).',
        },
      ],
      expectedLogs: [
        '1. Global this === window: true',
        '2a. Non-strict function -> this === window: true',
        '2b. Strict function -> this is: undefined',
        '3. Method this.name: Akshay',
        '3. Method this.name: Deepika',
        '4. Arrow inside method x() -> this.a: 10',
      ],
    },
  ],
};
