use std::collections::HashMap;

/// A token and its position.
#[derive(Debug, Clone)]
pub enum Token<'a> {
    Word(&'a str),
    Number(f64),
}

pub fn parse<'a>(input: &'a str) -> Result<Vec<Token<'a>>, String> {
    let mut out = Vec::new();
    for part in input.split_whitespace() {
        match part.parse::<f64>() {
            Ok(n) => out.push(Token::Number(n)),
            Err(_) if part.len() > 64 => return Err(format!("too long: {part}")),
            Err(_) => out.push(Token::Word(part)),
        }
    }
    Ok(out)
}
