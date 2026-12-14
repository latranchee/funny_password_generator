use clap::Parser;
use colored::Colorize;
use funny_password_generator::names::{
    generate_name, generate_random_style, to_snake_case, NameStyle,
};
use std::str::FromStr;

#[derive(Parser)]
#[command(name = "mkname")]
#[command(about = "Generate memorable character names using funny word combinations")]
struct Args {
    /// Number of names to generate
    #[arg(default_value = "1")]
    count: usize,

    /// Name style (classic, title, epithet, action, versus, bearer)
    #[arg(short = 's', long)]
    style: Option<String>,

    /// List all available styles
    #[arg(long)]
    list_styles: bool,

    /// Use only safe-for-work words (NSFW is enabled by default)
    #[arg(long)]
    sfw: bool,
}

fn main() {
    let args = Args::parse();

    // Handle --list-styles
    if args.list_styles {
        println!("Available name styles:\n");
        for style in NameStyle::ALL {
            println!(
                "  {:<10} {} ",
                style.name().cyan(),
                style.description().dimmed()
            );
            println!(
                "            {}",
                format!("e.g., \"{}\"", style.example()).yellow()
            );
            println!();
        }
        return;
    }

    // Parse style if specified
    let style: Option<NameStyle> = if let Some(ref name) = args.style {
        match NameStyle::from_str(name) {
            Ok(s) => Some(s),
            Err(e) => {
                eprintln!("Error: {}", e);
                std::process::exit(1);
            }
        }
    } else {
        None
    };

    // NSFW is default, --sfw disables it
    let nsfw = !args.sfw;

    // Generate names
    for _ in 0..args.count {
        let name = match style {
            Some(s) => generate_name(s, nsfw),
            None => generate_random_style(nsfw),
        };
        println!("{}", to_snake_case(&name).cyan().bold());
    }
}
