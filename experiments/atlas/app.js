(function(){
  'use strict';
  const A=Atlas, by=id=>document.getElementById(id);
  const radios=[...document.querySelectorAll('[name="projection"]')], slider=by('latitude');
  const X=360,Y=285,K=103;
  const xy=([x,y])=>[X+K*x,Y-K*y];
  const fmt=v=>v.toFixed(2)+'×';
  function path(points,close=false){return points.map((p,i)=>{const [x,y]=xy(p);return (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}).join(' ')+(close?' Z':'')}
  function draw(){
    const type=radios.find(r=>r.checked).value, lat=Number(slider.value), spec=A.projections[type], s=A.scales(type,lat);
    by('latitude-value').textContent=lat===0?'0°':lat+'° N';
    by('projection-name').textContent=spec.name;
    by('promise').textContent=spec.promise+'. '+spec.cost+'.';
    by('east').textContent=fmt(s.east);
    by('north').textContent=fmt(s.north);
    by('area').textContent=fmt(s.area);
    by('angle').textContent=s.angleError.toFixed(1)+'°';
    by('reading').textContent=lat===0?'At the equator all three projections have unit local scale. Move the island north and a cost appears.':
      type==='mercator'?'Local angles remain unchanged, but the island’s centre is magnified by '+fmt(s.area)+' in area relative to the sphere.':
      type==='equal'?'Local area remains unchanged, but east–west distances stretch and north–south distances contract.':
      'North–south scale remains unchanged, but east–west distances stretch, increasing area and distorting angles.';
    by('map-desc').textContent=spec.name+' coordinate grid. Equal spherical circles at the equator and '+lat+' degrees north. Travelling island local area scale '+fmt(s.area)+', angular distortion '+s.angleError.toFixed(1)+' degrees.';
    const p=(l,f)=>A.project(type,l,f);
    let html='';
    for(let l=-180;l<=180;l+=30){
      html+='<path d="'+path([p(l,-80),p(l,80)])+'" fill="none" stroke="#45605d" stroke-width="1"/>';
    }
    for(const f of [-80,-60,-30,0,30,60,80]){
      html+='<path d="'+path([p(-180,f),p(180,f)])+'" fill="none" stroke="'+(f===0?'#8da8a1':'#45605d')+'" stroke-width="'+(f===0?1.5:1)+'"/>';
      const [,y]=xy(p(-180,f));
      html+='<text x="32" y="'+(y-4).toFixed(2)+'" font-size="10" text-anchor="end" fill="#b1c4bd">'+(f===0?'0°':Math.abs(f)+'°'+(f>0?'N':'S'))+'</text>';
    }
    for(const [lon,phi,color] of [[-60,0,'#7fd2cc'],[60,lat,'#e9b36c']]){
      const [x,y]=xy(p(lon,phi));
      html+='<path d="'+path(A.circle(type,lon,phi),true)+'" fill="'+color+'" fill-opacity=".36" stroke="'+color+'" stroke-width="2"/><circle cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" r="2.5" fill="'+color+'"/>';
    }
    by('drawing').innerHTML=html;
  }
  radios.forEach(r=>r.addEventListener('change',draw));
  slider.addEventListener('input',draw);
  document.querySelectorAll('[data-lat]').forEach(b=>b.addEventListener('click',()=>{slider.value=b.dataset.lat;draw()}));
  draw();
})();
