Components.Turbo = Components.Turbo || {}

Components.Turbo.Send = function(data){
  Components.Question.info({ 
    title:"Turbo Transferi", 
    text:$Rendex['Turbo.Send'](data),button:false
  });
}