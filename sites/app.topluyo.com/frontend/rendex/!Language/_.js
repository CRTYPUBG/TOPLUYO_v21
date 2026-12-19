const Lang = function (data, ...args) {
  let responses = []
  for(let key of data.split(";;").filter(e=>e.trim())){
    let text = Lang[Lang.lang]?.[key];
    if (!text) {
      responses.push(`{{Lang(${key})}}`);
      continue
    }
    text = text.replace(/\$(\d+)/g, (match, index) => {
      return typeof args[parseInt(index)] !== "undefined" ? args[parseInt(index)] : match;
    });
    responses.push(text);
  }
  return responses.join("\n")
};

Lang.lang = (typeof Cookie !== "undefined" && Cookie.get) ? Cookie.get("lang") || "tr" : "tr";
if(Lang.lang=="null") Lang.lang = "tr";