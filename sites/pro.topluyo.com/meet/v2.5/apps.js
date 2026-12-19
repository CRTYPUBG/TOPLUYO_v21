medias.apps = {}
const Apps = {
  created:[]
}
Apps.create = function(app){
  let data = {
    id:app.id,
    name:app.name,
    image:app.image,
    link:app.link,
    host:MESSAGE.hash,
    token: parseInt(Math.random() * 2**12)
  }
  
  medias.apps[data.id] = data
  

  //MESSAGE.up("<signal/broadcast",{source:0,data:{app:data}})
  MESSAGE.up("<post/add",{text:JSON.stringify(data)})
  
  
  //Apps.created.push(data)
}


Apps.closed = {}

Apps.addOne = function(data){
  function Decode(code){
    if(!code) code = ""
    const map = {
      "&lt;": "<",
      "&gt;": ">",
      "&amp;": "&",
      "&quot;": '"',
      "&#39;": "'",
      "&#96;": "`"
    };
    return code.replace(/&(lt|gt|amp|quot|#39|#96);/g, m => map[m]);
  }
  try{
    
    if(Apps.closed[data.id]) return
    let decoded          = Decode(data.text)
    medias.apps[data.id] = JSON.parse( decoded )
    medias.apps[data.id].id = data.id
  }catch(e){

  } 
}



MESSAGE.up("<post/list")
MESSAGE.on(">post/list",function(datas){
  for(let i in datas){
    let data = datas[i]
    Apps.addOne(data)
  }
})

MESSAGE.on(">post/list-",function(datas){
  delete medias.apps[datas]
})


MESSAGE.on(">post/list+",function(data){
  Apps.addOne(data)
})

Apps.close = function(id){
  delete medias.apps[id]
  Apps.closed[id] = true
  MESSAGE.up("<post/del",{post_id:parseInt(id)})
}

function fixURL(url) {
  if (typeof url !== "string") return null;

  url = url.trim();

  // Add https if missing protocol
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url)) {
    url = "https://" + url;
  }

  try {
    const parsed = new URL(url);

    // Allow only http and https
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }

    return parsed.href; // normalized safe URL
  } catch (e) {
    return null;
  }
}

MESSAGE.on(">signal/message",function(data,source){
  if(data.app){
    data.app.link = fixURL(data.app.link)
    medias.apps.push(data.app)
  }
  if(data.app_close){
    medias.apps = medias.apps.filter(e=>e.id!=data.app_close)
    Refresh()
  }
})

MESSAGE.on(">signal/room", function(data){
  //medias.apps = medias.apps.filter(e=>MESSAGE.$$users[e.hash]!=null)
  Apps.created.map(e=>MESSAGE.up("<signal/broadcast",{source:0,data:{app:e}}))
  Refresh()
})


Apps.create.link = function(link){
  let image = "";
  if(Apps.create.youtube(link)){
    link = Apps.create.youtube(link)
    image = "https://cdn.svglogos.dev/logos/youtube-icon.svg"
  }
  let id = btoa(link);
  let name = (new URL(link)).hostname;
  Apps.create({
    id:id,
    name:name,
    image:image,
    link:link
  })
  
}


Apps.create.youtube = function(url) {
    if (!url) return null;

    let videoId = null;

    try {
        const parsedUrl = new URL(url);

        // youtu.be kısa link
        if (parsedUrl.hostname === "youtu.be") {
            videoId = parsedUrl.pathname.slice(1);
        }

        // youtube.com linkleri
        if (
            parsedUrl.hostname === "youtube.com" ||
            parsedUrl.hostname.endsWith(".youtube.com")
        ) {
            videoId = parsedUrl.searchParams.get("v");

            // /embed/ veya /shorts/ formatı
            if (!videoId) {
                const pathParts = parsedUrl.pathname.split("/");
                const possibleId = pathParts[pathParts.length - 1];
                if (possibleId) {
                    videoId = possibleId;
                }
            }
        }

        if (!videoId || !/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) return null;

        return `https://www.youtube.com/embed/${videoId}`;
    } catch (e) {
        return null;
    }
}