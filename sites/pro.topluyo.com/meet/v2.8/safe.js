function ToggleNsfwFilter() {
    let item = localStorage.getItem("nsfw-filter") || "1"
    if (item == "1") {
        localStorage.setItem("nsfw-filter", "null")
    } else {
        localStorage.setItem("nsfw-filter", "1")
    }
    SAFE_MODE = localStorage.getItem("nsfw-filter") || "1"
    $Base.set("#general#nsfw#filter", SAFE_MODE)
}

document.addEventListener("DOMContentLoaded", function () {
    SAFE_MODE = localStorage.getItem("nsfw-filter") || "1"
    $Base.set("#general#nsfw#filter", SAFE_MODE)
    if (SAFE_MODE == "1") {
        NSFWFilter()
    }
})

documenter.when("video", function (video) {
    SAFE_MODE = localStorage.getItem("nsfw-filter") || "1"
})


setInterval(e => {
    SAFE_MODE = localStorage.getItem("nsfw-filter") || "1"
    if (SAFE_MODE == "1" && 0) {
        $$("video").map(video => {

            if (video.safeTime == null) {
                video.safeTime = Date.now()
            }
            if (Date.now() - video.safeTime > 10 * 1000 && video.notSafe != 2) {
                video.notSafe = 1
            }
            if (video.notSafe == 1) {
                video.notSafe = 2

                Toast(`<div flex-x center gap>
      <space>
      <b>#${video.user.userID} @${video.user.nick} (${video.user.name})</b>
      paylaşımında pornografik içerik tespit edildi, bildirmek ister misiniz?
      </space>
      <div toast-close button style="background:#F44;color:white;height: 2.5em;display: inline-flex;align-items: center;" abuse-media-code="${video.parentElement.getAttribute("media-code")}">Bildir</div>
      <div toast-close over hover padding documenter-icon="close" onclick="this.parentElement.parentElement.close()"></div>
    </div>`)
            }

            const canvas = document.createElement("canvas")
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            canvas.width = 320 * 2;
            canvas.height = 320 * 2;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            let promises = []

            promises.push(NSFWFilter(video))
            //promises.push(NSFWFilter(ctx.getImageData(210,210,220,220)))
            promises.push(NSFWFilter(ctx.getImageData(160, 160, 320, 320)))
            promises.push(NSFWFilter(ctx.getImageData(110, 110, 420, 420)))
            promises.push(NSFWFilter(ctx.getImageData(160, 110, 320, 320)))
            promises.push(NSFWFilter(ctx.getImageData(160, 210, 320, 320)))


            Promise.all(promises).then(results => {
                let maxPorn = 0;
                results.forEach(predictions => {
                    let values = Object.fromEntries(predictions.map(e => [e.className, e.probability]))
                    let porn = values.Porn + values.Sexy + values.Hentai
                    if (porn > maxPorn) {
                        maxPorn = porn;
                    }
                });

                if (maxPorn > 0.80) {
                    video.setAttribute("safe", "false")
                } else {
                    video.setAttribute("safe", "true")
                    video.safeTime = Date.now()
                    video.notSafe = 0
                }
            })

            /*
            NSFWFilter(video).then(response=>{
              let values = Object.fromEntries(response.map(e=>[e.className,e.probability]))
              if(values.Porn+values.Sexy+values.Hentai>0.65){
                video.setAttribute("safe","false")
              }else{
                video.setAttribute("safe","true")
              }
            })
            */
        })
    }
}, 1000)





function Abuse(video) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    // Canvas boyutunu 720p yap
    canvas.width = 1280;
    canvas.height = 720;

    // Video frame'ini çiz
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // JPEG'e çevir
    canvas.toBlob(async function (blob) {

        let userID = video.user.userID
        let sessionID = video.user.id
        const formData = new FormData();
        formData.append("image", blob, "snapshot.jpg");
        formData.append("userID", userID);
        formData.append("sessionID", sessionID);

        await fetch("./abuse/", {
            method: "POST",
            body: formData
        });

        let t = Toast("#" + video.user.userID + " @" + video.user.nick + " (" + video.user.name + ") ihbar edildi")
        setTimeout(e => { t.close() }, 2500)
    }, "image/jpeg", 0.9);

}

documenter.on("click", "[abuse-media-code]", function () {
    let video = $("[media-code='" + this.getAttribute("abuse-media-code") + "'] video");
    if (video) {
        MESSAGE.up("<signal/broadcast", { source: 0, data: { abuse: this.getAttribute("abuse-media-code") } })
        //Abuse(video)
    }
})


MESSAGE.on(">signal/message", function (data, source) {
    let id = source
    if (data.abuse) {
        let video = $("[media-code='" + data.abuse + "'] video");
        if (video) { Abuse(video); }
    }
})