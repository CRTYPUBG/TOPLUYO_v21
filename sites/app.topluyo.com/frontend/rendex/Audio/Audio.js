const AudioManager = {
  audios: {},
  initialized: false,
  init(code, url) {
    this.audios[code] = (new Audio(url));
  },
  play(code) {
    const audio = this.audios[code];
    if (!audio) {
      console.warn(`Audio "${code}" not found`);
      return;
    }
    audio.currentTime = 0;
    audio.play().catch(err => {
      console.warn('Audio play failed:', err);
    });
  }
};
(function(){
  let audioInited = false
  documenter.on("pointerdown",function(el){
    if(audioInited) return
    Object.values(AudioManager.audios).map(e=>e.load())
    audioInited = true
  })
})();

/// Init Sounds
AudioManager.init("turbo_income","/_sounds/turbo_transfer_income_1.mp3")
AudioManager.init("message_income","/_sounds/message_income_1.mpeg")
AudioManager.init("mention_income","/_sounds/mention_income_1.mp3")



/// Call Times
$Base.on("$notification.*",function(){
  Object.values( $Base.get("$notification",{}) ).map(e=>{
    if(TimeDiff(e.created_at) == Lang("now") )  {
      if(e.type=="turbo_transfer" && e.readed==0){
        AudioManager.play("turbo_income")
      }
      if(e.type=="mention" && e.readed==0){
        AudioManager.play("mention_income")
      }
    }
  })
})

$Base.on("$messages._",function(source,params,oldValue,newValue){
  let message = $Base.get("$messages."+params[0])
  if(message.message_is_mine==0 && message.message_unread>0){
    AudioManager.play("message_income")
  }
})