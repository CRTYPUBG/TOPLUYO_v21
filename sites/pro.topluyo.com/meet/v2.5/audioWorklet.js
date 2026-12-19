class FrequencyAnalyzerProcessor extends AudioWorkletProcessor {
  constructor() {
    super();

    this.threshold = 0.03;
    this.log = 0;
    this.port.onmessage = (event) => {
      if (event.data.frequency) {
        this.targetFrequency = event.data.frequency;
      }
      if (event.data.threshold !== undefined) {
        this.threshold = event.data.threshold;
      }
    };
  }

  lerp(start, end, t) {
    return start + (end - start) * t;
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0][0];
    if (!input) return true;
    let high = this.highVal(input);

    

    const outputChannel = outputs[0][0];  
    const val = high > this.threshold ? 1.2 : 0;

    this.log = this.lerp(this.log,val,this.threshold);
    
    for (let i = 0; i < outputChannel.length; i++) {
      outputChannel[i] = this.log>1?1:this.log;
    }

  
    return true;
  }

  highVal(input){
    let high = 0;
    for(let k=0; k<input.length;k++){
      if(Math.abs(input[k]) > high) high = Math.abs(input[k])
    }
    return high
  }


}

registerProcessor('frequency-analyzer', FrequencyAnalyzerProcessor);