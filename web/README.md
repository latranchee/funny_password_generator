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

The page uses the Rust library's declarative template with six or more content words, the six mkname styles and the family-friendly lists. Declarative sentences expand to meet the selected minimum. Other CLI templates can have fixed lengths. The web password generator draws randomness from `OsRng` through [getrandom's Web Crypto support](https://docs.rs/getrandom/0.2.17/getrandom/#webassembly-support). The interface applies separators and name casing locally.

The site makes no analytics calls and keeps no history of generated text. Copy writes to the device clipboard. The browser requests the site and its assets from GitHub Pages. No generated text goes into a URL or request.

## Assets

Fonts are self-hosted Latin subsets of Caprasimo, DM Sans and Courier Prime from Fontsource. Their licenses accompany the files. The icons come from Lucide and Simple Icons via Iconify. The key and capybara are original generated illustrations for this project.
