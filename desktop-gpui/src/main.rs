// Engelsiz Meydan masaüstü kabuğu (GPUI 0.3, GPU ile çizilir; WebView2 yok).
// Not: HTML render edilemez; arayüz yerli Rust öğeleriyle yazılır.

use gpui::{
    div, prelude::*, px, rgb, size, App, Bounds, Context, Role, SharedString, TitlebarOptions,
    Window, WindowBounds, WindowOptions,
};
use gpui_platform::application;

// Tasarım belirteçleri (amber/mürekkep tema).
const AMBER: u32 = 0xF2B233;
const INK: u32 = 0x131210;
const SURFACE: u32 = 0x1C1A17;
const SURFACE_2: u32 = 0x262320;
const BORDER: u32 = 0x3A3630;
const TEXT: u32 = 0xF5F1E8;
const MUTED: u32 = 0xB8B0A1;

struct ServerItem {
    name: SharedString,
    desc: SharedString,
}

struct Meydan {
    servers: Vec<ServerItem>,
    selected: Option<usize>,
    joined: bool,
}

impl Meydan {
    fn new() -> Self {
        Self {
            servers: vec![
                ServerItem {
                    name: "Erişilebilirlik Topluluğu".into(),
                    desc: "Ekran okuyucu ve klavye dostu sohbet.".into(),
                },
                ServerItem {
                    name: "Oyun Meydanı".into(),
                    desc: "Birlikte oyun ve etkinlikler.".into(),
                },
                ServerItem {
                    name: "Kod ve Tasarım".into(),
                    desc: "Projeler, geri bildirim ve yardımlaşma.".into(),
                },
            ],
            selected: None,
            joined: false,
        }
    }
}

impl Render for Meydan {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        // Üst bar
        let header = div()
            .flex()
            .items_center()
            .gap_3()
            .px_5()
            .py_3()
            .bg(rgb(SURFACE))
            .border_b_1()
            .border_color(rgb(BORDER))
            .child(
                div()
                    .flex()
                    .items_center()
                    .gap_2()
                    .child(div().size_6().rounded_md().bg(rgb(AMBER)))
                    .child(
                        div()
                            .text_lg()
                            .text_color(rgb(TEXT))
                            .child("Engelsiz Meydan"),
                    ),
            )
            .child(div().flex_1())
            .child(
                div()
                    .id("join-btn")
                    .role(Role::Button)
                    .aria_label("Sunucuya katıl")
                    .tab_stop(true)
                    .cursor_pointer()
                    .px_4()
                    .py_2()
                    .rounded_md()
                    .bg(rgb(AMBER))
                    .text_color(rgb(INK))
                    .hover(|s| s.bg(rgb(0xE0A21E)))
                    .on_click(cx.listener(|this, _, _, cx| {
                        this.joined = true;
                        cx.notify();
                    }))
                    .child(if self.joined { "Katıldın ✓" } else { "Katıl" }),
            );

        // Sunucu kartları
        let mut cards = Vec::new();
        for (i, s) in self.servers.iter().enumerate() {
            let is_sel = self.selected == Some(i);
            cards.push(
                div()
                    .id(SharedString::from(format!("server-{i}")))
                    .role(Role::Button)
                    .aria_label(SharedString::from(format!("{}: {}", s.name, s.desc)))
                    .tab_stop(true)
                    .cursor_pointer()
                    .p_4()
                    .rounded_md()
                    .border_1()
                    .border_color(rgb(if is_sel { AMBER } else { BORDER }))
                    .bg(rgb(SURFACE))
                    .hover(|st| st.bg(rgb(SURFACE_2)))
                    .on_click(cx.listener(move |this, _, _, cx| {
                        this.selected = Some(i);
                        cx.notify();
                    }))
                    .child(div().text_lg().text_color(rgb(TEXT)).child(s.name.clone()))
                    .child(div().text_sm().text_color(rgb(MUTED)).child(s.desc.clone())),
            );
        }

        let selected_text = match self.selected {
            Some(i) => format!("Seçili sunucu: {}", self.servers[i].name),
            None => "Bir sunucu seçin.".to_string(),
        };

        // İçerik
        let content = div()
            .flex()
            .flex_col()
            .gap_4()
            .p_6()
            .flex_1()
            .child(
                div()
                    .text_xl()
                    .text_color(rgb(TEXT))
                    .child("Herkes için engelsiz bir meydan"),
            )
            .child(
                div()
                    .text_sm()
                    .text_color(rgb(MUTED))
                    .child("Sunucunu bul, topluluğa katıl. Klavyeyle tam kullanılabilir."),
            )
            .child(div().flex().flex_col().gap_3().children(cards))
            .child(
                div()
                    .text_sm()
                    .text_color(rgb(AMBER))
                    .child(selected_text),
            );

        // Alt kullanıcı barı
        let footer = div()
            .flex()
            .items_center()
            .gap_3()
            .px_5()
            .py_3()
            .bg(rgb(SURFACE))
            .border_t_1()
            .border_color(rgb(BORDER))
            .child(div().size_8().rounded_md().bg(rgb(SURFACE_2)))
            .child(
                div()
                    .flex()
                    .flex_col()
                    .child(div().text_sm().text_color(rgb(TEXT)).child("Misafir"))
                    .child(
                        div()
                            .text_sm()
                            .text_color(rgb(MUTED))
                            .child("@misafir"),
                    ),
            );

        div()
            .size_full()
            .flex()
            .flex_col()
            .bg(rgb(INK))
            .text_color(rgb(TEXT))
            .child(header)
            .child(content)
            .child(footer)
    }
}

fn main() {
    application().run(|cx: &mut App| {
        let bounds = Bounds::centered(None, size(px(1280.), px(800.)), cx);
        cx.open_window(
            WindowOptions {
                window_bounds: Some(WindowBounds::Windowed(bounds)),
                titlebar: Some(TitlebarOptions {
                    title: Some("Engelsiz Meydan".into()),
                    ..Default::default()
                }),
                ..Default::default()
            },
            |_, cx| cx.new(|_| Meydan::new()),
        )
        .detach_and_log_err(cx);
        cx.activate(true);
    });
}
