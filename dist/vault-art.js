'use strict';
const VaultArt = (() => {
  const {px, disk, poly, hash} = Art;
  const palettes = {
    barrow:{ink:'#1d302d', dark:'#34473b', stone:'#61745a', edge:'#9d9b71', light:'#edcf91', magic:'#a8df7e', mist:'#819d70'},
    vault:{ink:'#203043', dark:'#344d65', stone:'#62829b', edge:'#8eb2ba', light:'#eff0d6', magic:'#8ee4e0', mist:'#769caf'},
    orrery:{ink:'#322a32', dark:'#604646', stone:'#976f56', edge:'#c59666', light:'#ffe3a2', magic:'#ffc66c', mist:'#b38368'}
  };

  // A one-pixel path keeps diagonals as crisp as Fernwake's own stonework.
  function line(g,points,color) {
    for(let k=1;k<points.length;k++){
      const [x0,y0]=points[k-1],[x1,y1]=points[k];
      const steps=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);
      for(let i=0;i<=steps;i++)px(g,x0+(x1-x0)*i/steps,y0+(y1-y0)*i/steps,1,1,color);
    }
  }

  function bracken(g,x,y,color) {
    line(g,[[x,y],[x+2,y-4],[x+4,y-7]],color);
    px(g,x-2,y-5,4,1,color);px(g,x,y-7,3,1,color);
    px(g,x+3,y-4,3,1,color);px(g,x+4,y-6,2,1,color);
  }

  function badger(g,t,awake,c) {
    const pulse=Math.sin(t*(awake?2.3:1.4));
    disk(g,-1,1,14,3,'#15272278');
    if(awake){
      // Loose soil appears before the roots settle.
      const shift=Math.floor((t*8)%5);
      px(g,-14-shift,-1-Math.floor(shift/2),2,1,c.edge);
      px(g,12+shift,-3+Math.floor(shift/2),1,1,c.light);
    }
    g.save();g.translate(0,pulse>.55?-1:0);
    poly(g,[[-12,-9],[-18,-12],[-17,-16],[-11,-15],[-8,-11]],c.dark);
    px(g,-17,-14,4,2,'#94816a');
    poly(g,[[-14,-2],[-14,-9],[-10,-15],[-3,-18],[4,-17],[9,-14],[10,-5],[7,-1],[1,0],[-6,-1]],'#3c4034');
    poly(g,[[-13,-7],[-10,-13],[-4,-17],[3,-16],[8,-12],[4,-8],[-3,-7],[-8,-5]],'#826f51');
    poly(g,[[-11,-10],[-8,-14],[-3,-16],[3,-15],[5,-13],[0,-12],[-3,-10]],'#a99167');
    for(const [x,y] of [[-10,-11],[-7,-14],[-5,-12],[-3,-10],[0,-14]])px(g,x,y,3,1,'#cbc697');
    bracken(g,-8,-14,c.magic);bracken(g,-3,-16,'#85a56a');
    poly(g,[[1,-12],[2,-18],[5,-19],[7,-15],[9,-15],[12,-13],[13,-9],[17,-7],[17,-4],[13,-2],[8,-2],[3,-5]],'#48453c');
    px(g,3,-17,3,3,'#c2aa82');
    poly(g,[[3,-14],[7,-14],[10,-11],[13,-8],[15,-7],[13,-5],[10,-5],[8,-8],[6,-10],[2,-11]],'#e2d7ac');
    poly(g,[[8,-14],[10,-13],[12,-10],[15,-9],[16,-7],[13,-7],[10,-10]],'#aa9a79');
    px(g,9,-10,awake?2:3,1,awake?c.light:'#463c33');px(g,15,-7,3,2,'#2f3530');
    for(const x of [-9,4]){px(g,x,-3,4,5,'#55493c');px(g,x+1,1,4,1,'#c8b28a');}
    g.restore();
  }

  function owl(g,t,awake,c) {
    const sway=Math.round(Math.sin(t*1.4));
    disk(g,0,1,11,3,'#14253772');
    // Its perch carries three tiny bells of different lengths.
    line(g,[[-12,-1],[-6,-3],[5,-2],[12,-5]],c.dark);
    for(const [x,len] of [[-10,3],[7,4],[11,2]]){
      line(g,[[x,-2],[x+sway,len-2]],c.edge);px(g,x+sway-1,len-2,3,2,c.light);
    }
    poly(g,[[-5,-7],[-3,0],[0,-2],[2,1],[5,-8]],'#566b8b');
    poly(g,[[-9,-17],[-9,-11],[-7,-5],[-3,-2],[5,-3],[9,-7],[10,-17],[5,-22],[-4,-23]],'#8da8bd');
    for(const dir of [-1,1]){
      g.save();g.scale(dir,1);
      const spread=awake?Math.max(0,Math.round(3*Math.sin(t*2.3))):0;
      poly(g,[[5,-16],[9,-15],[12+spread,-10],[11+spread,-5],[9,-7],[8,-4],[5,-5],[4,-10]],'#526e8c');
      line(g,[[7,-14],[10+spread,-10],[10+spread,-8]],'#93bcc8');
      poly(g,[[1,-16],[3,-19],[6,-20],[9,-27],[10,-22],[9,-17],[6,-13]],'#7895ae');
      line(g,[[7,-21],[9,-24]],c.light);g.restore();
    }
    poly(g,[[-9,-17],[-6,-21],[-2,-20],[0,-18],[3,-20],[7,-21],[9,-18],[8,-14],[4,-11],[0,-13],[-4,-11],[-7,-13]],'#e0e4cf');
    for(const x of [-5,4]){
      px(g,x-1,-17,4,awake?3:1,'#506577');
      if(awake)px(g,x,-17,1,2,'#9aefe7');
    }
    poly(g,[[-2,-14],[2,-14],[0,-10]],'#c39d67');
    for(const [x,y] of [[-3,-9],[1,-8],[-1,-6]])line(g,[[x-1,y],[x,y+1],[x+1,y]],'#dce8d7');
    px(g,-4,-2,3,2,'#d1ad76');px(g,2,-2,3,2,'#d1ad76');
  }

  function beetle(g,t,awake,c) {
    const step=Math.round(Math.sin(t*(awake?3:1.2)));
    disk(g,0,1,12,3,'#332b3578');
    for(const side of [-1,1]) {
      g.save();g.scale(side,1);
      for(const [y,end] of [[-15,-17],[-9,-7],[-4,0]]){
        line(g,[[6,y],[10,y+1],[13,end+step],[15,end+step]],c.ink);
        px(g,10,y+1,2,1,c.edge);
      }
      line(g,[[2,-19],[5,-23],[7,-23]],c.edge);g.restore();
    }
    poly(g,[[-9,-13],[-7,-17],[-3,-19],[3,-19],[8,-16],[10,-10],[8,-4],[3,-1],[-4,-1],[-8,-5]],'#4e4545');
    poly(g,[[-8,-12],[-5,-16],[-1,-17],[-1,-3],[-5,-3],[-8,-7]],'#bd824e');
    poly(g,[[1,-17],[5,-16],[8,-13],[8,-7],[4,-3],[1,-2]],'#d99d59');
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      line(g,[[2,-14],[5,-13],[6,-9],[3,-5]],'#f3c67a');
      px(g,4,-11,2,3,'#83624e');g.restore();
    }
    poly(g,[[-5,-17],[-5,-20],[-3,-22],[3,-22],[5,-20],[5,-17],[2,-15],[-2,-15]],'#82624b');
    px(g,-4,-20,2,1,c.magic);px(g,3,-20,2,1,c.magic);
    const lift=awake?Math.round(Math.sin(t*1.9)):0;
    disk(g,0,-24+lift,3,3,'#aa7248');disk(g,-1,-25+lift,2,2,c.light);
    for(const [x,y] of [[0,-30],[-5,-27],[5,-27]])px(g,x,y+lift,1,2,c.magic);
  }

  function puzzle(g,theme,t,progress,c) {
    disk(g,0,0,9,3,c.dark);px(g,-6,-4,13,4,c.stone);px(g,-7,-5,15,2,c.edge);
    if(theme==='barrow'){
      poly(g,[[-5,-5],[-4,-10],[-2,-13],[-3,-17],[0,-18],[1,-12],[3,-14],[5,-13],[2,-9],[1,-5]],'#806b4c');
      for(const [x,y] of [[-3,-12],[1,-10],[1,-16]])bracken(g,x,y,progress?c.magic:c.edge);
    }else if(theme==='vault'){
      for(const [i,[x,h]] of [[-5,10],[0,15],[5,8]].entries()){
        poly(g,[[x-2,-5],[x-2,-h-3],[x,-h-6],[x+2,-h-3],[x+2,-7],[x,-5]],i<progress?c.magic:'#92b9cb');
        px(g,x-1,-h-2,1,h-3,c.light);
      }
    }else{
      line(g,[[-5,-5],[-3,-10],[3,-10],[5,-5]],c.dark);
      const shift=progress%2===0?1:-1;
      poly(g,[[-6,-10],[-4,-19],[5,-21],[6,-12],[-2,-8]],'#c89760');
      poly(g,[[-4,-11],[-3,-18],[3,-19],[4,-13],[-2,-10]],'#9cb2ac');
      line(g,[[-3,-12],[3,-18]],c.light);px(g,5+shift,-20,2,1,c.magic);
    }
    if(progress>0)px(g,-1,-3,3,1,c.magic);
  }

  function secretWall(g,c,open) {
    px(g,-8,-17,17,18,c.dark);
    if(open){
      poly(g,[[-7,1],[-7,-10],[-4,-14],[1,-16],[5,-14],[7,-10],[7,1]],c.ink);
      for(let j=0;j<3;j++)px(g,-6+j,-j*2,12-j*2,1,c.edge);
    }else{
      for(const [x,y,w] of [[-8,-17,10],[3,-17,6],[-8,-11,5],[-2,-11,11],[-8,-5,10],[3,-5,6]]){
        px(g,x,y,w,5,c.stone);px(g,x,y,w,1,c.edge);
      }
      line(g,[[-2,-16],[0,-13],[-2,-10],[1,-8],[-1,-5]],c.dark);
      px(g,2,-8,1,1,c.magic);
    }
  }

  function secretCache(g,c,open) {
    disk(g,0,1,9,2,c.dark);
    px(g,-7,-7,14,5,c.dark);px(g,-6,-5,12,4,c.stone);px(g,-4,-5,1,4,c.edge);px(g,3,-5,1,4,c.edge);
    if(open){
      poly(g,[[-7,-7],[-7,-13],[-5,-14],[5,-14],[7,-12],[7,-7]],c.edge);
      px(g,-5,-12,10,4,c.ink);
    }else{
      poly(g,[[-7,-6],[-7,-9],[-4,-12],[4,-12],[7,-10],[7,-6]],c.edge);
      px(g,-5,-10,9,1,c.light);px(g,-1,-7,3,3,c.magic);
    }
  }

  const guardians={barrow:badger,vault:owl,orrery:beetle};
  function draw(g,kind,theme,time=0,options={}) {
    const c=palettes[theme];if(!c)return;
    const t=options.reducedMotion?0:time;
    g.save();
    if(kind==='guardian')guardians[theme](g,t,options.awake!==false,c);
    else if(kind==='puzzle')puzzle(g,theme,t,Number(options.progress)||0,c);
    else if(kind==='secretWall')secretWall(g,c,!!options.open);
    else if(kind==='secretCache')secretCache(g,c,!!options.open);
    g.restore();
  }

  function plate(canvas,theme,mode='guardian',progress=0) {
    const c=palettes[theme];if(!c)return;
    const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    if(!w||!h)return;
    g.save();g.imageSmoothingEnabled=false;g.scale(w/168,h/64);
    px(g,0,0,168,64,c.ink);
    // Distant masonry and short crystalline ribs fade behind the central subject.
    for(let j=0;j<3;j++)for(let i=-1;i<13;i++){
      const x=i*15+(j%2)*7,y=6+j*7;
      g.globalAlpha=.36;px(g,x,y,14,6,c.dark);
      if(hash(i,j,87)>.6){g.globalAlpha=.19;px(g,x+2,y+1,5,1,c.edge);}
    }
    g.globalAlpha=.32;
    for(let i=0;i<14;i++){
      const x=i*13-3,bottom=9+Math.floor(hash(i,882)*9);
      poly(g,[[x,0],[x+13,0],[x+8,bottom-4],[x+5,bottom]],c.stone);
    }
    g.globalAlpha=.64;
    poly(g,[[0,48],[13,42],[36,45],[53,39],[81,41],[105,38],[123,40],[149,35],[168,40],[168,64],[0,64]],c.dark);
    g.globalAlpha=.40;disk(g,84,52,39,3,c.stone);
    for(let i=0;i<45;i++){
      const x=Math.floor(hash(i,7,374)*168),y=43+Math.floor(hash(i,19,89)*19);
      px(g,x,y,1+Math.floor(hash(i,10,72)*4),1,i%3===0?c.edge:c.dark);
    }
    g.globalAlpha=1;
    for(const [x,side] of [[4,1],[163,-1]]){
      g.save();g.translate(x,0);g.scale(side,1);
      if(theme==='barrow'){
        for(let j=0;j<5;j++){
          const xx=j*4,yy=48+j%3;
          line(g,[[xx,yy],[xx+3,yy-5],[xx+7,yy-7]],c.stone);
          bracken(g,xx+3,yy-5,j%2?c.edge:c.stone);
          line(g,[[xx,-2],[xx+2,7],[xx,14-j]],c.dark);
        }
      }else if(theme==='vault'){
        for(const [xx,yy,size] of [[4,53,16],[13,48,10],[19,52,5]]){
          poly(g,[[xx,yy],[xx-3,yy-7],[xx,yy-size],[xx+3,yy-4],[xx+2,yy]],c.stone);
          line(g,[[xx,yy-size+1],[xx+1,yy-4]],c.edge);
        }
      }else{
        for(let j=0;j<2;j++){
          const xx=2+j*7;px(g,xx,24+j*5,5,28-j*6,c.stone);px(g,xx,24+j*5,1,28-j*6,c.edge);
          for(let k=0;k<3;k++)px(g,xx+1,30+k*5,2,1,c.dark);
        }
      }
      g.restore();
    }
    const guardian=mode==='guardian';
    const baseline=guardian?(theme==='orrery'?61:theme==='vault'?55:51):53;
    g.save();g.translate(84,baseline);g.scale(2,2);
    draw(g,guardian?'guardian':'puzzle',theme,1.2,{awake:true,progress});g.restore();
    g.globalAlpha=.68;
    for(const [x,y] of [[37,31],[54,21],[118,18],[131,31]]){
      px(g,x-1,y,3,1,c.magic);px(g,x,y-1,1,3,c.magic);
    }
    g.restore();
  }
  return {draw,plate};
})();
