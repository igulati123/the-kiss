// Coordinates follow the square reference. The masks separate areas that overlap
// in the painting so the robe can appear before the hands resting on it.
const silhouette = [[148,391],[148,238],[150,104],[149,54],[153,32],[166,17],[198,5],[234,0],[305,0],[334,9],[358,35],[372,62],[376,96],[372,135],[379,166],[393,217],[401,272],[408,323],[416,368],[430,363],[442,380],[450,409],[437,428],[402,411],[367,427],[327,439],[279,463],[224,456],[182,449],[162,429]];
const meadowEdge = [[0,423],[35,416],[79,408],[112,398],[150,389],[186,402],[238,422],[289,447],[337,422],[382,399],[416,375],[437,395],[445,424],[454,553],[0,553]];
const mantle = [[143,0],[264,0],[273,65],[254,113],[270,144],[259,198],[279,290],[277,354],[284,385],[274,464],[136,466]];
const faces = [[186,41],[209,23],[248,7],[280,4],[313,6],[341,26],[356,43],[371,64],[373,95],[358,126],[335,138],[328,125],[335,112],[315,101],[304,108],[298,129],[287,143],[273,137],[270,119],[278,97],[292,83],[278,70],[259,64],[245,52],[227,61],[209,61]];
const hands = [[263,150],[274,143],[285,154],[297,164],[298,184],[280,205],[273,219],[259,212],[255,195]];
const feet = [[368,380],[398,372],[429,362],[441,375],[449,410],[441,426],[427,415],[424,398],[399,393],[384,405],[366,408]];

function inside(x, y, polygon) {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [ax, ay] = polygon[i], [bx, by] = polygon[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}

function grain(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

async function composePainting() {
  const source = await picture("assets/painting.jpg");
  const width = canvas.width, height = canvas.height;
  const reference = surface(width, height);
  reference.drawImage(source, 0, 0, width, height);
  const pixels = reference.getImageData(0, 0, width, height).data;
  const textures = stageNames.map(() => surface(width,height));
  const region = new Uint8Array(width * height);
  const buffers = textures.map(texture => texture.createImageData(width,height));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = x * 553 / width, v = y * 553 / height;
      const figure = inside(u,v,silhouette);
      const garden = inside(u,v,meadowEdge);
      let stage = garden ? 1 : 0;
      if (figure) stage = inside(u,v,mantle) ? 3 : 4;
      if (inside(u,v,faces) || inside(u,v,hands)) stage = 5;
      if (inside(u,v,feet) || (garden && u > 349 && v > 406)) stage = 6;
      const index = y * width + x;
      region[index] = stage;
      // Fill areas behind the figures with a reflected sample of gold leaf.
      const side = x < width/2 ? 20 + Math.abs((x % 170) - 85) : width-22-Math.abs((x % 130)-65);
      const back = 4 * (Math.min(y,Math.floor(height*.67)) * width + side);
      const tile = 4 * (Math.floor(y/5)*5*width + Math.floor(x/4)*4);
      for (let k = 0; k < 7; k++) {
        const data = buffers[k].data;
        const finished = k >= stage;
        const ground = !finished && !(figure && k >= 2);
        for (let c = 0; c < 3; c++) {
          const tone = finished ? pixels[index*4+c] : ground ? pixels[back+c] : [175,137,56][c];
          const relief = stage === 5 ? .04 : .16;
          const ink = finished ? tone*(1-relief) + pixels[tile+c]*relief : tone;
          data[index*4+c] = Math.max(0,(ink - 34)*1.11 + 25);
        }
        data[index*4+3] = 255;
      }
    }
  }
  return textures.map((texture,k) => {
    texture.putImageData(buffers[k],0,0);
    // Overprint a character screen. Fine marks leave eyes and fingertips legible.
    for (let y=2;y<height;y+=6) {
      for (let x=1;x<width;x+=4) {
        const n = grain(x,y), zone = region[y*width+x];
        const paper = zone > k;
        const alphabet = paper || zone===0 ? ".:·'" : ["", "*/+'.", "", "|:[]=▏", "o:*°", "·.'", "/:;°"][zone];
        texture.font = zone===5 && !paper ? "4px monospace" : "6px monospace";
        texture.fillStyle = n < .48 ? "rgba(44,25,8,.36)" : "rgba(255,224,139,.46)";
        texture.fillText(alphabet[Math.floor(n*alphabet.length)],x,y);
      }
    }
    const times = new Float32Array(fieldWidth*fieldHeight);
    for (let i=0;i<times.length;i++) {
      const x=i%fieldWidth/fieldWidth, y=Math.floor(i/fieldWidth)/fieldHeight;
      const sweep = k===1 ? (1-y)*.7+x*.3 : k===5 ? x*.55+y*.45 : y*.72+x*.28;
      times[i] = .76*sweep + .16*grain(i,k+1);
    }
    return {name:stageNames[k], image:texture.canvas, times};
  });
}
