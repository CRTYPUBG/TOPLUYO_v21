package rendex
import "strings"
import "log"
var Rendex map[string]func(interface{}) string

func write(values ...interface{}) {
	originalFlags := log.Flags()
	log.SetFlags(0)
	log.Println(values...)
	log.SetFlags(originalFlags)
}

func init() {
	Rendex = map[string]func(interface{}) string{}

;// D:\crty-topluyo\sites\app.topluyo.com\frontend/rendex/!INDEX/index.go.html
Rendex["index"] = func(DATA interface{}) string{
var CODE strings.Builder

 PROPS := DATA.(map[string]string)


CODE.WriteString("<!DOCTYPE html>\n")
CODE.WriteString("<html lang=\""+ PROPS["AppLanguage"] +"\">\n")
CODE.WriteString("<head>\n")

CODE.WriteString("<meta charset=\"utf8\"/>\n")
CODE.WriteString("<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n")
CODE.WriteString("<meta name=\"color-scheme\" content=\"light dark\" />\n")
CODE.WriteString("<title>"+ PROPS["PageTitle"] +"</title>\n")
CODE.WriteString("<meta name=\"description\" content=\""+ PROPS["PageDescription"] +"\"></meta>\n")
CODE.WriteString("<meta name=\"keywords\" content=\"engelsiz meydan, engelsizmeydan, topluyo, kanal, sohbet odaları, topluluk, grup\"></meta>\n")

CODE.WriteString("<!-- Engelsiz Meydan ikonlari -->\n")
CODE.WriteString("<link rel=\"icon\" href=\"/icons/favicon.ico\" sizes=\"48x48\">\n")
CODE.WriteString("<link rel=\"icon\" href=\"/icons/favicon.svg\" type=\"image/svg+xml\">\n")
CODE.WriteString("<link rel=\"icon\" href=\"/icons/favicon-32.png\" type=\"image/png\" sizes=\"32x32\">\n")
CODE.WriteString("<link rel=\"icon\" href=\"/icons/favicon-16.png\" type=\"image/png\" sizes=\"16x16\">\n")
CODE.WriteString("<link rel=\"apple-touch-icon\" href=\"/icons/apple-touch-icon.png\">\n")
CODE.WriteString("<link rel=\"mask-icon\" href=\"/icons/safari-pinned-tab.svg\" color=\"#F3B335\">\n")
CODE.WriteString("<link rel=\"manifest\" href=\"/icons/site.webmanifest\">\n")
CODE.WriteString("<meta name=\"msapplication-config\" content=\"/icons/browserconfig.xml\">\n")
CODE.WriteString("<meta name=\"theme-color\" content=\"#131210\">\n")
CODE.WriteString("<meta property=\"og:image\" content=\"/icons/og-image.png\">\n")
CODE.WriteString("<meta property=\"og:image:width\" content=\"1200\">\n")
CODE.WriteString("<meta property=\"og:image:height\" content=\"630\">\n")
CODE.WriteString("<meta name=\"twitter:card\" content=\"summary_large_image\">\n")
CODE.WriteString("<meta name=\"twitter:image\" content=\"/icons/og-image.png\">\n")
CODE.WriteString("<link rel=\"stylesheet\" href=\"/icons/ui/icons.css\">\n")

CODE.WriteString("<script> const API_END_POINT = "+ PROPS["API_END_POINT"] +"</script>\n")
CODE.WriteString("<script> const CDN_END_POINT = "+ PROPS["CDN_END_POINT"] +"</script>\n")
CODE.WriteString("<script> const ACCESS_END_POINT = "+ PROPS["ACCESS_END_POINT"] +"</script>\n")
CODE.WriteString("<script> const SIGNAL = "+ PROPS["SIGNAL_SOCKET_END_POINT"] +"</script>\n")
CODE.WriteString("<script> const Components = {} </script>\n")
CODE.WriteString("<script> const SW_VERSION = \""+ PROPS["SW_VERSION"] +"\" </script>\n")
CODE.WriteString("<script> const DIRECT_SOCKET_END_POINT = "+ PROPS["DIRECT_SOCKET_END_POINT"] +" </script>\n")
CODE.WriteString("<script> const ONLINE_SOCKET_END_POINT = "+ PROPS["ONLINE_SOCKET_END_POINT"] +" </script>\n")
CODE.WriteString("<!-- <script> const ONLINES_SOCKET_END_POINT = "+ PROPS["ONLINES_SOCKET_END_POINT"] +" </script> -->\n")
CODE.WriteString("<script> const UPLOAD_END_POINT = "+ PROPS["UPLOAD_END_POINT"] +" </script>\n")
CODE.WriteString("<script> const SIGNAL_SOCKET_END_POINT = "+ PROPS["SIGNAL_SOCKET_END_POINT"] +" </script>\n")
CODE.WriteString("<script> const MEET_END_POINT = "+ PROPS["MEET_END_POINT"] +" </script>\n")

CODE.WriteString("<script src=\"/_documenter-"+ PROPS["VERSION"] +".js?disable-html=true\"></script>\n")
CODE.WriteString("<script src=\"/_views-"+ PROPS["VERSION"] +".js\"></script>\n")
CODE.WriteString("<script src=\"/_scripts-"+ PROPS["VERSION"] +".js\"></script>\n")
CODE.WriteString("<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n")
CODE.WriteString("<link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n")
CODE.WriteString("<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200..1000;1,200..1000&family=Space+Grotesk:wght@400;500;600;700&display=swap\">\n")
CODE.WriteString("<link rel=\"stylesheet\" href=\"/_styles-"+ PROPS["VERSION"] +".css\">\n")
CODE.WriteString("<script async src=\"https://app.dynamic.crty-dev.com/js/dynamic.js\" data-site=\"site_879462405c3a4f08\" data-endpoint=\"https://app.dynamic.crty-dev.com/api/collect\"></script>\n")
CODE.WriteString("<!--  <script src=\"https://app.kodluyo.com/1d791c42d8af96d5b5428453a186c2cf/onlines/\"></script> -->\n")
CODE.WriteString("<!-- PWA -->\n")
CODE.WriteString("<meta name=\"apple-mobile-web-app-status-bar\"content=\"white\">\n")
CODE.WriteString("<!-- <link rel=\"manifest\" href=\"/manifest.json\"> -->\n")

CODE.WriteString("<style>\n")
CODE.WriteString("body{\n")
CODE.WriteString("font-family: var(--font-body, \"Nunito\", sans-serif);\n")
CODE.WriteString("font-optical-sizing: auto;\n")
CODE.WriteString("}\n")
CODE.WriteString("</style>\n")




CODE.WriteString("<!--- CHECK HERE --->\n")
CODE.WriteString("<style>\n")
CODE.WriteString("@media (max-width: 600px) {\n")
CODE.WriteString("* {\n")
CODE.WriteString("cursor: default !important;\n")
CODE.WriteString("}\n")
CODE.WriteString("}\n")

CODE.WriteString("dropdown[list]{\n")
CODE.WriteString("height:auto;\n")
CODE.WriteString("padding:0;\n")
CODE.WriteString("background: var(--hover);\n")
CODE.WriteString("box-shadow: inset 0px 0px 0px 2px var(--hover);\n")
CODE.WriteString("opacity:1;\n")
CODE.WriteString("}\n")
CODE.WriteString("dropdown[list] .dropdown-value{\n")
CODE.WriteString("display:none;\n")
CODE.WriteString("}\n")
CODE.WriteString("dropdown[list] .dropdown-list{\n")
CODE.WriteString("border:2px solid transparent;\n")
CODE.WriteString("display: block;\n")
CODE.WriteString("position: static;\n")
CODE.WriteString("width:100%;\n")
CODE.WriteString("box-shadow:unset;\n")
CODE.WriteString("border-radius:2px;\n")
CODE.WriteString("background: transparent;\n")
CODE.WriteString("}\n")
CODE.WriteString("dropdown[list]:after{\n")
CODE.WriteString("display:none;\n")
CODE.WriteString("}\n")
CODE.WriteString("dropdown[list] .dropdown-list div{\n")
CODE.WriteString("cursor:pointer;\n")
CODE.WriteString("}\n")
CODE.WriteString("dropdown[list] .dropdown-list div [type=checkbox]{ margin-right:0.5em!important; }\n")
CODE.WriteString("dropdown[name][multiple][list] .dropdown-list>div{ background:transparent;color:inherit;}\n")
CODE.WriteString("dropdown[name][multiple][list] .dropdown-list>div:hover{background:var(--hover);}\n")
CODE.WriteString("dropdown[name][multiple][list] .dropdown-list>div:hover input[type=checkbox]:before,\n")
CODE.WriteString("dropdown[name][multiple][list] .dropdown-list>div:hover input[type=checkbox]:after,\n")
CODE.WriteString("dropdown[name][multiple][list] .dropdown-list>div input[type=checkbox]:before,\n")
CODE.WriteString("dropdown[name][multiple][list] .dropdown-list>div input[type=checkbox]:after{\n")
CODE.WriteString("color:var(--accent-text)!important;\n")
CODE.WriteString("border-color:var(--accent-text)!important;\n")
CODE.WriteString("}\n")
CODE.WriteString("</style>\n")


CODE.WriteString("</head>\n")
CODE.WriteString("<body\n")
CODE.WriteString("debug=\"disabled\"\n")
CODE.WriteString("spellcheck=\"false\"\n")
CODE.WriteString("class=\"allow-animation theme-dark disable-error opening\"\n")
CODE.WriteString("onload='\n")
CODE.WriteString("if (typeof Theme !== \"undefined\") Theme.apply(Theme.get());\n")
CODE.WriteString("document.body.classList.remove(\"theme-dark\");\n")
CODE.WriteString("document.body.classList.remove(\"theme-light\");\n")
CODE.WriteString("document.body.classList.remove(\"theme-contrast\");\n")
CODE.WriteString("if ((localStorage._theme || \"theme-dark\") == \"theme-contrast\") document.body.classList.add(\"theme-contrast\");\n")
CODE.WriteString("setTimeout(()=>document.body.classList.remove(\"opening\"),220);\n")
CODE.WriteString("'\n")
CODE.WriteString(">\n")

CODE.WriteString("<a class=\"skip-link\" href=\"#main\">Ana içeriğe geç</a>\n")






CODE.WriteString("<header body-class=\"show-menu theme-dark tab-system disable-error\">\n")

CODE.WriteString("<button type=\"button\" id=\"button-menu\" icon-button down aria-label=\"Menü\" aria-expanded=\"false\" aria-controls=\"left-menu\" onclick=\"setTimeout(e=>AttachElement.update(),250);App.Header.ToggleDrawer(this,'left')\" desktop-style=\"x-display:none\">\n")
CODE.WriteString("<svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-menu\"/></svg>\n")
CODE.WriteString("</button>\n")


CODE.WriteString("<button type=\"button\" down flex-cx gap style=\"background:transparent;color:inherit;\" onclick=\"Components.Book.show(this,ContextMenu.GroupProfile)\" aria-haspopup=\"menu\" aria-expanded=\"false\">\n")
CODE.WriteString("<div favicon style=\"font-size:2.5em;\">\n")
CODE.WriteString("<img $src=\"#header.image\" alt=\"Engelsiz Meydan logo\" src=\"/_logo.svg\">\n")
CODE.WriteString("</div>\n")
CODE.WriteString("<div style=\"margin:0;font-size:1em;\" hide-on-mobile $html=\"#header.name\">Engelsiz Meydan</div>\n")
CODE.WriteString("</button>\n")




CODE.WriteString("<div down --tooltip-bottom=\"Lang('invite')\">\n")
CODE.WriteString("<button type=\"button\" icon-button down share-link aria-label=\"Paylaş\">\n")
CODE.WriteString("<svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-share-2\"/></svg>\n")
CODE.WriteString("</button>\n")
CODE.WriteString("</div>\n")


CODE.WriteString("<div mobile-tablet-style=\"display:none;\" id=\"channel-code-input-parent\" style=\"position: relative;display:none;\">\n")
CODE.WriteString("<style>\n")
CODE.WriteString("#channel-code-input-parent:before{\n")
CODE.WriteString("content: \"#\";\n")
CODE.WriteString("position: absolute;\n")
CODE.WriteString("left: .5em;\n")
CODE.WriteString("top: .25em;\n")
CODE.WriteString("opacity: .8;\n")
CODE.WriteString("}\n")
CODE.WriteString("</style>\n")
CODE.WriteString("<input id=\"channel-code-input\" aria-label=\"Kanal kodu\" style=\"font-size: .8em;max-width: 76px;box-shadow: none;padding-left: 1.65em;\" placeholder=\"*****\" onkeydown=\"if(event.key === 'Enter'){\n")
CODE.WriteString("Route.api({api:'/!api/channel/show/info',data:{channel_id:parseInt(this.value)} }).then(e=&gt;App.Channel.Show(e.data))\n")
CODE.WriteString("}\">\n")
CODE.WriteString("</div>\n")

CODE.WriteString("<div flex-cx gap style=\"overflow:hidden;display:none;\">\n")
CODE.WriteString("<a down $data-source=\"group.instagram\" aria-label=\"Instagram\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://engelsizforum.com/\"><svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-brand-instagram\"/></svg></a>\n")
CODE.WriteString("<a down $data-source=\"group.youtube\" aria-label=\"YouTube\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://engelsizforum.com/\"><svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-brand-youtube\"/></svg></a>\n")
CODE.WriteString("<a down $data-source=\"group.x\" aria-label=\"X\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://engelsizforum.com/\"><svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-brand-x\"/></svg></a>\n")
CODE.WriteString("<a down $data-source=\"group.kick\" aria-label=\"Kick\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://engelsizforum.com/\"><svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-brand-kick\"/></svg></a>\n")
CODE.WriteString("<a down $data-source=\"group.twitch\" aria-label=\"Twitch\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://engelsizforum.com/\"><svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-brand-twitch\"/></svg></a>\n")
CODE.WriteString("<a down $data-source=\"group.linkedin\" aria-label=\"LinkedIn\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://engelsizforum.com/\"><svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-brand-linkedin\"/></svg></a>\n")
CODE.WriteString("<a down $data-source=\"group.tiktok\" aria-label=\"TikTok\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://engelsizforum.com/\"><svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-brand-tiktok\"/></svg></a>\n")
CODE.WriteString("<a down $data-source=\"group.steam\" style=\"display:none\" aria-label=\"Steam\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" rel=\"noopener noreferrer\" href=\"/\"><svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-brand-steam\"/></svg></a>\n")
CODE.WriteString("<a down $data-source=\"group.github\" style=\"display:none\" aria-label=\"GitHub\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" rel=\"noopener noreferrer\" href=\"/\"><svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-brand-github\"/></svg></a>\n")
CODE.WriteString("</div>\n")




CODE.WriteString("<div class=\"space\" style=\"height:100%;\" id=\"window-drag\"></div>\n")
CODE.WriteString("<style>\n")
CODE.WriteString(".electron-app #window-drag{\n")
CODE.WriteString("-webkit-app-region: drag;\n")
CODE.WriteString("-webkit-user-select: none;\n")
CODE.WriteString("cursor: move!important;\n")
CODE.WriteString("}\n")
CODE.WriteString("[electron-app-button]{display:none;}\n")
CODE.WriteString(".electron-app [electron-app-button]{\n")
CODE.WriteString("display:flex;\n")
CODE.WriteString("}\n")
CODE.WriteString("body:not(.electron-app) [show-on-electron]{display:none;}\n")
CODE.WriteString("</style>\n")



CODE.WriteString("<div id=\"notification-info\">\n")

CODE.WriteString("</div>\n")


CODE.WriteString("<button type=\"button\" id=\"header-join-button\" down button event=\"group/join\" aria-haspopup=\"menu\" aria-expanded=\"false\" aria-controls=\"servers-panel\"\n")
CODE.WriteString("hide-permission-is-member-1\n")
CODE.WriteString("hide-page-user\n")
CODE.WriteString("hide-page-main-and-user-1\n")
CODE.WriteString("hide-page-static-and-user-0\n")
CODE.WriteString("$on=\"user\" $call=\"App.Header.update()\"\n")
CODE.WriteString("$on0=\"#logined\" $call0=\"App.Header.update()\"\n")
CODE.WriteString("$on1=\"group\" $call1=\"App.Header.update()\"\n")
CODE.WriteString("></button>\n")
CODE.WriteString("<style> #header-join-button:empty{ display:none; } </style>\n")

CODE.WriteString("<!-- Katil: sunucular paneli (populer 3 sunucu + arama) -->\n")
CODE.WriteString("<div id=\"servers-panel\" class=\"context-menu\" role=\"menu\" aria-label=\"Topluluklar\" style=\"display:none;min-width:17em;max-width:min(21em, calc(100vw - 2em));background:var(--surface-1);backdrop-filter:none;-webkit-backdrop-filter:none;\">\n")
CODE.WriteString("<div flex-y gap padding>\n")
CODE.WriteString("<div style=\"position:relative;\">\n")
CODE.WriteString("<svg class=\"em-icon\" aria-hidden=\"true\" style=\"position:absolute;left:8px;top:50%;transform:translateY(-50%);opacity:.6;pointer-events:none;\"><use href=\"/icons/ui/sprite.svg#i-search\"/></svg>\n")
CODE.WriteString("<input server-search-input type=\"search\" aria-label=\"Topluluk ara\" placeholder=\"Topluluk ara...\"\n")
CODE.WriteString("oninput=\"Components.ServersPanel.Search(this.value)\"\n")
CODE.WriteString("style=\"margin:0;padding-left:2.2em;background:var(--surface-2);border:1px solid var(--border);color:inherit;\">\n")
CODE.WriteString("</div>\n")
CODE.WriteString("<div server-search-results flex-y aria-live=\"polite\"></div>\n")
CODE.WriteString("<div class=\"context-menu-separator\"></div>\n")
CODE.WriteString("<div id=\"servers-auth-area\" flex-y></div>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("<style>\n")
CODE.WriteString("#servers-panel{ margin:0; }\n")

CODE.WriteString("/* Kabuk disindaki semantik header/footer'lar normal akista kalsin\n")
CODE.WriteString("(kabuk kurallari header/footer ETIKETLERINI hedefliyor) */\n")
CODE.WriteString("body > div header, body > div footer,\n")
CODE.WriteString("body > section header, body > section footer{\n")
CODE.WriteString("position: static !important;\n")
CODE.WriteString("height: auto !important;\n")
CODE.WriteString("left: auto; right: auto; top: auto; bottom: auto;\n")
CODE.WriteString("z-index: auto !important;\n")
CODE.WriteString("}\n")

CODE.WriteString("/* ---- Ana icerige gec (klavye) ---- */\n")
CODE.WriteString(".skip-link{\n")
CODE.WriteString("position:fixed; left:8px; top:-4em; z-index:var(--z-skip, 110);\n")
CODE.WriteString("padding:.6em 1em; border-radius:var(--radius-sm);\n")
CODE.WriteString("min-height:var(--target-min);\n")
CODE.WriteString("display:inline-flex; align-items:center;\n")
CODE.WriteString("background:var(--brand); color:var(--brand-contrast);\n")
CODE.WriteString("font-weight:700; text-decoration:none;\n")
CODE.WriteString("transition:top var(--dur-state) var(--ease);\n")
CODE.WriteString("}\n")
CODE.WriteString(".skip-link:focus{ top:8px; }\n")

CODE.WriteString("/* ---- DM (ana mesaj) giris butonu ---- */\n")
CODE.WriteString(".main .groups .rail-message{ cursor:pointer; }\n")
CODE.WriteString(".main .groups .rail-message:focus-visible{ outline:2px solid var(--focus-ring); outline-offset:2px; }\n")
CODE.WriteString("body:has([message-home]) .main .groups .rail-message{\n")
CODE.WriteString("box-shadow: inset 0 0 0 2px var(--accent-text);\n")
CODE.WriteString("background: var(--brand-soft);\n")
CODE.WriteString("}\n")
CODE.WriteString("/* DM acikken uye paneli dugmesi alt dock'ta (sag alttaki ikonlarin solunda) */\n")
CODE.WriteString("#footer-button-members{ display:none; }\n")
CODE.WriteString("body:has([message-home]) #footer-button-members{ display:inline-flex; }\n")
CODE.WriteString("body:has([message-home]) #button-members{ display:none !important; }\n")

CODE.WriteString("/* Footer: orta fazlalik kaldirilsin - profil solda, ikonlar sagda */\n")
CODE.WriteString("footer .widgets{ flex: 0 1 auto !important; margin-left: auto; }\n")
CODE.WriteString("footer{ padding: 0 8px; }\n")
CODE.WriteString("/* Yan menuler footer'in altina tasmasin */\n")
CODE.WriteString(".main .left-menu,\n")
CODE.WriteString(".main .right-menu{ max-height: 100%; overflow: hidden; }\n")

CODE.WriteString("/* Kaydirma cubuklari gizli, kaydirma (tekerlek/dokunma/klavye) aktif */\n")
CODE.WriteString(".main .content, .main .content *,\n")
CODE.WriteString(".main .left-menu, .main .left-menu *,\n")
CODE.WriteString(".main .right-menu, .main .right-menu *{\n")
CODE.WriteString("scrollbar-width: none;\n")
CODE.WriteString("-ms-overflow-style: none;\n")
CODE.WriteString("scrollbar-gutter: auto;\n")
CODE.WriteString("}\n")
CODE.WriteString(".main .content::-webkit-scrollbar, .main .content *::-webkit-scrollbar,\n")
CODE.WriteString(".main .left-menu::-webkit-scrollbar, .main .left-menu *::-webkit-scrollbar,\n")
CODE.WriteString(".main .right-menu::-webkit-scrollbar, .main .right-menu *::-webkit-scrollbar{\n")
CODE.WriteString("display: none;\n")
CODE.WriteString("width: 0;\n")
CODE.WriteString("height: 0;\n")
CODE.WriteString("}\n")
CODE.WriteString("#servers-panel .context-menu-item{\n")
CODE.WriteString("align-items:center; gap:.6em; min-height:2.2em; color:inherit; text-decoration:none;\n")
CODE.WriteString("}\n")
CODE.WriteString("#servers-panel .context-menu-item:focus-visible{\n")
CODE.WriteString("outline:2px solid var(--focus-ring); outline-offset:-2px;\n")
CODE.WriteString("}\n")
CODE.WriteString("#servers-panel [server-search-results] a{ color:inherit; text-decoration:none; }\n")
CODE.WriteString("#servers-panel [server-search-results] a:focus-visible{\n")
CODE.WriteString("outline:2px solid var(--focus-ring); outline-offset:-2px;\n")
CODE.WriteString("}\n")

CODE.WriteString("/* ---- Footer: tek parca cubuk ---- */\n")
CODE.WriteString("#user-profile-dock{ position:static; height:100%; max-width:none; margin:0; padding:0 8px; display:flex; align-items:center; z-index:2; }\n")
CODE.WriteString("#user-profile-dock #user-profile{ height:var(--target-min); padding:0 8px; border-radius: var(--radius-sm); overflow:hidden; cursor:pointer; }\n")
CODE.WriteString("#user-profile-dock #user-profile:hover{ background: var(--hover); }\n")
CODE.WriteString("#user-profile-dock #user-profile:focus-visible{ outline:2px solid var(--focus-ring); outline-offset:2px; }\n")
CODE.WriteString("#user-profile-dock #user-profile favicon{ width:32px; height:32px; min-width:32px; }\n")
CODE.WriteString("#user-profile-dock #user-profile favicon img{ width:100%; height:100%; object-fit:cover; }\n")
CODE.WriteString("#footer-actions{ display:flex; align-items:center; gap:4px; margin-left:auto; height:100%; padding:0; background:transparent; border:0; }\n")
CODE.WriteString("#footer-actions .widgets{ flex:0 1 auto !important; height:auto !important; }\n")

CODE.WriteString("/* 320-360px: 44px hedefler korunurken yatay tasmayi onle */\n")
CODE.WriteString("@media (max-width:360px){\n")
CODE.WriteString("footer{ padding:0 4px; }\n")
CODE.WriteString("#user-profile-dock{ padding:0 2px; min-width:0; overflow:hidden; }\n")
CODE.WriteString("#user-profile-dock #user-profile{ padding:0 4px; min-width:0; }\n")
CODE.WriteString("#footer-actions{ gap:0; }\n")
CODE.WriteString("}\n")
CODE.WriteString("</style>\n")


CODE.WriteString("<button type=\"button\" id=\"button-members\" icon-button aria-label=\"Üyeler\" aria-expanded=\"false\" aria-controls=\"right-menu\" onclick=\"setTimeout(e=>AttachElement.update(),250);App.Header.ToggleDrawer(this,'right')\" desktop-style=\"x-display:none\">\n")
CODE.WriteString("<svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-users\"/></svg>\n")
CODE.WriteString("</button>\n")

CODE.WriteString("<div down electron-app-button icon-button onclick=\"location.reload()\">\n")
CODE.WriteString("<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24px\" viewBox=\"0 -960 960 960\" width=\"24px\" fill=\"currentColor\"><path d=\"M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z\"/></svg>\n")
CODE.WriteString("</div>\n")

CODE.WriteString("<div down electron-app-button icon-button onclick=\"(()=>{\n")
CODE.WriteString("if (typeof minimizeWindow === 'function') minimizeWindow();\n")
CODE.WriteString("if (window.electronAPI && typeof window.electronAPI.minimizeWindow === 'function') window.electronAPI.minimizeWindow();\n")
CODE.WriteString("})()\">\n")
CODE.WriteString("<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24px\" viewBox=\"0 -960 960 960\" width=\"24px\" fill=\"currentColor\"><path d=\"M240-120v-80h480v80H240Z\"/></svg>\n")
CODE.WriteString("</div>\n")


CODE.WriteString("<div down electron-app-button icon-button onclick=\"(()=>{\n")
CODE.WriteString("if (typeof maximizeWindow === 'function') maximizeWindow();\n")
CODE.WriteString("if (window.electronAPI && typeof window.electronAPI.maximizeWindow === 'function') window.electronAPI.maximizeWindow();\n")
CODE.WriteString("})()\">\n")
CODE.WriteString("<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24px\" viewBox=\"0 -960 960 960\" width=\"24px\" fill=\"currentColor\"><path d=\"M120-120v-200h80v120h120v80H120Zm520 0v-80h120v-120h80v200H640ZM120-640v-200h200v80H200v120h-80Zm640 0v-120H640v-80h200v200h-80Z\"/></svg>\n")
CODE.WriteString("</div>\n")


CODE.WriteString("<div down electron-app-button icon-button      onclick=\"(()=>{\n")
CODE.WriteString("if (typeof closeWindow === 'function') closeWindow();\n")
CODE.WriteString("if (window.electronAPI && typeof window.electronAPI.closeWindow === 'function') window.electronAPI.closeWindow();\n")
CODE.WriteString("})()\">\n")
CODE.WriteString("<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24px\" viewBox=\"0 -960 960 960\" width=\"24px\" fill=\"currentColor\"><path d=\"m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z\"/></svg>\n")
CODE.WriteString("</div>\n")



CODE.WriteString("</header>\n")
CODE.WriteString("<div class=\"top-area\" flex-x center></div>\n")




CODE.WriteString("<footer flex-cx center gap>\n")

CODE.WriteString("<!-- Kullanıcı paneli: Discord'daki gibi sol altta -->\n")
CODE.WriteString("<div id=\"user-profile-dock\" $on=\"#logined\" $call=\"this.style.display=$Data['#logined']?null:'none'\">\n")
CODE.WriteString("<div down $on=\"#logined\" $call=\"this.style.display=$Data['#logined']?null:'none'\" onclick=\"App.Menu.ShowOwnProfile(this)\" id=\"user-profile\" aria-haspopup=\"menu\" aria-expanded=\"false\" flex-x center gap>\n")
CODE.WriteString("<div favicon style=\"font-size:2em;\">\n")
CODE.WriteString("<img $on=\"user.image\" $call=\"this.src = Components.DefaultAvatar($Base.get('user.id'), $Base.get('user.image'))\" src=\"/_logo.svg\" alt=\"\"/>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("<div flex-y mobile-style=\"display:none;\" style=\"min-width:0;line-height:1.15;text-align:left;\">\n")
CODE.WriteString("<div style=\"font-size:.85em;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;\" $html=\"user.name\">•••</div>\n")
CODE.WriteString("<div style=\"font-size:.7em;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;\">@<b $html=\"user.nick\">•••</b></div>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("</div>\n")

CODE.WriteString("<div id=\"footer-actions\" flex-x center gap>\n")

CODE.WriteString("<div enable-on-debug icon-button onclick=\"\n")
CODE.WriteString("Components.Modal({\n")
CODE.WriteString("text:'<button onclick=Components.Icons()>Components.Icons()</button><pre padding style=cursor:text;user-select:text; >'+Route.messages+'</pre>'\n")
CODE.WriteString("})\n")
CODE.WriteString("\">\n")
CODE.WriteString("<div aria-hidden=\"true\"><svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-info\"/></svg></div>\n")
CODE.WriteString("</div>\n")

CODE.WriteString("<div enable-on-debug icon-button onclick=\"\n")
CODE.WriteString("Components.Modal({\n")
CODE.WriteString("text:$Rendex['Api'](),\n")
CODE.WriteString("button:false\n")
CODE.WriteString("})\n")
CODE.WriteString("\">\n")
CODE.WriteString("<svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-circle-help\"/></svg>\n")
CODE.WriteString("</div>\n")

CODE.WriteString("<div enable-on-debug icon-button onclick=\"\n")
CODE.WriteString("Components.Modal({\n")
CODE.WriteString("text:$Rendex['Base'](),\n")
CODE.WriteString("button:false\n")
CODE.WriteString("})\n")
CODE.WriteString("\">\n")
CODE.WriteString("<svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-circle-help\"/></svg>\n")
CODE.WriteString("</div>\n")


CODE.WriteString("<space class=\"widgets\" flex-x center style=\"height:100%\"></space>\n")


CODE.WriteString("<button type=\"button\" icon-button id=\"footer-button-members\" aria-label=\"Üyeler\" aria-expanded=\"false\" aria-controls=\"right-menu\" onclick=\"setTimeout(e=>AttachElement.update(),250);App.Header.ToggleDrawer(this,'right')\">\n")
CODE.WriteString("<svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-users\"/></svg>\n")
CODE.WriteString("</button>\n")

CODE.WriteString("<button type=\"button\" icon-button button-language-selector aria-label=\"Dil\">\n")
CODE.WriteString("<svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-globe\"/></svg>\n")
CODE.WriteString("</button>\n")

CODE.WriteString("<button type=\"button\" icon-button id=\"button-widget\" aria-label=\"Widgetlar\" aria-haspopup=\"menu\" aria-expanded=\"false\" aria-controls=\"widget-add-menu\">\n")
CODE.WriteString("<svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-plus\"/></svg>\n")
CODE.WriteString("<div badge=\"widget\"></div>\n")
CODE.WriteString("</button>\n")


CODE.WriteString("<button type=\"button\" icon-button id=\"button-search\" aria-label=\"Ara\" aria-haspopup=\"dialog\" aria-expanded=\"false\">\n")
CODE.WriteString("<svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-search\"/></svg>\n")
CODE.WriteString("</button>\n")



CODE.WriteString("<button type=\"button\" icon-button id=\"button-notification\" aria-label=\"Bildirimler\" aria-haspopup=\"dialog\" aria-expanded=\"false\">\n")
CODE.WriteString("<svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-bell\"/></svg>\n")
CODE.WriteString("<div badge=\"notifications\"></div>\n")
CODE.WriteString("</button>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("</footer>\n")



CODE.WriteString("<div class=\"main\" flex-x>\n")
CODE.WriteString("<div class=\"groups\">\n")
CODE.WriteString("<!-- Anasayfa -->\n")
CODE.WriteString("<a down over class=\"group\" href=\"/\" aria-label=\"Ana sayfa\" data-lang-aria-label=\"home\"><svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-house\"/></svg></a>\n")
CODE.WriteString("<!-- Mesajlar (DM) -->\n")
CODE.WriteString("<div down over class=\"group rail-message\" id=\"button-message\" role=\"button\" tabindex=\"0\" title=\"Mesajlar (DM)\" aria-label=\"Mesajlar (DM)\">\n")
CODE.WriteString("<svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-mail\"/></svg>\n")
CODE.WriteString("<div badge=\"messages\"></div>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("<div class=\"groups-separator\"></div>\n")
CODE.WriteString("<!-- Market -->\n")
CODE.WriteString("<a down over class=\"group\" href=\"/-"+ PROPS["AppLanguage"] +"/~market/\" data-lang-href=\"~market/\" aria-label=\"Market\" data-lang-aria-label=\"market\"><svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-store\"/></svg></a>\n")
CODE.WriteString("<!-- Sunucu Oluştur -->\n")
CODE.WriteString("<div down over class=\"group\" event=\"group/new\" aria-label=\"Topluluk oluştur\"><svg class=\"em-icon\" aria-hidden=\"true\"><use href=\"/icons/ui/sprite.svg#i-plus\"/></svg></div>\n")
CODE.WriteString("<!-- Sunucular -->\n")
CODE.WriteString("<div class=\"group-list\" $set=\"mygroups\" $rendex=\"MyGroupsList\"></div>\n")
CODE.WriteString("</div>\n")


CODE.WriteString("<div class=\"left-menu\" id=\"left-menu\" tabindex=\"-1\" aria-label=\"Sol menü\"></div>\n")

CODE.WriteString("<main id=\"main\" tabindex=\"-1\" class=\"content\" space>"+ PROPS["Content"] +"</main>\n")

CODE.WriteString("<div class=\"right-menu\" id=\"right-menu\" tabindex=\"-1\" aria-label=\"Sağ menü\" flex-y></div>\n")

CODE.WriteString("</div>\n")

CODE.WriteString("</body>\n")
CODE.WriteString("</html>\n")
 return CODE.String()};}