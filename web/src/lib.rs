use funny_password_generator::generator::WordConfig;
use funny_password_generator::names::{generate_name, generate_random_style, NameStyle};
use funny_password_generator::templates::Template;
use funny_password_generator::words::{
    ADJECTIVES_NSFW, ADVERBS_NSFW, GERUNDS_NSFW, NOUNS_NSFW, OBJECTS_NSFW, PRESENT_VERBS_NSFW,
    PROFESSIONS_NSFW,
};
use rand::{rngs::OsRng, seq::SliceRandom, Rng};
use wasm_bindgen::prelude::*;

// The CLI mixes both sets of words when NSFW is on. If a draw missed the
// adult lists, add a modifier without discarding any of the random words.
fn adult_word(word: &str) -> bool {
    [
        ADJECTIVES_NSFW,
        ADVERBS_NSFW,
        GERUNDS_NSFW,
        NOUNS_NSFW,
        OBJECTS_NSFW,
        PRESENT_VERBS_NSFW,
        PROFESSIONS_NSFW,
    ]
    .iter()
    .any(|list| list.contains(&word))
}

/// Use the CLI's extensible sentence template. Some of the shorter, fixed
/// templates treat length as a hint and could produce only two random words.
#[wasm_bindgen]
pub fn password(minimum: u8, digits: bool, nsfw: bool) -> String {
    let mut rng = OsRng;
    let mut words = Template::Declarative.generate(
        &mut rng,
        minimum.clamp(6, 10) as usize,
        &WordConfig { nsfw },
    );
    if nsfw && !words.iter().any(|word| adult_word(word)) {
        // At this length the subject always follows an article and adjective.
        words.insert(3, ADVERBS_NSFW.choose(&mut rng).unwrap().to_string());
    }
    let mut result = words.join(" ");
    // The declarative template begins with a, an or the.
    result[..1].make_ascii_uppercase();
    result.push('.');
    if digits {
        result.push_str(&format!("{:04}", rng.gen_range(0..10_000)));
    }
    result
}

#[wasm_bindgen]
pub fn name(style: &str, nsfw: bool) -> String {
    let mut result = match style.parse::<NameStyle>() {
        Ok(style) => generate_name(style, nsfw),
        Err(_) => generate_random_style(nsfw),
    };
    if nsfw && !result.split_whitespace().any(adult_word) {
        let adjective = ADJECTIVES_NSFW.choose(&mut rand::thread_rng()).unwrap();
        let start = if result.starts_with("the ") { 4 } else { 0 };
        result.insert_str(start, &format!("{adjective} "));
    }
    result
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn web_sentences_respect_the_length_floor_and_suffix() {
        for length in [0, 6, 8, 10, 255] {
            for digits in [false, true] {
                let value = password(length, digits, false);
                let (sentence, suffix) = value.rsplit_once('.').unwrap();
                assert!(sentence.split_whitespace().count() >= length.clamp(6, 10) as usize);
                assert!(sentence.starts_with(['A', 'T']));
                assert_eq!(suffix.len(), if digits { 4 } else { 0 });
                assert!(suffix.chars().all(|c| c.is_ascii_digit()));
            }
        }
    }

    #[test]
    fn offers_all_cli_styles_and_a_random_choice() {
        for style in NameStyle::ALL {
            assert!(!name(style.name(), false).is_empty());
        }
        assert!(!name("random", false).is_empty());
        assert!(name("bearer", false).contains(" of the "));
        assert!(name("versus", false).contains(" vs "));
    }

    #[test]
    fn after_dark_is_opt_in_for_each_draw_and_style() {
        for nsfw in [true, false] {
            for length in 6..=10 {
                let value = password(length, true, nsfw);
                let (sentence, suffix) = value.rsplit_once('.').unwrap();
                assert!(sentence.split_whitespace().count() >= length as usize);
                assert_eq!(suffix.len(), 4);
                assert_eq!(sentence.split_whitespace().any(adult_word), nsfw);
            }
            for style in NameStyle::ALL {
                assert_eq!(
                    name(style.name(), nsfw).split_whitespace().any(adult_word),
                    nsfw
                );
            }
            assert_eq!(
                name("random", nsfw).split_whitespace().any(adult_word),
                nsfw
            );
        }
    }
}
