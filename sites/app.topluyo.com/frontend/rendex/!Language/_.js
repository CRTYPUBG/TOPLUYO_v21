const Lang = function (data, ...args) {
  let responses = []
  for(let key of data.split(";;").filter(e=>e.trim())){
    let text = Lang[Lang.lang]?.[key];
    if (!text) {
      responses.push(`{{Lang(${Lang.escape(key)})}}`);
      continue
    }
    text = text.replace(/\$(\d+)/g, (match, index) => {
      let arg = args[parseInt(index)]
      return typeof arg !== "undefined" ? Lang.escape(arg) : match;
    });
    responses.push(text);
  }
  return responses.join("\n")
};

// Kullanici/API verisi ceviri metnine gomulurken kacislanir.
Lang.escape = function(value){
  return String(value==null ? "" : value)
    .split("&").join("&amp;")
    .split("<").join("&lt;")
    .split(">").join("&gt;")
    .split('"').join("&quot;")
    .split("'").join("&#39;")
}

Lang.lang = (typeof Cookie !== "undefined" && Cookie.get) ? Cookie.get("lang") || "tr" : "tr";
if(Lang.lang=="null") Lang.lang = "tr";
