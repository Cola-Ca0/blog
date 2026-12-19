/* Large keepsakes on the desk, in the bag and inside the parcels. The small
   inventory grid keeps its own hand-drawn 64 × 48 pixel language. Boxes are
   measured in the source sheets, padded just enough for the alpha edges. */
(function () {
  'use strict';
  var sets=['keepsakes-sea','keepsakes-city','keepsakes-home'];
  var cells={
    ticket:[0,2,73,426,288],shell:[0,447,5,355,391],fish:[0,827,83,424,240],
    crab:[0,4,470,413,279],key:[0,429,423,378,372],letter:[0,830,437,423,328],
    signal:[0,73,800,278,437],bottle:[0,429,816,364,424],star:[0,832,813,399,421],
    soda:[1,116,5,177,415],bell:[1,423,15,388,382],pass:[1,833,76,418,269],
    slip:[1,57,425,282,386],patch:[1,456,429,341,385],vinyl:[1,831,444,423,345],
    north:[1,2,876,437,337],orbit:[1,442,820,356,408],'echo-lift':[1,825,811,423,402],
    'echo-lantern':[2,18,0,345,401],'echo-coffee':[2,422,35,364,349],'echo-beat':[2,811,71,443,267],
    onion:[2,16,413,400,397],knot:[2,420,443,358,368],steam:[2,791,467,461,276],
    night:[2,11,811,385,434],rice:[2,402,851,398,355],crane:[2,801,806,452,382]
  };
  window.afCollection=function (api) {
    var pending=[],sheets=[],live=true,showing;
    function load(i) {
      if(!pending[i]) {
        pending[i]=window.afScenery.artwork(api,sets[i],function () {return live;}).then(function (img) {
          if(live)sheets[i]=img;
        },function () { /* Keep the smaller local sprite if a sheet is unavailable. */ });
      }
      return pending[i];
    }
    function paint(c,id,x,y,width,height) {
      var cell=cells[id],sheet=sheets[cell[0]];
      if(!sheet)return false;
      var w=cell[3],h=cell[4],s=Math.min(width/w,height/h);
      c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
      c.drawImage(sheet,cell[1],cell[2],w,h,x-w*s/2,y-h*s/2,w*s,h*s);c.restore();
      return true;
    }
    function show(canvas,id) {
      showing=id;
      canvas.hidden=true;
      if(!id)return;
      load(cells[id][0]).then(function () {
        if(!live || id!==showing)return;
        var c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
        c.clearRect(0,0,w,h);
        canvas.hidden=!paint(c,id,w/2,h/2,w*.93,h*.94);
      });
    }
    return {show:show,paint:paint,all:function () {return Promise.all(sets.map(function (_,i) {return load(i);}));},
      dispose:function () {live=false;pending=[];sheets=[];}};
  };
}());
