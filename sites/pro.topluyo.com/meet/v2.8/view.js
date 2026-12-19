


documenter.on("click","#videos .video",function(){
  return
  $$(".video.minimize").map((e,i)=>e.removeAttribute("minimize"))
  this.classList.toggle("minimize")
  //if(this.classList.contains('minimize')) document.querySelector("#videos").prepend(this)
  $$(".video.minimize").map((e,i)=>e.setAttribute("minimize",i))
  Refresh()
})




///========== Burası Simge Durumu Kontrolü ============///
const toggleClass = () => {
  const height = document.documentElement.scrollHeight;
  document.body.classList.toggle("when-minified", height < 120);
};

// Run on start
document.addEventListener("DOMContentLoaded",function(){
  toggleClass();
})

// Watch for changes
const observer = new ResizeObserver(toggleClass);
observer.observe(document.documentElement);








function ToastX(message) {
  // Create toast element
  const toast = document.createElement("div");
  toast.innerHTML = message;

  // Apply styles
  Object.assign(toast.style, {
    position: "fixed",
    bottom: "20px",
    left: "50%",
    transform: "translateX(-50%) translateY(100px)",
    background: "#333",
    color: "#fff",
    padding: "12px 20px",
    borderRadius: "8px",
    fontSize: "14px",
    opacity: "0",
    transition: "all 0.4s ease",
    zIndex: "9999",
    width:"75%",
  });

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateX(-50%) translateY(0)";
  }, 10);

  toast.close = function(){
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-50%) translateY(100px)";
    setTimeout(() => {
      toast.remove();
    }, 400);
  }

}



function Toast(message) {
  // Container (tek sefer oluşturulur)
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";

    Object.assign(container.style, {
      position: "fixed",
      bottom: "20px",
      left: "50%",
      transform: "translateX(-50%)",
      display: "flex",
      flexDirection: "column",
      gap: "10px",
      zIndex: "9999",
      width: "75%",
      pointerEvents: "none"
    });

    document.body.appendChild(container);
  }

  // Toast element
  const toast = document.createElement("div");
  toast.innerHTML = message;

  Object.assign(toast.style, {
    background: "#333",
    color: "#fff",
    padding: "12px 20px",
    borderRadius: "8px",
    fontSize: "14px",
    opacity: "0",
    transform: "translateY(100px)",
    transition: "all 0.4s ease",
    pointerEvents: "auto"
  });

  // EN ÖNEMLİ KISIM:
  // yeni toast en alta eklenecek (append)
  container.appendChild(toast);

  // animate in
  setTimeout(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
  }, 10);

  // close fonksiyonu
  toast.close = function () {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(100px)";
    setTimeout(() => {
      toast.remove();
    }, 400);
  };

  Array.from(toast.querySelectorAll("[toast-close]")).map(e=>e.addEventListener("click",toast.close))

  return toast;
}