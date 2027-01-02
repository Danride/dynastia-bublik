# Blood simulation kernel

The existing HTML/CSS app and VK Bridge integration use the same save format and keys.
The simulation kernel is built from `src/simulation.blood` using Blood 0.0.30,
target `wasm32-unknown-unknown`. It has no WebAssembly imports. The committed
`simulation.wasm` is embedded in the generated `../js/blood-engine.js`, so it
also runs when index.html is opened locally without a WASM fetch or server.

Blood owns the numeric rules for simulation time, financial flows, expenses,
credit and arrears, tuition, education and career progression, death probability,
business output and costs, event cooldowns, weighted selection and pack effects.
The JS host still owns persistent object state, branching event narratives,
relationships, UI, rendering, browser APIs, and VK Bridge. Its legacy numeric
rules serve as a fallback if the host cannot instantiate WebAssembly.

## Building
Install the Blood 0.0.30 toolchain and its LLVM/Clang and WASM linker
(see https://github.com/anomalyco/blood for the language). From the repository
root, run `sh blood/build.sh`, optionally setting BLOOD_BIN, BLOOD_CC,
BLOOD_WASM_LD and the LLVM library path for your toolchain. Python 3 generates
the embedded JS loader. Commit the source, header, WASM and generated loader
together.

## Checks
Run the existing Node tests in `tests/`. With Python Playwright and Chromium
installed, run `python3 tests/blood-browser.py` (optionally CHROMIUM_PATH).
This checks mobile and desktop, fallback, seeded five-year parity, education,
loan, local saves, a mocked VK Bridge cloud round trip and event effects.
