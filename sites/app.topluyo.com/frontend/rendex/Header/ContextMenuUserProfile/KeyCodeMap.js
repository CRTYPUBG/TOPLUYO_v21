;(function(){
  const KEY_CODE_MAP = {
    // Control keys
    8: "Backspace",9: "Tab",13: "Enter",16: "Shift",17: "Control",18: "Alt",19: "Pause",20: "CapsLock",27: "Escape",32: " ",33: "PageUp",34: "PageDown",35: "End",36: "Home",37: "ArrowLeft",38: "ArrowUp",39: "ArrowRight",40: "ArrowDown",44: "PrintScreen",45: "Insert",46: "Delete",
    // Numbers
    48: "0",49: "1",50: "2",51: "3",52: "4",53: "5",54: "6",55: "7",56: "8",57: "9",
    // Letters
    65: "A",66: "B",67: "C",68: "D",69: "E",70: "F",71: "G",72: "H",73: "I",74: "J",75: "K",76: "L",77: "M",78: "N",79: "O",80: "P",81: "Q",82: "R",83: "S",84: "T",85: "U",86: "V",87: "W",88: "X",89: "Y",90: "Z",
    // Windows / Meta
    91: "Meta",92: "Meta",93: "ContextMenu",
    // Numpad
    96: "0",97: "1",98: "2",99: "3",100: "4",101: "5",102: "6",103: "7",104: "8",105: "9",106: "*",107: "+",109: "-",110: ".",111: "/",
    // Function keys
    112: "F1",113: "F2",114: "F3",115: "F4",116: "F5",117: "F6",118: "F7",119: "F8",120: "F9",121: "F10",122: "F11",123: "F12",
    // Lock keys
    144: "NumLock",145: "ScrollLock",
    // Symbols
    186: ";",187: "=",188: ",",189: "-",190: ".",191: "/",192: "`",219: "[",220: "\\",221: "]",222: "'"
  };

  window.KeyToString = function(keyCode){
    return KEY_CODE_MAP[keyCode] ?? String.fromCharCode(keyCode);
  }
})();
