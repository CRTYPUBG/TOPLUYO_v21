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

;// /web/sites/app.topluyo.com/frontend/rendex/!INDEX/index.go.html
Rendex["index"] = func(DATA interface{}) string{
var CODE strings.Builder

 PROPS := DATA.(map[string]string)


CODE.WriteString("<!DOCTYPE html>\n")
CODE.WriteString("<html lang=\""+ PROPS["AppLanguage"] +"\">\n")
CODE.WriteString("<head>\n")

CODE.WriteString("<meta charset=\"utf8\"/>\n")
CODE.WriteString("<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no\">\n")
CODE.WriteString("<meta name=\"color-scheme\" content=\"light dark\" />\n")
CODE.WriteString("<title>"+ PROPS["PageTitle"] +"</title>\n")
CODE.WriteString("<meta name=\"description\" content=\""+ PROPS["PageDescription"] +"\"></meta>\n")
CODE.WriteString("<meta name=\"keywords\" content=\"engelsiz meydan, engelsizmeydan, topluyo, kanal, sohbet odaları, topluluk, grup\"></meta>\n")
CODE.WriteString("<link id=\"group/image\" rel=\"icon\" sizes=\"any\" type=\"image\" href=\""+ PROPS["AppImage"] +"\"></link>\n")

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
CODE.WriteString("<link rel=\"stylesheet\" href=\"/_styles-"+ PROPS["VERSION"] +".css\">\n")
CODE.WriteString("<script async src=\"https://app.dynamic.crty-dev.com/js/dynamic.js\" data-site=\"site_879462405c3a4f08\" data-endpoint=\"https://app.dynamic.crty-dev.com/api/collect\"></script>\n")
CODE.WriteString("<!--  <script src=\"https://app.kodluyo.com/1d791c42d8af96d5b5428453a186c2cf/onlines/\"></script> -->\n")
CODE.WriteString("<!-- PWA -->\n")
CODE.WriteString("<meta name=\"apple-mobile-web-app-status-bar\"content=\"white\">\n")
CODE.WriteString("<meta name=\"theme-color\" content=\"#131210\">\n")
CODE.WriteString("<!-- <link rel=\"manifest\" href=\"/manifest.json\"> -->\n")

CODE.WriteString("<style>\n")
CODE.WriteString("@import url('https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200..1000;1,200..1000&family=Space+Grotesk:wght@400;500;600;700&display=swap');\n")
CODE.WriteString("body{\n")
CODE.WriteString("font-family: \"Nunito\", sans-serif;\n")
CODE.WriteString("font-optical-sizing: auto;\n")
CODE.WriteString("--primary:#F2B233;\n")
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
CODE.WriteString("background: #8882;\n")
CODE.WriteString("box-shadow: inset 0px 0px 0px 2px #8882;\n")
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
CODE.WriteString("dropdown[name][multiple][list] .dropdown-list>div{ background:#0001;color:inherit;}\n")
CODE.WriteString("dropdown[name][multiple][list] .dropdown-list>div:hover{background:#8882;}\n")
CODE.WriteString("dropdown[name][multiple][list] .dropdown-list>div:hover input[type=checkbox]:before,\n")
CODE.WriteString("dropdown[name][multiple][list] .dropdown-list>div:hover input[type=checkbox]:after,\n")
CODE.WriteString("dropdown[name][multiple][list] .dropdown-list>div input[type=checkbox]:before,\n")
CODE.WriteString("dropdown[name][multiple][list] .dropdown-list>div input[type=checkbox]:after{\n")
CODE.WriteString("color:var(--primary)!important;\n")
CODE.WriteString("border-color:var(--primary)!important;\n")
CODE.WriteString("}\n")
CODE.WriteString("</style>\n")


CODE.WriteString("</head>\n")
CODE.WriteString("<body\n")
CODE.WriteString("debug=\"disabled\"\n")
CODE.WriteString("spellcheck=\"false\"\n")
CODE.WriteString("class=\"allow-animation theme-dark disable-error opening\"\n")
CODE.WriteString("onload='\n")
CODE.WriteString("document.body.classList.remove(\"theme-dark\");\n")
CODE.WriteString("document.body.classList.remove(\"theme-light\");\n")
CODE.WriteString("document.documentElement.classList.add(localStorage._theme==\"theme-light\"?\"theme-light\":\"theme-dark\");\n")
CODE.WriteString("setTimeout(()=>document.body.classList.remove(\"opening\"),5000);\n")
CODE.WriteString("'\n")
CODE.WriteString(">\n")






CODE.WriteString("<header body-class=\"show-menu theme-dark tab-system disable-error\">\n")

CODE.WriteString("<div icon-button down onclick=\"setTimeout(e=>AttachElement.update(),250);if(!document.body.classList.contains('open-left-menu')){ if(window.innerWidth<900) document.body.classList.remove('open-right-menu');document.body.classList.add('open-left-menu'); }else{ document.body.classList.remove('open-left-menu'); }\" desktop-style=\"x-display:none\">\n")
CODE.WriteString("<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24px\" viewBox=\"0 -960 960 960\" width=\"24px\" fill=\"currentColor\"><path d=\"M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z\"/></svg>\n")
CODE.WriteString("</div>\n")


CODE.WriteString("<div down flex-cx gap style=\"background:transparent;color:inherit;\" onclick=\"Components.Book.show(this,ContextMenu.GroupProfile)\">\n")
CODE.WriteString("<div favicon style=\"font-size:2.5em;\">\n")
CODE.WriteString("<img $src=\"#header.image\" alt=\"Engelsiz Meydan logo\" src=\"/_logo.svg\">\n")
CODE.WriteString("</div>\n")
CODE.WriteString("<h1 style=\"margin:0;font-size:1em;\" hide-on-mobile $html=\"#header.name\">Engelsiz Meydan</h1>\n")
CODE.WriteString("</div>\n")



CODE.WriteString("<div down --tooltip-bottom=\"Lang('invite')\">\n")
CODE.WriteString("<div icon-button down share-link>\n")
CODE.WriteString("<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24px\" viewBox=\"0 -960 960 960\" width=\"24px\" fill=\"currentColor\"><path d=\"M680-80q-50 0-85-35t-35-85q0-6 3-28L282-392q-16 15-37 23.5t-45 8.5q-50 0-85-35t-35-85q0-50 35-85t85-35q24 0 45 8.5t37 23.5l281-164q-2-7-2.5-13.5T560-760q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35q-24 0-45-8.5T598-672L317-508q2 7 2.5 13.5t.5 14.5q0 8-.5 14.5T317-452l281 164q16-15 37-23.5t45-8.5q50 0 85 35t35 85q0 50-35 85t-85 35Zm0-80q17 0 28.5-11.5T720-200q0-17-11.5-28.5T680-240q-17 0-28.5 11.5T640-200q0 17 11.5 28.5T680-160ZM200-440q17 0 28.5-11.5T240-480q0-17-11.5-28.5T200-520q-17 0-28.5 11.5T160-480q0 17 11.5 28.5T200-440Zm480-280q17 0 28.5-11.5T720-760q0-17-11.5-28.5T680-800q-17 0-28.5 11.5T640-760q0 17 11.5 28.5T680-720Zm0 520ZM200-480Zm480-280Z\"/></svg>\n")
CODE.WriteString("</div>\n")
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
CODE.WriteString("<input id=\"channel-code-input\" style=\"font-size: .8em;max-width: 76px;box-shadow: none;padding-left: 1.65em;\" placeholder=\"*****\" onkeydown=\"if(event.key === 'Enter'){\n")
CODE.WriteString("Route.api({api:'/!api/channel/show/info',data:{channel_id:parseInt(this.value)} }).then(e=&gt;App.Channel.Show(e.data))\n")
CODE.WriteString("}\">\n")
CODE.WriteString("</div>\n")

CODE.WriteString("<div flex-cx gap style=\"overflow:hidden;display:none;\">\n")
CODE.WriteString("<a down $data-source=\"group.instagram\" documenter-icon=\"instagram\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" href=\"https://engelsizforum.com/\"></a>\n")
CODE.WriteString("<a down $data-source=\"group.youtube\" documenter-icon=\"youtube\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" href=\"https://engelsizforum.com/\"></a>\n")
CODE.WriteString("<a down $data-source=\"group.x\" documenter-icon=\"x\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" href=\"https://engelsizforum.com/\"></a>\n")
CODE.WriteString("<a down $data-source=\"group.kick\" documenter-icon=\"kick\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" href=\"https://engelsizforum.com/\"></a>\n")
CODE.WriteString("<a down $data-source=\"group.twitch\" documenter-icon=\"twitch\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" href=\"https://engelsizforum.com/\"></a>\n")
CODE.WriteString("<a down $data-source=\"group.linkedin\" documenter-icon=\"linkedin\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" href=\"https://engelsizforum.com/\"></a>\n")
CODE.WriteString("<a down $data-source=\"group.tiktok\" documenter-icon=\"tiktok\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" href=\"https://engelsizforum.com/\"></a>\n")
CODE.WriteString("<a down $data-source=\"group.steam\" style=\"display:none\" documenter-icon=\"steam\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" href=\"/\"></a>\n")
CODE.WriteString("<a down $data-source=\"group.github\" style=\"display:none\" documenter-icon=\"github\" flex-cx mobile-tablet-style=\"display:none;\" target=\"_blank\" href=\"/\"></a>\n")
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


CODE.WriteString("<div id=\"header-join-button\" down button event=\"group/join\" aria-haspopup=\"menu\" aria-expanded=\"false\"\n")
CODE.WriteString("hide-permission-is-member-1\n")
CODE.WriteString("hide-page-user\n")
CODE.WriteString("hide-page-main-and-user-1\n")
CODE.WriteString("hide-page-static-and-user-0\n")
CODE.WriteString("$on=\"user\" $call=\"App.Header.update()\"\n")
CODE.WriteString("$on0=\"#logined\" $call0=\"App.Header.update()\"\n")
CODE.WriteString("$on1=\"group\" $call1=\"App.Header.update()\"\n")
CODE.WriteString("></div>\n")
CODE.WriteString("<style> #header-join-button:empty{ display:none; } </style>\n")

CODE.WriteString("<!-- Katil: sunucular paneli (populer 3 sunucu + arama) -->\n")
CODE.WriteString("<div id=\"servers-panel\" class=\"context-menu\" role=\"menu\" aria-label=\"Sunucular\" style=\"display:none;min-width:17em;max-width:min(21em, calc(100vw - 2em));background:var(--surface-1,#1d1a15);backdrop-filter:none;-webkit-backdrop-filter:none;\">\n")
CODE.WriteString("<div flex-y gap padding>\n")
CODE.WriteString("<input server-search-input type=\"search\" aria-label=\"Sunucu ara\" placeholder=\"Sunucu ara...\"\n")
CODE.WriteString("oninput=\"Components.ServersPanel.Search(this.value)\"\n")
CODE.WriteString("style=\"margin:0;background:#ffffff0f;border:1px solid #ffffff22;color:inherit;\">\n")
CODE.WriteString("<div server-search-results flex-y aria-live=\"polite\"></div>\n")
CODE.WriteString("<div class=\"context-menu-separator\"></div>\n")
CODE.WriteString("<div id=\"servers-auth-area\" flex-y></div>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("<style>\n")
CODE.WriteString("#servers-panel{ margin:0; }\n")
CODE.WriteString("#servers-panel .context-menu-item{\n")
CODE.WriteString("align-items:center; gap:.6em; min-height:2.2em; color:inherit; text-decoration:none;\n")
CODE.WriteString("}\n")
CODE.WriteString("#servers-panel .context-menu-item:focus-visible{\n")
CODE.WriteString("outline:2px solid var(--primary); outline-offset:-2px;\n")
CODE.WriteString("}\n")
CODE.WriteString("#servers-panel [server-search-results] a{ color:inherit; text-decoration:none; }\n")
CODE.WriteString("#servers-panel [server-search-results] a:focus-visible{\n")
CODE.WriteString("outline:2px solid var(--primary); outline-offset:-2px;\n")
CODE.WriteString("}\n")
CODE.WriteString("</style>\n")


CODE.WriteString("<div down icon-button onclick=\"setTimeout(e=>AttachElement.update(),250);if(!document.body.classList.contains('open-right-menu')){ if(window.innerWidth<900) document.body.classList.remove('open-left-menu');document.body.classList.add('open-right-menu'); }else{ document.body.classList.remove('open-right-menu'); }\" desktop-style=\"x-display:none\">\n")
CODE.WriteString("<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"20px\" viewBox=\"0 -960 960 960\" width=\"20px\" fill=\"currentColor\"><path d=\"M0-240v-63q0-43 44-70t116-27q13 0 25 .5t23 2.5q-14 21-21 44t-7 48v65H0Zm240 0v-65q0-32 17.5-58.5T307-410q32-20 76.5-30t96.5-10q53 0 97.5 10t76.5 30q32 20 49 46.5t17 58.5v65H240Zm540 0v-65q0-26-6.5-49T754-397q11-2 22.5-2.5t23.5-.5q72 0 116 26.5t44 70.5v63H780Zm-455-80h311q-10-20-55.5-35T480-370q-55 0-100.5 15T325-320ZM160-440q-33 0-56.5-23.5T80-520q0-34 23.5-57t56.5-23q34 0 57 23t23 57q0 33-23 56.5T160-440Zm640 0q-33 0-56.5-23.5T720-520q0-34 23.5-57t56.5-23q34 0 57 23t23 57q0 33-23 56.5T800-440Zm-320-40q-50 0-85-35t-35-85q0-51 35-85.5t85-34.5q51 0 85.5 34.5T600-600q0 50-34.5 85T480-480Zm0-80q17 0 28.5-11.5T520-600q0-17-11.5-28.5T480-640q-17 0-28.5 11.5T440-600q0 17 11.5 28.5T480-560Zm1 240Zm-1-280Z\"/></svg>\n")
CODE.WriteString("</div>\n")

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
CODE.WriteString("<div id=\"user-profile-dock\">\n")
CODE.WriteString("<div down $on=\"#logined\" $call=\"this.style.display=$Data['#logined']?null:'none'\" onclick=\"App.Menu.ShowOwnProfile(this)\" id=\"user-profile\" aria-haspopup=\"menu\" aria-expanded=\"false\" flex-x center gap>\n")
CODE.WriteString("<div favicon style=\"font-size:2em;\">\n")
CODE.WriteString("<img $on=\"user.image\" $call=\"this.src = Components.DefaultAvatar($Data['user.id'], $Data['user.image'])\" src=\"/_logo.svg\"/>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("<div flex-y mobile-style=\"display:none;\" style=\"min-width:0;line-height:1.15;text-align:left;\">\n")
CODE.WriteString("<div style=\"font-size:.85em;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;\" $html=\"user.name\">•••</div>\n")
CODE.WriteString("<div style=\"font-size:.7em;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;\">@<b $html=\"user.nick\">•••</b></div>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("<style>\n")
CODE.WriteString("#user-profile-dock{\n")
CODE.WriteString("position:absolute; left:.5em; top:0; height:100%;\n")
CODE.WriteString("display:flex; align-items:center; z-index:2; max-width:40%;\n")
CODE.WriteString("}\n")
CODE.WriteString("#user-profile-dock #user-profile{\n")
CODE.WriteString("height:2.4em; padding:0 .4em; border-radius:.5em; overflow:hidden; cursor:pointer;\n")
CODE.WriteString("}\n")
CODE.WriteString("#user-profile-dock #user-profile:hover{ background:var(--hover); }\n")
CODE.WriteString("#user-profile-dock #user-profile favicon{ width:1.9em; height:1.9em; min-width:1.9em; }\n")
CODE.WriteString("#user-profile-dock #user-profile favicon img{ width:100%; height:100%; object-fit:cover; }\n")
CODE.WriteString("</style>\n")
CODE.WriteString("</div>\n")

CODE.WriteString("<div enable-on-debug icon-button onclick=\"\n")
CODE.WriteString("Components.Modal({\n")
CODE.WriteString("text:'<button onclick=Components.Icons()>Components.Icons()</button><pre padding style=cursor:text;user-select:text; >'+Route.messages+'</pre>'\n")
CODE.WriteString("})\n")
CODE.WriteString("\">\n")
CODE.WriteString("<div documenter-icon=\"info\"></div>\n")
CODE.WriteString("</div>\n")

CODE.WriteString("<div enable-on-debug icon-button onclick=\"\n")
CODE.WriteString("Components.Modal({\n")
CODE.WriteString("text:$Rendex['Api'](),\n")
CODE.WriteString("button:false\n")
CODE.WriteString("})\n")
CODE.WriteString("\">\n")
CODE.WriteString("<div documenter-icon=\"help\"></div>\n")
CODE.WriteString("</div>\n")

CODE.WriteString("<div enable-on-debug icon-button onclick=\"\n")
CODE.WriteString("Components.Modal({\n")
CODE.WriteString("text:$Rendex['Base'](),\n")
CODE.WriteString("button:false\n")
CODE.WriteString("})\n")
CODE.WriteString("\">\n")
CODE.WriteString("<div documenter-icon=\"help\"></div>\n")
CODE.WriteString("</div>\n")


CODE.WriteString("<space class=\"widgets\" flex-x center style=\"height:100%\"></space>\n")


CODE.WriteString("<div icon-button button-language-selector>\n")
CODE.WriteString("<div documenter-icon=\"language\"></div>\n")
CODE.WriteString("</div>\n")

CODE.WriteString("<div icon-button id=\"button-widget\">\n")
CODE.WriteString("<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24px\" viewBox=\"0 -960 960 960\" width=\"24px\" fill=\"currentColor\"><path d=\"M440-440H240q-17 0-28.5-11.5T200-480q0-17 11.5-28.5T240-520h200v-200q0-17 11.5-28.5T480-760q17 0 28.5 11.5T520-720v200h200q17 0 28.5 11.5T760-480q0 17-11.5 28.5T720-440H520v200q0 17-11.5 28.5T480-200q-17 0-28.5-11.5T440-240v-200Z\"/></svg>\n")
CODE.WriteString("<div badge=\"widget\"></div>\n")
CODE.WriteString("</div>\n")


CODE.WriteString("<div icon-button id=\"button-search\">\n")
CODE.WriteString("<div documenter-icon=\"search\"></div>\n")
CODE.WriteString("</div>\n")



CODE.WriteString("<div icon-button id=\"button-notification\">\n")
CODE.WriteString("<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24px\" viewBox=\"0 -960 960 960\" width=\"24px\" fill=\"currentColor\"><path d=\"M160-200v-80h80v-280q0-83 50-147.5T420-792v-28q0-25 17.5-42.5T480-880q25 0 42.5 17.5T540-820v28q80 20 130 84.5T720-560v280h80v80H160Zm320-300Zm0 420q-33 0-56.5-23.5T400-160h160q0 33-23.5 56.5T480-80ZM320-280h320v-280q0-66-47-113t-113-47q-66 0-113 47t-47 113v280Z\"/></svg>\n")
CODE.WriteString("<div badge=\"notifications\"></div>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("</footer>\n")



CODE.WriteString("<div class=\"main\" flex-x>\n")
CODE.WriteString("<div class=\"groups\">\n")
CODE.WriteString("<!-- Anasayfa -->\n")
CODE.WriteString("<a down over class=\"group\" href=\"/\"><svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24\" viewBox=\"0 -960 960 960\" width=\"24\"><path fill=\"currentColor\" d=\"M160-120v-480l320-240 320 240v480H560v-280H400v280H160Z\"/></svg></a>\n")
CODE.WriteString("<!-- Mesajlar (DM) -->\n")
CODE.WriteString("<div down over class=\"group rail-message\" id=\"button-message\">\n")
CODE.WriteString("<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24px\" viewBox=\"0 -960 960 960\" width=\"24px\" fill=\"currentColor\"><path d=\"M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z\"/></svg>\n")
CODE.WriteString("<div badge=\"messages\"></div>\n")
CODE.WriteString("</div>\n")
CODE.WriteString("<div class=\"groups-separator\"></div>\n")
CODE.WriteString("<!-- Market -->\n")
CODE.WriteString("<a down over class=\"group\" href=\"/-tr/~market/\" style=\"background:transparent;\"><img src=\"/_market.svg\"></a>\n")
CODE.WriteString("<!-- Sunucu Oluştur -->\n")
CODE.WriteString("<div down over class=\"group\" event=\"group/new\"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 -960 960 960\"><path fill=\"currentColor\" d=\"M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z\"/></svg></div>\n")
CODE.WriteString("<!-- Sunucular -->\n")
CODE.WriteString("<div class=\"group-list\" $add=\"mygroups\" $rendex=\"MyGroupsList\"></div>\n")
CODE.WriteString("</div>\n")


CODE.WriteString("<div class=\"left-menu\"></div>\n")

CODE.WriteString("<div class=\"content\" space>"+ PROPS["Content"] +"</div>\n")

CODE.WriteString("<div class=\"right-menu\" flex-y></div>\n")

CODE.WriteString("</div>\n")

CODE.WriteString("</body>\n")
CODE.WriteString("</html>\n")
 return CODE.String()};}