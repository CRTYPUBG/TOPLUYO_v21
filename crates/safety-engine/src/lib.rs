//! Engelsiz Meydan icerik guvenligi motoru.
//!
//! Metni normalize eder ve moderatore yardimci olacak spam/tekrar sinyalleri
//! uretir. Karar mercii degildir; hicbir hesabi otomatik kapatmaz.
//!
//! Protokol: `docs/SAFETY-ENGINE.md` (JSON, surum 1).

use serde::{Deserialize, Serialize};
use unicode_normalization::UnicodeNormalization;

pub const PROTOCOL_VERSION: &str = "1";
pub const MAX_TEXT_CHARS: usize = 10_000;

#[derive(Debug, Clone, Deserialize)]
#[serde(default)]
pub struct AnalysisConfig {
    pub max_text_chars: usize,
    pub max_links: usize,
    pub max_mentions: usize,
    pub max_repeated_chars: usize,
    pub min_words_for_repeat: usize,
    pub unique_word_ratio: f32,
}

impl Default for AnalysisConfig {
    fn default() -> Self {
        Self {
            max_text_chars: MAX_TEXT_CHARS,
            max_links: 3,
            max_mentions: 8,
            max_repeated_chars: 12,
            min_words_for_repeat: 6,
            unique_word_ratio: 0.45,
        }
    }
}

