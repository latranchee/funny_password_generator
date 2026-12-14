use funny_password_generator::generator::WordConfig;
use funny_password_generator::names::{generate_name, generate_random_style, NameStyle};
use funny_password_generator::templates::Template;
use rand::{rngs::OsRng, Rng};
use wasm_bindgen::prelude::*;

/// Use the CLI's extensible sentence template. Some of the shorter, fixed
/// templates treat length as a hint and could produce only two random words.
#[wasm_bindgen]
pub fn password(minimum: u8, digits: bool) -> String {
    let mut rng = OsRng;
    let words = Template::Declarative.generate(
        &mut rng,
        minimum.clamp(6, 10) as usize,
        &WordConfig::default(),
    );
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
pub fn name(style: &str) -> String {
    match style.parse::<NameStyle>() {
        Ok(style) => generate_name(style, false),
        Err(_) => generate_random_style(false),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn web_sentences_respect_the_length_floor_and_suffix() {
        for length in [0, 6, 8, 10, 255] {
            for digits in [false, true] {
                let value = password(length, digits);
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
            assert!(!name(style.name()).is_empty());
        }
        assert!(!name("random").is_empty());
        assert!(name("bearer").contains(" of the "));
        assert!(name("versus").contains(" vs "));
    }
}
