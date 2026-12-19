const Color = {
  hexToRgb(hex) {
    hex = hex.replace(/^#/, "");
    if (hex.length === 3) {
      hex = hex.split("").map(c => c + c).join("");
    }
    const num = parseInt(hex, 16);
    return [
      (num >> 16) & 255, 
      (num >> 8) & 255,  
      num & 255          
    ];
  },
  brightness(hex) {
    const [r, g, b] = this.hexToRgb(hex);
    return 0.299 * r + 0.587 * g + 0.114 * b;
  },
  isBlack(hex) {
    return this.brightness(hex) <= 255 * 0.1;
  },
  isWhite(hex) {
    return this.brightness(hex) >= 255 * 0.9;
  },
  nearest(hex, colors = ["#000000","#FF0000","#FF8800","#FFFF00","#00FF00","#0000FF","#FF00FF","#FF0088","#FFFFFF"]) {
    const target = this.hexToRgb(hex);
    let nearestColor = colors[0];
    let minDist = Infinity;

    for (const c of colors) {
      const rgb = this.hexToRgb(c);
      const dist = Math.pow(rgb[0]-target[0],2) + Math.pow(rgb[1]-target[1],2) + Math.pow(rgb[2]-target[2],2);
      if (dist < minDist) {
        minDist = dist;
        nearestColor = c;
      }
    }

    if(nearestColor.toUpperCase()=="#FFFFFF"){
      nearestColor="#000000"
    }

    return nearestColor.toUpperCase();
  }
};