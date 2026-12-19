function Cable(url, payload) {
  let base = {}
  let ws = null;
  let queue = [];
  let retry = 1000;
  const maxRetry = 16000;
  const listeners = {};
  let reconnectTimer = null;

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const CODES = {
    "ping":0,
    "connected":1,
    "disconnected":2,
    "user":3,
    "room":4,
    "broadcast":5,
    "direct":6,
    "info":7,
    "kick":8,
    "kicked":9,
    "message":10,
  }

  const REVERSE_CODES = Object.entries(CODES).reduce((acc, [key, value]) => {
    acc[value] = key;
    return acc;
  }, {});

  // =====================
  // BINARY ENCODE
  // =====================

  function encodeMessage(type, target, message) {
    const jsonString = JSON.stringify(message);
    const jsonBytes = encoder.encode(jsonString);

    const buffer = new ArrayBuffer(1 + 8 + jsonBytes.length);
    const view = new DataView(buffer);

    view.setUint8(0, type);

    let bigTarget = BigInt(target);
    view.setBigUint64(1, bigTarget, false);

    const byteArray = new Uint8Array(buffer, 9);
    byteArray.set(jsonBytes);

    return buffer;
  }

  function decodeMessage(buffer) {
    const view = new DataView(buffer);

    const type = view.getUint8(0);
    const source = view.getBigUint64(1, false);

    const messageBytes = new Uint8Array(buffer, 9);
    const messageString = decoder.decode(messageBytes);
    const message = JSON.parse(messageString);

    return { type, source, message };
  }

  // =====================
  // CONNECT
  // =====================

  function connect() {
    if (base.stop === true) return; // HARD STOP CHECK

    ws = new WebSocket(url);
    ws.binaryType = "arraybuffer";

    ws.onopen = () => {
      retry = 1000;

      ws.send(
        encoder.encode(JSON.stringify(payload)).buffer
      );

      flush();
    };

    ws.onmessage = (e) => {
      handleBinaryMessage(e.data); 
    };

    ws.onclose = (event) => {



      console.log("Code:", event.code);        // Close code (e.g. 1000, 1006, etc.)
      console.log("Reason:", event.reason);    // Reason string (if provided by server)
      console.log("Was clean:", event.wasClean);
      
      emit("*",{type:"closed",data:event,source:0})
      emit("closed",event,0)

      if (base.stop !== true) {
        reconnectTimer = setTimeout(connect, retry);
        retry = Math.min(retry * 2, maxRetry);
      }
    };

    ws.onerror = () => {
      // force close to trigger reconnect logic properly
      ws.close();
    };
  }

  // =====================
  // HARD CLOSE
  // =====================

  function close() {
    base.stop = true;

    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }

    queue = [];

    if (ws) {
      ws.onclose = null; // prevent reconnect logic
      ws.close();
      ws = null;
    }
  }

  // =====================
  // SEND
  // =====================

  function up(type, target, data) {
    if (base.stop === true) return;

    if(CODES[type]==null){
      console.warn("Cable::Unknown message type:", type);
      return;
    }

    let buffer = encodeMessage(CODES[type],target,data)
    
    if (ws && ws.readyState === 1) {
      ws.send(buffer);
    } else {
      if (queue.length > 100) queue.shift();
      queue.push(buffer);
    }
  }

  function flush() {
    while (queue.length && ws && ws.readyState === 1) {
      ws.send(queue.shift());
    }
  }

  // =====================
  // RECEIVE
  // =====================

  function handleBinaryMessage(buffer) {
    let response = decodeMessage(buffer)
    response.type = REVERSE_CODES[response.type]

    if(response.type=="connected" || response.type=="disconnected"  || response.type=="user" ){
      response.message.id = BigInt(response.message.id)
    }

    if(response.type=="room"){
      for(let i=0;i<response.message.length;i++){
        response.message[i].id = BigInt(response.message[i].id)
      }
    }

    if(response.type=="user"){
      base.user = response.message
    }
    
    if(response.type=="kicked" && base.user && response.source==base.user.id){
      base.stop = true
    }

    emit(response.type,response.message,response.source)
    emit("*",response)
  }

  function handleTextMessage(data) {
    console.warn("Text fallback:", data);
  }

  // =====================
  // EVENTS
  // =====================

  function on(type, callback) {
    if (!listeners[type]) listeners[type] = [];
    listeners[type].push(callback);
  }

  function emit(type, payload, source) {
    if (listeners[type]) {
      listeners[type].forEach(fn => fn(payload, source));
    }
  }

  // =====================
  // INIT
  // =====================

  connect();

  base.up = up
  base.on = on
  base.close = close

  return base
}


Cable.channels = {}