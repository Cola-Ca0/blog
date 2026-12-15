/* The return ticket is printed only from the notebook's last page. The
   photograph, lettering and punch marks use the same coordinates in the PNG. */
(function () {
  'use strict';
  window.afReturnTicket=function (canvas,station,start,counts) {
    canvas.width=1600;canvas.height=900;
    var c=canvas.getContext('2d'),ink='#102d47',blue='#376386',paper='#dfebef';
    function text(value,x,y,size,colour,align,width,mono) {
      c.textAlign=align||'left';c.fillStyle=colour;
      c.font='bold '+size+'px '+(mono?'Consolas, monospace':'"Microsoft YaHei", sans-serif');
      c.fillText(value,x,y,width||1600);
    }
    function line(x,y,x2,y2,colour,width) {
      c.strokeStyle=colour;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
    }
    function hole(x,y,r,colour) {
      c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    }
    // Keep the original sky and the station sign. Trim the wet pavement.
    var scale=1600/station.naturalWidth;
    c.drawImage(station,0,0,1600,station.naturalHeight*scale);
    c.save();c.translate(595,259);c.rotate(.019);
    text('返　程',0,-24,22,'#805237','center');
    line(-92,-15,92,-15,'#93664498',2);
    text(start[0],0,35,44,'#3f2d2a','center',244);
    c.restore();

    // Railway stationery with a detachable counterfoil.
    c.fillStyle=paper;c.fillRect(0,617,1600,283);
    c.fillStyle='#c0d8e4';c.fillRect(1172,617,428,283);
    for(var i=-8;i<55;i++)line(29*i,900,29*i+128,617,'#729ab111',2);
    c.fillStyle=ink;c.fillRect(0,617,1600,10);
    c.setLineDash([7,10]);line(1172,629,1172,900,'#7294a7',3);c.setLineDash([]);
    text('AFTERGLOW  /  ANOTHER SIDE',56,683,30,blue,'left',650,true);
    text('00:07   LOCAL',1110,683,31,blue,'right',350,true);
    text('现实站',53,784,72,ink);
    line(346,759,527,759,blue,4);line(494,733,528,759,blue,4);
    hole(346,759,8,blue);hole(346,759,4,paper);
    text(start[0],635,784,72,ink,'left',469);
    text('LAST LOCAL',57,853,30,blue,'left',475,true);
    text(start[1],637,853,30,blue,'left',472,true);

    text('归途  /  纪念票',1386,691,36,ink,'center');
    var labels=['足迹','收藏','故事'];
    counts.forEach(function (count,k) {
      text(labels[k],1266+120*k,752,27,blue,'center');
      text(String(count).padStart(2,'0'),1266+120*k,832,65,ink,'center',97,true);
    });
    c.save();c.globalCompositeOperation='destination-out';
    hole(1172,617,20,ink);hole(1172,900,20,ink);
    for(i=0;i<40;i++)hole(20+i*40,901,6,ink);
    c.restore();
  };
}());