#[derive(Debug, Clone, Serialize, PartialEq, Eq)]
pub struct Signal {
    pub code: String,
    pub score: u32,
    pub detail: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct AnalysisResult {
    pub version: String,
    /// 0-100 arasi yardimci risk puani (karar degil).
    pub score: u32,
    pub flags: Vec<String>,
    pub signals: Vec<Signal>,
    pub normalized_length: usize,
    pub link_count: usize,
    pub mention_count: usize,
}

#[derive(Debug, Clone, Deserialize)]
pub struct AnalysisRequest {
    #[serde(default = "default_version")]
    pub version: String,
    pub text: String,
    #[serde(default)]
    pub config: AnalysisConfig,
}

fn default_version() -> String {
    PROTOCOL_VERSION.to_string()
}

#[derive(Debug, Serialize)]
pub struct AnalysisResponse {
    pub version: String,
    pub ok: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub result: Option<AnalysisResult>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub error: Option<String>,
}

/// Kontrol ve yonlendirme karakterlerini, gorunmez bosluklari temizler,
/// NFKC normalize eder ve bosluklari tekilleştirir.
pub fn normalize_text(input: &str) -> String {
    let cleaned: String = input
        .chars()
        .filter(|c| !c.is_control() || matches!(*c, '\n' | '\t'))
        .filter(|c| {
            !matches!(
                *c,
                '\u{200B}'..='\u{200F}'
                    | '\u{202A}'..='\u{202E}'
                    | '\u{2060}'..='\u{206F}'
                    | '\u{FEFF}'
                    | '\u{00AD}'
            )
        })
        .collect();
    let normalized: String = cleaned.nfkc().collect();
    normalized.split_whitespace().collect::<Vec<_>>().join(" ")
}

fn max_char_run(text: &str) -> usize {
    let mut max = 0;
    let mut run = 0;
    let mut prev = None;
    for c in text.chars() {
        if Some(c) == prev {
            run += 1;
        } else {
            run = 1;
            prev = Some(c);
        }
        max = max.max(run);
    }
    max
}

fn is_link(word: &str) -> bool {
    let w = word.to_ascii_lowercase();
    w.starts_with("http://") || w.starts_with("https://") || w.starts_with("www.")
}

fn count_mentions(text: &str) -> usize {
    text.split_whitespace()
        .filter(|w| w.starts_with('@') && w.chars().count() > 1)
        .count()
}

fn analyze_normalized(normalized: &str, original: &str, config: &AnalysisConfig) -> AnalysisResult {
    let lower = normalized.to_lowercase();
    let words: Vec<&str> = lower.split_whitespace().collect();
    let link_count = words.iter().filter(|w| is_link(w)).count();
    let mention_count = count_mentions(normalized);
    let mut signals: Vec<Signal> = Vec::new();

    if link_count > config.max_links {
        let extra = link_count - config.max_links;
        signals.push(Signal {
            code: "link_spam".to_string(),
            score: (20 * extra).min(60) as u32,
            detail: format!("{link_count} baglanti (esik {})", config.max_links),
        });
    }

    if mention_count > config.max_mentions {
        let extra = mention_count - config.max_mentions;
        signals.push(Signal {
            code: "mention_spam".to_string(),
            score: (10 * extra).min(40) as u32,
            detail: format!("{mention_count} bahsetme (esik {})", config.max_mentions),
        });
    }

    let run = max_char_run(normalized);
    if run > config.max_repeated_chars {
        signals.push(Signal {
            code: "char_flood".to_string(),
            score: (run - config.max_repeated_chars).min(30) as u32,
            detail: format!("ayni karakter {run} kez tekrar (esik {})", config.max_repeated_chars),
        });
    }

    if words.len() >= config.min_words_for_repeat {
        let mut unique = std::collections::HashSet::new();
        for w in &words {
            unique.insert(*w);
        }
        let ratio = unique.len() as f32 / words.len() as f32;
        if ratio < config.unique_word_ratio {
            signals.push(Signal {
                code: "repeated_text".to_string(),
                score: (((config.unique_word_ratio - ratio) * 100.0) as u32).min(40),
                detail: format!("benzersiz kelime orani {ratio:.2} (esik {:.2})", config.unique_word_ratio),
            });
        }
    }

    if original.chars().any(|c| matches!(c, '\u{200B}'..='\u{200F}' | '\u{FEFF}')) {
        signals.push(Signal {
            code: "zero_width".to_string(),
            score: 10,
            detail: "gorunmez genisliksiz karakter iceriyor".to_string(),
        });
    }

    let letters: Vec<char> = normalized.chars().filter(|c| c.is_alphabetic()).collect();
    if letters.len() >= 12 {
        let upper = letters.iter().filter(|c| c.is_uppercase()).count();
        if upper * 100 / letters.len() > 70 {
            signals.push(Signal {
                code: "excessive_caps".to_string(),
                score: 10,
                detail: "metnin buyuk bolumu buyuk harf".to_string(),
            });
        }
    }

    let mut flags: Vec<String> = signals.iter().map(|s| s.code.clone()).collect();
    flags.sort();
    flags.dedup();

    let score = signals.iter().map(|s| s.score).sum::<u32>().min(100);

    AnalysisResult {
        version: PROTOCOL_VERSION.to_string(),
        score,
        flags,
        signals,
        normalized_length: normalized.chars().count(),
        link_count,
        mention_count,
    }
}

pub fn analyze(text: &str, config: &AnalysisConfig) -> Result<AnalysisResult, String> {
    let char_count = text.chars().count();
    if char_count > config.max_text_chars {
        return Err(format!("metin cok uzun: {char_count} > {}", config.max_text_chars));
    }
    let normalized = normalize_text(text);
    Ok(analyze_normalized(&normalized, text, config))
}

pub fn handle_request(request: AnalysisRequest) -> AnalysisResponse {
    if !request.version.is_empty() && request.version != PROTOCOL_VERSION {
        return AnalysisResponse {
            version: PROTOCOL_VERSION.to_string(),
            ok: false,
            result: None,
            error: Some(format!("desteklenmeyen protokol surumu: {}", request.version)),
        };
    }
    match analyze(&request.text, &request.config) {
        Ok(result) => AnalysisResponse {
            version: PROTOCOL_VERSION.to_string(),
            ok: true,
            result: Some(result),
            error: None,
        },
        Err(message) => AnalysisResponse {
            version: PROTOCOL_VERSION.to_string(),
            ok: false,
            result: None,
            error: Some(message),
        },
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normalizes_whitespace_and_invisible_chars() {
        let out = normalize_text("  Merhaba\u{200B}   Meydan\n\n!  ");
        assert_eq!(out, "Merhaba Meydan !");
    }

    #[test]
    fn clean_text_has_no_signals() {
        let result = analyze("Merhaba, bugun nasilsin?", &AnalysisConfig::default()).unwrap();
        assert_eq!(result.score, 0);
        assert!(result.flags.is_empty());
    }

    #[test]
    fn detects_link_spam() {
        let config = AnalysisConfig { max_links: 2, ..Default::default() };
        let text = "https://a.example https://b.example https://c.example https://d.example";
        let result = analyze(text, &config).unwrap();
        assert_eq!(result.link_count, 4);
        assert!(result.flags.contains(&"link_spam".to_string()));
        assert!(result.score > 0);
    }

    #[test]
    fn detects_repeated_text() {
        let text = "sa sa sa sa sa sa sa sa sa sa";
        let result = analyze(text, &AnalysisConfig::default()).unwrap();
        assert!(result.flags.contains(&"repeated_text".to_string()));
    }

    #[test]
    fn detects_char_flood() {
        let text = "aaaaaaaaaaaaaaaaaaaaaaaa";
        let result = analyze(text, &AnalysisConfig::default()).unwrap();
        assert!(result.flags.contains(&"char_flood".to_string()));
    }

    #[test]
    fn detects_mention_spam() {
        let config = AnalysisConfig { max_mentions: 2, ..Default::default() };
        let text = "@bir @iki @uc @dort";
        let result = analyze(text, &config).unwrap();
        assert!(result.flags.contains(&"mention_spam".to_string()));
    }

    #[test]
    fn rejects_oversized_text() {
        let config = AnalysisConfig { max_text_chars: 5, ..Default::default() };
        assert!(analyze("123456", &config).is_err());
    }

    #[test]
    fn request_json_roundtrip() {
        let json = r#"{"version":"1","text":"merhaba","config":{"max_links":1}}"#;
        let request: AnalysisRequest = serde_json::from_str(json).unwrap();
        assert_eq!(request.config.max_links, 1);
        let response = handle_request(request);
        assert!(response.ok);
        let encoded = serde_json::to_string(&response).unwrap();
        assert!(encoded.contains("\"ok\":true"));
        assert!(encoded.contains("\"version\":\"1\""));
    }

    #[test]
    fn unsupported_protocol_is_rejected() {
        let request = AnalysisRequest {
            version: "2".to_string(),
            text: "merhaba".to_string(),
            config: AnalysisConfig::default(),
        };
        let response = handle_request(request);
        assert!(!response.ok);
        assert!(response.error.unwrap().contains("surumu"));
    }

    #[test]
    fn invalid_request_json_fails() {
        assert!(serde_json::from_str::<AnalysisRequest>("{\"text\": 5}").is_err());
    }
}
