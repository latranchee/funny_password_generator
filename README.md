# Funny Password Generator

[**Generate a password or funny name in your browser**](https://latranchee.github.io/funny_password_generator/)

This Rust project turns random words into sentences you can picture. Run `mkpass` and `mkname` in the terminal or try both on the website. The [web version](web/) runs locally through WebAssembly. It starts with family-friendly words. Switch on **NSFW** beside Options to include adult words in both generators.

---

## Why This Exists

Traditional password generators create strings like `aG#8xLp!2q` -- secure, sure, but impossible to remember. You end up writing them on sticky notes, which defeats the purpose.

This generator takes a different approach: **it builds tiny stories.** Each password is a grammatically correct sentence made of random words picked from huge curated lists. The result is a password that:

- Comes with a rough entropy estimate in the CLI
- Sticks in your head because it paints a vivid, absurd picture
- Is fun to type instead of being a chore

## Great for AI Agents *and* Humans

**For AI agents:** When your automation, bot, or AI agent needs to generate strong credentials on the fly, this tool produces high-entropy passwords in a single command -- no configuration, no dependencies, just pipe-friendly output ready to use.

**For humans:** You'll actually *remember* these. Try forgetting "The suspicious octopus hoards staplers" -- you can't. Your brain loves stories, not random characters.

---

## What It Generates

### Passwords (`mkpass`)

The generator picks from **900+ words** across categories like animals, professions, adjectives, verbs, and objects, then assembles them into sentences using 10 different templates.

Here are real examples straight from the tool:

```
Beware! The caffeinated narwhal overthinks rubber ducks!
Never underestimate a sentient accountant.
Why would the wobbly capybara smuggle pickles?
Somewhere a paranoid wizard is plotting...
Llamas should not negotiate.
Do not provoke the existential penguin!
Desperately hoarding chaos since 1987.
Penguin versus bureaucracy.
```

Each run gives you several passwords to pick from, along with how strong they are.

### Character Names (`mkname`)

Need a username, a game character, or a project codename? The name generator has 6 styles:

| Style | Example |
|-------|---------|
| Classic | `the grumpy walrus` |
| Title | `narwhal the magnificent` |
| Epithet | `vengeful pirate of chaos` |
| Action | `the scheming dragon slayer` |
| Versus | `penguin vs entropy` |
| Bearer | `keeper of the rubber ducks` |

---

## How It Works (No CS Degree Required)

Think of it like magnetic poetry on a fridge. The tool has buckets of words:

- **Animals:** axolotl, capybara, narwhal, platypus, pangolin...
- **Adjectives:** suspicious, wobbly, caffeinated, sentient, paranoid...
- **Jobs:** accountant, wizard, astronaut, pirate, bureaucrat...
- **Verbs:** juggles, hoards, schemes, overthinks, smuggles...
- **Objects:** pickles, staplers, rubber ducks, lightsabers, tacos...
- ...and more (adverbs, nouns, prepositions)

It picks words randomly from these buckets, but follows **grammar rules** so the result always reads like a real (if absurd) sentence. It knows that "the" comes before an adjective, that a verb needs a subject, and that "a" becomes "an" before a vowel.

It even generates 10x more candidates than you asked for and randomly selects from the top 30% by estimated entropy.

---

## Getting Started

### Install both commands

You need [Rust](https://rustup.rs/) installed, then:

```bash
cargo install --git https://github.com/latranchee/funny_password_generator
```

### Generate passwords

```bash
# 3 passwords (default)
mkpass

# 5 passwords targeting 7 words each
mkpass 7 -n 5

# Show entropy (strength) information
mkpass -e

# Family-friendly mode (no spicy words)
mkpass --sfw

# CamelCase format
mkpass --capitalize --no-spaces

# Use a custom separator
mkpass -s "_"
```

### Generate names

```bash
# One random name
mkname

# 5 names in "bearer" style
mkname 5 -s bearer

# Family-friendly names (output is always snake_case)
mkname --sfw

# See all available styles
mkname --list-styles
```

---

## Understanding the estimates

The CLI prints entropy and estimated guessing times. These depend on assumptions about the word lists, grammar and guessing strategy. Treat the numbers as estimates. The words in a sentence are constrained by its template, and short templates may yield fewer words than requested.

Generate a fresh password for each account. The examples here are public. Use `mkname` for public names only.

---

## Options at a Glance

| Flag | What it does |
|------|-------------|
| `[number]` | Target word count (default: 5) |
| `-n [count]` | How many passwords to generate (default: 3) |
| `-s [char]` | Word separator (default: space) |
| `-t [name]` | Force a specific template style |
| `-e` | Show entropy / strength details |
| `--sfw` | Keep it family-friendly |
| `--capitalize` | Capitalize each word |
| `--no-spaces` | Join words without a separator |

---

## NSFW Mode

NSFW words are **on by default** because this is a password generator, not a children's book. Use `--sfw` if you need to keep things clean. The NSFW lists add extra words to the pool, which also increases password strength.

---

*Built with Rust. Powered by capybaras, chaos, and questionable life choices.*
