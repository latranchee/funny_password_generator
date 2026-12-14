# mkpass website

[Open the generator](https://latranchee.github.io/funny_password_generator/)

GitHub Pages serves the files in `public/`. Each push to `master` runs [the website workflow](../.github/workflows/pages.yml), which tests both crates, builds the WebAssembly module and publishes only the static site. Keep the wasm-bindgen CLI version and archive checksum in that workflow in sync with Cargo.toml.

## Build locally

Run these commands from the repository root with Rust installed.

```sh
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130 --locked
cargo test --locked
cargo test --locked --manifest-path web/Cargo.toml
cargo build --locked --release --target wasm32-unknown-unknown --manifest-path web/Cargo.toml
wasm-bindgen --target web --no-typescript --out-dir web/public/pkg web/target/wasm32-unknown-unknown/release/mkpass_web.wasm
python -m http.server 8000 --bind 127.0.0.1 --directory web/public
```

Visit [localhost](http://127.0.0.1:8000/). Rebuild the module after Rust changes. The generated `pkg/` files stay out of Git.

## How the browser version works

The page uses the Rust library's declarative template with six or more content words and the six mkname styles. Declarative sentences expand to meet the selected minimum. Other CLI templates can have fixed lengths. The web password generator draws randomness from `OsRng` through [getrandom's Web Crypto support](https://docs.rs/getrandom/0.2.17/getrandom/#webassembly-support). The interface applies separators and name casing locally.

Both generators start with the family-friendly lists. The **NSFW** switch turns on After Dark and draws from the CLI’s expanded lists. If a draw misses the adult words, Rust adds a random adult modifier. Switching it off, pressing Escape or reloading returns you to the regular lists with a fresh result.

The site keeps no history of generated text. Copy writes to the device clipboard. No generated text goes into a URL or request.

## Usage analytics

The published page sends a fixed list of events to [PostHog project 815745](https://us.posthog.com/project/815745/activity/events) using the [anonymous capture API](https://posthog.com/docs/api/capture). See [usage.js](public/usage.js) for the full payload. It counts page views, tab changes, explicit Generate clicks, successful copies and clicks on the GitHub button. The initial result and automatic updates do not count as Generate clicks.

The page uses the canonical URL without query strings or fragments. A random in-memory ID groups events for one page load and expires after 30 minutes of inactivity. The site sends no generated values, clipboard text or pointer coordinates. It loads no third-party scripts, records no sessions and sets no analytics cookies. Analytics stay off on local builds and for browsers signaling Global Privacy Control or Do Not Track. The page sends no switch events and pauses analytics while After Dark is active.

## Assets

Fonts are self-hosted Latin subsets of Caprasimo, DM Sans, Courier Prime and Yellowtail from Fontsource. Their licenses accompany the files. The icons come from Lucide and Simple Icons via Iconify. The key and both capybaras are original generated illustrations for this project.
