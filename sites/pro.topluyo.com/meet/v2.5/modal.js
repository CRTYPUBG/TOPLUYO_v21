const Modal = function(title, content) {
  if(document.querySelector(".modal")) document.querySelector(".modal").remove()
  // Create the modal container
  let div = document.createElement("div");
  div.className = "modal"; // Add class to the modal container
  
  let modalContent = document.createElement("div");
  modalContent.className = "modal-content"; // Add class to the modal content
  
  let titleElement = document.createElement("h2");
  titleElement.className = "modal-title"

  let titleText = document.createElement("div")
  titleText.textContent = title;
  titleText.className="modal-title-text"
  titleElement.appendChild(titleText)

  
  let contentElement = document.createElement("div");
  contentElement.className = "modal-body";
  contentElement.innerHTML = content;
  
  let closeBtn = document.createElement("div");
  closeBtn.innerHTML = "<b style='font-size: 1.75em;'>×</b>";
  closeBtn.className = "close-btn"; // Add class to close button
  closeBtn.setAttribute("over","over")
  closeBtn.setAttribute("down","down")
  
  if(title==""){
    closeBtn.style.visibility="hidden"
    div.style.textAlign="center";
  }
  

  // Append content to modal
  modalContent.appendChild(titleElement);
  titleElement.appendChild(closeBtn);
  modalContent.appendChild(contentElement);
  div.appendChild(modalContent);
  document.body.appendChild(div);



  // Event listeners for closing modal
  closeBtn.addEventListener("click", function() {
    div.remove();
  });

  

  return div
};


Modal.hide = function(){
  if(document.querySelector(".modal")) document.querySelector(".modal").remove()
}

Modal.video = function(stream){
  let video = document.createElement("video")
  video.setAttribute('autoplay','autoplay')
  video.setAttribute('muted','muted')
  video.setAttribute('controls','controls')

  if(stream instanceof MediaStream){
    video.srcObject=stream
  }else if( stream instanceof MediaStreamTrack ){
    let st = new MediaStream()
    st.addTrack(stream)
    video.srcObject = st
  }
  let modal = Modal("Temp Video","");
  modal.querySelector('.modal-content').appendChild(video)
  video.play().catch(e=>console.warn("PLAY PROBLEM",e.message,e.code))
}

Modal.test = function(){
  medias.remotes().filter(e=>e.kind=='video').map((e,i)=>{
    setTimeout(_=>{
      Modal.video(e)
      console.log(i)
    },3000*i)
  })
}



;(function(){

  document.addEventListener('DOMContentLoaded',function(){
    // Create styles dynamically
    let style = document.createElement("style");
    style.innerHTML = `
      .modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        backdrop-filter: blur(20px);
        z-index:9;
      }

      .modal-content {
        background: var(--back);
        color:var(--front);
        padding: 20px;
        padding-bottom:0;
        border-radius: 8px;
        position: relative;
        max-width: 500px;
        width: 80%;
        z-index:1;
        max-height:80%;
        box-shadow: 0 0 0 2px #8884;
        display: flex;
        flex-direction: column;
      }
      .modal-content .modal-title{
        height: 3rem;
        display: flex;
        flex-direction: row;
        padding: 0;
        align-items: center;
      }

      .modal-content .modal-title-text{
        flex:1;
      }

      .modal-body{
        margin-left:-20px;
        margin-right:-20px;
        height: calc(100% - 120px);
        overflow:auto;
        padding:20px;
        padding-top:0;
      }

      .close-btn {
        cursor: pointer;
        font-size: 1rem;
        padding: 0 1rem;
        x-background: var(--light);
      }
    `;
    document.head.appendChild(style);
  })
})();